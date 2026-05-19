const styles = {
  paye: 'bg-green-100 text-green-700',
  non_paye: 'bg-red-100 text-red-700',
  partiel: 'bg-yellow-100 text-yellow-700',
  en_attente: 'bg-yellow-100 text-yellow-700',
  en_cours: 'bg-blue-100 text-blue-700',
  livree: 'bg-green-100 text-green-700',
  actif: 'bg-green-100 text-green-700',
  en_maintenance: 'bg-orange-100 text-orange-700',
};

const labels = {
  paye: 'Paye',
  non_paye: 'Non paye',
  partiel: 'Partiel',
  en_attente: 'En attente',
  en_cours: 'En cours',
  livree: 'Livree',
  actif: 'Actif',
  en_maintenance: 'Maintenance',
};

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-700'}`}>
      {labels[status] || status}
    </span>
  );
}
