import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftRight, CalendarClock, Home, PiggyBank, Armchair, ScrollText, TrendingUp, Wallet } from 'lucide-react';

interface RecentCalc {
  _id: string;
  calculatorType: string;
  toolName: string;
  createdAt: string;
  timestamp: string;
  result?: { cards: Array<{ label: string; value: string; type?: string }> };
  outputs?: { cards: Array<{ label: string; value: string; type?: string }> };
}

interface MonthlyActivityItem {
  _id: string;
  count: number;
}

interface OverviewData {
  totalCalculations: number;
  recentCalculations: RecentCalc[];
  accountAge: number;
  lastActivity: string;
  profileInfo: { name: string; email: string; memberSince: string; lastLogin: string };
  favoriteCount: number;
  mostUsedCalculator: string | null;
  savedCount: number;
  thisMonthCalculations: number;
  previousMonthCalculations: number;
  usageTrend: number;
  averageCalculationsPerDay: number;
  favoriteTool: string | null;
  monthlyActivity: MonthlyActivityItem[];
}

const CALCULATOR_TITLES: Record<string, string> = {
  'mortgage-calculator': 'Mortgage Pro', 'investment-calculator': 'Portfolio Compounder',
  'loan-emi-calculator': 'Loan EMI', 'retirement-calculator': 'Retirement Planner',
  'income-tax-calculator': 'Income Tax', 'compound-interest-calculator': 'Compound Interest',
};

const QUICK_LAUNCH = [
  { id: 'compound-interest-calculator', label: 'COMPOUND', Icon: TrendingUp },
  { id: 'mortgage-calculator', label: 'MORTGAGE', Icon: Home },
  { id: 'loan-emi-calculator', label: 'EMI', Icon: CalendarClock },
  { id: 'investment-calculator', label: 'INVEST', Icon: Wallet },
  { id: 'retirement-calculator', label: 'RETIRE', Icon: Armchair },
  { id: 'income-tax-calculator', label: 'TAX', Icon: ScrollText },
  { id: 'savings-calculator', label: 'SAVINGS', Icon: PiggyBank },
  { id: 'currency-converter', label: 'CURRENCY', Icon: ArrowLeftRight },
];

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function getMonthLabel(ym: string): string {
  const parts = ym.split('-');
  return MONTH_NAMES[parseInt(parts[1], 10) - 1] || ym;
}

