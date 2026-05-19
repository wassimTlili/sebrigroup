import { useState } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, Title, Tooltip, Legend, Filler,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export default function RevenueChart({ data }) {
  const [showBoth, setShowBoth] = useState(false);

  const datasets = [
    {
      label: 'Chiffre d\'affaires (TND)',
      data: data.map((d) => d.revenue),
      borderColor: '#059669',
      backgroundColor: 'rgba(5, 150, 105, 0.08)',
      pointBackgroundColor: '#059669',
      pointBorderColor: '#fff',
      pointBorderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6,
      borderWidth: 2.5,
      tension: 0.4,
      fill: true,
      yAxisID: 'y',
    },
  ];

  if (showBoth) {
    datasets.push({
      label: 'Quantite (tonnes)',
      data: data.map((d) => d.quantite),
      borderColor: '#d97706',
      backgroundColor: 'rgba(217, 119, 6, 0.06)',
      pointBackgroundColor: '#d97706',
      pointBorderColor: '#fff',
      pointBorderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6,
      borderWidth: 2,
      tension: 0.4,
      fill: true,
      borderDash: [5, 5],
      yAxisID: 'y1',
    });
  }

  const chartData = {
    labels: data.map((d) => d.period || d.mois),
    datasets,
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        display: showBoth,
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
            if (ctx.datasetIndex === 0) return `CA: ${ctx.parsed.y.toLocaleString()} TND`;
            return `Vol: ${ctx.parsed.y.toLocaleString()} t`;
          },
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#9ca3af', font: { size: 11 }, maxRotation: 45 } },
      y: {
        position: 'left',
        grid: { color: '#f3f4f6', drawBorder: false },
        ticks: { color: '#9ca3af', font: { size: 11 }, callback: (v) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v },
        beginAtZero: true,
      },
      ...(showBoth ? {
        y1: {
          position: 'right',
          grid: { display: false },
          ticks: { color: '#d97706', font: { size: 11 } },
          beginAtZero: true,
        },
      } : {}),
    },
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h3 className="text-base font-semibold text-gray-900">Chiffre d'affaires</h3>
          <p className="text-sm text-gray-500 mt-0.5">Evolution du revenu par periode</p>
        </div>
        <button
          onClick={() => setShowBoth(!showBoth)}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-all ${
            showBoth ? 'bg-amber-50 border-amber-200 text-amber-700' : 'border-gray-200 text-gray-500 hover:bg-gray-50'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-amber-500"></span>
          + Volume
        </button>
      </div>
      <div className="h-72">
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
}
