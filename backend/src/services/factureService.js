import prisma from '../config/db.js';
import { generateInvoiceNumber } from '../utils/invoiceNumber.js';
import { sendInvoiceCreated, sendAdminNotification } from './emailService.js';
import { createNotification, createNotificationsForRoles } from './notificationService.js';

export async function getFactures({ skip, take, clientId, statut, startDate, endDate }) {
  const where = {};
  if (clientId) where.clientId = clientId;
  if (statut) where.statutPaiement = statut;
  if (startDate || endDate) {
    where.dateFacture = {};
    if (startDate) where.dateFacture.gte = new Date(startDate);
    if (endDate) where.dateFacture.lte = new Date(endDate);
  }

  const [data, total] = await Promise.all([
    prisma.facture.findMany({
      where,
      skip,
      take,
      include: { client: true, livraisons: true },
      orderBy: { dateFacture: 'desc' },
    }),
    prisma.facture.count({ where }),
  ]);
  return { data, total };
}

export async function getFacture(id) {
  const facture = await prisma.facture.findUnique({
    where: { id },
    include: { client: true, livraisons: { include: { camion: true } } },
  });
  if (!facture) throw Object.assign(new Error('Facture introuvable'), { status: 404 });
  return facture;
}

export async function createFacture({ clientId, quantiteSable, prixUnitaire, dateFacture, statutPaiement }, actor) {
  const total = quantiteSable * prixUnitaire;

  let facture;
  for (let attempt = 0; attempt < 10; attempt++) {
    const numeroFacture = await generateInvoiceNumber(attempt);
    try {
      facture = await prisma.facture.create({
        data: {
          numeroFacture,
          clientId,
          quantiteSable,
          prixUnitaire,
          total,
          dateFacture: dateFacture ? new Date(dateFacture) : new Date(),
          statutPaiement: statutPaiement || 'non_paye',
        },
        include: { client: true },
      });
      break;
    } catch (err) {
      if (err.code === 'P2002' && err.meta?.target?.includes('numeroFacture')) {
        continue;
      }
      throw err;
    }
  }
  if (!facture) {
    throw Object.assign(new Error('Impossible de generer un numero de facture unique'), { status: 500 });
  }

  // Email (non-blocking)
  if (facture.client.email) {
    sendInvoiceCreated(facture, facture.client);
  }
  sendAdminNotification(
    `Nouvelle facture ${facture.numeroFacture}`,
    `<p>Facture ${facture.numeroFacture} creee pour ${facture.client.nom} - Total: ${facture.total} TND</p>`
  );

  // In-app notification for the client (if linked to a user account)
  if (facture.client.utilisateurId) {
    createNotification({
      utilisateurId: facture.client.utilisateurId,
      type: 'facture_creee',
      titre: `Nouvelle facture ${facture.numeroFacture}`,
      message: `Une facture de ${facture.total.toFixed(2)} TND (${facture.quantiteSable} t) a ete creee pour vous.`,
      lien: `/factures/${facture.id}`,
      entityType: 'facture',
      entityId: facture.id,
    });
  }

  // Notify admins (exclude the author if it's an admin)
  createNotificationsForRoles({
    roles: ['admin'],
    type: 'facture_creee',
    titre: `Nouvelle facture ${facture.numeroFacture}`,
    message: `Facture creee pour ${facture.client.nom} - Total: ${facture.total.toFixed(2)} TND.`,
    lien: `/factures/${facture.id}`,
    entityType: 'facture',
    entityId: facture.id,
    excludeUserId: actor?.id,
  });

  return facture;
}

export async function updateFacture(id, data, actor) {
  const previous = await prisma.facture.findUnique({
    where: { id },
    include: { client: true },
  });
  if (!previous) throw Object.assign(new Error('Facture introuvable'), { status: 404 });

  if (data.quantiteSable && data.prixUnitaire) {
    data.total = data.quantiteSable * data.prixUnitaire;
  } else if (data.quantiteSable || data.prixUnitaire) {
    const q = data.quantiteSable ?? previous.quantiteSable;
    const p = data.prixUnitaire ?? previous.prixUnitaire;
    data.total = q * p;
  }
  if (data.dateFacture) data.dateFacture = new Date(data.dateFacture);

  const facture = await prisma.facture.update({
    where: { id },
    data,
    include: { client: true, livraisons: true },
  });

  const statutChanged = data.statutPaiement && data.statutPaiement !== previous.statutPaiement;
  const becamePaid = statutChanged && data.statutPaiement === 'paye';
  const type = becamePaid ? 'facture_payee' : 'facture_modifiee';
  const titre = becamePaid
    ? `Facture ${facture.numeroFacture} payee`
    : `Facture ${facture.numeroFacture} mise a jour`;
  const message = becamePaid
    ? `Le paiement de la facture ${facture.numeroFacture} (${facture.total.toFixed(2)} TND) a ete enregistre.`
    : `La facture ${facture.numeroFacture} a ete mise a jour.`;

  if (facture.client.utilisateurId) {
    createNotification({
      utilisateurId: facture.client.utilisateurId,
      type, titre, message,
      lien: `/factures/${facture.id}`,
      entityType: 'facture',
      entityId: facture.id,
    });
  }

  createNotificationsForRoles({
    roles: ['admin'],
    type, titre, message,
    lien: `/factures/${facture.id}`,
    entityType: 'facture',
    entityId: facture.id,
    excludeUserId: actor?.id,
  });

  return facture;
}

export async function deleteFacture(id, actor) {
  const facture = await prisma.facture.findUnique({
    where: { id },
    include: { client: true },
  });
  if (!facture) throw Object.assign(new Error('Facture introuvable'), { status: 404 });

  await prisma.livraison.deleteMany({ where: { factureId: id } });
  await prisma.facture.delete({ where: { id } });

  if (facture.client.utilisateurId) {
    createNotification({
      utilisateurId: facture.client.utilisateurId,
      type: 'facture_supprimee',
      titre: `Facture ${facture.numeroFacture} supprimee`,
      message: `La facture ${facture.numeroFacture} a ete supprimee.`,
      entityType: 'facture',
      entityId: facture.id,
    });
  }

  createNotificationsForRoles({
    roles: ['admin'],
    type: 'facture_supprimee',
    titre: `Facture ${facture.numeroFacture} supprimee`,
    message: `La facture de ${facture.client.nom} a ete supprimee.`,
    entityType: 'facture',
    entityId: facture.id,
    excludeUserId: actor?.id,
  });

  return true;
}
