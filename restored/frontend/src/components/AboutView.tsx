import { BookOpen, ShieldCheck, Heart, Award, CheckCircle, ArrowLeft } from 'lucide-react';

interface AboutViewProps {
  onBack: () => void;
  onNavigateToCalculator?: (id: string) => void;
}

export default function AboutView({ onBack, onNavigateToCalculator }: AboutViewProps) {
  return (
    <article className="max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-[0_4px_20px_rgba(0,0,0,0.04)] font-sans" id="about-us-container">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="mb-8 flex items-center gap-2 text-xs font-bold text-[#14B8A6] hover:text-[#0F766E] uppercase tracking-wider transition-colors cursor-pointer"
        id="about-back-btn"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </button>

      {/* Hero Badge & Header */}
      <header className="mb-10 text-center sm:text-left">
        <span className="text-[10px] font-black tracking-widest text-[#14B8A6] bg-[#14B8A6]/5 py-1.5 px-3 rounded-full uppercase border border-[#14B8A6]/10">
          About CalcCommand
        </span>
        <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
          Helping People Make Smarter Financial Decisions
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-600 font-medium">
          CalcCommand is a premier, independent web-based financial modeling and calculation portal. We provide 30 mathematical engines spanning mortgages, consumer loans, retirement projection arrays, annual wage take-home yields, small business break-even analysis, and personal budgets. Totally free, optimized, and processed instantly.
        </p>
      </header>

      {/* Grid Features */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-md transition-shadow">
          <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-[#14B8A6]/10 text-[#14B8A6] mb-4">
            <Award className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-extrabold text-slate-900 mb-2">Institutional Accuracy</h3>
          <p className="text-xs text-slate-600 font-medium leading-relaxed">
            Our calculation matrices utilize industry-standard equations ensuring exact estimates up to four decimal places.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-md transition-shadow">
          <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-[#14B8A6]/10 text-[#14B8A6] mb-4">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-extrabold text-slate-900 mb-2 font-sans">Strict Client Privacy</h3>
          <p className="text-xs text-slate-600 font-medium leading-relaxed">
            Your figures are entirely processed locally. No financial input is ever transmitted over insecure data tunnels or stored without approval.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-md transition-shadow">
          <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-[#14B8A6]/10 text-[#14B8A6] mb-4">
            <Heart className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-extrabold text-[#000000] text-slate-900 mb-2">100% Free Access</h3>
          <p className="text-xs text-slate-600 font-medium leading-relaxed">
            No payments, premium plans, or high-interest credit card entry prompts. We exist purely to democratize essential personal finance utilities.
          </p>
        </div>
      </section>

      {/* Long-form Content for SEO Enrichment & Trust building */}
      <section className="prose prose-slate max-w-none text-slate-700 space-y-6 text-xs sm:text-sm font-medium leading-relaxed">
        <h2 className="text-lg font-black text-slate-900 tracking-tight pt-4 border-b border-slate-100 pb-2">
          1. Our Mission: Promoting Universal Financial Literacy
        </h2>
        <p>
          At CalcCommand, we believe that high-quality, actionable financial information should be accessible to everyone, not just institutional analysts or wealthy private clients. High-interest rates, complex compounding timelines, rising tax brackets, and multi-option loan schedules are highly complex variables. Without precision tools, everyday consumers make expensive borrowing errors.
        </p>
        <p>
          Our mission is to bridge this knowledge gap. By supplying streamlined calculators paired with actionable, non-jargon explanatory content, we help people confidently budget their monthly mortgages, anticipate retirement nests, project student debt relief tracks, and calculate tax yields correctly.
        </p>

        <h2 className="text-lg font-black text-slate-900 tracking-tight pt-4 border-b border-slate-100 pb-2">
          2. A Comprehensive Suite of 30 Specialized Calculators
        </h2>
        <p>
          To serve the broad spectrum of human financial milestones, our platform organizes powerful solvers across five critical financial pillars:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4 font-sans text-xs">
          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
            <h4 className="font-extrabold text-slate-900 mb-1">🏡 Mortgage & House Purchases</h4>
            <p className="text-[11px] text-slate-500 font-medium font-sans">
              Includes our standard Mortgage Calculator, prepayment pay-offs, and complete schedules to estimate structural PITI outlays perfectly.
            </p>
          </div>
          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
            <h4 className="font-extrabold text-slate-900 mb-1">📈 Compound Growth & Investment</h4>
            <p className="text-[11px] text-slate-500 font-medium font-sans">
              Explore dynamic multi-period compounds, ROI evaluations, tax-sheltered 401(k) accounts, and goals-oriented savings algorithms.
            </p>
          </div>
          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
            <h4 className="font-extrabold text-slate-900 mb-1">🏦 Consumer Loans & Cards</h4>
            <p className="text-[11px] text-slate-500 font-medium">
              Analyze monthly flat EMIs, auto loans with direct dealer fees, personal loans, and Credit Card payoff timelines.
            </p>
          </div>
          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
            <h4 className="font-extrabold text-slate-900 mb-1">📄 Income Margins & Taxes</h4>
            <p className="text-[11px] text-slate-500 font-medium">
              Calculate exact progressive federal income brackets, independent contractor 1099 levies, and check your net monthly pay.
            </p>
          </div>
        </div>

        <h2 className="text-lg font-black text-slate-900 tracking-tight pt-4 border-b border-slate-100 pb-2">
          3. How Our Engines Work & Underlying Formulas
        </h2>
        <p>
          Each calculation engine runs on transparent, academically verified financial mathematical equations. Unlike hidden black-box algorithms, we maintain total transparency. For instance, our loan amortization schedules are computed utilizing the following standard periodic annuity formula:
        </p>
        <div className="p-4 rounded-xl bg-white border border-slate-250 border-slate-200 font-mono text-center text-xs text-[#14B8A6] font-bold">
          PMT = P * [ r(1 + r)^n ] / [ (1 + r)^n - 1 ]
        </div>
        <p>
          Where:
          <br />• <strong>PMT</strong> = Monthly Payment
          <br />• <strong>P</strong> = Principal Loan Balance
          <br />• <strong>r</strong> = Monthly Interest Rate (Annual Rate / 12)
          <br />• <strong>n</strong> = Total Payment Cycles (Years * 12)
        </p>
        <p>
          Likewise, our multi-period savings models compute compounding growth, accounting for periodic cash contributions, utilizing the standard compound interest formula:
        </p>
        <div className="p-4 rounded-xl bg-white border border-slate-250 border-slate-200 font-mono text-center text-xs text-[#14B8A6] font-bold">
          A = P(1 + r/n)^(nt) + PMT * [ ((1 + r/n)^(nt) - 1) / (r/n) ]
        </div>

        <h2 className="text-lg font-black text-slate-900 tracking-tight pt-4 border-b border-slate-100 pb-2">
          4. Our Commitment to Data Integrity & Non-Ad Bias
        </h2>
        <p>
          Many standard calculators are sponsored secretly by financial institutions, intentionally rigging loan inputs to recommend specific high-interest refinancing deals. CalcCommand is completely independent. We do not sell financial products, we do not issue mortgages, and we do not benefit from representing any loan structure over another.
        </p>
        <p>
          Our values center on serving pure, objective mathematical outputs. You can rely on us to deliver the cold, hard numbers so that you have total control when speaking to bank sales agents, real estate brokers, or investment advisors.
        </p>

        <h2 className="text-lg font-black text-slate-900 tracking-tight pt-4 border-b border-slate-100 pb-2">
          5. General Educational Disclaimer
        </h2>
        <p className="bg-red-50/50 border border-red-100 rounded-xl p-4 text-xs font-semibold text-slate-600 leading-relaxed italic">
          Disclaimer: All calculations, projections, timelines, and comparisons supplied by CalcCommand are provided strictly for educational and informational purposes. They represent mathematical estimations based on generic rates and standard national algorithms and do not constitute formal tax advice, investment counseling, legal backing, or qualified mortgage authorization. Interest rates, tax tables, regional municipality brackets, and global spot rates shift continuously. Real loan evaluations depend on individual credential criteria. Always consult a licensed Certified Public Accountant (CPA) or credentialed financial counselor before entering binding financial agreements.
        </p>
      </section>

      {/* Internal linking back to catalog */}
      <footer className="mt-12 pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
        <span className="text-xs text-slate-400 font-bold uppercase">
          Ready to run complex calculations?
        </span>
        <button
          onClick={onBack}
          className="px-6 py-3 bg-[#14B8A6] hover:bg-[#0F766E] text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-xs transition duration-150 cursor-pointer"
        >
          Explore 30 Calculators &rarr;
        </button>
      </footer>
    </article>
  );
}
