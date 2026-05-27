import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../config/database';
import { config } from '../config';
import { logger } from '../utils/logger';

const router = Router();

function requireAuth(req: Request, res: Response, next: Function) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
  try {
    const decoded = jwt.verify(auth.split(' ')[1], config.jwt.secret) as { sub: string };
    (req as any).userId = decoded.sub;
    return next();
  } catch {
    return res.status(401).json({ success: false, error: { message: 'Invalid token' } });
  }
}

const SAFE_FIELDS = [
  'id', 'name', 'email', 'phone', 'role', 'address',
  'professional_title', 'professional_summary',
  'linkedin_url', 'github_url', 'portfolio_url',
  'profile_picture_url', 'department', 'company_name', 'company_website',
  'marks_10_percentage', 'marks_10_year', 'marks_10_scholarship',
  'marks_12_percentage', 'marks_12_year', 'marks_12_scholarship',
  'college_name', 'college_current_year', 'college_cgpa',
  'college_completion_year', 'college_arrears',
  'skills_profile', 'email_notifications', 'profile_visible',
  'created_at', 'updated_at',
];

// GET /api/profile — get current user's full profile
router.get('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const user = await db('users').where({ id: userId }).select(SAFE_FIELDS).first();
    if (!user) return res.status(404).json({ success: false, error: { message: 'User not found' } });
    return res.json({ success: true, data: user });
  } catch (error) {
    logger.error('Failed to fetch profile', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to fetch profile' } });
  }
});

// PUT /api/profile — update profile
router.put('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const {
      name, phone, address,
      professional_title, professional_summary,
      linkedin_url, github_url, portfolio_url,
      marks_10_percentage, marks_10_year, marks_10_scholarship,
      marks_12_percentage, marks_12_year, marks_12_scholarship,
      college_name, college_current_year, college_cgpa,
      college_completion_year, college_arrears,
      skills_profile,
      email_notifications, profile_visible,
    } = req.body;

    const updates: Record<string, unknown> = { updated_at: new Date() };

    if (name !== undefined) updates.name = name;
    if (phone !== undefined) updates.phone = phone;
    if (address !== undefined) updates.address = address;
    if (professional_title !== undefined) updates.professional_title = professional_title;
    if (professional_summary !== undefined) updates.professional_summary = professional_summary;
    if (linkedin_url !== undefined) updates.linkedin_url = linkedin_url;
    if (github_url !== undefined) updates.github_url = github_url;
    if (portfolio_url !== undefined) updates.portfolio_url = portfolio_url;
    if (marks_10_percentage !== undefined) updates.marks_10_percentage = marks_10_percentage;
    if (marks_10_year !== undefined) updates.marks_10_year = marks_10_year;
    if (marks_10_scholarship !== undefined) updates.marks_10_scholarship = marks_10_scholarship;
    if (marks_12_percentage !== undefined) updates.marks_12_percentage = marks_12_percentage;
    if (marks_12_year !== undefined) updates.marks_12_year = marks_12_year;
    if (marks_12_scholarship !== undefined) updates.marks_12_scholarship = marks_12_scholarship;
    if (college_name !== undefined) updates.college_name = college_name;
    if (college_current_year !== undefined) updates.college_current_year = college_current_year;
    if (college_cgpa !== undefined) updates.college_cgpa = college_cgpa;
    if (college_completion_year !== undefined) updates.college_completion_year = college_completion_year;
    if (college_arrears !== undefined) updates.college_arrears = college_arrears;
    if (skills_profile !== undefined) updates.skills_profile = JSON.stringify(skills_profile);
    if (email_notifications !== undefined) updates.email_notifications = email_notifications;
    if (profile_visible !== undefined) updates.profile_visible = profile_visible;

    await db('users').where({ id: userId }).update(updates);
    const updated = await db('users').where({ id: userId }).select(SAFE_FIELDS).first();

    logger.info(`Profile updated for user ${userId}`);
    return res.json({ success: true, data: updated });
  } catch (error) {
    logger.error('Failed to update profile', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to update profile' } });
  }
});

export default router;
