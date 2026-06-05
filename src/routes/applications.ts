import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { uploadToDrive } from '../config/googleDrive';
import { db } from '../config/database';
import { config } from '../config';
import jwt from 'jsonwebtoken';
import { logger } from '../utils/logger';
import { broadcastNotification, pushNotification } from './notifications';

const router = Router();

// ── Multer: memory storage, type + size validation ────────────────────────────
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, DOC, and DOCX files are accepted'));
    }
  },
});

const isDriveConfigured = (): boolean => {
  const url = config.googleDrive.scriptUrl;
  return !!url && url.startsWith('https://script.google.com/macros/');
};

const saveLocally = (folder: string, fileName: string, buffer: Buffer): string => {
  const dir = path.join(process.cwd(), 'uploads', folder);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const filePath = path.join(dir, fileName);
  fs.writeFileSync(filePath, buffer);
  return filePath;
};

// ── POST /api/applications ────────────────────────────────────────────────────
router.post('/', upload.fields([{ name: 'resume', maxCount: 1 }, { name: 'coverLetterFile', maxCount: 1 }]), async (req: Request, res: Response) => {
  try {
    const { name, email, phone, coverLetter, jobId, jobTitle, company } = req.body;
    const files = req.files as { resume?: any[]; coverLetterFile?: any[] };
    const resumeFile = files?.resume?.[0];
    const coverLetterFile = files?.coverLetterFile?.[0];

    if (!name || !email || !phone) {
      return res.status(400).json({
        success: false,
        error: { message: 'Name, email, and phone are required' },
      });
    }

    if (!resumeFile) {
      return res.status(400).json({
        success: false,
        error: { message: 'Resume file is required' },
      });
    }

    // Build descriptive filename
    const ext = path.extname(resumeFile.originalname) || '.pdf';
    const safeName = (name as string).replace(/[^a-zA-Z0-9]/g, '_');
    const safeJob  = (jobTitle as string || 'Application').replace(/[^a-zA-Z0-9]/g, '_');
    const safeCo   = (company as string || 'Company').replace(/[^a-zA-Z0-9]/g, '_');
    const fileName = `${safeJob}_${safeCo}_${safeName}_${Date.now()}${ext}`;
    const coverLetterFileName = coverLetterFile ? `${safeJob}_${safeCo}_${safeName}_${Date.now()}_cover${path.extname(coverLetterFile.originalname) || '.pdf'}` : null;

    let driveFileId: string | undefined;
    let driveViewLink: string | undefined;
    let driveDownloadLink: string | undefined;
    let coverLetterDriveFileId: string | undefined;
    let coverLetterViewLink: string | undefined;
    let coverLetterDownloadLink: string | undefined;
    let storage: 'google_drive' | 'local' = 'local';

    if (isDriveConfigured()) {
      logger.info(`Uploading resume to Google Drive: ${fileName}`);
      const driveResult = await uploadToDrive(fileName, resumeFile.mimetype, resumeFile.buffer);
      logger.info(`Resume uploaded. Drive file ID: ${driveResult.fileId}`);
      driveFileId = driveResult.fileId;
      driveViewLink = driveResult.webViewLink;
      driveDownloadLink = driveResult.webContentLink;
      storage = 'google_drive';

      if (coverLetterFile && coverLetterFileName) {
        logger.info(`Uploading cover letter to Google Drive: ${coverLetterFileName}`);
        const coverLetterResult = await uploadToDrive(coverLetterFileName, coverLetterFile.mimetype, coverLetterFile.buffer);
        logger.info(`Cover letter uploaded. Drive file ID: ${coverLetterResult.fileId}`);
        coverLetterDriveFileId = coverLetterResult.fileId;
        coverLetterViewLink = coverLetterResult.webViewLink;
        coverLetterDownloadLink = coverLetterResult.webContentLink;
      }
    } else {
      logger.warn('Google Drive not configured — saving locally');
      saveLocally('resumes', fileName, resumeFile.buffer);
      if (coverLetterFile && coverLetterFileName) {
        saveLocally('cover_letters', coverLetterFileName, coverLetterFile.buffer);
      }
    }

    // ── Upsert candidate_profile ──────────────────────────────────────────────
    let profileId: number | null = null;
    try {
      const existing = await db('candidate_profiles').where({ email }).first();
      if (existing) {
        await db('candidate_profiles').where({ email }).update({
          name, phone,
          resume_file_name: fileName,
          resume_drive_file_id: driveFileId || null,
          resume_drive_view_link: driveViewLink || null,
          resume_drive_download_link: driveDownloadLink || null,
          parse_status: 'pending',
          updated_at: new Date(),
        });
        profileId = existing.id;
      } else {
        const [id] = await db('candidate_profiles').insert({
          name, email, phone,
          resume_file_name: fileName,
          resume_drive_file_id: driveFileId || null,
          resume_drive_view_link: driveViewLink || null,
          resume_drive_download_link: driveDownloadLink || null,
          parse_status: 'pending',
        }).returning('id');
        profileId = id;
      }
    } catch (dbErr) {
      logger.warn('Could not upsert candidate_profile (table may not exist yet)', { error: dbErr });
    }

    // ── Insert application record ─────────────────────────────────────────────
    let applicationId: number | null = null;
    try {
      const [appId] = await db('applications').insert({
        job_id: jobId ? parseInt(jobId) : null,
        candidate_profile_id: profileId,
        candidate_name: name,
        candidate_email: email,
        candidate_phone: phone,
        cover_letter: coverLetter || null,
        resume_file_name: fileName,
        resume_drive_file_id: driveFileId || null,
        resume_drive_view_link: driveViewLink || null,
        resume_drive_download_link: driveDownloadLink || null,
        cover_letter_file_name: coverLetterFileName || null,
        cover_letter_drive_file_id: coverLetterDriveFileId || null,
        cover_letter_drive_view_link: coverLetterViewLink || null,
        cover_letter_drive_download_link: coverLetterDownloadLink || null,
        status: 'pending_admin', // Requires Admin approval before HR sees it
      }).returning('id');
      applicationId = appId;
      logger.info(`Application saved to DB (ID: ${applicationId}) — pending admin approval`);

      // Notify all Admins about new application pending approval
      try {
        const adminUsers = await db('users').where({ role: 'Admin' }).select('id');
        const adminPayload = {
          id: `app-${applicationId}-${Date.now()}`,
          type: 'application',
          title: 'New Application — Pending Approval',
          message: `${name} applied for ${jobTitle || 'a position'}${company ? ' at ' + company : ''}. Awaiting your approval.`,
          time: new Date().toISOString(),
          read: false,
          icon: 'briefcase',
        };
        if (adminUsers && adminUsers.length) {
          adminUsers.forEach((u: any) => pushNotification(u.id, adminPayload));
        } else {
          broadcastNotification(adminPayload);
        }
      } catch (notifyErr) {
        logger.warn('Failed to notify admins of new application', { error: notifyErr });
      }
    } catch (dbErr) {
      logger.warn('Could not insert application record', { error: dbErr });
    }

    return res.status(201).json({
      success: true,
      data: {
        message: storage === 'google_drive'
          ? 'Application submitted! Resume saved to Google Drive.'
          : 'Application submitted! Resume saved locally.',
        application: {
          id: applicationId,
          jobId, jobTitle, company,
          candidate: { name, email, phone },
          coverLetter: coverLetter || null,
          resume: {
            storage,
            fileName,
            driveFileId,
            viewLink: driveViewLink,
            downloadLink: driveDownloadLink,
          },
          coverLetterFile: coverLetterFileName ? {
            fileName: coverLetterFileName,
            driveFileId: coverLetterDriveFileId,
            viewLink: coverLetterViewLink,
            downloadLink: coverLetterDownloadLink,
          } : null,
          submittedAt: new Date().toISOString(),
        },
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logger.error('Application submission failed:', { error: message });

    if (message.includes('File too large')) {
      return res.status(400).json({ success: false, error: { message: 'File size must be under 5MB' } });
    }
    if (message.includes('Only PDF')) {
      return res.status(400).json({ success: false, error: { message } });
    }

    return res.status(500).json({
      success: false,
      error: { message: message.includes('Apps Script') ? message : 'Failed to submit application. Please try again.' },
    });
  }
});

// ── GET /api/applications — list all applications ────────────────────────────
router.get('/', async (_req: Request, res: Response) => {
  try {
    const applications = await db('applications as a')
      .leftJoin('jobs as j', 'a.job_id', 'j.id')
      .leftJoin('resume_scores as rs', 'rs.application_id', 'a.id')
      .leftJoin('users as approver', db.raw('a.last_approval_by::text = approver.id::text'))
      .select(
        'a.*',
        'approver.name as last_approval_by_name',
        'j.title as job_title',
        'j.company as job_company',
        'j.department',
        'rs.fit_score',
        'rs.decision',
        'rs.ai_summary'
      )
      .orderBy('a.created_at', 'desc');

    return res.json({ success: true, data: applications });
  } catch (error) {
    logger.error('Failed to fetch applications', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to fetch applications' } });
  }
});

// ── GET /api/applications/:id/approvals — application approval history ─────────
router.get('/:id/approvals', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const approvals = await db('application_approvals as aa')
      .leftJoin('users as approver', db.raw('aa.approver_id::text = approver.id::text'))
      .select(
        'aa.id',
        'aa.application_id',
        'aa.approver_id',
        'approver.name as approver_name',
        'aa.flow',
        'aa.status',
        'aa.notes',
        'aa.meta',
        'aa.created_at'
      )
      .where('aa.application_id', id)
      .orderBy('aa.created_at', 'desc');

    return res.json({ success: true, data: approvals });
  } catch (error) {
    logger.error('Failed to fetch approval history', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to load approval history' } });
  }
});

// ── GET /api/applications/:id — single application with resume links ──────────
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const application = await db('applications as a')
      .leftJoin('jobs as j', 'a.job_id', 'j.id')
      .leftJoin('resume_scores as rs', 'rs.application_id', 'a.id')
      .leftJoin('users as approver', db.raw('a.last_approval_by::text = approver.id::text'))
      .select(
        'a.*',
        'approver.name as last_approval_by_name',
        'j.title as job_title',
        'j.company as job_company',
        'j.department',
        'rs.fit_score',
        'rs.decision',
        'rs.ai_summary'
      )
      .where('a.id', id)
      .first();

    if (!application) {
      return res.status(404).json({ success: false, error: { message: 'Application not found' } });
    }

    return res.json({ success: true, data: application });
  } catch (error) {
    logger.error('Failed to fetch application', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to fetch application' } });
  }
});

// ── PATCH /api/applications/:id/status — update application stage/status
router.patch('/:id/status', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, flow } = req.body as { status?: string; flow?: string };
    const allowedStatuses = ['pending_admin', 'applied', 'review', 'shortlisted', 'interview', 'offer', 'hired', 'rejected'];
    const allowedFlows = ['hr', 'candidate', 'admin'];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, error: { message: 'Invalid status value' } });
    }
    if (flow && !allowedFlows.includes(flow)) {
      return res.status(400).json({ success: false, error: { message: 'Invalid flow value' } });
    }

    const application = await db('applications').where({ id }).first();
    if (!application) {
      return res.status(404).json({ success: false, error: { message: 'Application not found' } });
    }

    // Try to decode approver id from the Authorization header (if present)
    let approverId: string | null = null;
    const authHeader = req.headers.authorization as string | undefined;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const decoded = jwt.verify(authHeader.split(' ')[1], config.jwt.secret) as any;
        approverId = decoded?.sub || decoded?.id || null;
      } catch {}
    }

    await db('applications').where({ id }).update({
      status,
      updated_at: new Date(),
      last_approval_flow: flow || null,
      last_approval_by: approverId || null,
      last_approval_at: new Date(),
    });

    logger.info(`Application ${id} status updated to ${status} (flow=${flow ?? 'none'})`);

    // Record history/audit entry
    try {
      await db('application_approvals').insert({
        application_id: id,
        approver_id: approverId || null,
        flow: flow || null,
        status,
        notes: (req.body && (req.body.notes || null)) || null,
        meta: JSON.stringify((req.body && req.body.meta) || {}),
        created_at: new Date(),
      });
    } catch (histErr) {
      logger.warn('Failed to write approval history', { error: histErr });
    }

    // Notify interested parties
    try {
      if (flow === 'admin') {
        // Admin approved — notify all HR managers
        const hrUsers = await db('users').where({ role: 'HR_Manager' }).select('id');
        const hrPayload = {
          id: `app-admin-approved-${id}-${Date.now()}`,
          type: 'application',
          title: 'New Application Ready for Review',
          message: `An application has been approved by Admin and is ready for HR review.`,
          time: new Date().toISOString(),
          read: false,
          icon: 'check',
        };
        if (hrUsers && hrUsers.length) {
          hrUsers.forEach((u: any) => pushNotification(u.id, hrPayload));
        } else {
          broadcastNotification(hrPayload);
        }
      } else if (flow === 'hr' || !flow) {
        // Notify HR users individually instead of broadcasting to everyone
        try {
          const hrUsers = await db('users').where({ role: 'HR_Manager' }).select('id');
          const payload = {
            id: `app-update-${id}-${Date.now()}`,
            type: 'application_update',
            title: 'Application status updated',
            message: `Application ${id} advanced to ${status}`,
            time: new Date().toISOString(),
            read: false,
            icon: 'briefcase',
          };
          if (hrUsers && hrUsers.length) {
            hrUsers.forEach((u: any) => pushNotification(u.id, payload));
          } else {
            // Fallback to broadcast if no HR users found
            broadcastNotification(payload);
          }
        } catch (notifyHrErr) {
          logger.warn('Failed to notify HR users directly, falling back to broadcast', { error: notifyHrErr });
          broadcastNotification({
            id: `app-update-${id}-${Date.now()}`,
            type: 'application_update',
            title: 'Application status updated',
            message: `Application ${id} advanced to ${status}`,
            time: new Date().toISOString(),
            read: false,
            icon: 'briefcase',
          });
        }
      } else if (flow === 'candidate') {
        // Attempt to notify the candidate directly by email -> user id
        try {
          const app = await db('applications').where({ id }).first();
          if (app && app.candidate_email) {
            const user = await db('users').where({ email: app.candidate_email }).first();
            if (user && user.id) {
              pushNotification(user.id, {
                id: `status-${id}-${Date.now()}`,
                type: 'status',
                title: `Application update for ${app.job_title || 'your application'}`,
                message: `Your application status changed to ${status}`,
                time: new Date().toISOString(),
                read: false,
                icon: status === 'offer' || status === 'hired' ? 'star' : 'file',
              });
            } else {
              // Fallback to broadcast
              broadcastNotification({
                id: `app-update-${id}-${Date.now()}`,
                type: 'application_update',
                title: 'Application status updated',
                message: `Application ${id} advanced to ${status}`,
                time: new Date().toISOString(),
                read: false,
                icon: 'briefcase',
              });
            }
          }
        } catch (notifyErr) {
          logger.warn('Failed to push candidate notification', { error: notifyErr });
        }
      }
    } catch (notifyErr) {
      logger.warn('Notification sending failed', { error: notifyErr });
    }

    return res.json({ success: true, data: { message: 'Application status updated successfully', status, flow: flow ?? null } });
  } catch (error) {
    logger.error('Failed to update application status', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to update application status' } });
  }
});

