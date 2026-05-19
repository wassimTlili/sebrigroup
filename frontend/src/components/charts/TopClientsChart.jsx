import { useState } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const COLORS = [
  'rgba(217, 119, 6, 0.85)',
  'rgba(5, 150, 105, 0.85)',
  'rgba(59, 130, 246, 0.85)',
  'rgba(139, 92, 246, 0.85)',
  'rgba(236, 72, 153, 0.85)',
  'rgba(20, 184, 166, 0.85)',
  'rgba(245, 158, 11, 0.85)',
  'rgba(99, 102, 241, 0.85)',
  'rgba(244, 63, 94, 0.85)',
  'rgba(34, 197, 94, 0.85)',
];

export default function TopClientsChart({ data }) {
  const [metric, setMetric] = useState('revenue');
  const [limit, setLimit] = useState(5);

  const sliced = data.slice(0, limit);

  const chartData = {
    labels: sliced.map((d) => d.nom.length > 20 ? d.nom.substring(0, 20) + '...' : d.nom),
    datasets: [
      {
        label: metric === 'revenue' ? 'CA (TND)' : metric === 'quantite' ? 'Quantite (t)' : 'Factures',
        data: sliced.map((d) => metric === 'revenue' ? d.totalRevenue : metric === 'quantite' ? d.totalQuantite : d.nbFactures),
        backgroundColor: sliced.map((_, i) => COLORS[i % COLORS.length]),
        borderRadius: 6,
        borderSkipped: false,
        barPercentage: 0.5,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1f2937',
        titleFont: { size: 13, weight: '600' },
        bodyFont: { size: 12 },
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => {
            if (metric === 'revenue') return `${ctx.parsed.x.toLocaleString()} TND`;
            if (metric === 'quantite') return `${ctx.parsed.x.toLocaleString()} tonnes`;
            return `${ctx.parsed.x} factures`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { color: '#f3f4f6', drawBorder: false },
        ticks: { color: '#9ca3af', font: { size: 11 }, callback: (v) => metric === 'revenue' && v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v },
        beginAtZero: true,
      },
      y: { grid: { display: false }, ticks: { color: '#374151', font: { size: 12, weight: '500' } } },
    },
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h3 className="text-base font-semibold text-gray-900">Top Clients</h3>
          <p className="text-sm text-gray-500 mt-0.5">Classement par performance</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-gray-100 rounded-lg p-0.5">
            {[
              { key: 'revenue', label: 'CA' },
              { key: 'quantite', label: 'Vol.' },
              { key: 'count', label: 'Nb' },
            ].map((m) => (
              <button
                key={m.key}
                onClick={() => setMetric(m.key)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                  metric === m.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <select
            value={limit}
            onChange={(e) => setLimit(parseInt(e.target.value))}
            className="px-2 py-1 text-xs border border-gray-200 rounded-lg outline-none"
          >
            <option value={3}>Top 3</option>
            <option value={5}>Top 5</option>
            <option value={10}>Top 10</option>
          </select>
        </div>
      </div>
      <div style={{ height: Math.max(200, sliced.length * 50) }}>
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
}
