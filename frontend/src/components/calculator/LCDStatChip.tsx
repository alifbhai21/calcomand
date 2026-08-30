import React from 'react';

interface LCDStatChipProps {
  label: string;
  value: string;
  className?: string;
}

export default function LCDStatChip({ label, value, className = '' }: LCDStatChipProps) {
  return (
    <div className={`lcd-viewport lcd-grid-overlay p-3 ${className}`}>
      <div className="relative z-[3]">
        <div className="font-[var(--font-lcd)] text-[11px] text-[var(--text-muted)] uppercase tracking-wider sm:text-[10px]">
          {label}
        </div>
        <div className="font-[var(--font-dseg)] text-xl text-[var(--text)] mt-1 sm:text-lg">
          {value}
        </div>
      </div>
    </div>
  );
}
