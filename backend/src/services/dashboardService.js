import prisma from '../config/db.js';

export async function getKpis() {
  const [
    totalClients,
    totalFactures,
    totalLivraisons,
    totalCamionsActifs,
    revenueAgg,
    sandSoldAgg,
    sandDeliveredAgg,
    pendingDeliveries,
    unpaidInvoices,
  ] = await Promise.all([
    prisma.client.count(),
    prisma.facture.count(),
    prisma.livraison.count(),
    prisma.camion.count({ where: { statut: 'actif' } }),
    prisma.facture.aggregate({ _sum: { total: true } }),
    prisma.facture.aggregate({ _sum: { quantiteSable: true } }),
    prisma.livraison.aggregate({ _sum: { quantiteLivree: true } }),
    prisma.livraison.count({ where: { statut: 'en_attente' } }),
    prisma.facture.count({ where: { statutPaiement: 'non_paye' } }),
  ]);

  return {
    totalClients,
    totalFactures,
    totalLivraisons,
    totalCamionsActifs,
    chiffreAffaires: revenueAgg._sum.total || 0,
    quantiteVendue: sandSoldAgg._sum.quantiteSable || 0,
    quantiteLivree: sandDeliveredAgg._sum.quantiteLivree || 0,
    livraisonsEnAttente: pendingDeliveries,
    facturesNonPayees: unpaidInvoices,
  };
}

export async function getRecentActivity() {
  const [recentFactures, recentLivraisons, recentClients] = await Promise.all([
    prisma.facture.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { client: true },
    }),
    prisma.livraison.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { facture: { include: { client: true } }, camion: true },
    }),
    prisma.client.findMany({
      take: 5,
      orderBy: { dateCreation: 'desc' },
    }),
  ]);

  return { recentFactures, recentLivraisons, recentClients };
}
