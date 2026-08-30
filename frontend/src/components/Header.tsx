import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Calculator as CalculatorIcon, ChevronDown, LayoutDashboard, LogOut, Menu, X,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import SearchField from './calculator/SearchField';

interface HeaderProps {
  darkMode: boolean;
  toggleDarkMode: () => void;
  currency: string;
  setCurrency: (c: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeCalculatorId: string | null;
  setActiveCalculatorId: (id: string | null) => void;
  scrollToSection: (sectionId: string) => void;
  currentPage: string;
  onNavigate: (page: 'home' | 'about' | 'privacy' | 'contact' | 'admin-login' | 'dashboard' | 'dashboard-calculators' | 'dashboard-calculator' | 'dashboard-history' | 'dashboard-profile' | 'onboarding') => void;
}

export const SUPPORTED_CURRENCIES: Record<string, { symbol: string; name: string }> = {
  USD: { symbol: '$', name: 'US Dollar' },
  EUR: { symbol: '€', name: 'Euro' },
  GBP: { symbol: '£', name: 'British Pound' },
  JPY: { symbol: '¥', name: 'Japanese Yen' },
  INR: { symbol: '₹', name: 'Indian Rupee' },
  CAD: { symbol: 'C$', name: 'Canadian Dollar' },
  AUD: { symbol: 'A$', name: 'Australian Dollar' },
  CHF: { symbol: 'Fr', name: 'Swiss Franc' },
  CNY: { symbol: '¥', name: 'Chinese Yuan' },
  BRL: { symbol: 'R$', name: 'Brazilian Real' },
  SGD: { symbol: 'S$', name: 'Singapore Dollar' },
};

function getDisplayName(user: { fullName?: string; firstName?: string; email?: string } | null): string {
  if (!user) return 'Account';
  const name = user.fullName || `${user.firstName ?? ''}`.trim();
  if (name) return name.split(' ')[0];
  if (user.email) return user.email.split('@')[0];
  return 'Account';
}

export default function Header({
  currency,
  setCurrency,
  searchQuery,
  setSearchQuery,
  activeCalculatorId,
  setActiveCalculatorId,
  scrollToSection,
  currentPage,
  onNavigate,
}: HeaderProps) {
  const { status: authStatus, user: authUser, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const navigate = useNavigate();
  const location = useLocation();

  // Close menus on route change
  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname, activeCalculatorId]);

