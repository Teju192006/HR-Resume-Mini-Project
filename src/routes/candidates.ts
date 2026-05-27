import { Router, Request, Response } from 'express';
import { db } from '../config/database';
import { logger } from '../utils/logger';

const router = Router();

// GET /api/candidates — list all candidates with their latest score
router.get('/', async (_req: Request, res: Response) => {
  try {
    const candidates = await db('candidate_profiles as cp')
      .leftJoin('resume_scores as rs', function () {
        this.on('rs.candidate_profile_id', '=', 'cp.id')
          .andOn('rs.id', '=',
            db.raw('(SELECT id FROM resume_scores WHERE candidate_profile_id = cp.id ORDER BY created_at DESC LIMIT 1)')
          );
      })
      .select(
        'cp.*',
        'rs.fit_score',
        'rs.decision',
        'rs.strengths',
        'rs.gaps',
        'rs.ai_summary',
        'rs.job_title as evaluated_for_job'
      )
      .orderBy('rs.fit_score', 'desc');

    return res.json({ success: true, data: candidates });
  } catch (error) {
    logger.error('Failed to fetch candidates', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to fetch candidates' } });
  }
});

// GET /api/candidates/:id
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const candidate = await db('candidate_profiles').where({ id: req.params.id }).first();
    if (!candidate) return res.status(404).json({ success: false, error: { message: 'Candidate not found' } });

    const scores = await db('resume_scores')
      .where({ candidate_profile_id: req.params.id })
      .orderBy('created_at', 'desc');

    const applications = await db('applications')
      .where({ candidate_profile_id: req.params.id })
      .leftJoin('jobs', 'applications.job_id', 'jobs.id')
      .select('applications.*', 'jobs.title as job_title', 'jobs.company');

    return res.json({ success: true, data: { ...candidate, scores, applications } });
  } catch (error) {
    logger.error('Failed to fetch candidate', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to fetch candidate' } });
  }
});

// POST /api/candidates — create/upsert candidate profile (called by n8n after parsing)
router.post('/', async (req: Request, res: Response) => {
  try {
    const {
      name, email, phone, skills, experience, education,
      certifications, summary, raw_resume_text,
      resume_drive_file_id, resume_drive_view_link,
      resume_drive_download_link, resume_file_name,
    } = req.body;

    if (!name || !email) {
      return res.status(400).json({ success: false, error: { message: 'Name and email are required' } });
    }

    // Upsert by email
    const existing = await db('candidate_profiles').where({ email }).first();

    if (existing) {
      await db('candidate_profiles').where({ email }).update({
        name, phone,
        skills: typeof skills === 'string' ? skills : JSON.stringify(skills || []),
        experience, education,
        certifications: typeof certifications === 'string' ? certifications : JSON.stringify(certifications || []),
        summary, raw_resume_text,
        resume_drive_file_id, resume_drive_view_link,
        resume_drive_download_link, resume_file_name,
        parse_status: 'parsed',
        parsed_at: new Date(),
        updated_at: new Date(),
      });
      const updated = await db('candidate_profiles').where({ email }).first();
      return res.json({ success: true, data: updated });
    }

    const [id] = await db('candidate_profiles').insert({
      name, email, phone,
      skills: typeof skills === 'string' ? skills : JSON.stringify(skills || []),
      experience, education,
      certifications: typeof certifications === 'string' ? certifications : JSON.stringify(certifications || []),
      summary, raw_resume_text,
      resume_drive_file_id, resume_drive_view_link,
      resume_drive_download_link, resume_file_name,
      parse_status: 'parsed',
      parsed_at: new Date(),
    }).returning('id');

    const created = await db('candidate_profiles').where({ id }).first();
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    logger.error('Failed to create candidate profile', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to create candidate profile' } });
  }
});

export default router;
