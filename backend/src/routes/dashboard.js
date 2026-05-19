import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/roles.js';
import * as ctrl from '../controllers/dashboardController.js';

const router = Router();

router.get('/kpis', authenticate, authorize('admin'), ctrl.getKpis);
router.get('/recent-activity', authenticate, authorize('admin'), ctrl.getRecentActivity);

export default router;
