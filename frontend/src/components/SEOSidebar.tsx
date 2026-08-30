import { CalculatorSpec } from '../types';
import { SEO_DATA } from '../data/seoData';
import { Check, TriangleAlert } from 'lucide-react';

interface SEOSidebarProps {
  spec: CalculatorSpec;
  onSelectCalculator?: (id: string) => void;
  calculatorTitleMap?: Record<string, string>;
}

export default function SEOSidebar({ spec, onSelectCalculator, calculatorTitleMap }: SEOSidebarProps) {
  const seoInfo = SEO_DATA[spec.id];
  const defaultMeta = {
    title: spec.name,
    keyword: spec.keywords || spec.name.toLowerCase(),
    description: spec.aboutText || `Use the ${spec.name} to quickly configure and calculate accurate outcomes.`,
    formula: 'Result calculated instantly based on input parameters',
    formulaLabel: 'Mathematical Calculation Logic',
    tips: ['Double check all input figures for accuracy.', 'Export calculated timelines as CSV.', 'Consult a certified financial adviser for specialized matters.'],
    mistakes: ['Assuming generalized estimates match direct quotes.', 'Disregarding additional administrative fees or taxes.'],
    related: ['mortgage-calculator', 'loan-emi-calculator', 'compound-interest-calculator', 'income-tax-calculator']
  };
  const seo = seoInfo || defaultMeta;
  const getCalcTitle = (id: string) => calculatorTitleMap?.[id] || id.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

  return (
    <aside className="space-y-3" aria-label="Financial Learning Sidebar">
      {/* What is this Calculator */}
      <div className="lcd-viewport lcd-grid-overlay p-4">
        <div className="relative z-[3]">
          <h2 className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase tracking-wider mb-2">About this tool</h2>
          <p className="text-[11px] text-[var(--text-muted)] leading-relaxed" style={{ fontFamily: 'var(--font-body)' }}>{seo.description}</p>
          <div className="mt-2 flex flex-wrap gap-1">
            <span className="font-[var(--font-lcd)] text-[8px] text-[var(--text-muted)] bg-[var(--surface-2)] px-1.5 py-0.5">
              {seo.keyword.split(',')[0]}
            </span>
          </div>
        </div>
      </div>

      {/* Formula */}
      <div className="lcd-viewport lcd-grid-overlay p-4" itemScope itemType="https://schema.org/HowTo">
        <div className="relative z-[3]">
          <h2 className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase tracking-wider mb-2" itemprop="name">{seo.formulaLabel}</h2>
          <div className="lcd-viewport-deep p-3 font-[var(--font-mono)] text-[11px] text-[var(--text)] whitespace-pre-wrap break-all" itemprop="steps">
            {seo.formula}
          </div>
          <p className="mt-1.5 text-[9px] text-[var(--text-muted)] italic" style={{ fontFamily: 'var(--font-body)' }}>
            * Processed instantly client-side.
          </p>
        </div>
      </div>

      {/* Tips */}
      <div className="lcd-viewport lcd-grid-overlay p-4">
        <div className="relative z-[3]">
          <h2 className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase tracking-wider mb-2">Quick tips</h2>
          <ul className="space-y-2">
            {seo.tips.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-2 text-[11px] leading-relaxed text-[var(--text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>
                <Check className="mt-0.5 h-3 w-3 shrink-0 text-[var(--success)]" aria-hidden="true" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Common Mistakes */}
      <div className="lcd-viewport lcd-grid-overlay p-4">
        <div className="relative z-[3]">
          <h2 className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase tracking-wider mb-2">Common mistakes</h2>
          <ul className="space-y-2">
            {seo.mistakes.map((mistake, idx) => (
              <li key={idx} className="flex items-start gap-2 text-[11px] leading-relaxed text-[var(--text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>
                <TriangleAlert className="mt-0.5 h-3 w-3 shrink-0 text-[var(--danger-bright)]" aria-hidden="true" />
                <span>{mistake}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Related Calculators */}
      <div className="lcd-viewport lcd-grid-overlay p-4">
        <div className="relative z-[3]">
          <h2 className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase tracking-wider mb-2">Related tools</h2>
          <div className="space-y-1">
            {seo.related.map((id) => (
              <button key={id} onClick={() => { onSelectCalculator?.(id); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className="flex items-center justify-between w-full text-left px-2 py-1.5 hover:bg-[var(--text)]/10 transition-colors cursor-pointer">
                <span className="text-[11px] text-[var(--text)]" style={{ fontFamily: 'var(--font-body)' }}>{getCalcTitle(id)}</span>
                <span className="text-[var(--text-muted)] text-xs">→</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
