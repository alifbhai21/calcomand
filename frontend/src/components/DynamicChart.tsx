import { useState } from 'react';
import { ChartDataItem } from '../types';

interface DynamicChartProps {
  type?: 'pie' | 'bar' | 'line' | 'donut' | 'area' | 'double-line' | 'horizontal-bar' | 'stacked-bar';
  data: ChartDataItem[];
  currencySymbol: string;
}

export default function DynamicChart({ type = 'donut', data, currencySymbol }: DynamicChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length === 0) return null;

  // Filter out zero or negative values for circular visualization to avoid mathematical errors, but allow zeros for other charts.
  const visData = (type === 'pie' || type === 'donut')
    ? data.filter((item) => item.value > 0)
    : data.filter((item) => item.value >= 0);
  const total = visData.reduce((acc, curr) => acc + curr.value, 0) || 1;

  // Set default beautiful colors if none provided
  const getPaletteColor = (idx: number, customColor?: string) => {
    if (customColor) return customColor;
    const defaultPalette = ['#3b82f6', '#10b981', '#fb923c', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];
    return defaultPalette[idx % defaultPalette.length];
  };

  const formatCurrency = (val: number) => {
    return `${currencySymbol}${val.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  if (type === 'pie' || type === 'donut') {
    // Math to compute path arcs for circular segments
    let accumulatedAngle = 0;
    const isDonut = type === 'donut';

    const segments = visData.map((item, idx) => {
      const percentage = (item.value / total) * 100;
      const angle = (item.value / total) * 360;
      const startAngle = accumulatedAngle;
      accumulatedAngle += angle;

      // Polar to cartesian coords helper
      const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
        const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
        return {
          x: centerX + radius * Math.cos(angleInRadians),
          y: centerY + radius * Math.sin(angleInRadians),
        };
      };

      const x = 100;
      const y = 100;
      const r = 80;

      const start = polarToCartesian(x, y, r, startAngle);
      const end = polarToCartesian(x, y, r, startAngle + angle);
      const largeArcFlag = angle <= 180 ? '0' : '1';

      // Arc path
      const d = [
        `M ${x} ${y}`,
        `L ${start.x} ${start.y}`,
        `A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`,
        'Z',
      ].join(' ');

      return {
        path: d,
        item,
        percentage,
        color: getPaletteColor(idx, item.color),
      };
    });

    return (
      <div className="flex flex-col items-center justify-around gap-6 py-4 md:flex-row">
        {/* SVG Circle visualizer */}
        <div className="relative h-56 w-56">
          <svg viewBox="0 0 200 200" className="h-full w-full rotate-[-45deg] scale-100 transition duration-300">
            {segments.map((seg, idx) => (
              <path
                key={idx}
                d={seg.path}
                fill={seg.color}
                className="cursor-pointer transition duration-200 hover:opacity-90 hover:scale-[1.02] origin-center"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            ))}
            {/* If Donut, overlay central background hole */}
            {isDonut && (
              <circle
                cx="100"
                cy="100"
                r="48"
                fill="var(--bg-surface)"
                className="transition-colors duration-200"
              />
            )}
          </svg>

          {/* Centered details text for donut mode */}
          {isDonut && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none p-3 select-none">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                {hoveredIdx !== null ? visData[hoveredIdx].name : 'Total Portfolio'}
              </span>
              <span className="text-base font-extrabold text-[var(--text-main)] tabular-nums">
                {hoveredIdx !== null
                  ? formatCurrency(visData[hoveredIdx].value)
                  : formatCurrency(total)}
              </span>
              <span className="text-[9px] font-medium text-[var(--text-muted)] mt-0.5">
                {hoveredIdx !== null ? `${((visData[hoveredIdx].value / total) * 100).toFixed(1)}%` : '100%'}
              </span>
            </div>
          )}
        </div>

        {/* Chart Legends list */}
        <div className="flex flex-col space-y-2.5 max-w-xs w-full">
          {segments.map((seg, idx) => (
            <div
              key={idx}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className={`flex items-center justify-between rounded-md p-2 transition cursor-pointer ${
                hoveredIdx === idx ? 'bg-[var(--bg-surface-hover)] shadow-sm' : ''
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <span className="h-3 w-3 shrink-0 rounded-sm" style={{ backgroundColor: seg.color }} />
                <span className="text-xs font-semibold text-[var(--text-secondary)] truncate max-w-[150px]">
                  {seg.item.name}
                </span>
              </div>
              <div className="text-right">
                <div className="font-mono text-xs font-bold text-[var(--text-main)]">
                  {formatCurrency(seg.item.value)}
                </div>
                <div className="text-[10px] text-[var(--text-muted)]">
                  {seg.percentage.toFixed(1)}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Bar and stacked representation (Used for multi-year projections, brackets, cost trends, etc.)
  const maxVal = Math.max(...visData.map((item) => item.value)) || 1;

  if (type === 'stacked-bar' || type === 'area' || type === 'line' || type === 'bar') {
    return (
      <div className="w-full">
        {/* Bars Container */}
        <div className="flex h-48 items-end justify-between gap-1 border-b border-[var(--border-color)] pb-3">
          {visData.map((item, idx) => {
            const heightPercent = Math.max(5, (item.value / maxVal) * 100);
            const color = getPaletteColor(idx, item.color);
            return (
              <div
                key={idx}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="group relative flex flex-1 flex-col items-center"
              >
                {/* Tooltip Popup on hovered bar */}
                {hoveredIdx === idx && (
                  <div className="absolute top-[-3.5rem] z-20 whitespace-nowrap rounded bg-slate-900 px-2.5 py-1.5 text-center text-xs text-white shadow-md pointer-events-none">
                    <div className="font-medium text-[10px] text-slate-300">{item.name}</div>
                    <div className="font-mono font-bold leading-tight">{formatCurrency(item.value)}</div>
                  </div>
                )}

                {/* Actual vertical bar strip */}
                <div
                  className="w-full rounded-t-sm transition-all duration-300 group-hover:brightness-110"
                  style={{
                    height: `${heightPercent}%`,
                    backgroundColor: color,
                    opacity: hoveredIdx === null || hoveredIdx === idx ? 1 : 0.6,
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* X Axis Labels */}
        <div className="flex justify-between mt-3 px-1">
          {visData.length > 0 && (
            <>
              <span className="text-[10px] font-semibold text-[var(--text-muted)]">
                {visData[0].name}
              </span>
              {visData.length > 2 && (
                <span className="text-[10px] font-semibold text-[var(--text-muted)]">
                  {visData[Math.floor(visData.length / 2)].name}
                </span>
              )}
              <span className="text-[10px] font-semibold text-[var(--text-muted)]">
                {visData[visData.length - 1].name}
              </span>
            </>
          )}
        </div>

        {/* Legend pills */}
        <div className="flex flex-wrap items-center justify-center gap-4 mt-6">
          {visData.slice(0, 4).map((item, idx) => (
            <div key={idx} className="flex items-center space-x-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: getPaletteColor(idx, item.color) }} />
              <span className="text-[10px] font-medium text-[var(--text-secondary)]">{item.name}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}
