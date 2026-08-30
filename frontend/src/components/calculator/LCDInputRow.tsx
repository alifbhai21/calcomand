import React from 'react';

interface LCDInputRowProps {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  prefix?: string;
  suffix?: string;
  readOnly?: boolean;
  type?: 'text' | 'number';
  slider?: {
    min: number;
    max: number;
    step: number;
    value: number;
    onChange: (value: number) => void;
  };
}

export default function LCDInputRow({
  label,
  value,
  onChange,
  prefix,
  suffix,
  readOnly = false,
  type = 'text',
  slider,
}: LCDInputRowProps) {
  return (
    <div className="py-2 border-b border-[var(--border)] last:border-b-0">
      <div className="flex items-baseline justify-between">
        <span className="font-[var(--font-lcd)] text-[var(--lcd-label)] text-[var(--text-muted)] uppercase">
          {label}
        </span>
        <div className="flex items-baseline gap-1">
          {prefix && (
            <span className="font-[var(--font-dseg)] text-sm text-[var(--text-muted)]">{prefix}</span>
          )}
          <input
            type={type}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            readOnly={readOnly}
            className="bg-transparent text-right font-[var(--font-dseg)] text-lg text-[var(--text)] outline-none w-32 max-w-full"
            aria-label={label}
          />
          {suffix && (
            <span className="font-[var(--font-dseg)] text-sm text-[var(--text-muted)]">{suffix}</span>
          )}
        </div>
      </div>
      {slider && (
        <div className="mt-2">
          <input
            type="range"
            min={slider.min}
            max={slider.max}
            step={slider.step}
            value={slider.value}
            onChange={(e) => slider.onChange(Number(e.target.value))}
            className="w-full h-[3px] bg-[var(--border)] rounded-none appearance-none cursor-pointer
              [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3
              [&::-webkit-slider-thumb]:bg-[var(--text)] [&::-webkit-slider-thumb]:rounded-none"
            aria-label={label}
          />
        </div>
      )}
    </div>
  );
}
