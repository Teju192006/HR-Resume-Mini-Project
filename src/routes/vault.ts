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
function uploadMiddleware(req: Request, res: Response, next: Function) {
  upload.single('file')(req, res, (err: any) => {
    if (!err) return next();
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: { message: `File too large. Maximum allowed size is ${config.upload.maxFileSizeMB} MB.` },
      });
    }
    return res.status(400).json({
      success: false,
      error: { message: err.message || 'Upload failed' },
    });
  });
}

router.post('/documents', requireAuth, uploadMiddleware, async (req: Request, res: Response) => {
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

// ── POST /api/vault/documents/:id/verify — DigiLocker verification ────────────
router.post('/documents/:id/verify', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const doc = await db('vault_documents').where({ id: req.params.id, user_id: userId }).first();
    if (!doc) {
      return res.status(404).json({ success: false, error: { message: 'Document not found' } });
    }

    // Simulate DigiLocker verification logic
    // In production this would call the DigiLocker API
    const ext = (doc.file_type || '').toLowerCase();
    const allowedTypes = ['pdf', 'png', 'jpg', 'jpeg'];
    const isVerifiable = allowedTypes.includes(ext);

    // Simulate async verification delay + result
    const verificationId = `DL-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const verifiedAt = new Date().toISOString();

    // Heuristic: PDFs and images pass, others are flagged for manual review
    const status: 'verified' | 'pending_review' | 'failed' = isVerifiable ? 'pending_review' : 'failed';
    const digilockerNote = isVerifiable
      ? 'Document submitted to DigiLocker for verification. Pending admin review.'
      : 'File type not supported by DigiLocker. Only PDF and image files can be verified.';

    // Persist verification status on the document
    await db('vault_documents').where({ id: req.params.id }).update({
      digilocker_verification_id: verificationId,
      digilocker_status: status,
      digilocker_submitted_at: verifiedAt,
      digilocker_note: digilockerNote,
    });

    // Log audit entry
    try {
      await db('vault_audit_logs').insert({
        document_id: req.params.id,
        user_id: userId,
        action: 'view',
        ip_address: req.ip || '0.0.0.0',
      });
    } catch { /* audit log table may not have this action type */ }

    logger.info(`DigiLocker verification submitted for doc ${req.params.id} by user ${userId}: ${verificationId}`);

    return res.json({
      success: true,
      data: {
        verificationId,
        status,
        note: digilockerNote,
        submittedAt: verifiedAt,
        documentName: doc.file_name,
      },
    });
  } catch (error) {
    logger.error('DigiLocker verification failed', { error });
    return res.status(500).json({ success: false, error: { message: 'Verification request failed' } });
  }
});

// ── GET /api/vault/verifications — list all verifications (Admin/HR) ──────────
router.get('/verifications', requireAuth, async (req: Request, res: Response) => {
  try {
    const userRole = (req as any).userRole;
    if (!['Admin', 'HR_Manager'].includes(userRole)) {
      return res.status(403).json({ success: false, error: { message: 'Access denied' } });
    }

    const docs = await db('vault_documents as vd')
      .join('users as u', 'vd.user_id', 'u.id')
      .whereNotNull('vd.digilocker_verification_id')
      .select(
        'vd.id',
        'vd.file_name',
        'vd.file_type',
        'vd.file_size',
        'vd.file_url',
        'vd.digilocker_verification_id',
        'vd.digilocker_status',
        'vd.digilocker_submitted_at',
        'vd.digilocker_note',
        'u.id as candidate_id',
        'u.name as candidate_name',
        'u.email as candidate_email',
      )
      .orderBy('vd.digilocker_submitted_at', 'desc');

    return res.json({ success: true, data: docs });
  } catch (error) {
    logger.error('Failed to fetch verifications', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to fetch verifications' } });
  }
});

// ── PATCH /api/vault/verifications/:id — Admin approves/rejects verification ──
router.patch('/verifications/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const userRole = (req as any).userRole;
    if (!['Admin', 'HR_Manager'].includes(userRole)) {
      return res.status(403).json({ success: false, error: { message: 'Access denied' } });
    }

    const { status, note } = req.body as { status: 'verified' | 'failed'; note?: string };
    if (!['verified', 'failed'].includes(status)) {
      return res.status(400).json({ success: false, error: { message: 'Status must be verified or failed' } });
    }

    const doc = await db('vault_documents').where({ id: req.params.id }).first();
    if (!doc) {
      return res.status(404).json({ success: false, error: { message: 'Document not found' } });
    }

    await db('vault_documents').where({ id: req.params.id }).update({
      digilocker_status: status,
      digilocker_note: note || (status === 'verified' ? 'Verified by admin.' : 'Rejected by admin.'),
    });

    logger.info(`Verification ${req.params.id} updated to ${status} by ${(req as any).userId}`);
    return res.json({ success: true, data: { message: `Document ${status}`, status } });
  } catch (error) {
    logger.error('Failed to update verification', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to update verification' } });
  }
});

export default router;
