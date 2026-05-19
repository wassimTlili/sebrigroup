import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import * as ctrl from '../controllers/notificationController.js';

const router = Router();

router.get('/', authenticate, ctrl.getNotifications);
router.get('/unread-count', authenticate, ctrl.getUnreadCount);
router.patch('/read-all', authenticate, ctrl.markAllAsRead);
router.patch('/:id/read', authenticate, ctrl.markAsRead);
router.delete('/all', authenticate, ctrl.deleteAllNotifications);
router.delete('/:id', authenticate, ctrl.deleteNotification);

export default router;
