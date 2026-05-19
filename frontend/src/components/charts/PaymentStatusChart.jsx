import { useState } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function PaymentStatusChart({ paye = 0, nonPaye = 0, partiel = 0, payeAmount = 0, nonPayeAmount = 0, partielAmount = 0 }) {
  const [viewMode, setViewMode] = useState('count');

  const isAmount = viewMode === 'amount';
  const values = isAmount ? [payeAmount, nonPayeAmount, partielAmount] : [paye, nonPaye, partiel];
  const total = values.reduce((s, v) => s + v, 0);

  const chartData = {
    labels: ['Paye', 'Non paye', 'Partiel'],
    datasets: [
      {
        data: values,
        backgroundColor: [
          'rgba(5, 150, 105, 0.85)',
          'rgba(239, 68, 68, 0.85)',
          'rgba(245, 158, 11, 0.85)',
        ],
        hoverBackgroundColor: [
          'rgba(5, 150, 105, 1)',
          'rgba(239, 68, 68, 1)',
          'rgba(245, 158, 11, 1)',
        ],
        borderWidth: 0,
        cutout: '72%',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { usePointStyle: true, pointStyle: 'circle', padding: 16, font: { size: 12 }, color: '#6b7280' },
      },
      tooltip: {
        backgroundColor: '#1f2937',
        titleFont: { size: 13, weight: '600' },
        bodyFont: { size: 12 },
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => {
            const pct = total > 0 ? ((ctx.parsed / total) * 100).toFixed(1) : 0;
            const val = isAmount ? `${ctx.parsed.toLocaleString()} TND` : ctx.parsed;
            return `${ctx.label}: ${val} (${pct}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h3 className="text-base font-semibold text-gray-900">Statut des paiements</h3>
          <p className="text-sm text-gray-500 mt-0.5">Repartition des factures</p>
        </div>
        <div className="flex bg-gray-100 rounded-lg p-0.5">
          <button
            onClick={() => setViewMode('count')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${viewMode === 'count' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}
          >
            Nombre
          </button>
          <button
            onClick={() => setViewMode('amount')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${viewMode === 'amount' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}
          >
            Montant
          </button>
        </div>
      </div>
      <div className="h-56 flex items-center justify-center">
        {total > 0 ? (
          <Doughnut data={chartData} options={options} />
        ) : (
          <p className="text-sm text-gray-400">Aucune donnee</p>
        )}
      </div>
      {total > 0 && (
        <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-gray-100">
          <div className="text-center">
            <p className="text-xs text-gray-500">Paye</p>
            <p className="text-sm font-semibold text-emerald-600">{isAmount ? `${payeAmount.toLocaleString()} TND` : paye}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500">Non paye</p>
            <p className="text-sm font-semibold text-red-600">{isAmount ? `${nonPayeAmount.toLocaleString()} TND` : nonPaye}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500">Partiel</p>
            <p className="text-sm font-semibold text-amber-600">{isAmount ? `${partielAmount.toLocaleString()} TND` : partiel}</p>
          </div>
        </div>
      )}
    </div>
  );
}
