import { ArrowRight } from 'lucide-react';
import { CALCULATORS } from '../../data/calculators';
import { getCalculatorIcon } from './calculatorIcons';

interface RelatedCalculatorsProps {
  ids: string[];
  onSelectCalculator?: (id: string) => void;
}

/**
 * Contextual internal navigation — genuinely related tools only
 * (ids come from each calculator's SEO metadata).
 */
export default function RelatedCalculators({ ids, onSelectCalculator }: RelatedCalculatorsProps) {
  const related = ids.filter((id) => CALCULATORS[id]).slice(0, 4);
  if (related.length === 0) return null;

  return (
    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4" aria-label="Related calculators">
      {related.map((id) => {
        const spec = CALCULATORS[id];
        const Icon = getCalculatorIcon(id);
        return (
          <li key={id}>
            <button
              type="button"
              onClick={() => {
                onSelectCalculator?.(id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group flex h-full w-full cursor-pointer items-center gap-3 rounded-[var(--radius-card)] border border-[var(--border)] bg-white px-3.5 py-3 text-left transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-subtle)]"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-key)] bg-[var(--surface-2)] text-[var(--accent)] transition-colors group-hover:bg-[var(--accent)] group-hover:text-white">
                <Icon className="h-4 w-4" size={16} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-[var(--text)]">{spec.name}</span>
                <span className="block truncate text-xs text-[var(--text-faint)]" style={{ fontFamily: 'var(--font-body)' }}>
                  {spec.category}
                </span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-faint)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" aria-hidden="true" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
