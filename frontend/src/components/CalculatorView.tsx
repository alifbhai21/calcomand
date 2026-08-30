import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { CalculatorSpec, CalculatorResult } from '../types';
import {
  ChevronDown, RefreshCw, Copy, Share2, Download,
  AlertTriangle, CheckCircle, FileSpreadsheet, Save, RotateCcw, X, ArrowDown,
} from 'lucide-react';
import DynamicChart from './DynamicChart';
import SEOSidebar from './SEOSidebar';
import { SEO_DATA } from '../data/seoData';
import {
  AnimatedNumber, FaqAccordion, LcdSlider, Breadcrumbs, FavoriteButton, Reveal,
  AdvancedSettings, CalcModeSelect, RelatedCalculators,
} from './calculator';

/* Calculators whose first-class "mode" select deserves calculation-target prominence */
const PROMOTED_MODE_FIELDS: Record<string, { fieldId: string; prompt: string }> = {
  'sales-tax-calculator': { fieldId: 'mode', prompt: 'What do you want to calculate?' },
  'percentage-calculator': { fieldId: 'mode', prompt: 'What do you want to calculate?' },
  'vat-calculator': { fieldId: 'mode', prompt: 'What do you want to calculate?' },
};

const FALLBACK_CURRENCIES: Record<string, string> = {
  AUD: "Australian Dollar", BGN: "Bulgarian Lev", BRL: "Brazilian Real", CAD: "Canadian Dollar",
  CHF: "Swiss Franc", CNY: "Chinese Renminbi Yuan", CZK: "Czech Koruna", DKK: "Danish Krone",
  EUR: "Euro", GBP: "British Pound Sterling", HKD: "Hong Kong Dollar", HUF: "Hungarian Forint",
  IDR: "Indonesian Rupiah", ILS: "Israeli New Sheqel", INR: "Indian Rupee", ISK: "Icelandic Króna",
  JPY: "Japanese Yen", KRW: "South Korean Won", MXN: "Mexican Peso", MYR: "Malaysian Ringgit",
  NOK: "Norwegian Krone", NZD: "New Zealand Dollar", PHP: "Philippine Peso", PLN: "Polish Złoty",
  RON: "Romanian Leu", SEK: "Swedish Krona", SGD: "Singapore Dollar", THB: "Thai Baht",
  TRY: "Turkish Lira", USD: "United States Dollar", ZAR: "South African Rand", BDT: "Bangladeshi Taka",
};

const FALLBACK_RATES: Record<string, number> = {
  USD: 1.0, EUR: 0.92, GBP: 0.78, JPY: 156.40, INR: 83.50, BDT: 117.50,
  CAD: 1.36, AUD: 1.51, CHF: 0.89, CNY: 7.24, BRL: 5.25, SGD: 1.34,
};

/* ────────────────────────────────────────────────
   Keyboard-accessible searchable select (listbox)
   ──────────────────────────────────────────────── */
