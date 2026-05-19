import * as notificationService from '../services/notificationService.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

export async function getNotifications(req, res, next) {
  try {
    const { skip, take, page, limit } = getPagination(req.query);
    const unreadOnly = req.query.unreadOnly === 'true';
    const { data, total, unreadCount } = await notificationService.getNotifications({
      utilisateurId: req.user.id, skip, take, unreadOnly,
    });
    res.json({ success: true, unreadCount, ...paginatedResponse(data, total, page, limit) });
  } catch (err) { next(err); }
}

export async function getUnreadCount(req, res, next) {
  try {
    const count = await notificationService.getUnreadCount(req.user.id);
    res.json({ success: true, data: { count } });
  } catch (err) { next(err); }
}

export async function markAsRead(req, res, next) {
  try {
    const notif = await notificationService.markAsRead(parseInt(req.params.id), req.user.id);
    res.json({ success: true, data: notif });
  } catch (err) { next(err); }
}

export async function markAllAsRead(req, res, next) {
  try {
    const result = await notificationService.markAllAsRead(req.user.id);
    res.json({ success: true, data: { updated: result.count } });
  } catch (err) { next(err); }
}

export async function deleteNotification(req, res, next) {
  try {
    await notificationService.deleteNotification(parseInt(req.params.id), req.user.id);
    res.json({ success: true, message: 'Notification supprimee' });
  } catch (err) { next(err); }
}

export async function deleteAllNotifications(req, res, next) {
  try {
    const result = await notificationService.deleteAllNotifications(req.user.id);
    res.json({ success: true, data: { deleted: result.count } });
  } catch (err) { next(err); }
}
