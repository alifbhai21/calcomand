import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Category, CalculatorSpec } from './types';
import { CALCULATORS } from './data/calculators';
import Header, { SUPPORTED_CURRENCIES } from './components/Header';
import CalculatorView from './components/CalculatorView';
import AboutView from './components/AboutView';
import PrivacyView from './components/PrivacyView';
import ContactView from './components/ContactView';
import AdminLoginView from './components/AdminLoginView';
import AdminDashboardView from './components/AdminDashboardView';
import OnboardingView from './components/OnboardingView';
import DashboardView from './components/DashboardView';
import {
  KineticHeroH1,
  RotatingTypography,
  SequentialLinesReveal,
  ScrollRevealSection,
  AnimatedStatNumber,
  CTASectionAnimated
} from './components/KineticTypography';
import { 
  Search, 
  Compass, 
  BookOpen, 
  Star, 
  Sparkles, 
  Filter, 
  ChevronRight, 
  Calculator, 
  RefreshCw, 
  Coins, 
  Landmark, 
  TrendingUp, 
  ChevronDown, 
  Zap, 
  CheckCircle2, 
  Info,
  ArrowRight,
  Shield,
  HelpCircle
} from 'lucide-react';

const DASHBOARD_METADATA: Record<string, { name: string; desc: string; tag: string; emoji: string }> = {
  'tip-calculator': {
    name: 'Tip Calculator',
    desc: 'Calculate tip and total bill split in seconds.',
    tag: 'Finance',
    emoji: '💵'
  },
  'sales-tax-calculator': {
    name: 'Sales Tax Calculator',
    desc: 'Add or remove sales tax from product price.',
    tag: 'Finance',
    emoji: '📄'
  },
  'discount-calculator': {
    name: 'Discount Calculator',
    desc: 'Find savings and final price after discount.',
    tag: 'Finance',
    emoji: '🏷️'
  },
  'percentage-calculator': {
    name: 'Percentage Calculator',
    desc: 'Solve percent of value and percent change problems.',
    tag: 'Finance',
    emoji: '📊'
  },
  'simple-interest-calculator': {
    name: 'Simple Interest Calculator',
    desc: 'Compute simple interest and maturity amount.',
    tag: 'Finance',
    emoji: '💵'
  },
  'vat-calculator': {
    name: 'VAT Calculator',
    desc: 'Add or remove VAT quickly for invoices.',
    tag: 'Finance',
    emoji: '📋'
  },
  'salary-calculator': {
    name: 'Salary Calculator',
    desc: 'Convert hourly pay to annual, monthly, weekly, daily.',
    tag: 'Finance',
    emoji: '💼'
  },
  'loan-emi-calculator': {
    name: 'Loan EMI Calculator',
    desc: 'Calculate EMI, interest and repayment schedule.',
    tag: 'Investment',
    emoji: '📅'
  },
  'compound-interest-calculator': {
    name: 'Compound Interest Calculator',
    desc: 'Model growth with compounding and contributions.',
    tag: 'Investment',
    emoji: '📈'
  },
  'investment-calculator': {
    name: 'Investment Calculator',
    desc: 'Estimate portfolio growth with recurring deposits.',
    tag: 'Investment',
    emoji: '📈'
  },
  'savings-calculator': {
    name: 'Savings Calculator',
    desc: 'Plan monthly savings needed to reach your goal.',
    tag: 'Investment',
    emoji: '🗄️'
  },
  'retirement-calculator': {
    name: 'Retirement Calculator',
    desc: 'Project nest egg and safe monthly withdrawal.',
    tag: 'Investment',
    emoji: '🌴'
  },
  '401k-calculator': {
    name: '401K Calculator',
    desc: 'Visualize employee and employer contribution growth.',
    tag: 'Investment',
    emoji: '🏦'
  },
  'roi-calculator': {
    name: 'ROI Calculator',
    desc: 'Measure return and annualized performance.',
    tag: 'Investment',
    emoji: '📊'
  },
  'break-even-calculator': {
    name: 'Break Even Calculator',
    desc: 'Calculate unit threshold to cover full costs.',
    tag: 'Investment',
    emoji: '⚖️'
  },
  'auto-loan-calculator': {
    name: 'Auto Loan Estimator',
    desc: 'Estimate monthly car payments, fees, and interest.',
    tag: 'Loan',
    emoji: '🚗'
  },
  'personal-loan-calculator': {
    name: 'Personal Loan Planner',
    desc: 'Estimate monthly loan payments and processing costs.',
    tag: 'Loan',
    emoji: '💳'
  },
  'student-loan-calculator': {
    name: 'Student Loan Repayer',
    desc: 'Determine repayment duration and aggregate interest payouts.',
    tag: 'Loan',
    emoji: '🎓'
  },
  'credit-card-payoff-calculator': {
    name: 'Credit Card Payoff Tool',
    desc: 'Model multi-card timelines and find payoff plans.',
    tag: 'Loan',
    emoji: '💳'
  },
  'mortgage-payoff-calculator': {
    name: 'Mortgage Early Payoff Option',
    desc: 'Compare extra prepayments and see long-term interest savings.',
    tag: 'Mortgage',
    emoji: '🏠'
  },
  'amortization-calculator': {
    name: 'Amortization Scheduler',
    desc: 'Generate complete month-by-month loan repayment tables.',
    tag: 'Mortgage',
    emoji: '📅'
  },
  'mortgage-calculator': {
    name: 'Home Mortgage Calculator',
    desc: 'Calculate full home mortgage plans including tax rules.',
    tag: 'Mortgage',
    emoji: '🏠'
  },
  'income-tax-calculator': {
    name: 'Income Tax Estimator',
    desc: 'Estimate overall federal taxable liabilities.',
    tag: 'Tax',
    emoji: '📄'
  },
  'take-home-pay-calculator': {
    name: 'Net Paycheck Tool',
    desc: 'Track federal, FICA withholdings and state deductions.',
    tag: 'Tax',
    emoji: '💵'
  },
  'self-employment-tax-calculator': {
    name: 'Self-Employment Tax Tool',
    desc: 'Plan 1099 freelance earnings and self-employment taxes.',
    tag: 'Tax',
    emoji: '💼'
  },
  'capital-gains-tax-calculator': {
    name: 'Capital Gains tax Planner',
    desc: 'Estimate tax rates on asset holding gains.',
    tag: 'Tax',
    emoji: '📈'
  },
  'currency-converter': {
    name: 'Global Currency Converter',
    desc: 'Convert amounts across currencies in real-time.',
    tag: 'Tax',
    emoji: '💱'
  },
  'debt-payoff-calculator': {
    name: 'Debt Payoff Optimizer',
    desc: 'Analyze snowball payoff methods to save interest payments.',
    tag: 'Tax',
    emoji: '📈'
  },
  'interest-rate-calculator': {
    name: 'Interest Rate Solver',
    desc: 'Find exact interest rates on your installment schedules.',
    tag: 'Tax',
    emoji: '💵'
  },
  'inflation-calculator': {
    name: 'Inflation & Buying Power Tool',
    desc: 'Calculate currency purchasing power erosion over time.',
    tag: 'Tax',
    emoji: '📊'
  }
};

interface ShowcaseItem {
  id: string;
  name: string;
  resultLabel: string;
  result: string;
  breakdown: { label: string; value: string }[];
  highlight: string;
}

