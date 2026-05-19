import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/roles.js';
import * as ctrl from '../controllers/camionController.js';

const router = Router();

router.get('/', authenticate, authorize('admin', 'logistique'), ctrl.getCamions);
router.get('/:id', authenticate, authorize('admin', 'logistique'), ctrl.getCamion);
router.post('/', authenticate, authorize('admin'), ctrl.createCamion);
router.put('/:id', authenticate, authorize('admin', 'logistique'), ctrl.updateCamion);
router.delete('/:id', authenticate, authorize('admin'), ctrl.deleteCamion);

export default router;
