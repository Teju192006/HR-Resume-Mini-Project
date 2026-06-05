import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../config/database';
import { config } from '../config';
import { logger } from '../utils/logger';

const router = Router();

// ── Auth helper ───────────────────────────────────────────────────────────────
function getUser(req: Request): { id: string; role: string } | null {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return null;
  try {
    const decoded = jwt.verify(auth.split(' ')[1], config.jwt.secret) as any;
    return { id: decoded.sub || decoded.id, role: decoded.role };
  } catch {
    return null;
  }
}

// ── Fraud scoring engine ──────────────────────────────────────────────────────
interface FraudSignal {
  signal: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  score: number;
  detail: string;
}

function analyzeApplication(app: Record<string, any>): {
  signals: FraudSignal[];
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  recommendation: string;
} {
  const signals: FraudSignal[] = [];

  // 1. Duplicate email across multiple applications in short window
  // (handled async — placeholder here, real check done in route)

  // 2. Suspicious email patterns
  const email: string = app.candidate_email || '';
  if (/\d{6,}/.test(email)) {
    signals.push({
      signal: 'Suspicious email pattern',
      severity: 'medium',
      score: 20,
      detail: `Email "${email}" contains a long numeric sequence, common in auto-generated accounts.`,
    });
  }
  if (email.includes('+') && email.split('+').length > 1) {
    signals.push({
      signal: 'Email alias detected',
      severity: 'low',
      score: 10,
      detail: `Email uses "+" aliasing which can be used to submit multiple applications from one inbox.`,
    });
  }

  // 3. Identical phone across many candidates
  // (async check in route)

  // 4. Very fast submission (resume uploaded within seconds of job posting)
  if (app.created_at && app.job_posted_at) {
    const diffMs = new Date(app.created_at).getTime() - new Date(app.job_posted_at).getTime();
    if (diffMs < 60_000) {
      signals.push({
        signal: 'Suspiciously fast application',
        severity: 'high',
        score: 35,
        detail: `Application submitted within ${Math.round(diffMs / 1000)}s of job posting — possible bot activity.`,
      });
    }
  }

  // 5. Fit score anomaly — very high score on first application
  const fitScore = Number(app.fit_score ?? 0);
  if (fitScore >= 98) {
    signals.push({
      signal: 'Anomalous AI fit score',
      severity: 'medium',
      score: 25,
      detail: `Fit score of ${fitScore}% is unusually high and may indicate a crafted/keyword-stuffed resume.`,
    });
  }

  // 6. Missing phone
  if (!app.candidate_phone || app.candidate_phone.trim() === '') {
    signals.push({
      signal: 'Missing contact information',
      severity: 'low',
      score: 10,
      detail: 'No phone number provided — incomplete profile.',
    });
  }

  // 7. Name contains special characters or numbers
  const name: string = app.candidate_name || '';
  if (/[^a-zA-Z\s\-'.]/.test(name)) {
    signals.push({
      signal: 'Unusual name format',
      severity: 'low',
      score: 8,
      detail: `Candidate name "${name}" contains unexpected characters.`,
    });
  }

  // 8. Disposable email domains
  const disposableDomains = ['mailinator.com', 'guerrillamail.com', 'tempmail.com', 'throwam.com', 'yopmail.com', 'sharklasers.com', 'trashmail.com'];
  const emailDomain = email.split('@')[1]?.toLowerCase() ?? '';
  if (disposableDomains.includes(emailDomain)) {
    signals.push({
      signal: 'Disposable email domain',
      severity: 'critical',
      score: 60,
      detail: `Email domain "${emailDomain}" is a known disposable/temporary email provider.`,
    });
  }

  const totalScore = Math.min(100, signals.reduce((sum, s) => sum + s.score, 0));
  const riskLevel: 'low' | 'medium' | 'high' | 'critical' =
    totalScore >= 70 ? 'critical' :
    totalScore >= 45 ? 'high' :
    totalScore >= 20 ? 'medium' : 'low';

  const recommendation =
    riskLevel === 'critical' ? 'Immediately flag and suspend — do not proceed without manual review.' :
    riskLevel === 'high'     ? 'Flag for manual review before advancing in pipeline.' :
    riskLevel === 'medium'   ? 'Monitor closely; request additional verification.' :
                               'No immediate action required.';

  return { signals, riskScore: totalScore, riskLevel, recommendation };
}

// ── GET /api/fraud/scan — scan all applications for fraud signals ─────────────
router.get('/scan', async (req: Request, res: Response) => {
  const user = getUser(req);
  if (!user || !['Admin', 'HR_Manager'].includes(user.role)) {
    return res.status(403).json({ success: false, error: { message: 'Access denied' } });
  }

  try {
    const applications = await db('applications as a')
      .leftJoin('jobs as j', 'a.job_id', 'j.id')
      .leftJoin('resume_scores as rs', 'rs.application_id', 'a.id')
      .select(
        'a.id', 'a.candidate_name', 'a.candidate_email', 'a.candidate_phone',
        'a.status', 'a.created_at',
        'j.title as job_title', 'j.created_at as job_posted_at',
        'rs.fit_score'
      )
      .orderBy('a.created_at', 'desc')
      .limit(500);

    // Async enrichment: duplicate email/phone detection
    const emailCounts: Record<string, number> = {};
    const phoneCounts: Record<string, number> = {};
    applications.forEach((a: any) => {
      if (a.candidate_email) emailCounts[a.candidate_email] = (emailCounts[a.candidate_email] || 0) + 1;
      if (a.candidate_phone) phoneCounts[a.candidate_phone] = (phoneCounts[a.candidate_phone] || 0) + 1;
    });

    const results = applications.map((app: any) => {
      const analysis = analyzeApplication(app);

      // Inject duplicate signals
      if (emailCounts[app.candidate_email] > 2) {
        analysis.signals.push({
          signal: 'Duplicate email across applications',
          severity: 'high',
          score: 30,
          detail: `This email appears in ${emailCounts[app.candidate_email]} applications.`,
        });
        analysis.riskScore = Math.min(100, analysis.riskScore + 30);
      }
      if (app.candidate_phone && phoneCounts[app.candidate_phone] > 3) {
        analysis.signals.push({
          signal: 'Duplicate phone number',
          severity: 'medium',
          score: 20,
          detail: `Phone number shared across ${phoneCounts[app.candidate_phone]} applications.`,
        });
        analysis.riskScore = Math.min(100, analysis.riskScore + 20);
      }

      // Recalculate risk level after injection
      const finalScore = analysis.riskScore;
      const riskLevel: 'low' | 'medium' | 'high' | 'critical' =
        finalScore >= 70 ? 'critical' :
        finalScore >= 45 ? 'high' :
        finalScore >= 20 ? 'medium' : 'low';

      return {
        applicationId: app.id,
        candidateName: app.candidate_name,
        candidateEmail: app.candidate_email,
        jobTitle: app.job_title || 'N/A',
        status: app.status,
        submittedAt: app.created_at,
        riskScore: finalScore,
        riskLevel,
        signals: analysis.signals,
        recommendation: analysis.recommendation,
      };
    });

    // Summary stats
    const summary = {
      total: results.length,
      critical: results.filter((r: any) => r.riskLevel === 'critical').length,
      high: results.filter((r: any) => r.riskLevel === 'high').length,
      medium: results.filter((r: any) => r.riskLevel === 'medium').length,
      low: results.filter((r: any) => r.riskLevel === 'low').length,
      flagged: results.filter((r: any) => r.riskLevel !== 'low').length,
    };

    logger.info(`Fraud scan completed by ${user.id}: ${summary.flagged} flagged out of ${summary.total}`);

    return res.json({ success: true, data: { summary, results } });
  } catch (error) {
    logger.error('Fraud scan failed', { error });
    return res.status(500).json({ success: false, error: { message: 'Fraud scan failed' } });
  }
});

// ── GET /api/fraud/application/:id — deep scan a single application ───────────
router.get('/application/:id', async (req: Request, res: Response) => {
  const user = getUser(req);
  if (!user || !['Admin', 'HR_Manager'].includes(user.role)) {
    return res.status(403).json({ success: false, error: { message: 'Access denied' } });
  }

  try {
    const { id } = req.params;
    const app = await db('applications as a')
      .leftJoin('jobs as j', 'a.job_id', 'j.id')
      .leftJoin('resume_scores as rs', 'rs.application_id', 'a.id')
      .select(
        'a.*',
        'j.title as job_title', 'j.created_at as job_posted_at',
        'rs.fit_score', 'rs.ai_summary'
      )
      .where('a.id', id)
      .first();

    if (!app) {
      return res.status(404).json({ success: false, error: { message: 'Application not found' } });
    }

    // Check duplicates for this specific candidate
    const emailDupes = await db('applications')
      .where({ candidate_email: app.candidate_email })
      .count('id as count')
      .first();
    const phoneDupes = app.candidate_phone
      ? await db('applications').where({ candidate_phone: app.candidate_phone }).count('id as count').first()
      : { count: 0 };

    const analysis = analyzeApplication(app);

    const emailCount = Number((emailDupes as any)?.count ?? 0);
    const phoneCount = Number((phoneDupes as any)?.count ?? 0);

    if (emailCount > 2) {
      analysis.signals.push({
        signal: 'Duplicate email across applications',
        severity: 'high',
        score: 30,
        detail: `This email appears in ${emailCount} applications.`,
      });
      analysis.riskScore = Math.min(100, analysis.riskScore + 30);
    }
    if (phoneCount > 3) {
      analysis.signals.push({
        signal: 'Duplicate phone number',
        severity: 'medium',
        score: 20,
        detail: `Phone number shared across ${phoneCount} applications.`,
      });
      analysis.riskScore = Math.min(100, analysis.riskScore + 20);
    }

    const finalScore = analysis.riskScore;
    const riskLevel: 'low' | 'medium' | 'high' | 'critical' =
      finalScore >= 70 ? 'critical' :
      finalScore >= 45 ? 'high' :
      finalScore >= 20 ? 'medium' : 'low';

    return res.json({
      success: true,
      data: {
        applicationId: app.id,
        candidateName: app.candidate_name,
        candidateEmail: app.candidate_email,
        candidatePhone: app.candidate_phone,
        jobTitle: app.job_title || 'N/A',
        status: app.status,
        submittedAt: app.created_at,
        fitScore: app.fit_score,
        aiSummary: app.ai_summary,
        riskScore: finalScore,
        riskLevel,
        signals: analysis.signals,
        recommendation: analysis.recommendation,
        duplicateStats: { emailCount, phoneCount },
      },
    });
  } catch (error) {
    logger.error('Single application fraud scan failed', { error });
    return res.status(500).json({ success: false, error: { message: 'Fraud analysis failed' } });
  }
});

// ── POST /api/fraud/flag/:id — manually flag an application ──────────────────
router.post('/flag/:id', async (req: Request, res: Response) => {
  const user = getUser(req);
  if (!user || !['Admin', 'HR_Manager'].includes(user.role)) {
    return res.status(403).json({ success: false, error: { message: 'Access denied' } });
  }

  try {
    const { id } = req.params;
    const { reason } = req.body as { reason?: string };

    const app = await db('applications').where({ id }).first();
    if (!app) {
      return res.status(404).json({ success: false, error: { message: 'Application not found' } });
    }

    await db('applications').where({ id }).update({
      status: 'rejected',
      updated_at: new Date(),
    });

    logger.info(`Application ${id} manually flagged as fraud by user ${user.id}. Reason: ${reason || 'none'}`);

    return res.json({
      success: true,
      data: { message: 'Application flagged and rejected', applicationId: id, reason: reason || null },
    });
  } catch (error) {
    logger.error('Flag application failed', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to flag application' } });
  }
});

// ── GET /api/fraud/stats — aggregate fraud statistics ────────────────────────
router.get('/stats', async (req: Request, res: Response) => {
  const user = getUser(req);
  if (!user || !['Admin', 'HR_Manager'].includes(user.role)) {
    return res.status(403).json({ success: false, error: { message: 'Access denied' } });
  }

  try {
    const [totalApps, rejectedApps, emailDupes, phoneDupes] = await Promise.all([
      db('applications').count('id as count').first(),
      db('applications').where({ status: 'rejected' }).count('id as count').first(),
      db('applications')
        .select('candidate_email')
        .groupBy('candidate_email')
        .havingRaw('COUNT(id) > 2')
        .count('id as count'),
      db('applications')
        .whereNotNull('candidate_phone')
        .select('candidate_phone')
        .groupBy('candidate_phone')
        .havingRaw('COUNT(id) > 3')
        .count('id as count'),
    ]);

    return res.json({
      success: true,
      data: {
        totalApplications: Number((totalApps as any)?.count ?? 0),
        rejectedApplications: Number((rejectedApps as any)?.count ?? 0),
        duplicateEmailGroups: (emailDupes as any[]).length,
        duplicatePhoneGroups: (phoneDupes as any[]).length,
        lastScanned: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error('Fraud stats failed', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to load fraud stats' } });
  }
});

export default router;