const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: 'mortgage-calculator',
    name: 'Mortgage Calculator',
    resultLabel: 'Estimated Monthly PITI',
    result: '$2,154',
    breakdown: [
      { label: 'Principal & Interest', value: '$1,620' },
      { label: 'Property Tax Escrow', value: '$350' },
      { label: 'Hazard Insurance', value: '$184' }
    ],
    highlight: 'Based on $360,000 principal at 6.0% APR'
  },
  {
    id: 'retirement-calculator',
    name: 'Retirement Calculator',
    resultLabel: 'Projected Retirement Nest Egg',
    result: '$1,425,000',
    breakdown: [
      { label: 'Total Employee Deposits', value: '$450,000' },
      { label: 'Employer Match Funds', value: '$180,000' },
      { label: 'Compound Portfolio Gains', value: '$795,000' }
    ],
    highlight: 'Assumes safe annual withdrawal rate of 4%'
  },
  {
    id: 'compound-interest-calculator',
    name: 'Compound Interest Calculator',
    resultLabel: 'Future Accumulated Balance',
    result: '$432,194',
    breakdown: [
      { label: 'Initial Seed Principal', value: '$10,000' },
      { label: 'Monthly Deposits Savings', value: '$180,000' },
      { label: 'Compound Interest Earned', value: '$242,194' }
    ],
    highlight: '$250 monthly deposits over 30 years at 8% APR'
  },
  {
    id: 'investment-calculator',
    name: 'Investment Calculator',
    resultLabel: 'Expected Future Wealth',
    result: '$286,400',
    breakdown: [
      { label: 'Initial Principal Asset', value: '$12,000' },
      { label: 'Total Contribution Sums', value: '$90,000' },
      { label: 'Compounded Market Gains', value: '$184,400' }
    ],
    highlight: '$300 monthly growth over 25 Years at 7.5% return'
  },
  {
    id: 'loan-emi-calculator',
    name: 'Loan EMI Calculator',
    resultLabel: 'Equated Monthly Installment',
    result: '$1,199',
    breakdown: [
      { label: 'Monthly Principal Portion', value: '$699' },
      { label: 'Monthly Interest Payment', value: '$500' },
      { label: 'Total Repayment Cost', value: '$431,640' }
    ],
    highlight: 'Based on $200,000 Loan for 30 Years at 6.0% APR'
  },
  {
    id: 'income-tax-calculator',
    name: 'Income Tax Calculator',
    resultLabel: 'Net Annual Take-Home Pay',
    result: '$68,732',
    breakdown: [
      { label: 'Gross Annual Base Wage', value: '$95,000' },
      { label: 'Calculated Federal Income Tax', value: '$16,400' },
      { label: 'FICA & Regional State Taxes', value: '$9,868' }
    ],
    highlight: 'Estimated Effective Overall Tax: 27.6%'
  }
];

