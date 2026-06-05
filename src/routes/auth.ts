import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { db } from '../config/database';
import { config } from '../config';
import { logger } from '../utils/logger';

const router = Router();

// ── Helpers ───────────────────────────────────────────────────────────────────
const signToken = (userId: string, role: string) =>
  jwt.sign({ sub: userId, role }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn as jwt.SignOptions['expiresIn'],
  });

const signRefreshToken = (userId: string, role: string) =>
  jwt.sign({ sub: userId, role, type: 'refresh' }, config.jwt.secret, {
    expiresIn: config.jwt.refreshExpiresIn as jwt.SignOptions['expiresIn'],
  });

const safeUser = (u: Record<string, unknown>) => ({
  id: u.id,
  email: u.email,
  name: u.name,
  role: u.role,
  phone: u.phone,
  department: u.department,
  companyName: u.company_name,
  companyWebsite: u.company_website,
  profilePictureUrl: u.profile_picture_url,
});

// ── POST /api/auth/register ───────────────────────────────────────────────────
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { role, name, email, phone, password, department, companyName, companyWebsite, address } = req.body;

    if (!role || !name || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        error: { message: 'Role, name, email, phone, and password are required' },
      });
    }

    if (!['Candidate', 'HR_Manager'].includes(role)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Role must be Candidate or HR_Manager' },
      });
    }

    // Check duplicate email
    const existing = await db('users').where({ email: email.toLowerCase() }).first();
    if (existing) {
      return res.status(409).json({
        success: false,
        error: { message: 'An account with this email already exists' },
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, config.security.bcryptRounds);

    // Insert user
    const [user] = await db('users').insert({
      role,
      name,
      email: email.toLowerCase(),
      phone,
      address: address || null,
      password_hash: passwordHash,
      department: department || null,
      company_name: companyName || null,
      company_website: companyWebsite || null,
      email_verified: true,
    }).returning('*');

    const token = signToken(user.id, user.role);
    const refreshToken = signRefreshToken(user.id, user.role);

    logger.info(`New user registered: ${email} (${role})`);

    return res.status(201).json({
      success: true,
      data: {
        message: 'Account created successfully',
        user: safeUser(user),
        token,
        refreshToken,
      },
    });
  } catch (error) {
    logger.error('Registration failed', { error });
    return res.status(500).json({
      success: false,
      error: { message: 'Registration failed. Please try again.' },
    });
  }
});

// ── POST /api/auth/login ──────────────────────────────────────────────────────
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: { message: 'Email and password are required' },
      });
    }

    const user = await db('users').where({ email: email.toLowerCase() }).first();

    if (!user) {
      return res.status(401).json({
        success: false,
        error: { message: 'Invalid email or password' },
      });
    }

    // Check account lock
    if (user.account_locked && user.lockout_until && new Date(user.lockout_until) > new Date()) {
      return res.status(423).json({
        success: false,
        error: { message: `Account locked. Try again after ${new Date(user.lockout_until).toLocaleTimeString()}` },
      });
    }

    // Verify password
    const valid = await bcrypt.compare(password, user.password_hash);

    if (!valid) {
      // Increment failed attempts
      const attempts = (user.failed_login_attempts || 0) + 1;
      const locked = attempts >= config.security.accountLockoutAttempts;
      await db('users').where({ id: user.id }).update({
        failed_login_attempts: attempts,
        account_locked: locked,
        lockout_until: locked
          ? new Date(Date.now() + config.security.accountLockoutDurationMinutes * 60000)
          : null,
      });

      return res.status(401).json({
        success: false,
        error: {
          message: locked
            ? `Account locked after ${attempts} failed attempts. Try again in ${config.security.accountLockoutDurationMinutes} minutes.`
            : 'Invalid email or password',
        },
      });
    }

    // Optionally validate role matches
    if (role && user.role !== role) {
      return res.status(401).json({
        success: false,
        error: { message: `This account is registered as ${user.role}, not ${role}` },
      });
    }

    // Reset failed attempts, update last login
    await db('users').where({ id: user.id }).update({
      failed_login_attempts: 0,
      account_locked: false,
      lockout_until: null,
      last_login_at: new Date(),
    });

    const token = signToken(user.id, user.role);
    const refreshToken = signRefreshToken(user.id, user.role);

    logger.info(`User logged in: ${email} (${user.role})`);

    return res.json({
      success: true,
      data: {
        user: safeUser(user),
        token,
        refreshToken,
      },
    });
  } catch (error) {
    logger.error('Login failed', { error });
    return res.status(500).json({
      success: false,
      error: { message: 'Login failed. Please try again.' },
    });
  }
});

