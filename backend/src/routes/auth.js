import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/roles.js';
import * as ctrl from '../controllers/authController.js';

const router = Router();

router.post('/login', ctrl.login);
router.post('/register', authenticate, authorize('admin'), ctrl.register);
router.get('/me', authenticate, ctrl.getMe);
router.get('/users', authenticate, authorize('admin'), ctrl.getUsers);
router.delete('/users/:id', authenticate, authorize('admin'), ctrl.deleteUser);

export default router;
