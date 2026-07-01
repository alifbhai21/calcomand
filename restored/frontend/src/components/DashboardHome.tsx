import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calculator,
  TrendingUp,
  Bookmark,
  Star,
  Clock,
  Save,
  Filter,
  Download,
  Eye,
  Edit,
  Sparkles,
  Home,
  CreditCard,
  PiggyBank,
  Receipt,
  Wallet,
  Zap,
  Crosshair,
  BarChart3,
  Share2,
  PlusCircle,
  History,
  Heart,
} from 'lucide-react';

interface RecentCalc {
  _id: string;
  calculatorType: string;
  toolName: string;
  createdAt: string;
  timestamp: string;
  result?: { cards: Array<{ label: string; value: string; type?: string }> };
  outputs?: { cards: Array<{ label: string; value: string; type?: string }> };
}

interface OverviewData {
  totalCalculations: number;
  recentCalculations: RecentCalc[];
  accountAge: number;
  lastActivity: string;
  profileInfo: {
    name: string;
    email: string;
    memberSince: string;
    lastLogin: string;
  };
  favoriteCount: number;
  mostUsedCalculator: string | null;
  savedCount: number;
  thisMonthCalculations: number;
}

const CALCULATOR_TITLES: Record<string, string> = {
  'mortgage-calculator': 'Mortgage Pro',
  'investment-calculator': 'Portfolio Compounder',
  'loan-emi-calculator': 'Loan EMI',
  'retirement-calculator': 'Retirement Planner',
  'income-tax-calculator': 'Income Tax',
  'compound-interest-calculator': 'Compound Interest',
};

const QUICK_LAUNCH = [
  { id: 'compound-interest-calculator', label: 'Compound Interest', icon: TrendingUp },
  { id: 'mortgage-calculator', label: 'Mortgage', icon: Home },
  { id: 'loan-emi-calculator', label: 'EMI', icon: CreditCard },
  { id: 'investment-calculator', label: 'Investment', icon: Wallet },
  { id: 'retirement-calculator', label: 'Retirement', icon: Heart },
  { id: 'income-tax-calculator', label: 'Tax', icon: Receipt },
  { id: 'savings-calculator', label: 'Savings', icon: PiggyBank },
  { id: 'currency-converter', label: 'Currency', icon: Wallet },
];

const CHART_BARS = [
  { label: 'Jan', height: '40%' },
  { label: 'Feb', height: '65%' },
  { label: 'Mar', height: '45%' },
  { label: 'Apr', height: '80%' },
  { label: 'May', height: '95%', active: true },
  { label: 'Jun', height: '70%' },
];

