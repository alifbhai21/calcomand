import { useState, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Calculator as CalculatorIcon, Landmark, TrendingUp, ScrollText } from 'lucide-react';
import { Category, CalculatorSpec } from './types';
import { CALCULATORS } from './data/calculators';
import Header, { SUPPORTED_CURRENCIES } from './components/Header';
import CalculatorView from './components/CalculatorView';
import AboutView from './components/AboutView';
import PrivacyView from './components/PrivacyView';
import ContactView from './components/ContactView';
import AdminLoginView from './components/AdminLoginView';
import AdminDashboardView from './components/AdminDashboardView';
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
import LoginView from './components/LoginView';
import SignupView from './components/SignupView';
import { AuthProvider, useAuth, isAuthenticated } from './auth/AuthContext';
import {
  CalculatorCard, CategoryTabs, SearchField, EmptyState, Stagger, StaggerItem,
} from './components/calculator';

const CATEGORY_ORDER: Array<Category> = ['basic', 'investment', 'loan', 'mortgage', 'tax'];
const CATEGORY_HEADINGS: Record<string, string> = {
  basic: 'Basic & Everyday',
  investment: 'Investments & Savings',
  loan: 'Loans',
  mortgage: 'Mortgage',
  tax: 'Tax & Income',
};

const POPULAR_PICKS = ['mortgage-calculator', 'loan-emi-calculator', 'compound-interest-calculator', 'income-tax-calculator'];

const PAGE_URL_MAP: Record<string, string> = {
  'home': '/',
  'about': '/about',
  'privacy': '/privacy',
  'contact': '/contact',
  'admin-login': '/admin',
  'admin-dashboard': '/admin/dashboard',
  'dashboard': '/dashboard',
  'dashboard-calculators': '/dashboard/calculators',
  'dashboard-calculator': '/dashboard/calculators',
  'dashboard-history': '/dashboard/history',
  'dashboard-profile': '/dashboard/profile',
  'onboarding': '/onboarding',
};

type PageName = keyof typeof PAGE_URL_MAP;

function derivePageFromPath(pathname: string): string {
  if (pathname === '/') return 'home';
  if (pathname.startsWith('/login')) return 'login';
  if (pathname.startsWith('/signup')) return 'signup';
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

function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-[var(--radius-key)] focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--text-on-accent)]"
    >
      Skip to main content
    </a>
  );
}

