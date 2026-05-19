import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/roles.js';
import * as ctrl from '../controllers/clientController.js';

const router = Router();

router.get('/', authenticate, authorize('admin', 'employe'), ctrl.getClients);
router.get('/available-for-account', authenticate, authorize('admin'), ctrl.getClientsAvailableForAccount);
router.get('/:id', authenticate, authorize('admin', 'employe', 'client'), ctrl.getClient);
router.post('/', authenticate, authorize('admin', 'employe'), ctrl.createClient);
router.put('/:id', authenticate, authorize('admin'), ctrl.updateClient);
router.delete('/:id', authenticate, authorize('admin'), ctrl.deleteClient);

export default router;
