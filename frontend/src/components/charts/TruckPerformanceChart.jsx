import { useState } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function TruckPerformanceChart({ data }) {
  const [view, setView] = useState('both');
  const [filterStatus, setFilterStatus] = useState('all');

  const filtered = filterStatus === 'all' ? data : data.filter((d) => d.statut === filterStatus);

  const datasets = [];

  if (view === 'both' || view === 'livraisons') {
    datasets.push({
      label: 'Livraisons',
      data: filtered.map((d) => d.totalLivraisons),
      backgroundColor: 'rgba(217, 119, 6, 0.8)',
      hoverBackgroundColor: 'rgba(217, 119, 6, 1)',
      borderRadius: 6,
      borderSkipped: false,
      barPercentage: view === 'both' ? 0.35 : 0.5,
      categoryPercentage: 0.8,
    });
  }

  if (view === 'both' || view === 'quantite') {
    datasets.push({
      label: 'Quantite livree (t)',
      data: filtered.map((d) => d.totalQuantiteLivree),
      backgroundColor: 'rgba(59, 130, 246, 0.8)',
      hoverBackgroundColor: 'rgba(59, 130, 246, 1)',
      borderRadius: 6,
      borderSkipped: false,
      barPercentage: view === 'both' ? 0.35 : 0.5,
      categoryPercentage: 0.8,
    });
  }

  if (view === 'completion') {
    datasets.push(
      {
        label: 'Completees',
        data: filtered.map((d) => d.livraisonsCompletees),
        backgroundColor: 'rgba(5, 150, 105, 0.8)',
        borderRadius: 6,
        borderSkipped: false,
        barPercentage: 0.35,
        categoryPercentage: 0.8,
      },
      {
        label: 'En cours / attente',
        data: filtered.map((d) => d.totalLivraisons - d.livraisonsCompletees),
        backgroundColor: 'rgba(245, 158, 11, 0.8)',
        borderRadius: 6,
        borderSkipped: false,
        barPercentage: 0.35,
        categoryPercentage: 0.8,
      }
    );
  }

  const chartData = {
    labels: filtered.map((d) => `${d.immatriculation}\n${d.chauffeur}`),
    datasets,
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { usePointStyle: true, pointStyle: 'circle', padding: 20, font: { size: 12 }, color: '#6b7280' },
      },
      tooltip: {
        backgroundColor: '#1f2937',
        titleFont: { size: 13, weight: '600' },
        bodyFont: { size: 12 },
        padding: 12,
        cornerRadius: 8,
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#9ca3af', font: { size: 11 } } },
      y: { grid: { color: '#f3f4f6', drawBorder: false }, ticks: { color: '#9ca3af', font: { size: 11 } }, beginAtZero: true },
    },
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div>
          <h3 className="text-base font-semibold text-gray-900">Performance des camions</h3>
          <p className="text-sm text-gray-500 mt-0.5">Livraisons et volumes par camion</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-gray-100 rounded-lg p-0.5">
            {[
              { key: 'both', label: 'Tout' },
              { key: 'livraisons', label: 'Livraisons' },
              { key: 'quantite', label: 'Volume' },
              { key: 'completion', label: 'Statut' },
            ].map((m) => (
              <button
                key={m.key}
                onClick={() => setView(m.key)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                  view === m.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-2 py-1 text-xs border border-gray-200 rounded-lg outline-none"
          >
            <option value="all">Tous</option>
            <option value="actif">Actifs</option>
            <option value="en_maintenance">Maintenance</option>
          </select>
        </div>
      </div>
      <div className="h-72">
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
}
