import { Router } from 'express';
import studentRoutes from './students';
import teacherRoutes from './teachers';
import recruiterRoutes from './recruiters';
import placementRoutes from './placements';
import applicationRoutes from './applications';
import jobRoutes from './jobs';
import candidateRoutes from './candidates';
import shortlistRoutes from './shortlists';
import analyticsRoutes from './analytics';
import n8nRoutes from './n8n';
import authRoutes from './auth';
import vaultRoutes from './vault';
import builderRoutes from './builder';
import blogRoutes from './blog';
import notificationRoutes from './notifications';
import chatRoutes from './chat';
import profileRoutes from './profile';
import fraudRoutes from './fraud';

const router = Router();

// Auth
router.use('/auth', authRoutes);

// Legacy routes
router.use('/students', studentRoutes);
router.use('/teachers', teacherRoutes);
router.use('/recruiters', recruiterRoutes);
router.use('/placements', placementRoutes);

// Core recruitment routes
router.use('/applications', applicationRoutes);
router.use('/jobs', jobRoutes);
router.use('/candidates', candidateRoutes);
router.use('/shortlists', shortlistRoutes);
router.use('/analytics', analyticsRoutes);

// n8n automation webhook endpoints
router.use('/n8n', n8nRoutes);

// Document Vault
router.use('/vault', vaultRoutes);

// Document Builder (CV, Resume, Cover Letter)
router.use('/builder', builderRoutes);

// Blog
router.use('/blog', blogRoutes);

// Notifications (SSE + list)
router.use('/notifications', notificationRoutes);

// AI Chat
router.use('/chat', chatRoutes);

// User Profile
router.use('/profile', profileRoutes);

// Fraud Detection
router.use('/fraud', fraudRoutes);

export default router;
