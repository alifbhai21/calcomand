import { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Eye, 
  Calculator, 
  Mail, 
  Award, 
  RefreshCw, 
  LogOut, 
  FileText, 
  Download, 
  CheckCircle2, 
  HelpCircle, 
  ArrowLeft, 
  Percent, 
  ShieldCheck, 
  AlertTriangle 
} from 'lucide-react';

interface AdminDashboardProps {
  token: string;
  onLogout: () => void;
}

interface SummaryStats {
  pageViews: number;
  calculations: number;
  leadsCount: number;
  activeTools: number;
  topPerforming: string;
  conversionRate: string;
}

interface Lead {
  email: string;
  sourceTool: string;
  date: string;
}

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  date: string;
  status: 'Unread' | 'Reviewed' | 'Closed';
}

interface ToolPerformance {
  id: string;
  name: string;
  views: number;
  calculations: number;
  conversionRate: string;
}

export default function AdminDashboardView({ token, onLogout }: AdminDashboardProps) {
  // States
  const [stats, setStats] = useState<SummaryStats | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  const [tools, setTools] = useState<ToolPerformance[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'tools' | 'leads' | 'contacts'>('overview');
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);

  // Quick action success notifications
  const [actionSuccess, setActionSuccess] = useState('');

  const fetchDashboardData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      // Parallel fetches for speed and efficiency
      const [statsRes, leadsRes, contactsRes, toolsRes] = await Promise.all([
        fetch('/api/analytics/summary'),
        fetch('/api/leads'),
        fetch('/api/contact'),
        fetch('/api/tools')
      ]);

      if (!statsRes.ok || !leadsRes.ok || !contactsRes.ok || !toolsRes.ok) {
        throw new Error('Failure response from server endpoints');
      }

      const [statsData, leadsData, contactsData, toolsData] = await Promise.all([
        statsRes.json(),
        leadsRes.json(),
        contactsRes.json(),
        toolsRes.json()
      ]);

      setStats(statsData);
      setLeads(leadsData);
      setContacts(contactsData);
      setTools(toolsData);
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to load real-time analytics stream. Verify server connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [token]);

  // Handle Quick Actions
  const handleGenerateSitemap = async () => {
    setActionSuccess('');
    try {
      const res = await fetch('/api/admin/sitemap', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.success) {
        setActionSuccess(data.message || 'Sitemap XML built successfully!');
        setTimeout(() => setActionSuccess(''), 4000);
      }
    } catch {
      alert('Sitemap generation failed.');
    }
  };

  const handleExportAnalytics = () => {
    setActionSuccess('');
    // Mock CSV Downloader
    const csvContent = "data:text/csv;charset=utf-8," 
      + ["Report ID,Metric Name,Value", "1,Total Page Views," + (stats?.pageViews || 0), "2,Total Calculations," + (stats?.calculations || 0), "3,Leads Captured," + (stats?.leadsCount || 0), "4,Conversion Rate," + (stats?.conversionRate || '0%')].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "fincalc_analytics_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setActionSuccess('Analytics report exported as CSV spreadsheet!');
    setTimeout(() => setActionSuccess(''), 4000);
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto bg-white rounded-3xl border border-slate-100 p-8 sm:p-12 shadow-sm space-y-8 font-sans" id="dashboard-loading-skeleton">
        {/* Skeleton Header */}
        <div className="flex justify-between items-center animate-pulse">
          <div className="space-y-2">
            <div className="h-4 w-28 bg-slate-100 rounded-md" />
            <div className="h-7 w-64 bg-slate-100 rounded-md" />
          </div>
          <div className="h-10 w-24 bg-slate-100 rounded-full" />
        </div>

        {/* Skeleton Grid Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-slate-50/50 rounded-2xl border border-slate-100 p-5 space-y-4">
              <div className="h-5 w-5 bg-slate-100 rounded-md" />
              <div className="space-y-2">
                <div className="h-4 w-12 bg-slate-100 rounded-md" />
                <div className="h-3 w-16 bg-slate-100 rounded-md" />
              </div>
            </div>
          ))}
        </div>

        {/* Skeleton Body Graph block */}
        <div className="h-64 bg-slate-50 rounded-3xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 font-sans" id="admin-dashboard-container">
      
      {/* HEADER BAR */}
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white border border-slate-100 rounded-2xl p-6 shadow-xs relative shrink-0">
        <div>
          <span className="text-[10px] font-black tracking-widest text-[#0D9488] bg-[#0D9488]/5 py-1 px-2.5 rounded-md uppercase">
            ADMIN PANEL Active
          </span>
          <h1 className="mt-1.5 text-2xl font-extrabold text-slate-900 tracking-tight leading-none">
            CalcCommand Admin Workspace
          </h1>
          <p className="mt-2 text-xs text-slate-500 font-semibold uppercase">
            Realtime Operational Stream Analytics
          </p>
        </div>
        
        {/* Navigation Tab controls + Logout */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={fetchDashboardData}
            title="Refresh real-time streams"
            className="p-2 border border-slate-200 hover:border-[#0D9488] text-slate-500 hover:text-[#0D9488] transition rounded-xl cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            onClick={onLogout}
            className="px-4 py-2.5 bg-red-50 hover:bg-red-100/80 text-red-700 font-bold text-xs uppercase tracking-wider rounded-xl transition flex items-center gap-1.5 cursor-pointer ml-auto sm:ml-0"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      {/* QUICK STATUS NOTIFICATIONS */}
      {actionSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs sm:text-sm font-semibold rounded-2xl flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* ERROR STREAM ALERT */}
      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-100 text-red-805 text-xs font-semibold rounded-2xl flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-red-650 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* METRIC ROW BANNER CARDS */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* CARD 1: Views */}
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs hover:shadow-sm transition flex flex-col justify-between">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Total Traffic Views</span>
            <div className="h-7 w-7 rounded-lg bg-teal-50 text-[#0D9488] flex items-center justify-center">
              <Eye className="h-4 w-4" />
            </div>
          </div>
          <div>
            <span className="text-xl sm:text-2xl font-black text-slate-800 font-sans tracking-tight">
              {(stats?.pageViews || 0).toLocaleString()}
            </span>
            <span className="block text-[10px] text-slate-403 text-slate-400 font-semibold uppercase mt-1">
              Platform aggregates
            </span>
          </div>
        </div>

        {/* CARD 2: Calculations */}
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs hover:shadow-sm transition flex flex-col justify-between">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Calculations Solves</span>
            <div className="h-7 w-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Calculator className="h-4 w-4" />
            </div>
          </div>
          <div>
            <span className="text-xl sm:text-2xl font-black text-slate-800 font-sans tracking-tight">
              {(stats?.calculations || 0).toLocaleString()}
            </span>
            <span className="block text-[10px] text-slate-403 text-slate-400 font-semibold uppercase mt-1">
              Active computations
            </span>
          </div>
        </div>

        {/* CARD 3: Leads count */}
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs hover:shadow-sm transition flex flex-col justify-between">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Leads Newsletter</span>
            <div className="h-7 w-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Mail className="h-4 w-4" />
            </div>
          </div>
          <div>
            <span className="text-xl sm:text-2xl font-black text-slate-800 font-sans tracking-tight">
              {(stats?.leadsCount || 0).toLocaleString()}
            </span>
            <span className="block text-[10px] text-slate-403 text-slate-400 font-semibold uppercase mt-1">
              Active CRM Profiles
            </span>
          </div>
        </div>

        {/* CARD 4: Conv Rate & Top performing */}
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs hover:shadow-sm transition flex flex-col justify-between">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Solving Conversion</span>
            <div className="h-7 w-7 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <Percent className="h-4 w-4" />
            </div>
          </div>
          <div>
            <span className="text-xl sm:text-2xl font-black text-slate-805 font-sans tracking-tight text-[#0D9488]">
              {stats?.conversionRate || '0%'}
            </span>
            <span className="block text-[10px] text-slate-403 text-slate-400 font-semibold uppercase mt-1 truncate">
              Top: {stats?.topPerforming || 'Mortgage'}
            </span>
          </div>
        </div>
      </section>

      {/* DASHBOARD TAB NAV */}
      <nav className="flex border-b border-slate-150 text-xs font-bold font-sans">
        {(['overview', 'tools', 'leads', 'contacts'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 sm:px-6 py-3.5 border-b-2 uppercase tracking-wider cursor-pointer font-extrabold ${
              activeTab === tab 
                ? 'border-[#0D9488] text-[#0D9488]' 
                : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </nav>

      {/* TAB CONTENTS - ROUTING */}
      {activeTab === 'overview' && (
        <div className="space-y-8 animate-fadeIn">
          
          {/* ANALYTICS CHARTS SECTION (Interactive premium SVG Line curves) */}
          <section className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs">
            <header className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 uppercase">
                  Website Traffic &amp; Calculations Monthly Trends
                </h3>
                <p className="text-[11px] text-slate-400 font-semibold uppercase">
                  Aggregate monthly views compared with mathematical session payouts
                </p>
              </div>
              
              <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-wider">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#0D9488]" />
                  <span className="text-slate-600">Page Views</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span className="text-slate-600">Calculations</span>
                </div>
              </div>
            </header>

            {/* Custom interactive responsive Area SVG graph */}
            <div className="w-full h-64 bg-[#FCFDFD] border border-slate-100 rounded-2xl p-4 flex items-center justify-center relative">
              <svg 
                viewBox="0 0 600 200" 
                className="w-full h-full text-slate-400 select-none"
                preserveAspectRatio="none"
              >
                {/* Horizontal Guide Lines */}
                <line x1="0" y1="40" x2="600" y2="40" stroke="#f1f3f3" strokeWidth="1" strokeDasharray="3,3" />
                <line x1="0" y1="80" x2="600" y2="80" stroke="#f1f3f3" strokeWidth="1" strokeDasharray="3,3" />
                <line x1="0" y1="120" x2="600" y2="120" stroke="#f1f3f3" strokeWidth="1" strokeDasharray="3,3" />
                <line x1="0" y1="160" x2="600" y2="160" stroke="#f1f3f3" strokeWidth="1" strokeDasharray="3,3" />

                {/* AREA CHART PATHS */}
                {/* Views curve (Primary #0D9488 teal) info: Jan, Feb, Mar, Apr, May, June */}
                {/* points: (20,170) -> (120,120) -> (220,140) -> (320,80) -> (420,50) -> (580,30) */}
                <defs>
                  <linearGradient id="gradientViews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0D9488" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="#0D9488" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="gradientCalculations" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34D399" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="#34D399" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                
                {/* Fill Area */}
                <path 
                  d="M 20 170 Q 120 120 220 140 T 320 80 T 420 50 T 580 30 L 580 180 L 20 180 Z" 
                  fill="url(#gradientViews)" 
                />
                <path 
                  d="M 20 180 Q 120 150 220 160 T 320 110 T 420 80 T 580 70 L 580 180 L 20 180 Z" 
                  fill="url(#gradientCalculations)" 
                />

                {/* Line Curves */}
                <path 
                  d="M 20 170 Q 120 120 220 140 T 320 80 T 420 50 T 580 30" 
                  fill="none" 
                  stroke="#0D9488" 
                  strokeWidth="3.5" 
                  strokeLinecap="round" 
                />
                <path 
                  d="M 20 180 Q 120 150 220 160 T 320 110 T 420 80 T 580 70" 
                  fill="none" 
                  stroke="#34D399" 
                  strokeWidth="3" 
                  strokeLinecap="round" 
                />

                {/* Interactive Dot points */}
                <circle cx="20" cy="170" r="4.5" fill="#0D9488" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx="120" cy="120" r="4.5" fill="#0D9488" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx="220" cy="140" r="4.5" fill="#0D9488" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx="320" cy="80" r="4.5" fill="#0D9488" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx="420" cy="50" r="4.5" fill="#0D9488" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx="580" cy="30" r="4.5" fill="#0D9488" stroke="#ffffff" strokeWidth="1.5" />

                {/* Month Indicators */}
                <text x="20" y="195" fill="#94a3b8" fontSize="9" fontWeight="bold" textAnchor="middle">JAN</text>
                <text x="120" y="195" fill="#94a3b8" fontSize="9" fontWeight="bold" textAnchor="middle">FEB</text>
                <text x="220" y="195" fill="#94a3b8" fontSize="9" fontWeight="bold" textAnchor="middle">MAR</text>
                <text x="320" y="195" fill="#94a3b8" fontSize="9" fontWeight="bold" textAnchor="middle">APR</text>
                <text x="420" y="195" fill="#94a3b8" fontSize="9" fontWeight="bold" textAnchor="middle">MAY</text>
                <text x="580" y="195" fill="#94a3b8" fontSize="9" fontWeight="bold" textAnchor="end">JUN (CURRENT)</text>
              </svg>
            </div>
          </section>

          {/* TWO COLUMN GRID BELOW GRAPH */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* 1. COLUMN: QUICK OPERATIONS CONTROLS */}
            <section className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-3 mb-4 uppercase">
                  Quick Controls
                </h3>
                <p className="text-xs text-slate-500 font-medium leading-relaxed mb-6">
                  Manage static parameters, export raw logs, and control XML discoverability.
                </p>
                
                <div className="space-y-3">
                  <button
                    onClick={handleGenerateSitemap}
                    className="w-full py-3.5 bg-slate-50 hover:bg-[#0D9488]/5 border border-slate-200 hover:border-[#0D9488] text-slate-700 hover:text-[#0D9488] font-bold text-xs uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <FileText className="h-4 w-4" />
                    Rebuild XML Sitemap
                  </button>

                  <button
                    onClick={handleExportAnalytics}
                    className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    Export Analytics CSV
                  </button>
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-400 font-bold uppercase">
                <ShieldCheck className="h-4 w-4 text-[#0D9488]" />
                Authorized Admin Session Only
              </div>
            </section>

            {/* 2. COLUMN: RECENT LEADS (SUMMARY SNEAK PEEK) */}
            <section className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs lg:col-span-2">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                <h3 className="text-sm font-extrabold text-slate-900 uppercase">
                  Recent Leads Capture
                </h3>
                <button 
                  onClick={() => setActiveTab('leads')}
                  className="text-xs font-bold text-[#0D9488] hover:underline cursor-pointer"
                >
                  Manage All Leads &rarr;
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs font-sans text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-wider">
                      <th className="pb-2.5">Email</th>
                      <th className="pb-2.5">Source Calculator</th>
                      <th className="pb-2.5 text-right">Registered</th>
                    </tr>
                  </thead>
                  <tbody className="font-semibold text-slate-600 divide-y divide-slate-50">
                    {leads.slice(0, 4).map((lead, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        <td className="py-2.5 font-bold text-slate-800">{lead.email}</td>
                        <td className="py-2.5 text-slate-500 font-sans">{lead.sourceTool}</td>
                        <td className="py-2.5 text-right text-slate-400">
                          {new Date(lead.date).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                    {leads.length === 0 && (
                      <tr>
                        <td colSpan={3} className="py-6 text-center text-slate-450 italic">
                          No leads captured yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* DETAILED TOOLS TABLE TAB */}
      {activeTab === 'tools' && (
        <section className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs animate-fadeIn">
          <header className="mb-4">
            <h3 className="text-sm font-extrabold text-slate-900 uppercase">
              Calculators Performance Matrix
            </h3>
            <p className="text-[11px] text-slate-400 font-bold uppercase mt-1">
              Tracks views, session computations, and individual conversion percentage scores
            </p>
          </header>

          <div className="overflow-x-auto">
            <table className="w-full text-xs font-sans text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-150 text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50/50">
                  <th className="p-3">Calculator Tool</th>
                  <th className="p-3 text-center">Page Views</th>
                  <th className="p-3 text-center">Computations</th>
                  <th className="p-3 text-right">Conversion Ratio</th>
                </tr>
              </thead>
              <tbody className="font-bold text-slate-600 divide-y divide-slate-100">
                {tools.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50">
                    <td className="p-3 font-extrabold text-slate-800 font-sans">{item.name}</td>
                    <td className="p-3 text-center font-mono text-slate-700">{item.views.toLocaleString()}</td>
                    <td className="p-3 text-center font-mono text-slate-700">{item.calculations.toLocaleString()}</td>
                    <td className="p-3 text-right font-mono text-[#0D9488]">{item.conversionRate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* CRM NEWSLETTER LEADS TAB */}
      {activeTab === 'leads' && (
        <section className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs animate-fadeIn">
          <header className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 uppercase">
                Marketing CRM Hub &amp; Leads Directory
              </h3>
              <p className="text-[11px] text-slate-400 font-bold uppercase mt-1">
                Authorized user email databases collected for promotional marketing channels
              </p>
            </div>
            
            <span className="text-[10px] font-black text-[#0D9488] bg-[#0D9488]/10 py-1.5 px-3 rounded-full">
              {leads.length} LEADS REGISTERED
            </span>
          </header>

          <div className="overflow-x-auto">
            <table className="w-full text-xs font-sans text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-150 text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50/50">
                  <th className="p-3">Lead Email Coordinates</th>
                  <th className="p-3 font-sans">Acquisition Anchor</th>
                  <th className="p-3 text-right">Registration Date</th>
                </tr>
              </thead>
              <tbody className="font-bold text-slate-600 divide-y divide-slate-100">
                {leads.map((lead, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70">
                    <td className="p-3 text-slate-900 font-extrabold">{lead.email}</td>
                    <td className="p-3 text-slate-450 font-medium font-sans text-slate-500">{lead.sourceTool}</td>
                    <td className="p-3 text-right text-slate-400 font-mono">
                      {new Date(lead.date).toLocaleString()}
                    </td>
                  </tr>
                ))}
                {leads.length === 0 && (
                  <tr>
                    <td colSpan={3} className="p-10 text-center text-slate-450 italic">
                      Zero leads have opted in. Check newsletter integration.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* CRM CONTACT CLIENTS INBOX TAB */}
      {activeTab === 'contacts' && (
        <section className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs animate-fadeIn">
          <header className="mb-4">
            <h3 className="text-sm font-extrabold text-slate-900 uppercase">
              Inbox Contact Form Enquiries ({contacts.length})
            </h3>
            <p className="text-[11px] text-slate-400 font-bold uppercase mt-1">
              Read and review general questions, bug reports and promotional partnerships proposals
            </p>
          </header>

          <div className="overflow-x-auto">
            <table className="w-full text-xs font-sans text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-150 text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50/50">
                  <th className="p-3">Sender</th>
                  <th className="p-3">Email Address</th>
                  <th className="p-3">Subject Type</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="font-bold text-slate-600 divide-y divide-slate-100">
                {contacts.map((message) => (
                  <tr key={message.id} className="hover:bg-slate-50/50">
                    <td className="p-3 font-extrabold text-slate-800">{message.name}</td>
                    <td className="p-3 text-slate-500 font-medium">{message.email}</td>
                    <td className="p-3">
                      <span className="bg-slate-100 px-2.5 py-1 rounded-md text-[10px] font-extrabold text-slate-600">
                        {message.subject}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        message.status === 'Unread' 
                          ? 'bg-red-50 text-red-700' 
                          : message.status === 'Reviewed'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}>
                        {message.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => setSelectedMessage(message)}
                        className="px-3 py-1 bg-slate-100 hover:bg-[#0D9488]/10 hover:text-[#0D9488] rounded-lg transition font-bold"
                      >
                        Read Post &rarr;
                      </button>
                    </td>
                  </tr>
                ))}
                {contacts.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-10 text-center text-slate-450 italic">
                      No customer contact mails submitted yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* OVERLAY POPUP READER MODAL - SPECIFIC CLIENT MESSAGE READING */}
      {selectedMessage && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" id="message-reader-modal">
          <div className="bg-white rounded-3xl border border-slate-100 max-w-lg w-full p-6 sm:p-8 space-y-4 shadow-xl">
            <header className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div>
                <span className="bg-[#0D9488]/10 text-[#0D9488] px-2.5 py-0.5 rounded-md text-[10px] font-bold">
                  {selectedMessage.subject}
                </span>
                <h3 className="text-sm font-extrabold text-slate-805 mt-1">
                  Message Details
                </h3>
              </div>
              <button
                onClick={() => setSelectedMessage(null)}
                className="text-slate-400 hover:text-slate-700 font-sans font-bold text-sm bg-slate-50 p-1.5 h-7 w-7 flex items-center justify-center rounded-full border border-slate-200 cursor-pointer"
              >
                ✕
              </button>
            </header>

            <div className="space-y-3.5 text-xs text-slate-600 font-semibold leading-relaxed">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="block text-[10px] text-slate-400 uppercase font-black">Client Name</span>
                  <span className="font-extrabold text-slate-900">{selectedMessage.name}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400 uppercase font-black">Mailbox Coordinate</span>
                  <span className="font-extrabold text-slate-900 underline">{selectedMessage.email}</span>
                </div>
              </div>

              <div>
                <span className="block text-[10px] text-slate-400 uppercase font-black">Message Content</span>
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-slate-700 whitespace-pre-line text-xs font-medium max-h-48 overflow-y-auto leading-relaxed">
                  &quot;{selectedMessage.message}&quot;
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={async () => {
                    try {
                      const res = await fetch(`/api/admin/contacts/${selectedMessage.id}/status`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ status: 'closed' })
                      });
                      if (res.ok) {
                        setContacts(prev => prev.map(c => c.id === selectedMessage.id ? { ...c, status: 'Closed' } : c));
                      }
                    } catch {
                      setContacts(prev => prev.map(c => c.id === selectedMessage.id ? { ...c, status: 'Closed' } : c));
                    }
                    setSelectedMessage(null);
                  }}
                  className="flex-1 py-2.5 bg-[#0D9488] hover:bg-[#0b7c72] text-white text-xs font-bold uppercase rounded-xl transition cursor-pointer text-center"
                >
                  Mark as Reviewed / Close
                </button>
                <button
                  onClick={() => setSelectedMessage(null)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold uppercase rounded-xl transition cursor-pointer text-center"
                >
                  Back
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
