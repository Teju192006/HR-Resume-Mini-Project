import { Router, Request, Response } from 'express';
import { db } from '../config/database';
import { logger } from '../utils/logger';

const router = Router();

// GET /api/jobs — list all active jobs
router.get('/', async (_req: Request, res: Response) => {
  try {
    const jobs = await db('jobs').where({ status: 'active' }).orderBy('created_at', 'desc');
    return res.json({ success: true, data: jobs });
  } catch (error) {
    logger.error('Failed to fetch jobs', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to fetch jobs' } });
  }
});

// GET /api/jobs/:id
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const job = await db('jobs').where({ id: req.params.id }).first();
    if (!job) return res.status(404).json({ success: false, error: { message: 'Job not found' } });
    return res.json({ success: true, data: job });
  } catch (error) {
    logger.error('Failed to fetch job', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to fetch job' } });
  }
});

// POST /api/jobs — create job (HR Manager)
router.post('/', async (req: Request, res: Response) => {
  try {
    const {
      title, company, department, location, type, work_mode,
      salary_range, salary_min, salary_max, description,
      responsibilities, requirements, nice_to_have, benefits,
      experience_required, deadline, featured, posted_by,
    } = req.body;

    if (!title || !company) {
      return res.status(400).json({ success: false, error: { message: 'Title and company are required' } });
    }

    const [id] = await db('jobs').insert({
      title, company, department, location, type, work_mode,
      salary_range, salary_min, salary_max, description,
      responsibilities: JSON.stringify(responsibilities || []),
      requirements: JSON.stringify(requirements || []),
      nice_to_have: JSON.stringify(nice_to_have || []),
      benefits: JSON.stringify(benefits || []),
      experience_required, deadline, featured: featured || false,
      posted_by, status: 'active',
    }).returning('id');

    const job = await db('jobs').where({ id }).first();
    return res.status(201).json({ success: true, data: job });
  } catch (error) {
    logger.error('Failed to create job', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to create job' } });
  }
});

// PUT /api/jobs/:id
router.put('/:id', async (req: Request, res: Response) => {
  try {
    await db('jobs').where({ id: req.params.id }).update({ ...req.body, updated_at: new Date() });
    const job = await db('jobs').where({ id: req.params.id }).first();
    return res.json({ success: true, data: job });
  } catch (error) {
    logger.error('Failed to update job', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to update job' } });
  }
});

// DELETE /api/jobs/:id
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    await db('jobs').where({ id: req.params.id }).update({ status: 'closed' });
    return res.json({ success: true, data: { message: 'Job closed successfully' } });
  } catch (error) {
    logger.error('Failed to delete job', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to close job' } });
  }
});

export default router;
