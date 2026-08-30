import React from 'react';

interface ToggleKeyProps {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  className?: string;
}

export default function ToggleKey({ label, value, onChange, className = '' }: ToggleKeyProps) {
  return (
    <div className={`flex items-center justify-between py-3 border-b border-[var(--border)] ${className}`}>
      <span className="font-[var(--font-lcd)] text-xs text-[var(--text)] uppercase tracking-wider">
        {label}
      </span>
      <div className="flex gap-1">
        <button
          onClick={() => onChange(true)}
          className={`px-4 py-1.5 font-[var(--font-lcd)] text-xs transition-all ${
            value
              ? 'bg-[var(--text)] text-[var(--surface)]'
              : 'bg-[var(--input-bg)] text-[var(--text-muted)] border border-[var(--border)]'
          }`}
        >
          ON
        </button>
        <button
          onClick={() => onChange(false)}
          className={`px-4 py-1.5 font-[var(--font-lcd)] text-xs transition-all ${
            !value
              ? 'bg-[var(--text)] text-[var(--surface)]'
              : 'bg-[var(--input-bg)] text-[var(--text-muted)] border border-[var(--border)]'
          }`}
        >
          OFF
        </button>
      </div>
    </div>
  );
}
