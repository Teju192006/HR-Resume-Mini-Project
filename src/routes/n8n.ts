/**
 * n8n Webhook Receiver
 *
 * These endpoints are called by n8n workflows to push data into the system.
 *
 * Workflow 1 — Resume Upload Pipeline:
 *   POST /api/n8n/resume-uploaded
 *   Called after n8n downloads a resume from Google Drive and extracts text.
 *
 * Workflow 2 — AI Evaluation Result:
 *   POST /api/n8n/evaluation-result
 *   Called after n8n runs AI scoring on a candidate for a job.
 *
 * Workflow 3 — Weekly Analytics:
 *   POST /api/n8n/weekly-analytics
 *   Called by n8n weekly trigger to store the generated analytics report.
 *
 * Workflow 4 — Interview Scheduled:
 *   POST /api/n8n/interview-scheduled
 *   Called after n8n creates a calendar event for an interview.
 */

import { Router, Request, Response } from 'express';
import { db } from '../config/database';
import { logger } from '../utils/logger';

const router = Router();

// ── Workflow 1: Resume uploaded to Google Drive ───────────────────────────────
// n8n detects new file in Resumes_Received folder, extracts text, calls this endpoint
router.post('/resume-uploaded', async (req: Request, res: Response) => {
  try {
    const {
      name, email, phone, skills, experience, education,
      certifications, summary, raw_resume_text,
      resume_drive_file_id, resume_drive_view_link,
      resume_drive_download_link, resume_file_name,
    } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, error: { message: 'Email is required' } });
    }

    // Upsert candidate profile
    const existing = await db('candidate_profiles').where({ email }).first();

    let profileId: number;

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
      profileId = existing.id;
    } else {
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
      profileId = id;
    }

    logger.info(`n8n: Resume uploaded and profile saved for ${email} (profile ID: ${profileId})`);

    return res.status(201).json({
      success: true,
      data: { message: 'Candidate profile saved', profileId },
    });
  } catch (error) {
    logger.error('n8n resume-uploaded webhook failed', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to save candidate profile' } });
  }
});

