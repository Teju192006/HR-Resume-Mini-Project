import { Router, Request, Response } from 'express';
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
    return next();
  } catch {
    return res.status(401).json({ success: false, error: { message: 'Invalid or expired token' } });
  }
}

// ── GET /api/builder/documents ────────────────────────────────────────────────
router.get('/documents', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { type } = req.query;
    let query = db('builder_documents').where({ user_id: userId });
    if (type) query = query.where({ type });
    const docs = await query.orderBy('updated_at', 'desc');
    return res.json({ success: true, data: docs });
  } catch (error) {
    logger.error('Failed to fetch builder documents', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to fetch documents' } });
  }
});

// ── POST /api/builder/documents ───────────────────────────────────────────────
router.post('/documents', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { type, title, content, template_id } = req.body;

    if (!type || !title || !content) {
      return res.status(400).json({ success: false, error: { message: 'type, title, and content are required' } });
    }

    // Store template choice inside content (template_id column requires a UUID FK
    // pointing to document_templates which may be empty, so we keep it null)
    const contentWithTemplate = {
      ...(typeof content === 'string' ? JSON.parse(content) : content),
      _templateId: template_id ?? null,
    };

    // Upsert: one document per type per user
    const existing = await db('builder_documents').where({ user_id: userId, type }).first();

    if (existing) {
      const [updated] = await db('builder_documents')
        .where({ id: existing.id })
        .update({
          title,
          content: JSON.stringify(contentWithTemplate),
          template_id: null,
          status: 'draft',
          updated_at: new Date(),
        })
        .returning('*');
      return res.json({ success: true, data: updated });
    }

    const [doc] = await db('builder_documents')
      .insert({
        user_id: userId,
        type,
        title,
        content: JSON.stringify(contentWithTemplate),
        template_id: null,
        status: 'draft',
      })
      .returning('*');

    logger.info(`Builder document saved: ${type} for user ${userId}`);
    return res.status(201).json({ success: true, data: doc });
  } catch (error) {
    logger.error('Failed to save builder document', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to save document' } });
  }
});

// ── GET /api/builder/documents/:id ───────────────────────────────────────────
router.get('/documents/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const doc = await db('builder_documents').where({ id: req.params.id, user_id: userId }).first();
    if (!doc) return res.status(404).json({ success: false, error: { message: 'Document not found' } });
    return res.json({ success: true, data: doc });
  } catch (error) {
    logger.error('Failed to fetch builder document', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to fetch document' } });
  }
});

// ── DELETE /api/builder/documents/:id ────────────────────────────────────────
router.delete('/documents/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const doc = await db('builder_documents').where({ id: req.params.id, user_id: userId }).first();
    if (!doc) return res.status(404).json({ success: false, error: { message: 'Document not found' } });
    await db('builder_documents').where({ id: req.params.id }).delete();
    return res.json({ success: true, data: { message: 'Document deleted' } });
  } catch (error) {
    logger.error('Failed to delete builder document', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to delete document' } });
  }
});

export default router;
