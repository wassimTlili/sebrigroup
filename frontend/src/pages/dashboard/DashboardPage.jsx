import { useState, useEffect, useCallback } from 'react';
import { getKpis, getRecentActivity } from '../../api/dashboard';
import { getSalesOverTime, getTopClients, getTruckPerformance, getPaymentBreakdown } from '../../api/stats';
import KpiCard from '../../components/KpiCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import SalesChart from '../../components/charts/SalesChart';
import RevenueChart from '../../components/charts/RevenueChart';
import TopClientsChart from '../../components/charts/TopClientsChart';
import TruckPerformanceChart from '../../components/charts/TruckPerformanceChart';
import PaymentStatusChart from '../../components/charts/PaymentStatusChart';
import ChartFilters, { getPresetDates } from '../../components/charts/ChartFilters';
import { formatCurrency, formatDate, formatNumber } from '../../utils/formatters';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  HiOutlineUsers, HiOutlineDocumentText, HiOutlineTruck,
  HiOutlineCurrencyDollar, HiOutlineCube, HiOutlineClock,
  HiOutlineExclamation, HiOutlineClipboardList, HiOutlineArrowRight,
  HiOutlineRefresh,
} from 'react-icons/hi';

export default function DashboardPage() {
  const { user } = useAuth();
  const [kpis, setKpis] = useState(null);
  const [activity, setActivity] = useState(null);
  const [salesData, setSalesData] = useState([]);
  const [topClients, setTopClients] = useState([]);
  const [truckPerf, setTruckPerf] = useState([]);
  const [paymentData, setPaymentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartsLoading, setChartsLoading] = useState(false);

  // Filter state
  const [activePreset, setActivePreset] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [groupBy, setGroupBy] = useState('month');

  // Fetch KPIs and activity (always unfiltered)
  useEffect(() => {
    Promise.all([
      getKpis(),
      getRecentActivity(),
    ]).then(([kpiRes, actRes]) => {
      setKpis(kpiRes.data.data);
      setActivity(actRes.data.data);
    }).finally(() => setLoading(false));
  }, []);

  // Fetch charts data (filtered)
  const fetchCharts = useCallback(async () => {
    setChartsLoading(true);
    const params = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;

    try {
      const [salesRes, topRes, truckRes, payRes] = await Promise.all([
        getSalesOverTime({ ...params, groupBy }).catch(() => ({ data: { data: [] } })),
        getTopClients({ ...params, limit: 10 }).catch(() => ({ data: { data: [] } })),
        getTruckPerformance(params).catch(() => ({ data: { data: [] } })),
        getPaymentBreakdown(params).catch(() => ({ data: { data: { counts: {}, amounts: {} } } })),
      ]);
      setSalesData(salesRes.data.data);
      setTopClients(topRes.data.data);
      setTruckPerf(truckRes.data.data);
      setPaymentData(payRes.data.data);
    } finally {
      setChartsLoading(false);
    }
  }, [startDate, endDate, groupBy]);

  useEffect(() => { fetchCharts(); }, [fetchCharts]);

  const handleDateChange = (start, end) => {
    setStartDate(start);
    setEndDate(end);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>
          <p className="text-sm text-gray-500 mt-1">Bienvenue, {user?.nom}. Voici l'apercu de votre activite.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchCharts}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            title="Rafraichir"
          >
            <HiOutlineRefresh className={`w-5 h-5 ${chartsLoading ? 'animate-spin' : ''}`} />
          </button>
          <div className="hidden sm:flex items-center gap-2 text-sm text-gray-400">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            En direct
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Chiffre d'affaires" value={formatCurrency(kpis?.chiffreAffaires || 0)} icon={HiOutlineCurrencyDollar} color="green" />
        <KpiCard title="Clients" value={formatNumber(kpis?.totalClients || 0)} icon={HiOutlineUsers} color="blue" />
        <KpiCard title="Factures" value={formatNumber(kpis?.totalFactures || 0)} icon={HiOutlineDocumentText} color="amber" />
        <KpiCard title="Livraisons" value={formatNumber(kpis?.totalLivraisons || 0)} icon={HiOutlineClipboardList} color="purple" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Sable vendu" value={`${formatNumber(kpis?.quantiteVendue || 0)} t`} icon={HiOutlineCube} color="amber" />
        <KpiCard title="Sable livre" value={`${formatNumber(kpis?.quantiteLivree || 0)} t`} icon={HiOutlineTruck} color="green" />
        <KpiCard title="En attente" value={kpis?.livraisonsEnAttente || 0} icon={HiOutlineClock} color="red" />
        <KpiCard title="Non payees" value={kpis?.facturesNonPayees || 0} icon={HiOutlineExclamation} color="red" />
      </div>

      {/* Charts filter bar */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-700">Filtrer les graphiques</h3>
            <p className="text-xs text-gray-400 mt-0.5">Selectionnez une periode ou des dates personnalisees</p>
          </div>
          <ChartFilters
            activePreset={activePreset}
            onPresetChange={setActivePreset}
            startDate={startDate}
            endDate={endDate}
            onDateChange={handleDateChange}
            groupBy={groupBy}
            onGroupByChange={setGroupBy}
            showGroupBy
          />
        </div>
      </div>

      {/* Charts loading overlay */}
      {chartsLoading && (
        <div className="flex items-center justify-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-amber-600"></div>
          <span className="ml-3 text-sm text-gray-500">Chargement des graphiques...</span>
        </div>
      )}

      {/* Main charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RevenueChart data={salesData} />
        </div>
        <PaymentStatusChart
          paye={paymentData?.counts?.paye || 0}
          nonPaye={paymentData?.counts?.nonPaye || 0}
          partiel={paymentData?.counts?.partiel || 0}
          payeAmount={paymentData?.amounts?.paye || 0}
          nonPayeAmount={paymentData?.amounts?.nonPaye || 0}
          partielAmount={paymentData?.amounts?.partiel || 0}
        />
      </div>

      {/* Secondary charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SalesChart data={salesData} />
        <TopClientsChart data={topClients} />
      </div>

      {/* Truck performance - full width */}
      <TruckPerformanceChart data={truckPerf} />

      {/* Recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent invoices */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-semibold text-gray-900">Dernieres factures</h3>
              <p className="text-sm text-gray-500 mt-0.5">Les 5 plus recentes</p>
            </div>
            <Link to="/factures" className="text-sm text-amber-600 hover:text-amber-700 font-medium flex items-center gap-1">
              Voir tout <HiOutlineArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-1">
            {activity?.recentFactures?.map((f) => (
              <Link key={f.id} to={`/factures/${f.id}`} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900">{f.numeroFacture}</p>
                  <p className="text-xs text-gray-500 truncate">{f.client?.nom} &middot; {formatDate(f.dateFacture)}</p>
                </div>
                <div className="text-right ml-4 shrink-0">
                  <p className="text-sm font-semibold text-gray-900">{formatCurrency(f.total)}</p>
                  <StatusBadge status={f.statutPaiement} />
                </div>
              </Link>
            ))}
            {(!activity?.recentFactures || activity.recentFactures.length === 0) && (
              <p className="text-sm text-gray-400 text-center py-6">Aucune facture</p>
            )}
          </div>
        </div>

        {/* Recent deliveries */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-semibold text-gray-900">Dernieres livraisons</h3>
              <p className="text-sm text-gray-500 mt-0.5">Les 5 plus recentes</p>
            </div>
            <Link to="/livraisons" className="text-sm text-amber-600 hover:text-amber-700 font-medium flex items-center gap-1">
              Voir tout <HiOutlineArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-1">
            {activity?.recentLivraisons?.map((l) => (
              <Link key={l.id} to={`/livraisons/${l.id}`} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900">{l.facture?.client?.nom}</p>
                  <p className="text-xs text-gray-500 truncate">{l.camion?.immatriculation} &middot; {formatDate(l.dateLivraison)}</p>
                </div>
                <div className="text-right ml-4 shrink-0">
                  <p className="text-sm font-semibold text-gray-900">{l.quantiteLivree} t</p>
                  <StatusBadge status={l.statut} />
                </div>
              </Link>
            ))}
            {(!activity?.recentLivraisons || activity.recentLivraisons.length === 0) && (
              <p className="text-sm text-gray-400 text-center py-6">Aucune livraison</p>
            )}
          </div>
        </div>
      </div>

      {/* New clients */}
      {activity?.recentClients?.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-semibold text-gray-900">Nouveaux clients</h3>
              <p className="text-sm text-gray-500 mt-0.5">Dernieres inscriptions</p>
            </div>
            <Link to="/clients" className="text-sm text-amber-600 hover:text-amber-700 font-medium flex items-center gap-1">
              Voir tout <HiOutlineArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {activity.recentClients.map((c) => (
              <Link key={c.id} to={`/clients/${c.id}`} className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:border-amber-200 hover:bg-amber-50/30 transition-colors">
                <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-semibold text-sm shrink-0">
                  {c.nom.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{c.nom}</p>
                  <p className="text-xs text-gray-500">{formatDate(c.dateCreation)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
