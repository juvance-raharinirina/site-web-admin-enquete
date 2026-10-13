import React, { useState } from 'react';
import { useApp, findMatchingMadagascarRegion } from '../../context/AppContext';
import { Enquete } from '../../types';
import { ArrowRight, MapPin, RefreshCw, Loader2, TrendingUp, BarChart3 } from 'lucide-react';

export const Sparkline: React.FC<{ data: number[]; color: string; id?: string }> = ({
  data,
  color,
  id = Math.random().toString(36).slice(2, 7),
}) => {
  const width = 118;
  const height = 34;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data.map((val, idx) => {
    const x = (idx / Math.max(1, data.length - 1)) * (width - 6) + 3;
    const y = height - ((val - min) / range) * (height - 12) - 6;
    return { x, y };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPoints = `${points[0].x},${height} ` + polylinePoints + ` ${points[points.length - 1].x},${height}`;

  return (
    <svg width={width} height={height} className="overflow-visible shrink-0 select-none">
      <defs>
        <linearGradient id={`sparkGrad_${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <polygon fill={`url(#sparkGrad_${id})`} points={areaPoints} />
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={polylinePoints}
      />
      {points.length > 0 && (
        <circle
          cx={points[points.length - 1].x}
          cy={points[points.length - 1].y}
          r="3"
          fill={color}
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />
      )}
    </svg>
  );
};

export const RegionDonutChart: React.FC = () => {
  const {
    setActiveTab,
    uniqueEnquetesDossiers,
    enquetes,
    setSelectedRegionFilter,
    isLoading,
    refreshAllData,
  } = useApp();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Real dossiers resolution: strictly 1 respondent dossier = 1 count
  const dossiers = React.useMemo(() => {
    if (uniqueEnquetesDossiers && uniqueEnquetesDossiers.length > 0) {
      return uniqueEnquetesDossiers;
    }
    const map = new Map<string, Enquete>();
    (enquetes || []).forEach((e) => {
      const key =
        (e.code_unique || '').trim().toLowerCase() ||
        (e.id_personne ? `personne_${e.id_personne}` : '') ||
        (e.cin ? `cin_${e.cin.trim()}` : '') ||
        (e.nom && e.telephone ? `${e.nom}_${e.telephone}`.toLowerCase() : '') ||
        String(e.id || e.id_enquete);
      if (!map.has(key)) {
        map.set(key, e);
      } else {
        const existing = map.get(key)!;
        if ((!existing.region || existing.region === 'Non spécifié') && e.region && e.region !== 'Non spécifié') {
          map.set(key, { ...existing, region: e.region });
        }
      }
    });
    return Array.from(map.values());
  }, [uniqueEnquetesDossiers, enquetes]);

  const total = dossiers.length;
  const radius = 68;
  const strokeWidth = 20;
  const circumference = 2 * Math.PI * radius;

  // Real region aggregation based on actual unique respondent dossiers
  const regionStats = React.useMemo(() => {
    const regionColors: Record<string, string> = {
      'Analamanga': '#1F4E79',
      'Atsimo-Andrefana': '#0D9488',
      'Atsinanana': '#2563EB',
      'Vakinankaratra': '#D97706',
      'Boeny': '#0284C7',
      'Menabe': '#059669',
      'Diana': '#0891B2',
      'Sava': '#E11D48',
      'Itasy': '#7C3AED',
      'Haute Matsiatra': '#DB2777',
      'Matsiatra Ambony': '#DB2777',
      'Amoron\'i Mania': '#9333EA',
      'Alaotra-Mangoro': '#4F46E5',
      'Analanjirofo': '#10B981',
      'Bongolava': '#EA580C',
      'Sofia': '#0EA5E9',
      'Betsiboka': '#8B5CF6',
      'Melaky': '#0D9488',
      'Androy': '#F43F5E',
      'Anosy': '#6366F1',
      'Ihorombe': '#B45309',
      'Atsimo-Atsinanana': '#14B8A6',
      'Vatovavy': '#10B981',
      'Fitovinany': '#4F46E5',
      'Non spécifié': '#94A3B8',
    };
    const defaultColors = [
      '#1F4E79',
      '#0D9488',
      '#2563EB',
      '#D97706',
      '#0284C7',
      '#059669',
      '#7C3AED',
      '#E11D48',
      '#4F46E5',
      '#10B981',
    ];

    if (dossiers.length === 0) {
      return [];
    }

    const counts: Record<string, number> = {};

    dossiers.forEach((e) => {
      const rawReg = (e.region || '').trim();
      const normReg = findMatchingMadagascarRegion(rawReg) || (rawReg !== '' && rawReg !== 'Non spécifié' ? rawReg : 'Non spécifié');
      counts[normReg] = (counts[normReg] || 0) + 1;
    });

    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return entries.map(([name, count], index) => {
      const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
      const color = regionColors[name] || defaultColors[index % defaultColors.length];
      return {
        region: name,
        name,
        count,
        total: count,
        percentage,
        color,
      };
    });
  }, [dossiers, total]);

  let cumulativeAngle = -90; // Start top

  const segments = regionStats.map((item, idx) => {
    const fraction = total > 0 ? item.count / total : 0;
    const strokeDasharray = `${circumference * fraction} ${circumference * (1 - fraction)}`;
    const rotation = cumulativeAngle;
    cumulativeAngle += fraction * 360;

    return {
      ...item,
      fraction,
      strokeDasharray,
      rotation,
      idx,
    };
  });

  const handleRegionClick = (regionName: string) => {
    if (setSelectedRegionFilter) {
      setSelectedRegionFilter(regionName);
    }
    setActiveTab('enquetes');
  };

  const handleManualRefresh = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsRefreshing(true);
    try {
      if (refreshAllData) {
        await refreshAllData();
      }
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  return (
    <div className="bg-white dark:bg-[#18181B] rounded-2xl p-5 sm:p-6 border border-stone-200/90 dark:border-stone-800 shadow-[0_1px_3px_0_rgba(0,0,0,0.03)] flex flex-col justify-between h-full">
      <div>
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-serif font-bold text-stone-900 dark:text-stone-100 text-lg tracking-tight">
                Répartition par région
              </h3>
              <button
                onClick={handleManualRefresh}
                disabled={isRefreshing || isLoading}
                title="Actualiser les données"
                className="p-1 rounded-md text-stone-400 hover:text-[#1F4E79] hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing || isLoading ? 'animate-spin text-[#1F4E79]' : ''}`} />
              </button>
            </div>
            <p className="text-xs text-stone-500 dark:text-stone-400 font-serif italic mt-0.5">
              {total.toLocaleString('fr-FR')} fiches · {regionStats.length} zone{regionStats.length > 1 ? 's' : ''} actives
            </p>
          </div>
        </div>

        {/* Donut Visual & Distribution List */}
        <div className="flex flex-col sm:flex-row items-center gap-6 mt-3">
          {/* Donut SVG */}
          <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 180 180" className="w-full h-full transform -rotate-90 select-none">
              <circle
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                className="text-stone-100 dark:text-stone-800"
              />
              {total > 0 && segments.length === 1 && segments[0].count > 0 && (
                <circle
                  cx="90"
                  cy="90"
                  r={radius}
                  fill="none"
                  stroke={segments[0].color}
                  strokeWidth={hoveredIdx === 0 ? strokeWidth + 4 : strokeWidth}
                  className="transition-all duration-200 cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(0)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onClick={() => handleRegionClick(segments[0].name)}
                />
              )}
              {total > 0 &&
                segments.length > 1 &&
                segments.map((seg) => {
                  if (seg.count <= 0) return null;
                  return (
                    <circle
                      key={seg.name}
                      cx="90"
                      cy="90"
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={hoveredIdx === seg.idx ? strokeWidth + 4 : strokeWidth}
                      strokeDasharray={seg.strokeDasharray}
                      strokeDashoffset={0}
                      transform={`rotate(${seg.rotation} 90 90)`}
                      className="transition-all duration-200 cursor-pointer hover:opacity-90"
                      onMouseEnter={() => setHoveredIdx(seg.idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      onClick={() => handleRegionClick(seg.name)}
                    />
                  );
                })}
            </svg>

            {/* Centered Indicator */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none px-2 text-center">
              <span className="text-2xl font-serif font-bold text-stone-900 dark:text-stone-100 tracking-tight tabular-nums">
                {hoveredIdx !== null && regionStats[hoveredIdx]
                  ? regionStats[hoveredIdx].count.toLocaleString('fr-FR')
                  : total.toLocaleString('fr-FR')}
              </span>
              <span className="text-[10px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 truncate max-w-[110px]">
                {hoveredIdx !== null && regionStats[hoveredIdx] ? regionStats[hoveredIdx].name : 'Total fiches'}
              </span>
              {hoveredIdx !== null && regionStats[hoveredIdx] && (
                <span className="text-[11px] font-mono font-bold text-[#1F4E79] dark:text-sky-400 tabular-nums">
                  {regionStats[hoveredIdx].percentage}%
                </span>
              )}
            </div>
          </div>

          {/* Interactive Legend List */}
          <div className="flex-1 space-y-1.5 w-full max-h-56 overflow-y-auto pr-1">
            {isLoading && dossiers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-6 text-center text-stone-500 text-xs font-serif italic">
                <Loader2 className="w-5 h-5 text-[#1F4E79] animate-spin mb-1" />
                <span>Chargement des données géographiques...</span>
              </div>
            ) : regionStats.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-6 text-center text-stone-400 text-xs font-serif italic">
                <MapPin className="w-5 h-5 text-stone-300 mb-1" />
                <span>Aucune région enregistrée pour le moment</span>
              </div>
            ) : (
              regionStats.map((item, idx) => {
                const isHovered = hoveredIdx === idx;
                return (
                  <div
                    key={item.name}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onClick={() => handleRegionClick(item.name)}
                    title={`${item.name} : ${item.count} fiches (${item.percentage}%) — Cliquer pour filtrer`}
                    className={`group flex flex-col gap-1 p-2 rounded-xl cursor-pointer border transition-all duration-150 ${
                      isHovered
                        ? 'bg-stone-50 dark:bg-stone-800/80 border-stone-300 dark:border-stone-700 shadow-2xs'
                        : 'bg-transparent border-transparent hover:bg-stone-50/70 dark:hover:bg-stone-800/50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 shadow-2xs"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-stone-800 dark:text-stone-200 font-medium truncate group-hover:text-[#1F4E79] dark:group-hover:text-sky-400 transition-colors">
                          {item.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 font-mono shrink-0 ml-2 text-[11px] tabular-nums">
                        <span className="font-bold text-stone-900 dark:text-stone-100">{item.count}</span>
                        <span className="text-stone-400">({item.percentage}%)</span>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="w-full bg-stone-100 dark:bg-stone-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(item.percentage, item.count > 0 ? 5 : 0)}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Footer bar */}
      <div className="mt-4 pt-3.5 border-t border-stone-200/80 dark:border-stone-800 flex items-center justify-between text-xs">
        <span className="text-stone-400 font-serif italic text-[11px]">
          Cliquez sur une région pour filtrer le registre
        </span>
        <button
          onClick={() => setActiveTab('rapports')}
          className="font-semibold text-[#1F4E79] hover:text-[#163A5C] dark:text-sky-400 dark:hover:text-sky-300 flex items-center gap-1.5 transition-colors cursor-pointer group"
        >
          <span className="link-animated">Rapport détaillé</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform duration-150" />
        </button>
      </div>
    </div>
  );
};

export const EvolutionLineChart: React.FC = () => {
  const { enquetes, uniqueEnquetesDossiers } = useApp();
  const [timeframe, setTimeframe] = useState<'7j' | '30j' | '90j'>('7j');
  const [hoveredPoint, setHoveredPoint] = useState<{ day: string; count: number; x: number; y: number } | null>(null);

  const dossiers = uniqueEnquetesDossiers && uniqueEnquetesDossiers.length > 0 ? uniqueEnquetesDossiers : enquetes;

  // Compute real evolution data from actual enquetes according to selected timeframe
  const data = React.useMemo(() => {
    const numPoints = 7;
    const now = new Date();
    const daysBack = timeframe === '7j' ? 7 : timeframe === '30j' ? 30 : 90;
    const pointsList: { day: string; count: number; dateIso: string }[] = [];

    for (let i = numPoints - 1; i >= 0; i--) {
      const stepDays = Math.round((i * (daysBack - 1)) / (numPoints - 1));
      const targetDate = new Date(now.getTime() - stepDays * 24 * 60 * 60 * 1000);
      const dayStr = String(targetDate.getDate()).padStart(2, '0');
      const monthStr = String(targetDate.getMonth() + 1).padStart(2, '0');
      const isoStr = targetDate.toISOString().slice(0, 10);
      const label = `${dayStr}/${monthStr}`;

      let count = 0;
      if (timeframe === '7j') {
        const dayCodes = new Set<string>();
        dossiers.forEach((e) => {
          if (e.date_enquete?.startsWith(isoStr) || e.created_at?.startsWith(isoStr)) {
            const key =
              e.code_unique && e.code_unique.trim() !== ''
                ? e.code_unique.trim().toLowerCase()
                : String(e.id || e.id_enquete);
            dayCodes.add(key);
          }
        });
        count = dayCodes.size;
      } else {
        const windowSizeDays = Math.max(1, Math.round(daysBack / numPoints));
        const windowStart = new Date(targetDate.getTime() - (windowSizeDays - 1) * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
        const windowCodes = new Set<string>();
        dossiers.forEach((e) => {
          const d = e.date_enquete || e.created_at?.slice(0, 10) || '';
          if (d >= windowStart && d <= isoStr) {
            const key =
              e.code_unique && e.code_unique.trim() !== ''
                ? e.code_unique.trim().toLowerCase()
                : String(e.id || e.id_enquete);
            windowCodes.add(key);
          }
        });
        count = windowCodes.size;
      }

      pointsList.push({
        day: label,
        count,
        dateIso: isoStr,
      });
    }

    return pointsList;
  }, [dossiers, timeframe]);

  const width = 480;
  const height = 180;
  const paddingX = 35;
  const paddingY = 25;

  const totalPeriod = data.reduce((s, d) => s + d.count, 0);
  const maxCount = Math.max(...data.map((d) => d.count), 0);
  const maxVal = Math.max(Math.ceil((maxCount * 1.3) / 5) * 5, 5);
  const avgPerDay = data.length > 0 ? (totalPeriod / (timeframe === '7j' ? 7 : timeframe === '30j' ? 30 : 90)).toFixed(1) : '0';

  const points = data.map((d, i) => {
    const x = paddingX + (i / (data.length - 1)) * (width - paddingX * 2);
    const y = height - paddingY - (d.count / maxVal) * (height - paddingY * 2);
    return { ...d, x, y };
  });

  const pathD = points.reduce((acc, point, i, arr) => {
    if (i === 0) return `M ${point.x} ${point.y}`;
    const prev = arr[i - 1];
    const cpX1 = prev.x + (point.x - prev.x) / 2;
    const cpY1 = prev.y;
    const cpX2 = prev.x + (point.x - prev.x) / 2;
    const cpY2 = point.y;
    return `${acc} C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${point.x} ${point.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`;

  const gridSteps = [
    0,
    Math.round(maxVal * 0.33),
    Math.round(maxVal * 0.66),
    maxVal,
  ];

  return (
    <div className="bg-white dark:bg-[#18181B] rounded-2xl p-5 sm:p-6 border border-stone-200/90 dark:border-stone-800 shadow-[0_1px_3px_0_rgba(0,0,0,0.03)] flex flex-col justify-between h-full relative">
      <div>
        {/* Header & Segmented Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-semibold">
              Dynamique Temporelle
            </span>
            <h3 className="font-serif font-bold text-stone-900 dark:text-stone-100 text-lg tracking-tight mt-0.5">
              Évolution de la collecte
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 font-serif italic mt-0.5">
              Progression réelle enregistrée par période
            </p>
          </div>

          {/* Clean Segmented Control Tabs */}
          <div className="inline-flex items-center p-1 bg-stone-100 dark:bg-stone-800 rounded-xl border border-stone-200/70 dark:border-stone-700 self-start sm:self-auto">
            <button
              onClick={() => setTimeframe('7j')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all duration-150 cursor-pointer ${
                timeframe === '7j'
                  ? 'bg-white dark:bg-stone-700 text-[#1F4E79] dark:text-sky-300 shadow-2xs font-bold'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              7 jours
            </button>
            <button
              onClick={() => setTimeframe('30j')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all duration-150 cursor-pointer ${
                timeframe === '30j'
                  ? 'bg-white dark:bg-stone-700 text-[#1F4E79] dark:text-sky-300 shadow-2xs font-bold'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              30 jours
            </button>
            <button
              onClick={() => setTimeframe('90j')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all duration-150 cursor-pointer ${
                timeframe === '90j'
                  ? 'bg-white dark:bg-stone-700 text-[#1F4E79] dark:text-sky-300 shadow-2xs font-bold'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              3 mois
            </button>
          </div>
        </div>

        {/* Micro stats ribbon */}
        <div className="grid grid-cols-3 gap-2 py-2 px-3 rounded-xl bg-stone-50/80 dark:bg-stone-800/40 border border-stone-200/60 dark:border-stone-800 mb-3 text-xs">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400 block">Total période</span>
            <span className="font-serif font-bold text-stone-900 dark:text-stone-100 tabular-nums text-sm">
              {totalPeriod} fiches
            </span>
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400 block">Moyenne / jour</span>
            <span className="font-serif font-bold text-[#1F4E79] dark:text-sky-400 tabular-nums text-sm">
              ~{avgPerDay}
            </span>
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400 block">Pic observé</span>
            <span className="font-serif font-bold text-stone-900 dark:text-stone-100 tabular-nums text-sm">
              {maxCount} fiches
            </span>
          </div>
        </div>

        {/* Chart SVG */}
        <div className="relative w-full overflow-hidden">
          <svg viewBox={`0 0 ${width} ${height + 25}`} className="w-full h-auto overflow-visible select-none">
            <defs>
              <linearGradient id="evolutionGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1F4E79" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#1F4E79" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Grid lines */}
            {gridSteps.map((val) => {
              const y = height - paddingY - (val / maxVal) * (height - paddingY * 2);
              return (
                <g key={val}>
                  <line
                    x1={paddingX}
                    y1={y}
                    x2={width - paddingX}
                    y2={y}
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                    className="text-stone-200 dark:text-stone-800"
                  />
                  <text
                    x={paddingX - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    className="text-[10px] fill-stone-400 font-mono tabular-nums"
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            {/* Area Fill */}
            <path d={areaD} fill="url(#evolutionGrad)" />

            {/* Curve */}
            <path
              d={pathD}
              fill="none"
              stroke="#1F4E79"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="dark:stroke-sky-400"
            />

            {/* Interactive Data Dots */}
            {points.map((p) => (
              <g key={p.day}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="4"
                  fill="#1F4E79"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  className="cursor-pointer transition-transform hover:scale-125 dark:fill-sky-400 dark:stroke-stone-900"
                  onMouseEnter={() => setHoveredPoint(p)}
                  onMouseLeave={() => setHoveredPoint(null)}
                />
                <text
                  x={p.x}
                  y={height + 14}
                  textAnchor="middle"
                  className="text-[10px] fill-stone-400 font-mono tabular-nums"
                >
                  {p.day}
                </text>
              </g>
            ))}
          </svg>

          {/* Floating Tooltip */}
          {hoveredPoint && (
            <div
              className="absolute -top-1 bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 px-2.5 py-1.5 rounded-lg shadow-lg pointer-events-none text-xs flex items-center gap-1.5 transform -translate-x-1/2 transition-all duration-150 font-mono z-10"
              style={{
                left: `${(hoveredPoint.x / width) * 100}%`,
                top: `${(hoveredPoint.y / height) * 75}%`,
              }}
            >
              <span className="font-semibold">{hoveredPoint.day}</span>
              <span className="opacity-40">·</span>
              <span className="text-teal-400 dark:text-teal-600 font-bold tabular-nums">
                {hoveredPoint.count} fiche{hoveredPoint.count > 1 ? 's' : ''}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3.5 border-t border-stone-200/80 dark:border-stone-800 flex items-center justify-between text-[11px] text-stone-500">
        <span className="font-mono">
          Suivi consolidé sur {timeframe === '7j' ? '7 jours' : timeframe === '30j' ? '30 jours' : '3 mois'}
        </span>
        <span className="font-serif italic text-stone-400">
          Source : Buffer SQLite & Base PostgreSQL
        </span>
      </div>
    </div>
  );
};

