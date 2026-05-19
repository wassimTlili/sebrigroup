import bcrypt from 'bcryptjs';
import prisma from '../config/db.js';
import { generateToken } from '../utils/token.js';

export async function login(email, password) {
  const user = await prisma.utilisateur.findUnique({
    where: { email },
    include: { client: true },
  });
  if (!user) throw Object.assign(new Error('Email ou mot de passe incorrect'), { status: 401 });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw Object.assign(new Error('Email ou mot de passe incorrect'), { status: 401 });

  const token = generateToken(user);
  return {
    token,
    user: {
      id: user.id,
      nom: user.nom,
      email: user.email,
      role: user.role,
      clientId: user.client?.id || null,
    },
  };
}

export async function register({ nom, email, password, role, clientId }) {
  if (role === 'client') {
    if (!clientId) {
      throw Object.assign(new Error('Un client existant doit etre selectionne pour un utilisateur client'), { status: 400 });
    }
    const client = await prisma.client.findUnique({
      where: { id: parseInt(clientId) },
      include: { utilisateur: true },
    });
    if (!client) throw Object.assign(new Error('Client introuvable'), { status: 404 });
    if (client.utilisateurId) {
      throw Object.assign(new Error('Ce client a deja un compte utilisateur'), { status: 400 });
    }
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.utilisateur.create({
    data: { nom, email, password: hashed, role },
  });

  if (role === 'client' && clientId) {
    await prisma.client.update({
      where: { id: parseInt(clientId) },
      data: { utilisateurId: user.id },
    });
  }

  return { id: user.id, nom: user.nom, email: user.email, role: user.role };
}

export async function getMe(userId) {
  const user = await prisma.utilisateur.findUnique({
    where: { id: userId },
    include: { client: true },
  });
  if (!user) throw Object.assign(new Error('Utilisateur introuvable'), { status: 404 });
  return {
    id: user.id,
    nom: user.nom,
    email: user.email,
    role: user.role,
    clientId: user.client?.id || null,
  };
}

export async function getAllUsers() {
  return prisma.utilisateur.findMany({
    select: {
      id: true, nom: true, email: true, role: true, createdAt: true,
      client: { select: { id: true, nom: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function deleteUser(id) {
  return prisma.utilisateur.delete({ where: { id } });
}
