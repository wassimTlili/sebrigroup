const presets = [
  { label: '7 jours', value: '7d' },
  { label: '30 jours', value: '30d' },
  { label: '3 mois', value: '3m' },
  { label: '6 mois', value: '6m' },
  { label: '1 an', value: '1y' },
  { label: 'Tout', value: 'all' },
];

function getPresetDates(preset) {
  const end = new Date();
  const start = new Date();
  switch (preset) {
    case '7d': start.setDate(end.getDate() - 7); break;
    case '30d': start.setDate(end.getDate() - 30); break;
    case '3m': start.setMonth(end.getMonth() - 3); break;
    case '6m': start.setMonth(end.getMonth() - 6); break;
    case '1y': start.setFullYear(end.getFullYear() - 1); break;
    case 'all': return { startDate: '', endDate: '' };
  }
  return {
    startDate: start.toISOString().split('T')[0],
    endDate: end.toISOString().split('T')[0],
  };
}

export default function ChartFilters({ activePreset, onPresetChange, startDate, endDate, onDateChange, groupBy, onGroupByChange, showGroupBy = false }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Preset buttons */}
      <div className="flex bg-gray-100 rounded-lg p-0.5">
        {presets.map((p) => (
          <button
            key={p.value}
            onClick={() => {
              onPresetChange(p.value);
              const dates = getPresetDates(p.value);
              onDateChange(dates.startDate, dates.endDate);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              activePreset === p.value
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Custom date range */}
      <div className="flex items-center gap-1.5 ml-2">
        <input
          type="date"
          value={startDate}
          onChange={(e) => {
            onPresetChange('custom');
            onDateChange(e.target.value, endDate);
          }}
          className="px-2 py-1.5 text-xs border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
        />
        <span className="text-xs text-gray-400">a</span>
        <input
          type="date"
          value={endDate}
          onChange={(e) => {
            onPresetChange('custom');
            onDateChange(startDate, e.target.value);
          }}
          className="px-2 py-1.5 text-xs border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
        />
      </div>

      {/* Group by selector */}
      {showGroupBy && (
        <select
          value={groupBy}
          onChange={(e) => onGroupByChange(e.target.value)}
          className="ml-2 px-2 py-1.5 text-xs border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
        >
          <option value="day">Par jour</option>
          <option value="week">Par semaine</option>
          <option value="month">Par mois</option>
          <option value="year">Par annee</option>
        </select>
      )}
    </div>
  );
}

export { getPresetDates };
