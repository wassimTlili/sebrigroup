import prisma from '../config/db.js';

export async function getCamions({ skip, take, statut }) {
  const where = statut ? { statut } : {};

  const [data, total] = await Promise.all([
    prisma.camion.findMany({ where, skip, take, orderBy: { dateCreation: 'desc' } }),
    prisma.camion.count({ where }),
  ]);
  return { data, total };
}

export async function getCamion(id) {
  const camion = await prisma.camion.findUnique({
    where: { id },
    include: {
      livraisons: {
        include: { facture: { include: { client: true } } },
        orderBy: { dateLivraison: 'desc' },
      },
    },
  });
  if (!camion) throw Object.assign(new Error('Camion introuvable'), { status: 404 });
  return camion;
}

export async function createCamion(data) {
  return prisma.camion.create({ data });
}

export async function updateCamion(id, data) {
  return prisma.camion.update({ where: { id }, data });
}

export async function deleteCamion(id) {
  return prisma.camion.delete({ where: { id } });
}
