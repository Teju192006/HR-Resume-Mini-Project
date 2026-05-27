import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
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
  // Always return success to prevent email enumeration
  logger.info(`Password reset requested for: ${email}`);
  return res.json({
    success: true,
    data: { message: 'If an account exists with this email, a reset link has been sent.' },
  });
});

export default router;
