import React from 'react';

// ==========================================
// 1. SIMPLE RESPONSIVE BAR CHART
// ==========================================
interface BarChartProps {
  data: Array<{ label: string; value: number }>;
  colorClass?: string;
  height?: number;
}

export function BarChart({ data, colorClass = 'bg-emerald-500', height = 200 }: BarChartProps) {
  const maxValue = Math.max(...data.map(d => d.value), 1);

  return (
    <div className="w-full flex flex-col justify-end" style={{ height: `${height}px` }}>
      <div className="flex-1 flex items-end justify-between gap-2 px-1">
        {data.map((item, index) => {
          const pct = (item.value / maxValue) * 100;
          return (
            <div key={index} className="flex-1 flex flex-col items-center group relative">
              {/* Tooltip */}
              <div className="absolute bottom-full mb-2 hidden group-hover:block bg-zinc-900 text-white text-xs py-1 px-2.5 rounded-md shadow-md pointer-events-none whitespace-nowrap z-10 transition-opacity">
                {item.value.toLocaleString()}
              </div>
              
              {/* Animated Bar */}
              <div 
                className={`w-full rounded-t-lg transition-all duration-700 ease-out hover:brightness-110 shadow-sm ${colorClass}`}
                style={{ height: `${Math.max(4, pct)}%` }}
              />
            </div>
          );
        })}
      </div>
      
      {/* X Axis labels */}
      <div className="border-t border-zinc-200 dark:border-zinc-800 mt-2 pt-2 flex justify-between text-[10px] md:text-xs font-mono text-zinc-500">
        {data.map((item, index) => (
          <div key={index} className="flex-1 text-center truncate px-0.5">
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// 2. DUAL-LINE METRICS AREA CHART (SVG-based)
// ==========================================
interface LineChartProps {
  data: Array<{ label: string; value: number; secondary?: number }>;
  height?: number;
  strokeColor?: string;
  fillColor?: string;
}

export function LineChart({ data, height = 220, strokeColor = '#10b981', fillColor = 'url(#chartGradient)' }: LineChartProps) {
  if (data.length === 0) return <div className="h-40 flex items-center justify-center text-zinc-500">No timeline data</div>;

  const maxVal = Math.max(...data.map(d => Math.max(d.value, d.secondary || 0)), 1);
  const width = 500;
  const graphHeight = 160;
  const padding = 20;

  // Compute SVG points
  const points = data.map((item, index) => {
    const x = padding + (index * (width - padding * 2)) / (data.length - 1 || 1);
    const y = graphHeight - padding - (item.value / maxVal) * (graphHeight - padding * 2);
    return { x, y };
  });

  const secondaryPoints = data.map((item, index) => {
    if (item.secondary === undefined) return null;
    const x = padding + (index * (width - padding * 2)) / (data.length - 1 || 1);
    const y = graphHeight - padding - (item.secondary / maxVal) * (graphHeight - padding * 2);
    return { x, y };
  }).filter(p => p !== null) as Array<{ x: number; y: number }>;

  const linePath = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = points.length > 0
    ? `${linePath} L ${points[points.length - 1].x} ${graphHeight - padding} L ${points[0].x} ${graphHeight - padding} Z`
    : '';

  const secondaryLinePath = secondaryPoints.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  return (
    <div className="w-full flex flex-col">
      <div className="relative" style={{ height: `${height}px` }}>
        <svg viewBox={`0 0 ${width} ${graphHeight}`} className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.25"/>
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0.00"/>
            </linearGradient>
            <linearGradient id="secondaryGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.25"/>
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.00"/>
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
            const y = graphHeight - padding - r * (graphHeight - padding * 2);
            return (
              <g key={i}>
                <line 
                  x1={padding} 
                  y1={y} 
                  x2={width - padding} 
                  y2={y} 
                  stroke="currentColor" 
                  className="text-zinc-100 dark:text-zinc-800/60" 
                  strokeDasharray="4 4"
                />
                <text 
                  x={padding + 4} 
                  y={y - 4} 
                  className="fill-zinc-400 text-[9px] font-mono"
                >
                  {Math.round(r * maxVal).toLocaleString()}
                </text>
              </g>
            );
          })}

          {/* Primary Area Fill */}
          <path d={areaPath} fill={fillColor} />

          {/* Primary Line path */}
          <path 
            d={linePath} 
            fill="none" 
            stroke={strokeColor} 
            strokeWidth="3" 
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Secondary Line path (if exists) */}
          {secondaryPoints.length > 0 && (
            <path 
              d={secondaryLinePath} 
              fill="none" 
              stroke="#3b82f6" 
              strokeWidth="2.5" 
              strokeDasharray="3 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Data Nodes */}
          {points.map((p, idx) => (
            <g key={idx} className="group cursor-pointer">
              <circle 
                cx={p.x} 
                cy={p.y} 
                r="5" 
                fill={strokeColor} 
                stroke="#fff" 
                strokeWidth="2" 
                className="hover:scale-150 transition-transform"
              />
              <circle 
                cx={p.x} 
                cy={p.y} 
                r="12" 
                fill="transparent" 
                className="peer"
              />
              <g className="opacity-0 peer-hover:opacity-100 transition-opacity pointer-events-none">
                <rect 
                  x={p.x - 30} 
                  y={p.y - 28} 
                  width="60" 
                  height="20" 
                  rx="4" 
                  fill="#1e1b4b" 
                />
                <text 
                  x={p.x} 
                  y={p.y - 14} 
                  textAnchor="middle" 
                  className="fill-white text-[9px] font-bold"
                >
                  {data[idx].value.toLocaleString()}
                </text>
              </g>
            </g>
          ))}
        </svg>
      </div>

      {/* X-axis labels */}
      <div className="flex justify-between px-1 border-t border-zinc-100 dark:border-zinc-800/80 mt-1 pt-1 text-[10px] md:text-xs font-mono text-zinc-500">
        {data.map((item, index) => (
          <div key={index} className="text-center truncate flex-1">
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// 3. DONUT / PIE RECLAIMED MATERIALS CHART
// ==========================================
interface DonutChartProps {
  data: Array<{ label: string; value: number; color: string }>;
  title?: string;
  subtitle?: string;
}

export function DonutChart({ data, title = 'Total Recovery', subtitle = 'Materials Weight' }: DonutChartProps) {
  const totalVal = data.reduce((acc, d) => acc + d.value, 0);
  
  if (totalVal === 0) {
    return <div className="h-40 flex items-center justify-center text-zinc-500">No reclaimed materials</div>;
  }

  let accumulatedAngle = 0;
  const radius = 50;
  const circ = 2 * Math.PI * radius;

  return (
    <div className="flex flex-col md:flex-row items-center justify-center gap-6">
      {/* SVG Ring */}
      <div className="relative w-40 h-40 shrink-0">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
          <circle cx="60" cy="60" r={radius} fill="none" stroke="#f4f4f5" strokeWidth="12" className="dark:stroke-zinc-800/50" />
          
          {data.map((item, index) => {
            if (item.value === 0) return null;
            const percentage = item.value / totalVal;
            const strokeDasharray = `${percentage * circ} ${circ}`;
            const strokeDashoffset = -accumulatedAngle;
            accumulatedAngle += percentage * circ;

            return (
              <circle
                key={index}
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={item.color}
                strokeWidth="12"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap={percentage > 0.05 ? 'round' : 'butt'}
                className="transition-all duration-500 hover:stroke-[14px]"
              />
            );
          })}
        </svg>

        {/* Center overlay labels */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[10px] uppercase font-mono text-zinc-400 tracking-wider leading-none">
            {subtitle}
          </span>
          <span className="text-lg font-bold text-zinc-800 dark:text-zinc-100 leading-tight">
            {totalVal >= 1000 ? `${(totalVal / 1000).toFixed(1)}t` : `${Math.round(totalVal)} kg`}
          </span>
          <span className="text-[9px] font-medium text-zinc-500">
            {title}
          </span>
        </div>
      </div>

      {/* Legend list */}
      <div className="flex-1 flex flex-col gap-2.5 w-full">
        {data.map((item, index) => {
          const pct = totalVal > 0 ? ((item.value / totalVal) * 100).toFixed(1) : '0.0';
          return (
            <div key={index} className="flex items-center justify-between text-xs font-medium">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-zinc-600 dark:text-zinc-400 truncate max-w-[120px]">{item.label}</span>
              </div>
              <div className="text-right shrink-0">
                <span className="font-bold text-zinc-800 dark:text-zinc-200">{Math.round(item.value).toLocaleString()} kg</span>
                <span className="font-mono text-[10px] text-zinc-400 ml-2">({pct}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ==========================================
// 4. CIRCULAR ECONOMIC ASSESSMENT METER (GAUGE)
// ==========================================
interface ScoreGaugeProps {
  score: number;
  label?: string;
  color?: string;
}

export function ScoreGauge({ score, label = 'Circular Score', color = '#10b981' }: ScoreGaugeProps) {
  const radius = 40;
  const strokeWidth = 8;
  const circ = 2 * Math.PI * radius;
  const strokeDashoffset = circ - (Math.max(0, Math.min(100, score)) / 100) * circ;

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative w-28 h-28">
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
          <circle cx="50" cy="50" r={radius} fill="none" stroke="#f4f4f5" strokeWidth={strokeWidth} className="dark:stroke-zinc-800" />
          <circle 
            cx="50" 
            cy="50" 
            r={radius} 
            fill="none" 
            stroke={color} 
            strokeWidth={strokeWidth} 
            strokeDasharray={circ}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-black text-zinc-800 dark:text-zinc-100 font-mono">
            {score}
          </span>
          <span className="text-[8px] uppercase tracking-wider font-mono text-zinc-400 font-semibold leading-none">
            Points
          </span>
        </div>
      </div>
      <span className="mt-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400">
        {label}
      </span>
    </div>
  );
}
