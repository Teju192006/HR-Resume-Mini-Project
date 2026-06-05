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

// GET /api/jobs/:id/applicants — list applicants for a specific job
router.get('/:id/applicants', async (req: Request, res: Response) => {
  try {
    const applicants = await db('applications as a')
      .leftJoin('jobs as j', 'a.job_id', 'j.id')
      .leftJoin('candidate_profiles as cp', 'a.candidate_profile_id', 'cp.id')
      .leftJoin('resume_scores as rs', function () {
        this.on('rs.application_id', '=', 'a.id')
          .andOn('rs.id', '=', db.raw('(SELECT id FROM resume_scores WHERE application_id = a.id ORDER BY created_at DESC LIMIT 1)'))
      })
      .select(
        'a.id as application_id',
        'a.job_id',
        'j.title as job_title',
        'j.company as job_company',
        'a.candidate_profile_id',
        'a.candidate_name',
        'a.candidate_email',
        'a.candidate_phone',
        'a.status',
        'a.resume_file_name',
        'a.resume_drive_view_link',
        'a.resume_drive_download_link',
        'a.cover_letter',
        'a.cover_letter_file_name',
        'a.cover_letter_drive_view_link',
        'a.cover_letter_drive_download_link',
        'a.created_at',
        'cp.experience',
        'cp.skills',
        'cp.summary',
        'cp.education',
        'cp.certifications',
        'rs.fit_score',
        'rs.decision',
        'rs.ai_summary',
        'rs.job_title as evaluated_for_job'
      )
      .where('a.job_id', req.params.id)
      .orderBy('a.created_at', 'desc');

    return res.json({ success: true, data: applicants });
  } catch (error) {
    logger.error('Failed to fetch job applicants', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to fetch job applicants' } });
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
