import { Router, Request, Response } from 'express';
import { db } from '../config/database';
import { logger } from '../utils/logger';

const router = Router();

// GET /api/analytics — latest analytics snapshot + live counts
router.get('/', async (_req: Request, res: Response) => {
  try {
    // Live counts from DB
    const [totalApps]       = await db('applications').count('id as count');
    const [shortlisted]     = await db('resume_scores').where('decision', 'Shortlist').count('id as count');
    const [rejected]        = await db('resume_scores').where('decision', 'Reject').count('id as count');
    const [hired]           = await db('applications').where('status', 'hired').count('id as count');
    const [activeJobs]      = await db('jobs').where('status', 'active').count('id as count');
    const avgScore          = await db('resume_scores').avg('fit_score as avg').first();

    const pipelineRaw = await db('applications')
      .select('status')
      .count('id as count')
      .groupBy('status');

    const pipeline: Record<string, number> = {};
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    pipelineRaw.forEach((row: any) => {
      pipeline[row.status] = Number(row.count);
    });

    const totalApplications = Number(totalApps.count);
    const totalHired        = Number(hired.count);
    const hiringRate        = totalApplications > 0
      ? parseFloat(((totalHired / totalApplications) * 100).toFixed(2))
      : 0;

    // Latest stored weekly report
    const latestReport = await db('analytics')
      .where('report_type', 'weekly')
      .orderBy('report_date', 'desc')
      .first();

    return res.json({
      success: true,
      data: {
        live: {
          totalApplications,
          totalShortlisted: Number(shortlisted.count),
          totalRejected:    Number(rejected.count),
          totalHired,
          activeJobs:       Number(activeJobs.count),
          averageFitScore:  parseFloat(Number(avgScore?.avg || 0).toFixed(2)),
          hiringRate,
          pipeline,
        },
        latestWeeklyReport: latestReport || null,
      },
    });
  } catch (error) {
    logger.error('Failed to fetch analytics', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to fetch analytics' } });
  }
});

// POST /api/analytics — store a generated analytics report (called by n8n weekly workflow)
router.post('/', async (req: Request, res: Response) => {
  try {
    const {
      report_date, report_type, total_applications, total_shortlisted,
      total_rejected, total_hired, average_fit_score, hiring_rate,
      time_to_hire_days, active_jobs, pipeline_breakdown, top_skills_demanded,
    } = req.body;

    const [id] = await db('analytics').insert({
      report_date: report_date || new Date().toISOString().split('T')[0],
      report_type: report_type || 'weekly',
      total_applications, total_shortlisted, total_rejected, total_hired,
      average_fit_score, hiring_rate, time_to_hire_days, active_jobs,
      pipeline_breakdown: typeof pipeline_breakdown === 'string'
        ? pipeline_breakdown : JSON.stringify(pipeline_breakdown || {}),
      top_skills_demanded: typeof top_skills_demanded === 'string'
        ? top_skills_demanded : JSON.stringify(top_skills_demanded || []),
    }).returning('id');

    const report = await db('analytics').where({ id }).first();
    return res.status(201).json({ success: true, data: report });
  } catch (error) {
    logger.error('Failed to store analytics report', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to store analytics report' } });
  }
});

export default router;
