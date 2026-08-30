import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface HistoryEntry {
  _id: string;
  calculatorType: string;
  toolName: string;
  inputData: Record<string, any>;
  inputs: Record<string, any>;
  result: { cards: Array<{ id: string; label: string; value: string; type?: string }> };
  outputs: { cards: Array<{ id: string; label: string; value: string; type?: string }> };
  createdAt: string;
  timestamp: string;
}

interface HistoryViewProps {
  onBack: () => void;
  onSelectCalculator: (id: string) => void;
}

const CALCULATOR_TITLES: Record<string, string> = {
  'mortgage-calculator': 'Mortgage Amortizer', 'investment-calculator': 'Portfolio Compounder',
  'loan-emi-calculator': 'Auto/Personal EMI', 'retirement-calculator': 'Retirement Planner',
  'income-tax-calculator': 'Income Tax Brackets', 'compound-interest-calculator': 'Compound Interest Calculator'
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
    setIsLoading(true); setIsError(false);
    try {
      const queryParams = new URLSearchParams({ page: String(page), limit: '10', sort: sortOrder, search, calculatorType: filterType });
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      const res = await fetch(`/api/history?${queryParams.toString()}`, { signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      if (data.success && data.data) { setHistory(data.data.history || []); setTotalPages(data.data.pages || 1); setTotalItems(data.data.total || 0); }
      else throw new Error('Invalid format');
    } catch (err: any) { if (err?.name !== 'AbortError') setIsError(true); } finally { setIsLoading(false); }
  };

  useEffect(() => { const timer = setTimeout(() => fetchHistory(), 300); return () => clearTimeout(timer); }, [page, filterType, sortOrder, search]);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Delete this history entry?')) return;
    try {
      const res = await fetch(`/api/history/${id}`, { method: 'DELETE' });
      if (res.ok) { if (history.length === 1 && page > 1) setPage(p => p - 1); else fetchHistory(); }
    } catch {}
  };

  const getCalculatorTitle = (type: string) => CALCULATOR_TITLES[type] || type.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  const formatKey = (key: string) => key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase());
  const formatValue = (val: any) => typeof val === 'number' ? val.toLocaleString() : typeof val === 'boolean' ? (val ? 'Yes' : 'No') : String(val);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="calc-key px-2 py-1.5 text-xs">←</button>
        <h1 className="font-[var(--font-lcd)] text-sm text-[var(--text)] uppercase tracking-wider">CALCULATION HISTORY</h1>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <input type="text" placeholder="SEARCH..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="bg-[var(--input-bg)] border border-[var(--border)] text-[var(--text)] text-xs font-[var(--font-lcd)] px-3 py-1.5 outline-none focus:border-[var(--accent)] flex-1 min-w-[180px] placeholder:text-[var(--text-muted)]" />
        <select value={filterType} onChange={(e) => { setFilterType(e.target.value); setPage(1); }}
          className="bg-[var(--input-bg)] border border-[var(--border)] text-[var(--text)] text-xs font-[var(--font-lcd)] px-3 py-1.5 outline-none cursor-pointer">
          <option value="">ALL CALCULATORS</option>
          {Object.entries(CALCULATOR_TITLES).map(([id, label]) => (<option key={id} value={id}>{label}</option>))}
        </select>
        <select value={sortOrder} onChange={(e) => { setSortOrder(e.target.value); setPage(1); }}
          className="bg-[var(--input-bg)] border border-[var(--border)] text-[var(--text)] text-xs font-[var(--font-lcd)] px-3 py-1.5 outline-none cursor-pointer">
          <option value="desc">NEWEST FIRST</option>
          <option value="asc">OLDEST FIRST</option>
        </select>
      </div>

      {/* History list */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius-shell)] overflow-hidden">
        <div className="lcd-viewport lcd-grid-overlay rounded-none border-0 border-b border-[var(--border)] p-3">
          <div className="relative z-[3] font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase">
            HISTORY — {totalItems} RECORDS — PAGE {page} OF {totalPages}
          </div>
        </div>
        <div className="max-h-[600px] overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
          {isLoading ? (
            <div className="p-6 text-center font-[var(--font-lcd)] text-xs text-[var(--text-muted)]">LOADING...</div>
          ) : isError ? (
            <div className="p-8 text-center">
              <div className="font-[var(--font-dseg)] text-lg text-[var(--danger)] mb-2">ERROR</div>
              <button onClick={fetchHistory} className="calc-key calc-key-accent px-4 py-2 text-xs font-[var(--font-lcd)]">RETRY</button>
            </div>
          ) : history.length === 0 ? (
            <div className="p-8 text-center font-[var(--font-lcd)] text-xs text-[var(--text-muted)]">NO RECORDS FOUND</div>
          ) : (
            history.map((entry) => {
              const type = entry.calculatorType || entry.toolName;
              const date = new Date(entry.createdAt || entry.timestamp).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
              const isExpanded = expandedId === entry._id;
              const inputsObj = entry.inputData || entry.inputs || {};
              const outputsObj = entry.result || entry.outputs || {};
              return (
                <div key={entry._id} className="border-b border-[var(--border)] last:border-b-0">
                  <div onClick={() => setExpandedId(isExpanded ? null : entry._id)}
                    className="flex items-center justify-between px-4 py-3 hover:bg-[var(--input-bg)] cursor-pointer transition-colors group">
                    <div className="flex items-center gap-3">
                      <span className="font-[var(--font-lcd)] text-[var(--accent)] text-xs">▸</span>
                      <div>
                        <span className="text-sm text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">{getCalculatorTitle(type)}</span>
                        <span className="font-[var(--font-lcd)] text-[9px] text-[var(--text-muted)] ml-2">{date}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={(e) => { e.stopPropagation(); onSelectCalculator(type); }}
                        className="calc-key px-2 py-1 text-[9px] font-[var(--font-lcd)]">LAUNCH</button>
                      <button onClick={(e) => handleDelete(entry._id, e)}
                        className="text-[var(--danger)] text-[10px] font-[var(--font-lcd)] px-1 hover:opacity-80">DEL</button>
                      <span className="text-[var(--text-muted)] text-xs">{isExpanded ? '−' : '+'}</span>
                    </div>
                  </div>
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }} className="px-4 pb-3 overflow-hidden">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                          <div className="lcd-viewport-deep p-3">
                            <div className="font-[var(--font-lcd)] text-[9px] text-[var(--text-muted)] uppercase mb-2">INPUT PARAMETERS</div>
                            {Object.keys(inputsObj).map((key) => (
                              <div key={key} className="flex justify-between text-[10px] py-1 border-b border-[var(--border)] last:border-b-0">
                                <span className="text-[var(--text-muted)]">{formatKey(key)}</span>
                                <span className="font-[var(--font-mono)] text-[var(--text)]">{formatValue(inputsObj[key])}</span>
                              </div>
                            ))}
                          </div>
                          <div className="lcd-viewport-deep p-3">
                            <div className="font-[var(--font-lcd)] text-[9px] text-[var(--text-muted)] uppercase mb-2">COMPUTED PROJECTIONS</div>
                            <div className="grid grid-cols-1 gap-2">
                              {outputsObj?.cards?.map((card, i) => (
                                <div key={card.id || i} className={`p-2 text-center ${card.type === 'primary' ? 'bg-[var(--accent)]/10 border border-[var(--accent)]/20' : ''}`}>
                                  <div className="font-[var(--font-lcd)] text-[8px] text-[var(--text-muted)] uppercase">{card.label}</div>
                                  <div className="font-[var(--font-dseg)] text-sm text-[var(--text)]">{card.value}</div>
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
            })
          )}
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <button disabled={page === 1} onClick={() => setPage(p => Math.max(1, p - 1))}
            className="calc-key px-3 py-1.5 text-[10px] font-[var(--font-lcd)] disabled:opacity-40">← PREV</button>
          <span className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)]">PAGE {page} / {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            className="calc-key px-3 py-1.5 text-[10px] font-[var(--font-lcd)] disabled:opacity-40">NEXT →</button>
        </div>
      )}
    </div>
  );
}