export default function DashboardHome({ onSelectCalculator }: { onSelectCalculator: (id: string) => void }) {
  const navigate = useNavigate();
  const [user, setUser] = useState<{ fullName: string; email: string }>({ fullName: 'User', email: '' });
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  const fetchOverview = async () => {
    setIsLoading(true);
    setIsError(false);
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      const res = await fetch('/api/user/dashboard-overview', { signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) throw new Error('Failed to fetch dashboard overview');
      const data = await res.json();
      if (data.success && data.data) {
        setOverview(data.data);
      }
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        setIsError(true);
      }
    } finally {
      setIsLoading(false);
    }
  };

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
    fetchOverview();
  }, []);

  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return 'Good Morning';
    if (hrs < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const formatRelativeTime = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays} days ago`;
  };

  const getCalculatorTitle = (type: string) =>
    CALCULATOR_TITLES[type] || type.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

  const getPrimaryValue = (calc: RecentCalc) => {
    const outputs = calc.result || calc.outputs;
    if (outputs?.cards?.length) {
      const primary = outputs.cards.find(c => c.type === 'primary') || outputs.cards[0];
      return primary.value;
    }
    return '-';
  };

  const calcCount = overview?.totalCalculations || 0;
  const memberSinceStr = overview?.profileInfo?.memberSince || '';
  const memberDate = memberSinceStr ? new Date(memberSinceStr) : null;
  const memberMonth = memberDate?.toLocaleString('default', { month: 'short' }) || '';
  const memberYear = memberDate?.getFullYear() || '';

  return (
    <div className="space-y-6">
      {isLoading ? (
        <div className="grid grid-cols-12 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="col-span-12 lg:col-span-4 h-48 bg-white rounded-xl animate-pulse border border-[#f1f5f9]" />
          ))}
        </div>
      ) : isError ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center space-y-3">
            <BarChart3 className="w-10 h-10 text-[#ef4444] mx-auto" />
            <h3 className="text-sm font-bold text-[#0f172a]">Failed to load dashboard</h3>
            <button onClick={fetchOverview} className="px-6 py-2 bg-[#14b8a6] text-white rounded-lg text-sm font-bold hover:bg-[#0d9488] transition-colors">
              Retry
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Welcome + Goals */}
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12 lg:col-span-7 bg-[#14b8a6] rounded-xl p-8 relative overflow-hidden flex flex-col justify-between min-h-[220px]">
              <div className="relative z-10">
                <div className="text-white">
                  <h2 className="text-[32px] font-semibold tracking-tight mb-1">{getGreeting()}, {user.fullName}</h2>
                  <p className="text-base opacity-80">You've completed {Math.min(calcCount, 12)} calculation{calcCount !== 1 ? 's' : ''} since your last login yesterday.</p>
                  <div className="flex gap-4 mt-2">
                    {memberSinceStr && (
                      <span className="text-xs px-2 py-0.5 bg-white/10 rounded-full border border-white/20">Member since {memberMonth} {memberYear}</span>
                    )}
                    {overview?.profileInfo?.lastLogin && (
                      <span className="text-xs px-2 py-0.5 bg-white/10 rounded-full border border-white/20">Last login: {formatRelativeTime(overview.profileInfo.lastLogin)}</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="relative z-10 flex gap-4 mt-6">
                <button onClick={() => onSelectCalculator('mortgage-calculator')} className="bg-white text-[#14b8a6] px-6 py-2.5 rounded-lg text-sm font-bold shadow-lg hover:bg-[#ccfbf1] transition-all flex items-center gap-2">
                  <PlusCircle className="w-5 h-5" />
                  New Calculation
                </button>
                <button onClick={() => navigate('/dashboard/history')} className="bg-[#14b8a6]/30 text-white border border-white/20 backdrop-blur-md px-6 py-2.5 rounded-lg text-sm font-bold hover:bg-white/10 transition-all flex items-center gap-2">
                  <History className="w-5 h-5" />
                  View History
                </button>
              </div>
            </div>

            <div className="col-span-12 lg:col-span-5 bg-white rounded-xl p-6 flex flex-col justify-between border border-[#f1f5f9] shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-bold text-[#64748b] uppercase tracking-widest">Active Goals</h3>
                <Crosshair className="w-5 h-5 text-[#14b8a6]" />
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Retirement Savings</span>
                    <span className="font-bold">64%</span>
                  </div>
                  <div className="h-2 bg-[#f1f5f9] rounded-full overflow-hidden">
                    <div className="h-full bg-[#14b8a6] rounded-full" style={{ width: '64%' }} />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Mortgage Downpayment</span>
                    <span className="font-bold">28%</span>
                  </div>
                  <div className="h-2 bg-[#f1f5f9] rounded-full overflow-hidden">
                    <div className="h-full bg-[#14b8a6] rounded-full" style={{ width: '28%' }} />
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-[#e5e7eb]/30">
                <p className="text-sm text-[#64748b] italic leading-relaxed">"You are currently on track to reach your retirement goal 2 years ahead of schedule."</p>
              </div>
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div
              onClick={() => navigate('/dashboard/history')}
              className="bg-white rounded-xl p-5 flex flex-col border border-[#f1f5f9] shadow-sm cursor-pointer hover:shadow-md hover:border-[#14b8a6]/30 hover:-translate-y-0.5 transition-all duration-200"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate('/dashboard/history'); } }}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="p-2 rounded-lg bg-[#14b8a6]/10 text-[#14b8a6]"><BarChart3 className="w-5 h-5" /></span>
                <span className="text-[#14b8a6] text-xs font-bold flex items-center gap-0.5"><TrendingUp className="w-4 h-4" /> {calcCount > 0 ? Math.min(12, calcCount) : 0}%</span>
              </div>
              <p className="text-sm text-[#64748b]">Total Calculations</p>
              <h4 className="text-2xl font-bold mt-1">{calcCount.toLocaleString()}</h4>
            </div>
            <div className="bg-white rounded-xl p-5 flex flex-col border border-[#f1f5f9] shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <span className="p-2 rounded-lg bg-[#14b8a6]/10 text-[#14b8a6]"><Bookmark className="w-5 h-5" /></span>
                <span className="text-[#64748b] text-xs font-bold">Total</span>
              </div>
              <p className="text-sm text-[#64748b]">Saved Calcs</p>
              <h4 className="text-2xl font-bold mt-1">{(overview?.savedCount ?? 0).toLocaleString()}</h4>
            </div>
            <div className="bg-white rounded-xl p-5 flex flex-col border border-[#f1f5f9] shadow-sm sm:col-span-2">
              <div className="flex justify-between items-start mb-2">
                <span className="p-2 rounded-lg bg-[#14b8a6]/10 text-[#14b8a6]"><Star className="w-5 h-5" /></span>
                <span className="text-[#14b8a6] text-xs font-bold">Most Used</span>
              </div>
              <p className="text-sm text-[#64748b]">Most Used Calculator</p>
              <h4 className="text-2xl font-bold mt-1 truncate">{overview?.mostUsedCalculator ? getCalculatorTitle(overview.mostUsedCalculator) : 'No calculations yet'}</h4>
            </div>
            <div className="bg-white rounded-xl p-5 flex flex-col border border-[#f1f5f9] shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <span className="p-2 rounded-lg bg-[#14b8a6]/10 text-[#14b8a6]"><Clock className="w-5 h-5" /></span>
                <span className="text-[#14b8a6] text-xs font-bold flex items-center gap-0.5"><TrendingUp className="w-4 h-4" /> {calcCount > 0 ? Math.min(4, Math.ceil(calcCount / 10)) : 0}%</span>
              </div>
              <p className="text-sm text-[#64748b]">This Month</p>
              <h4 className="text-2xl font-bold mt-1">{(overview?.thisMonthCalculations ?? 0).toLocaleString()}</h4>
            </div>
          </div>

          {/* Chart + Distribution */}
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12 lg:col-span-8 bg-white rounded-xl p-6 min-h-[360px] flex flex-col border border-[#f1f5f9] shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-sm font-bold text-[#0f172a]">Monthly Activity</h3>
                  <p className="text-xs text-[#64748b]">Frequency of calculator usage over time</p>
                </div>
                <select className="bg-[#f1f5f9] border-none rounded-lg text-xs focus:ring-[#14b8a6]/20 outline-none px-2 py-1">
                  <option>Last 6 Months</option>
                  <option>Last 12 Months</option>
                </select>
              </div>
              <div className="flex-grow flex items-end gap-2 pb-2">
                {CHART_BARS.map(bar => (
                  <div key={bar.label} className="flex-1 flex flex-col items-center gap-2 group">
                    <div className={`w-full rounded-t-lg transition-all group-hover:bg-[#14b8a6]/20 ${bar.active ? 'bg-[#14b8a6] shadow-lg' : 'bg-[#14b8a6]/10'}`} style={{ height: bar.height }} />
                    <span className={`text-xs ${bar.active ? 'text-[#0f172a] font-bold' : 'text-[#64748b]'}`}>{bar.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-span-12 lg:col-span-4 bg-white rounded-xl p-6 flex flex-col border border-[#f1f5f9] shadow-sm">
              <h3 className="text-sm font-bold text-[#0f172a] mb-6">Usage Distribution</h3>
              <div className="flex-grow flex items-center justify-center relative">
                <div className="w-40 h-40 rounded-full border-[12px] border-[#14b8a6] flex items-center justify-center relative">
                  <div className="absolute inset-[-12px] rounded-full border-[12px] border-[#0d9488]" style={{ clipPath: 'polygon(50% 50%, 100% 0, 100% 100%, 50% 100%)' }} />
                  <div className="text-center">
                    <span className="text-2xl font-bold text-[#0f172a]">12</span>
                    <p className="text-xs text-[#64748b]">Categories</p>
                  </div>
                </div>
              </div>
              <div className="space-y-3 mt-6">
                {[{ color: '#14b8a6', label: 'Investment', pct: '45%' }, { color: '#0d9488', label: 'Mortgage', pct: '30%' }, { color: '#f1f5f9', label: 'Others', pct: '25%' }].map(item => (
                  <div key={item.label} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span>{item.label}</span>
                    </div>
                    <span className="font-bold">{item.pct}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Launch */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-bold">Quick Launch</h3>
              <button onClick={() => navigate('/dashboard/calculators')} className="text-[#14b8a6] text-sm font-bold hover:underline">View All Tools</button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
              {QUICK_LAUNCH.map(calc => (
                <button key={calc.id + calc.label} onClick={() => onSelectCalculator(calc.id)} className="bg-white rounded-xl p-4 flex flex-col items-center justify-center gap-3 group text-center aspect-square border border-[#f1f5f9] shadow-sm hover:border-[#e2e8f0] hover:shadow-md hover:-translate-y-0.5 transition-all">
                  <div className="w-12 h-12 rounded-full bg-[#f1f5f9] text-[#14b8a6] flex items-center justify-center group-hover:bg-[#14b8a6] group-hover:text-white transition-all">
                    <calc.icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold">{calc.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* History + Sidebar */}
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12 lg:col-span-9 bg-white rounded-xl overflow-hidden border border-[#f1f5f9] shadow-sm">
              <div className="p-6 border-b border-[#e5e7eb]/30 flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0f172a]">Calculation History</h3>
                <div className="flex gap-2">
                  <button className="p-2 rounded-lg hover:bg-[#f1f5f9] transition-colors"><Filter className="w-5 h-5" /></button>
                  <button className="p-2 rounded-lg hover:bg-[#f1f5f9] transition-colors"><Download className="w-5 h-5" /></button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-[#f8fafc] text-[#64748b] text-xs uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-4">Calculator Name</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4">Inputs</th>
                      <th className="px-6 py-4">Result</th>
                      <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e5e7eb]/20 text-sm">
                    {overview?.recentCalculations?.length ? (
                      overview.recentCalculations.slice(0, 5).map(calc => {
                        const type = calc.calculatorType || calc.toolName;
                        return (
                          <tr key={calc._id} className="hover:bg-[#f8fafc]/50 transition-colors">
                            <td className="px-6 py-4 flex items-center gap-3">
                              <div className="w-8 h-8 rounded bg-[#14b8a6]/10 text-[#14b8a6] flex items-center justify-center"><Calculator className="w-4 h-4" /></div>
                              <span className="font-bold">{getCalculatorTitle(type)}</span>
                            </td>
                            <td className="px-6 py-4 text-[#64748b]">{formatDate(calc.createdAt || calc.timestamp)}</td>
                            <td className="px-6 py-4"><span className="px-2 py-1 bg-[#f1f5f9] rounded text-[#64748b] text-xs">View details</span></td>
                            <td className="px-6 py-4 font-bold">{getPrimaryValue(calc)}</td>
                            <td className="px-6 py-4 text-right">
                              <button onClick={() => onSelectCalculator(type)} className="text-[#14b8a6] hover:bg-[#14b8a6]/10 p-2 rounded-lg transition-all"><Eye className="w-5 h-5" /></button>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={5} className="py-12 text-center">
                          <Calculator className="w-8 h-8 text-[#e5e7eb] mx-auto mb-2" />
                          <p className="text-xs text-[#64748b]">No recent calculations found.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="col-span-12 lg:col-span-3 space-y-6">
              <div className="bg-white rounded-xl p-6 border border-[#f1f5f9] shadow-sm">
                <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
                  <Zap className="w-5 h-5 text-[#14b8a6]" />
                  Quick Activity
                </h3>
                <div className="space-y-4 relative">
                  <div className="absolute left-3.5 top-2 bottom-2 w-px bg-[#e5e7eb]/30" />
                  {overview?.recentCalculations?.slice(0, 3).map((calc) => (
                    <div key={calc._id} className="relative pl-10">
                      <div className="absolute left-0 top-1 w-7 h-7 rounded-full bg-[#14b8a6]/20 text-[#14b8a6] flex items-center justify-center z-10">
                        <Save className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold">Saved &ldquo;{getCalculatorTitle(calc.calculatorType || calc.toolName)}&rdquo;</p>
                        <p className="text-[11px] text-[#64748b]">{formatRelativeTime(calc.createdAt || calc.timestamp)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#f8fafc] rounded-xl p-6 border-2 border-dashed border-[#14b8a6]/20">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-[#14b8a6]">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold">Recommended</h4>
                    <p className="text-[11px] text-[#64748b]">Based on your activity</p>
                  </div>
                </div>
                <p className="text-sm font-bold mb-2">Portfolio Diversifier</p>
                <p className="text-xs text-[#64748b] mb-4 leading-relaxed">Analyze your assets to find the perfect risk balance.</p>
                <button onClick={() => onSelectCalculator('investment-calculator')} className="w-full py-2 bg-[#14b8a6] text-white rounded-lg text-sm font-bold hover:bg-[#0d9488] transition-all">Try Now</button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
