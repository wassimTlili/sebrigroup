import { useState } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend, Filler,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, Filler);

export default function SalesChart({ data, title, subtitle }) {
  const [metric, setMetric] = useState('quantite');

  const chartData = {
    labels: data.map((d) => d.period || d.mois),
    datasets: [
      {
        label: metric === 'quantite' ? 'Quantite (tonnes)' : metric === 'revenue' ? 'Revenu (TND)' : 'Nombre de factures',
        data: data.map((d) => metric === 'quantite' ? d.quantite : metric === 'revenue' ? d.revenue : d.count),
        backgroundColor: metric === 'revenue' ? 'rgba(5, 150, 105, 0.8)' : metric === 'count' ? 'rgba(59, 130, 246, 0.8)' : 'rgba(217, 119, 6, 0.8)',
        hoverBackgroundColor: metric === 'revenue' ? 'rgba(5, 150, 105, 1)' : metric === 'count' ? 'rgba(59, 130, 246, 1)' : 'rgba(217, 119, 6, 1)',
        borderRadius: 6,
        borderSkipped: false,
        barPercentage: 0.6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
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
            if (metric === 'revenue') return `${ctx.parsed.y.toLocaleString()} TND`;
            if (metric === 'quantite') return `${ctx.parsed.y.toLocaleString()} tonnes`;
            return `${ctx.parsed.y} factures`;
          },
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#9ca3af', font: { size: 11 }, maxRotation: 45 } },
      y: {
        grid: { color: '#f3f4f6', drawBorder: false },
        ticks: {
          color: '#9ca3af', font: { size: 11 },
          callback: (v) => metric === 'revenue' && v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v,
        },
        beginAtZero: true,
      },
    },
  };

  const metrics = [
    { key: 'quantite', label: 'Volume', color: 'amber' },
    { key: 'revenue', label: 'Revenu', color: 'green' },
    { key: 'count', label: 'Factures', color: 'blue' },
  ];

  const colorMap = { amber: 'bg-amber-500', green: 'bg-emerald-500', blue: 'bg-blue-500' };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h3 className="text-base font-semibold text-gray-900">{title || 'Volume des ventes'}</h3>
          <p className="text-sm text-gray-500 mt-0.5">{subtitle || 'Analyse par periode'}</p>
        </div>
        <div className="flex bg-gray-100 rounded-lg p-0.5">
          {metrics.map((m) => (
            <button
              key={m.key}
              onClick={() => setMetric(m.key)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-all ${
                metric === m.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${colorMap[m.color]}`}></span>
              {m.label}
            </button>
          ))}
        </div>
      </div>
      <div className="h-72">
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
}
