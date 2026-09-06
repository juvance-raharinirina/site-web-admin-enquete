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
  const { setActiveTab, stats } = useApp();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const total = stats.totalEnquetes || 2458;
  const radius = 68;
  const strokeWidth = 24;
  const circumference = 2 * Math.PI * radius;

  let cumulativeAngle = -90; // Start at top

  // Precompute segments
  const segments = regionStatsData.map((item, idx) => {
    const fraction = item.count / 2458; // original baseline ratio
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
    <div className="bg-white rounded-xl p-6 border border-stone-200 shadow-xs flex flex-col justify-between h-full">
      <div>
        <h3 className="font-serif font-bold text-stone-900 text-lg mb-6 tracking-tight">Enquêtes par région</h3>

        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* Donut SVG */}
          <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 180 180" className="w-full h-full transform -rotate-90">
              <circle
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke="#F4F4F1"
                strokeWidth={strokeWidth}
              />
              {segments.map(seg => (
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
                  className="transition-all duration-300 cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(seg.idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
              ))}
            </svg>

            {/* Center text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-serif font-bold text-stone-900 tracking-tight">
                {hoveredIdx !== null ? regionStatsData[hoveredIdx].count.toLocaleString('fr-FR') : total.toLocaleString('fr-FR')}
              </span>
              <span className="text-[11px] font-mono text-stone-400 uppercase tracking-wider">
                {hoveredIdx !== null ? regionStatsData[hoveredIdx].name : 'Total'}
              </span>
            </div>
          </div>

          {/* Right Legend */}
          <div className="flex-1 space-y-2.5 w-full">
            {regionStatsData.map((item, idx) => (
              <div
                key={item.name}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className={`flex items-center justify-between text-xs sm:text-sm py-1 px-1.5 rounded-md cursor-pointer transition-colors ${
                  hoveredIdx === idx ? 'bg-stone-50 font-semibold' : ''
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-stone-700">{item.name}</span>
                </div>
                <div className="flex items-center gap-1.5 font-mono">
                  <span className="font-bold text-stone-900">{item.count}</span>
                  <span className="text-stone-400 text-xs">({item.percentage}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-stone-200">
        <button
          onClick={() => setActiveTab('rapports')}
          className="text-xs font-medium text-stone-900 hover:text-stone-700 flex items-center gap-1.5 transition-colors underline underline-offset-4 decoration-stone-300 cursor-pointer"
        >
          <span>Voir le rapport complet</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export const EvolutionLineChart: React.FC = () => {
  const [timeframe, setTimeframe] = useState<'7j' | '30j' | '90j'>('7j');
  const [hoveredPoint, setHoveredPoint] = useState<{ day: string; count: number; x: number; y: number } | null>(
    { day: '10/05', count: 320, x: 235, y: 55 }
  );

  const data = evolutionDaysData;
  const width = 480;
  const height = 180;
  const paddingX = 35;
  const paddingY = 25;

  const maxVal = 400;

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

  return (
    <div className="bg-white rounded-xl p-6 border border-stone-200 shadow-xs flex flex-col justify-between h-full relative">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-serif font-bold text-stone-900 text-lg tracking-tight">Évolution des enquêtes</h3>
        <div className="relative">
          <select
            value={timeframe}
            onChange={e => setTimeframe(e.target.value as any)}
            className="text-xs bg-stone-50 border border-stone-300 hover:border-stone-400 text-stone-800 py-1.5 pl-3 pr-7 rounded-md appearance-none font-medium focus:outline-hidden cursor-pointer"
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
            <linearGradient id="editorialInkGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1C1917" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#1C1917" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[0, 100, 200, 300, 400].map(val => {
            const y = height - paddingY - (val / maxVal) * (height - paddingY * 2);
            return (
              <g key={val}>
                <line
                  x1={paddingX}
                  y1={y}
                  x2={width - paddingX}
                  y2={y}
                  stroke="#E7E5E4"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
                <text
                  x={paddingX - 10}
                  y={y + 3.5}
                  textAnchor="end"
                  className="text-[10px] fill-stone-400 font-mono"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Area Fill */}
          <path d={areaD} fill="url(#editorialInkGradient)" />

          {/* Curve */}
          <path
            d={pathD}
            fill="none"
            stroke="#1C1917"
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
                fill="#1C1917"
                stroke="#FFFFFF"
                strokeWidth="2"
                className="cursor-pointer transition-transform hover:scale-150"
                onMouseEnter={() => setHoveredPoint(p)}
              />
              {/* X Axis Label */}
              <text
                x={p.x}
                y={height + 15}
                textAnchor="middle"
                className="text-[10px] fill-stone-400 font-mono"
              >
                {p.day}
              </text>
            </g>
          ))}
        </svg>

        {/* Floating Tooltip Card */}
        {hoveredPoint && (
          <div
            className="absolute -top-1 bg-stone-900 text-stone-100 border border-stone-800 px-3 py-1.5 rounded-md shadow-lg pointer-events-none text-xs flex items-center gap-1.5 transform -translate-x-1/2 transition-all duration-150 font-mono"
            style={{
              left: `${(hoveredPoint.x / width) * 100}%`,
              top: `${(hoveredPoint.y / height) * 75}%`,
            }}
          >
            <span className="font-semibold">{hoveredPoint.day}</span>
            <span className="text-stone-500">•</span>
            <span className="text-amber-300 font-bold">{hoveredPoint.count} enquêtes</span>
          </div>
        )}
      </div>

      <div className="mt-2 text-right">
        <span className="text-[11px] text-stone-400 font-serif italic">Mise à jour en direct</span>
      </div>
    </div>
  );
};