function AppInner() {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();

  const [darkMode] = useState<boolean>(false);
  const [currency, setCurrency] = useState<string>('USD');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeCalculatorId, setActiveCalculatorId] = useState<string | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(() => sessionStorage.getItem('adminToken'));

  const [spotRates, setSpotRates] = useState<Record<string, number>>({
    USD: 1.0, EUR: 0.92, GBP: 0.78, JPY: 156.4, INR: 83.5,
    CAD: 1.36, AUD: 1.51, CHF: 0.89, CNY: 7.24, BRL: 5.25, SGD: 1.34,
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
    } catch {}
  };

  /* Logout returns the user to a fully usable guest state.
     On public pages they stay exactly where they are; on account pages
     they land on the homepage where every calculator remains available. */
  const handleLogout = async () => {
    await signOut();
    if (isDashboardRoute) navigate('/');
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

  /* Deep links (?calc=id) open instantly for EVERYONE — guests included.
     No authentication check, no redirect, no interruption. */
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const sharedCalc = urlParams.get('calc');
    if (sharedCalc && CALCULATORS[sharedCalc]) {
      setActiveCalculatorId(sharedCalc);
    } else {
      // A logged-in user returning from login with a pending calculator
      const pendingRedirect = sessionStorage.getItem('authRedirect');
      if (pendingRedirect && isAuthenticated() && CALCULATORS[pendingRedirect]) {
        sessionStorage.removeItem('authRedirect');
        setActiveCalculatorId(pendingRedirect);
      }
    }
    recordTelemetry('view');
  }, []);

  const authCheckInFlight = useRef(false);
  const lastAuthOk = useRef<number>(0);

  /* Only ACCOUNT routes verify sessions. Calculator pages never touch this. */
  useEffect(() => {
    let cancelled = false;
    const checkAuth = async () => {
      if (!isDashboardRoute) return;
      const userSession = sessionStorage.getItem('authorizedUser');
      if (!userSession) {
        navigate('/login');
        return;
      }
      if (authCheckInFlight.current) return;
      if (Date.now() - lastAuthOk.current < 60_000) return;
      authCheckInFlight.current = true;
      try {
        const response = await fetch('/api/auth/me', { credentials: 'include' });
        if (response.ok) {
          lastAuthOk.current = Date.now();
          try {
            const data = await response.json();
            if (data.success && data.user) {
              const userStr = sessionStorage.getItem('authorizedUser');
              if (userStr) {
                const userObj = JSON.parse(userStr);
                let changed = false;
                if (data.user.profilePhoto && userObj.profilePhoto !== data.user.profilePhoto) { userObj.profilePhoto = data.user.profilePhoto; changed = true; }
                if (data.user.fullName && userObj.fullName !== data.user.fullName) { userObj.fullName = data.user.fullName; changed = true; }
                if (changed) { sessionStorage.setItem('authorizedUser', JSON.stringify(userObj)); window.dispatchEvent(new Event('user-avatar-updated')); }
              }
            }
          } catch {}
          return;
        }
        if (response.status !== 401) return;
        const refreshRes = await fetch('/api/auth/refresh', { method: 'POST', credentials: 'include' });
        if (refreshRes.ok) {
          const retryRes = await fetch('/api/auth/me', { credentials: 'include' });
          if (retryRes.ok) {
            lastAuthOk.current = Date.now();
            try {
              const retryData = await retryRes.json();
              if (retryData.success && retryData.user) {
                const userStr = sessionStorage.getItem('authorizedUser');
                if (userStr) {
                  const userObj = JSON.parse(userStr);
                  let changed = false;
                  if (retryData.user.profilePhoto && userObj.profilePhoto !== retryData.user.profilePhoto) { userObj.profilePhoto = retryData.user.profilePhoto; changed = true; }
                  if (retryData.user.fullName && userObj.fullName !== retryData.user.fullName) { userObj.fullName = retryData.user.fullName; changed = true; }
                  if (changed) { sessionStorage.setItem('authorizedUser', JSON.stringify(userObj)); window.dispatchEvent(new Event('user-avatar-updated')); }
                }
              }
            } catch {}
            return;
          }
        }
        if (!cancelled) {
          sessionStorage.removeItem('authorizedUser');
          navigate('/login');
        }
      } catch {} finally { authCheckInFlight.current = false; }
    };
    checkAuth();
    return () => { cancelled = true; };
  }, [location.pathname]);

  useEffect(() => { if (activeCalculatorId) recordTelemetry('view', activeCalculatorId); }, [activeCalculatorId]);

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
          if (rates) setSpotRates((prev) => ({ ...prev, ...rates, USD: 1.0 }));
        }
      } catch {}
    }
    fetchSpotRates();
  }, []);

  const getCurrencySymbol = () => SUPPORTED_CURRENCIES[currency]?.symbol || '$';

  const scrollToSection = (sectionId: string) => {
    setActiveCalculatorId(null);
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  /* Catalog derived from calculator specs (single source of truth) */
  const finalCalculatorsList = Object.keys(CALCULATORS).map((key) => ({
    id: key,
    category: CALCULATORS[key].category,
    name: CALCULATORS[key].name,
    desc: CALCULATORS[key].description,
  }));

  const filteredList = finalCalculatorsList.filter((calc) => {
    const matchesCategory = activeCategory === 'all' || calc.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      q === '' ||
      calc.name.toLowerCase().includes(q) ||
      calc.desc.toLowerCase().includes(q) ||
      calc.category.includes(q);
    return matchesCategory && matchesSearch;
  });

  const categoryCounts = CATEGORY_ORDER.reduce<Record<string, number>>((acc, cat) => {
    acc[cat] = finalCalculatorsList.filter((c) => c.category === cat).length;
    return acc;
  }, {});

  /* Guests open calculators directly — authentication adds features, never gates access. */
  const handleSelectCalculator = (id: string) => {
    setActiveCalculatorId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const calculatorTitleMap = Object.keys(CALCULATORS).reduce((acc, id) => {
    acc[id] = CALCULATORS[id].name;
    return acc;
  }, {} as Record<string, string>);

  const isLandingWithCalculator = currentPage === 'home' && activeCalculatorId && CALCULATORS[activeCalculatorId];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col font-[var(--font-sans)] overflow-x-hidden">
      <SkipLink />
      {!isDashboardRoute && (
        <Header
          darkMode={darkMode}
          toggleDarkMode={() => {}}
          currency={currency}
          setCurrency={setCurrency}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          activeCalculatorId={activeCalculatorId}
          setActiveCalculatorId={handleSelectCalculator}
          scrollToSection={scrollToSection}
          currentPage={currentPage}
          onNavigate={handleHeaderNavigate}
        />
      )}

      <main id="main-content" className={`flex-grow ${!isDashboardRoute ? 'pt-16' : ''}`}>
        <Routes>
          <Route path="/" element={
            isLandingWithCalculator ? (
              <div className="flex-grow w-full max-w-7xl mx-auto px-4 md:px-6 py-8">
                <CalculatorView
                  spec={CALCULATORS[activeCalculatorId]}
                  currencySymbol={getCurrencySymbol()}
                  currencyCode={currency}
                  canSync={isAuthenticated()}
                  onBack={() => {
                    window.history.replaceState({}, '', window.location.pathname);
                    setActiveCalculatorId(null);
                  }}
                  onSelectCalculator={handleSelectCalculator}
                  calculatorTitleMap={calculatorTitleMap}
                  onCalculate={(id) => recordTelemetry('calculate', id)}
                />
              </div>
            ) : (
              <LandingPage
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                activeCategory={activeCategory}
                setActiveCategory={setActiveCategory}
                scrollToSection={scrollToSection}
                filteredList={filteredList}
                fullList={finalCalculatorsList}
                totalCount={finalCalculatorsList.length}
                categoryCounts={categoryCounts}
                handleSelectCalculator={handleSelectCalculator}
              />
            )
          } />
          <Route path="/about" element={
            <div className="flex-grow w-full max-w-4xl mx-auto px-4 md:px-6 py-10">
              <AboutView onBack={() => navigate('/')} onNavigateToCalculator={(id) => navigate('/')} />
            </div>
          } />
          <Route path="/privacy" element={
            <div className="flex-grow w-full max-w-4xl mx-auto px-4 md:px-6 py-10">
              <PrivacyView onBack={() => navigate('/')} />
            </div>
          } />
          <Route path="/contact" element={
            <div className="flex-grow w-full max-w-4xl mx-auto px-4 md:px-6 py-10">
              <ContactView onBack={() => navigate('/')} />
            </div>
          } />
          <Route path="/login" element={
            <div className="flex-grow w-full">
              <LoginView />
            </div>
          } />
          <Route path="/signup" element={
            <div className="flex-grow w-full">
              <SignupView />
            </div>
          } />
          <Route path="/onboarding" element={
            <div className="flex-grow w-full max-w-lg mx-auto px-4 md:px-6 py-10">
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
            <div className="flex-grow w-full max-w-md mx-auto px-4 md:px-6 py-10">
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
            <div className="flex-grow w-full">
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
              <div className="flex-grow w-full max-w-7xl mx-auto">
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
              <div className="flex-grow w-full max-w-7xl mx-auto">
                <HistoryView onBack={() => navigate('/dashboard')} onSelectCalculator={(id) => navigate(`/dashboard/calculators/${id}`)} />
              </div>
            } />
            <Route path="profile" element={
              <div className="flex-grow w-full max-w-5xl mx-auto">
                <ProfileView onBack={() => navigate('/dashboard')} />
              </div>
            } />
            <Route path="favorites" element={
              <div className="flex-grow w-full max-w-5xl mx-auto">
                <FavoritesView onBack={() => navigate('/dashboard')} />
              </div>
            } />
            <Route path="saved" element={
              <div className="flex-grow w-full max-w-5xl mx-auto">
                <SavedCalculationsView onBack={() => navigate('/dashboard')} />
              </div>
            } />
            <Route path="settings" element={
              <div className="flex-grow w-full max-w-3xl mx-auto">
                <SettingsView onBack={() => navigate('/dashboard')} />
              </div>
            } />
            <Route path="help" element={
              <div className="flex-grow w-full max-w-3xl mx-auto">
                <HelpCenterView onBack={() => navigate('/dashboard')} />
              </div>
            } />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {!isDashboardRoute && (
        <footer className="border-t border-[var(--border)] bg-[var(--surface-2)] py-10 mt-auto print:hidden">
          <div className="mx-auto max-w-7xl px-6 text-center">
            <div className="mb-4 flex items-center justify-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--accent)] text-[var(--text-on-accent)]">
                <CalculatorIcon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="text-sm font-bold text-[var(--text)]">CalcCommand</span>
            </div>
            <p className="text-xs text-[var(--text-muted)] font-[var(--font-lcd)] uppercase tracking-wider">
              &copy; 2026 CalcCommand. All rights reserved.
            </p>
            <nav aria-label="Footer" className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs font-medium text-[var(--text-muted)]">
              {[
                { label: 'Home', action: () => navigate('/') },
                { label: 'Calculators', action: () => { navigate('/'); setTimeout(() => scrollToSection('calculators-catalog-section'), 100); } },
                { label: 'About', action: () => navigate('/about') },
                { label: 'Privacy', action: () => navigate('/privacy') },
                { label: 'Contact', action: () => navigate('/contact') },
              ].map((link) => (
                <button key={link.label} type="button" onClick={link.action} className="cursor-pointer transition-colors hover:text-[var(--accent)]">
                  {link.label}
                </button>
              ))}
            </nav>
            <p className="mx-auto mt-6 max-w-3xl text-[11px] leading-relaxed text-[var(--text-muted)] opacity-70" style={{ fontFamily: 'var(--font-body)' }}>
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
  if (!calculatorId || !CALCULATORS[calculatorId]) return <Navigate to="/dashboard/calculators" replace />;
  return (
    <div className="flex-grow w-full max-w-7xl mx-auto px-4 md:px-6 py-8">
      <CalculatorView
        spec={CALCULATORS[calculatorId]}
        currencySymbol={getCurrencySymbol()}
        currencyCode={currency}
        canSync={isAuthenticated()}
        onBack={() => navigate('/dashboard/calculators')}
        onSelectCalculator={(id) => navigate(`/dashboard/calculators/${id}`)}
        calculatorTitleMap={calculatorTitleMap}
        onCalculate={(id) => recordTelemetry('calculate', id)}
      />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   LANDING PAGE — minimal, technical, grid-disciplined
   ═══════════════════════════════════════════════════════ */

interface LandingPageProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  activeCategory: string;
  setActiveCategory: (c: string) => void;
  scrollToSection: (id: string) => void;
  filteredList: Array<{ id: string; category: Category; name: string; desc: string }>;
  fullList: Array<{ id: string; category: Category; name: string; desc: string }>;
  totalCount: number;
  categoryCounts: Record<string, number>;
  handleSelectCalculator: (id: string) => void;
}

function LandingPage({
  searchQuery, setSearchQuery, activeCategory, setActiveCategory,
  scrollToSection, filteredList, fullList, totalCount, categoryCounts, handleSelectCalculator,
}: LandingPageProps) {
  const isFiltering = activeCategory !== 'all' || searchQuery.trim() !== '';

  const categories = [
    { key: 'all', label: 'All', count: totalCount },
    ...CATEGORY_ORDER
      .filter((cat) => (categoryCounts[cat] ?? 0) > 0)
      .map((cat) => ({ key: cat, label: CATEGORY_HEADINGS[cat] ?? cat, count: categoryCounts[cat] ?? 0 })),
  ];

  const groupedSections = CATEGORY_ORDER
    .map((cat) => ({ cat, items: fullList.filter((item) => item.category === cat) }))
    .filter((g) => g.items.length > 0);

  return (
    <div className="flex flex-col min-h-screen">
      {/* ── HERO ── */}
      <section className="border-b border-[var(--border)] bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 md:px-6 md:py-20">
          <p className="font-[var(--font-lcd)] text-[11px] uppercase tracking-[0.25em] text-[var(--accent)]">
            {totalCount} free finance calculators
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl md:text-5xl lg:text-[54px] font-bold leading-[1.08] tracking-tight text-[var(--text)] font-[var(--font-display)]">
            Precise answers for every money decision.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--text-muted)] md:text-lg" style={{ fontFamily: 'var(--font-body)' }}>
            Compare loans, project investments, estimate taxes and plan savings — fast, accurate and completely free.
          </p>

          {/* Primary discovery: search */}
          <form
            className="mt-8 max-w-xl"
            onSubmit={(e) => { e.preventDefault(); scrollToSection('calculators-catalog-section'); }}
          >
            <SearchField
              id="hero-search"
              value={searchQuery}
              onChange={setSearchQuery}
              onSubmit={() => scrollToSection('calculators-catalog-section')}
              placeholder="Search calculators — try “mortgage” or “compound interest”…"
            />
          </form>

          {/* Popular shortcuts */}
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="font-[var(--font-lcd)] text-[9px] uppercase tracking-wider text-[var(--text-muted)]">Popular:</span>
            {POPULAR_PICKS.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectCalculator(id)}
                className="group inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--accent)]"
              >
                {CALCULATORS[id]?.name ?? id}
                <ArrowRight className="h-3 w-3 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" aria-hidden="true" />
              </button>
            ))}
          </div>

          {/* Trust strip */}
          <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t border-[var(--border)] pt-6">
            {[
              ['Tools', String(totalCount)],
              ['Cost', 'Free'],
              ['Results', 'Instant'],
              ['Data', 'Private'],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="font-[var(--font-lcd)] text-[9px] uppercase tracking-wider text-[var(--text-muted)]">{label}</dt>
                <dd className="font-[var(--font-mono)] text-lg font-semibold tabular-nums text-[var(--text)]">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ── CATALOG ── */}
      <section id="calculators-catalog-section" className="scroll-mt-20 bg-[var(--surface-2)] border-b border-[var(--border)]" aria-labelledby="catalog-heading">
        <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-12 md:px-6">
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 id="catalog-heading" className="text-2xl font-bold tracking-tight text-[var(--text)]">
                Browse calculators
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>
                Pick a tool, enter your numbers, get an instant result.
              </p>
            </div>
          </div>

          <CategoryTabs
            className="mb-8"
            categories={categories}
            active={activeCategory}
            onChange={(key) => setActiveCategory(key)}
          />

          {isFiltering ? (
            filteredList.length > 0 ? (
              <Stagger className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredList.map((calc) => (
                  <StaggerItem key={calc.id} className="h-full">
                    <CalculatorCard
                      id={calc.id}
                      name={calc.name}
                      description={calc.desc}
                      category={calc.category}
                      onSelect={handleSelectCalculator}
                    />
                  </StaggerItem>
                ))}
              </Stagger>
            ) : (
              <EmptyState
                title="No calculators found"
                hint={`Nothing matches “${searchQuery.trim()}”. Try a different keyword or browse all tools.`}
                actionLabel="Clear search"
                onAction={() => { setSearchQuery(''); setActiveCategory('all'); }}
              />
            )
          ) : (
            <div className="space-y-12">
              {groupedSections.map(({ cat, items }) => (
                <div key={cat}>
                  <div className="mb-4 flex items-baseline gap-3 border-b border-[var(--border)] pb-2">
                    <h3 className="text-base font-semibold tracking-wide uppercase text-[var(--text)]">
                      {CATEGORY_HEADINGS[cat] ?? cat}
                    </h3>
                    <span className="font-[var(--font-lcd)] text-[9px] uppercase tracking-wider text-[var(--text-muted)]">
                      {items.length} tools
                    </span>
                  </div>
                  <Stagger className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {items.map((calc) => (
                      <StaggerItem key={calc.id} className="h-full">
                        <CalculatorCard
                          id={calc.id}
                          name={calc.name}
                          description={calc.desc}
                          category={calc.category}
                          onSelect={handleSelectCalculator}
                        />
                      </StaggerItem>
                    ))}
                  </Stagger>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── CAPABILITIES ── */}
      <section className="border-b border-[var(--border)] bg-white" aria-labelledby="capabilities-heading">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6">
          <h2 id="capabilities-heading" className="max-w-lg text-2xl font-bold tracking-tight text-[var(--text)]">
            Built for full financial accuracy
          </h2>
          <p className="mt-2 max-w-xl text-sm text-[var(--text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>
            Compare scenarios, estimate interest over time, project tax liabilities and forecast returns instantly.
          </p>
          <div className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--border)] md:grid-cols-3">
            {[
              { Icon: Landmark, title: 'Loan & Mortgage', desc: 'Monthly payments, amortization schedules, payoff timelines and total interest.' },
              { Icon: TrendingUp, title: 'Investment & Retirement', desc: 'Compound growth, recurring contributions, retirement projections and ROI.' },
              { Icon: ScrollText, title: 'Tax & Income', desc: 'Income tax, take-home pay, capital gains and self-employment estimates.' },
            ].map(({ Icon, title, desc }) => (
              <div key={title} className="bg-white p-6 transition-colors hover:bg-[var(--accent-subtle)]">
                <Icon className="h-5 w-5 text-[var(--accent)]" strokeWidth={1.75} aria-hidden="true" />
                <h3 className="mt-4 text-sm font-semibold text-[var(--text)]">{title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>
                  {desc}
                </p>
                <button
                  type="button"
                  onClick={() => scrollToSection('calculators-catalog-section')}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline underline-offset-4"
                >
                  Explore <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section aria-labelledby="how-heading">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6">
          <h2 id="how-heading" className="max-w-lg text-2xl font-bold tracking-tight text-[var(--text)]">
            Three steps to an answer
          </h2>
          <ol className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              { step: '01', title: 'Pick a calculator', desc: 'Browse by category or search for exactly what you need.' },
              { step: '02', title: 'Enter your numbers', desc: 'Guided inputs with sensible defaults — adjust anything live.' },
              { step: '03', title: 'Read the result', desc: 'Clear headline figures, breakdowns, charts and exportable schedules.' },
            ].map((item) => (
              <li key={item.step}>
                <div className="font-[var(--font-dseg)] text-3xl text-[var(--accent)]">{item.step}</div>
                <h3 className="mt-3 text-sm font-semibold text-[var(--text)]">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>
                  {item.desc}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="pb-20">
        <div className="mx-auto w-full max-w-3xl px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.35, ease: [0.2, 0, 0, 1] }}
            className="rounded-[var(--radius-shell)] border border-[var(--border)] bg-[var(--surface)] p-8 text-center md:p-12"
          >
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text)]">
              Ready to run your first calculation?
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-[var(--text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>
              Free to use. Create a free account to save results, favorites and history.
            </p>
            <button
              type="button"
              onClick={() => scrollToSection('calculators-catalog-section')}
              className="calc-key calc-key-accent mt-8 cursor-pointer px-10 py-3 text-sm font-bold uppercase tracking-wide"
            >
              Browse all {totalCount} calculators
            </button>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

/* Helper kept outside component for stable grouping */

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppInner />
      </AuthProvider>
    </BrowserRouter>
  );
}