  // Close user menu on outside click / Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const goHome = () => {
    onNavigate('home');
    setActiveCalculatorId(null);
    setSearchQuery('');
  };

  const goCatalog = () => scrollToSection('calculators-catalog-section');

  const navItems = [
    { label: 'Home', isActive: currentPage === 'home' && !activeCalculatorId, action: goHome },
    { label: 'Calculators', isActive: false, action: () => { onNavigate('home'); setActiveCalculatorId(null); goCatalog(); } },
    { label: 'About', isActive: currentPage === 'about', action: () => { setActiveCalculatorId(null); onNavigate('about'); } },
    { label: 'Contact', isActive: currentPage === 'contact', action: () => { setActiveCalculatorId(null); onNavigate('contact'); } },
  ];

  const currencySelect = (id: string) => (
    <div>
      <label htmlFor={id} className="sr-only">Currency</label>
      <select
        id={id}
        value={currency}
        onChange={(e) => setCurrency(e.target.value)}
        className="h-8 cursor-pointer rounded-[var(--radius-chip)] border border-[var(--border)] bg-[var(--input-bg)] px-2 text-xs font-[var(--font-mono)] uppercase text-[var(--text)] outline-none transition-colors hover:border-[var(--border-strong)] focus:border-[var(--accent)]"
      >
        {Object.entries(SUPPORTED_CURRENCIES).map(([code, data]) => (
          <option key={code} value={code}>
            {code} — {data.name}
          </option>
        ))}
      </select>
    </div>
  );

  const handleLogout = async () => {
    await signOut();
    // Logout never breaks calculators — guests keep browsing exactly where they are.
    if (location.pathname.startsWith('/dashboard')) navigate('/');
    else setMenuOpen(false);
  };

  /* Guest entry points — visible, calm, never in the way of calculating */
  const guestActions = (
    <div className="flex w-full items-center gap-2 sm:w-auto">
      <Link
        to="/login"
        className="flex h-12 flex-1 items-center justify-center rounded-[var(--radius-chip)] px-4 text-sm font-medium tracking-wide uppercase text-[var(--text-muted)] transition-colors hover:text-[var(--text)] sm:h-8 sm:flex-none sm:px-3 sm:text-xs"
      >
        Log in
      </Link>
      <Link
        to="/signup"
        className="flex h-12 flex-1 items-center justify-center rounded-[var(--radius-chip)] bg-[var(--accent)] px-4 text-sm font-semibold tracking-wide uppercase text-[var(--text-on-accent)] transition-colors hover:bg-[var(--accent-hover)] sm:h-8 sm:flex-none sm:px-3 sm:text-xs"
      >
        Sign up
      </Link>
    </div>
  );

  const initials = (() => {
    const name = authUser?.fullName || authUser?.firstName || '';
    if (name) return name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
    if (authUser?.email) return authUser.email.slice(0, 2).toUpperCase();
    return '?';
  })();

  /* Account chip + dropdown — additive value for signed-in users */
  const accountActions = (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setMenuOpen((o) => !o)}
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        aria-label={`Account menu for ${getDisplayName(authUser)}`}
        className="flex h-8 cursor-pointer items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--input-bg)] pl-0.5 pr-2 transition-colors hover:border-[var(--border-strong)]"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent)] text-[10px] font-bold text-[var(--text-on-accent)]" aria-hidden="true">
          {initials}
        </span>
        <span className="hidden max-w-24 truncate text-xs font-medium text-[var(--text)] sm:block">
          {getDisplayName(authUser)}
        </span>
        <ChevronDown className={`h-3 w-3 text-[var(--text-muted)] transition-transform ${menuOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            role="menu"
            aria-label="Account options"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
            className="absolute right-0 top-full z-[60] mt-2 w-56 overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-2)] shadow-[var(--shadow-shell)]"
          >
            <div className="border-b border-[var(--border)] px-3.5 py-3">
              <p className="truncate text-sm font-semibold text-[var(--text)]">{getDisplayName(authUser)}</p>
              {authUser?.email && (
                <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>
                  {authUser.email}
                </p>
              )}
            </div>
            <div className="p-1.5">
              <button
                type="button"
                role="menuitem"
                onClick={() => onNavigate('dashboard')}
                className="flex w-full cursor-pointer items-center gap-2 rounded-[var(--radius-key)] px-2.5 py-2 text-left text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--input-hover)]"
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                Dashboard
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="flex w-full cursor-pointer items-center gap-2 rounded-[var(--radius-key)] px-2.5 py-2 text-left text-xs font-medium text-[var(--danger)] transition-colors hover:bg-[rgba(198,80,63,0.08)]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Log out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  const authArea = authStatus === 'authenticated' ? accountActions : guestActions;

  return (
    <header className="fixed top-0 z-50 w-full border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-2)_88%,transparent)] backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 md:px-6">
        {/* Logo */}
        <button
          type="button"
          onClick={goHome}
          aria-label="CalcCommand home"
          className="flex shrink-0 cursor-pointer items-center gap-2.5 transition active:scale-[0.98]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--text-on-accent)]">
            <CalculatorIcon className="h-4.5 w-4.5" size={18} strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="flex flex-col items-start leading-none">
            <span className="text-base font-bold tracking-tight text-[var(--text)]">
              CalcCommand
            </span>
            <span className="mt-0.5 hidden font-[var(--font-lcd)] text-[8px] uppercase tracking-wider text-[var(--text-muted)] sm:block">
              30 Financial Tools
            </span>
          </span>
        </button>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.action}
              aria-current={item.isActive ? 'page' : undefined}
              className={`relative py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                item.isActive ? 'text-[var(--text)]' : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {item.label}
              {item.isActive && (
                <motion.span
                  layoutId="nav-underline"
                  className="absolute inset-x-0 -bottom-px h-0.5 bg-[var(--accent)]"
                  transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 40 }}
                />
              )}
            </button>
          ))}
        </nav>

        {/* Right cluster */}
        <div className="hidden lg:block">
          <SearchField
            id="header-search"
            value={searchQuery}
            onChange={setSearchQuery}
            onSubmit={goCatalog}
            placeholder="Search…"
            className="w-44 focus-within:w-60 transition-all duration-200 [&>input]:h-8 [&>input]:text-xs [&>svg]:h-3.5 [&>svg]:w-3.5 [&>svg]:left-2.5"
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">{currencySelect('header-currency')}</div>
          <div className="hidden md:block">{authArea}</div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-[var(--radius-key)] border border-[var(--border)] text-[var(--text)] md:hidden"
          >
            {mobileOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile panel */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-panel"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
            className="overflow-hidden border-t border-[var(--border)] bg-[var(--surface-2)] md:hidden"
          >
            <nav aria-label="Mobile" className="px-3 py-3 sm:px-4">
              {/* Big, thumb-friendly search up front on mobile */}
              <div className="mb-3">
                <SearchField
                  id="mobile-header-search"
                  value={searchQuery}
                  onChange={setSearchQuery}
                  onSubmit={() => { setMobileOpen(false); goCatalog(); }}
                  placeholder="Search 30 calculators…"
                />
              </div>
              <div className="space-y-1">
                {navItems.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.action}
                    aria-current={item.isActive ? 'page' : undefined}
                    className={`block w-full cursor-pointer rounded-[var(--radius-key)] px-4 py-3 text-left text-base font-medium transition-colors sm:text-sm sm:py-2.5 ${
                      item.isActive ? 'bg-[var(--input-hover)] text-[var(--accent)]' : 'text-[var(--text)] hover:bg-[var(--input-bg)]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between gap-3 pt-3 pb-1 sm:hidden">
                {currencySelect('mobile-currency')}
              </div>
              <div className="pt-2 md:hidden">{authArea}</div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
