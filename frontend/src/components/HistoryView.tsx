import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Search, 
  Filter, 
  Trash2, 
  ChevronDown, 
  ChevronUp, 
  Calendar, 
  Calculator, 
  AlertCircle, 
  ChevronRight, 
  Info,
  Clock
} from 'lucide-react';

interface HistoryEntry {
  _id: string;
  calculatorType: string;
  toolName: string;
  inputData: Record<string, any>;
  inputs: Record<string, any>;
  result: {
    cards: Array<{ id: string; label: string; value: string; type?: string }>;
  };
  outputs: {
    cards: Array<{ id: string; label: string; value: string; type?: string }>;
  };
  createdAt: string;
  timestamp: string;
}

interface HistoryViewProps {
  onBack: () => void;
  onSelectCalculator: (id: string) => void;
}

const CALCULATOR_TITLES: Record<string, string> = {
  'mortgage-calculator': 'Mortgage Amortizer',
  'investment-calculator': 'Portfolio Compounder',
  'loan-emi-calculator': 'Auto/Personal EMI',
  'retirement-calculator': 'Retirement Planner',
  'income-tax-calculator': 'Income Tax Brackets',
  'compound-interest-calculator': 'Compound Interest Calculator'
};

export default function HistoryView({ onBack, onSelectCalculator }: HistoryViewProps) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchHistory = async () => {
    setIsLoading(true);
    setIsError(false);
    try {
      const queryParams = new URLSearchParams({
        page: String(page),
        limit: '10',
        sort: sortOrder,
        search: search,
        calculatorType: filterType
      });
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      const res = await fetch(`/api/history?${queryParams.toString()}`, { signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) throw new Error('Failed to fetch history');
      const data = await res.json();
      if (data.success && data.data) {
        setHistory(data.data.history || []);
        setTotalPages(data.data.pages || 1);
        setTotalItems(data.data.total || 0);
      } else {
        throw new Error('Invalid format');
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
    const timer = setTimeout(() => {
      fetchHistory();
    }, 300); // Debounce search changes

    return () => clearTimeout(timer);
  }, [page, filterType, sortOrder, search]);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this calculation history entry?')) return;
    try {
      const res = await fetch(`/api/history/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Deletion failed');
      const data = await res.json();
      if (data.success) {
        // Refresh page or update list
        if (history.length === 1 && page > 1) {
          setPage(prev => prev - 1);
        } else {
          fetchHistory();
        }
      }
    } catch (err) {
      alert('Failed to delete calculation history entry. Please try again.');
    }
  };

  const getCalculatorTitle = (type: string) => {
    return CALCULATOR_TITLES[type] || type.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  const formatKey = (key: string) => {
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .replace(/Curr$/, ' Currency')
      .replace(/Amt$/, ' Amount')
      .replace(/Int$/, ' Interest');
  };

  const formatValue = (val: any) => {
    if (typeof val === 'number') {
      return val.toLocaleString();
    }
    if (typeof val === 'boolean') {
      return val ? 'Yes' : 'No';
    }
    return String(val);
  };

  return (
    <div className="w-full space-y-8 select-none">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 border border-slate-100 p-8 rounded-3xl">
        <div className="space-y-2">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#14B8A6] duration-150 uppercase tracking-wider font-mono cursor-pointer mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </button>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <Clock className="w-8 h-8 text-[#14B8A6]" />
            <span>Calculation History</span>
          </h1>
          <p className="text-xs text-slate-500 font-semibold max-w-xl">
            Review, inspect, or delete your previously completed calculations and compounding simulations below.
          </p>
        </div>
      </div>

      {/* Filters & Search controls */}
      <div className="bg-white border border-slate-200/80 rounded-[24px] p-6 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search engine type..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-xs font-semibold text-slate-800 pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-[#14B8A6] outline-none transition"
          />
        </div>

        <div className="flex flex-wrap gap-3 w-full md:w-auto items-center justify-end">
          {/* Calculator Category Filter */}
          <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <Filter className="w-3.5 h-3.5 text-slate-400 mr-2" />
            <select
              value={filterType}
              onChange={(e) => { setFilterType(e.target.value); setPage(1); }}
              className="cursor-pointer bg-transparent text-xs font-bold text-slate-700 outline-none"
            >
              <option value="">All Calculators</option>
              {Object.entries(CALCULATOR_TITLES).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Order */}
          <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <span className="text-[10px] font-bold text-slate-400 mr-1.5 uppercase font-mono">Date:</span>
            <select
              value={sortOrder}
              onChange={(e) => { setSortOrder(e.target.value); setPage(1); }}
              className="cursor-pointer bg-transparent text-xs font-bold text-slate-700 outline-none"
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main List Container */}
      <div className="bg-white border border-slate-200/80 rounded-[24px] shadow-sm p-6 sm:p-8 space-y-6">
        {isLoading ? (
          <div className="space-y-4 py-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-16 w-full bg-slate-100 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : isError ? (
          <div className="py-12 text-center max-w-sm mx-auto space-y-4">
            <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">Communication Failure</h3>
              <p className="text-xs text-slate-500 font-semibold mt-1">Failed to retrieve your calculation logs from the backend database server.</p>
            </div>
            <button
              onClick={fetchHistory}
              className="px-4 py-2 bg-[#14B8A6] hover:bg-tealHover text-white text-xs font-bold uppercase tracking-wider font-mono rounded-xl cursor-pointer duration-200"
            >
              Retry Connection
            </button>
          </div>
        ) : history.length === 0 ? (
          <div className="py-16 text-center max-w-sm mx-auto">
            <Calculator className="w-10 h-10 text-slate-200 mx-auto mb-3 animate-bounce" />
            <h3 className="text-sm font-bold text-slate-700">No Calculation Records Found</h3>
            <p className="text-xs text-slate-400 font-semibold mt-1">Launch an engine on the home screen to perform simulations and view history logs here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider font-mono px-2 flex justify-between">
              <span>Recorded Calculations Logs ({totalItems})</span>
              <span>Showing Page {page} of {totalPages}</span>
            </div>

            <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl overflow-hidden">
              {history.map((entry) => {
                const type = entry.calculatorType || entry.toolName;
                const date = new Date(entry.createdAt || entry.timestamp).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                });
                const isExpanded = expandedId === entry._id;
                const inputsObj = entry.inputData || entry.inputs || {};
                const outputsObj = entry.result || entry.outputs || {};
                
                return (
                  <div key={entry._id} className="hover:bg-slate-50/35 transition-colors">
                    {/* Collapsed view header */}
                    <div 
                      onClick={() => setExpandedId(isExpanded ? null : entry._id)}
                      className="p-4 sm:p-5 flex items-center justify-between gap-4 cursor-pointer select-none"
                    >
                      <div className="space-y-1">
                        <div className="font-extrabold text-xs text-slate-800 flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-[#14B8A6]" />
                          <span>{getCalculatorTitle(type)}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 shrink-0" />
                          <span>{date}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={(e) => { e.stopPropagation(); onSelectCalculator(type); }}
                          className="px-3 py-1.5 text-[10px] font-extrabold bg-[#14B8A6]/10 text-[#14B8A6] hover:bg-[#14B8A6] hover:text-white rounded-lg transition duration-200 flex items-center gap-1 font-mono uppercase cursor-pointer"
                        >
                          <span>Launch</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                        
                        <button
                          onClick={(e) => handleDelete(entry._id, e)}
                          className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition duration-200 cursor-pointer"
                          title="Purge calculation entry"
                        >
                          <Trash2 className="w-4.5 h-4.5" />
                        </button>

                        <div>
                           {isExpanded ? <ChevronUp className="w-4.5 h-4.5 text-slate-400" /> : <ChevronDown className="w-4.5 h-4.5 text-slate-400" />}
                        </div>
                      </div>
                    </div>

                    {/* Expanded details segment */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.25 }}
                          className="px-6 pb-6 pt-2 bg-slate-50/50 border-t border-slate-50 overflow-hidden"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                            {/* Inputs side */}
                            <div className="space-y-3">
                              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
                                <Info className="w-4.5 h-4.5 text-[#14B8A6]" />
                                <span>Input Parameters</span>
                              </h4>
                              <div className="bg-white border border-slate-100 rounded-xl p-4 divide-y divide-slate-50 shadow-xs">
                                {Object.keys(inputsObj).map((key) => (
                                  <div key={key} className="py-2 flex justify-between text-xs font-semibold">
                                    <span className="text-slate-400">{formatKey(key)}</span>
                                    <span className="text-slate-700 font-mono">{formatValue(inputsObj[key])}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Outputs side */}
                            <div className="space-y-3">
                              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
                                <Calculator className="w-4.5 h-4.5 text-[#14B8A6]" />
                                <span>Computed Projections</span>
                              </h4>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {outputsObj?.cards?.map((card, i) => (
                                  <div 
                                    key={card.id || i}
                                    className={`p-4 rounded-xl border flex flex-col justify-center text-center ${
                                      card.type === 'primary' 
                                        ? 'bg-[#14B8A6]/5 border-[#14B8A6]/20 text-[#14B8A6]' 
                                        : 'bg-white border-slate-100 text-slate-800'
                                    }`}
                                  >
                                    <span className="text-[9px] font-bold uppercase tracking-wider opacity-85 block mb-1">
                                      {card.label}
                                    </span>
                                    <span className="text-base font-black tracking-tight font-mono truncate">
                                      {card.value}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-slate-100 pt-6 font-mono">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  className="px-4 py-2 border border-slate-200 text-xs font-bold text-slate-600 rounded-xl disabled:opacity-45 hover:border-[#14B8A6] transition duration-200 cursor-pointer disabled:cursor-not-allowed select-none"
                >
                  &larr; Previous Page
                </button>
                
                <span className="text-xs font-bold text-slate-500">
                  Page {page} of {totalPages}
                </span>

                <button
                  disabled={page === totalPages}
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  className="px-4 py-2 border border-slate-200 text-xs font-bold text-slate-600 rounded-xl disabled:opacity-45 hover:border-[#14B8A6] transition duration-200 cursor-pointer disabled:cursor-not-allowed select-none"
                >
                  Next Page &rarr;
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
