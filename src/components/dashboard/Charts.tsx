import React, { useState } from 'react';
import { useApp, isQuestionnaire1, isQuestionnaire2, findMatchingMadagascarRegion } from '../../context/AppContext';
import { Enquete } from '../../types';
import { ChevronDown, ArrowRight, MapPin, RefreshCw, Loader2 } from 'lucide-react';

export const Sparkline: React.FC<{ data: number[]; color: string }> = ({ data, color }) => {
  const width = 110;
  const height = 30;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data
    .map((val, idx) => {
      const x = (idx / (data.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 8) - 4;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg width={width} height={height} className="overflow-visible">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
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
    // Strict fallback deduplication by respondent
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
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;

  // Real region aggregation based on actual unique respondent dossiers (person info from Q1)
  const regionStats = React.useMemo(() => {
    const regionColors: Record<string, string> = {
      'Analamanga': '#1F4E79',
      'Atsimo-Andrefana': '#0D9488',
      'Atsinanana': '#2563EB',
      'Vakinankaratra': '#D97706',
      'Boeny': '#0284C7',
      'Menabe': '#16A34A',
      'Diana': '#06B6D4',
      'Sava': '#E11D48',
      'Itasy': '#7C3AED',
      'Haute Matsiatra': '#DB2777',
      'Matsiatra Ambony': '#DB2777',
      'Amoron\'i Mania': '#9333EA',
      'Alaotra-Mangoro': '#4F46E5',
      'Analanjirofo': '#059669',
      'Bongolava': '#EA580C',
      'Sofia': '#3B82F6',
      'Betsiboka': '#8B5CF6',
      'Melaky': '#0891B2',
      'Androy': '#BE123C',
      'Anosy': '#4338CA',
      'Ihorombe': '#CA8A04',
      'Atsimo-Atsinanana': '#14B8A6',
      'Vatovavy': '#10B981',
      'Fitovinany': '#6366F1',
      'Non spécifié': '#94A3B8',
    };
    const defaultColors = [
      '#1F4E79',
      '#0D9488',
      '#2563EB',
      '#D97706',
      '#0284C7',
      '#16A34A',
      '#7C3AED',
      '#E11D48',
      '#4F46E5',
      '#059669',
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

  let cumulativeAngle = -90; // Start at top

  // Precompute segments dynamically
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
      setTimeout(() => setIsRefreshing(false), 600);
    }
  };

  return (
    <div className="bg-white dark:bg-[#242526] rounded-2xl p-5 border border-[#CED0D4]/70 dark:border-[#393A3B] shadow-[0_1px_2px_rgba(0,0,0,0.06)] flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-serif font-bold text-[#050505] dark:text-[#E4E6EB] text-base tracking-tight">Enquêtes par région</h3>
              <button
                onClick={handleManualRefresh}
                disabled={isRefreshing || isLoading}
                title="Actualiser les données depuis Supabase"
                className="p-1 rounded-md text-stone-400 hover:text-[#1877F2] hover:bg-[#E4E6EB]/60 dark:hover:bg-[#3A3B3C] transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing || isLoading ? 'animate-spin text-[#1877F2]' : ''}`} />
              </button>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-serif italic mt-0.5">
              Répartition territoriale des {total.toLocaleString('fr-FR')} fiche{total > 1 ? 's' : ''}
            </p>
          </div>
          <span className="text-[11px] font-mono text-[#050505] dark:text-[#E4E6EB] bg-[#E4E6EB]/60 dark:bg-[#3A3B3C] px-2.5 py-1 rounded-md border border-[#CED0D4]/60 dark:border-[#393A3B] font-semibold shadow-2xs">
            {regionStats.filter((r) => r.count > 0).length} région{regionStats.filter((r) => r.count > 0).length > 1 ? 's' : ''}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-5 mt-2">
          {/* Donut SVG */}
          <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 180 180" className="w-full h-full transform -rotate-90">
              <circle
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke="#F1F5F9"
                strokeWidth={strokeWidth}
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

            {/* Center text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none">
              <span className="text-2xl font-serif font-bold text-stone-900 tracking-tight font-mono">
                {hoveredIdx !== null && regionStats[hoveredIdx]
                  ? regionStats[hoveredIdx].count.toLocaleString('fr-FR')
                  : total.toLocaleString('fr-FR')}
              </span>
              <span className="text-[10px] font-semibold text-stone-500 uppercase tracking-wider font-mono truncate max-w-[120px] text-center px-1">
                {hoveredIdx !== null && regionStats[hoveredIdx] ? regionStats[hoveredIdx].name : 'Total Enquêtes'}
              </span>
              {hoveredIdx !== null && regionStats[hoveredIdx] && (
                <span className="text-[10px] font-mono font-bold text-[#1F4E79] mt-0.5">
                  {regionStats[hoveredIdx].percentage}%
                </span>
              )}
            </div>
          </div>

          {/* Right Legend with interactive selection and mini visual indicators */}
          <div className="flex-1 space-y-2 w-full max-h-52 overflow-y-auto pr-1">
            {isLoading && dossiers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-6 text-center text-stone-500 font-serif italic text-xs">
                <Loader2 className="w-5 h-5 text-[#1F4E79] animate-spin mb-1" />
                <span>Chargement des régions...</span>
              </div>
            ) : regionStats.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-6 text-center text-stone-500 font-serif italic text-xs">
                <MapPin className="w-5 h-5 text-stone-400 mb-1" />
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
                  title={`${item.name} : ${item.count} enquête${item.count > 1 ? 's' : ''} (${item.percentage}%) — Cliquer pour filtrer`}
                  className={`group flex flex-col gap-1 p-2 rounded-lg cursor-pointer border transition-all duration-150 ${
                    isHovered
                      ? 'bg-stone-50 border-stone-300 shadow-2xs scale-[1.01]'
                      : 'bg-white border-transparent hover:bg-stone-50/70 hover:border-stone-200'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0 shadow-2xs ring-1 ring-black/10"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-stone-800 font-serif font-medium truncate group-hover:text-[#1F4E79] transition-colors">
                        {item.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 font-mono shrink-0 ml-2">
                      <span className="font-bold text-stone-900">{item.count}</span>
                      <span className="text-stone-500 text-[11px] font-medium">({item.percentage}%)</span>
                    </div>
                  </div>

                  {/* Mini visual distribution bar */}
                  <div className="w-full bg-stone-100 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(item.percentage, item.count > 0 ? 4 : 0)}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              );
            }))}
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-stone-200 flex items-center justify-between">
        <span className="text-[11px] text-stone-500 font-serif italic">
          Cliquez sur une région pour filtrer
        </span>
        <button
          onClick={() => setActiveTab('rapports')}
          className="text-xs font-serif font-semibold text-[#1F4E79] hover:text-[#163A5C] flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <span>Voir le rapport complet</span>
          <ArrowRight className="w-3.5 h-3.5" />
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

      // In a multi-day range (for 30j and 90j), calculate unique respondents within the window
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

  const maxCount = Math.max(...data.map((d) => d.count), 0);
  const maxVal = Math.max(Math.ceil((maxCount * 1.3) / 5) * 5, 5);

  const points = data.map((d, i) => {
    const x = paddingX + (i / (data.length - 1)) * (width - paddingX * 2);
    const y = height - paddingY - (d.count / maxVal) * (height - paddingY * 2);
    return { ...d, x, y };
  });

  // Generate smooth SVG path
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
    Math.round(maxVal * 0.25),
    Math.round(maxVal * 0.5),
    Math.round(maxVal * 0.75),
    maxVal,
  ];

  return (
    <div className="bg-white dark:bg-[#242526] rounded-2xl p-5 border border-[#CED0D4]/70 dark:border-[#393A3B] shadow-[0_1px_2px_rgba(0,0,0,0.06)] flex flex-col justify-between h-full relative">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-serif font-bold text-[#050505] dark:text-[#E4E6EB] text-base tracking-tight">Évolution des enquêtes</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-serif italic mt-0.5">Progression réelle collectée par date</p>
        </div>
        <div className="relative">
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value as any)}
            className="text-xs font-mono bg-[#E4E6EB]/60 dark:bg-[#3A3B3C] border border-[#CED0D4]/70 dark:border-[#393A3B] hover:border-[#1877F2]/40 text-[#050505] dark:text-[#E4E6EB] py-1.5 pl-2.5 pr-7 rounded-lg appearance-none font-medium focus:outline-hidden cursor-pointer"
          >
            <option value="7j">7 derniers jours</option>
            <option value="30j">30 derniers jours</option>
            <option value="90j">3 derniers mois</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-stone-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      <div className="relative w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height + 25}`}
          className="w-full h-auto overflow-visible select-none"
        >
          <defs>
            <linearGradient id="saasBlueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1F4E79" stopOpacity="0.14" />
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
                  stroke="#F1F5F9"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text
                  x={paddingX - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="text-[10px] fill-slate-400 font-mono"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Area Fill */}
          <path d={areaD} fill="url(#saasBlueGradient)" />

          {/* Curve */}
          <path
            d={pathD}
            fill="none"
            stroke="#1F4E79"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Dots */}
          {points.map((p) => (
            <g key={p.day}>
              <circle
                cx={p.x}
                cy={p.y}
                r="4"
                fill="#1F4E79"
                stroke="#FFFFFF"
                strokeWidth="2"
                className="cursor-pointer transition-transform hover:scale-125"
                onMouseEnter={() => setHoveredPoint(p)}
                onMouseLeave={() => setHoveredPoint(null)}
              />
              {/* X Axis Label */}
              <text
                x={p.x}
                y={height + 15}
                textAnchor="middle"
                className="text-[10px] fill-slate-400 font-mono"
              >
                {p.day}
              </text>
            </g>
          ))}
        </svg>

        {/* Floating Tooltip Card */}
        {hoveredPoint && (
          <div
            className="absolute -top-1 bg-slate-900 text-white border border-slate-800 px-2.5 py-1 rounded-lg shadow-md pointer-events-none text-xs flex items-center gap-1.5 transform -translate-x-1/2 transition-all duration-150 font-mono z-10"
            style={{
              left: `${(hoveredPoint.x / width) * 100}%`,
              top: `${(hoveredPoint.y / height) * 75}%`,
            }}
          >
            <span className="font-semibold">{hoveredPoint.day}</span>
            <span className="text-slate-500">•</span>
            <span className="text-cyan-400 font-bold">{hoveredPoint.count} enquête{hoveredPoint.count > 1 ? 's' : ''}</span>
          </div>
        )}
      </div>

      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
        <span className="font-mono">Total période : {data.reduce((s, d) => s + d.count, 0)} fiches</span>
        <span className="text-slate-500 font-medium">Synchronisation continue</span>
      </div>
    </div>
  );
};
