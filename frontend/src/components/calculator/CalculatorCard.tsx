import React from 'react';
import { ArrowRight } from 'lucide-react';
import { getCalculatorIcon, CATEGORY_LABELS } from './calculatorIcons';

interface CalculatorCardProps {
  id: string;
  name: string;
  description: string;
  category: string;
  onSelect: (id: string) => void;
}

export default function CalculatorCard({ id, name, description, category, onSelect }: CalculatorCardProps) {
  const Icon = getCalculatorIcon(id);
  return (
    <button
      type="button"
      onClick={() => onSelect(id)}
      className="group relative flex h-full w-full cursor-pointer flex-col rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--input-bg)] p-5 text-left transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[var(--accent-border)] hover:bg-[var(--accent-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:p-4"
    >
      <div className="mb-4 flex items-start justify-between sm:mb-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-key)] bg-[var(--surface-2)] text-[var(--accent)] transition-colors group-hover:bg-[var(--accent)] group-hover:text-[var(--text-on-accent)] sm:h-9 sm:w-9">
          <Icon className="h-5 w-5" size={20} strokeWidth={1.75} aria-hidden="true" />
        </span>
        <ArrowRight
          className="h-5 w-5 text-[var(--text-muted)] opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--accent)] group-hover:opacity-100 sm:h-4 sm:w-4"
          aria-hidden="true"
        />
      </div>
      <h3 className="mb-1.5 text-base font-semibold leading-snug text-[var(--text)] group-hover:text-[var(--accent)] sm:text-sm">
        {name}
      </h3>
      <p className="mb-4 line-clamp-2 flex-1 text-sm leading-relaxed text-[var(--text-muted)] sm:text-xs" style={{ fontFamily: 'var(--font-body)' }}>
        {description}
      </p>
      <span className="w-fit rounded-[var(--radius-chip)] bg-[var(--surface-2)] px-2.5 py-1 font-[var(--font-lcd)] text-[10px] uppercase tracking-wider text-[var(--text-muted)] sm:px-2 sm:py-0.5">
        {CATEGORY_LABELS[category] ?? category}
      </span>
      {/* Always-visible guidance for mobile (hover affordance is desktop-only) */}
      <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] sm:hidden">
        View calculator <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    </button>
  );
}
