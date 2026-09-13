import React, { useState } from 'react';
import { regionStatsData, evolutionDaysData } from '../../data/initialData';
import { useApp } from '../../context/AppContext';
import { ChevronDown, ArrowRight } from 'lucide-react';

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
  const { setActiveTab, stats, enquetes } = useApp();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const total = stats.totalEnquetes;
  const radius = 68;
  const strokeWidth = 24;
  const circumference = 2 * Math.PI * radius;

  // Real region aggregation based on actual enquetes data structure
  const regionStats = React.useMemo(() => {
    const regionColors: Record<string, string> = {
      'Analamanga': '#1F4E79',
      'Atsimo-Andrefana': '#14B8A6',
      'Atsinanana': '#163A5C',
      'Vakinankaratra': '#F59E0B',
      'Boeny': '#0D9488',
      'Menabe': '#16A34A',
      'Diana': '#0284C7',
      'Sava': '#DC2626',
      'Itasy': '#8B5CF6',
      'Haute Matsiatra': '#EC4899',
      'Non spécifié': '#94A3B8',
    };
    const defaultColors = ['#1F4E79', '#14B8A6', '#163A5C', '#F59E0B', '#0D9488', '#16A34A', '#0284C7', '#DC2626', '#8B5CF6', '#EC4899'];

    if (enquetes.length === 0) {
      return regionStatsData.map((item) => ({
        ...item,
        count: 0,
        percentage: 0,
      }));
    }

    const counts: Record<string, number> = {};
    enquetes.forEach((e) => {
      const reg = (e.region || '').trim() || 'Non spécifié';
      counts[reg] = (counts[reg] || 0) + 1;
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
  }, [enquetes, total]);

  let cumulativeAngle = -90; // Start at top

  // Precompute segments dynamically
  const segments = regionStats.map((item, idx) => {
    const fraction = total > 0 ? item.count / total : 0;
    const strokeDasharray = `${circumference * fraction} ${circumference * (1 - fraction)}`;
    const rotation = cumulativeAngle;
    cumulativeAngle += fraction * 360;

    return {
      ...item,
      strokeDasharray,
      rotation,
      idx,
    };
  });

  return (
    <div className="bg-white rounded-xl p-5 border border-stone-200 shadow-2xs flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-serif font-bold text-stone-900 text-base tracking-tight">Enquêtes par région</h3>
          <span className="text-[11px] font-mono text-stone-700 bg-stone-100 px-2 py-0.5 rounded-md border border-stone-200 font-semibold">
            {regionStats.length} zone{regionStats.length > 1 ? 's' : ''}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* Donut SVG */}
          <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 180 180" className="w-full h-full transform -rotate-90">
              <circle
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke="#F1F5F9"
                strokeWidth={strokeWidth}
              />
              {total > 0 && segments.map((seg) => (
                <circle
                  key={seg.name}
                  cx="90"
                  cy="90"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={hoveredIdx === seg.idx ? strokeWidth + 3 : strokeWidth}
                  strokeDasharray={seg.strokeDasharray}
                  strokeDashoffset={0}
                  transform={`rotate(${seg.rotation} 90 90)`}
                  className="transition-all duration-200 cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(seg.idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
              ))}
            </svg>

            {/* Center text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-serif font-bold text-stone-900 tracking-tight font-mono">
                {hoveredIdx !== null ? regionStats[hoveredIdx]?.count.toLocaleString('fr-FR') : total.toLocaleString('fr-FR')}
              </span>
              <span className="text-[10px] font-medium text-stone-500 uppercase tracking-wider font-mono truncate max-w-[110px] text-center px-1">
                {hoveredIdx !== null ? regionStats[hoveredIdx]?.name : 'Total'}
              </span>
            </div>
          </div>

          {/* Right Legend */}
          <div className="flex-1 space-y-1.5 w-full max-h-48 overflow-y-auto pr-1">
            {regionStats.map((item, idx) => (
              <div
                key={item.name}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className={`flex items-center justify-between text-xs py-1 px-2 rounded-lg cursor-pointer transition-colors ${
                  hoveredIdx === idx ? 'bg-stone-50 font-semibold' : 'hover:bg-stone-50/60'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-stone-700 font-serif truncate">{item.name}</span>
                </div>
                <div className="flex items-center gap-1.5 font-mono shrink-0 ml-2">
                  <span className="font-semibold text-stone-900">{item.count}</span>
                  <span className="text-stone-500 text-[11px]">({item.percentage}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 pt-3.5 border-t border-stone-200 flex justify-end">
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
  const { enquetes } = useApp();
  const [timeframe, setTimeframe] = useState<'7j' | '30j' | '90j'>('7j');
  const [hoveredPoint, setHoveredPoint] = useState<{ day: string; count: number; x: number; y: number } | null>(null);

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

      // In a multi-day range (for 30j and 90j), calculate surveys within the window
      let count = 0;
      if (timeframe === '7j') {
        count = enquetes.filter(
          (e) => e.date_enquete?.startsWith(isoStr) || e.created_at?.startsWith(isoStr)
        ).length;
      } else {
        const windowSizeDays = Math.max(1, Math.round(daysBack / numPoints));
        const windowStart = new Date(targetDate.getTime() - (windowSizeDays - 1) * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
        count = enquetes.filter((e) => {
          const d = e.date_enquete || e.created_at?.slice(0, 10) || '';
          return d >= windowStart && d <= isoStr;
        }).length;
      }

      pointsList.push({
        day: label,
        count,
        dateIso: isoStr,
      });
    }

    return pointsList;
  }, [enquetes, timeframe]);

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
    <div className="bg-white rounded-xl p-5 border border-stone-200 shadow-2xs flex flex-col justify-between h-full relative">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-serif font-bold text-stone-900 text-base tracking-tight">Évolution des enquêtes</h3>
          <p className="text-xs text-stone-500 font-serif italic mt-0.5">Progression réelle collectée par date</p>
        </div>
        <div className="relative">
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value as any)}
            className="text-xs font-mono bg-stone-50 border border-stone-200 hover:border-stone-300 text-stone-700 py-1.5 pl-2.5 pr-7 rounded-lg appearance-none font-medium focus:outline-hidden cursor-pointer"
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
