import { Router } from 'express';
import { getAllPlacements, upsertPlacementStatus, getPlacementStats } from '../controllers/placementController';

const router = Router();

router.get('/', getAllPlacements);
router.get('/stats', getPlacementStats);
router.post('/', upsertPlacementStatus);

export default router;
