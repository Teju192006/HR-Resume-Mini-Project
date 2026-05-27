import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../config/database';
import { config } from '../config';
import { logger } from '../utils/logger';

const router = Router();

// ── In-memory SSE client registry ────────────────────────────────────────────
interface SSEClient {
  userId: string;
  res: Response;
}

const clients: SSEClient[] = [];

export function pushNotification(userId: string, notification: object) {
  const userClients = clients.filter(c => c.userId === userId);
  userClients.forEach(c => {
    try {
      c.res.write(`data: ${JSON.stringify(notification)}\n\n`);
    } catch {
      // client disconnected
    }
  });
}

export function broadcastNotification(notification: object) {
  clients.forEach(c => {
    try {
      c.res.write(`data: ${JSON.stringify(notification)}\n\n`);
    } catch {}
  });
}

// ── Auth helper ───────────────────────────────────────────────────────────────
function getUserId(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) return null;
  try {
    const decoded = jwt.verify(authHeader.split(' ')[1], config.jwt.secret) as { sub: string };
    return decoded.sub;
  } catch {
    return null;
  }
}

// ── GET /api/notifications/stream — SSE endpoint ─────────────────────────────
router.get('/stream', (req: Request, res: Response): void => {
  // Accept token from Authorization header OR query param (EventSource can't set headers)
  let userId = getUserId(req);
  if (!userId && req.query.token) {
    try {
      const decoded = jwt.verify(req.query.token as string, config.jwt.secret) as { sub: string };
      userId = decoded.sub;
    } catch {}
  }
  if (!userId) {
    res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
    return;
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  // Send initial ping
  res.write(`data: ${JSON.stringify({ type: 'connected', message: 'Connected to notifications' })}\n\n`);

  const client: SSEClient = { userId, res };
  clients.push(client);
  logger.info(`SSE client connected: ${userId} (total: ${clients.length})`);

  // Heartbeat every 25s to keep connection alive
  const heartbeat = setInterval(() => {
    try { res.write(': heartbeat\n\n'); } catch { clearInterval(heartbeat); }
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    const idx = clients.indexOf(client);
    if (idx !== -1) clients.splice(idx, 1);
    logger.info(`SSE client disconnected: ${userId} (total: ${clients.length})`);
  });
});

// ── GET /api/notifications — list stored notifications ────────────────────────
router.get('/', async (req: Request, res: Response) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });

  try {
    const notifications: object[] = [];

    // Get user safely
    let user: { id: string; role: string; email: string } | null = null;
    try { user = await db('users').where({ id: userId }).first() ?? null; } catch { /* ignore */ }

    if (user?.role === 'HR_Manager') {
      try {
        const recentApps = await db('applications').orderBy('created_at', 'desc').limit(5);
        recentApps.forEach((app: Record<string, unknown>) => {
          notifications.push({
            id: `app-${app.id}`,
            type: 'application',
            title: 'New Application Received',
            message: `${app.candidate_name || 'A candidate'} applied for a position`,
            time: app.created_at,
            read: false,
            icon: 'briefcase',
          });
        });
      } catch { /* ignore */ }
    }

    if (user?.role === 'Candidate') {
      try {
        const apps = await db('applications as a')
          .leftJoin('jobs as j', 'a.job_id', 'j.id')
          .where('a.candidate_email', user.email)
          .select('a.*', 'j.title as job_title', 'j.company')
          .orderBy('a.created_at', 'desc')
          .limit(10);

        const statusMessages: Record<string, string> = {
          applied:   'Your application has been submitted',
          review:    'Your application is under review',
          interview: 'You have been shortlisted for an interview',
          offer:     'Congratulations! You have received an offer',
          rejected:  'Your application was not selected',
          hired:     'Congratulations! You have been hired',
        };

        apps.forEach((app: Record<string, unknown>) => {
          const msg = statusMessages[app.status as string];
          if (msg) {
            notifications.push({
              id: `status-${app.id}`,
              type: 'status',
              title: app.job_title ? `${app.job_title}${app.company ? ' at ' + app.company : ''}` : 'Application Update',
              message: msg,
              time: app.created_at,
              read: false,
              icon: app.status === 'offer' || app.status === 'hired' ? 'star' : 'file',
            });
          }
        });
      } catch { /* ignore */ }

      try {
        const posts = await db('blog_posts')
          .where({ candidate_id: userId, status: 'published' })
          .where('view_count', '>', 0)
          .orderBy('view_count', 'desc')
          .limit(3);

        posts.forEach((post: Record<string, unknown>) => {
          notifications.push({
            id: `blog-${post.id}`,
            type: 'blog',
            title: 'Blog Post Activity',
            message: `"${post.title}" has ${post.view_count} views`,
            time: post.updated_at,
            read: false,
            icon: 'pen',
          });
        });
      } catch { /* ignore */ }
    }

    notifications.sort((a: any, b: any) => new Date(b.time).getTime() - new Date(a.time).getTime());
    return res.json({ success: true, data: notifications.slice(0, 15) });
  } catch (error) {
    logger.error('Failed to fetch notifications', { error });
    // Return empty list instead of 500 to prevent client retry storms
    return res.json({ success: true, data: [] });
  }
});

export default router;
