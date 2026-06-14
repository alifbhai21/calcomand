import { useState, useEffect } from 'react';
import { Sun, Moon, Search, DollarSign, ArrowLeftRight, HelpCircle, Menu } from 'lucide-react';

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
  onNavigate: (page: 'home' | 'about' | 'privacy' | 'contact' | 'admin-login' | 'dashboard' | 'onboarding') => void;
}

export const SUPPORTED_CURRENCIES: Record<string, { symbol: string; name: string; flag: string }> = {
  USD: { symbol: '$', name: 'US Dollar', flag: '🇺🇸' },
  EUR: { symbol: '€', name: 'Euro', flag: '🇪🇺' },
  GBP: { symbol: '£', name: 'British Pound', flag: '🇬🇧' },
  JPY: { symbol: '¥', name: 'Japanese Yen', flag: '🇯🇵' },
  INR: { symbol: '₹', name: 'Indian Rupee', flag: '🇮🇳' },
  CAD: { symbol: 'C$', name: 'Canadian Dollar', flag: '🇨🇦' },
  AUD: { symbol: 'A$', name: 'Australian Dollar', flag: '🇦🇺' },
  CHF: { symbol: 'Fr', name: 'Swiss Franc', flag: '🇨🇭' },
  CNY: { symbol: '¥', name: 'Chinese Yuan', flag: '🇨🇳' },
  BRL: { symbol: 'R$', name: 'Brazilian Real', flag: '🇧🇷' },
  SGD: { symbol: 'S$', name: 'Singapore Dollar', flag: '🇸🇬' },
};

export default function Header({
  darkMode,
  toggleDarkMode,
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
  const [user, setUser] = useState<{ fullName: string; email: string } | null>(null);

  useEffect(() => {
    const checkUser = () => {
      const uStr = sessionStorage.getItem('authorizedUser');
      if (uStr) {
        try {
          setUser(JSON.parse(uStr));
        } catch (e) {
          setUser(null);
        }
      } else {
        setUser(null);
      }
    };
    checkUser();
    
    window.addEventListener('storage', checkUser);
    return () => window.removeEventListener('storage', checkUser);
  }, [currentPage]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 sm:px-8">
        {/* Left Side: Logo */}
        <div 
          onClick={() => { onNavigate('home'); setActiveCalculatorId(null); setSearchQuery(''); }}
          className="flex cursor-pointer items-center space-x-2.5 transition active:scale-95"
          id="nav-logo-container"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#14B8A6] text-white shadow-sm font-extrabold select-none">
            F
          </div>
          <div>
            <span className="font-sans text-lg font-bold tracking-tight text-slate-900">
              FinCalc<span className="text-[#14B8A6]">.Pro</span>
            </span>
          </div>
        </div>

        {/* Center: Sleek Modern Navigation Links */}
        <nav className="hidden md:flex items-center space-x-8 text-[14px] font-semibold text-slate-600">
          <button 
            onClick={() => { onNavigate('home'); setActiveCalculatorId(null); setSearchQuery(''); }}
            className={`hover:text-[#14B8A6] transition-colors cursor-pointer select-none py-1 relative ${
              currentPage === 'home' && !activeCalculatorId ? 'text-[#14B8A6]' : ''
            }`}
          >
            Home
          </button>
          <button 
            onClick={() => { onNavigate('home'); setActiveCalculatorId(null); setSearchQuery(''); scrollToSection('calculators-catalog-section'); }}
            className="hover:text-[#14B8A6] transition-colors cursor-pointer select-none py-1 relative"
          >
            Calculators
          </button>
          <button 
            onClick={() => onNavigate('about')}
            className={`hover:text-[#14B8A6] transition-colors cursor-pointer select-none py-1 relative ${
              currentPage === 'about' ? 'text-[#14B8A6]' : ''
            }`}
          >
            About
          </button>
          <button 
            onClick={() => onNavigate('contact')}
            className={`hover:text-[#14B8A6] transition-colors cursor-pointer select-none py-1 relative ${
              currentPage === 'contact' ? 'text-[#14B8A6]' : ''
            }`}
          >
            Contact
          </button>
        </nav>

        {/* Right Side: Global Settings & Auth Action Buttons */}
        <div className="flex items-center space-x-3.5">
          {/* Currency Dropdown Selector */}
          <div className="relative flex items-center bg-slate-50 border border-slate-100 rounded-full px-2.5 py-1">
            <span className="text-xs text-slate-400 font-bold mr-1.5 hidden lg:inline">CURRENCY:</span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="cursor-pointer bg-transparent text-xs font-bold text-slate-700 outline-none select-none"
            >
              {Object.entries(SUPPORTED_CURRENCIES).map(([code, data]) => (
                <option key={code} value={code}>
                  {data.flag} {code}
                </option>
              ))}
            </select>
          </div>

          {user ? (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onNavigate('dashboard')}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-full transition-all cursor-pointer active:scale-95 duration-200 select-none bg-slate-50 border hover:border-[#14B8A6] ${
                  currentPage === 'dashboard' ? 'border-[#14B8A6] text-[#14B8A6] bg-[#14B8A6]/5' : 'border-slate-100 text-slate-700'
                }`}
              >
                👤 Dashboard
              </button>
              <button
                onClick={() => {
                  sessionStorage.removeItem('authorizedUser');
                  onNavigate('home');
                }}
                className="px-3 py-1.5 text-xs font-bold text-rose-500 hover:text-rose-600 hover:bg-rose-50 rounded-full cursor-pointer transition-all active:scale-95 duration-150"
              >
                Exit
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-1.5">
              <a 
                href="/auth/login.html"
                className="px-3.5 py-2 hover:text-[#14B8A6] text-slate-600 font-bold text-xs transition-colors cursor-pointer select-none"
              >
                Sign In
              </a>
              <a 
                href="/auth/signup.html"
                className="px-4 py-2 bg-[#14B8A6] hover:bg-tealHover text-white font-bold text-xs rounded-full shadow-xs hover:shadow transition-all cursor-pointer active:scale-95 duration-200 select-none"
              >
                Sign Up &rarr;
              </a>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

