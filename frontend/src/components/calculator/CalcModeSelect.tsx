import React from 'react';

interface ModeOption {
  value: string | number;
  label: string;
}

interface CalcModeSelectProps {
  /** Prompt shown above the pills, e.g. "What do you want to calculate?" */
  prompt: string;
  options: ModeOption[];
  value: string | number;
  onChange: (value: string) => void;
  name: string;
}

/**
 * Prominent calculation-direction selector for calculators that can
 * compute more than one quantity (e.g. add vs remove tax).
 * Segmented-pill interaction; keyboard accessible via native buttons.
 */
export default function CalcModeSelect({ prompt, options, value, onChange, name }: CalcModeSelectProps) {
  return (
    <fieldset className="rounded-[var(--radius-card)] border border-[var(--accent-border)] bg-[var(--accent-subtle)] p-3">
      <legend className="mb-1 px-1 text-xs font-semibold text-[var(--text-muted)]">{prompt}</legend>
      <div className="flex flex-wrap gap-1.5" role="group">
        {options.map((opt) => {
          const active = String(opt.value) === String(value);
          return (
            <button
              key={String(opt.value)}
              type="button"
              name={name}
              aria-pressed={active}
              onClick={() => onChange(String(opt.value))}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[var(--accent)] text-[var(--text-on-accent)] shadow-none'
                  : 'border border-[var(--accent-border)] bg-white text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
