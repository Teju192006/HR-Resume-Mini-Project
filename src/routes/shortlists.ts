import { Router, Request, Response } from 'express';
import { db } from '../config/database';
import { logger } from '../utils/logger';

const router = Router();

// GET /api/shortlists — get all shortlisted candidates (fit_score >= 75)
router.get('/', async (_req: Request, res: Response) => {
  try {
    const shortlisted = await db('resume_scores as rs')
      .join('candidate_profiles as cp', 'rs.candidate_profile_id', 'cp.id')
      .leftJoin('jobs as j', 'rs.job_id', 'j.id')
      .where('rs.decision', 'Shortlist')
      .select(
        'rs.*',
        'cp.phone',
        'cp.skills',
        'cp.education',
        'cp.resume_drive_view_link',
        'j.title as job_title_full',
        'j.company as job_company',
        'j.department'
      )
      .orderBy('rs.fit_score', 'desc');

    return res.json({ success: true, data: shortlisted });
  } catch (error) {
    logger.error('Failed to fetch shortlists', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to fetch shortlists' } });
  }
});

// GET /api/shortlists/job/:jobId — shortlisted candidates for a specific job
router.get('/job/:jobId', async (req: Request, res: Response) => {
  try {
    const shortlisted = await db('resume_scores as rs')
      .join('candidate_profiles as cp', 'rs.candidate_profile_id', 'cp.id')
      .where({ 'rs.job_id': req.params.jobId, 'rs.decision': 'Shortlist' })
      .select('rs.*', 'cp.phone', 'cp.skills', 'cp.education', 'cp.resume_drive_view_link')
      .orderBy('rs.fit_score', 'desc');

    return res.json({ success: true, data: shortlisted });
  } catch (error) {
    logger.error('Failed to fetch job shortlist', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to fetch shortlist' } });
  }
});

export default router;
