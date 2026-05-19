import prisma from '../config/db.js';

export async function createNotification({ utilisateurId, type, titre, message, lien, entityType, entityId }) {
  if (!utilisateurId) return null;
  try {
    return await prisma.notification.create({
      data: { utilisateurId, type, titre, message, lien, entityType, entityId },
    });
  } catch (err) {
    console.error('Notification error:', err.message);
    return null;
  }
}

export async function createNotificationsForRoles({ roles, type, titre, message, lien, entityType, entityId, excludeUserId }) {
  try {
    const users = await prisma.utilisateur.findMany({
      where: {
        role: { in: roles },
        ...(excludeUserId ? { id: { not: excludeUserId } } : {}),
      },
      select: { id: true },
    });
    if (users.length === 0) return [];
    return await prisma.notification.createMany({
      data: users.map((u) => ({
        utilisateurId: u.id, type, titre, message, lien, entityType, entityId,
      })),
    });
  } catch (err) {
    console.error('Notification (roles) error:', err.message);
    return [];
  }
}

export async function getNotifications({ utilisateurId, skip, take, unreadOnly }) {
  const where = { utilisateurId };
  if (unreadOnly) where.lu = false;

  const [data, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where, skip, take,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({ where: { utilisateurId, lu: false } }),
  ]);
  return { data, total, unreadCount };
}

export async function getUnreadCount(utilisateurId) {
  return prisma.notification.count({ where: { utilisateurId, lu: false } });
}

export async function markAsRead(id, utilisateurId) {
  const notif = await prisma.notification.findUnique({ where: { id } });
  if (!notif || notif.utilisateurId !== utilisateurId) {
    throw Object.assign(new Error('Notification introuvable'), { status: 404 });
  }
  return prisma.notification.update({ where: { id }, data: { lu: true } });
}

export async function markAllAsRead(utilisateurId) {
  return prisma.notification.updateMany({
    where: { utilisateurId, lu: false },
    data: { lu: true },
  });
}

export async function deleteNotification(id, utilisateurId) {
  const notif = await prisma.notification.findUnique({ where: { id } });
  if (!notif || notif.utilisateurId !== utilisateurId) {
    throw Object.assign(new Error('Notification introuvable'), { status: 404 });
  }
  return prisma.notification.delete({ where: { id } });
}

export async function deleteAllNotifications(utilisateurId) {
  return prisma.notification.deleteMany({ where: { utilisateurId } });
}
