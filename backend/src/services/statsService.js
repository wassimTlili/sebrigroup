import prisma from '../config/db.js';

function buildDateFilter(startDate, endDate) {
  const where = {};
  if (startDate || endDate) {
    where.dateFacture = {};
    if (startDate) where.dateFacture.gte = new Date(startDate);
    if (endDate) where.dateFacture.lte = new Date(endDate + 'T23:59:59');
  }
  return where;
}

function buildLivraisonDateFilter(startDate, endDate) {
  const where = {};
  if (startDate || endDate) {
    where.dateLivraison = {};
    if (startDate) where.dateLivraison.gte = new Date(startDate);
    if (endDate) where.dateLivraison.lte = new Date(endDate + 'T23:59:59');
  }
  return where;
}

export async function getSalesOverTime({ startDate, endDate, groupBy = 'month' } = {}) {
  const where = buildDateFilter(startDate, endDate);

  const factures = await prisma.facture.findMany({
    where,
    select: { dateFacture: true, total: true, quantiteSable: true },
    orderBy: { dateFacture: 'asc' },
  });

  const grouped = {};
  for (const f of factures) {
    let key;
    const d = f.dateFacture;
    if (groupBy === 'year') {
      key = `${d.getFullYear()}`;
    } else if (groupBy === 'week') {
      const startOfWeek = new Date(d);
      startOfWeek.setDate(d.getDate() - d.getDay() + 1);
      key = `${startOfWeek.getFullYear()}-S${String(Math.ceil((startOfWeek.getDate()) / 7 + (startOfWeek.getMonth() * 4.33))).padStart(2, '0')}`;
      key = `${startOfWeek.toISOString().split('T')[0]}`;
    } else if (groupBy === 'day') {
      key = d.toISOString().split('T')[0];
    } else {
      key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    }

    if (!grouped[key]) grouped[key] = { period: key, revenue: 0, quantite: 0, count: 0 };
    grouped[key].revenue += f.total;
    grouped[key].quantite += f.quantiteSable;
    grouped[key].count += 1;
  }

  return Object.values(grouped);
}

export async function getSalesByClient({ startDate, endDate } = {}) {
  const dateFilter = buildDateFilter(startDate, endDate);

  const clients = await prisma.client.findMany({
    include: {
      factures: {
        where: dateFilter,
        select: { total: true, quantiteSable: true, dateFacture: true, statutPaiement: true },
      },
    },
  });

  return clients.map((c) => ({
    id: c.id,
    nom: c.nom,
    totalRevenue: c.factures.reduce((sum, f) => sum + f.total, 0),
    totalQuantite: c.factures.reduce((sum, f) => sum + f.quantiteSable, 0),
    nbFactures: c.factures.length,
    paye: c.factures.filter((f) => f.statutPaiement === 'paye').length,
    nonPaye: c.factures.filter((f) => f.statutPaiement === 'non_paye').length,
  })).filter((c) => c.nbFactures > 0).sort((a, b) => b.totalRevenue - a.totalRevenue);
}

export async function getTopClients(limit = 5, { startDate, endDate } = {}) {
  const results = await getSalesByClient({ startDate, endDate });
  return results.slice(0, limit);
}

export async function getTruckPerformance({ startDate, endDate } = {}) {
  const dateFilter = buildLivraisonDateFilter(startDate, endDate);

  const camions = await prisma.camion.findMany({
    include: {
      livraisons: {
        where: dateFilter,
        select: { quantiteLivree: true, statut: true, dateLivraison: true },
      },
    },
  });

  return camions.map((c) => ({
    id: c.id,
    immatriculation: c.immatriculation,
    chauffeur: c.chauffeur,
    capacite: c.capacite,
    statut: c.statut,
    totalLivraisons: c.livraisons.length,
    totalQuantiteLivree: c.livraisons.reduce((sum, l) => sum + l.quantiteLivree, 0),
    livraisonsCompletees: c.livraisons.filter((l) => l.statut === 'livree').length,
  }));
}

export async function getPaymentBreakdown({ startDate, endDate } = {}) {
  const where = buildDateFilter(startDate, endDate);

  const [paye, nonPaye, partiel] = await Promise.all([
    prisma.facture.count({ where: { ...where, statutPaiement: 'paye' } }),
    prisma.facture.count({ where: { ...where, statutPaiement: 'non_paye' } }),
    prisma.facture.count({ where: { ...where, statutPaiement: 'partiel' } }),
  ]);

  const [payeSum, nonPayeSum, partielSum] = await Promise.all([
    prisma.facture.aggregate({ where: { ...where, statutPaiement: 'paye' }, _sum: { total: true } }),
    prisma.facture.aggregate({ where: { ...where, statutPaiement: 'non_paye' }, _sum: { total: true } }),
    prisma.facture.aggregate({ where: { ...where, statutPaiement: 'partiel' }, _sum: { total: true } }),
  ]);

  return {
    counts: { paye, nonPaye, partiel },
    amounts: {
      paye: payeSum._sum.total || 0,
      nonPaye: nonPayeSum._sum.total || 0,
      partiel: partielSum._sum.total || 0,
    },
  };
}

export async function getDeliveryStats({ startDate, endDate } = {}) {
  const where = buildLivraisonDateFilter(startDate, endDate);

  const [enAttente, enCours, livree] = await Promise.all([
    prisma.livraison.count({ where: { ...where, statut: 'en_attente' } }),
    prisma.livraison.count({ where: { ...where, statut: 'en_cours' } }),
    prisma.livraison.count({ where: { ...where, statut: 'livree' } }),
  ]);

  return { enAttente, enCours, livree };
}