// ── GET /api/applications/:id/resume — stream local resume file ───────────────
router.get('/:id/resume', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const application = await db('applications').where({ id }).first();

    if (!application) {
      return res.status(404).json({ success: false, error: { message: 'Application not found' } });
    }

    // If stored on Google Drive, redirect to the view/download link
    if (application.resume_drive_view_link) {
      const mode = req.query.mode === 'download'
        ? application.resume_drive_download_link
        : application.resume_drive_view_link;
      return res.redirect(mode || application.resume_drive_view_link);
    }

    // Otherwise stream from local disk
    const fileName = application.resume_file_name;
    if (!fileName) {
      return res.status(404).json({ success: false, error: { message: 'Resume file not found' } });
    }

    const filePath = path.join(process.cwd(), 'uploads', 'resumes', fileName);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, error: { message: 'Resume file not found on disk' } });
    }

    const ext = path.extname(fileName).toLowerCase();
    const mimeTypes: Record<string, string> = {
      '.pdf':  'application/pdf',
      '.doc':  'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    };
    const mimeType = mimeTypes[ext] || 'application/octet-stream';

    if (req.query.mode === 'download') {
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    } else {
      res.setHeader('Content-Disposition', `inline; filename="${fileName}"`);
    }
    res.setHeader('Content-Type', mimeType);

    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  } catch (error) {
    logger.error('Failed to serve resume', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to serve resume' } });
  }
});

// ── DELETE /api/applications/:id — withdraw application ──────────────────────
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = await db('applications').where({ id }).delete();
    if (!deleted) {
      return res.status(404).json({ success: false, error: { message: 'Application not found' } });
    }
    return res.json({ success: true, data: { message: 'Application withdrawn successfully' } });
  } catch (error) {
    logger.error('Failed to delete application', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to withdraw application' } });
  }
});

export default router;
