import { verifyToken } from '../utils/token.js';
import prisma from '../config/db.js';

export async function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Token manquant' });
  }

  let decoded;
  try {
    decoded = verifyToken(header.split(' ')[1]);
  } catch {
    return res.status(401).json({ success: false, message: 'Token invalide' });
  }

  try {
    const user = await prisma.utilisateur.findUnique({
      where: { id: decoded.id },
      include: { client: true },
    });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Utilisateur introuvable' });
    }
    req.user = { id: user.id, nom: user.nom, email: user.email, role: user.role };
    if (user.role === 'client' && user.client) {
      req.client = user.client;
    }
    next();
  } catch (err) {
    next(err);
  }
}
