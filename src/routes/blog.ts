import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../config/database';
import { config } from '../config';
import { logger } from '../utils/logger';

const router = Router();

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

// GET /api/blog/posts/public — all published public posts (no auth required)
router.get('/posts/public', async (_req: Request, res: Response) => {
  try {
    const posts = await db('blog_posts as bp')
      .leftJoin('users as u', 'bp.candidate_id', 'u.id')
      .where({ 'bp.status': 'published', 'bp.visibility': 'public' })
      .select(
        'bp.*',
        'u.name as author_name',
        'u.profile_picture_url as author_avatar',
      )
      .orderBy('bp.published_at', 'desc')
      .limit(50);
    return res.json({ success: true, data: posts });
  } catch (error) {
    logger.error('Failed to fetch public blog posts', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to fetch posts' } });
  }
});

// GET /api/blog/posts — list user's own posts
router.get('/posts', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { status } = req.query;
    let query = db('blog_posts').where({ candidate_id: userId });
    if (status) query = query.where({ status });
    const posts = await query.orderBy('created_at', 'desc');
    return res.json({ success: true, data: posts });
  } catch (error) {
    logger.error('Failed to fetch blog posts', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to fetch posts' } });
  }
});

// POST /api/blog/posts — create post
router.post('/posts', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { title, content, category, tags, visibility, status } = req.body;

    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({ success: false, error: { message: 'Title and content are required' } });
    }

    const postStatus = status === 'published' ? 'published' : 'draft';
    const [post] = await db('blog_posts').insert({
      candidate_id: userId,
      title: title.trim(),
      content: content.trim(),
      category: category || null,
      tags: Array.isArray(tags) ? tags : (tags ? [tags] : []),
      visibility: visibility || 'public',
      status: postStatus,
      published_at: postStatus === 'published' ? new Date() : null,
    }).returning('*');

    logger.info(`Blog post created: "${title}" by user ${userId}`);
    return res.status(201).json({ success: true, data: post });
  } catch (error) {
    logger.error('Failed to create blog post', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to create post' } });
  }
});

// PUT /api/blog/posts/:id — update post
router.put('/posts/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const post = await db('blog_posts').where({ id: req.params.id, candidate_id: userId }).first();
    if (!post) return res.status(404).json({ success: false, error: { message: 'Post not found' } });

    const { title, content, category, tags, visibility, status } = req.body;
    const postStatus = status === 'published' ? 'published' : 'draft';

    const [updated] = await db('blog_posts').where({ id: req.params.id }).update({
      title: title?.trim() ?? post.title,
      content: content?.trim() ?? post.content,
      category: category ?? post.category,
      tags: Array.isArray(tags) ? tags : post.tags,
      visibility: visibility ?? post.visibility,
      status: postStatus,
      published_at: postStatus === 'published' && !post.published_at ? new Date() : post.published_at,
      updated_at: new Date(),
    }).returning('*');

    return res.json({ success: true, data: updated });
  } catch (error) {
    logger.error('Failed to update blog post', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to update post' } });
  }
});

// DELETE /api/blog/posts/:id
router.delete('/posts/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const post = await db('blog_posts').where({ id: req.params.id, candidate_id: userId }).first();
    if (!post) return res.status(404).json({ success: false, error: { message: 'Post not found' } });
    await db('blog_posts').where({ id: req.params.id }).delete();
    return res.json({ success: true, data: { message: 'Post deleted' } });
  } catch (error) {
    logger.error('Failed to delete blog post', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to delete post' } });
  }
});

// POST /api/blog/posts/:id/view — increment view count (no auth needed)
router.post('/posts/:id/view', async (req: Request, res: Response) => {
  try {
    await db('blog_posts').where({ id: req.params.id }).increment('view_count', 1);
    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ success: false, error: { message: 'Failed to record view' } });
  }
});

// GET /api/blog/posts/:id/comments — list comments
router.get('/posts/:id/comments', async (req: Request, res: Response) => {
  try {
    const comments = await db('blog_comments as bc')
      .leftJoin('users as u', 'bc.user_id', 'u.id')
      .where({ 'bc.post_id': req.params.id })
      .select('bc.*', 'u.name as author_name', 'u.profile_picture_url as author_avatar')
      .orderBy('bc.created_at', 'asc');
    return res.json({ success: true, data: comments });
  } catch (error) {
    logger.error('Failed to fetch comments', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to fetch comments' } });
  }
});

// POST /api/blog/posts/:id/comments — add a comment
router.post('/posts/:id/comments', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { content } = req.body;
    if (!content?.trim()) {
      return res.status(400).json({ success: false, error: { message: 'Comment content is required' } });
    }

    // Check post exists
    const post = await db('blog_posts').where({ id: req.params.id }).first();
    if (!post) return res.status(404).json({ success: false, error: { message: 'Post not found' } });

    // Insert comment
    const [comment] = await db('blog_comments').insert({
      post_id: req.params.id,
      user_id: userId,
      user_role: (req as any).userRole || 'Candidate',
      content: content.trim(),
    }).returning('*');

    // Increment comment count on post
    await db('blog_posts').where({ id: req.params.id }).increment('comment_count', 1);

    // Get comment with author info
    const full = await db('blog_comments as bc')
      .leftJoin('users as u', 'bc.user_id', 'u.id')
      .where({ 'bc.id': comment.id })
      .select('bc.*', 'u.name as author_name', 'u.profile_picture_url as author_avatar')
      .first();

    return res.status(201).json({ success: true, data: full });
  } catch (error) {
    logger.error('Failed to add comment', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to add comment' } });
  }
});

export default router;