// ── Workflow 2: AI evaluation result ─────────────────────────────────────────
// n8n runs AI scoring and calls this endpoint with the result
router.post('/evaluation-result', async (req: Request, res: Response) => {
  try {
    const {
      candidate_email, job_id, candidate_name, job_title,
      fit_score, strengths, gaps, decision, ai_summary, ai_model_used,
      application_id,
    } = req.body;

    if (!candidate_email || !job_id || fit_score === undefined) {
      return res.status(400).json({
        success: false,
        error: { message: 'candidate_email, job_id, and fit_score are required' },
      });
    }

    // Resolve candidate profile
    const profile = await db('candidate_profiles').where({ email: candidate_email }).first();
    const profileId = profile?.id || null;

    // Determine decision from score if not provided
    let resolvedDecision = decision;
    if (!resolvedDecision) {
      const score = parseFloat(fit_score);
      if (score >= 75)      resolvedDecision = 'Shortlist';
      else if (score >= 50) resolvedDecision = 'Consider';
      else                  resolvedDecision = 'Reject';
    }

    const [id] = await db('resume_scores').insert({
      application_id: application_id || null,
      job_id,
      candidate_profile_id: profileId,
      candidate_name,
      candidate_email,
      job_title,
      fit_score: parseFloat(fit_score),
      strengths,
      gaps,
      decision: resolvedDecision,
      ai_summary,
      ai_model_used: ai_model_used || 'unknown',
    }).returning('id');

    // Update application status if application_id provided
    if (application_id) {
      const newStatus = resolvedDecision === 'Shortlist' ? 'shortlisted'
        : resolvedDecision === 'Reject' ? 'rejected' : 'review';
      await db('applications').where({ id: application_id }).update({ status: newStatus });
    }

    logger.info(`n8n: Evaluation saved for ${candidate_email} — Score: ${fit_score}, Decision: ${resolvedDecision}`);

    return res.status(201).json({
      success: true,
      data: {
        scoreId: id,
        decision: resolvedDecision,
        fit_score: parseFloat(fit_score),
        shouldNotify: parseFloat(fit_score) >= 75,
      },
    });
  } catch (error) {
    logger.error('n8n evaluation-result webhook failed', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to save evaluation result' } });
  }
});

// ── Workflow 3: Weekly analytics report ──────────────────────────────────────
router.post('/weekly-analytics', async (req: Request, res: Response) => {
  try {
    const {
      total_applications, total_shortlisted, total_rejected, total_hired,
      average_fit_score, hiring_rate, time_to_hire_days, active_jobs,
      pipeline_breakdown, top_skills_demanded,
    } = req.body;

    const [id] = await db('analytics').insert({
      report_date: new Date().toISOString().split('T')[0],
      report_type: 'weekly',
      total_applications, total_shortlisted, total_rejected, total_hired,
      average_fit_score, hiring_rate, time_to_hire_days, active_jobs,
      pipeline_breakdown: typeof pipeline_breakdown === 'string'
        ? pipeline_breakdown : JSON.stringify(pipeline_breakdown || {}),
      top_skills_demanded: typeof top_skills_demanded === 'string'
        ? top_skills_demanded : JSON.stringify(top_skills_demanded || []),
      email_sent: true,
    }).returning('id');

    logger.info(`n8n: Weekly analytics report stored (ID: ${id})`);

    return res.status(201).json({ success: true, data: { reportId: id } });
  } catch (error) {
    logger.error('n8n weekly-analytics webhook failed', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to store analytics report' } });
  }
});

// ── Workflow 4: Interview scheduled ──────────────────────────────────────────
router.post('/interview-scheduled', async (req: Request, res: Response) => {
  try {
    const {
      application_id, job_id, candidate_name, candidate_email,
      interviewer_name, interviewer_email, scheduled_at,
      duration_minutes, meeting_link, calendar_event_id,
    } = req.body;

    if (!candidate_email || !scheduled_at) {
      return res.status(400).json({
        success: false,
        error: { message: 'candidate_email and scheduled_at are required' },
      });
    }

    const [id] = await db('interviews').insert({
      application_id, job_id, candidate_name, candidate_email,
      interviewer_name, interviewer_email,
      scheduled_at: new Date(scheduled_at),
      duration_minutes: duration_minutes || 60,
      meeting_link, calendar_event_id,
      status: 'scheduled',
    }).returning('id');

    // Update application status
    if (application_id) {
      await db('applications').where({ id: application_id }).update({ status: 'interview' });
    }

    logger.info(`n8n: Interview scheduled for ${candidate_email} at ${scheduled_at}`);

    return res.status(201).json({ success: true, data: { interviewId: id } });
  } catch (error) {
    logger.error('n8n interview-scheduled webhook failed', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to save interview' } });
  }
});

// ── GET /api/n8n/pending-evaluations ─────────────────────────────────────────
// n8n daily workflow polls this to get candidates that need AI evaluation
router.get('/pending-evaluations', async (_req: Request, res: Response) => {
  try {
    // Candidates with parsed resumes but no score yet
    const pending = await db('candidate_profiles as cp')
      .leftJoin('resume_scores as rs', 'rs.candidate_profile_id', 'cp.id')
      .whereNull('rs.id')
      .where('cp.parse_status', 'parsed')
      .select('cp.*');

    return res.json({ success: true, data: pending });
  } catch (error) {
    logger.error('Failed to fetch pending evaluations', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to fetch pending evaluations' } });
  }
});

// ── GET /api/n8n/active-jobs ──────────────────────────────────────────────────
// n8n uses this to get active job descriptions for matching
router.get('/active-jobs', async (_req: Request, res: Response) => {
  try {
    const jobs = await db('jobs').where({ status: 'active' }).select(
      'id', 'title', 'company', 'description', 'requirements', 'experience_required'
    );
    return res.json({ success: true, data: jobs });
  } catch (error) {
    logger.error('Failed to fetch active jobs for n8n', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to fetch jobs' } });
  }
});

export default router;