function SearchableSelect({
  label, value, options, onChange
}: {
  label: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const el = listRef.current?.children[activeIdx] as HTMLElement | undefined;
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeIdx, isOpen]);

  const filtered = options.filter(o =>
    o.label.toLowerCase().includes(search.toLowerCase()) || o.value.toLowerCase().includes(search.toLowerCase())
  );

  const openPanel = useCallback(() => {
    const currentIdx = Math.max(0, options.findIndex(o => o.value === value));
    setSearch('');
    setActiveIdx(currentIdx);
    setIsOpen(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [options, value]);

  const selectOption = (val: string) => {
    onChange(val);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openPanel();
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const opt = filtered[activeIdx];
      if (opt) selectOption(opt.value);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
    }
  };

  const selectedOpt = options.find(o => o.value === value);

  return (
    <div className="relative py-2 border-b border-[var(--border)] last:border-b-0" ref={containerRef} onKeyDown={handleKeyDown}>
      <span id={`${label.replace(/\s+/g, '-')}-label`} className="font-[var(--font-lcd)] text-[var(--text-muted)] uppercase text-[10px] block mb-1">
        {label}
      </span>
      <button
        type="button"
        onClick={() => (isOpen ? setIsOpen(false) : openPanel())}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-labelledby={`${label.replace(/\s+/g, '-')}-label`}
        className="flex w-full cursor-pointer items-center justify-between rounded-sm px-0.5 py-1 text-left hover:hover:bg-[var(--surface-2)] transition-colors"
      >
        <span className="font-[var(--font-dseg)] text-sm text-[var(--text)] truncate pr-2">
          {selectedOpt ? selectedOpt.label : value}
        </span>
        <ChevronDown className={`h-3 w-3 shrink-0 text-[var(--text-muted)] transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {isOpen && (
        <div className="absolute z-50 left-0 right-0 mt-1 bg-[var(--surface-2)] border border-[var(--border)] p-2 shadow-xl">
          <input
            ref={inputRef}
            type="text"
            placeholder="Search…"
            aria-label={`Search ${label.toLowerCase()} options`}
            value={search}
            onChange={(e) => { setSearch(e.target.value); setActiveIdx(0); }}
            className="w-full bg-[var(--surface)] px-2 py-1.5 text-xs font-[var(--font-lcd)] text-[var(--text)] outline-none mb-1 border border-[var(--border)]"
          />
          <ul ref={listRef} role="listbox" aria-label={label} className="max-h-52 overflow-y-auto">
            {filtered.map((opt, idx) => (
              <li key={opt.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={opt.value === value}
                  onClick={() => selectOption(opt.value)}
                  onMouseEnter={() => setActiveIdx(idx)}
                  className={`w-full cursor-pointer px-2 py-1.5 text-left text-xs font-[var(--font-lcd)] ${
                    opt.value === value
                      ? 'bg-[var(--text)] text-[var(--surface)]'
                      : idx === activeIdx
                        ? 'bg-[var(--surface-2)] text-[var(--text)]'
                        : 'text-[var(--text)]'
                  }`}
                >
                  {opt.label}
                </button>
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="px-2 py-1.5 text-xs font-[var(--font-lcd)] text-[var(--text-muted)]">No matches</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ──────────────────────────────────────────────── */

interface CalculatorViewProps {
  spec: CalculatorSpec;
  currencySymbol: string;
  currencyCode: string;
  onBack: () => void;
  /** True when the visitor is signed in — gates account sync only, never calculation. */
  canSync?: boolean;
  savedStates?: Record<string, any>;
  onSelectCalculator?: (id: string) => void;
  calculatorTitleMap?: Record<string, string>;
  onCalculate?: (id: string) => void;
}

export default function CalculatorView({
  spec, currencySymbol, currencyCode, onBack, canSync = false, onSelectCalculator, calculatorTitleMap, onCalculate
}: CalculatorViewProps) {
  const reduceMotion = useReducedMotion();
  const [inputs, setInputs] = useState<Record<string, any>>(() => {
    const defaultData: Record<string, any> = {};
    const urlParams = new URLSearchParams(window.location.search);
    const landingRevenue = localStorage.getItem('landing_revenue_input');
    spec.inputs.forEach((inp) => {
      const qVal = urlParams.get(inp.id);
      if (qVal !== null) {
        defaultData[inp.id] = inp.type === 'number' ? Number(qVal) : qVal;
      } else if (spec.id === 'currency-converter' && inp.id === 'fromCurr') {
        defaultData[inp.id] = 'USD';
      } else if (spec.id === 'currency-converter' && inp.id === 'toCurr') {
        defaultData[inp.id] = 'BDT';
      } else if (landingRevenue && inp.type === 'number' &&
        (inp.id.toLowerCase().includes('amount') || inp.id.toLowerCase().includes('principal') ||
         inp.id.toLowerCase().includes('salary') || inp.id.toLowerCase().includes('income') ||
         inp.id.toLowerCase().includes('revenue') || inp.id.toLowerCase().includes('price') ||
         inp.id.toLowerCase().includes('value'))) {
        defaultData[inp.id] = Number(landingRevenue);
      } else {
        defaultData[inp.id] = inp.default;
      }
    });
    return defaultData;
  });

  const [rawInputs, setRawInputs] = useState<Record<string, string>>(() => {
    const raw: Record<string, string> = {};
    spec.inputs.forEach((inp) => { raw[inp.id] = String(inputs[inp.id] ?? inp.default ?? ''); });
    return raw;
  });

  const [apiCurrencies, setApiCurrencies] = useState<Record<string, string>>(FALLBACK_CURRENCIES);
  const [apiRates, setApiRates] = useState<Record<string, number>>(FALLBACK_RATES);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  const toggleFavorite = async () => {
    if (!canSync) return;
    setFavoriteLoading(true);
    try {
      if (isFavorite) {
        const res = await fetch('/api/favorites');
        if (res.ok) {
          const data = await res.json();
          const fav = (data.favorites || []).find((f: any) => f.toolId === spec.id);
          if (fav) await fetch(`/api/favorites/${fav._id}`, { method: 'DELETE' });
        }
        setIsFavorite(false);
      } else {
        await fetch('/api/favorites', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ toolId: spec.id }) });
        setIsFavorite(true);
      }
    } catch {} finally { setFavoriteLoading(false); }
  };

  const handleSaveCalculation = async () => {
    if (!result || !canSync) return;
    setSaveLoading(true);
    try {
      const res = await fetch('/api/calculations/save', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toolId: spec.id, title: spec.name, inputs, outputs: result })
      });
      if (res.ok) setIsSaved(true);
    } catch {} finally { setSaveLoading(false); }
  };

  useEffect(() => {
    if (!canSync) { setIsFavorite(false); return; }
    async function checkFavorite() {
      try {
        const res = await fetch('/api/favorites');
        if (res.ok) { const data = await res.json(); setIsFavorite((data.favorites || []).some((f: any) => f.toolId === spec.id)); }
      } catch {}
    }
    checkFavorite();
  }, [spec.id, canSync]);

  useEffect(() => {
    async function fetchDynamicCurrencies() {
      try {
        const response = await fetch('https://api.frankfurter.app/currencies');
        if (response.ok) {
          const data = await response.json();
          setApiCurrencies({ ...data, BDT: 'Bangladeshi Taka', GBP: 'British Pound Sterling', USD: 'United States Dollar', EUR: 'Euro' });
        }
      } catch {}
    }
    async function fetchDynamicRates() {
      try {
        const response = await fetch('https://api.frankfurter.app/latest?from=USD');
        if (response.ok) { const data = await response.json(); if (data?.rates) setApiRates({ ...data.rates, USD: 1.0, BDT: 117.50 }); }
      } catch {}
    }
    if (spec.id === 'currency-converter') { fetchDynamicCurrencies(); fetchDynamicRates(); }
  }, [spec.id]);

  const [result, setResult] = useState<CalculatorResult | null>(null);
  const [calcError, setCalcError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [isShared, setIsShared] = useState(false);
  const [showFullAmortization, setShowFullAmortization] = useState(false);

  useEffect(() => {
    let computed: CalculatorResult | null = null;
    setCalcError(null);
    if (spec.id === 'currency-converter') {
      const amount = Number(inputs.amount) || 0;
      const from = inputs.fromCurr || 'USD'; const to = inputs.toCurr || 'BDT';
      const fromRate = apiRates[from] ?? FALLBACK_RATES[from] ?? 1.0;
      const toRate = apiRates[to] ?? FALLBACK_RATES[to] ?? 1.0;
      const rate = toRate / fromRate; const converted = amount * rate;
      computed = {
        cards: [
          { id: 'resCurrency', label: 'Converted Amount', value: `${to} ${converted.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, type: 'primary' },
          { id: 'ratioRate', label: 'Official Spot Exchange Rate', value: `1 ${from} = ${rate.toFixed(5)} ${to}`, type: 'success' }
        ],
        chartType: 'bar',
        chartData: [{ name: `Source - ${from}`, value: amount, color: '#2563EB' }, { name: `Target - ${to}`, value: converted, color: '#94A3B8' }]
      };
      setResult(computed);
    } else {
      try { computed = spec.calculate(inputs, currencySymbol); setResult(computed); }
      catch (err) {
        console.error("Calculation failure", err);
        setCalcError(err instanceof Error ? err.message : 'Unable to calculate with these values.');
      }
    }
    const throttleTimer = setTimeout(async () => {
      onCalculate?.(spec.id);
      // History sync is an account feature — guests stay 100% client-side.
      if (canSync && computed && Object.keys(inputs).length > 0) {
        try {
          await fetch('/api/history/save', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ toolName: spec.id, inputs, outputs: computed })
          });
        } catch {}
      }
    }, 1500);
    return () => clearTimeout(throttleTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputs, spec, currencySymbol, apiRates, canSync]);

  useEffect(() => {
    setShowFullAmortization(false);
  }, [spec.id]);

  const handleInputChange = (id: string, value: any) => {
    setInputs((prev) => ({ ...prev, [id]: value }));
    setRawInputs((prev) => ({ ...prev, [id]: String(value ?? '') }));
  };

  const handleNumberInputChange = (id: string, rawValue: string) => {
    setRawInputs((prev) => ({ ...prev, [id]: rawValue }));
    const parsed = rawValue.trim() === '' ? 0 : Number(rawValue);
    setInputs((prev) => ({ ...prev, [id]: parsed }));
  };

  const handleReset = () => {
    const rawDefaults: Record<string, any> = {}; const rawStrDefaults: Record<string, string> = {};
    spec.inputs.forEach((inp) => { rawDefaults[inp.id] = inp.default; rawStrDefaults[inp.id] = String(inp.default ?? ''); });
    setInputs(rawDefaults); setRawInputs(rawStrDefaults); setIsCopied(false); setIsShared(false);
    window.history.replaceState({}, '', window.location.pathname);
  };

  const handleCopyResults = async () => {
    if (!result) return;
    const cardsText = result.cards.map((c) => `${c.label}: ${c.value}`).join('\n');
    const inputsText = spec.inputs.map((inp) => `${inp.label}: ${inputs[inp.id]}`).join('\n');
    const summary = `--- ${spec.name} Report ---\n\n[Parameters]\n${inputsText}\n\n[Results]\n${cardsText}\n\nGenerated via CalcCommand (${currencyCode})`;
    try { await navigator.clipboard.writeText(summary); setIsCopied(true); setTimeout(() => setIsCopied(false), 2500); } catch {}
  };

  const handleShareLink = async () => {
    const urlParams = new URLSearchParams(); urlParams.set('calc', spec.id);
    Object.entries(inputs).forEach(([id, val]) => { urlParams.set(id, String(val)); });
    const shareUrl = `${window.location.origin}${window.location.pathname}?${urlParams.toString()}`;
    try { await navigator.clipboard.writeText(shareUrl); setIsShared(true); setTimeout(() => setIsShared(false), 2500); window.history.replaceState({}, '', `?${urlParams.toString()}`); } catch {}
  };

  const handleExportCSV = () => {
    if (!result?.schedule) return;
    const { headers, rows } = result.schedule;
    const csvContent = [headers.join(','), ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob); const link = document.createElement('a');
    link.setAttribute('href', url); link.setAttribute('download', `${spec.slug}-schedule.csv`);
    link.style.visibility = 'hidden'; document.body.appendChild(link); link.click(); document.body.removeChild(link);
  };

  const handleDownloadPDF = () => { window.print(); };

  /* Mobile: smooth-scroll back up to the result block from the sticky CTA */
  const scrollToResults = () => {
    document.getElementById('calc-results')?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  /* Result hierarchy: first 'primary' card becomes the hero figure */
  const primaryCard = result?.cards.find((c) => c.type === 'primary') ?? result?.cards[0];
  const secondaryCards = result?.cards.filter((c) => c !== primaryCard) ?? [];
  const resultAnnouncement = result
    ? result.cards.map((c) => `${c.label}: ${c.value}`).join('. ')
    : '';

  /* Fine-tune sliders live in Advanced Settings, not inline with fields */
  const sliderFields = spec.inputs.filter(
    (i) => i.type === 'number' && i.min !== undefined && i.max !== undefined
  );
  const formatSliderValue = (inp: CalculatorSpec['inputs'][number]) =>
    `${inp.prefix ? currencySymbol : ''}${(Number(rawInputs[inp.id]) || 0).toLocaleString()}${inp.suffix ?? ''}`;

  /* Genuinely related tools from the calculator's SEO metadata */
  const relatedIds: string[] = SEO_DATA[spec.id]?.related ?? [];

  const getRangeWarning = (inp: CalculatorSpec['inputs'][number]): string | null => {
    if (inp.type !== 'number') return null;
    const raw = rawInputs[inp.id];
    if (raw === undefined || raw.trim() === '') return null;
    const n = Number(raw);
    if (!Number.isFinite(n)) return 'Enter a valid number';
    if (inp.min !== undefined && inp.max !== undefined && (n < inp.min || n > inp.max))
      return `Value should be between ${inp.min.toLocaleString()} and ${inp.max.toLocaleString()}`;
    if (inp.min !== undefined && n < inp.min)
      return `Minimum value is ${inp.min.toLocaleString()}`;
    if (inp.max !== undefined && n > inp.max)
      return `Maximum value is ${inp.max.toLocaleString()}`;
    return null;
  };

  const renderNumberInput = (inp: CalculatorSpec['inputs'][number]) => {
    const warning = getRangeWarning(inp);
    return (
      <div>
        <label htmlFor={inp.id} className="mb-1.5 block text-xs font-medium text-[var(--text-muted)]">
          {inp.label}
        </label>
        <div
          className={`flex h-11 items-center rounded-[var(--radius-key)] border bg-[var(--input-bg)] transition-colors focus-within:bg-[var(--input-hover)] ${
            warning ? 'border-[var(--danger)]' : 'border-[var(--border)] focus-within:border-[var(--accent)]'
          }`}
        >
          {inp.prefix && (
            <span className="pl-3 font-[var(--font-mono)] text-sm text-[var(--text-faint)]" aria-hidden="true">
              {currencySymbol}
            </span>
          )}
          <input
            type="number"
            id={inp.id}
            inputMode="decimal"
            value={rawInputs[inp.id] ?? ''}
            onChange={(e) => handleNumberInputChange(inp.id, e.target.value)}
            step={inp.step ?? 1} min={inp.min ?? 0} max={inp.max ?? 10000000000}
            aria-invalid={warning ? true : undefined}
            aria-describedby={[inp.help ? `${inp.id}-help` : '', warning ? `${inp.id}-warning` : ''].filter(Boolean).join(' ') || undefined}
            className={`tnum h-full min-w-0 flex-1 bg-transparent font-[var(--font-mono)] text-sm font-medium text-[var(--text)] outline-none ${
              inp.prefix ? 'px-2' : 'pl-3'
            } ${inp.suffix ? 'pr-2' : inp.prefix ? 'pr-3' : 'pr-3'}`}
          />
          {inp.suffix && (
            <span className="pr-3 font-[var(--font-mono)] text-sm text-[var(--text-faint)]" aria-hidden="true">
              {inp.suffix}
            </span>
          )}
        </div>
        {inp.help && (
          <p id={`${inp.id}-help`} className="mt-1 text-[11px] leading-snug text-[var(--text-faint)]" style={{ fontFamily: 'var(--font-body)' }}>
            {inp.help}
          </p>
        )}
        {warning && (
          <p id={`${inp.id}-warning`} role="alert" className="mt-1 flex items-center gap-1 text-[11px] font-medium text-[var(--danger-bright)]">
            <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" /> {warning}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="print:p-0">
      {/* Page heading */}
      <div className="mb-5 print:hidden">
        <Breadcrumbs
          className="mb-2"
          items={[
            { label: 'Menu', onClick: onBack },
            { label: spec.name },
          ]}
        />
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--text)]">{spec.name}</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>
          {spec.description}
        </p>
      </div>

      {/* Calculator Shell */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius-shell)] shadow-[var(--shadow-shell)] overflow-hidden print:border-0">
        {/* Brand strip */}
        <div className="bg-[var(--surface-2)] border-b border-[var(--border)] px-4 py-2 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            <span className="font-[var(--font-sans)] text-xs font-bold text-[var(--text)]">CalcCommand</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-[var(--font-lcd)] text-[9px] text-[var(--text-muted)] uppercase">
              {spec.category}
            </span>
            {canSync && (
              <FavoriteButton isFavorite={isFavorite} loading={favoriteLoading} onToggle={toggleFavorite} />
            )}
          </div>
        </div>

        {/* Main content */}
        <div className="p-4 md:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* LEFT: Input panel */}
            <div className="lg:col-span-5">
              <form onSubmit={(e) => e.preventDefault()} aria-label={`${spec.name} inputs`}>
                <div className="lcd-viewport p-4 md:p-6">
                  <div>
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-faint)] pb-3 border-b border-[var(--border)]">
                      Inputs
                    </h2>

                    <div className="mt-4 space-y-4">
                    {PROMOTED_MODE_FIELDS[spec.id] && (() => {
                      const { fieldId, prompt } = PROMOTED_MODE_FIELDS[spec.id];
                      const modeInput = spec.inputs.find((i) => i.id === fieldId && i.type === 'select');
                      if (!modeInput?.options) return null;
                      return (
                        <CalcModeSelect
                          prompt={prompt}
                          name={fieldId}
                          options={modeInput.options}
                          value={inputs[fieldId] ?? ''}
                          onChange={(v) => handleInputChange(fieldId, v)}
                        />
                      );
                    })()}
                    {spec.id === 'currency-converter' ? (
                      <>
                        <div>
                          <label htmlFor="amount" className="mb-1.5 block text-xs font-medium text-[var(--text-muted)]">Amount</label>
                          <div className="flex h-11 items-center rounded-[var(--radius-key)] border border-[var(--border)] bg-[var(--input-bg)] transition-colors focus-within:border-[var(--accent)] focus-within:bg-[var(--input-hover)]">
                            <input
                              type="number" id="amount" inputMode="decimal"
                              value={rawInputs.amount ?? '1000'}
                              onChange={(e) => handleNumberInputChange('amount', e.target.value)}
                              className="tnum h-full min-w-0 flex-1 bg-transparent pl-3 pr-2 font-[var(--font-mono)] text-sm font-medium text-[var(--text)] outline-none"
                            />
                          </div>
                        </div>
                        <SearchableSelect label="Source Currency" value={inputs.fromCurr || 'USD'}
                          options={Object.keys(apiCurrencies).sort().map(code => ({ value: code, label: `${code} — ${apiCurrencies[code]}` }))}
                          onChange={(val) => handleInputChange('fromCurr', val)} />
                        <SearchableSelect label="Target Currency" value={inputs.toCurr || 'BDT'}
                          options={Object.keys(apiCurrencies).sort().map(code => ({ value: code, label: `${code} — ${apiCurrencies[code]}` }))}
                          onChange={(val) => handleInputChange('toCurr', val)} />
                      </>
                    ) : (
                      spec.inputs.map((inp) => {
                        if (PROMOTED_MODE_FIELDS[spec.id]?.fieldId === inp.id) return null;
                        return (
                        <div key={inp.id}>
                          {inp.type === 'number' && renderNumberInput(inp)}
                          {inp.type === 'select' && (
                            <>
                              <label htmlFor={inp.id} className="mb-1.5 block text-xs font-medium text-[var(--text-muted)]">
                                {inp.label}
                              </label>
                              <select
                                id={inp.id}
                                value={inputs[inp.id] ?? ''}
                                onChange={(e) => handleInputChange(inp.id, e.target.value)}
                                className="h-11 w-full cursor-pointer rounded-[var(--radius-key)] border border-[var(--border)] bg-[var(--input-bg)] px-3 text-sm font-medium text-[var(--text)] outline-none transition-colors hover:bg-[var(--input-hover)] focus:border-[var(--accent)] focus:bg-[var(--input-hover)]"
                              >
                                {inp.options?.map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
                              </select>
                            </>
                          )}
                        </div>
                        );
                      })
                    )}
                    </div>

                    {/* Mobile live-result snapshot — keeps the headline result
                        immediately visible while editing inputs on small screens.
                        aria-hidden: the authoritative result is already announced
                        via the screen-reader status region in the results column. */}
                    {result && primaryCard && (
                      <div aria-hidden="true" className="mt-5 lg:hidden print:hidden">
                        <div
                          className={`rounded-[var(--radius-card)] border px-4 py-3 ${
                            primaryCard.type === 'danger'
                              ? 'border-[var(--danger)]/40 bg-[var(--danger-bg)]'
                              : 'border-[var(--accent-border)] bg-[var(--accent-subtle)]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                              {primaryCard.label}
                            </span>
                            <span
                              className={`tnum font-[var(--font-mono)] text-lg font-semibold break-all text-right ${
                                primaryCard.type === 'danger' ? 'text-[var(--danger)]' : 'text-[var(--accent)]'
                              }`}
                            >
                              {String(primaryCard.value)}
                            </span>
                          </div>
                          {secondaryCards.length > 0 && (
                            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 border-t border-[var(--accent-border)] pt-2 text-[10px]">
                              {secondaryCards.slice(0, 2).map((c) => (
                                <span key={c.id} className="flex items-baseline gap-1.5">
                                  <span className="text-[var(--text-faint)]">{c.label}</span>
                                  <span className="tnum font-[var(--font-mono)] font-semibold text-[var(--text)]">
                                    {String(c.value)}
                                  </span>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Advanced: quick-adjust sliders, collapsed by default */}
                    {sliderFields.length > 0 && (
                      <div className="mt-4">
                        <AdvancedSettings>
                          <div className="space-y-3 py-2">
                            {sliderFields.map((inp) => (
                              <div key={inp.id}>
                                <div className="flex items-center justify-between text-xs">
                                  <span className="text-[var(--text-muted)]">{inp.label}</span>
                                  <span className="tnum font-[var(--font-mono)] font-semibold text-[var(--text)]">
                                    {formatSliderValue(inp)}
                                  </span>
                                </div>
                                <LcdSlider
                                  label={inp.label}
                                  min={inp.min ?? 0}
                                  max={inp.max ?? 100}
                                  step={inp.step ?? 1}
                                  value={Number(rawInputs[inp.id]) || (inp.min ?? 0)}
                                  onChange={(v) => handleInputChange(inp.id, v)}
                                  formatValue={(v) => `${inp.prefix ? currencySymbol : ''}${v.toLocaleString()}${inp.suffix ?? ''}`}
                                />
                              </div>
                            ))}
                          </div>
                        </AdvancedSettings>
                      </div>
                    )}

                    {/* Reset */}
                    <div className="mt-5 pt-4 border-t border-[var(--border)] flex justify-end">
                      <button type="button" onClick={handleReset}
                        className="calc-key px-4 py-2 text-xs font-medium cursor-pointer"
                        aria-label={`Reset ${spec.name} inputs to defaults`}>
                        <RotateCcw className="h-3 w-3 mr-1.5 inline" aria-hidden="true" /> Reset
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </div>

            {/* RIGHT: Results */}
            <div id="calc-results" className="scroll-mt-24 lg:col-span-7">
              {/* Screen-reader announcement of latest results */}
              <div aria-live="polite" role="status" className="sr-only">{resultAnnouncement}</div>

              <Reveal animationKey={spec.id}>
                {calcError ? (
                  <div className="lcd-viewport p-8 text-center" role="alert">
                    <div className="relative z-[3]">
                      <AlertTriangle className="mx-auto mb-3 h-6 w-6 text-[var(--danger-bright)]" aria-hidden="true" />
                      <p className="font-[var(--font-lcd)] text-sm uppercase text-[var(--danger-bright)]">Calculation Error</p>
                      <p className="mt-1.5 text-xs text-[var(--text-muted)] font-[var(--font-body)]">{calcError}</p>
                      <button type="button" onClick={handleReset} className="calc-key mt-4 px-4 py-2 text-xs cursor-pointer">
                        <RefreshCw className="mr-1.5 inline h-3 w-3" aria-hidden="true" /> Reset Inputs
                      </button>
                    </div>
                  </div>
                ) : result ? (
                  <div className="space-y-4">
                    {/* Primary result — visually dominant */}
                    {primaryCard && (
                      <div
                        className={`lcd-viewport p-3 ${
                          primaryCard.type === 'danger' ? 'border-[var(--danger)]/50' : ''
                        }`}
                      >
                        <div
                          className={`rounded-[var(--radius-key)] px-4 py-6 text-center ${
                            primaryCard.type === 'danger' ? 'bg-[var(--danger-bg)]' : 'bg-[var(--accent-subtle)]'
                          }`}
                        >
                          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-faint)] sm:text-xs sm:font-medium">
                            {primaryCard.label}
                          </h2>
                          <AnimatedNumber
                            value={String(primaryCard.value)}
                            className={`tnum mt-2 inline-block font-[var(--font-mono)] text-[clamp(30px,4vw,42px)] font-semibold leading-tight break-all ${
                              primaryCard.type === 'danger' ? 'text-[var(--danger)]' : 'text-[var(--accent)]'
                            }`}
                          />
                          {secondaryCards.length > 0 && (
                            <p className="mt-2 text-xs text-[var(--text-faint)]">
                              {result!.chartData && result!.chartData.length > 0 ? 'See breakdown below' : '\u00A0'}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Secondary metrics — quiet definition list */}
                    {secondaryCards.length > 0 && (
                      <dl className="lcd-viewport px-4 py-1 md:px-5">
                        {secondaryCards.map((card) => (
                          <div key={card.id}
                            className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-[var(--border)] py-3 sm:py-2.5 last:border-b-0"
                          >
                            <dt className="text-sm text-[var(--text-muted)] sm:text-sm">{card.label}</dt>
                            <dd className={`tnum font-[var(--font-mono)] text-base sm:text-sm font-semibold break-words ${
                              card.type === 'danger' ? 'text-[var(--danger)]' :
                              card.type === 'success' ? 'text-[var(--success)]' : 'text-[var(--text)]'
                            }`}>
                              {card.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    )}

                    {/* Extra message */}
                    {result.extraMsg && (
                      <div className={`lcd-viewport p-3 flex items-start gap-2 ${
                        result.extraMsg.type === 'warning' ? 'border-[var(--danger)]' : ''
                      }`} role={result.extraMsg.type === 'warning' ? 'alert' : undefined}>
                        <div className="relative z-[3] flex items-start gap-2">
                          {result.extraMsg.type === 'warning'
                            ? <AlertTriangle className="h-4 w-4 text-[var(--danger-bright)] shrink-0 mt-0.5" aria-hidden="true" />
                            : <CheckCircle className="h-4 w-4 text-[var(--success)] shrink-0 mt-0.5" aria-hidden="true" />}
                          <span className="font-[var(--font-body)] text-[11px] leading-relaxed text-[var(--text)]">{result.extraMsg.text}</span>
                        </div>
                      </div>
                    )}

                    {/* Action keys */}
                    <div className="flex flex-wrap gap-2 print:hidden" aria-label="Result actions">
                      <button type="button" onClick={handleCopyResults} aria-live="polite" className="calc-key cursor-pointer px-3 py-2 text-[10px] font-[var(--font-lcd)] uppercase">
                        <Copy className="h-3 w-3 mr-1 inline" aria-hidden="true" /> {isCopied ? 'Copied!' : 'Copy'}
                      </button>
                      <button type="button" onClick={handleShareLink} aria-live="polite" className="calc-key cursor-pointer px-3 py-2 text-[10px] font-[var(--font-lcd)] uppercase">
                        <Share2 className="h-3 w-3 mr-1 inline" aria-hidden="true" /> {isShared ? 'Link copied!' : 'Share'}
                      </button>
                      {canSync && (
                        <button type="button" onClick={handleSaveCalculation} disabled={!result || saveLoading}
                          className="calc-key calc-key-accent cursor-pointer px-3 py-2 text-[10px] font-[var(--font-lcd)] uppercase disabled:opacity-40 disabled:cursor-not-allowed">
                          <Save className="h-3 w-3 mr-1 inline" aria-hidden="true" /> {saveLoading ? 'Saving…' : isSaved ? 'Saved!' : 'Save'}
                        </button>
                      )}
                      <button type="button" onClick={handleDownloadPDF}
                        className="calc-key cursor-pointer px-3 py-2 text-[10px] font-[var(--font-lcd)] uppercase">
                        <Download className="h-3 w-3 mr-1 inline" aria-hidden="true" /> Print
                      </button>
                    </div>

                    {/* Non-blocking guest → account invitation (never interrupts calculation) */}
                    {!canSync && <GuestSavePrompt />}

                    {/* Chart */}
                    {result.chartData && result.chartData.length > 0 && (
                      <section aria-labelledby="projections-heading" className="lcd-viewport lcd-grid-overlay p-4">
                        <div className="relative z-[3]">
                          <h2 id="projections-heading" className="font-[var(--font-lcd)] text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-3 pb-2 border-b border-[var(--border)]">
                            Breakdown
                          </h2>
                          <div className="sr-only">
                            Chart summary:{' '}
                            {result.chartData.map((d) => `${d.name}: ${d.value}`).join('; ')}
                          </div>
                          <div aria-hidden="true">
                            <DynamicChart type={result.chartType} data={result.chartData} currencySymbol={currencySymbol} />
                          </div>
                          {/* Keyboard-accessible legend with exact values */}
                          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 pt-2 border-t border-[var(--border)]">
                            {result.chartData.slice(0, 5).map((item, idx) => {
                              const totalVal = result.chartData!.reduce((a, c) => a + Math.abs(c.value), 0) || 1;
                              return (
                                <span
                                  key={idx}
                                  title={`${item.name}: ${item.value}`}
                                  className="flex items-center gap-1.5 rounded-sm px-1 py-0.5"
                                >
                                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: item.color ?? '#2563EB' }} aria-hidden="true" />
                                  <span className="font-[var(--font-lcd)] text-[9px] uppercase text-[var(--text)]">{item.name}</span>
                                  <span className="font-[var(--font-mono)] text-[9px] tabular-nums text-[var(--text-muted)]">
                                    {((Math.abs(item.value) / totalVal) * 100).toFixed(0)}%
                                  </span>
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      </section>
                    )}

                    {/* Schedule table */}
                    {result.schedule && (
                      <section aria-labelledby="schedule-heading" className="lcd-viewport lcd-grid-overlay p-4 overflow-hidden">
                        <div className="relative z-[3]">
                          <div className="mb-3 flex items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
                            <h2 id="schedule-heading" className="font-[var(--font-lcd)] text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                              Full Schedule
                            </h2>
                            <button type="button" onClick={handleExportCSV}
                              className="calc-key cursor-pointer px-2.5 py-1 text-[9px] font-[var(--font-lcd)] uppercase">
                              <FileSpreadsheet className="h-3 w-3 mr-1 inline" aria-hidden="true" /> CSV
                            </button>
                          </div>
                          <div
                            className="overflow-x-auto max-h-[420px]"
                            role="region"
                            tabIndex={0}
                            aria-label={`${spec.name} schedule table, scrollable`}
                          >
                            <table className="w-full text-left text-[10px]">
                              <caption className="sr-only">{spec.name} period-by-period schedule</caption>
                              <thead>
                                <tr className="sticky top-0 z-[5] bg-white border-b border-[var(--border-strong)]">
                                  {result.schedule.headers.map((h, i) => (
                                    <th key={i} scope="col" className={`whitespace-nowrap p-2 font-medium uppercase tracking-wider text-[var(--text-faint)] ${i > 0 ? 'text-right' : 'text-left'}`}>{h}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="font-[var(--font-mono)]">
                                {result.schedule.rows.slice(0, showFullAmortization ? undefined : 12).map((row, rIdx) => (
                                  <tr key={rIdx} className="border-b border-[var(--border)]">
                                    {row.map((cell, cIdx) => (
                                      <td key={cIdx} className={`tnum whitespace-nowrap p-2 ${cIdx === 0 ? 'text-left text-[var(--text-muted)]' : 'text-right text-[var(--text)]'}`}>{cell}</td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          {result.schedule.rows.length > 12 && (
                            <div className="mt-3 text-center print:hidden">
                              <button type="button" aria-expanded={showFullAmortization}
                                onClick={() => setShowFullAmortization(!showFullAmortization)}
                                className="cursor-pointer font-[var(--font-lcd)] text-[10px] uppercase text-[var(--success)] underline-offset-2 hover:underline">
                                {showFullAmortization ? 'Show less' : `Show all ${result.schedule.rows.length} periods`}
                              </button>
                            </div>
                          )}
                        </div>
                      </section>
                    )}
                  </div>
                ) : (
                  <div className="lcd-viewport lcd-grid-overlay p-8 text-center">
                    <div className="relative z-[3]">
                      <p className="font-[var(--font-lcd)] text-sm uppercase text-[var(--text-muted)]">Awaiting input</p>
                      <p className="mt-1 font-[var(--font-body)] text-[11px] text-[var(--text-muted)]">Enter values to calculate</p>
                    </div>
                  </div>
                )}
              </Reveal>
            </div>
          </div>

          {/* Mobile always-on result readout + jump-to-results CTA.
              Fixed to the bottom edge on phones; hidden on lg+ so the
              desktop two-column layout stays uncluttered. */}
          {result && primaryCard && (
            <AnimatePresence>
              <motion.div
                className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(env(safe-area-inset-bottom),0.75rem)] pointer-events-none lg:hidden"
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
                transition={{ duration: reduceMotion ? 0.1 : 0.28, ease: [0.2, 0, 0, 1] }}
              >
                <button
                  type="button"
                  onClick={scrollToResults}
                  aria-label={`View result: ${primaryCard.label} ${primaryCard.value}`}
                  className="pointer-events-auto flex w-full max-w-md items-center justify-between gap-3 rounded-full border border-[var(--accent-border)] bg-[var(--surface)]/95 py-2 pl-5 pr-2 text-left shadow-[var(--shadow-card)] backdrop-blur transition-transform active:scale-[0.99]"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[11px] font-semibold uppercase tracking-wider text-[var(--text-faint)]">
                      {primaryCard.label}
                    </span>
                    <span className={`tnum mt-0.5 block truncate font-[var(--font-mono)] text-lg font-semibold leading-tight ${
                      primaryCard.type === 'danger' ? 'text-[var(--danger)]' : 'text-[var(--accent)]'
                    }`}>
                      {String(primaryCard.value)}
                    </span>
                  </span>
                  <span className="flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 text-sm font-bold uppercase tracking-wide text-[var(--text-on-accent)]">
                    <ArrowDown className="h-4 w-4" aria-hidden="true" /> Result
                  </span>
                </button>
              </motion.div>
            </AnimatePresence>
          )}

          {/* ── Educational content — subordinate to the calculator ── */}
          <section aria-labelledby="learn-heading" className="mt-10 border-t border-[var(--border)] pt-8 print:hidden">
            <h2 id="learn-heading" className="mb-5 text-lg font-bold tracking-tight text-[var(--text)]">
              About the {spec.name}
            </h2>
            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
              <SEOSidebar spec={spec} onSelectCalculator={onSelectCalculator} calculatorTitleMap={calculatorTitleMap} />
              {spec.faqs && spec.faqs.length > 0 && (
                <div className="lcd-viewport p-4 md:p-5">
                  <h3 id="faq-heading" className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-faint)]">
                    Frequently Asked Questions
                  </h3>
                  <FaqAccordion items={spec.faqs} />
                </div>
              )}
            </div>

            {relatedIds.length > 0 && (
              <div className="mt-8">
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[var(--text-faint)]">
                  Related calculators
                </h3>
                <RelatedCalculators ids={relatedIds} onSelectCalculator={onSelectCalculator} />
              </div>
            )}
          </section>

          {/* Bottom clearance for the mobile floating result pill */}
          <div aria-hidden="true" className="h-24 lg:hidden" />
        </div>
      </div>
    </div>
  );
}

const GUEST_PROMPT_KEY = 'cc_guest_prompt_dismissed';

/**
 * Optional, dismissible invitation shown to guests AFTER a calculation exists.
 * Purely additive — dismissing restores the exact previous experience and is
 * remembered for the session's lifetime via localStorage.
 */
function GuestSavePrompt() {
  const [dismissed, setDismissed] = useState(() => {
    try { return localStorage.getItem(GUEST_PROMPT_KEY) === '1'; } catch { return false; }
  });
  const reduceMotion = useReducedMotion();

  if (dismissed) return null;

  return (
    <motion.div
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0.12 : 0.26, ease: [0.2, 0, 0, 1], delay: 0.4 }}
      className="rounded-[var(--radius-card)] border border-dashed border-[var(--border-strong)] bg-[var(--input-bg)] p-3.5 print:hidden"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p className="min-w-0 flex-1 text-xs leading-relaxed text-[var(--text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>
          <span className="font-semibold text-[var(--text)]">Want to save this calculation for later?</span>{' '}
          A free account keeps results, history and favorites in sync.
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            to="/signup"
            className="calc-key calc-key-accent cursor-pointer px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide"
          >
            Create free account
          </Link>
          <button
            type="button"
            onClick={() => {
              try { localStorage.setItem(GUEST_PROMPT_KEY, '1'); } catch {}
              setDismissed(true);
            }}
            className="flex cursor-pointer items-center gap-1 rounded-[var(--radius-key)] px-2 py-1.5 text-[10px] font-medium uppercase tracking-wide text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
            aria-label="Dismiss save prompt and continue as guest"
          >
            Continue as guest
            <X className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
