import prisma from '../config/db.js';
import { sendDeliveryCompleted } from './emailService.js';
import { createNotification, createNotificationsForRoles } from './notificationService.js';

export async function getLivraisons({ skip, take, statut, camionId, factureId, clientId }) {
  const where = {};
  if (statut) where.statut = statut;
  if (camionId) where.camionId = camionId;
  if (factureId) where.factureId = factureId;
  if (clientId) where.facture = { clientId };

  const [data, total] = await Promise.all([
    prisma.livraison.findMany({
      where,
      skip,
      take,
      include: { facture: { include: { client: true } }, camion: true },
      orderBy: { dateLivraison: 'desc' },
    }),
    prisma.livraison.count({ where }),
  ]);
  return { data, total };
}

export async function getLivraison(id) {
  const livraison = await prisma.livraison.findUnique({
    where: { id },
    include: { facture: { include: { client: true } }, camion: true },
  });
  if (!livraison) throw Object.assign(new Error('Livraison introuvable'), { status: 404 });
  return livraison;
}

export async function createLivraison({ factureId, camionId, dateLivraison, adresseLivraison, quantiteLivree }, actor) {
  const livraison = await prisma.livraison.create({
    data: {
      factureId,
      camionId,
      dateLivraison: dateLivraison ? new Date(dateLivraison) : new Date(),
      adresseLivraison,
      quantiteLivree,
    },
    include: { facture: { include: { client: true } }, camion: true },
  });

  const client = livraison.facture.client;

  if (client.utilisateurId) {
    createNotification({
      utilisateurId: client.utilisateurId,
      type: 'livraison_creee',
      titre: `Livraison planifiee - ${livraison.facture.numeroFacture}`,
      message: `Une livraison de ${livraison.quantiteLivree} t est planifiee vers ${livraison.adresseLivraison} (camion ${livraison.camion.immatriculation}).`,
      lien: `/livraisons/${livraison.id}`,
      entityType: 'livraison',
      entityId: livraison.id,
    });
  }

  createNotificationsForRoles({
    roles: ['admin', 'logistique'],
    type: 'livraison_creee',
    titre: `Nouvelle livraison - ${livraison.facture.numeroFacture}`,
    message: `Livraison creee pour ${client.nom} - ${livraison.quantiteLivree} t.`,
    lien: `/livraisons/${livraison.id}`,
    entityType: 'livraison',
    entityId: livraison.id,
    excludeUserId: actor?.id,
  });

  return livraison;
}

export async function updateLivraison(id, data, actor) {
  const previous = await prisma.livraison.findUnique({
    where: { id },
    include: { facture: { include: { client: true } } },
  });
  if (!previous) throw Object.assign(new Error('Livraison introuvable'), { status: 404 });

  if (data.dateLivraison) data.dateLivraison = new Date(data.dateLivraison);

  const livraison = await prisma.livraison.update({
    where: { id },
    data,
    include: { facture: { include: { client: true } }, camion: true },
  });

  const client = livraison.facture.client;
  const statutChanged = data.statut && data.statut !== previous.statut;

  // Email when delivery is completed
  if (statutChanged && data.statut === 'livree' && client.email) {
    sendDeliveryCompleted(livraison, livraison.facture, client);
  }

  let type = 'livraison_modifiee';
  let titre = `Livraison ${livraison.facture.numeroFacture} mise a jour`;
  let message = `La livraison ${livraison.facture.numeroFacture} a ete mise a jour.`;

  if (statutChanged) {
    if (data.statut === 'livree') {
      type = 'livraison_livree';
      titre = `Livraison effectuee - ${livraison.facture.numeroFacture}`;
      message = `Votre livraison de ${livraison.quantiteLivree} t a ete livree avec succes a ${livraison.adresseLivraison}.`;
    } else if (data.statut === 'en_cours') {
      type = 'livraison_en_cours';
      titre = `Livraison en cours - ${livraison.facture.numeroFacture}`;
      message = `La livraison ${livraison.facture.numeroFacture} est en cours d'acheminement.`;
    }
  }

  if (client.utilisateurId) {
    createNotification({
      utilisateurId: client.utilisateurId,
      type, titre, message,
      lien: `/livraisons/${livraison.id}`,
      entityType: 'livraison',
      entityId: livraison.id,
    });
  }

  createNotificationsForRoles({
    roles: ['admin', 'logistique'],
    type, titre, message,
    lien: `/livraisons/${livraison.id}`,
    entityType: 'livraison',
    entityId: livraison.id,
    excludeUserId: actor?.id,
  });

  return livraison;
}

export async function deleteLivraison(id, actor) {
  const livraison = await prisma.livraison.findUnique({
    where: { id },
    include: { facture: { include: { client: true } } },
  });
  if (!livraison) throw Object.assign(new Error('Livraison introuvable'), { status: 404 });

  await prisma.livraison.delete({ where: { id } });

  const client = livraison.facture.client;
  if (client.utilisateurId) {
    createNotification({
      utilisateurId: client.utilisateurId,
      type: 'livraison_supprimee',
      titre: `Livraison annulee - ${livraison.facture.numeroFacture}`,
      message: `La livraison liee a la facture ${livraison.facture.numeroFacture} a ete annulee.`,
      entityType: 'livraison',
      entityId: livraison.id,
    });
  }

  createNotificationsForRoles({
    roles: ['admin', 'logistique'],
    type: 'livraison_supprimee',
    titre: `Livraison supprimee - ${livraison.facture.numeroFacture}`,
    message: `Livraison de ${client.nom} supprimee.`,
    entityType: 'livraison',
    entityId: livraison.id,
    excludeUserId: actor?.id,
  });

  return true;
}
