import React, { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard, Users, History, Save, Star, BarChart3, Activity,
  AlertTriangle, Wifi, Database, Bell, CreditCard, Settings, Search,
  ChevronLeft, ChevronRight, RefreshCw, Download, Copy, ExternalLink,
  TrendingUp, Eye, Calculator, LogOut, Loader2, X, Check, Filter,
  ArrowUpDown, ChevronDown, FileText, Shield, Zap, Globe, Clock
} from 'lucide-react';

type AdminPage =
  | 'dashboard' | 'users' | 'history' | 'saved' | 'favorites'
  | 'analytics' | 'auth' | 'activity' | 'errors' | 'api'
  | 'database' | 'notifications' | 'subscriptions' | 'settings' | 'search';

interface AdminPortalProps {
  token: string;
  onLogout: () => void;
}

const NAV_ITEMS: { id: AdminPage; label: string; icon: any; group: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Overview' },
  { id: 'users', label: 'Users', icon: Users, group: 'Management' },
  { id: 'history', label: 'History', icon: History, group: 'Management' },
  { id: 'saved', label: 'Saved Calcs', icon: Save, group: 'Management' },
  { id: 'favorites', label: 'Favorites', icon: Star, group: 'Management' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, group: 'Intelligence' },
  { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard, group: 'Intelligence' },
  { id: 'database', label: 'Database', icon: Database, group: 'System' },
  { id: 'notifications', label: 'Notifications', icon: Bell, group: 'System' },
  { id: 'settings', label: 'Settings', icon: Settings, group: 'System' },
];

function adminHeaders(): Record<string, string> {
  const token = sessionStorage.getItem('adminToken') || '';
  return token ? { 'x-admin-secret': token } : {};
}

function useFetch<T>(url: string, deps: any[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refetch = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(url, { headers: adminHeaders() });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setData(json);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch');
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => { refetch(); }, [refetch, ...deps]);

  return { data, loading, error, refetch };
}

function StatCard({ label, value, icon: Icon, color = 'teal' }: { label: string; value: any; icon: any; color?: string }) {
  const colors: Record<string, string> = {
    teal: 'bg-teal-50 text-teal-600',
    blue: 'bg-blue-50 text-blue-600',
    purple: 'bg-purple-50 text-purple-600',
    amber: 'bg-amber-50 text-amber-600',
    red: 'bg-red-50 text-red-600',
    green: 'bg-green-50 text-green-600',
  };
  return (
    <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
      <div className="flex justify-between items-start mb-3">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{label}</span>
        <span className={`p-2 rounded-lg ${colors[color] || colors.teal}`}><Icon className="w-4 h-4" /></span>
      </div>
      <span className="text-2xl font-black text-slate-800">{typeof value === 'number' ? value.toLocaleString() : value || '—'}</span>
    </div>
  );
}