export default function App() {
  // Theme state - standard light mode as requested by user
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [currency, setCurrency] = useState<string>('USD');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<Category | 'all'>('all');
  const [activeCalculatorId, setActiveCalculatorId] = useState<string | null>(null);

  // Administrative Routing & Session Token States
  const [currentPage, setCurrentPage] = useState<'home' | 'about' | 'privacy' | 'contact' | 'admin-login' | 'admin-dashboard' | 'dashboard' | 'onboarding'>(() => {
    const path = window.location.pathname;
    if (path.includes('/dashboard')) return 'dashboard';
    if (path.includes('/onboarding')) return 'onboarding';
    if (path.includes('/about.html')) return 'about';
    if (path.includes('/privacy-policy.html')) return 'privacy';
    if (path.includes('/contact.html')) return 'contact';
    if (path.includes('/admin/index.html')) return 'admin-login';
    if (path.includes('/admin/dashboard.html')) return 'admin-dashboard';
    return 'home';
  });
  const [adminToken, setAdminToken] = useState<string | null>(() => sessionStorage.getItem('adminToken'));

  const recordTelemetry = async (type: 'view' | 'calculate', toolId?: string) => {
    try {
      await fetch('/api/analytics/increment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, toolId })
      });
    } catch (err) {
      console.debug('Telemetry endpoint currently offline:', err);
    }
  };

  const navigateTo = (page: 'home' | 'about' | 'privacy' | 'contact' | 'admin-login' | 'admin-dashboard' | 'dashboard' | 'onboarding', stateOverrideCode: string | null = null) => {
    let url = '/';
    if (page === 'about') url = '/about.html';
    else if (page === 'privacy') url = '/privacy-policy.html';
    else if (page === 'contact') url = '/contact.html';
    else if (page === 'admin-login') url = '/admin/index.html';
    else if (page === 'admin-dashboard') url = '/admin/dashboard.html';
    else if (page === 'dashboard') url = '/dashboard';
    else if (page === 'onboarding') url = '/onboarding';

    window.history.pushState(null, '', url);
    setCurrentPage(page);
    if (stateOverrideCode !== null) {
      setActiveCalculatorId(stateOverrideCode);
    } else {
      setActiveCalculatorId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  // Interactive landing page widget states
  const [showcaseIndex, setShowcaseIndex] = useState<number>(0);
  const lastShowcaseTimeRef = useRef<number>(0);

  useEffect(() => {
    let animationFrameId: number;

    const tick = (timestamp: number) => {
      if (!lastShowcaseTimeRef.current) {
        lastShowcaseTimeRef.current = timestamp;
      }

      const elapsed = timestamp - lastShowcaseTimeRef.current;

      if (elapsed >= 4000) {
        setShowcaseIndex((prev) => (prev + 1) % SHOWCASE_ITEMS.length);
        lastShowcaseTimeRef.current = timestamp;
      }

      animationFrameId = requestAnimationFrame(tick);
    };

    animationFrameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const [savingsYears, setSavingsYears] = useState<number>(25);
  const [loanTerm, setLoanTerm] = useState<number>(30);
  const [grossIncome, setGrossIncome] = useState<number>(95000);
  
  // Card 2 interactive demo state
  const [demoLoanAmount, setDemoLoanAmount] = useState<number>(250000);
  const [demoRate, setDemoRate] = useState<number>(6.5);
  const [demoTerm, setDemoTerm] = useState<number>(30);

  // Real-time API spot exchange rates
  const [spotRates, setSpotRates] = useState<Record<string, number>>({
    USD: 1.0,
    EUR: 0.92,
    GBP: 0.78,
    JPY: 156.4,
    INR: 83.5,
    CAD: 1.36,
    AUD: 1.51,
    CHF: 0.89,
    CNY: 7.24,
    BRL: 5.25,
    SGD: 1.34,
  });

  // Track expanded state for Left sidebar categories
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    'finance-investment': true,
    'loan-mortgage': true,
    'tax-other': true,
  });

  // Load theme and query states on mount
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Read initial path parameters or search query params on mount
  useEffect(() => {
    const pathname = window.location.pathname;
    if (pathname.includes('/about.html') || pathname.includes('/about')) {
      setCurrentPage('about');
    } else if (pathname.includes('/privacy-policy.html') || pathname.includes('/privacy')) {
      setCurrentPage('privacy');
    } else if (pathname.includes('/contact.html') || pathname.includes('/contact')) {
      setCurrentPage('contact');
    } else if (pathname.includes('/admin/dashboard.html') || pathname.includes('/admin/dashboard')) {
      const savedToken = sessionStorage.getItem('adminToken');
      if (savedToken) {
        setCurrentPage('admin-dashboard');
      } else {
        setCurrentPage('admin-login');
      }
    } else if (pathname.includes('/admin/index.html') || pathname.includes('/admin')) {
      setCurrentPage('admin-login');
    }

    const urlParams = new URLSearchParams(window.location.search);
    const sharedCalc = urlParams.get('calc');
    if (sharedCalc && CALCULATORS[sharedCalc]) {
      setActiveCalculatorId(sharedCalc);
    }

    // Capture initial general page view analytics
    recordTelemetry('view');
  }, []);

  // Record analytics view state anytime activeCalculatorId shifts
  useEffect(() => {
    if (activeCalculatorId) {
      recordTelemetry('view', activeCalculatorId);
    }
  }, [activeCalculatorId]);

  // Fetch real conversion spot rates dynamically from the Frankfurter API
  useEffect(() => {
    async function fetchSpotRates() {
      try {
        const response = await fetch('https://api.frankfurter.app/latest?from=USD');
        if (response.ok) {
          const data = await response.json();
          if (data && data.rates) {
            setSpotRates((prev) => ({
              ...prev,
              ...data.rates,
              USD: 1.0,
            }));
            console.log('Successfully connected and synced exchange spot rates.');
          }
        }
      } catch (err) {
        console.warn('Spot rates API unreachable. Processing offline parameters.', err);
      }
    }
    fetchSpotRates();
  }, []);

  const toggleDarkMode = () => {
    setDarkMode(false);
  };

  const getCurrencySymbol = () => {
    return SUPPORTED_CURRENCIES[currency]?.symbol || '$';
  };

  // Custom scrolling function
  const scrollToSection = (sectionId: string) => {
    setActiveCalculatorId(null);
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
  };

  // Format list of 30 items for high fidelity dashboard renders matching the screenshot
  const finalCalculatorsList = Object.keys(CALCULATORS).map((key) => {
    const spec = CALCULATORS[key];
    const meta = DASHBOARD_METADATA[key] || { name: spec.name, desc: spec.description, tag: 'Finance', emoji: '💵' };
    return {
      id: key,
      category: spec.category,
      ...meta
    };
  });

  const filteredList = finalCalculatorsList.filter((calc) => {
    // Category match
    const matchesCategory = activeCategory === 'all' || calc.tag.toLowerCase() === activeCategory.toLowerCase();
    
    // Search match
    const matchesSearch = searchQuery === '' || 
      calc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      calc.desc.toLowerCase().includes(searchQuery.toLowerCase());
      
    return matchesCategory && matchesSearch;
  });

  // Helper to activate a selective module beautifully
  const handleSelectCalculator = (id: string) => {
    setActiveCalculatorId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F8FAF9] text-slate-950 transition-colors duration-200 flex flex-col font-sans overflow-x-hidden selection:bg-[#0D9488]/10 selection:text-[#0D9488]">
      {/* Header and Controls */}
      <Header
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        currency={currency}
        setCurrency={setCurrency}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeCalculatorId={activeCalculatorId}
        setActiveCalculatorId={handleSelectCalculator}
        scrollToSection={scrollToSection}
        currentPage={currentPage}
        onNavigate={navigateTo}
      />

      {currentPage === 'about' && (
        <div className="flex-grow w-full max-w-7xl mx-auto px-6 py-10 font-sans">
          <AboutView 
            onBack={() => navigateTo('home')} 
            onNavigateToCalculator={(id) => navigateTo('home', id)} 
          />
        </div>
      )}

      {currentPage === 'privacy' && (
        <div className="flex-grow w-full max-w-7xl mx-auto px-6 py-10 font-sans">
          <PrivacyView onBack={() => navigateTo('home')} />
        </div>
      )}

      {currentPage === 'contact' && (
        <div className="flex-grow w-full max-w-7xl mx-auto px-6 py-10 font-sans">
          <ContactView onBack={() => navigateTo('home')} />
        </div>
      )}

      {currentPage === 'admin-login' && (
        <div className="flex-grow w-full max-w-7xl mx-auto px-6 py-10 font-sans">
          <AdminLoginView 
            onBack={() => navigateTo('home')} 
            onLoginSuccess={(tok) => {
              sessionStorage.setItem('adminToken', tok);
              setAdminToken(tok);
              navigateTo('admin-dashboard');
            }} 
          />
        </div>
      )}

      {currentPage === 'admin-dashboard' && (
        <div className="flex-grow w-full max-w-7xl mx-auto px-6 py-10 font-sans">
          <AdminDashboardView 
            token={adminToken || ''} 
            onLogout={() => {
              sessionStorage.removeItem('adminToken');
              setAdminToken(null);
              navigateTo('home');
            }} 
          />
        </div>
      )}

      {currentPage === 'onboarding' && (
        <div className="flex-grow w-full max-w-7xl mx-auto px-6 py-10 font-sans">
          <OnboardingView 
            onBack={() => navigateTo('home')} 
            onComplete={(userCurrency) => {
              setCurrency(userCurrency);
              localStorage.setItem('fincalc_currency', userCurrency);
              navigateTo('dashboard');
            }} 
          />
        </div>
      )}

      {currentPage === 'dashboard' && (
        <div className="flex-grow w-full max-w-7xl mx-auto px-6 py-10 font-sans">
          <DashboardView 
            onLogout={() => {
              sessionStorage.removeItem('authorizedUser');
              navigateTo('home');
            }} 
            onSelectCalculator={(id) => {
              navigateTo('home', id);
            }} 
          />
        </div>
      )}

      {currentPage === 'home' && (
        activeCalculatorId && CALCULATORS[activeCalculatorId] ? (
          /* ACTIVE MOUNTED SINGLE WORKSPACE ENGINE */
          <div className="flex-grow w-full max-w-7xl mx-auto px-6 py-10">
            <div className="max-w-6xl mx-auto rounded-3xl border border-slate-100 bg-white overflow-hidden shadow-sm">
              <CalculatorView
                spec={CALCULATORS[activeCalculatorId]}
                currencySymbol={getCurrencySymbol()}
                currencyCode={currency}
                onBack={() => {
                  window.history.replaceState({}, '', window.location.pathname);
                  setActiveCalculatorId(null);
                }}
                onSelectCalculator={handleSelectCalculator}
                calculatorTitleMap={Object.entries(DASHBOARD_METADATA).reduce((acc, [id, obj]) => {
                  acc[id] = obj.name;
                  return acc;
                }, {} as Record<string, string>)}
                onCalculate={(id) => recordTelemetry('calculate', id)}
              />
            </div>
          </div>
        ) : (
        /* PRESTIGE FINEST FINPAY Landing Page Layout */
        <div className="flex flex-col bg-white text-slate-800 min-h-screen">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
            {/* 1. HERO HOME STAGE */}
            <section className="elevated-section-container relative grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Side: Modern SEO Copy & Search CTA */}
            <div className="lg:col-span-7 flex flex-col space-y-8 select-none">
              {/* Badge + Rotating typography rule 4 */}
              <div className="space-y-4 animate-gpu">
                <span className="inline-flex w-fit items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-[#14B8A6] bg-[#14B8A6]/10 border border-[#14B8A6]/20 tracking-wide uppercase font-mono">
                  💎 Premium Editorial Planning Portal
                </span>
                <RotatingTypography 
                  items={[
                    'Mortgage Calculator',
                    'Loan EMI Calculator',
                    'Retirement Planner',
                    'Investment Calculator',
                    'Income Tax Calculator',
                    'Compound Interest Calculator'
                  ]} 
                />
              </div>

              {/* Headline animation rules 1 & 2 */}
              <KineticHeroH1 
                primaryText="FREE FINANCE" 
                accentText="CALCULATORS" 
              />

              <p className="text-[15px] text-slate-600 leading-relaxed max-w-lg font-medium">
                Our suite of 30+ responsive kinetic planning engines yields real-time amortization vectors, compound growth projections, and tax brackets instantly. No signup required.
              </p>

              {/* Rule 3: Seq reveal lines */}
              <div className="bg-slate-50 border border-slate-200/60 p-6 rounded-2xl max-w-md">
                <span className="text-[10px] font-bold text-slate-500 tracking-[0.2em] uppercase block mb-3 font-mono">
                  STAGGERED VECTOR INDEX
                </span>
                <SequentialLinesReveal 
                  lines={[
                    'Calculate Loans',
                    'Calculate Mortgages',
                    'Calculate Investments',
                    'Calculate Retirement'
                  ]} 
                />
              </div>

              {/* Dynamic Interactive Search input linked to active search query */}
              <div className="flex flex-col sm:flex-row gap-3 max-w-md w-full pt-2">
                <div className="relative flex-grow">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Search a calculator..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white text-sm font-semibold text-slate-800 pl-11 pr-4 py-3.5 rounded-2xl border border-slate-200 focus:border-[#14B8A6] transition-all outline-none"
                  />
                </div>
                <button
                  onClick={() => scrollToSection('calculators-catalog-section')}
                  className="bg-[#14B8A6] hover:bg-[#0f766e] text-white text-xs font-bold uppercase tracking-widest px-6 py-3.5 rounded-2xl shadow-md active:scale-95 transition-all select-none cursor-pointer font-mono"
                >
                  Explore Engines &rarr;
                </button>
              </div>

              {/* Quick links */}
              <div className="flex items-center gap-4 pt-1">
                <button
                  onClick={() => {
                    setSearchQuery('');
                    scrollToSection('calculators-catalog-section');
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-[#14B8A6] transition-colors uppercase tracking-wider font-mono"
                >
                  View All 30 Tools Listing
                </button>
              </div>
            </div>

            {/* Right Side: Showcase live financial calculation card (Rule 7) */}
            <div className="lg:col-span-5 relative w-full flex justify-center">
              {/* Blur Backdrops */}
              <div className="absolute top-10 right-10 w-72 h-72 bg-[#14B8A6]/5 rounded-full filter blur-3xl -z-10" />
              <div className="absolute bottom-10 left-10 w-72 h-72 bg-[#14B8A6]/5 rounded-full filter blur-3xl -z-10" />

              {/* Main Card (Premium Slate Dark Theme inside light layout) */}
              <div
                id="featured-tool-showcase-card"
                onClick={() => handleSelectCalculator(SHOWCASE_ITEMS[showcaseIndex].id)}
                className="w-full max-w-sm h-[470px] bg-white rounded-3xl border border-slate-200/80 shadow-xl p-6 relative flex flex-col justify-between overflow-hidden cursor-pointer hover:shadow-[0_20px_40px_rgba(20,184,166,0.06)] hover:-translate-y-2 active:scale-[0.98] transition-all duration-300 select-none group"
              >
                {/* TOP BAR (Permanent) */}
                <div className="flex items-center justify-between mb-2 pb-3 border-b border-slate-100 shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-[#14B8A6] animate-pulse" />
                    <span className="text-[11px] uppercase font-bold text-slate-500 tracking-wider">
                      FinCalc Pro Dashboard
                    </span>
                  </div>
                  <span className="text-[10px] text-white font-black bg-[#14B8A6] px-2.5 py-0.5 rounded-full uppercase tracking-wide font-mono">
                    Featured
                  </span>
                </div>

                {/* ANIMATING SHIFTING PART */}
                <div className="flex-grow relative mt-2 mb-2 overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={showcaseIndex}
                      initial={{ opacity: 0, y: -15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      transition={{ duration: 0.5, ease: 'easeInOut' }}
                      className="absolute inset-0 flex flex-col justify-between h-full"
                    >
                      {/* Tool Name and Main Result */}
                      <div>
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="text-base font-black text-slate-900 leading-none mb-1">
                              {SHOWCASE_ITEMS[showcaseIndex].name}
                            </h4>
                            <span className="text-[10px] text-slate-500 font-medium uppercase tracking-[0.05em] font-mono">
                              {SHOWCASE_ITEMS[showcaseIndex].resultLabel}
                            </span>
                          </div>
                          <div className="text-2xl font-black text-[#14B8A6] tracking-tight font-sans">
                            {SHOWCASE_ITEMS[showcaseIndex].result}
                          </div>
                        </div>

                        {/* Breakdown Box */}
                        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mb-3 animate-gpu">
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2 px-1 font-mono">
                            Sample Breakdown
                          </span>
                          <div className="space-y-2">
                            {SHOWCASE_ITEMS[showcaseIndex].breakdown.map((breakdownItem, idx) => (
                              <div key={idx} className="flex justify-between text-xs font-semibold">
                                <span className="text-slate-500">{breakdownItem.label}</span>
                                <span className="font-extrabold text-slate-800">{breakdownItem.value}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Dynamic Highlight Statement */}
                      <div className="rounded-xl bg-orange-50 border border-orange-100 p-3 text-[11px] text-center font-bold text-[#C2410C] leading-relaxed">
                        {SHOWCASE_ITEMS[showcaseIndex].highlight}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* BOTTOM CONTROLS & PROGRESS INDICATORS (Permanent) */}
                <div className="border-t border-slate-100 pt-3 flex flex-col gap-3 shrink-0">
                  <div className="flex items-center justify-between">
                    {/* Progress indicators showing which calculator is currently active */}
                    <div className="flex gap-1.5" role="tablist">
                      {SHOWCASE_ITEMS.map((item, idx) => (
                        <button
                          key={idx}
                          onClick={(e) => {
                            e.stopPropagation(); // Prevent navigating when just selecting indicators
                            setShowcaseIndex(idx);
                            lastShowcaseTimeRef.current = performance.now(); // reset auto-rotation countdown
                          }}
                          className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                            showcaseIndex === idx 
                              ? 'w-5 bg-[#14B8A6]' 
                              : 'w-1.5 bg-slate-200 hover:bg-slate-300'
                          }`}
                          aria-label={`Showcase calculator ${item.name}`}
                          role="tab"
                          aria-selected={showcaseIndex === idx}
                        />
                      ))}
                    </div>
                    <span className="text-[10px] font-bold capitalize text-slate-400 font-mono">
                      Auto-rotating
                    </span>
                  </div>

                  <div className="w-full py-3 bg-white border border-[#14B8A6]/30 group-hover:bg-[#14B8A6] group-hover:text-white text-[#14B8A6] font-bold text-xs uppercase tracking-widest rounded-xl shadow-xs transition-colors duration-300 text-center flex items-center justify-center gap-1.5 font-mono">
                    <span>Calculate Now</span>
                    <span className="group-hover:translate-x-1.5 transition-transform duration-305 font-serif font-black">&rarr;</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 2. "PRECISE FINANCIAL ENGINES" SECTION */}
          <section className="elevated-section-container">
            <div className="w-full">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-16 select-none">
                <div className="lg:col-span-12">
                  <ScrollRevealSection 
                    label="PRECISE FINANCIAL ENGINES" 
                    headingLine1="Calculators Built" 
                    headingLine2="for Full Portfolio Accuracy." 
                    description="Compare scenarios, estimate interest over time, project tax liabilities, and forecast investment returns instantly inside our optimized planning portal."
                  />
                </div>
              </div>

              {/* Trio Grid features cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* CARD 1 */}
                <div className="bg-white hover:-translate-y-2 border border-slate-200 rounded-3xl p-8 transition-all duration-300 cursor-pointer flex flex-col justify-between h-full shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_30px_rgba(20,184,166,0.08)] group">
                  <div>
                    <div className="h-12 w-12 rounded-xl bg-[#14B8A6]/10 text-xl text-[#14B8A6] flex items-center justify-center mb-6 font-bold border border-[#14B8A6]/20">
                      🏦
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-[#14B8A6] transition-colors uppercase font-display tracking-tight">
                      Loan &amp; Mortgage Calculators
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-semibold font-mono">
                      Calculate monthly payments, amortization schedules, mortgage costs and loan payoff timelines instantly.
                    </p>
                  </div>
                  <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[10px] font-bold text-[#14B8A6] uppercase tracking-widest font-mono">Amortization schedules</span>
                    <span className="text-xs text-slate-400 group-hover:translate-x-1.5 transition-transform">&rarr;</span>
                  </div>
                </div>

                {/* CARD 2 */}
                <div className="bg-white hover:-translate-y-2 border border-slate-200 rounded-3xl p-8 transition-all duration-300 cursor-pointer flex flex-col justify-between h-full shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_30px_rgba(20,184,166,0.08)] group">
                  <div>
                    <div className="h-12 w-12 rounded-xl bg-[#14B8A6]/10 text-xl text-[#14B8A6] flex items-center justify-center mb-6 font-bold border border-[#14B8A6]/20">
                      📈
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-[#14B8A6] transition-colors uppercase font-display tracking-tight">
                      Investment &amp; Retirement Planning
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-semibold font-mono">
                      Project investment growth, compound interest returns, retirement savings and ROI with advanced calculators.
                    </p>
                  </div>
                  <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[10px] font-bold text-[#14B8A6] uppercase tracking-widest font-mono">Compound projections</span>
                    <span className="text-xs text-slate-400 group-hover:translate-x-1.5 transition-transform">&rarr;</span>
                  </div>
                </div>

                {/* CARD 3 */}
                <div className="bg-white hover:-translate-y-2 border border-slate-200 rounded-3xl p-8 transition-all duration-300 cursor-pointer flex flex-col justify-between h-full shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_30px_rgba(20,184,166,0.08)] group">
                  <div>
                    <div className="h-12 w-12 rounded-xl bg-[#14B8A6]/10 text-xl text-[#14B8A6] flex items-center justify-center mb-6 font-bold border border-[#14B8A6]/20">
                      🧾
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-[#14B8A6] transition-colors uppercase font-display tracking-tight">
                      Tax &amp; Income Calculators
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-semibold font-mono">
                      Estimate income tax, take-home pay, capital gains tax and self-employment tax using free financial tools.
                    </p>
                  </div>
                  <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[10px] font-bold text-[#14B8A6] uppercase tracking-widest font-mono">Net salary estimates</span>
                    <span className="text-xs text-slate-400 group-hover:translate-x-1.5 transition-transform">&rarr;</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3. SMART FINANCIAL PLANNING FEATURE SECTION */}
          <section id="smart-financial-planning-section" className="elevated-section-container">
            <div className="w-full">
              <div className="text-center max-w-2xl mx-auto mb-16 select-none">
                <ScrollRevealSection 
                  label="SMART FINANCIAL PLANNING" 
                  headingLine1="Everything You Need" 
                  headingLine2="To Grow Portfolio Wealth." 
                  description="From mortgage payments and loan EMIs to retirement planning, investment growth, taxes, and debt payoff strategies."
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* CARD 1: Investment & Retirement */}
                <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_30px_rgba(20,184,166,0.08)] hover:-translate-y-2 transition duration-300 flex flex-col justify-between group">
                  <div>
                    <div className="text-3xl mb-6 p-3 bg-[#14B8A6]/10 border border-[#14B8A6]/20 rounded-2xl w-fit">📈</div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2 uppercase font-display tracking-tight">Investment &amp; Retirement Planning</h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-semibold mb-6 font-mono">
                      Estimate compound growth, retirement savings, ROI, and long-term wealth projections with powerful investment calculators.
                    </p>
                  </div>

                  {/* Micro Compounds widget */}
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mt-2 select-none animate-gpu">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-2 font-mono">
                      Compound Interest Sandbox
                    </span>
                    <div className="flex justify-between items-baseline mb-3">
                      <span className="text-xs font-bold text-slate-400 font-mono">Projected Balance:</span>
                      <span className="text-sm font-black text-[#14B8A6] font-mono">
                        ${Math.round(10000 * Math.pow(1.07, savingsYears) + 250 * 12 * (Math.pow(1.07, savingsYears) - 1) / 0.07).toLocaleString()}
                      </span>
                    </div>
                    
                    {/* Years Slider */}
                    <div>
                      <div className="flex justify-between text-[9px] font-bold text-slate-400 mb-1 font-mono">
                        <span>Compounding Term</span>
                        <span className="text-[#14B8A6] font-mono font-bold">{savingsYears} Years</span>
                      </div>
                      <input
                        type="range"
                        min="5"
                        max="40"
                        step="1"
                        value={savingsYears}
                        aria-label="Investment Compounding Years"
                        onChange={(e) => setSavingsYears(Number(e.target.value))}
                        className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#14B8A6]"
                      />
                    </div>
                    <div className="mt-3 text-[9px] text-[#0F766E] font-bold tracking-wide font-mono leading-relaxed flex justify-between">
                      <span>$10,000 principal</span>
                      <span>$250/mo deposit</span>
                      <span>7% APR</span>
                    </div>
                  </div>
                </div>

                {/* CARD 2: Mortgage & Loans */}
                <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_30px_rgba(20,184,166,0.08)] hover:-translate-y-2 transition duration-300 flex flex-col justify-between group">
                  <div>
                    <div className="text-3xl mb-6 p-3 bg-[#14B8A6]/10 border border-[#14B8A6]/20 rounded-2xl w-fit">🏦</div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2 uppercase font-display tracking-tight">Loan &amp; Mortgage Calculators</h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-semibold mb-6 font-mono">
                      Calculate monthly payments, amortization schedules, mortgage costs, interest expenses, and payoff timelines instantly.
                    </p>
                  </div>

                  {/* Micro mortgage installment widget */}
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mt-2 select-none animate-gpu">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-2 font-mono">
                      Mortgage Installment Sandbox
                    </span>
                    <div className="flex justify-between items-baseline mb-3">
                      <span className="text-xs font-bold text-slate-400 font-mono">Monthly EMI Quote:</span>
                      <span className="text-sm font-black text-[#14B8A6] font-mono">
                        ${Math.round((200000 * (0.06 / 12) * Math.pow(1 + (0.06 / 12), loanTerm * 12)) / (Math.pow(1 + (0.06 / 12), loanTerm * 12) - 1)).toLocaleString()}/mo
                      </span>
                    </div>

                    {/* Term Selection */}
                    <div className="grid grid-cols-3 gap-1 mb-2 font-mono">
                      {[15, 20, 30].map((t) => (
                        <button
                          key={t}
                          onClick={() => setLoanTerm(t)}
                          className={`text-[9px] font-bold py-1.5 rounded-lg border transition-all cursor-pointer ${
                            loanTerm === t
                              ? 'bg-[#14B8A6] text-white border-transparent shadow-xs font-black'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {t}Y Term
                        </button>
                      ))}
                    </div>
                    <div className="text-[9px] text-[#0F766E] font-bold tracking-wide font-mono leading-relaxed flex justify-between">
                      <span>$200,000 Loan</span>
                      <span>Fixed Interest: 6% APR</span>
                    </div>
                  </div>
                </div>

                {/* CARD 3: Tax & Income */}
                <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_30px_rgba(20,184,166,0.08)] hover:-translate-y-2 transition duration-300 flex flex-col justify-between group">
                  <div>
                    <div className="text-3xl mb-6 p-3 bg-[#14B8A6]/10 border border-[#14B8A6]/20 rounded-2xl w-fit">🧾</div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2 uppercase font-display tracking-tight">Tax &amp; Income Calculators</h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-semibold mb-6 font-mono">
                      Estimate income tax, take-home pay, capital gains tax, self-employment tax, and other financial obligations accurately.
                    </p>
                  </div>

                  {/* Micro income breakdown widget */}
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mt-2 select-none animate-gpu">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1 font-mono">
                      Take-Home Pay Sandbox
                    </span>
                    <div className="flex justify-between items-baseline mb-2">
                      <span className="text-xs font-bold text-slate-400 font-mono">Est. Take-Home Pay:</span>
                      <span className="text-sm font-black text-[#14B8A6] font-mono">
                        ${Math.round(grossIncome * (1 - 0.2765)).toLocaleString()}/yr
                      </span>
                    </div>

                    {/* Gross Income range input */}
                    <div>
                      <div className="flex justify-between text-[9px] font-bold text-slate-400 mb-1 font-mono">
                        <span>Annual Gross Base</span>
                        <span className="text-[#14B8A6] font-mono font-bold">${grossIncome.toLocaleString()}</span>
                      </div>
                      <input
                        type="range"
                        min="30000"
                        max="250000"
                        step="5000"
                        value={grossIncome}
                        aria-label="Gross Base Income"
                        onChange={(e) => setGrossIncome(Number(e.target.value))}
                        className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#14B8A6]"
                      />
                    </div>
                    <div className="mt-3 text-[9px] text-[#0F766E] font-bold tracking-wide font-mono leading-relaxed flex justify-between">
                      <span>Est. Effective Tax: 27.6%</span>
                      <span>FICA + Fed + State Included</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </section>

          {/* 4. "WHY FINCALC PRO" TRUST & ACCURACY SECTION */}
          <section className="elevated-section-container select-none">
            <div className="w-full relative z-10">
              {/* Header block */}
              <div className="text-center max-w-2xl mx-auto mb-16">
                <ScrollRevealSection 
                  label="WHY FINCALC PRO" 
                  headingLine1="Why Millions Trust Our" 
                  headingLine2="Calculators Daily." 
                  description="Access all 30 finance calculators with zero fees, industrial accuracy, and clean documentation tables."
                />
              </div>

              {/* Grid content */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* CARD 1: 30+ Free Calculators */}
                <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_30px_rgba(20,184,166,0.08)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group">
                  <div>
                    {/* Badge */}
                    <div className="flex justify-between items-center mb-6">
                      <span className="text-xs font-bold text-[#14B8A6] bg-[#14B8A6]/10 border border-[#14B8A6]/20 px-3 py-1 rounded-full uppercase tracking-wide">
                        ✓ FREE TO USE
                      </span>
                      <span className="text-4xl">💰</span>
                    </div>

                    <div className="text-6xl font-black text-[#14B8A6] tracking-tight font-sans mb-3">
                      30+
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3 uppercase font-display tracking-tight">
                      Finance Calculators
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-semibold font-mono">
                      From mortgages and loans to retirement, taxes, investments and debt payoff, every calculator is designed to provide fast and reliable financial estimates.
                    </p>
                  </div>

                  {/* Aesthetic listing decorator */}
                  <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap gap-2">
                    {['Loans', 'Taxes', 'Investments', 'Mortgage', 'Amortization', 'ROI'].map((item) => (
                      <span key={item} className="text-[10px] font-bold text-[#14B8A6] bg-[#14B8A6]/5 py-1 px-2.5 rounded-lg border border-[#14B8A6]/15 font-mono">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                {/* CARD 2: Accurate Financial Formulas & Interactive Loan Demo */}
                <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_30px_rgba(20,184,166,0.08)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group">
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-[10px] font-bold text-[#14B8A6] uppercase tracking-widest font-mono">
                        REAL-TIME CALCULATIONS
                      </span>
                      <span className="text-4xl">🏦</span>
                    </div>

                    <h3 className="text-xl font-bold text-slate-900 mb-2 uppercase font-display tracking-tight">
                      Accurate Financial Formulas
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-semibold font-mono">
                      Every calculator uses industry-standard financial formulas including amortization, compound interest, ROI, tax estimation, and retirement planning methodologies.
                    </p>
                  </div>

                  {/* Interactive Input Sandbox Demo */}
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 space-y-3 select-none animate-gpu animate-fadeIn">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block text-center border-b border-slate-100 pb-2 font-mono">
                      Live Formula Tester
                    </span>
                    
                    {/* Loan Amount Input Element */}
                    <div>
                      <div className="flex justify-between text-[10px] font-bold text-slate-404 mb-1 font-mono">
                        <span>Loan Amount</span>
                        <span className="text-[#14B8A6] font-mono font-bold">${demoLoanAmount.toLocaleString()}</span>
                      </div>
                      <input
                        type="range"
                        min="50000"
                        max="500000"
                        step="10000"
                        value={demoLoanAmount}
                        aria-label="Demo Loan Amount"
                        onChange={(e) => setDemoLoanAmount(Number(e.target.value))}
                        className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#14B8A6]"
                      />
                    </div>

                    {/* Rate Input Element */}
                    <div>
                      <div className="flex justify-between text-[10px] font-bold text-slate-404 mb-1 font-mono">
                        <span>Interest Rate</span>
                        <span className="text-[#14B8A6] font-mono font-bold">{demoRate}% APR</span>
                      </div>
                      <input
                        type="range"
                        min="3"
                        max="10"
                        step="0.1"
                        value={demoRate}
                        aria-label="Demo Interest Rate"
                        onChange={(e) => setDemoRate(Number(e.target.value))}
                        className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#14B8A6]"
                      />
                    </div>

                    {/* Result Line */}
                    <div className="bg-[#14B8A6]/5 border border-[#14B8A6]/20 rounded-xl p-3 flex items-center justify-between mt-2 font-mono">
                      <span className="text-[10px] font-bold text-slate-500">Monthly Payment:</span>
                      <span className="text-sm font-black text-[#14B8A6] font-mono">
                        ${Math.round(
                          demoRate === 0 
                            ? demoLoanAmount / (demoTerm * 12)
                            : (demoLoanAmount * (demoRate / 1200)) / (1 - Math.pow(1 + demoRate / 1200, -demoTerm * 12))
                        ).toLocaleString()}
                      </span>
                    </div>

                    <button
                      onClick={() => scrollToSection('calculators-catalog-section')}
                      className="w-full text-center bg-[#14B8A6] text-white text-[10px] font-black uppercase tracking-wider py-2.5 rounded-lg select-none cursor-pointer transition-colors hover:bg-[#0F766E]"
                    >
                      CALCULATE NOW &rarr;
                    </button>
                  </div>
                </div>

                {/* CARD 3: Make Better Money Decisions with Mini Chart */}
                <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_30px_rgba(20,184,166,0.08)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group">
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-[10px] font-bold text-[#14B8A6] uppercase tracking-widest font-mono">
                        SCENARIO TESTING
                      </span>
                      <span className="text-4xl">📈</span>
                    </div>

                    <h3 className="text-xl font-bold text-slate-900 mb-2 uppercase font-display tracking-tight">
                      Make Better Money Decisions
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-semibold font-mono">
                      Compare scenarios, estimate future costs, project investment growth, and understand your financial options before making important decisions.
                    </p>
                  </div>

                  {/* Micro Visual Chart Block */}
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 select-none animate-gpu">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-2 text-center font-mono">
                      Projected Investment Growth
                    </span>

                    {/* Minimal decorative SVG graph showing curve */}
                    <div className="relative h-20 w-full flex items-end pt-4">
                      <svg className="w-full h-full overflow-visible" viewBox="0 0 100 40">
                        <defs>
                          <linearGradient id="curveGrad" x1="0" y1="1" x2="0" y2="0">
                            <stop offset="0%" stopColor="#14B8A6" stopOpacity="0" />
                            <stop offset="100%" stopColor="#14B8A6" stopOpacity="0.15" />
                          </linearGradient>
                        </defs>
                        {/* Area Fill */}
                        <path
                          d="M 0 40 Q 30 38, 50 30 T 100 5 L 100 40 Z"
                          fill="url(#curveGrad)"
                        />
                        {/* Stroke Path Line */}
                        <path
                          d="M 0 40 Q 30 38, 50 30 T 100 5"
                          fill="none"
                          stroke="#14B8A6"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                        {/* Dotted threshold line */}
                        <line x1="0" y1="30" x2="100" y2="30" stroke="#cbd5e1" strokeWidth="0.5" strokeDasharray="2,2" />
                        
                        {/* Pulse dot marker */}
                        <circle cx="100" cy="5" r="3" fill="#14B8A6" />
                        <circle cx="100" cy="5" r="6" fill="#14B8A6" opacity="0.3" className="animate-ping" />
                      </svg>
                      {/* X-axis legends */}
                      <div className="absolute bottom-1 left-0 right-0 flex justify-between text-[8px] text-slate-400 font-bold px-1 uppercase font-mono">
                        <span>Year 0</span>
                        <span>Year 15</span>
                        <span>Year 30</span>
                      </div>
                    </div>

                    <div className="text-[10px] text-center text-[#0F766E] font-bold uppercase tracking-wider mt-2.5 font-mono">
                      Long-Term Wealth Planning
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </section>

          {/* 5. DYNAMIC CALCULATORS CATALOGUE AND EXPLORER PANEL GRID (The core workspace engine integration) */}
          <section id="calculators-catalog-section" className="elevated-section-container relative">
            <div className="text-center max-w-2xl mx-auto mb-12 relative">
              <span className="text-[11px] font-bold text-[#14B8A6] uppercase tracking-widest block mb-1 relative z-10">
                30+ FREE FINANCE CALCULATORS
              </span>
              <div className="relative inline-block mb-3">
                {/* Subtle blurred teal decorative highlight behind heading text only */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] max-w-[500px] h-[140%] -z-10 bg-[radial-gradient(circle,rgba(20,184,166,0.12),transparent_70%)] pointer-events-none filter blur-xl rounded-full" />
                <h2 className="text-3xl font-black text-slate-900 tracking-tight relative z-10">
                  Mortgage, Loan, Tax, Investment &amp; Retirement Calculators
                </h2>
              </div>
              <p className="text-xs text-slate-500 font-semibold leading-relaxed relative z-10">
                Use our free financial calculators to estimate mortgage payments, loan EMIs, compound interest, retirement savings, taxes, ROI, debt payoff plans, and more.
              </p>
            </div>

            {/* In-Page Quick Filters */}
            <div className="bg-white border border-slate-100 rounded-3xl p-4 shadow-sm mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
              
              {/* Category buttons as elegant tabs from the previous edit */}
              <div className="flex gap-2 overflow-x-auto max-w-full pb-1 md:pb-0 scrollbar-none justify-start w-full md:w-auto">
                {[
                  { key: 'all', label: 'All', count: finalCalculatorsList.length },
                  { key: 'investment', label: 'Investment', count: finalCalculatorsList.filter(c => c.tag === 'Investment').length },
                  { key: 'loan', label: 'Loan', count: finalCalculatorsList.filter(c => c.tag === 'Loan').length },
                  { key: 'mortgage', label: 'Mortgage', count: finalCalculatorsList.filter(c => c.tag === 'Mortgage').length },
                  { key: 'tax', label: 'Tax', count: finalCalculatorsList.filter(c => c.tag === 'Tax').length }
                ].map((cat) => {
                  const isActive = activeCategory === cat.key;
                  return (
                    <button
                      key={cat.key}
                      onClick={() => setActiveCategory(cat.key as any)}
                      className={`py-1.5 px-4 text-xs font-semibold rounded-xl transition duration-200 select-none cursor-pointer ${
                        isActive 
                          ? 'bg-[#14B8A6]/10 text-[#14B8A6] font-bold shadow-sm' 
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span className="text-[10px] font-mono opacity-60 ml-1">
                        ({cat.count})
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Minimal Search Field */}
              <div className="relative w-full md:w-64">
                <input
                  type="text"
                  placeholder="Search live engines..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-100/90 rounded-xl py-2 px-3 pl-8 outline-none focus:border-[#14B8A6] focus:bg-white transition-all"
                />
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              </div>
            </div>

            {/* MAIN CATALOGUE LIST GRID - With dynamic hover expansion and typography reveal effect */}
            {filteredList.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredList.map((calc) => (
                  <div
                    id={`calc-card-${calc.id}`}
                    key={calc.id}
                    onClick={() => handleSelectCalculator(calc.id)}
                    className="premium-calc-card group"
                  >
                    <div>
                      {/* Top Header Row of Card */}
                      <div className="flex items-center justify-between pointer-events-none">
                        <span className="card-emoji-container text-2xl select-none" role="img" aria-label="Icon">
                          {calc.emoji}
                        </span>
                        <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 bg-slate-50 px-2.5 py-1 rounded-md">
                          {calc.tag}
                        </span>
                      </div>
                      
                      {/* Body Content */}
                      <div className="mt-4 pointer-events-none">
                        <h3 className="card-title text-sm font-extrabold text-slate-800 tracking-tight">
                          {calc.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1.5 leading-relaxed min-h-[36px]">
                          {calc.desc}
                        </p>
                      </div>
                    </div>

                    {/* Bottom Trigger button styled exactly with premium lift animation */}
                    <div className="mt-6 border-t border-slate-100/60 pt-4">
                      <div className="w-full bg-[#14B8A6]/5 group-hover:bg-[#14B8A6] text-[#14B8A6] group-hover:text-white py-2.5 px-4 rounded-xl text-xs font-bold transition-all text-center flex items-center justify-center gap-1.5 duration-200">
                        Calculate {calc.name} &rarr;
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200 flex flex-col items-center">
                <p className="text-xs text-slate-500 font-bold mb-4">No calculators found matching your active keywords.</p>
                <button
                  onClick={() => { setSearchQuery(''); setActiveCategory('all'); }}
                  className="px-5 py-2 border-0 bg-[#14B8A6] text-white text-xs font-bold rounded-full cursor-pointer hover:bg-[#0F766E]"
                >
                  Reset Live Search Filters
                </button>
              </div>
            )}
          </section>

          {/* 6. FINCALC PRO AT A GLANCE SECTION */}
          <section className="elevated-section-container select-none">
            <div className="w-full text-center flex flex-col items-center">
              <ScrollRevealSection 
                label="FINCALC PRO AT A GLANCE" 
                headingLine1="Everything You Need For" 
                headingLine2="Smarter Financial Planning." 
                description="Whether you're calculating a mortgage, planning retirement, comparing investments, or estimating taxes, FinCalc Pro provides professional tools designed to help you analyze with confidence."
              />
 
              {/* Statistics Row with Premium Fintech Design */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-10 px-8 bg-white rounded-3xl border border-slate-200 max-w-5xl mx-auto shadow-[0_4px_20px_rgba(0,0,0,0.04)] mt-16">
                {/* Stat 1 */}
                <div className="p-6 hover:scale-[1.03] transition-transform duration-300 flex flex-col items-center justify-center">
                  <AnimatedStatNumber finalValue="30+" />
                  <p className="text-xs text-slate-500 font-mono font-bold uppercase tracking-wider mt-3">
                    Finance Calculators
                  </p>
                </div>
                {/* Stat 2 */}
                <div className="p-6 border-y md:border-y-0 md:border-x border-slate-200 hover:scale-[1.03] transition-transform duration-300 flex flex-col items-center justify-center">
                  <AnimatedStatNumber finalValue="100%" />
                  <p className="text-xs text-slate-500 font-mono font-bold uppercase tracking-wider mt-3">
                    Free To Use
                  </p>
                </div>
                {/* Stat 3 */}
                <div className="p-6 hover:scale-[1.03] transition-transform duration-300 flex flex-col items-center justify-center">
                  <AnimatedStatNumber finalValue="24/7" />
                  <p className="text-xs text-slate-500 font-mono font-bold uppercase tracking-wider mt-3">
                    Instant Calculations
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 7. 100% FREE FINANCIAL TOOLS SECTION */}
          <section id="pricing-plans-section" className="elevated-section-container select-none">
            <div className="w-full text-center flex flex-col items-center">
              <ScrollRevealSection 
                label="100% FREE FINANCIAL TOOLS" 
                headingLine1="Accessible Mathematical" 
                headingLine2="Engines For Everyone." 
                description="Access all 30 financial calculators with no subscription paywalls, no account creation requests, and no hidden platform charges."
              />

              {/* Three equal height visual cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12 mt-16 text-left">
                {/* Card 1 */}
                <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_30px_rgba(20,184,166,0.08)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between h-full group">
                  <div>
                    <div className="text-3xl mb-5 p-3.5 bg-[#14B8A6]/10 border border-[#14B8A6]/20 rounded-2xl w-fit">⚡</div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-[#14B8A6] transition-colors uppercase font-display tracking-tight">
                      30+ Finance Calculators
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-semibold font-mono">
                      Loans, mortgages, taxes, retirement, investments, debt payoff and more.
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-100 text-[10px] font-bold text-[#14B8A6] uppercase tracking-wider font-mono">
                    Full Suite Unlocked
                  </div>
                </div>

                {/* Card 2 */}
                <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_30px_rgba(20,184,166,0.08)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between h-full group">
                  <div>
                    <div className="text-3xl mb-5 p-3.5 bg-[#14B8A6]/10 border border-[#14B8A6]/20 rounded-2xl w-fit">🔓</div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-[#14B8A6] transition-colors uppercase font-display tracking-tight">
                      No Registration Required
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-semibold font-mono">
                      Get instant results without creating an account.
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-100 text-[10px] font-bold text-[#14B8A6] uppercase tracking-wider font-mono">
                    Instant Access
                  </div>
                </div>

                {/* Card 3 */}
                <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_30px_rgba(20,184,166,0.08)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between h-full group">
                  <div>
                    <div className="text-3xl mb-5 p-3.5 bg-[#14B8A6]/10 border border-[#14B8A6]/20 rounded-2xl w-fit">💖</div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-[#14B8A6] transition-colors uppercase font-display tracking-tight">
                      Free Forever
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-semibold font-mono">
                      Supported by advertising so everyone can access professional financial tools.
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-100 text-[10px] font-bold text-[#14B8A6] uppercase tracking-wider font-mono">
                    No Hidden Fees
                  </div>
                </div>
              </div>

              {/* Bottom CTA Button */}
              <div className="text-center">
                <button
                  onClick={() => scrollToSection('calculators-catalog-section')}
                  className="inline-flex items-center gap-2 bg-[#14B8A6] hover:bg-[#0F766E] text-white font-extrabold text-xs uppercase tracking-wider px-8 py-4 rounded-2xl transition duration-200 select-none shadow-sm cursor-pointer"
                >
                  Explore All Calculators &rarr;
                </button>
              </div>
            </div>
          </section>

          {/* 8. FINAL CALL-TO-ACTION VERTICAL BANNER */}
          <section className="elevated-section-container select-none flex flex-col items-center">
            <div className="absolute top-0 right-0 w-48 h-48 bg-[#14B8A6]/5 rounded-full pointer-events-none filter blur-2xl" />
            <div className="text-center flex flex-col items-center relative z-10">
              <span className="text-xs font-bold text-[#14B8A6] tracking-[0.2em] uppercase block mb-4">
                START CALCULATING TODAY
              </span>
              
              <div className="relative inline-block mb-4">
                {/* Subtle blurred teal decorative highlight behind heading text only */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] max-w-[500px] h-[140%] -z-10 bg-[radial-gradient(circle,rgba(20,184,166,0.12),transparent_70%)] pointer-events-none filter blur-xl rounded-full" />
                <h2 className="font-display text-[clamp(2rem,6vw,4.5rem)] font-[800] tracking-tighter leading-[0.95] text-[#0F172A] uppercase max-w-3xl relative z-10">
                  <div className="transform-gpu">Make Smarter Financial</div>
                  <div className="text-slate-400 transform-gpu">Decisions in Minutes.</div>
                </h2>
              </div>
       
              <p className="text-[#64748B] font-sans max-w-2xl text-[14px] leading-relaxed mb-8 opacity-90 font-medium font-sans">
                Access 30+ free financial calculators for loans, mortgages, investments, retirement planning, taxes, debt payoff, ROI analysis, and more. No registration required.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center w-full max-w-md">
                <button
                  onClick={() => scrollToSection('calculators-catalog-section')}
                  className="w-full bg-[#14B8A6] hover:bg-[#0F766E] border border-transparent text-white font-extrabold text-xs uppercase tracking-widest px-8 py-4 rounded-xl select-none cursor-pointer duration-300 shadow-md transform active:scale-95 transition-all"
                >
                  Explore All Calculators &rarr;
                </button>
                <button
                  onClick={() => {
                    setActiveCalculatorId('mortgage-calculator');
                    scrollToSection('calculators-catalog-section');
                  }}
                  className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-[#0F172A] font-extrabold text-xs uppercase tracking-widest px-8 py-4 rounded-xl select-none cursor-pointer duration-300 shadow-xs transform active:scale-95 transition-all"
                >
                  Mortgage Calculator &rarr;
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    ))}

      {/* Brand Footer layout */}
      <footer className="border-t border-slate-100 bg-white py-12 mt-auto print:hidden">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <p className="text-xs font-semibold text-slate-500">
            &copy; 2026 FinCalc Pro. All rights reserved.
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-6 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            <span 
              className="cursor-pointer hover:text-[#0D9488] transition-colors" 
              onClick={() => navigateTo('home')}
            >
              Home
            </span>
            <span>·</span>
            <span 
              className="cursor-pointer hover:text-[#0D9488] transition-colors" 
              onClick={() => { navigateTo('home'); setTimeout(() => scrollToSection('calculators-catalog-section'), 100); }}
            >
              Calculators
            </span>
            <span>·</span>
            <span 
              className="cursor-pointer hover:text-[#0D9488] transition-colors" 
              onClick={() => navigateTo('about')}
            >
              About Us
            </span>
            <span>·</span>
            <span 
              className="cursor-pointer hover:text-[#0D9488] transition-colors" 
              onClick={() => navigateTo('privacy')}
            >
              Privacy Policy
            </span>
            <span>·</span>
            <span 
              className="cursor-pointer hover:text-[#0D9488] transition-colors" 
              onClick={() => navigateTo('contact')}
            >
              Contact
            </span>
            <span>·</span>
            <span 
              className="cursor-pointer hover:text-[#0D9488] transition-colors text-slate-300 font-bold" 
              onClick={() => {
                const sTok = sessionStorage.getItem('adminToken');
                navigateTo(sTok ? 'admin-dashboard' : 'admin-login');
              }}
            >
              Admin Portal
            </span>
          </div>

          <p className="mt-6 max-w-3xl mx-auto text-[10px] leading-relaxed text-slate-400 font-medium">
            Disclaimer: The calculators on FinCalc Pro provide estimates for informational purposes only and do not constitute financial, tax, legal, or investment advice.
          </p>
        </div>
      </footer>
    </div>
  );
}