// ── POST /api/auth/logout ─────────────────────────────────────────────────────
router.post('/logout', (_req: Request, res: Response) => {
  // JWT is stateless — client just discards the token
  return res.json({ success: true, data: { message: 'Logged out successfully' } });
});

// ── GET /api/auth/me ──────────────────────────────────────────────────────────
router.get('/me', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, error: { message: 'No token provided' } });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwt.secret) as { sub: string };

    const user = await db('users').where({ id: decoded.sub }).first();
    if (!user) {
      return res.status(404).json({ success: false, error: { message: 'User not found' } });
    }

    return res.json({ success: true, data: { user: safeUser(user) } });
  } catch {
    return res.status(401).json({ success: false, error: { message: 'Invalid or expired token' } });
  }
});

// ── POST /api/auth/refresh ────────────────────────────────────────────────────
router.post('/refresh', async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(401).json({ success: false, error: { message: 'No refresh token provided' } });
    }

    let decoded: { sub: string; role: string; type?: string };
    try {
      decoded = jwt.verify(refreshToken, config.jwt.secret) as { sub: string; role: string; type?: string };
    } catch {
      return res.status(401).json({ success: false, error: { message: 'Invalid or expired refresh token' } });
    }

    if (decoded.type !== 'refresh') {
      return res.status(401).json({ success: false, error: { message: 'Invalid token type' } });
    }

    const user = await db('users').where({ id: decoded.sub }).first();
    if (!user) {
      return res.status(401).json({ success: false, error: { message: 'User not found' } });
    }

    const newToken = signToken(user.id, user.role);

    return res.json({
      success: true,
      data: { token: newToken },
    });
  } catch (error) {
    logger.error('Token refresh failed', { error });
    return res.status(500).json({ success: false, error: { message: 'Token refresh failed' } });
  }
});

