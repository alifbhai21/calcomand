interface AboutViewProps {
  onBack: () => void;
  onNavigateToCalculator?: (id: string) => void;
}

export default function AboutView({ onBack, onNavigateToCalculator }: AboutViewProps) {
  return (
    <div className="space-y-4">
      <button onClick={onBack} className="calc-key px-3 py-1.5 text-xs font-[var(--font-lcd)]">← BACK</button>

      <div className="bg-[var(--surface)] border-2 border-[var(--border)] rounded-[var(--radius-shell)] shadow-[var(--shadow-shell)] overflow-hidden">
        {/* Brand strip */}
        <div className="bg-[var(--surface-2)] border-b border-[var(--border)] px-4 py-2">
          <span className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase">ABOUT CALC COMMAND</span>
        </div>

        <div className="p-6 md:p-8">
          {/* Hero */}
          <div className="mb-8">
            <div className="font-[var(--font-lcd)] text-[var(--accent)] text-[10px] uppercase tracking-wider mb-2">ABOUT US</div>
            <h1 className="text-2xl md:text-3xl font-bold text-[var(--text)] mb-3">
              Helping People Make Smarter Financial Decisions
            </h1>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed max-w-2xl" style={{ fontFamily: 'var(--font-body)' }}>
              CalcCommand is a premier, independent web-based financial modeling and calculation portal. We provide 30 mathematical engines spanning mortgages, consumer loans, retirement projection arrays, annual wage take-home yields, small business break-even analysis, and personal budgets.
            </p>
          </div>

          {/* Feature cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {[
              { icon: '⊕', title: 'Institutional Accuracy', desc: 'Our calculation matrices utilize industry-standard equations ensuring exact estimates up to four decimal places.' },
              { icon: '⊘', title: 'Strict Client Privacy', desc: 'Your figures are entirely processed locally. No financial input is ever transmitted or stored without approval.' },
              { icon: '∞', title: '100% Free Access', desc: 'No payments, premium plans, or credit card prompts. We exist purely to democratize personal finance utilities.' },
            ].map((f) => (
              <div key={f.title} className="lcd-viewport lcd-grid-overlay p-4">
                <div className="relative z-[3]">
                  <div className="font-[var(--font-dseg)] text-xl text-[var(--accent)] mb-2">{f.icon}</div>
                  <h3 className="font-[var(--font-lcd)] text-xs text-[var(--text)] uppercase mb-1">{f.title}</h3>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed" style={{ fontFamily: 'var(--font-body)' }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Long-form content */}
          <div className="space-y-6">
            {[
              { title: '1. Our Mission', body: 'At CalcCommand, we believe that high-quality, actionable financial information should be accessible to everyone. High-interest rates, complex compounding timelines, and multi-option loan schedules are highly complex variables. Without precision tools, everyday consumers make expensive borrowing errors.' },
              { title: '2. A Comprehensive Suite of 30 Calculators', body: 'Our platform organizes powerful solvers across five critical financial pillars: Mortgage & House Purchases, Compound Growth & Investment, Consumer Loans & Cards, Income Margins & Taxes, and Budget & Savings Planning.' },
              { title: '3. How Our Engines Work', body: 'Each calculation engine runs on transparent, academically verified financial mathematical equations. Our loan amortization schedules use the standard periodic annuity formula: PMT = P * [ r(1 + r)^n ] / [ (1 + r)^n - 1 ].' },
              { title: '4. Data Integrity & Non-Ad Bias', body: 'Many calculators are sponsored by financial institutions, intentionally rigging inputs to recommend high-interest deals. CalcCommand is completely independent. We do not sell financial products or benefit from representing any loan structure.' },
            ].map((section) => (
              <div key={section.title} className="border-b border-[var(--border)] pb-4 last:border-b-0">
                <h2 className="font-[var(--font-lcd)] text-xs text-[var(--accent)] uppercase tracking-wider mb-2">{section.title}</h2>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed" style={{ fontFamily: 'var(--font-body)' }}>{section.body}</p>
              </div>
            ))}
          </div>

          {/* Disclaimer */}
          <div className="mt-6 p-4 border border-[var(--danger)]/20 bg-[var(--danger)]/5">
            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed italic" style={{ fontFamily: 'var(--font-body)' }}>
              Disclaimer: All calculations, projections, timelines, and comparisons supplied by CalcCommand are provided strictly for educational and informational purposes. They do not constitute formal tax advice, investment counseling, legal backing, or qualified mortgage authorization.
            </p>
          </div>

          {/* CTA */}
          <div className="mt-6 pt-4 border-t border-[var(--border)] flex items-center justify-between">
            <span className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase">Ready to calculate?</span>
            <button onClick={onBack} className="calc-key calc-key-accent px-6 py-2 text-xs font-[var(--font-lcd)]">EXPLORE TOOLS →</button>
          </div>
        </div>
      </div>
    </div>
  );
}