function DataTable({ columns, data, onRowClick }: { columns: { key: string; label: string; render?: (v: any, row: any) => React.ReactNode }[]; data: any[]; onRowClick?: (row: any) => void }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
            {columns.map(c => <th key={c.key} className="p-3 text-left">{c.label}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50 font-semibold text-slate-600">
          {data.length === 0 ? (
            <tr><td colSpan={columns.length} className="py-12 text-center text-slate-400">No data found</td></tr>
          ) : data.map((row, i) => (
            <tr key={row._id || i} className="hover:bg-slate-50/50 cursor-pointer" onClick={() => onRowClick?.(row)}>
              {columns.map(c => (
                <td key={c.key} className="p-3">
                  {c.render ? c.render(row[c.key], row) : (row[c.key] ?? '—')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
      <span className="text-xs text-slate-400">Page {page} of {pages}</span>
      <div className="flex gap-1">
        <button onClick={() => onChange(Math.max(1, page - 1))} disabled={page <= 1} className="px-3 py-1 rounded border border-slate-200 text-xs font-bold disabled:opacity-30 cursor-pointer">Prev</button>
        <button onClick={() => onChange(Math.min(pages, page + 1))} disabled={page >= pages} className="px-3 py-1 rounded border border-slate-200 text-xs font-bold disabled:opacity-30 cursor-pointer">Next</button>
      </div>
    </div>
  );
}

function ExportButton({ data, filename }: { data: any[]; filename: string }) {
  const exportCSV = () => {
    if (!data.length) return;
    const headers = Object.keys(data[0]);
    const csv = [headers.join(','), ...data.map(row => headers.map(h => `"${String(row[h] ?? '').replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <button onClick={exportCSV} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition">
      <Download className="w-3.5 h-3.5" /> CSV
    </button>
  );
}

function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="h-10 bg-slate-100 rounded-lg" />
      ))}
    </div>
  );
}

function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6 shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-black text-slate-900 uppercase">{title}</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, []);
  return (
    <div className="fixed bottom-4 right-4 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 z-50 animate-fadeIn">
      <Check className="w-4 h-4 text-green-400" />
      <span className="text-xs font-bold">{message}</span>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// PAGES
// ═══════════════════════════════════════════════════════════════════

function DashboardPage() {
  const { data, loading, error, refetch } = useFetch<any>('/api/admin/stats');
  const { data: growthData } = useFetch<any>('/api/admin/charts/user-growth?days=30');
  const { data: calcChartData } = useFetch<any>('/api/admin/charts/calculations?days=30');
  const { data: popData } = useFetch<any>('/api/admin/charts/calculator-popularity');
  if (loading) return <Skeleton lines={6} />;
  if (error) return <div className="text-red-500 text-xs p-4">{error} <button onClick={refetch} className="underline">Retry</button></div>;
  const s = data?.data || {};
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-black text-slate-900">Dashboard Overview</h2>
          <p className="text-xs text-slate-400 mt-1">Real-time system statistics</p>
        </div>
        <button onClick={refetch} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"><RefreshCw className="w-3.5 h-3.5" /> Refresh</button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={s.totalUsers} icon={Users} color="blue" />
        <StatCard label="Active Today" value={s.activeUsersToday} icon={Activity} color="green" />
        <StatCard label="Active This Month" value={s.activeUsersThisMonth} icon={TrendingUp} color="teal" />
        <StatCard label="Premium Users" value={s.premiumUsers} icon={Star} color="amber" />
        <StatCard label="Total Calculations" value={s.totalCalculations} icon={Calculator} color="purple" />
        <StatCard label="Calcs Today" value={s.calculationsToday} icon={Zap} color="green" />
        <StatCard label="Calcs Yesterday" value={s.calculationsYesterday || 0} icon={Clock} color="blue" />
        <StatCard label="Calcs Last 7 Days" value={s.calculationsLast7Days || 0} icon={BarChart3} color="teal" />
        <StatCard label="This Month" value={s.calculationsThisMonth} icon={TrendingUp} color="teal" />
        <StatCard label="Previous Month" value={s.previousMonthCalculations || 0} icon={History} color="purple" />
        <StatCard label="Avg Calcs/Day" value={s.averageCalculationsPerDay || 0} icon={Activity} color="blue" />
        <StatCard label="Total Favorites" value={s.totalFavorites} icon={Star} color="amber" />
        <StatCard label="Saved Calculations" value={s.totalSavedCalculations} icon={Save} color="blue" />
        <StatCard label="Total History" value={s.totalHistoryRecords} icon={History} color="purple" />
        <StatCard label="Most Used" value={s.mostUsedCalculator?.split('-').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') || '—'} icon={Calculator} color="teal" />
        <StatCard label="Least Used" value={s.leastUsedCalculator?.split('-').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') || '—'} icon={Calculator} color="red" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
          <h3 className="text-xs font-black text-slate-400 uppercase mb-3">System Health</h3>
          <div className="space-y-2">
            <div className="flex justify-between text-xs"><span className="text-slate-500">Server</span><span className="font-bold text-green-600">{s.serverStatus || 'operational'}</span></div>
            <div className="flex justify-between text-xs"><span className="text-slate-500">API</span><span className="font-bold text-green-600">{s.apiStatus || 'operational'}</span></div>
            <div className="flex justify-between text-xs"><span className="text-slate-500">MongoDB</span><span className="font-bold text-green-600">{s.dbStatus || 'connected'}</span></div>
            <div className="flex justify-between text-xs"><span className="text-slate-500">Database</span><span className="font-bold text-slate-700">{s.dbName || '—'}</span></div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
          <h3 className="text-xs font-black text-slate-400 uppercase mb-3">User Breakdown</h3>
          <div className="space-y-2">
            <div className="flex justify-between text-xs"><span className="text-slate-500">Free Users</span><span className="font-bold">{s.freeUsers || 0}</span></div>
            <div className="flex justify-between text-xs"><span className="text-slate-500">Premium Users</span><span className="font-bold">{s.premiumUsers || 0}</span></div>
            <div className="flex justify-between text-xs"><span className="text-slate-500">New Today</span><span className="font-bold">{s.newRegistrationsToday || 0}</span></div>
          </div>
        </div>
        {s.favoriteToolCategories?.length > 0 && (
          <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
            <h3 className="text-xs font-black text-slate-400 uppercase mb-3">Top Tool Categories</h3>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {s.favoriteToolCategories.slice(0, 5).map((t: any) => (
                <div key={t._id} className="flex items-center justify-between text-xs">
                  <span className="text-slate-600">{t._id}</span>
                  <span className="font-mono text-slate-500">{t.count}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
          <h3 className="text-xs font-black text-slate-400 uppercase mb-3">Quick Info</h3>
          <div className="space-y-2">
            <div className="flex justify-between text-xs"><span className="text-slate-500">Total Notifications</span><span className="font-bold">{s.totalNotifications || 0}</span></div>
            <div className="flex justify-between text-xs"><span className="text-slate-500">Total Subscriptions</span><span className="font-bold">{s.totalSubscriptions || 0}</span></div>
            <div className="flex justify-between text-xs"><span className="text-slate-500">Total Leads</span><span className="font-bold">{s.totalLeads || 0}</span></div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {growthData?.data?.length > 0 && (
          <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
            <h3 className="text-xs font-black text-slate-400 uppercase mb-3">User Growth (30d)</h3>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {growthData.data.slice(-14).map((d: any) => (
                <div key={d._id} className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">{new Date(d._id).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                  <div className="flex items-center gap-2 flex-1 ml-2">
                    <div className="h-2 rounded-full bg-teal-400" style={{ width: `${Math.min(100, (d.count / Math.max(...growthData.data.map((x: any) => x.count))) * 100)}%` }} />
                    <span className="font-mono text-slate-600 w-6 text-right">{d.count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {calcChartData?.data?.length > 0 && (
          <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
            <h3 className="text-xs font-black text-slate-400 uppercase mb-3">Calculations (30d)</h3>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {calcChartData.data.slice(-14).map((d: any) => (
                <div key={d._id} className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">{new Date(d._id).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                  <div className="flex items-center gap-2 flex-1 ml-2">
                    <div className="h-2 rounded-full bg-purple-400" style={{ width: `${Math.min(100, (d.count / Math.max(...calcChartData.data.map((x: any) => x.count))) * 100)}%` }} />
                    <span className="font-mono text-slate-600 w-6 text-right">{d.count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {popData?.data?.length > 0 && (
          <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
            <h3 className="text-xs font-black text-slate-400 uppercase mb-3">Popular Calculators</h3>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {popData.data.map((d: any) => (
                <div key={d._id} className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700">{d._id}</span>
                  <div className="flex items-center gap-2 flex-1 ml-2">
                    <div className="h-2 rounded-full bg-amber-400" style={{ width: `${Math.min(100, (d.count / Math.max(...popData.data.map((x: any) => x.count))) * 100)}%` }} />
                    <span className="font-mono text-slate-600 w-6 text-right">{d.count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function UsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [selected, setSelected] = useState<any>(null);
  const [userDetail, setUserDetail] = useState<any>(null);
  const [toast, setToast] = useState('');
  const qs = `?page=${page}&limit=20${search ? `&search=${search}` : ''}${roleFilter ? `&role=${roleFilter}` : ''}`;
  const { data, loading, refetch } = useFetch<any>(`/api/admin/users${qs}`, [page, search, roleFilter]);

  useEffect(() => {
    if (!selected) { setUserDetail(null); return; }
    fetch(`/api/admin/users/${selected._id}`, { headers: adminHeaders() })
      .then(r => r.json())
      .then(d => { if (d.success) setUserDetail(d.user); })
      .catch(() => {});
  }, [selected]);

  const updateRole = async (id: string, role: string) => {
    await fetch(`/api/admin/users/${id}/role`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...adminHeaders() }, body: JSON.stringify({ role }) });
    setToast('Role updated'); refetch();
  };

  const toggleVerify = async (id: string, isVerified: boolean) => {
    await fetch(`/api/admin/users/${id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...adminHeaders() }, body: JSON.stringify({ isVerified: !isVerified }) });
    setToast('Status updated'); refetch();
  };

  const deleteUser = async (id: string) => {
    if (!confirm('Delete this user and all their data?')) return;
    await fetch(`/api/admin/users/${id}`, { method: 'DELETE', headers: adminHeaders() });
    setToast('User deleted'); refetch(); setSelected(null);
  };

  const users = data?.users || [];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-black text-slate-900">User Management</h2>
        <div className="flex gap-2">
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search users..." className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs w-48 focus:outline-none focus:border-teal-400" />
          <select value={roleFilter} onChange={e => { setRoleFilter(e.target.value); setPage(1); }} className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none">
            <option value="">All Roles</option>
            <option value="user">User</option>
            <option value="premium">Premium</option>
            <option value="admin">Admin</option>
          </select>
          <ExportButton data={users} filename="users.csv" />
        </div>
      </div>
      {loading ? <Skeleton lines={8} /> : (
        <>
          <DataTable
            columns={[
              { key: 'firstName', label: 'Name', render: (_, r) => <span className="font-bold text-slate-800">{r.firstName} {r.lastName}</span> },
              { key: 'email', label: 'Email' },
              { key: 'role', label: 'Role', render: (v) => <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${v === 'admin' ? 'bg-red-50 text-red-700' : v === 'premium' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>{v}</span> },
              { key: 'isVerified', label: 'Verified', render: (v) => v ? <span className="text-green-600 text-[10px] font-bold">YES</span> : <span className="text-red-500 text-[10px] font-bold">NO</span> },
              { key: 'totalCalculations', label: 'Calcs', render: (v) => <span className="font-mono">{v || 0}</span> },
              { key: 'favorites', label: 'Favs', render: (v) => <span className="font-mono">{v || 0}</span> },
              { key: 'createdAt', label: 'Joined', render: (v) => new Date(v).toLocaleDateString() },
              { key: 'lastLogin', label: 'Last Login', render: (v) => v ? new Date(v).toLocaleDateString() : '—' },
            ]}
            data={users}
            onRowClick={setSelected}
          />
          <Pagination page={page} pages={data?.pages || 1} onChange={setPage} />
        </>
      )}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="User Details">
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div><span className="text-slate-400 block">Name</span><span className="font-bold">{selected.firstName} {selected.lastName}</span></div>
              <div><span className="text-slate-400 block">Email</span><span className="font-bold">{selected.email}</span></div>
              <div><span className="text-slate-400 block">Role</span><span className="font-bold">{selected.role}</span></div>
              <div><span className="text-slate-400 block">Verified</span><span className="font-bold">{selected.isVerified ? 'Yes' : 'No'}</span></div>
              <div><span className="text-slate-400 block">Calculations</span><span className="font-bold">{selected.totalCalculations}</span></div>
              <div><span className="text-slate-400 block">Favorites</span><span className="font-bold">{selected.favorites}</span></div>
              <div><span className="text-slate-400 block">Saved Calcs</span><span className="font-bold">{userDetail?.savedCalculations ?? '—'}</span></div>
              <div><span className="text-slate-400 block">History Entries</span><span className="font-bold">{userDetail?.historyCount ?? '—'}</span></div>
            </div>
            <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
              <button onClick={() => updateRole(selected._id, selected.role === 'admin' ? 'user' : 'admin')} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold cursor-pointer">
                {selected.role === 'admin' ? 'Remove Admin' : 'Make Admin'}
              </button>
              <button onClick={() => toggleVerify(selected._id, selected.isVerified)} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold cursor-pointer">
                {selected.isVerified ? 'Unverify' : 'Verify'}
              </button>
              <button onClick={() => deleteUser(selected._id)} className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg text-xs font-bold cursor-pointer">Delete User</button>
            </div>
          </div>
        )}
      </Modal>
      {toast && <Toast message={toast} onClose={() => setToast('')} />}
    </div>
  );
}

function HistoryPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const qs = `?page=${page}&limit=20${search ? `&search=${search}` : ''}`;
  const { data, loading, refetch } = useFetch<any>(`/api/admin/history${qs}`, [page, search]);
  const [toast, setToast] = useState('');
  const records = data?.records || [];

  const deleteRecord = async (id: string) => {
    await fetch(`/api/admin/history/${id}`, { method: 'DELETE', headers: adminHeaders() });
    setToast('Record deleted'); refetch();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-black text-slate-900">Calculation History</h2>
        <div className="flex gap-2">
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search by calculator..." className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs w-48 focus:outline-none focus:border-teal-400" />
          <ExportButton data={records} filename="history.csv" />
        </div>
      </div>
      {loading ? <Skeleton lines={8} /> : (
        <>
          <DataTable
            columns={[
              { key: 'toolName', label: 'Calculator', render: (v) => <span className="font-bold text-slate-800">{(v || '—').split('-').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</span> },
              { key: 'userId', label: 'User', render: (_, r) => <span className="text-slate-500">{r.userId?.email || '—'}</span> },
              { key: 'timestamp', label: 'Date', render: (v) => new Date(v).toLocaleString() },
              { key: '_id', label: 'ID', render: (v) => <button onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(v); setToast('ID copied'); }} className="text-slate-400 hover:text-teal-500 font-mono text-[10px] cursor-pointer">{v?.slice(-8)}</button> },
            ]}
            data={records}
            onRowClick={(r) => { navigator.clipboard.writeText(JSON.stringify(r, null, 2)); setToast('Record copied to clipboard'); }}
          />
          <Pagination page={page} pages={data?.pages || 1} onChange={setPage} />
        </>
      )}
      {toast && <Toast message={toast} onClose={() => setToast('')} />}
    </div>
  );
}

function SavedPage() {
  const [page, setPage] = useState(1);
  const qs = `?page=${page}&limit=20`;
  const { data, loading } = useFetch<any>(`/api/admin/saved${qs}`, [page]);
  const records = data?.records || [];
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-black text-slate-900">Saved Calculations</h2>
        <ExportButton data={records} filename="saved.csv" />
      </div>
      {loading ? <Skeleton lines={8} /> : (
        <>
          <DataTable
            columns={[
              { key: 'title', label: 'Title', render: (v) => <span className="font-bold">{v || '—'}</span> },
              { key: 'toolId', label: 'Calculator' },
              { key: 'userId', label: 'User', render: (_, r) => r.userId?.email || '—' },
              { key: 'createdAt', label: 'Saved', render: (v) => new Date(v).toLocaleString() },
            ]}
            data={records}
          />
          <Pagination page={page} pages={data?.pages || 1} onChange={setPage} />
        </>
      )}
    </div>
  );
}

function FavoritesPage() {
  const [page, setPage] = useState(1);
  const qs = `?page=${page}&limit=20`;
  const { data, loading } = useFetch<any>(`/api/admin/favorites${qs}`, [page]);
  const records = data?.records || [];
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-black text-slate-900">Favorites</h2>
        <ExportButton data={records} filename="favorites.csv" />
      </div>
      {loading ? <Skeleton lines={8} /> : (
        <>
          <DataTable
            columns={[
              { key: 'toolId', label: 'Calculator', render: (v) => <span className="font-bold">{v}</span> },
              { key: 'userId', label: 'User', render: (_, r) => r.userId?.email || '—' },
              { key: 'createdAt', label: 'Created', render: (v) => new Date(v).toLocaleString() },
            ]}
            data={records}
          />
          <Pagination page={page} pages={data?.pages || 1} onChange={setPage} />
        </>
      )}
    </div>
  );
}

function AnalyticsPage() {
  const { data, loading } = useFetch<any>('/api/admin/analytics/summary');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const qs = `?page=${page}&limit=20${search ? `&search=${search}` : ''}`;
  const { data: eventsData, loading: eventsLoading } = useFetch<any>(`/api/admin/analytics${qs}`, [page, search]);
  const s = data?.data || {};
  const events = eventsData?.events || [];

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-black text-slate-900">Analytics</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Events" value={s.totalEvents} icon={BarChart3} color="teal" />
        <StatCard label="Today" value={s.todayEvents} icon={Zap} color="green" />
        <StatCard label="This Week" value={s.weekEvents} icon={TrendingUp} color="blue" />
        <StatCard label="This Month" value={s.monthEvents} icon={Activity} color="purple" />
      </div>
      {s.byTool?.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
          <h3 className="text-xs font-black text-slate-400 uppercase mb-3">Top Calculators</h3>
          <div className="space-y-2">
            {s.byTool.map((t: any) => (
              <div key={t._id} className="flex items-center justify-between text-xs">
                <span className="font-bold">{t._id}</span>
                <span className="font-mono text-slate-500">{t.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="flex gap-2">
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search events..." className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs w-48 focus:outline-none focus:border-teal-400" />
        <ExportButton data={events} filename="analytics.csv" />
      </div>
      {eventsLoading ? <Skeleton lines={6} /> : (
        <>
          <DataTable
            columns={[
              { key: 'eventType', label: 'Event', render: (v) => <span className="px-2 py-0.5 bg-slate-100 rounded text-[10px] font-bold">{v}</span> },
              { key: 'toolId', label: 'Tool' },
              { key: 'timestamp', label: 'Time', render: (v) => new Date(v).toLocaleString() },
              { key: 'deviceType', label: 'Device' },
            ]}
            data={events}
          />
          <Pagination page={page} pages={eventsData?.pages || 1} onChange={setPage} />
        </>
      )}
    </div>
  );
}

function SubscriptionsPage() {
  const [page, setPage] = useState(1);
  const [payPage, setPayPage] = useState(1);
  const { data: subsData, loading } = useFetch<any>(`/api/admin/subscriptions?page=${page}&limit=20`, [page]);
  const { data: paysData } = useFetch<any>(`/api/admin/payments?page=${payPage}&limit=20`, [payPage]);
  const subs = subsData?.records || [];
  const pays = paysData?.records || [];
  return (
    <div className="space-y-6">
      <h2 className="text-lg font-black text-slate-900">Subscriptions & Payments</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Subscriptions" value={subsData?.total || 0} icon={CreditCard} color="blue" />
        <StatCard label="Total Payments" value={paysData?.total || 0} icon={CreditCard} color="green" />
      </div>
      <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
        <h3 className="text-xs font-black text-slate-400 uppercase mb-3">Subscriptions</h3>
        {loading ? <Skeleton lines={5} /> : (
          <DataTable
            columns={[
              { key: 'userId', label: 'User', render: (_, r) => r.userId?.email || '—' },
              { key: 'plan', label: 'Plan', render: (v) => <span className={`px-2 py-0.5 rounded text-[10px] font-black ${v === 'premium' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>{v}</span> },
              { key: 'status', label: 'Status', render: (v) => <span className={`px-2 py-0.5 rounded text-[10px] font-black ${v === 'active' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>{v}</span> },
              { key: 'expiresAt', label: 'Expires', render: (v) => v ? new Date(v).toLocaleDateString() : '—' },
              { key: 'createdAt', label: 'Created', render: (v) => new Date(v).toLocaleDateString() },
            ]}
            data={subs}
          />
        )}
        <Pagination page={page} pages={subsData?.pages || 1} onChange={setPage} />
      </div>
      <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
        <h3 className="text-xs font-black text-slate-400 uppercase mb-3">Payment History</h3>
        <DataTable
          columns={[
            { key: 'userId', label: 'User', render: (_, r) => r.userId?.email || '—' },
            { key: 'amount', label: 'Amount', render: (v) => `$${(v / 100).toFixed(2)}` },
            { key: 'currency', label: 'Currency' },
            { key: 'status', label: 'Status' },
            { key: 'createdAt', label: 'Date', render: (v) => new Date(v).toLocaleString() },
          ]}
          data={pays}
        />
        <Pagination page={payPage} pages={paysData?.pages || 1} onChange={setPayPage} />
      </div>
    </div>
  );
}

function DatabasePage() {
  const { data, loading, refetch } = useFetch<any>('/api/admin/collections');
  const [selected, setSelected] = useState<string | null>(null);
  const [colData, setColData] = useState<any>(null);
  const [colLoading, setColLoading] = useState(false);
  const [colPage, setColPage] = useState(1);
  const [colSearch, setColSearch] = useState('');

  useEffect(() => {
    if (!selected) return;
    setColLoading(true);
    fetch(`/api/admin/collections/${selected}?page=${colPage}&limit=20${colSearch ? `&search=${colSearch}` : ''}`, { headers: adminHeaders() })
      .then(r => r.json())
      .then(d => { setColData(d); setColLoading(false); })
      .catch(() => setColLoading(false));
  }, [selected, colPage, colSearch]);

  const collections = data?.collections || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-black text-slate-900">Database Explorer</h2>
        <button onClick={refetch} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"><RefreshCw className="w-3.5 h-3.5" /> Refresh</button>
      </div>
      {loading ? <Skeleton lines={8} /> : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
            <h3 className="text-xs font-black text-slate-400 uppercase mb-3">Collections ({collections.length})</h3>
            <div className="space-y-1">
              {collections.map((c: any) => (
                <button key={c.name} onClick={() => { setSelected(c.name); setColPage(1); setColSearch(''); }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold cursor-pointer transition ${selected === c.name ? 'bg-teal-50 text-teal-700' : 'hover:bg-slate-50 text-slate-600'}`}>
                  {c.name} <span className="text-slate-400 font-normal ml-1">({c.documentCount})</span>
                </button>
              ))}
            </div>
          </div>
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
            {selected ? (
              <>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-black text-slate-400 uppercase">{selected} — {colData?.total || 0} documents</h3>
                  <div className="flex gap-2">
                    <input value={colSearch} onChange={e => { setColSearch(e.target.value); setColPage(1); }} placeholder="Search..." className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs w-40 focus:outline-none focus:border-teal-400" />
                    {colData?.documents && <ExportButton data={colData.documents} filename={`${selected}.csv`} />}
                  </div>
                </div>
                {colLoading ? <Skeleton lines={6} /> : (
                  <div className="overflow-x-auto max-h-[60vh] overflow-y-auto">
                    <pre className="text-[11px] font-mono text-slate-600 whitespace-pre-wrap bg-slate-50 p-4 rounded-lg">
                      {JSON.stringify(colData?.documents || [], null, 2)}
                    </pre>
                  </div>
                )}
                <Pagination page={colPage} pages={colData?.pages || 1} onChange={setColPage} />
              </>
            ) : (
              <div className="flex items-center justify-center h-64 text-slate-400 text-xs">Select a collection to view documents</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function NotificationsPage() {
  const [page, setPage] = useState(1);
  const { data, loading } = useFetch<any>(`/api/admin/notifications?page=${page}&limit=20`, [page]);
  const records = data?.records || [];
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-black text-slate-900">Notifications</h2>
          <p className="text-xs text-slate-400">{data?.unreadCount || 0} unread</p>
        </div>
        <ExportButton data={records} filename="notifications.csv" />
      </div>
      {loading ? <Skeleton lines={8} /> : (
        <>
          <DataTable
            columns={[
              { key: 'type', label: 'Type', render: (v) => <span className="px-2 py-0.5 bg-slate-100 rounded text-[10px] font-bold">{v}</span> },
              { key: 'title', label: 'Title', render: (v) => <span className="font-bold">{v}</span> },
              { key: 'message', label: 'Message', render: (v) => <span className="text-slate-500 truncate max-w-xs block">{v}</span> },
              { key: 'isRead', label: 'Read', render: (v) => v ? <Check className="w-3.5 h-3.5 text-green-500" /> : <X className="w-3.5 h-3.5 text-red-400" /> },
              { key: 'createdAt', label: 'Date', render: (v) => new Date(v).toLocaleString() },
            ]}
            data={records}
          />
          <Pagination page={page} pages={data?.pages || 1} onChange={setPage} />
        </>
      )}
    </div>
  );
}

function SettingsPage() {
  return (
    <div className="space-y-6">
      <h2 className="text-lg font-black text-slate-900">System Settings</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
          <h3 className="text-xs font-black text-slate-400 uppercase mb-4">Server Configuration</h3>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between"><span className="text-slate-500">Backend URL</span><span className="font-mono text-slate-700">{window.location.origin}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">API Status</span><span className="font-bold text-green-600">Operational</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Node Environment</span><span className="font-mono text-slate-700">{process.env.NODE_ENV || 'development'}</span></div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
          <h3 className="text-xs font-black text-slate-400 uppercase mb-4">Security</h3>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between"><span className="text-slate-500">Admin Auth</span><span className="font-bold text-green-600">Active</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Rate Limiting</span><span className="font-bold text-green-600">Enabled</span></div>
            <div className="flex justify-between"><span className="text-slate-500">CORS</span><span className="font-bold text-green-600">Configured</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any>(null);
  const [searching, setSearching] = useState(false);

  const doSearch = async () => {
    if (!query.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(`/api/admin/search?q=${encodeURIComponent(query)}`, { headers: adminHeaders() });
      const data = await res.json();
      setResults(data.results);
    } catch { }
    setSearching(false);
  };

  const sections = [
    { key: 'users', label: 'Users' },
    { key: 'history', label: 'History' },
    { key: 'favorites', label: 'Favorites' },
    { key: 'notifications', label: 'Notifications' },
    { key: 'contacts', label: 'Contacts' },
    { key: 'leads', label: 'Leads' },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-black text-slate-900">Global Search</h2>
      <div className="flex gap-2">
        <input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && doSearch()}
          placeholder="Search across all collections..." className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-teal-400" />
        <button onClick={doSearch} className="px-6 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1">
          {searching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />} Search
        </button>
      </div>
      {results && (
        <div className="space-y-4">
          {sections.map(s => {
            const items = results[s.key] || [];
            if (items.length === 0) return null;
            return (
              <div key={s.key} className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
                <h3 className="text-xs font-black text-slate-400 uppercase mb-3">{s.label} ({items.length})</h3>
                <div className="space-y-2">
                  {items.map((item: any) => (
                    <div key={item._id} className="text-xs p-2 bg-slate-50 rounded-lg font-mono">
                      {item.email || item.title || item.toolId || item.toolName || JSON.stringify(item).slice(0, 100)}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// MAIN ADMIN PORTAL
// ═══════════════════════════════════════════════════════════════════
export default function AdminPortal({ token, onLogout }: AdminPortalProps) {
  const [page, setPage] = useState<AdminPage>('dashboard');
  const [collapsed, setCollapsed] = useState(false);

  const pages: Record<AdminPage, React.ReactNode> = {
    dashboard: <DashboardPage />,
    users: <UsersPage />,
    history: <HistoryPage />,
    saved: <SavedPage />,
    favorites: <FavoritesPage />,
    analytics: <AnalyticsPage />,
    auth: <div className="text-xs text-slate-400 p-8 text-center">Auth logs — data available through Analytics page</div>,
    activity: <div className="text-xs text-slate-400 p-8 text-center">Admin activity logs — coming soon</div>,
    errors: <div className="text-xs text-slate-400 p-8 text-center">Error logs — coming soon</div>,
    api: <div className="text-xs text-slate-400 p-8 text-center">API monitoring — coming soon</div>,
    database: <DatabasePage />,
    notifications: <NotificationsPage />,
    subscriptions: <SubscriptionsPage />,
    settings: <SettingsPage />,
    search: <SearchPage />,
  };

  const groups = [...new Set(NAV_ITEMS.map(n => n.group))];

  return (
    <div className="flex h-screen bg-[var(--bg)]">
      {/* Sidebar */}
      <aside className={`${collapsed ? 'w-16' : 'w-64'} bg-[var(--surface)] border-r border-[var(--border)] flex flex-col transition-all duration-300 shrink-0`}>
        <div className={`p-4 border-b border-[var(--border)] flex items-center ${collapsed ? 'justify-center' : 'gap-3'}`}>
          <div className="w-8 h-8 bg-[var(--accent)] flex items-center justify-center text-[var(--text-on-accent)] shrink-0">
            <Shield className="w-4 h-4" />
          </div>
          {!collapsed && <span className="font-[var(--font-lcd)] text-xs text-[var(--text)] uppercase">ADMIN PANEL</span>}
        </div>
        <nav className="flex-1 overflow-y-auto p-2 space-y-1">
          {groups.map(group => (
            <div key={group}>
              {!collapsed && <div className="font-[var(--font-lcd)] text-[8px] text-[var(--text-muted)] uppercase tracking-widest px-3 pt-4 pb-1">{group}</div>}
              {NAV_ITEMS.filter(n => n.group === group).map(item => (
                <button key={item.id} onClick={() => setPage(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-[var(--font-lcd)] transition cursor-pointer ${
                    page === item.id ? 'bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]' : 'text-[var(--text-muted)] hover:bg-[var(--input-bg)] hover:text-[var(--text)]'
                  } ${collapsed ? 'justify-center' : ''}`}>
                  <item.icon className="w-4 h-4 shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="p-2 border-t border-[var(--border)]">
          <button onClick={() => setCollapsed(!collapsed)} className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs text-[var(--text-muted)] hover:bg-[var(--input-bg)] cursor-pointer">
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <><ChevronLeft className="w-4 h-4" /> <span className="font-[var(--font-lcd)]">COLLAPSE</span></>}
          </button>
          {!collapsed && (
            <button onClick={onLogout} className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[var(--danger)] hover:bg-[var(--danger)]/10 cursor-pointer mt-1">
              <LogOut className="w-4 h-4" /> <span className="font-[var(--font-lcd)]">LOGOUT</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="sticky top-0 bg-[var(--surface-2)] border-b border-[var(--border)] px-6 py-3 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <h1 className="font-[var(--font-lcd)] text-xs text-[var(--text)] uppercase tracking-wider">{page.replace(/-/g, ' ')}</h1>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setPage('search')} className="calc-key px-3 py-1.5 text-[10px] font-[var(--font-lcd)] flex items-center gap-1 cursor-pointer">
              <Search className="w-3 h-3" /> SEARCH
            </button>
          </div>
        </header>
        <div className="p-6 text-[var(--text)]">
          {pages[page]}
        </div>
      </main>
    </div>
  );
}
