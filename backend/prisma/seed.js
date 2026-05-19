import pkg from '@prisma/client';
import bcrypt from 'bcryptjs';

const { PrismaClient } = pkg;

const prisma = new PrismaClient();

const PAYMENT_STATUSES = ['paye', 'partiel', 'non_paye'];
const DELIVERY_STATUSES = ['livree', 'en_cours', 'en_attente'];

async function main() {
  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);

  await prisma.utilisateur.upsert({
    where: { email: 'admin@sebrigroup.com' },
    update: {},
    create: {
      nom: 'Administrateur',
      email: 'admin@sebrigroup.com',
      password: hashedPassword,
      role: 'admin',
    },
  });

  // Create employee
  await prisma.utilisateur.upsert({
    where: { email: 'employe@sebrigroup.com' },
    update: {},
    create: {
      nom: 'Agent Commercial',
      email: 'employe@sebrigroup.com',
      password: await bcrypt.hash('employe123', 10),
      role: 'employe',
    },
  });

  // Create logistics manager
  await prisma.utilisateur.upsert({
    where: { email: 'logistique@sebrigroup.com' },
    update: {},
    create: {
      nom: 'Responsable Logistique',
      email: 'logistique@sebrigroup.com',
      password: await bcrypt.hash('logistique123', 10),
      role: 'logistique',
    },
  });

  const clientSeeds = [
    { nom: 'Entreprise BTP Alpha', telephone: '0555123456', adresse: '123 Rue de la Construction, Alger', email: 'contact@btpalpha.dz' },
    { nom: 'Societe Batiment Beta', telephone: '0555789012', adresse: '45 Avenue du Batiment, Oran', email: 'info@batibeta.dz' },
    { nom: 'Construction Gamma', telephone: '0555345678', adresse: '78 Boulevard Industriel, Constantine', email: 'gamma@construction.dz' },
    { nom: 'Travaux Delta', telephone: '0555234567', adresse: '20 Cite des Entrepreneurs, Blida', email: 'contact@delta-travaux.dz' },
    { nom: 'Infra Epsilon', telephone: '0555456789', adresse: '12 Zone Industrielle, Setif', email: 'hello@epsilon-infra.dz' },
    { nom: 'Urban Zeta', telephone: '0555567890', adresse: '99 Boulevard des Martyrs, Annaba', email: 'admin@urbanzeta.dz' },
    { nom: 'Genie Civil Eta', telephone: '0555678901', adresse: '31 Rue de l Habitat, Tlemcen', email: 'service@eta-gc.dz' },
    { nom: 'Mega Chantier Theta', telephone: '0555789123', adresse: '7 Route Nationale, Bejaia', email: 'contact@theta-chantier.dz' },
  ];

  const camionSeeds = [
    { immatriculation: '00100-116-16', capacite: 30, chauffeur: 'Ahmed Benali', statut: 'actif' },
    { immatriculation: '00200-117-16', capacite: 25, chauffeur: 'Mohamed Kaci', statut: 'actif' },
    { immatriculation: '00300-118-31', capacite: 35, chauffeur: 'Karim Mansouri', statut: 'en_maintenance' },
    { immatriculation: '00400-119-16', capacite: 28, chauffeur: 'Yacine Boudiaf', statut: 'actif' },
    { immatriculation: '00500-120-09', capacite: 40, chauffeur: 'Rachid Ziani', statut: 'actif' },
    { immatriculation: '00600-121-25', capacite: 32, chauffeur: 'Sofiane Ait Ali', statut: 'actif' },
  ];

  const clients = [];
  for (const c of clientSeeds) {
    const client = await prisma.client.upsert({
      where: { email: c.email },
      update: { nom: c.nom, telephone: c.telephone, adresse: c.adresse },
      create: c,
    });
    clients.push(client);
  }

  // Create demo client user account linked to the first client
  const demoClient = clients[0];
  if (demoClient && !demoClient.utilisateurId) {
    const clientUser = await prisma.utilisateur.upsert({
      where: { email: 'client@sebrigroup.com' },
      update: {},
      create: {
        nom: demoClient.nom,
        email: 'client@sebrigroup.com',
        password: await bcrypt.hash('client123', 10),
        role: 'client',
      },
    });
    await prisma.client.update({
      where: { id: demoClient.id },
      data: { utilisateurId: clientUser.id },
    });
  }

  const camions = [];
  for (const c of camionSeeds) {
    const camion = await prisma.camion.upsert({
      where: { immatriculation: c.immatriculation },
      update: { capacite: c.capacite, chauffeur: c.chauffeur, statut: c.statut },
      create: c,
    });
    camions.push(camion);
  }

  const invoiceMonths = [];
  for (let year = 2025; year <= 2026; year += 1) {
    const endMonth = year === 2026 ? 2 : 11;
    for (let month = 0; month <= endMonth; month += 1) {
      invoiceMonths.push({ year, month });
    }
  }

  const factures = [];
  for (let m = 0; m < invoiceMonths.length; m += 1) {
    const { year, month } = invoiceMonths[m];

    for (let i = 0; i < 4; i += 1) {
      const client = clients[(m + i) % clients.length];
      const quantiteSable = 20 + ((m * 9 + i * 13) % 75);
      const prixUnitaire = 3050 + ((m + i) % 7) * 120;
      const total = Number((quantiteSable * prixUnitaire).toFixed(2));
      const statutPaiement = PAYMENT_STATUSES[(m + i * 2) % PAYMENT_STATUSES.length];
      const dayOfMonth = 3 + ((m * 2 + i * 5) % 24);
      const dateFacture = new Date(Date.UTC(year, month, dayOfMonth));
      const numeroFacture = `FAC-${year}-${String(month + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`;

      const facture = await prisma.facture.upsert({
        where: { numeroFacture },
        update: {
          clientId: client.id,
          dateFacture,
          quantiteSable,
          prixUnitaire,
          total,
          statutPaiement,
        },
        create: {
          numeroFacture,
          clientId: client.id,
          dateFacture,
          quantiteSable,
          prixUnitaire,
          total,
          statutPaiement,
        },
      });

      factures.push(facture);
    }
  }

  for (let i = 0; i < factures.length; i += 1) {
    const facture = factures[i];
    const camion = camions[i % camions.length];
    const statut = DELIVERY_STATUSES[(i + 1) % DELIVERY_STATUSES.length];
    const quantiteRatio = statut === 'livree' ? 1 : statut === 'en_cours' ? 0.65 : 0.35;
    const quantiteLivree = Number((facture.quantiteSable * quantiteRatio).toFixed(2));
    const dateLivraison = new Date(facture.dateFacture);
    dateLivraison.setUTCDate(dateLivraison.getUTCDate() + ((i % 5) + 1));

    const existing = await prisma.livraison.findFirst({ where: { factureId: facture.id } });

    if (existing) {
      await prisma.livraison.update({
        where: { id: existing.id },
        data: {
          camionId: camion.id,
          dateLivraison,
          adresseLivraison: facture.client?.adresse || 'Adresse chantier',
          quantiteLivree,
          statut,
        },
      });
    } else {
      await prisma.livraison.create({
        data: {
          factureId: facture.id,
          camionId: camion.id,
          dateLivraison,
          adresseLivraison: 'Adresse chantier client',
          quantiteLivree,
          statut,
        },
      });
    }
  }

  console.log('Seed completed successfully!');
  console.log(`Clients: ${clients.length}`);
  console.log(`Camions: ${camions.length}`);
  console.log(`Factures: ${factures.length}`);
  console.log(`Livraisons: ${factures.length}`);
  console.log('Admin: admin@sebrigroup.com / admin123');
  console.log('Employee: employe@sebrigroup.com / employe123');
  console.log('Logistics: logistique@sebrigroup.com / logistique123');
  console.log('Client demo: client@sebrigroup.com / client123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
