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

  const visData = (type === 'pie' || type === 'donut')
    ? data.filter((item) => item.value > 0)
    : data.filter((item) => item.value >= 0);
  const total = visData.reduce((acc, curr) => acc + curr.value, 0) || 1;

  const getPaletteColor = (idx: number, customColor?: string) => {
    if (customColor) return customColor;
    // Accent first, then restrained neutrals/status tones
    const defaultPalette = ['#2563EB', '#94A3B8', '#16A34A', '#D97706', '#60A5FA', '#1E40AF', '#CBD5E1'];
    return defaultPalette[idx % defaultPalette.length];
  };

  const formatCurrency = (val: number) => {
    return `${currencySymbol}${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  if (type === 'pie' || type === 'donut') {
    let accumulatedAngle = 0;
    const isDonut = type === 'donut';

    const segments = visData.map((item, idx) => {
      const percentage = (item.value / total) * 100;
      const angle = (item.value / total) * 360;
      const startAngle = accumulatedAngle;
      accumulatedAngle += angle;

      const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
        const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
        return { x: centerX + radius * Math.cos(angleInRadians), y: centerY + radius * Math.sin(angleInRadians) };
      };

      const x = 100; const y = 100; const r = 80;
      const start = polarToCartesian(x, y, r, startAngle);
      const end = polarToCartesian(x, y, r, startAngle + angle);
      const largeArcFlag = angle <= 180 ? '0' : '1';
      const d = [`M ${x} ${y}`, `L ${start.x} ${start.y}`, `A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`, 'Z'].join(' ');

      return { path: d, item, percentage, color: getPaletteColor(idx, item.color) };
    });

    return (
      <div className="flex flex-col items-center justify-around gap-4 py-4 md:flex-row">
        <div className="relative h-48 w-48">
          <svg viewBox="0 0 200 200" className="h-full w-full rotate-[-45deg]">
            {segments.map((seg, idx) => (
              <path key={idx} d={seg.path} fill={seg.color}
                className="cursor-pointer transition duration-200 hover:opacity-90 origin-center"
                onMouseEnter={() => setHoveredIdx(idx)} onMouseLeave={() => setHoveredIdx(null)} />
            ))}
            {isDonut && <circle cx="100" cy="100" r="48" fill="var(--surface)" />}
          </svg>
          {isDonut && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none select-none">
              <span className="font-[var(--font-lcd)] text-[9px] text-[var(--text-muted)] uppercase">
                {hoveredIdx !== null ? visData[hoveredIdx].name : 'TOTAL'}
              </span>
              <span className="font-[var(--font-dseg)] text-sm text-[var(--text)] tabular-nums">
                {hoveredIdx !== null ? formatCurrency(visData[hoveredIdx].value) : formatCurrency(total)}
              </span>
              <span className="font-[var(--font-lcd)] text-[8px] text-[var(--text-muted)]">
                {hoveredIdx !== null ? `${((visData[hoveredIdx].value / total) * 100).toFixed(1)}%` : '100%'}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-col space-y-1.5 max-w-xs w-full">
          {segments.map((seg, idx) => (
            <div key={idx}
              onMouseEnter={() => setHoveredIdx(idx)} onMouseLeave={() => setHoveredIdx(null)}
              className={`flex items-center justify-between px-2 py-1 cursor-pointer ${hoveredIdx === idx ? 'bg-[var(--text)]/10' : ''}`}>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0" style={{ backgroundColor: seg.color }} />
                <span className="font-[var(--font-lcd)] text-[10px] text-[var(--text)] truncate max-w-[120px]">{seg.item.name}</span>
              </div>
              <div className="text-right">
                <div className="font-[var(--font-dseg)] text-[10px] text-[var(--text)]">{formatCurrency(seg.item.value)}</div>
                <div className="font-[var(--font-lcd)] text-[8px] text-[var(--text-muted)]">{seg.percentage.toFixed(1)}%</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const maxVal = Math.max(...visData.map((item) => item.value)) || 1;

  if (type === 'stacked-bar' || type === 'area' || type === 'line' || type === 'bar') {
    return (
      <div className="w-full">
        <div className="flex h-40 items-end justify-between gap-1 border-b border-[var(--border)] pb-2">
          {visData.map((item, idx) => {
            const heightPercent = Math.max(5, (item.value / maxVal) * 100);
            const color = getPaletteColor(idx, item.color);
            return (
              <div key={idx}
                onMouseEnter={() => setHoveredIdx(idx)} onMouseLeave={() => setHoveredIdx(null)}
                className="group relative flex flex-1 flex-col items-center">
                {hoveredIdx === idx && (
                  <div className="absolute top-[-3rem] z-20 whitespace-nowrap bg-[var(--text)] px-2 py-1 text-center pointer-events-none">
                    <div className="font-[var(--font-lcd)] text-[8px] text-[var(--surface)]">{item.name}</div>
                    <div className="font-[var(--font-dseg)] text-[10px] text-[var(--surface)] font-bold">{formatCurrency(item.value)}</div>
                  </div>
                )}
                <div className="w-full transition-all duration-300"
                  style={{ height: `${heightPercent}%`, backgroundColor: color, opacity: hoveredIdx === null || hoveredIdx === idx ? 1 : 0.5 }} />
              </div>
            );
          })}
        </div>

        <div className="flex justify-between mt-2 px-1">
          {visData.length > 0 && (
            <>
              <span className="font-[var(--font-lcd)] text-[8px] text-[var(--text-muted)]">{visData[0].name}</span>
              {visData.length > 2 && <span className="font-[var(--font-lcd)] text-[8px] text-[var(--text-muted)]">{visData[Math.floor(visData.length / 2)].name}</span>}
              <span className="font-[var(--font-lcd)] text-[8px] text-[var(--text-muted)]">{visData[visData.length - 1].name}</span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
          {visData.slice(0, 4).map((item, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: getPaletteColor(idx, item.color) }} />
              <span className="font-[var(--font-lcd)] text-[8px] text-[var(--text-muted)]">{item.name}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}