// ── POST /api/auth/forgot-password ───────────────────────────────────────────
router.post('/forgot-password', async (req: Request, res: Response) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, error: { message: 'Email is required' } });
  }

  // Always return success to prevent email enumeration
  const successResponse = () => res.json({
    success: true,
    data: { message: 'If an account exists with this email, a reset link has been sent.' },
  });

  try {
    const user = await db('users').where({ email: email.toLowerCase() }).first();
    if (!user) {
      logger.info(`Password reset requested for non-existent email: ${email}`);
      return successResponse();
    }

    // Generate a secure random token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    // Store hashed token in DB (add columns if they don't exist gracefully)
    try {
      await db('users').where({ id: user.id }).update({
        password_reset_token: resetTokenHash,
        password_reset_expires: expiresAt,
      });
    } catch (dbErr: any) {
      // Columns may not exist yet — fall back to JWT-based token
      logger.warn('password_reset_token columns not found, using JWT fallback', { error: dbErr?.message });
    }

    // Build reset URL — use JWT as fallback if DB columns missing
    const jwtToken = jwt.sign(
      { sub: user.id, email: user.email, type: 'password_reset' },
      config.jwt.secret,
      { expiresIn: '1h' }
    );
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${jwtToken}`;

    // Send email via nodemailer
    const smtpConfigured = !!(config.email.user && config.email.password &&
      !config.email.user.includes('your_email') &&
      !config.email.password.includes('your_app_password'));

    if (smtpConfigured) {
      const transporter = nodemailer.createTransport({
        host: config.email.host,
        port: config.email.port,
        secure: config.email.secure,
        auth: { user: config.email.user, pass: config.email.password },
      });

      await transporter.sendMail({
        from: `"TalentHub" <${config.email.from}>`,
        to: user.email,
        subject: 'Reset Your Password — TalentHub',
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:32px;background:#f9fafb;border-radius:12px">
            <div style="background:#fff;border-radius:12px;padding:32px;border:1px solid #e5e7eb">
              <h2 style="color:#1e3a5f;margin-top:0">Reset Your Password</h2>
              <p style="color:#374151">Hi <strong>${user.name}</strong>,</p>
              <p style="color:#374151">We received a request to reset your password for your TalentHub account.</p>
              <p style="color:#374151">Click the button below to reset your password. This link expires in <strong>1 hour</strong>.</p>
              <div style="text-align:center;margin:32px 0">
                <a href="${resetUrl}"
                   style="background:#2563eb;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600;font-size:16px;display:inline-block">
                  Reset Password
                </a>
              </div>
              <p style="color:#6b7280;font-size:13px">Or copy this link into your browser:</p>
              <p style="color:#2563eb;font-size:12px;word-break:break-all">${resetUrl}</p>
              <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0"/>
              <p style="color:#9ca3af;font-size:12px">If you didn't request a password reset, you can safely ignore this email. Your password will not change.</p>
            </div>
          </div>
        `,
      });
      logger.info(`Password reset email sent to: ${email}`);
      return successResponse();
    } else {
      // SMTP not configured — log the reset URL for development
      logger.warn(`SMTP not configured. Password reset URL for ${email}: ${resetUrl}`);
      logger.info(`DEV MODE — Reset link: ${resetUrl}`);
      // In dev mode, return the reset URL in the response so frontend can show it
      if (config.nodeEnv === 'development') {
        return res.json({
          success: true,
          data: {
            message: 'SMTP not configured. Use the reset link below (dev mode only).',
            devResetUrl: resetUrl,
          },
        });
      }
      return successResponse();
    }
  } catch (error) {
    logger.error('Forgot password failed', { error });
    // Still return success to prevent enumeration
    return successResponse();
  }
});

// ── POST /api/auth/reset-password ────────────────────────────────────────────
router.post('/reset-password', async (req: Request, res: Response) => {
  const { token, password } = req.body;
  if (!token || !password) {
    return res.status(400).json({ success: false, error: { message: 'Token and new password are required' } });
  }
  if (password.length < 8) {
    return res.status(400).json({ success: false, error: { message: 'Password must be at least 8 characters' } });
  }

  try {
    // Verify JWT token
    let decoded: { sub: string; email: string; type: string };
    try {
      decoded = jwt.verify(token, config.jwt.secret) as { sub: string; email: string; type: string };
    } catch {
      return res.status(400).json({ success: false, error: { message: 'Reset link is invalid or has expired' } });
    }

    if (decoded.type !== 'password_reset') {
      return res.status(400).json({ success: false, error: { message: 'Invalid reset token' } });
    }

    const user = await db('users').where({ id: decoded.sub }).first();
    if (!user) {
      return res.status(404).json({ success: false, error: { message: 'User not found' } });
    }

    // Hash new password and update
    const passwordHash = await bcrypt.hash(password, config.security.bcryptRounds);
    await db('users').where({ id: user.id }).update({
      password_hash: passwordHash,
      failed_login_attempts: 0,
      account_locked: false,
      lockout_until: null,
    });

    logger.info(`Password reset successful for user: ${user.email}`);
    return res.json({ success: true, data: { message: 'Password reset successfully. You can now log in.' } });
  } catch (error) {
    logger.error('Reset password failed', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to reset password. Please try again.' } });
  }
});

export default router;
