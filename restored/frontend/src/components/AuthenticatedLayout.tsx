import { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Calculator,
  History,
  Save,
  Heart,
  User,
  Settings,
  HelpCircle,
  LogOut,
  Search,
  Bell,
} from 'lucide-react';

const NAV_MAIN = [
  { id: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: '/dashboard/calculators', label: 'Calculators', icon: Calculator },
  { id: '/dashboard/history', label: 'History', icon: History },
  { id: '/dashboard/favorites', label: 'Favorites', icon: Heart },
  { id: '/dashboard/profile', label: 'Profile', icon: User },
];

const NAV_BOTTOM = [
  { id: '/dashboard/settings', label: 'Settings', icon: Settings },
  { id: '/dashboard/help', label: 'Help Center', icon: HelpCircle },
];

export default function AuthenticatedLayout({ onLogout }: { onLogout: () => void }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<{ fullName: string; email: string }>({ fullName: 'User', email: '' });

  useEffect(() => {
    const loggedUserStr = sessionStorage.getItem('authorizedUser');
    if (loggedUserStr) {
      try {
        const u = JSON.parse(loggedUserStr);
        const name = u.fullName || `${u.firstName || ''} ${u.lastName || ''}`.trim() || 'User';
        setUser({ fullName: name, email: u.email || '' });
      } catch (e) {
        console.error('Session parsing error:', e);
      }
    }
  }, []);

  const isActive = (path: string) => {
    if (path === '/dashboard') {
      return location.pathname === '/dashboard';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-[#ffffff] text-[#0f172a] font-sans overflow-hidden">
      {/* Fixed Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-[280px] bg-[#ffffff] shadow-sm flex flex-col py-6 px-4 z-50">
        <div className="mb-8 px-2 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#14b8a6] flex items-center justify-center text-white">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-[#14b8a6] leading-none">CalcCommand</h1>
            <p className="text-sm text-[#64748b] opacity-70">Premium Financial Tools</p>
          </div>
        </div>

        <nav className="flex-grow space-y-1">
          {NAV_MAIN.map(link => (
            <a
              key={link.id}
              onClick={() => navigate(link.id)}
              className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-colors duration-200 cursor-pointer ${
                isActive(link.id)
                  ? 'text-[#14b8a6] font-bold border-l-4 border-[#14b8a6] bg-[#f0fdfa]/30'
                  : 'text-[#64748b] hover:text-[#14b8a6] hover:bg-[#f1f5f9]'
              }`}
            >
              <link.icon className="w-5 h-5" />
              <span className="text-sm font-medium">{link.label}</span>
            </a>
          ))}
          <div className="pt-4 mt-4 border-t border-[#e5e7eb]/30">
            {NAV_BOTTOM.map(link => (
              <a
                key={link.id}
                onClick={() => navigate(link.id)}
                className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-colors duration-200 cursor-pointer ${
                  isActive(link.id)
                    ? 'text-[#14b8a6] font-bold border-l-4 border-[#14b8a6] bg-[#f0fdfa]/30'
                    : 'text-[#64748b] hover:text-[#14b8a6] hover:bg-[#f1f5f9]'
                }`}
              >
                <link.icon className="w-5 h-5" />
                <span className="text-sm font-medium">{link.label}</span>
              </a>
            ))}
          </div>
        </nav>

        <div className="mt-auto pt-6">
          <button onClick={onLogout} className="w-full flex items-center justify-between px-3 py-3 rounded-lg text-[#ef4444] hover:bg-[#fef2f2]/20 transition-colors cursor-pointer">
            <span className="text-sm font-bold">Logout</span>
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-[280px] w-[calc(100%-280px)] h-screen overflow-y-auto">
        {/* Top Bar */}
        <header className="sticky top-0 h-16 bg-[#ffffff] border-b border-[#e5e7eb] flex items-center justify-between px-8 z-40">
          <div className="flex-1 max-w-xl">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b] w-5 h-5 group-focus-within:text-[#14b8a6]" />
              <input className="w-full h-10 pl-11 pr-4 bg-[#f1f5f9] border-none rounded-full text-sm focus:ring-2 focus:ring-[#14b8a6]/25 outline-none transition-all" placeholder="Search calculators, history, or settings..." type="text" />
            </div>
          </div>
          <div className="flex items-center gap-6">
            <button className="relative text-[#64748b] hover:text-[#14b8a6] transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#ef4444] rounded-full" />
            </button>
            <div className="flex items-center gap-3 pl-6 border-l border-[#e5e7eb]/30">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-[#0f172a]">{user.fullName}</p>
                <p className="text-xs text-[#64748b] opacity-70">Premium Member</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-[#ccfbf1] flex items-center justify-center overflow-hidden border-2 border-[#14b8a6]">
                <span className="text-sm font-bold text-[#14b8a6]">{user.fullName.charAt(0).toUpperCase()}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-8 max-w-[1440px] mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