export default function DashboardHome({ onSelectCalculator }: { onSelectCalculator: (id: string) => void }) {
  const navigate = useNavigate();
  const [user, setUser] = useState<{ fullName: string; email: string }>({ fullName: 'User', email: '' });
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  const fetchOverview = async () => {
    setIsLoading(true); setIsError(false);
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      const res = await fetch('/api/user/dashboard-overview', { signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      if (data.success && data.data) setOverview(data.data);
    } catch (err: any) { if (err?.name !== 'AbortError') setIsError(true); } finally { setIsLoading(false); }
  };

  useEffect(() => {
    const loggedUserStr = sessionStorage.getItem('authorizedUser');
    if (loggedUserStr) {
      try { const u = JSON.parse(loggedUserStr); setUser({ fullName: u.fullName || `${u.firstName || ''} ${u.lastName || ''}`.trim() || 'User', email: u.email || '' }); } catch {}
    }
    fetchOverview();
  }, []);

  const getGreeting = () => { const hrs = new Date().getHours(); return hrs < 12 ? 'Good Morning' : hrs < 17 ? 'Good Afternoon' : 'Good Evening'; };
  const formatDate = (dateStr: string) => { if (!dateStr) return 'N/A'; return new Date(dateStr).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }); };
  const formatRelativeTime = (dateStr: string) => {
    if (!dateStr) return '';
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffMins < 1) return 'Just now'; if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`; if (diffDays === 1) return 'Yesterday'; return `${diffDays}d ago`;
  };
  const getCalculatorTitle = (type: string) => CALCULATOR_TITLES[type] || type.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  const getPrimaryValue = (calc: RecentCalc) => { const outputs = calc.result || calc.outputs; if (outputs?.cards?.length) { const primary = outputs.cards.find(c => c.type === 'primary') || outputs.cards[0]; return primary.value; } return '-'; };

  const calcCount = overview?.totalCalculations || 0;

  return (
    <div className="space-y-6">
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="lcd-viewport lcd-grid-overlay h-20 animate-pulse" />
          ))}
        </div>
      ) : isError ? (
        <div className="lcd-viewport p-8 text-center">
          <div className="relative z-[3]">
            <div className="font-[var(--font-lcd)] text-sm text-[var(--danger)] mb-2">LOAD ERROR</div>
            <button onClick={fetchOverview} className="calc-key calc-key-accent px-4 py-2 text-xs font-[var(--font-lcd)]">RETRY</button>
          </div>
        </div>
      ) : (
        <>
          {/* Welcome banner */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius-card)] p-6">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <div className="font-[var(--font-lcd)] text-[var(--accent)] text-[10px] uppercase tracking-wider mb-1">
                  {getGreeting()}
                </div>
                <h2 className="text-xl font-bold text-[var(--text)]">{user.fullName}</h2>
                <p className="text-xs text-[var(--text-muted)] mt-1" style={{ fontFamily: 'var(--font-body)' }}>
                  {calcCount} calculation{calcCount !== 1 ? 's' : ''} completed
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => onSelectCalculator('mortgage-calculator')}
                  className="calc-key calc-key-accent px-4 py-2 text-[10px] font-[var(--font-lcd)]">NEW CALC</button>
                <button onClick={() => navigate('/dashboard/history')}
                  className="calc-key px-4 py-2 text-[10px] font-[var(--font-lcd)]">HISTORY</button>
              </div>
            </div>
          </div>

          {/* LCD Stat Chips */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'TOTAL CALCS', value: calcCount.toLocaleString() },
              { label: 'SAVED', value: (overview?.savedCount ?? 0).toLocaleString() },
              { label: 'MOST USED', value: overview?.mostUsedCalculator ? getCalculatorTitle(overview.mostUsedCalculator).slice(0, 12) : 'NONE' },
              { label: 'THIS MONTH', value: (overview?.thisMonthCalculations ?? 0).toLocaleString() },
            ].map((stat) => (
              <div key={stat.label} className="lcd-viewport lcd-grid-overlay p-3">
                <div className="relative z-[3]">
                  <div className="font-[var(--font-lcd)] text-[9px] text-[var(--text-muted)] uppercase tracking-wider">{stat.label}</div>
                  <div className="font-[var(--font-dseg)] text-lg text-[var(--text)] mt-1 truncate">{stat.value}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Launch Keys */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-[var(--font-lcd)] text-xs text-[var(--text)] uppercase tracking-wider">QUICK LAUNCH</h3>
              <button onClick={() => navigate('/dashboard/calculators')} className="font-[var(--font-lcd)] text-[10px] text-[var(--accent)] uppercase">VIEW ALL →</button>
            </div>
            <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
              {QUICK_LAUNCH.map(calc => (
                <button key={calc.id} type="button" onClick={() => onSelectCalculator(calc.id)}
                  aria-label={`Open ${calc.label.toLowerCase()} calculator`}
                  className="calc-key flex flex-col items-center justify-center gap-1.5 py-3 text-center cursor-pointer">
                  <calc.Icon className="h-4.5 w-4.5" size={18} strokeWidth={1.75} aria-hidden="true" />
                  <span className="font-[var(--font-lcd)] text-[8px] text-[var(--text-muted)]">{calc.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Recent History as LCD list */}
          {overview?.recentCalculations && overview.recentCalculations.length > 0 && (
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius-shell)] overflow-hidden">
              <div className="lcd-viewport lcd-grid-overlay rounded-none border-0 border-b border-[var(--border)] p-3">
                <div className="relative z-[3] font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase">RECENT CALCULATIONS</div>
              </div>
              <div>
                {overview.recentCalculations.slice(0, 5).map((calc) => {
                  const type = calc.calculatorType || calc.toolName;
                  return (
                    <div key={calc._id}
                      onClick={() => onSelectCalculator(type)}
                      className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border)] last:border-b-0 hover:bg-[var(--input-bg)] cursor-pointer transition-colors group">
                      <div className="flex items-center gap-3">
                        <span className="font-[var(--font-lcd)] text-[var(--accent)] text-xs">▸</span>
                        <span className="text-sm text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">{getCalculatorTitle(type)}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-[var(--font-dseg)] text-xs text-[var(--text-muted)]">{getPrimaryValue(calc)}</span>
                        <span className="font-[var(--font-lcd)] text-[9px] text-[var(--text-muted)]">{formatRelativeTime(calc.createdAt || calc.timestamp)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Monthly Activity Bar Chart */}
          {overview?.monthlyActivity && overview.monthlyActivity.length > 0 && (
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius-shell)] p-4">
              <div className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase tracking-wider mb-4">MONTHLY ACTIVITY</div>
              <div className="flex items-end gap-1 h-32">
                {overview.monthlyActivity.map(item => {
                  const maxCount = Math.max(...overview.monthlyActivity.map(m => m.count), 1);
                  const heightPct = Math.round((item.count / maxCount) * 100);
                  const d = new Date();
                  const nowYM = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                  const isActive = item._id === nowYM;
                  return (
                    <div key={item._id} className="flex-1 flex flex-col items-center gap-1">
                      <div className={`w-full transition-all ${isActive ? 'bg-[var(--accent)]' : 'bg-[var(--accent-dim)]'}`}
                        style={{ height: `${heightPct}%`, minHeight: 4 }} />
                      <span className="font-[var(--font-lcd)] text-[7px] text-[var(--text-muted)]">{getMonthLabel(item._id)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
