import { useState, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Category, CalculatorSpec } from './types';
import { CALCULATORS } from './data/calculators';
import Header, { SUPPORTED_CURRENCIES } from './components/Header';
import CalculatorView from './components/CalculatorView';
import AboutView from './components/AboutView';
import PrivacyView from './components/PrivacyView';
import ContactView from './components/ContactView';
import AdminLoginView from './components/AdminLoginView';
import AdminPortal from './components/AdminPortal';
import OnboardingView from './components/OnboardingView';
import AuthenticatedLayout from './components/AuthenticatedLayout';
import DashboardHome from './components/DashboardHome';
import HistoryView from './components/HistoryView';
import DashboardCalculatorsView from './components/DashboardCalculatorsView';
import ProfileView from './components/ProfileView';
import FavoritesView from './components/FavoritesView';
import SettingsView from './components/SettingsView';
import HelpCenterView from './components/HelpCenterView';
import SavedCalculationsView from './components/SavedCalculationsView';
import {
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

const isAuthenticated = (): boolean => {
  return !!sessionStorage.getItem('authorizedUser');
};

const PAGE_URL_MAP: Record<string, string> = {
  'home': '/',
  'about': '/about',
  'privacy': '/privacy',
  'contact': '/contact',
  'admin-login': '/admin',
  'admin-dashboard': '/admin/dashboard',
  'dashboard': '/dashboard',
  'dashboard-calculators': '/dashboard/calculators',
  'dashboard-history': '/dashboard/history',
  'dashboard-profile': '/dashboard/profile',
  'onboarding': '/onboarding',
};

type PageName = keyof typeof PAGE_URL_MAP;

function derivePageFromPath(pathname: string): string {
  if (pathname === '/') return 'home';
  if (pathname.startsWith('/dashboard/calculators/')) return 'dashboard-calculator';
  if (pathname.startsWith('/dashboard/calculators')) return 'dashboard-calculators';
  if (pathname.startsWith('/dashboard/history')) return 'dashboard-history';
  if (pathname.startsWith('/dashboard/profile')) return 'dashboard-profile';
  if (pathname.startsWith('/dashboard')) return 'dashboard';
  if (pathname.startsWith('/onboarding')) return 'onboarding';
  if (pathname.startsWith('/about')) return 'about';
  if (pathname.startsWith('/privacy')) return 'privacy';
  if (pathname.startsWith('/contact')) return 'contact';
  if (pathname.startsWith('/admin/dashboard')) return 'admin-dashboard';
  if (pathname.startsWith('/admin')) return 'admin-login';
  return 'home';
}

function AppInner() {
  const location = useLocation();
  const navigate = useNavigate();

  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [currency, setCurrency] = useState<string>('USD');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<Category | 'all'>('all');
  const [activeCalculatorId, setActiveCalculatorId] = useState<string | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(() => sessionStorage.getItem('adminToken'));

  const [savingsYears, setSavingsYears] = useState<number>(25);
  const [loanTerm, setLoanTerm] = useState<number>(30);
  const [grossIncome, setGrossIncome] = useState<number>(95000);

  const [demoLoanAmount, setDemoLoanAmount] = useState<number>(250000);
  const [demoRate, setDemoRate] = useState<number>(6.5);
  const [demoTerm, setDemoTerm] = useState<number>(30);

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

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    'finance-investment': true,
    'loan-mortgage': true,
    'tax-other': true,
  });

  const currentPage = derivePageFromPath(location.pathname);
  const isDashboardRoute = location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/onboarding');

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

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch (err) {
      console.error('Logout API call failed:', err);
    } finally {
      sessionStorage.removeItem('authorizedUser');
      navigate('/');
    }
  };

  const handleHeaderNavigate = (page: PageName, calcId?: string | null) => {
    const url = PAGE_URL_MAP[page] || '/';
    if (page === 'dashboard-calculator' && calcId) {
      navigate(`/dashboard/calculators/${calcId}`);
    } else {
      navigate(url);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const sharedCalc = urlParams.get('calc');
    if (sharedCalc && CALCULATORS[sharedCalc]) {
      if (isAuthenticated()) {
        setActiveCalculatorId(sharedCalc);
      } else {
        sessionStorage.setItem('authRedirect', sharedCalc);
        window.location.href = '/auth/login.html';
        return;
      }
    }

    const pendingRedirect = sessionStorage.getItem('authRedirect');
    if (pendingRedirect && isAuthenticated() && CALCULATORS[pendingRedirect]) {
      sessionStorage.removeItem('authRedirect');
      setActiveCalculatorId(pendingRedirect);
    }

    recordTelemetry('view');
  }, []);

  const authCheckInFlight = useRef(false);
  const lastAuthOk = useRef<number>(0);

  useEffect(() => {
    let cancelled = false;

    const checkAuth = async () => {
      if (!isDashboardRoute) return;

      const userSession = sessionStorage.getItem('authorizedUser');
      if (!userSession) {
        if (activeCalculatorId) {
          sessionStorage.setItem('authRedirect', activeCalculatorId);
        }
        window.location.href = '/auth/login.html';
        return;
      }

      if (authCheckInFlight.current) return;
      if (Date.now() - lastAuthOk.current < 60_000) return;

      authCheckInFlight.current = true;
      try {
        const response = await fetch('/api/auth/me', { credentials: 'include' });
        if (response.ok) {
          lastAuthOk.current = Date.now();
          return;
        }

        if (response.status !== 401) return;

        const refreshRes = await fetch('/api/auth/refresh', { method: 'POST', credentials: 'include' });
        if (refreshRes.ok) {
          const retryRes = await fetch('/api/auth/me', { credentials: 'include' });
          if (retryRes.ok) {
            lastAuthOk.current = Date.now();
            return;
          }
        }

        if (!cancelled) {
          sessionStorage.removeItem('authorizedUser');
          if (activeCalculatorId) {
            sessionStorage.setItem('authRedirect', activeCalculatorId);
          }
          window.location.href = '/auth/login.html';
        }
      } catch {
      } finally {
        authCheckInFlight.current = false;
      }
    };

    checkAuth();
    return () => { cancelled = true; };
  }, [location.pathname]);

  useEffect(() => {
    if (activeCalculatorId) {
      recordTelemetry('view', activeCalculatorId);
    }
  }, [activeCalculatorId]);

  useEffect(() => {
    async function fetchSpotRates() {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 10000);
        const response = await fetch('/api/currency?from=USD', { signal: controller.signal });
        clearTimeout(timeout);
        if (response.ok) {
          const data = await response.json();
          const rates = data?.data?.rates;
          if (rates) {
            setSpotRates((prev) => ({
              ...prev,
              ...rates,
              USD: 1.0,
            }));
          }
        }
      } catch {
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

  const scrollToSection = (sectionId: string) => {
    setActiveCalculatorId(null);
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
  };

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
    const matchesCategory = activeCategory === 'all' || calc.tag.toLowerCase() === activeCategory.toLowerCase();
    const matchesSearch = searchQuery === '' ||
      calc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      calc.desc.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const requireAuthForCalculator = (calculatorId: string) => {
    if (isAuthenticated()) {
      setActiveCalculatorId(calculatorId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      sessionStorage.setItem('authRedirect', calculatorId);
      window.location.href = '/auth/login.html';
    }
  };

  const handleSelectCalculator = (id: string) => {
    requireAuthForCalculator(id);
  };

  const calculatorTitleMap = Object.entries(DASHBOARD_METADATA).reduce((acc, [id, obj]) => {
    acc[id] = obj.name;
    return acc;
  }, {} as Record<string, string>);

  const isOnLandingHome = currentPage === 'home' && !(activeCalculatorId && CALCULATORS[activeCalculatorId]);
  const isLandingWithCalculator = currentPage === 'home' && activeCalculatorId && CALCULATORS[activeCalculatorId];

  return (
    <div className="min-h-screen bg-[#F8FAF9] text-slate-950 transition-colors duration-200 flex flex-col font-sans overflow-x-hidden selection:bg-[#0D9488]/10 selection:text-[#0D9488]">
      {!isDashboardRoute && (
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
          onNavigate={handleHeaderNavigate}
          onLogout={handleLogout}
        />
      )}

      <Routes>
        <Route path="/" element={
          isLandingWithCalculator ? (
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
                  calculatorTitleMap={calculatorTitleMap}
                  onCalculate={(id) => recordTelemetry('calculate', id)}
                />
              </div>
            </div>
          ) : (
            <LandingPage
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              activeCategory={activeCategory}
              setActiveCategory={setActiveCategory}
              scrollToSection={scrollToSection}
              filteredList={filteredList}
              finalCalculatorsList={finalCalculatorsList}
              handleSelectCalculator={handleSelectCalculator}
              requireAuthForCalculator={requireAuthForCalculator}
              savingsYears={savingsYears}
              setSavingsYears={setSavingsYears}
              loanTerm={loanTerm}
              setLoanTerm={setLoanTerm}
              grossIncome={grossIncome}
              setGrossIncome={setGrossIncome}
              demoLoanAmount={demoLoanAmount}
              setDemoLoanAmount={setDemoLoanAmount}
              demoRate={demoRate}
              setDemoRate={setDemoRate}
              demoTerm={demoTerm}
            />
          )
        } />
        <Route path="/about" element={
          <div className="flex-grow w-full max-w-7xl mx-auto px-6 py-10 font-sans">
            <AboutView
              onBack={() => navigate('/')}
              onNavigateToCalculator={(id) => navigate('/')}
            />
          </div>
        } />
        <Route path="/privacy" element={
          <div className="flex-grow w-full max-w-7xl mx-auto px-6 py-10 font-sans">
            <PrivacyView onBack={() => navigate('/')} />
          </div>
        } />
        <Route path="/contact" element={
          <div className="flex-grow w-full max-w-7xl mx-auto px-6 py-10 font-sans">
            <ContactView onBack={() => navigate('/')} />
          </div>
        } />
        <Route path="/onboarding" element={
          <div className="flex-grow w-full max-w-7xl mx-auto px-6 py-10 font-sans">
            <OnboardingView
              onBack={() => navigate('/')}
              onComplete={(userCurrency) => {
                setCurrency(userCurrency);
                localStorage.setItem('fincalc_currency', userCurrency);
                const pendingRedirect = sessionStorage.getItem('authRedirect');
                if (pendingRedirect && CALCULATORS[pendingRedirect]) {
                  sessionStorage.removeItem('authRedirect');
                  window.location.href = '/?calc=' + pendingRedirect;
                } else {
                  navigate('/dashboard');
                }
              }}
            />
          </div>
        } />
        <Route path="/admin" element={
          <div className="flex-grow w-full max-w-7xl mx-auto px-6 py-10 font-sans">
            <AdminLoginView
              onBack={() => navigate('/')}
              onLoginSuccess={(tok) => {
                sessionStorage.setItem('adminToken', tok);
                setAdminToken(tok);
                navigate('/admin/dashboard');
              }}
            />
          </div>
        } />
        <Route path="/admin/dashboard" element={
          <div className="flex-grow w-full max-w-7xl mx-auto px-6 py-10 font-sans">
            <AdminDashboardView
              token={adminToken || ''}
              onLogout={() => {
                sessionStorage.removeItem('adminToken');
                setAdminToken(null);
                navigate('/');
              }}
            />
          </div>
        } />
        <Route path="/dashboard" element={
          <AuthenticatedLayout onLogout={handleLogout} />
        }>
          <Route index element={
            <DashboardHome onSelectCalculator={(id) => navigate(`/dashboard/calculators/${id}`)} />
          } />
          <Route path="calculators" element={
            <div className="flex-grow w-full max-w-7xl mx-auto font-sans">
              <DashboardCalculatorsView
                onBack={() => navigate('/dashboard')}
                onSelectCalculator={(id) => navigate(`/dashboard/calculators/${id}`)}
              />
            </div>
          } />
          <Route path="calculators/:calculatorId" element={
            <DashboardCalculatorRoute
              currency={currency}
              getCurrencySymbol={getCurrencySymbol}
              calculatorTitleMap={calculatorTitleMap}
              recordTelemetry={recordTelemetry}
            />
          } />
          <Route path="history" element={
            <div className="flex-grow w-full max-w-7xl mx-auto font-sans">
              <HistoryView
                onBack={() => navigate('/dashboard')}
                onSelectCalculator={(id) => navigate(`/dashboard/calculators/${id}`)}
              />
            </div>
          } />
          <Route path="profile" element={
            <div className="flex-grow w-full max-w-7xl mx-auto font-sans">
              <ProfileView
                onBack={() => navigate('/dashboard')}
              />
            </div>
          } />
          <Route path="favorites" element={
            <div className="flex-grow w-full max-w-7xl mx-auto font-sans">
              <FavoritesView onBack={() => navigate('/dashboard')} />
            </div>
          } />
          <Route path="saved" element={
            <div className="flex-grow w-full max-w-7xl mx-auto font-sans">
              <SavedCalculationsView onBack={() => navigate('/dashboard')} />
            </div>
          } />
          <Route path="settings" element={
            <div className="flex-grow w-full max-w-7xl mx-auto font-sans">
              <SettingsView onBack={() => navigate('/dashboard')} />
            </div>
          } />
          <Route path="help" element={
            <div className="flex-grow w-full max-w-7xl mx-auto font-sans">
              <HelpCenterView onBack={() => navigate('/dashboard')} />
            </div>
          } />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {!isDashboardRoute && (
        <footer className="border-t border-slate-100 bg-white py-12 mt-auto print:hidden">
          <div className="mx-auto max-w-7xl px-6 text-center">
            <p className="text-xs font-semibold text-slate-500">
              &copy; 2026 CalcCommand. All rights reserved.
            </p>

            <div className="mt-4 flex flex-wrap justify-center gap-6 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              <span
                className="cursor-pointer hover:text-[#0D9488] transition-colors"
                onClick={() => navigate('/')}
              >
                Home
              </span>
              <span>·</span>
              <span
                className="cursor-pointer hover:text-[#0D9488] transition-colors"
                onClick={() => { navigate('/'); setTimeout(() => scrollToSection('calculators-catalog-section'), 100); }}
              >
                Calculators
              </span>
              <span>·</span>
              <span
                className="cursor-pointer hover:text-[#0D9488] transition-colors"
                onClick={() => navigate('/about')}
              >
                About Us
              </span>
              <span>·</span>
              <span
                className="cursor-pointer hover:text-[#0D9488] transition-colors"
                onClick={() => navigate('/privacy')}
              >
                Privacy Policy
              </span>
              <span>·</span>
              <span
                className="cursor-pointer hover:text-[#0D9488] transition-colors"
                onClick={() => navigate('/contact')}
              >
                Contact
              </span>
              <span>·</span>
              <span
                className="cursor-pointer hover:text-[#0D9488] transition-colors text-slate-300 font-bold"
                onClick={() => {
                  const sTok = sessionStorage.getItem('adminToken');
                  navigate(sTok ? '/admin/dashboard' : '/admin');
                }}
              >
                Admin Portal
              </span>
            </div>

            <p className="mt-6 max-w-3xl mx-auto text-[10px] leading-relaxed text-slate-400 font-medium">
              Disclaimer: The calculators on CalcCommand provide estimates for informational purposes only and do not constitute financial, tax, legal, or investment advice.
            </p>
          </div>
        </footer>
      )}
    </div>
  );
}

function DashboardCalculatorRoute({
  currency,
  getCurrencySymbol,
  calculatorTitleMap,
  recordTelemetry,
}: {
  currency: string;
  getCurrencySymbol: () => string;
  calculatorTitleMap: Record<string, string>;
  recordTelemetry: (type: 'view' | 'calculate', toolId?: string) => Promise<void>;
}) {
  const { calculatorId } = useParams();
  const navigate = useNavigate();

  if (!calculatorId || !CALCULATORS[calculatorId]) {
    return <Navigate to="/dashboard/calculators" replace />;
  }

  return (
    <div className="flex-grow w-full max-w-7xl mx-auto px-6 py-10">
      <div className="max-w-6xl mx-auto rounded-3xl border border-slate-100 bg-white overflow-hidden shadow-sm">
        <CalculatorView
          spec={CALCULATORS[calculatorId]}
          currencySymbol={getCurrencySymbol()}
          currencyCode={currency}
          onBack={() => {
            navigate('/dashboard/calculators');
          }}
          onSelectCalculator={(id) => navigate(`/dashboard/calculators/${id}`)}
          calculatorTitleMap={calculatorTitleMap}
          onCalculate={(id) => recordTelemetry('calculate', id)}
        />
      </div>
    </div>
  );
}

interface LandingPageProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  activeCategory: Category | 'all';
  setActiveCategory: (c: Category | 'all') => void;
  scrollToSection: (id: string) => void;
  filteredList: Array<{ id: string; category: Category; name: string; desc: string; tag: string; emoji: string }>;
  finalCalculatorsList: Array<{ id: string; category: Category; name: string; desc: string; tag: string; emoji: string }>;
  handleSelectCalculator: (id: string) => void;
  requireAuthForCalculator: (id: string) => void;
  savingsYears: number;
  setSavingsYears: (n: number) => void;
  loanTerm: number;
  setLoanTerm: (n: number) => void;
  grossIncome: number;
  setGrossIncome: (n: number) => void;
  demoLoanAmount: number;
  setDemoLoanAmount: (n: number) => void;
  demoRate: number;
  setDemoRate: (n: number) => void;
  demoTerm: number;
}

function LandingPage({
  searchQuery,
  setSearchQuery,
  activeCategory,
  setActiveCategory,
  scrollToSection,
  filteredList,
  finalCalculatorsList,
  handleSelectCalculator,
  requireAuthForCalculator,
  savingsYears,
  setSavingsYears,
  loanTerm,
  setLoanTerm,
  grossIncome,
  setGrossIncome,
  demoLoanAmount,
  setDemoLoanAmount,
  demoRate,
  setDemoRate,
  demoTerm,
}: LandingPageProps) {
  return (
    <div className="flex flex-col bg-white text-slate-800 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        {/* 1. HERO — Vercel-inspired centered layout */}
        <section className="elevated-section-container relative flex flex-col items-center text-center select-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-[#14B8A6]/[0.04] rounded-full blur-[100px] pointer-events-none -z-10" />

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
            className="font-sans text-[clamp(2.5rem,6vw,4.5rem)] font-[700] leading-[1.1] tracking-tight max-w-[800px]"
          >
            <span className="block" style={{ color: '#1F2937' }}>The Smartest Way to</span>
            <span
              className="block"
              style={{
                background: 'linear-gradient(90deg, #14B8A6 0%, #6B7280 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Calculate Your Finances
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
            className="mt-6 text-base md:text-lg text-slate-500 font-normal max-w-[560px] leading-relaxed"
          >
            Stop using messy spreadsheets. Access institutional-grade financial modeling tools designed for humans. Simple, fast, and 100% free.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
            className="mt-10 w-full max-w-[560px] relative"
          >
            <div className="relative group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5 transition-colors duration-200 group-focus-within:text-[#14B8A6]" />
              <input
                type="text"
                placeholder="Search calculators (e.g. 'Mortgage', 'Compound Interest')..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={(e) => {
                  e.currentTarget.parentElement?.classList.add('ring-2', 'ring-[#14B8A6]/20');
                }}
                onBlur={(e) => {
                  e.currentTarget.parentElement?.classList.remove('ring-2', 'ring-[#14B8A6]/20');
                }}
                className="w-full h-14 bg-white text-[15px] font-normal text-slate-800 pl-14 pr-6 rounded-2xl border border-slate-200 focus:border-[#14B8A6] transition-all duration-200 outline-none shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_20px_rgba(0,0,0,0.06)]"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.52 }}
            className="mt-6 flex flex-col sm:flex-row items-center gap-3"
          >
            <button
              onClick={() => scrollToSection('calculators-catalog-section')}
              className="h-11 px-7 bg-[#14B8A6] hover:bg-[#0f766e] text-white text-sm font-semibold rounded-xl transition-all duration-200 active:scale-[0.97] cursor-pointer shadow-[0_2px_8px_rgba(20,184,166,0.25)] hover:shadow-[0_4px_16px_rgba(20,184,166,0.35)]"
            >
              Explore All 30 Calculators
            </button>
            <button
              onClick={() => {
                setSearchQuery('');
                requireAuthForCalculator('mortgage-calculator');
              }}
              className="h-11 px-7 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold rounded-xl border border-slate-200 transition-all duration-200 active:scale-[0.97] cursor-pointer flex items-center gap-2"
            >
              <Calculator className="w-4 h-4" />
              Try: Mortgage Calculator
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.64 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-2"
          >
            {([
              { label: 'Basic', cat: 'basic' },
              { label: 'Investment', cat: 'investment' },
              { label: 'Loans', cat: 'loan' },
              { label: 'Mortgage', cat: 'mortgage' },
              { label: 'Tax', cat: 'tax' },
            ] as const).map(({ label, cat }) => (
              <button
                key={cat}
                onClick={() => {
                  setActiveCategory(cat);
                  scrollToSection('calculators-catalog-section');
                }}
                className={`px-4 py-2 text-xs font-semibold rounded-full border transition-all duration-200 cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-[#14B8A6] text-white border-transparent shadow-sm'
                    : 'bg-white text-slate-500 border-slate-200 hover:border-[#14B8A6]/40 hover:text-[#14B8A6]'
                }`}
              >
                {label}
              </button>
            ))}
            <button
              onClick={() => {
                setActiveCategory('all');
                scrollToSection('calculators-catalog-section');
              }}
              className={`px-4 py-2 text-xs font-semibold rounded-full border transition-all duration-200 cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-slate-900 text-white border-transparent shadow-sm'
                  : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300 hover:text-slate-700'
              }`}
            >
              All ({Object.keys(CALCULATORS).length})
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1 }}
            className="mt-14 flex flex-col items-center gap-2"
          >
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] font-mono">
              Scroll to explore
            </span>
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ChevronDown className="w-4 h-4 text-slate-300" />
            </motion.div>
          </motion.div>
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

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              <div
                onClick={() => scrollToSection('calculators-catalog-section')}
                className="bg-transparent hover:opacity-85 transition-opacity cursor-pointer flex flex-col justify-between h-full py-4 group"
              >
                <div>
                  <div className="text-3xl mb-5">
                    🏦
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2 group-hover:text-[#14B8A6] transition-colors uppercase tracking-tight">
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

              <div
                onClick={() => scrollToSection('calculators-catalog-section')}
                className="bg-transparent hover:opacity-85 transition-opacity cursor-pointer flex flex-col justify-between h-full py-4 group"
              >
                <div>
                  <div className="text-3xl mb-5">
                    📈
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2 group-hover:text-[#14B8A6] transition-colors uppercase tracking-tight">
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

              <div
                onClick={() => scrollToSection('calculators-catalog-section')}
                className="bg-transparent hover:opacity-85 transition-opacity cursor-pointer flex flex-col justify-between h-full py-4 group"
              >
                <div>
                  <div className="text-3xl mb-5">
                    🧾
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2 group-hover:text-[#14B8A6] transition-colors uppercase tracking-tight">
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

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

              <div className="bg-transparent flex flex-col justify-between group py-4">
                <div>
                  <div className="text-3xl mb-4">📈</div>
                  <h3 className="text-base font-bold text-slate-900 mb-2 uppercase tracking-tight">Investment &amp; Retirement Planning</h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-semibold mb-4 font-mono">
                    Estimate compound growth, retirement savings, ROI, and long-term wealth projections with powerful investment calculators.
                  </p>
                </div>

                <div className="mt-6 select-none animate-gpu border-t border-slate-100/50 pt-4">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-3 font-mono">
                    Compound Interest Sandbox
                  </span>
                  <div className="flex justify-between items-baseline mb-4">
                    <span className="text-xs font-bold text-slate-400 font-mono">Projected Balance:</span>
                    <span className="text-sm font-bold text-[#14B8A6] font-mono">
                      ${Math.round(10000 * Math.pow(1.07, savingsYears) + 250 * 12 * (Math.pow(1.07, savingsYears) - 1) / 0.07).toLocaleString()}
                    </span>
                  </div>

                  <div>
                    <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-2 font-mono">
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
                  <div className="mt-4 text-[9px] text-slate-400 font-bold tracking-wide font-mono leading-relaxed flex justify-between">
                    <span>$10,000 principal</span>
                    <span>$250/mo deposit</span>
                    <span>7% APR</span>
                  </div>
                </div>
              </div>

              <div className="bg-transparent flex flex-col justify-between group py-4">
                <div>
                  <div className="text-3xl mb-4">🏦</div>
                  <h3 className="text-base font-bold text-slate-900 mb-2 uppercase tracking-tight">Loan &amp; Mortgage Calculators</h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-semibold mb-4 font-mono">
                    Calculate monthly payments, amortization schedules, mortgage costs, interest expenses, and payoff timelines instantly.
                  </p>
                </div>

                <div className="mt-6 select-none animate-gpu border-t border-slate-100/50 pt-4">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-3 font-mono">
                    Mortgage Installment Sandbox
                  </span>
                  <div className="flex justify-between items-baseline mb-4">
                    <span className="text-xs font-bold text-slate-400 font-mono">Monthly EMI Quote:</span>
                    <span className="text-sm font-bold text-[#14B8A6] font-mono">
                      ${Math.round((200000 * (0.06 / 12) * Math.pow(1 + (0.06 / 12), loanTerm * 12)) / (Math.pow(1 + (0.06 / 12), loanTerm * 12) - 1)).toLocaleString()}/mo
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mb-3 font-mono">
                    {[15, 20, 30].map((t) => (
                      <button
                        key={t}
                        onClick={() => setLoanTerm(t)}
                        className={`text-[10px] font-bold py-2 rounded-lg border transition-all cursor-pointer ${
                          loanTerm === t
                            ? 'bg-[#14B8A6] text-white border-transparent shadow-sm font-black'
                            : 'bg-transparent border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {t}Y Term
                      </button>
                    ))}
                  </div>
                  <div className="text-[9px] text-slate-400 font-bold tracking-wide font-mono leading-relaxed flex justify-between">
                    <span>$200,000 Loan</span>
                    <span>Fixed Interest: 6% APR</span>
                  </div>
                </div>
              </div>

              <div className="bg-transparent flex flex-col justify-between group py-4">
                <div>
                  <div className="text-3xl mb-4">🧾</div>
                  <h3 className="text-base font-bold text-slate-900 mb-2 uppercase tracking-tight">Tax &amp; Income Calculators</h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-semibold mb-4 font-mono">
                    Estimate income tax, take-home pay, capital gains tax, self-employment tax, and other financial obligations accurately.
                  </p>
                </div>

                <div className="mt-6 select-none animate-gpu border-t border-slate-100/50 pt-4">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2 font-mono">
                    Take-Home Pay Sandbox
                  </span>
                  <div className="flex justify-between items-baseline mb-3">
                    <span className="text-xs font-bold text-slate-400 font-mono">Est. Take-Home Pay:</span>
                    <span className="text-sm font-bold text-[#14B8A6] font-mono">
                      ${Math.round(grossIncome * (1 - 0.2765)).toLocaleString()}/yr
                    </span>
                  </div>

                  <div>
                    <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-2 font-mono">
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
                  <div className="mt-4 text-[9px] text-slate-400 font-bold tracking-wide font-mono leading-relaxed flex justify-between">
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
            <div className="text-center max-w-2xl mx-auto mb-16">
              <ScrollRevealSection
                label="WHY FINCALC PRO"
                headingLine1="Why Millions Trust Our"
                headingLine2="Calculators Daily."
                description="Access all 30 finance calculators with zero fees, industrial accuracy, and clean documentation tables."
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

              <div className="bg-transparent py-4 flex flex-col justify-between group">
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-[10px] font-bold text-[#14B8A6] bg-[#14B8A6]/10 px-3 py-1 rounded-full uppercase tracking-wide">
                      ✓ FREE TO USE
                    </span>
                    <span className="text-4xl">💰</span>
                  </div>

                  <div className="text-6xl font-bold text-[#14B8A6] tracking-tight font-sans mb-3">
                    30+
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-3 uppercase tracking-tight">
                    Finance Calculators
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-semibold font-mono">
                    From mortgages and loans to retirement, taxes, investments and debt payoff, every calculator is designed to provide fast and reliable financial estimates.
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap gap-2">
                  {['Loans', 'Taxes', 'Investments', 'Mortgage', 'Amortization', 'ROI'].map((item) => (
                    <span key={item} className="text-[10px] font-bold text-[#14B8A6] bg-[#14B8A6]/5 py-1 px-2.5 rounded-lg border border-[#14B8A6]/15 font-mono">
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-transparent py-4 flex flex-col justify-between group">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[10px] font-bold text-[#14B8A6] uppercase tracking-widest font-mono">
                      REAL-TIME CALCULATIONS
                    </span>
                    <span className="text-4xl">🏦</span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 mb-2 uppercase tracking-tight">
                    Accurate Financial Formulas
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-semibold font-mono">
                    Every calculator uses industry-standard financial formulas including amortization, compound interest, ROI, tax estimation, and retirement planning methodologies.
                  </p>
                </div>

                <div className="mt-6 select-none animate-gpu animate-fadeIn border-t border-slate-100/50 pt-4 space-y-4">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block text-center pb-2 font-mono border-b border-slate-100/50">
                    Live Formula Tester
                  </span>

                  <div>
                    <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-1 font-mono">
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

                  <div>
                    <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-1 font-mono">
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

                  <div className="flex items-center justify-between py-2 border-b border-slate-100/50 font-mono">
                    <span className="text-[10px] font-bold text-slate-500">Monthly Payment:</span>
                    <span className="text-sm font-bold text-[#14B8A6] font-mono">
                      ${Math.round(
                        demoRate === 0
                          ? demoLoanAmount / (demoTerm * 12)
                          : (demoLoanAmount * (demoRate / 1200)) / (1 - Math.pow(1 + demoRate / 1200, -demoTerm * 12))
                      ).toLocaleString()}
                    </span>
                  </div>

                  <button
                    onClick={() => scrollToSection('calculators-catalog-section')}
                    className="w-full text-center bg-[#14B8A6] text-white text-[10px] font-bold uppercase tracking-wider py-2.5 rounded-lg select-none cursor-pointer transition-colors hover:bg-[#0F766E]"
                  >
                    CALCULATE NOW &rarr;
                  </button>
                </div>
              </div>

              <div className="bg-transparent py-4 flex flex-col justify-between group">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[10px] font-bold text-[#14B8A6] uppercase tracking-widest font-mono">
                      SCENARIO TESTING
                    </span>
                    <span className="text-4xl">📈</span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 mb-2 uppercase tracking-tight">
                    Make Better Money Decisions
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-semibold font-mono">
                    Compare scenarios, estimate future costs, project investment growth, and understand your financial options before making important decisions.
                  </p>
                </div>

                <div className="mt-6 select-none animate-gpu border-t border-slate-100/50 pt-4">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-3 text-center font-mono">
                    Projected Investment Growth
                  </span>

                  <div className="relative h-20 w-full flex items-end pt-4">
                    <svg className="w-full h-full overflow-visible" viewBox="0 0 100 40">
                      <defs>
                        <linearGradient id="curveGrad" x1="0" y1="1" x2="0" y2="0">
                          <stop offset="0%" stopColor="#14B8A6" stopOpacity="0" />
                          <stop offset="100%" stopColor="#14B8A6" stopOpacity="0.15" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 0 40 Q 30 38, 50 30 T 100 5 L 100 40 Z"
                        fill="url(#curveGrad)"
                      />
                      <path
                        d="M 0 40 Q 30 38, 50 30 T 100 5"
                        fill="none"
                        stroke="#14B8A6"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <line x1="0" y1="30" x2="100" y2="30" stroke="#cbd5e1" strokeWidth="0.5" strokeDasharray="2,2" />

                      <circle cx="100" cy="5" r="3" fill="#14B8A6" />
                      <circle cx="100" cy="5" r="6" fill="#14B8A6" opacity="0.3" className="animate-ping" />
                    </svg>
                    <div className="absolute bottom-1 left-0 right-0 flex justify-between text-[8px] text-slate-400 font-bold px-1 uppercase font-mono">
                      <span>Year 0</span>
                      <span>Year 15</span>
                      <span>Year 30</span>
                    </div>
                  </div>

                  <div className="text-[10px] text-center text-[#14B8A6] font-bold uppercase tracking-wider mt-3 font-mono">
                    Long-Term Wealth Planning
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* 5. DYNAMIC CALCULATORS CATALOGUE AND EXPLORER PANEL GRID */}
        <section id="calculators-catalog-section" className="elevated-section-container relative">
          <div className="text-center max-w-2xl mx-auto mb-12 relative">
            <span className="text-[11px] font-bold text-[#14B8A6] uppercase tracking-widest block mb-1 relative z-10">
              30+ FREE FINANCE CALCULATORS
            </span>
            <div className="relative inline-block mb-3">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] max-w-[500px] h-[140%] -z-10 bg-[radial-gradient(circle,rgba(20,184,166,0.12),transparent_70%)] pointer-events-none filter blur-xl rounded-full" />
              <h2 className="text-3xl font-bold text-slate-900 tracking-tight relative z-10 uppercase">
                Mortgage, Loan, Tax, Investment &amp; Retirement Calculators
              </h2>
            </div>
            <p className="text-xs text-slate-500 font-semibold leading-relaxed relative z-10">
              Use our free financial calculators to estimate mortgage payments, loan EMIs, compound interest, retirement savings, taxes, ROI, debt payoff plans, and more.
            </p>
          </div>

          <div className="border-b border-slate-200/60 pb-4 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">

            <div className="flex gap-4 overflow-x-auto max-w-full pb-1 md:pb-0 scrollbar-none justify-start w-full md:w-auto font-mono">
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
                    className={`py-1 px-1 text-xs font-bold transition duration-200 select-none cursor-pointer ${
                      isActive
                        ? 'text-[#14B8A6] border-b-2 border-[#14B8A6]'
                        : 'text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span className="text-[10px] opacity-60 ml-1">
                      ({cat.count})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-64">
              <input
                type="text"
                placeholder="Search live engines..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs font-medium text-slate-800 bg-slate-50/50 border border-slate-200/60 rounded-lg py-2 px-3 pl-8 outline-none focus:border-[#14B8A6] focus:bg-white transition-all"
              />
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            </div>
          </div>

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
                    <div className="flex items-center justify-between pointer-events-none">
                      <span className="card-emoji-container text-2xl select-none" role="img" aria-label="Icon">
                        {calc.emoji}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 font-mono">
                        {calc.tag}
                      </span>
                    </div>

                    <div className="mt-4 pointer-events-none">
                      <h3 className="card-title text-sm font-bold text-slate-800 tracking-tight">
                        {calc.name}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1.5 leading-relaxed min-h-[36px] font-mono font-semibold">
                        {calc.desc}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-3 border-t border-slate-100/40 flex items-center">
                    <span className="text-xs font-bold text-[#14B8A6] group-hover:text-[#0f766e] transition-colors flex items-center gap-1 font-mono">
                      Open Engine &rarr;
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-transparent border border-dashed border-slate-200 flex flex-col items-center">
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
              description="Whether you're calculating a mortgage, planning retirement, comparing investments, or estimating taxes, CalcCommand provides professional tools designed to help you analyze with confidence."
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-10 px-8 bg-transparent max-w-5xl mx-auto mt-16 border-t border-b border-slate-200/50 w-full">
              <div className="p-6 hover:scale-[1.03] transition-transform duration-300 flex flex-col items-center justify-center">
                <AnimatedStatNumber finalValue="30+" />
                <p className="text-xs text-slate-500 font-mono font-bold uppercase tracking-wider mt-3">
                  Finance Calculators
                </p>
              </div>
              <div className="p-6 border-y md:border-y-0 md:border-x border-slate-200/50 hover:scale-[1.03] transition-transform duration-300 flex flex-col items-center justify-center">
                <AnimatedStatNumber finalValue="100%" />
                <p className="text-xs text-slate-500 font-mono font-bold uppercase tracking-wider mt-3">
                  Free To Use
                </p>
              </div>
              <div className="p-6 hover:scale-[1.03] transition-transform duration-300 flex flex-col items-center justify-center">
                <AnimatedStatNumber finalValue="24/7" />
                <p className="text-xs text-slate-500 font-mono font-bold uppercase tracking-wider mt-3">
                  Instant Projections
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

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12 mt-16 text-left">
              <div className="bg-transparent py-4 transition-all duration-300 flex flex-col justify-between h-full group">
                <div>
                  <div className="text-3xl mb-5">⚡</div>
                  <h3 className="text-base font-bold text-slate-900 mb-2 uppercase tracking-tight">
                    30+ Finance Calculators
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-semibold font-mono">
                    Loans, mortgages, taxes, retirement, investments, debt payoff and more.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100/50 text-[10px] font-bold text-[#14B8A6] uppercase tracking-wider font-mono">
                  Full Suite Unlocked
                </div>
              </div>

              <div className="bg-transparent py-4 transition-all duration-300 flex flex-col justify-between h-full group">
                <div>
                  <div className="text-3xl mb-5">🔓</div>
                  <h3 className="text-base font-bold text-slate-900 mb-2 uppercase tracking-tight">
                    No Registration Required
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-semibold font-mono">
                    Get instant results without creating an account.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100/50 text-[10px] font-bold text-[#14B8A6] uppercase tracking-wider font-mono">
                  Instant Access
                </div>
              </div>

              <div className="bg-transparent py-4 transition-all duration-300 flex flex-col justify-between h-full group">
                <div>
                  <div className="text-3xl mb-5">💖</div>
                  <h3 className="text-base font-bold text-slate-900 mb-2 uppercase tracking-tight">
                    Free Forever
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-semibold font-mono">
                    Supported by advertising so everyone can access professional financial tools.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100/50 text-[10px] font-bold text-[#14B8A6] uppercase tracking-wider font-mono">
                  No Hidden Fees
                </div>
              </div>
            </div>

            <div className="text-center">
              <button
                onClick={() => scrollToSection('calculators-catalog-section')}
                className="inline-flex items-center gap-2 bg-[#14B8A6] hover:bg-[#0F766E] text-white font-bold text-xs uppercase tracking-wider px-8 py-3.5 rounded-lg transition duration-200 select-none cursor-pointer"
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
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] max-w-[500px] h-[140%] -z-10 bg-[radial-gradient(circle,rgba(20,184,166,0.12),transparent_70%)] pointer-events-none filter blur-xl rounded-full" />
              <h2 className="font-display text-[clamp(2rem,6vw,4.5rem)] font-[700] tracking-tighter leading-[0.95] text-[#0F172A] uppercase max-w-3xl relative z-10">
                <div className="transform-gpu">Make Smarter Financial</div>
                <div className="text-slate-400 transform-gpu">Decisions in Minutes.</div>
              </h2>
            </div>

            <p className="text-[#64748B] font-sans max-w-2xl text-[14px] leading-relaxed mb-8 opacity-90 font-medium font-sans">
              Access 30+ free financial calculators for loans, mortgages, investments, retirement planning, taxes, debt payoff, ROI analysis, and more. No registration required.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center w-full max-w-md font-mono">
              <button
                onClick={() => scrollToSection('calculators-catalog-section')}
                className="w-full bg-[#14B8A6] hover:bg-[#0F766E] border border-transparent text-white font-bold text-xs uppercase tracking-widest px-8 py-3.5 rounded-lg select-none cursor-pointer duration-300 transform active:scale-95 transition-all"
              >
                Explore All Calculators &rarr;
              </button>
              <button
                onClick={() => {
                  requireAuthForCalculator('mortgage-calculator');
                }}
                className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-[#0F172A] font-bold text-xs uppercase tracking-widest px-8 py-3.5 rounded-lg select-none cursor-pointer duration-300 transform active:scale-95 transition-all"
              >
                Mortgage Calculator &rarr;
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppInner />
    </BrowserRouter>
  );
}
