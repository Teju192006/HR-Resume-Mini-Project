import { Router } from 'express';
import studentRoutes from './students';
import teacherRoutes from './teachers';
import recruiterRoutes from './recruiters';
import placementRoutes from './placements';

const router = Router();

router.use('/students', studentRoutes);
router.use('/teachers', teacherRoutes);
router.use('/recruiters', recruiterRoutes);
router.use('/placements', placementRoutes);

export default router;
