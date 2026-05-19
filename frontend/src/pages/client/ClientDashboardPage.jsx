import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getFactures } from '../../api/factures';
import { getLivraisons } from '../../api/livraisons';
import { useAuth } from '../../hooks/useAuth';
import { useNotifications } from '../../hooks/useNotifications';
import KpiCard from '../../components/KpiCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import { formatCurrency, formatDate, formatNumber } from '../../utils/formatters';
import {
  HiOutlineDocumentText, HiOutlineTruck, HiOutlineCurrencyDollar,
  HiOutlineExclamation, HiOutlineArrowRight, HiOutlineBell,
} from 'react-icons/hi';

export default function ClientDashboardPage() {
  const { user } = useAuth();
  const { unreadCount } = useNotifications();
  const [factures, setFactures] = useState([]);
  const [livraisons, setLivraisons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getFactures({ limit: 100 }),
      getLivraisons({ limit: 100 }),
    ]).then(([fRes, lRes]) => {
      setFactures(fRes.data.data || []);
      setLivraisons(lRes.data.data || []);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const totalDu = factures.reduce((sum, f) => sum + (f.statutPaiement !== 'paye' ? f.total : 0), 0);
  const totalPaye = factures.reduce((sum, f) => sum + (f.statutPaiement === 'paye' ? f.total : 0), 0);
  const facturesNonPayees = factures.filter((f) => f.statutPaiement !== 'paye').length;
  const livraisonsEnAttente = livraisons.filter((l) => l.statut !== 'livree').length;
  const quantiteTotale = factures.reduce((s, f) => s + f.quantiteSable, 0);

  const recentFactures = factures.slice(0, 5);
  const recentLivraisons = livraisons.slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Bonjour, {user?.nom}</h1>
        <p className="text-sm text-gray-500 mt-1">Voici l&apos;apercu de vos factures et livraisons.</p>
      </div>

      {unreadCount > 0 && (
        <Link to="/notifications" className="flex items-center gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 hover:bg-amber-100 transition-colors">
          <div className="w-10 h-10 rounded-lg bg-amber-500 text-white flex items-center justify-center">
            <HiOutlineBell className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-amber-900">Vous avez {unreadCount} nouvelle{unreadCount > 1 ? 's' : ''} notification{unreadCount > 1 ? 's' : ''}</p>
            <p className="text-xs text-amber-700">Cliquez pour les consulter</p>
          </div>
          <HiOutlineArrowRight className="w-5 h-5 text-amber-700" />
        </Link>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total paye" value={formatCurrency(totalPaye)} icon={HiOutlineCurrencyDollar} color="green" />
        <KpiCard title="Total du" value={formatCurrency(totalDu)} icon={HiOutlineExclamation} color="red" />
        <KpiCard title="Factures" value={formatNumber(factures.length)} icon={HiOutlineDocumentText} color="amber" />
        <KpiCard title="Sable commande" value={`${formatNumber(quantiteTotale)} t`} icon={HiOutlineTruck} color="blue" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-semibold text-gray-900">Mes dernieres factures</h3>
              <p className="text-sm text-gray-500 mt-0.5">{facturesNonPayees} non payee{facturesNonPayees > 1 ? 's' : ''}</p>
            </div>
            <Link to="/factures" className="text-sm text-amber-600 hover:text-amber-700 font-medium flex items-center gap-1">
              Voir tout <HiOutlineArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-1">
            {recentFactures.map((f) => (
              <Link key={f.id} to={`/factures/${f.id}`} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900">{f.numeroFacture}</p>
                  <p className="text-xs text-gray-500 truncate">{formatDate(f.dateFacture)}</p>
                </div>
                <div className="text-right ml-4 shrink-0">
                  <p className="text-sm font-semibold text-gray-900">{formatCurrency(f.total)}</p>
                  <StatusBadge status={f.statutPaiement} />
                </div>
              </Link>
            ))}
            {recentFactures.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-6">Aucune facture</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-semibold text-gray-900">Mes dernieres livraisons</h3>
              <p className="text-sm text-gray-500 mt-0.5">{livraisonsEnAttente} en cours</p>
            </div>
            <Link to="/livraisons" className="text-sm text-amber-600 hover:text-amber-700 font-medium flex items-center gap-1">
              Voir tout <HiOutlineArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-1">
            {recentLivraisons.map((l) => (
              <Link key={l.id} to={`/livraisons/${l.id}`} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900">{l.facture?.numeroFacture}</p>
                  <p className="text-xs text-gray-500 truncate">{l.camion?.immatriculation} &middot; {formatDate(l.dateLivraison)}</p>
                </div>
                <div className="text-right ml-4 shrink-0">
                  <p className="text-sm font-semibold text-gray-900">{l.quantiteLivree} t</p>
                  <StatusBadge status={l.statut} />
                </div>
              </Link>
            ))}
            {recentLivraisons.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-6">Aucune livraison</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
