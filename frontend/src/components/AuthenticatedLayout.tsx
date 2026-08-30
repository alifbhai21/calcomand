import { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell, Calculator as CalculatorIcon, History, LayoutDashboard,
  LayoutGrid, LogOut, Search, Settings, SlidersHorizontal, Star, User as UserIcon,
  CircleHelp,
} from 'lucide-react';

const NAV_MAIN = [
  { id: '/dashboard', label: 'DASHBOARD', icon: LayoutDashboard },
  { id: '/dashboard/calculators', label: 'CALCULATORS', icon: LayoutGrid },
  { id: '/dashboard/history', label: 'HISTORY', icon: History },
  { id: '/dashboard/favorites', label: 'FAVORITES', icon: Star },
  { id: '/dashboard/profile', label: 'PROFILE', icon: UserIcon },
];

const NAV_BOTTOM = [
  { id: '/dashboard/settings', label: 'SETUP', icon: Settings },
  { id: '/dashboard/help', label: 'HELP', icon: CircleHelp },
];

export default function AuthenticatedLayout({ onLogout }: { onLogout: () => void }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<{ fullName: string; email: string; profilePhoto?: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const checkUser = () => {
      const uStr = sessionStorage.getItem('authorizedUser');
      if (uStr) { try { setUser(JSON.parse(uStr)); } catch { setUser(null); } }
      else setUser(null);
    };
    checkUser();
    window.addEventListener('storage', checkUser);
    window.addEventListener('user-avatar-updated', checkUser);
    return () => {
      window.removeEventListener('storage', checkUser);
      window.removeEventListener('user-avatar-updated', checkUser);
    };
  }, [location.pathname]);

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

  const userInitials = user?.fullName ? user.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '??';

  return (
    <div className="min-h-screen bg-[var(--bg)] flex">
      {/* Sidebar — Vertical Key Column */}
      <aside className="w-[220px] bg-[var(--surface)] border-r border-[var(--border)] flex flex-col fixed left-0 top-0 bottom-0 z-40">
        {/* Logo */}
        <div className="px-4 py-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--text-on-accent)] font-bold text-xs shadow-[var(--ring-soft)]">⏻</div>
            <div>
              <span className="font-[var(--font-sans)] text-sm font-bold text-[var(--text)] block leading-tight">CalcCommand</span>
              <span className="font-[var(--font-lcd)] text-[8px] text-[var(--text-muted)] uppercase">Dashboard</span>
            </div>
          </div>
        </div>

        {/* Main nav keys */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_MAIN.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-all cursor-pointer ${
                isActive(item.id)
                  ? 'bg-[var(--input-bg)] border border-[var(--accent)] text-[var(--accent)] shadow-[var(--ring-soft)]'
                  : 'border border-transparent text-[var(--text-muted)] hover:bg-[var(--input-bg)] hover:text-[var(--text)] hover:border-[var(--border)]'
              }`}
            >
              <span className="w-5 text-center"><item.icon className="mx-auto h-3.5 w-3.5" size={14} strokeWidth={1.75} aria-hidden="true" /></span>
              <span className="font-[var(--font-lcd)] text-[10px] uppercase tracking-wider">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Divider */}
        <div className="mx-3 border-t border-[var(--border)]" />

        {/* Bottom nav keys */}
        <div className="px-3 py-3 space-y-1">
          {NAV_BOTTOM.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 text-left transition-all cursor-pointer ${
                isActive(item.id)
                  ? 'bg-[var(--input-bg)] border border-[var(--accent)] text-[var(--accent)]'
                  : 'border border-transparent text-[var(--text-muted)] hover:bg-[var(--input-bg)] hover:text-[var(--text)] hover:border-[var(--border)]'
              }`}
            >
              <span className="w-5 text-center"><item.icon className="mx-auto h-3.5 w-3.5" size={14} strokeWidth={1.75} aria-hidden="true" /></span>
              <span className="font-[var(--font-lcd)] text-[10px] uppercase tracking-wider">{item.label}</span>
            </button>
          ))}
        </div>

        {/* Logout key */}
        <div className="px-3 pb-4">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2 border border-[var(--danger)]/30 text-[var(--danger)] hover:bg-[var(--danger)]/10 transition-all cursor-pointer"
          >
            <span className="text-sm w-5 text-center">⏻</span>
            <span className="font-[var(--font-lcd)] text-[10px] uppercase tracking-wider">EXIT</span>
          </button>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex-1 ml-[220px] flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-[var(--surface-2)] border-b border-[var(--border)] px-6 py-3 flex items-center justify-between" style={{ height: 52 }}>
          <div className="flex items-center gap-3 flex-1">
            <div className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] text-xs">⌕</span>
              <input
                type="text"
                placeholder="SEARCH..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[var(--input-bg)] border border-[var(--border)] text-[var(--text)] text-xs font-[var(--font-lcd)] pl-7 pr-3 py-1.5 w-64 outline-none focus:border-[var(--accent)] transition-colors placeholder:text-[var(--text-muted)]"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <span className="text-[var(--text-muted)] text-sm">🔔</span>
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-[var(--danger)] rounded-full" />
            </div>

            <div className="flex items-center gap-2">
              {user?.profilePhoto ? (
                <img src={user.profilePhoto} alt="" className="w-7 h-7 rounded-lg object-cover border border-[var(--border)]" />
              ) : (
                <div className="w-7 h-7 rounded-lg bg-[var(--accent)]/20 border border-[var(--accent)] flex items-center justify-center">
                  <span className="font-[var(--font-lcd)] text-[10px] text-[var(--accent)]">{userInitials}</span>
                </div>
              )}
              <div className="hidden sm:block">
                <span className="text-xs font-medium text-[var(--text)] block leading-tight">{user?.fullName || 'User'}</span>
                <span className="font-[var(--font-lcd)] text-[8px] text-[var(--text-muted)] uppercase">USER</span>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
