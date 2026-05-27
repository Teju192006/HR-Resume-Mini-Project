import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import jwt from 'jsonwebtoken';
import { db } from '../config/database';
import { config } from '../config';
import { logger } from '../utils/logger';

const router = Router();

// ── Auth middleware ───────────────────────────────────────────────────────────
function requireAuth(req: Request, res: Response, next: Function) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: { message: 'No token provided' } });
  }
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwt.secret) as { sub: string; role: string };
    (req as any).userId = decoded.sub;
    (req as any).userRole = decoded.role;
    return next();
  } catch {
    return res.status(401).json({ success: false, error: { message: 'Invalid or expired token' } });
  }
}

// ── Multer setup (local disk storage) ────────────────────────────────────────
const uploadDir = path.join(process.cwd(), 'uploads', 'vault');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: config.upload.maxFileSizeMB * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['pdf', 'docx', 'doc', 'txt', 'png', 'jpg', 'jpeg'];
    const ext = path.extname(file.originalname).replace('.', '').toLowerCase();
    if (allowed.includes(ext)) return cb(null, true);
    cb(new Error(`File type .${ext} is not allowed`));
  },
});

// ── GET /api/vault/folders ────────────────────────────────────────────────────
router.get('/folders', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const folders = await db('vault_folders')
      .where({ user_id: userId })
      .orderBy('created_at', 'asc');
    return res.json({ success: true, data: folders });
  } catch (error) {
    logger.error('Failed to fetch vault folders', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to fetch folders' } });
  }
});

// ── POST /api/vault/folders ───────────────────────────────────────────────────
router.post('/folders', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { name, parent_folder_id } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, error: { message: 'Folder name is required' } });
    }

    const [folder] = await db('vault_folders')
      .insert({
        user_id: userId,
        name: name.trim(),
        parent_folder_id: parent_folder_id || null,
      })
      .returning('*');

    logger.info(`Vault folder created: ${name} for user ${userId}`);
    return res.status(201).json({ success: true, data: folder });
  } catch (error) {
    logger.error('Failed to create vault folder', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to create folder' } });
  }
});

// ── DELETE /api/vault/folders/:id ─────────────────────────────────────────────
router.delete('/folders/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const folder = await db('vault_folders').where({ id: req.params.id, user_id: userId }).first();
    if (!folder) {
      return res.status(404).json({ success: false, error: { message: 'Folder not found' } });
    }
    await db('vault_folders').where({ id: req.params.id }).delete();
    return res.json({ success: true, data: { message: 'Folder deleted' } });
  } catch (error) {
    logger.error('Failed to delete vault folder', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to delete folder' } });
  }
});

// ── GET /api/vault/documents ──────────────────────────────────────────────────
router.get('/documents', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { folder_id } = req.query;

    let query = db('vault_documents').where({ user_id: userId });
    if (folder_id) query = query.where({ folder_id: folder_id as string });

    const docs = await query.orderBy('uploaded_at', 'desc');
    return res.json({ success: true, data: docs });
  } catch (error) {
    logger.error('Failed to fetch vault documents', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to fetch documents' } });
  }
});

// ── POST /api/vault/documents ─────────────────────────────────────────────────
router.post('/documents', requireAuth, upload.single('file'), async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ success: false, error: { message: 'No file uploaded' } });
    }

    const { folder_id, description, tags } = req.body;
    const fileExt = path.extname(file.originalname).replace('.', '').toLowerCase();
    const fileUrl = `/uploads/vault/${file.filename}`;

    const [doc] = await db('vault_documents')
      .insert({
        user_id: userId,
        file_name: file.originalname,
        file_url: fileUrl,
        file_type: fileExt,
        file_size: file.size,
        folder_id: folder_id || null,
        description: description || null,
        tags: tags ? (Array.isArray(tags) ? tags : [tags]) : [],
      })
      .returning('*');

    logger.info(`Vault document uploaded: ${file.originalname} for user ${userId}`);
    return res.status(201).json({ success: true, data: doc });
  } catch (error) {
    logger.error('Failed to upload vault document', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to upload document' } });
  }
});

// ── DELETE /api/vault/documents/:id ──────────────────────────────────────────
router.delete('/documents/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const doc = await db('vault_documents').where({ id: req.params.id, user_id: userId }).first();
    if (!doc) {
      return res.status(404).json({ success: false, error: { message: 'Document not found' } });
    }

    // Delete physical file
    const filePath = path.join(process.cwd(), doc.file_url);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    await db('vault_documents').where({ id: req.params.id }).delete();
    return res.json({ success: true, data: { message: 'Document deleted' } });
  } catch (error) {
    logger.error('Failed to delete vault document', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to delete document' } });
  }
});

export default router;
