import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/roles.js';
import * as ctrl from '../controllers/statsController.js';

const router = Router();

router.get('/sales-over-time', authenticate, authorize('admin', 'employe'), ctrl.getSalesOverTime);
router.get('/by-client', authenticate, authorize('admin', 'employe'), ctrl.getSalesByClient);
router.get('/top-clients', authenticate, authorize('admin', 'employe'), ctrl.getTopClients);
router.get('/truck-performance', authenticate, authorize('admin', 'logistique'), ctrl.getTruckPerformance);
router.get('/payment-breakdown', authenticate, authorize('admin', 'employe'), ctrl.getPaymentBreakdown);
router.get('/delivery-stats', authenticate, authorize('admin', 'logistique', 'employe'), ctrl.getDeliveryStats);

export default router;
