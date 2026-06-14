import { CalculatorSpec } from '../types';
import { SEO_DATA } from '../data/seoData';
import { Info, Award, HelpCircle, AlertTriangle, ArrowRight, BookOpen } from 'lucide-react';

interface SEOSidebarProps {
  spec: CalculatorSpec;
  onSelectCalculator?: (id: string) => void;
  calculatorTitleMap?: Record<string, string>;
}

export default function SEOSidebar({ spec, onSelectCalculator, calculatorTitleMap }: SEOSidebarProps) {
  const seoInfo = SEO_DATA[spec.id];

  // If no custom SEO metadata is found (safeguard fallback), generate dynamic metadata.
  const defaultMeta = {
    title: spec.name,
    keyword: spec.keywords || spec.name.toLowerCase(),
    description: spec.aboutText || `Use the premium ${spec.name} to quickly configure and calculate accurate outcomes. Enter your financial variables above, and get a detailed ledger report, graphical visualizations, and a printable PDF summary in seconds.`,
    formula: 'Result calculated instantly based on input parameters',
    formulaLabel: 'Mathematical Calculation Logic',
    tips: [
      'Double check all input figures for accuracy to secure the most precise estimations.',
      'Export your calculated timelines as CSV spreadsheets for custom planning and records.',
      'Consult a certified financial adviser for highly specialized or legally binding matters.'
    ],
    mistakes: [
      'Assuming generalized estimates match direct quotes from individual custom lenders.',
      'Disregarding additional administrative fees, taxes, or local municipality variables.'
    ],
    related: ['mortgage-calculator', 'loan-emi-calculator', 'compound-interest-calculator', 'income-tax-calculator']
  };

  const seo = seoInfo || defaultMeta;

  // Retrieve human friendly titles for related calculators
  const getCalcTitle = (id: string) => {
    if (calculatorTitleMap && calculatorTitleMap[id]) {
      return calculatorTitleMap[id];
    }
    // formatting fallback: "loan-emi-calculator" -> "Loan EMI Calculator"
    return id.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const handleLinkClick = (id: string) => {
    if (onSelectCalculator) {
      onSelectCalculator(id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <aside 
      id="seo-knowledge-sidebar" 
      className="space-y-6"
      aria-label="Financial Learning and SEO Reference Sidebar"
    >
      {/* 1. SECTION: WHAT IS THIS CALCULATOR? */}
      <section 
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow duration-200 hover:shadow-sm"
        id="seo-about-section"
      >
        <header className="flex items-center gap-2 mb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0D9488]/10 text-[#0D9488]">
            <BookOpen className="h-4.5 w-4.5" />
          </div>
          <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
            What is the {seo.title}?
          </h3>
        </header>
        <p className="text-xs leading-relaxed text-slate-600 font-medium whitespace-pre-line">
          {seo.description}
        </p>
        <div className="mt-4 pt-3 border-t border-slate-150 flex flex-wrap gap-1.5">
          <span className="text-[9px] font-bold text-slate-405 uppercase tracking-wider text-slate-400 bg-slate-50 py-1 px-2.5 rounded-md">
            Keyword: {seo.keyword.split(',')[0]}
          </span>
          <span className="text-[9px] font-bold text-slate-405 uppercase tracking-wider text-[#0D9488] bg-[#0D9488]/5 py-1 px-2.5 rounded-md">
            Topical Guide
          </span>
        </div>
      </section>

      {/* 2. SECTION: KEY FORMULA */}
      <section 
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow duration-200 hover:shadow-sm"
        id="seo-formula-section"
        itemScope 
        itemType="https://schema.org/HowTo"
      >
        <header className="flex items-center gap-2 mb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-[#0D9488]">
            <Award className="h-4.5 w-4.5" />
          </div>
          <h3 className="text-sm font-extrabold text-slate-900 tracking-tight" itemprop="name">
            {seo.formulaLabel}
          </h3>
        </header>
        <p className="text-[9px] font-bold text-slate-450 uppercase tracking-widest text-slate-400 mb-2">
          Primary Formula
        </p>
        <div 
          className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3.5 font-mono text-xs font-bold text-[#0D9488] whitespace-pre-wrap break-all leading-relaxed"
          itemprop="steps"
        >
          {seo.formula}
        </div>
        <p className="mt-2.5 text-[10px] text-slate-450 italic leading-relaxed font-semibold text-slate-500">
          * This underlying calculation is processed instantly on client-side arrays.
        </p>
      </section>

      {/* 3. SECTION: QUICK TIPS */}
      <section 
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow duration-200 hover:shadow-sm"
        id="seo-tips-section"
      >
        <header className="flex items-center gap-2 mb-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-[#0D9488]">
            <Info className="h-4.5 w-4.5" />
          </div>
          <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
            Quick Actionable Tips
          </h3>
        </header>
        <ul className="space-y-4" role="list">
          {seo.tips.map((tip, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-xs font-semibold text-slate-600 leading-relaxed">
              <span 
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0D9488]/10 text-[#0D9488] text-[9px] font-black"
                aria-hidden="true"
              >
                ✓
              </span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 4. SECTION: COMMON MISTAKES */}
      <section 
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow duration-200 hover:shadow-sm"
        id="seo-mistakes-section"
      >
        <header className="flex items-center gap-2 mb-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600">
            <AlertTriangle className="h-4.5 w-4.5" />
          </div>
          <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
            Common Mistakes to Avoid
          </h3>
        </header>
        <ul className="space-y-4" role="list">
          {seo.mistakes.map((mistake, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-xs font-semibold text-slate-600 leading-relaxed">
              <span 
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600 text-[10px] font-black"
                aria-hidden="true"
              >
                !
              </span>
              <span>{mistake}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 5. SECTION: RELATED CALCULATORS */}
      <section 
        className="rounded-2xl border border-slate-200 bg-[#FAFBFB] p-6 shadow-xs transition-shadow duration-200 hover:shadow-sm"
        id="seo-links-section"
      >
        <header className="flex items-center gap-2 mb-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
            <ArrowRight className="h-4.5 w-4.5" />
          </div>
          <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
            Related Calculators
          </h3>
        </header>
        <div className="space-y-2 mt-3 flex flex-col" role="navigation" aria-label="Internal Resource Linking">
          {seo.related.map((id) => (
            <button
              key={id}
              onClick={() => handleLinkClick(id)}
              className="group flex items-center justify-between w-full text-left bg-white border border-slate-150 hover:border-[#0D9488] p-3 rounded-xl transition duration-200 cursor-pointer text-xs font-extrabold text-slate-700 hover:text-[#0D9488]"
            >
              <span>{getCalcTitle(id)}</span>
              <span className="text-slate-350 group-hover:text-[#0D9488] translate-x-0 group-hover:translate-x-1 transition-transform font-serif font-bold">
                &rarr;
              </span>
            </button>
          ))}
        </div>
      </section>
    </aside>
  );
}
