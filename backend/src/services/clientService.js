import prisma from '../config/db.js';

export async function getClients({ skip, take, search }) {
  const where = search
    ? { OR: [{ nom: { contains: search, mode: 'insensitive' } }, { email: { contains: search, mode: 'insensitive' } }] }
    : {};

  const [data, total] = await Promise.all([
    prisma.client.findMany({ where, skip, take, orderBy: { dateCreation: 'desc' } }),
    prisma.client.count({ where }),
  ]);
  return { data, total };
}

export async function getClient(id) {
  const client = await prisma.client.findUnique({
    where: { id },
    include: {
      factures: {
        include: { livraisons: { include: { camion: true } } },
        orderBy: { dateFacture: 'desc' },
      },
    },
  });
  if (!client) throw Object.assign(new Error('Client introuvable'), { status: 404 });
  return client;
}

export async function createClient(data) {
  return prisma.client.create({ data });
}

export async function updateClient(id, data) {
  return prisma.client.update({ where: { id }, data });
}

export async function deleteClient(id) {
  return prisma.client.delete({ where: { id } });
}

export async function getClientsWithoutAccount() {
  return prisma.client.findMany({
    where: { utilisateurId: null },
    select: { id: true, nom: true, email: true },
    orderBy: { nom: 'asc' },
  });
}
