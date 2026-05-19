import { useState, useEffect, useCallback } from 'react';
import { getSalesOverTime, getSalesByClient, getTruckPerformance, getPaymentBreakdown } from '../../api/stats';
import SalesChart from '../../components/charts/SalesChart';
import RevenueChart from '../../components/charts/RevenueChart';
import TopClientsChart from '../../components/charts/TopClientsChart';
import TruckPerformanceChart from '../../components/charts/TruckPerformanceChart';
import PaymentStatusChart from '../../components/charts/PaymentStatusChart';
import ChartFilters from '../../components/charts/ChartFilters';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency, formatNumber } from '../../utils/formatters';
import { HiOutlineRefresh, HiOutlineDownload } from 'react-icons/hi';

export default function SalesPage() {
  const [salesData, setSalesData] = useState([]);
  const [clientData, setClientData] = useState([]);
  const [truckData, setTruckData] = useState([]);
  const [paymentData, setPaymentData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [activePreset, setActivePreset] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [groupBy, setGroupBy] = useState('month');

  const fetchData = useCallback(async () => {
    setLoading(true);
    const params = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;

    try {
      const [salesRes, clientRes, truckRes, payRes] = await Promise.all([
        getSalesOverTime({ ...params, groupBy }),
        getSalesByClient(params),
        getTruckPerformance(params).catch(() => ({ data: { data: [] } })),
        getPaymentBreakdown(params).catch(() => ({ data: { data: { counts: {}, amounts: {} } } })),
      ]);
      setSalesData(salesRes.data.data);
      setClientData(clientRes.data.data);
      setTruckData(truckRes.data.data);
      setPaymentData(payRes.data.data);
    } finally { setLoading(false); }
  }, [startDate, endDate, groupBy]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDateChange = (start, end) => {
    setStartDate(start);
    setEndDate(end);
  };

  const totalRevenue = clientData.reduce((s, c) => s + c.totalRevenue, 0);
  const totalQuantite = clientData.reduce((s, c) => s + c.totalQuantite, 0);
  const totalFactures = clientData.reduce((s, c) => s + c.nbFactures, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Suivi des Ventes</h1>
          <p className="text-sm text-gray-500 mt-1">Analyse detaillee de la performance commerciale</p>
        </div>
        <button
          onClick={fetchData}
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          title="Rafraichir"
        >
          <HiOutlineRefresh className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-700">Periode d'analyse</h3>
            <p className="text-xs text-gray-400 mt-0.5">Les graphiques et statistiques sont filtres par la periode selectionnee</p>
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

      {loading && <LoadingSpinner />}

      {!loading && (
        <>
          {/* Summary KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <p className="text-sm text-gray-500">Chiffre d'affaires</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(totalRevenue)}</p>
              {salesData.length > 1 && (
                <p className="text-xs text-gray-400 mt-1">sur {salesData.length} periodes</p>
              )}
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <p className="text-sm text-gray-500">Volume vendu</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{formatNumber(totalQuantite)} t</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <p className="text-sm text-gray-500">Factures</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{formatNumber(totalFactures)}</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <p className="text-sm text-gray-500">Clients actifs</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{clientData.length}</p>
            </div>
          </div>

          {/* Revenue + Payment */}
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

          {/* Sales + Top Clients */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SalesChart data={salesData} title="Analyse des ventes" subtitle="Volume, revenu et nombre de factures" />
            <TopClientsChart data={clientData} />
          </div>

          {/* Truck performance */}
          <TruckPerformanceChart data={truckData} />

          {/* Detailed client table */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-base font-semibold text-gray-900">Detail par client</h3>
                <p className="text-sm text-gray-500 mt-0.5">Performance individuelle de chaque client</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">#</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Client</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Factures</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Payees</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Non payees</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Quantite (t)</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">CA</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Part du CA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {clientData.map((c, i) => (
                    <tr key={c.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-400 font-mono text-xs">{i + 1}</td>
                      <td className="py-3 px-4 font-medium text-gray-900">{c.nom}</td>
                      <td className="py-3 px-4">{c.nbFactures}</td>
                      <td className="py-3 px-4">
                        <span className="text-emerald-600 font-medium">{c.paye || 0}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-red-600 font-medium">{c.nonPaye || 0}</span>
                      </td>
                      <td className="py-3 px-4">{formatNumber(c.totalQuantite)}</td>
                      <td className="py-3 px-4 font-semibold">{formatCurrency(c.totalRevenue)}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-amber-500 rounded-full"
                              style={{ width: `${totalRevenue > 0 ? (c.totalRevenue / totalRevenue * 100) : 0}%` }}
                            ></div>
                          </div>
                          <span className="text-xs text-gray-500">
                            {totalRevenue > 0 ? (c.totalRevenue / totalRevenue * 100).toFixed(1) : 0}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
