import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/roles.js';
import * as ctrl from '../controllers/factureController.js';

const router = Router();

router.get('/', authenticate, authorize('admin', 'employe', 'client'), ctrl.getFactures);
router.get('/:id', authenticate, authorize('admin', 'employe', 'client'), ctrl.getFacture);
router.post('/', authenticate, authorize('admin', 'employe'), ctrl.createFacture);
router.put('/:id', authenticate, authorize('admin', 'employe'), ctrl.updateFacture);
router.delete('/:id', authenticate, authorize('admin'), ctrl.deleteFacture);

export default router;
