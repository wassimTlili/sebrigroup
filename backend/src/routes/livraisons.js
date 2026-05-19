import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/roles.js';
import * as ctrl from '../controllers/livraisonController.js';

const router = Router();

router.get('/', authenticate, authorize('admin', 'employe', 'logistique', 'client'), ctrl.getLivraisons);
router.get('/:id', authenticate, authorize('admin', 'employe', 'logistique', 'client'), ctrl.getLivraison);
router.post('/', authenticate, authorize('admin', 'employe'), ctrl.createLivraison);
router.put('/:id', authenticate, authorize('admin', 'logistique'), ctrl.updateLivraison);
router.delete('/:id', authenticate, authorize('admin'), ctrl.deleteLivraison);

export default router;
