export function formatCurrency(amount) {
  return new Intl.NumberFormat('fr-TN', {
    style: 'currency',
    currency: 'TND',
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString('fr-FR', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatNumber(num) {
  return new Intl.NumberFormat('fr-FR').format(num);
}

export const statutPaiementLabels = {
  paye: 'Paye',
  non_paye: 'Non paye',
  partiel: 'Partiel',
};

export const statutLivraisonLabels = {
  en_attente: 'En attente',
  en_cours: 'En cours',
  livree: 'Livree',
};

export const statutCamionLabels = {
  actif: 'Actif',
  en_maintenance: 'En maintenance',
};

export const roleLabels = {
  admin: 'Administrateur',
  employe: 'Employe',
  logistique: 'Logistique',
  client: 'Client',
};

export const notificationTypeLabels = {
  facture_creee: 'Facture creee',
  facture_modifiee: 'Facture modifiee',
  facture_payee: 'Facture payee',
  facture_supprimee: 'Facture supprimee',
  livraison_creee: 'Livraison creee',
  livraison_modifiee: 'Livraison modifiee',
  livraison_en_cours: 'Livraison en cours',
  livraison_livree: 'Livraison effectuee',
  livraison_supprimee: 'Livraison supprimee',
};

export function formatRelativeTime(date) {
  const now = new Date();
  const target = new Date(date);
  const diffSec = Math.floor((now - target) / 1000);
  if (diffSec < 60) return 'a l\'instant';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `il y a ${diffMin} min`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `il y a ${diffHour} h`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `il y a ${diffDay} j`;
  return formatDate(date);
}
