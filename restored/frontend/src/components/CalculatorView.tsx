import { useState, useEffect, useRef } from 'react';
import { CalculatorSpec, CalculatorResult } from '../types';
import { ChevronDown, RefreshCw, Copy, Share2, Download, HelpCircle, AlertTriangle, CheckCircle, Info, FileSpreadsheet, Star } from 'lucide-react';
import DynamicChart from './DynamicChart';
import SEOSidebar from './SEOSidebar';

const FALLBACK_CURRENCIES: Record<string, string> = {
  AUD: "Australian Dollar",
  BGN: "Bulgarian Lev",
  BRL: "Brazilian Real",
  CAD: "Canadian Dollar",
  CHF: "Swiss Franc",
  CNY: "Chinese Renminbi Yuan",
  CZK: "Czech Koruna",
  DKK: "Danish Krone",
  EUR: "Euro",
  GBP: "British Pound Sterling",
  HKD: "Hong Kong Dollar",
  HUF: "Hungarian Forint",
  IDR: "Indonesian Rupiah",
  ILS: "Israeli New Sheqel",
  INR: "Indian Rupee",
  ISK: "Icelandic Króna",
  JPY: "Japanese Yen",
  KRW: "South Korean Won",
  MXN: "Mexican Peso",
  MYR: "Malaysian Ringgit",
  NOK: "Norwegian Krone",
  NZD: "New Zealand Dollar",
  PHP: "Philippine Peso",
  PLN: "Polish Złoty",
  RON: "Romanian Leu",
  SEK: "Swedish Krona",
  SGD: "Singapore Dollar",
  THB: "Thai Baht",
  TRY: "Turkish Lira",
  USD: "United States Dollar",
  ZAR: "South African Rand",
  BDT: "Bangladeshi Taka",
};

const FALLBACK_RATES: Record<string, number> = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.78,
  JPY: 156.40,
  INR: 83.50,
  BDT: 117.50,
  CAD: 1.36,
  AUD: 1.51,
  CHF: 0.89,
  CNY: 7.24,
  BRL: 5.25,
  SGD: 1.34,
};

function SearchableSelect({
  label,
  value,
  options,
  onChange
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOpt = options.find(o => o.value === value);
  const filtered = options.filter(o => 
    o.label.toLowerCase().includes(search.toLowerCase()) || 
    o.value.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative space-y-2" ref={containerRef}>
      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
        {label}
      </label>
      <div
        onClick={() => { setIsOpen(!isOpen); setSearch(''); }}
        className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 h-11 cursor-pointer hover:border-[#0D9488] transition-all select-none shadow-xs"
      >
        <span className="text-xs font-mono font-bold text-slate-800">
          {selectedOpt ? selectedOpt.label : value}
        </span>
        <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-250 ${isOpen ? 'rotate-180' : ''}`} />
      </div>

      {isOpen && (
        <div className="absolute z-50 left-0 right-0 mt-1 max-h-64 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xl flex flex-col">
          <input
            type="text"
            placeholder="Search currency..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 outline-none mb-2 focus:border-[#0D9488]"
            autoFocus
          />
          <div className="overflow-y-auto max-h-44 space-y-1">
            {filtered.length > 0 ? (
              filtered.map((opt) => (
                <div
                  key={opt.value}
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={`cursor-pointer px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
                    opt.value === value
                      ? 'bg-[#0D9488] text-white'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="font-mono">{opt.label}</span>
                  {opt.value === value && <span className="text-[10px] font-bold">✓</span>}
                </div>
              ))
            ) : (
              <div className="px-3 py-2 text-xs font-semibold text-slate-400 text-center">
                No matching currencies found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

interface CalculatorViewProps {
  spec: CalculatorSpec;
  currencySymbol: string;
  currencyCode: string;
  onBack: () => void;
  savedStates?: Record<string, any>;
  onSelectCalculator?: (id: string) => void;
  calculatorTitleMap?: Record<string, string>;
  onCalculate?: (id: string) => void;
}

export default function CalculatorView({ 
  spec, 
  currencySymbol, 
  currencyCode, 
  onBack,
  onSelectCalculator,
  calculatorTitleMap,
  onCalculate
}: CalculatorViewProps) {
  // Initialize inputs to their default configuration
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
      } else if (
        landingRevenue &&
        inp.type === 'number' &&
        (inp.id.toLowerCase().includes('amount') ||
         inp.id.toLowerCase().includes('principal') ||
         inp.id.toLowerCase().includes('salary') ||
         inp.id.toLowerCase().includes('income') ||
         inp.id.toLowerCase().includes('revenue') ||
         inp.id.toLowerCase().includes('price') ||
         inp.id.toLowerCase().includes('value'))
      ) {
        defaultData[inp.id] = Number(landingRevenue);
      } else {
        defaultData[inp.id] = inp.default;
      }
    });
    return defaultData;
  });

  // Raw string values for number inputs (prevents auto-coercion to 0 when empty)
  const [rawInputs, setRawInputs] = useState<Record<string, string>>(() => {
    const raw: Record<string, string> = {};
    spec.inputs.forEach((inp) => {
      if (inp.type === 'number') {
        raw[inp.id] = String(inputs[inp.id] ?? inp.default ?? '');
      } else {
        raw[inp.id] = String(inputs[inp.id] ?? inp.default ?? '');
      }
    });
    return raw;
  });

  const [apiCurrencies, setApiCurrencies] = useState<Record<string, string>>(FALLBACK_CURRENCIES);
  const [apiRates, setApiRates] = useState<Record<string, number>>(FALLBACK_RATES);

  useEffect(() => {
    async function fetchDynamicCurrencies() {
      try {
        const response = await fetch('https://api.frankfurter.app/currencies');
        if (response.ok) {
          const data = await response.json();
          const merged = {
            ...data,
            BDT: 'Bangladeshi Taka',
            GBP: 'British Pound Sterling',
            USD: 'United States Dollar',
            EUR: 'Euro'
          };
          setApiCurrencies(merged);
        }
      } catch (err) {
        console.warn('Unable to load dynamic currencies, using premium fallbacks.', err);
      }
    }

    async function fetchDynamicRates() {
      try {
        const response = await fetch('https://api.frankfurter.app/latest?from=USD');
        if (response.ok) {
          const data = await response.json();
          if (data && data.rates) {
            setApiRates({
              ...data.rates,
              USD: 1.0,
              BDT: 117.50
            });
          }
        }
      } catch (err) {
        console.warn('Unable to load dynamic live rates, keeping realistic offline rates.', err);
      }
    }

    if (spec.id === 'currency-converter') {
      fetchDynamicCurrencies();
      fetchDynamicRates();
    }
  }, [spec.id]);

  const [result, setResult] = useState<CalculatorResult | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [isShared, setIsShared] = useState(false);
  const [showFullAmortization, setShowFullAmortization] = useState(false);

  // Recalculate results instantly whenever user updates an input
  useEffect(() => {
    if (spec.id === 'currency-converter') {
      const amount = Number(inputs.amount) || 0;
      const from = inputs.fromCurr || 'USD';
      const to = inputs.toCurr || 'BDT';

      const fromRate = apiRates[from] ?? FALLBACK_RATES[from] ?? 1.0;
      const toRate = apiRates[to] ?? FALLBACK_RATES[to] ?? 1.0;

      const rate = toRate / fromRate;
      const converted = amount * rate;

      setResult({
        cards: [
          { 
            id: 'resCurrency', 
            label: 'Converted Amount', 
            value: `${to} ${converted.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 
            type: 'primary' 
          },
          { 
            id: 'ratioRate', 
            label: 'Official Spot Exchange Rate', 
            value: `1 ${from} = ${rate.toFixed(5)} ${to}`, 
            type: 'success' 
          }
        ],
        chartType: 'bar',
        chartData: [
          { name: `Source - ${from}`, value: amount, color: '#3b82f6' },
          { name: `Target - ${to}`, value: converted, color: '#0d9488' }
        ]
      });
    } else {
      try {
        const computed = spec.calculate(inputs, currencySymbol);
        setResult(computed);
      } catch (err) {
        console.error("Calculation failure", err);
      }
    }

    // Capture debounced calculations telemetry event
    const throttleTimer = setTimeout(() => {
      onCalculate?.(spec.id);
    }, 1500);

    return () => clearTimeout(throttleTimer);
  }, [inputs, spec, currencySymbol, apiRates]);

  // Sync inputs with state
  const handleInputChange = (id: string, value: any) => {
    setInputs((prev) => ({ ...prev, [id]: value }));
    setRawInputs((prev) => ({ ...prev, [id]: String(value ?? '') }));
  };

  // For number inputs: store raw string, parse to number for state
  const handleNumberInputChange = (id: string, rawValue: string) => {
    setRawInputs((prev) => ({ ...prev, [id]: rawValue }));
    const parsed = rawValue.trim() === '' ? 0 : Number(rawValue);
    setInputs((prev) => ({ ...prev, [id]: parsed }));
  };

  // Reset inputs back to original defaults
  const handleReset = () => {
    const rawDefaults: Record<string, any> = {};
    const rawStrDefaults: Record<string, string> = {};
    spec.inputs.forEach((inp) => {
      rawDefaults[inp.id] = inp.default;
      rawStrDefaults[inp.id] = String(inp.default ?? '');
    });
    setInputs(rawDefaults);
    setRawInputs(rawStrDefaults);
    setIsCopied(false);
    setIsShared(false);
    window.history.replaceState({}, '', window.location.pathname);
  };

  // 1. Copy calculations summary
  const handleCopyResults = async () => {
    if (!result) return;
    const cardsText = result.cards.map((c) => `${c.label}: ${c.value}`).join('\n');
    const inputsText = spec.inputs.map((inp) => `${inp.label}: ${inputs[inp.id]}`).join('\n');
    const summary = `--- ${spec.name} Report ---\n\n[Parameters]\n${inputsText}\n\n[Results]\n${cardsText}\n\nGenerated via CalcCommand (${currencyCode})`;
    
    try {
      await navigator.clipboard.writeText(summary);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2500);
    } catch (err) {
      console.error("Failed to copy", err);
    }
  };

  // 2. Shareable custom link
  const handleShareLink = async () => {
    const urlParams = new URLSearchParams();
    urlParams.set('calc', spec.id);
    Object.entries(inputs).forEach(([id, val]) => {
      urlParams.set(id, String(val));
    });

    const shareUrl = `${window.location.origin}${window.location.pathname}?${urlParams.toString()}`;
    
    try {
      await navigator.clipboard.writeText(shareUrl);
      setIsShared(true);
      setTimeout(() => setIsShared(false), 2500);
      window.history.replaceState({}, '', `?${urlParams.toString()}`);
    } catch (err) {
      console.error("Failed to copy link", err);
    }
  };

  // 3. Export Amortization Table / Schedule as CSV
  const handleExportCSV = () => {
    if (!result?.schedule) return;
    const { headers, rows } = result.schedule;
    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${spec.slug}-schedule.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 4. Print Summary PDF view
  const handleDownloadPDF = () => {
    window.print();
  };

  // Determine Layout (Layout B is for investment, loan, mortgage, tax which have schedules or complex stats)
  const isLayoutB = ['mortgage-calculator', 'loan-emi-calculator', 'compound-interest-calculator', 'retirement-calculator', '401k-calculator', 'take-home-pay-calculator', 'debt-payoff-calculator', 'amortization-calculator'].includes(spec.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 print:p-0">
      
      {/* Breadcrumb Nav */}
      <nav className="mb-6 flex flex-wrap items-center space-x-2 text-xs font-semibold text-[var(--text-muted)] print:hidden">
        <span onClick={onBack} className="cursor-pointer hover:text-[var(--accent-color)]">Catalog</span>
        <span>/</span>
        <span className="text-[var(--text-main)] truncate max-w-[200px]">{spec.name}</span>
      </nav>

      {/* Main Container Hero header */}
      <div className="mb-8 border-b border-[var(--border-color)] pb-6 sm:flex sm:items-center sm:justify-between">
        <div>
          <span className="inline-block rounded-full bg-[var(--accent-light)] px-3 py-1 text-xs font-bold text-[var(--accent-color)] text-nowrap">
            {spec.category.toUpperCase()}
          </span>
          <div className="flex items-center gap-3 mt-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-main)] sm:text-4xl">
              {spec.name}
            </h1>
            <button
              onClick={toggleFavorite}
              disabled={favoriteLoading}
              className="p-2 rounded-full hover:bg-[var(--accent-light)] transition-colors cursor-pointer select-none active:scale-95 duration-200 print:hidden"
              title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Star className={`w-6 h-6 transition-colors ${isFavorite ? 'fill-amber-400 text-amber-400' : 'text-slate-400 hover:text-amber-400'}`} />
            </button>
          </div>
          <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
            {spec.description}
          </p>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3 sm:mt-0 print:hidden">
          <button
            onClick={handleReset}
            className="px-4 py-2 border border-slate-200 hover:border-[#0D9488] hover:bg-[#0D9488]/5 bg-white text-slate-700 font-semibold text-xs rounded-full transition-all cursor-pointer select-none active:scale-95 duration-200"
          >
            Reset Default
          </button>
          <button
            onClick={onBack}
            className="px-4 py-2 border border-slate-200 hover:border-[#0D9488] hover:bg-[#0D9488]/5 bg-white text-slate-700 font-semibold text-xs rounded-full transition-all cursor-pointer select-none active:scale-95 duration-200 lg:hidden"
          >
            All Calculators
          </button>
        </div>
      </div>

      {/* Grid Layout containing inputs, results, and sidebar info */}
      <div className={`grid grid-cols-1 ${isLayoutB ? 'lg:grid-cols-3' : 'lg:grid-cols-5'} gap-8 items-start`}>
        
        {/* LEFT COMPONENT: PARAMETERS & SLIDERS */}
        <div className={`space-y-6 ${isLayoutB ? 'lg:col-span-2' : 'lg:col-span-3'} print:w-full`}>
          
          {/* Inputs Card */}
          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-sm transition-colors duration-200">
            <h2 className="text-base font-bold text-[var(--text-main)] mb-6 flex items-center">
              Configure Calculation Variables
            </h2>

            <div className="space-y-6">
              {spec.id === 'currency-converter' ? (
                <>
                  {/* Amount input */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Sum to Exchange
                    </label>
                    <div className="relative flex rounded-xl border border-slate-200 overflow-hidden h-11 focus-within:border-[#0D9488] focus-within:ring-1 focus-within:ring-[#0D9488] transition bg-white shadow-xs">
                      <span className="flex items-center bg-slate-50 px-3 text-xs font-semibold text-slate-400 border-r border-slate-100 pointer-events-none select-none">
                        $
                      </span>
                      <input
                        type="number"
                        value={rawInputs.amount ?? '1000'}
                        onChange={(e) => handleNumberInputChange('amount', e.target.value)}
                        min="1"
                        max="100000000"
                        className="w-full bg-transparent px-4 text-xs font-mono font-bold text-slate-800 outline-none"
                      />
                    </div>
                  </div>

                  {/* Searchable Select From Currency */}
                  <SearchableSelect
                    label="Source Currency"
                    value={inputs.fromCurr || 'USD'}
                    options={Object.keys(apiCurrencies).sort().map(code => ({
                      value: code,
                      label: `${code} — ${apiCurrencies[code]}`
                    }))}
                    onChange={(val) => handleInputChange('fromCurr', val)}
                  />

                  {/* Searchable Select To Currency */}
                  <SearchableSelect
                    label="Target Currency"
                    value={inputs.toCurr || 'BDT'}
                    options={Object.keys(apiCurrencies).sort().map(code => ({
                      value: code,
                      label: `${code} — ${apiCurrencies[code]}`
                    }))}
                    onChange={(val) => handleInputChange('toCurr', val)}
                  />
                </>
              ) : (
                spec.inputs.map((inp) => (
                  <div key={inp.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label htmlFor={inp.id} className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                        {inp.label}
                      </label>
                      {inp.help && (
                        <div className="group relative">
                          <HelpCircle className="h-3.5 w-3.5 text-[var(--text-muted)] hover:text-[var(--text-secondary)] cursor-help" />
                          <span className="absolute bottom-6 right-0 scale-0 rounded bg-slate-900 px-3 py-1.5 text-xs text-white group-hover:scale-100 transition shadow-md w-48 text-center pointer-events-none z-30">
                            {inp.help}
                          </span>
                        </div>
                      )}
                    </div>

                    {inp.type === 'number' && (
                      <div className="space-y-3">
                        <div className="relative flex rounded-md border border-[var(--border-color)] overflow-hidden h-11 focus-within:border-[var(--border-focus)] focus-within:ring-1 focus-within:ring-[var(--border-focus)] transition">
                          {inp.prefix && (
                            <span className="flex items-center bg-[var(--bg-surface-hover)] px-3 text-xs font-semibold text-[var(--text-muted)] border-r border-[var(--border-color)] pointer-events-none select-none">
                              {currencySymbol}
                            </span>
                          )}
                          <input
                            type="number"
                            id={inp.id}
                            value={rawInputs[inp.id] ?? ''}
                            onChange={(e) => handleNumberInputChange(inp.id, e.target.value)}
                            step={inp.step ?? 1}
                            min={inp.min ?? 0}
                            max={inp.max ?? 10000000000}
                            className="w-full bg-[var(--bg-surface)] px-3 text-sm font-semibold text-[var(--text-main)] outline-none"
                          />
                          {inp.suffix && (
                            <span className="flex items-center bg-[var(--bg-surface-hover)] px-3 text-xs font-semibold text-[var(--text-muted)] border-l border-[var(--border-color)] pointer-events-none select-none">
                              {inp.suffix}
                            </span>
                          )}
                        </div>

                        {/* Matching Range slider for responsive easy usage */}
                        {(inp.min !== undefined && inp.max !== undefined) && (
                          <div className="flex items-center space-x-3 pt-1 print:hidden">
                            <input
                              type="range"
                              min={inp.min}
                              max={inp.max}
                              step={inp.step ?? 1}
                              value={Number(rawInputs[inp.id]) || inp.min}
                              onChange={(e) => handleInputChange(inp.id, Number(e.target.value))}
                              className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[var(--border-color)] accent-[var(--accent-color)]"
                            />
                            <div className="flex justify-between w-full text-[10px] text-[var(--text-muted)] font-mono">
                              <span>{inp.prefix && currencySymbol}{inp.min.toLocaleString()}{inp.suffix}</span>
                              <span>{inp.prefix && currencySymbol}{inp.max.toLocaleString()}{inp.suffix}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {inp.type === 'select' && (
                      <div className="relative flex rounded-md border border-[var(--border-color)] overflow-hidden h-11 focus-within:border-[var(--border-focus)] transition">
                        <select
                          id={inp.id}
                          value={inputs[inp.id] ?? ''}
                          onChange={(e) => handleInputChange(inp.id, e.target.value)}
                          className="w-full bg-[var(--bg-surface)] px-3 text-sm font-semibold text-[var(--text-main)] outline-none cursor-pointer"
                        >
                          {inp.options?.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Alert messages from calculation checks (like PMI alerts) */}
          {result?.extraMsg && (
            <div className={`flex items-start space-x-3 rounded-lg border p-4 shadow-sm transition-colors duration-200 ${
              result.extraMsg.type === 'warning'
                ? 'bg-[var(--danger-light)] border-red-200 text-red-700 dark:border-red-950 dark:text-red-200'
                : 'bg-[var(--success-light)] border-emerald-200 text-emerald-800 dark:border-emerald-950 dark:text-emerald-300'
            }`}>
              {result.extraMsg.type === 'warning' ? (
                <AlertTriangle className="h-5 w-5 shrink-0 text-red-500" />
              ) : (
                <CheckCircle className="h-5 w-5 shrink-0 text-emerald-500" />
              )}
              <div className="text-xs font-semibold leading-relaxed">
                {result.extraMsg.text}
              </div>
            </div>
          )}

          {/* PRIMARY RESULTS SEGMENT */}
          {result && (
            <div className="space-y-6">
              {/* Output metric card rows */}
              <div id="kpi-result-container" className="flex flex-wrap gap-4 w-full items-stretch">
                {result.cards.map((card) => (
                  <div
                    key={card.id}
                    id={`kpi-card-${card.id}`}
                    className={`rounded-xl border p-5 transition text-center shadow-sm flex flex-col justify-center flex-[1_1_280px] min-w-[280px] min-w-fit w-auto h-auto ${
                      card.type === 'primary'
                        ? 'bg-[var(--accent-light)] border-[var(--border-focus)] text-[var(--accent-color)]'
                        : card.type === 'danger'
                        ? 'bg-[var(--danger-light)] border-red-100 text-[var(--danger-color)]'
                        : card.type === 'success'
                        ? 'bg-[var(--success-light)] border-emerald-200 text-[var(--success-color)]'
                        : 'bg-[var(--bg-surface)] border-[var(--border-color)] text-[var(--text-main)]'
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-85 block mb-1">
                      {card.label}
                    </span>
                    <span className="text-[clamp(1.35rem,2.2vw,2.25rem)] font-black tracking-tight tabular-nums block break-words [word-break:break-word] [overflow-wrap:break-word]">
                      {card.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Action utilities bar */}
              <div className="flex flex-wrap items-center gap-3 pt-2 pb-1 print:hidden justify-start">
                <button
                  onClick={handleCopyResults}
                  className="px-4 py-2 border border-slate-200 hover:border-[#0D9488] hover:bg-[#0D9488]/5 bg-white text-slate-700 font-semibold text-xs rounded-full transition-all cursor-pointer select-none active:scale-95 duration-200 flex items-center gap-1.5"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>{isCopied ? 'Summary Copied!' : 'Copy Summary'}</span>
                </button>
                <button
                  onClick={handleShareLink}
                  className="px-4 py-2 border border-slate-200 hover:border-[#0D9488] hover:bg-[#0D9488]/5 bg-white text-slate-700 font-semibold text-xs rounded-full transition-all cursor-pointer select-none active:scale-95 duration-200 flex items-center gap-1.5"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>{isShared ? 'Link Saved!' : 'Copy State Link'}</span>
                </button>
                <button
                  onClick={handleDownloadPDF}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-full shadow-xs hover:shadow transition-all cursor-pointer active:scale-95 duration-200 flex items-center gap-1.5"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Print PDF Report</span>
                </button>
              </div>

              {/* Graphical Visualizations */}
              {result.chartData && result.chartData.length > 0 && (
                <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-sm transition-colors duration-200">
                  <h3 className="text-sm font-bold text-[var(--text-main)] mb-1 flex items-center">
                    Projections Summary
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mb-6">
                    Interactive visualization of key computation proportions. Hover segments for percentages.
                  </p>
                  <DynamicChart
                    type={result.chartType}
                    data={result.chartData}
                    currencySymbol={currencySymbol}
                  />
                </div>
              )}

              {/* Detailed Breakdown Ledger Table (e.g. Amortization schedules) */}
              {result.schedule && (
                <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-sm overflow-hidden transition-colors duration-200">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-4 border-b border-[var(--border-color)] pb-3">
                    <div>
                      <h3 className="text-sm font-bold text-[var(--text-main)]">
                        Full Schedule Ledger
                      </h3>
                      <p className="text-xs text-[var(--text-muted)]">
                        Accurate timeline of payments, principal depreciation, and cumulative charges.
                      </p>
                    </div>
                    <button
                      onClick={handleExportCSV}
                      className="px-4 py-2 border border-slate-200 hover:border-[#0D9488] hover:bg-[#0D9488]/5 bg-white text-slate-700 font-semibold text-xs rounded-full transition-all cursor-pointer select-none active:scale-95 duration-200 flex items-center gap-1.5"
                    >
                      <FileSpreadsheet className="h-3.5 w-3.5" />
                      <span>Export CSV</span>
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[var(--border-color)] bg-[var(--bg-surface-hover)]">
                          {result.schedule.headers.map((h, i) => (
                            <th key={i} className="p-3 font-bold uppercase tracking-wider text-[var(--text-secondary)] select-none">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-color)] font-mono">
                        {result.schedule.rows
                          .slice(0, showFullAmortization ? undefined : 12)
                          .map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-[var(--bg-surface-hover)] transition-colors duration-100">
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} className="p-3 font-semibold text-[var(--text-secondary)] tabular-nums">
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>

                  {result.schedule.rows.length > 12 && (
                    <div className="mt-4 text-center print:hidden">
                      <button
                        onClick={() => setShowFullAmortization(!showFullAmortization)}
                        className="text-xs font-bold text-[var(--accent-color)] hover:underline"
                      >
                        {showFullAmortization ? 'Show Less (12 periods)' : `Show All ${result.schedule.rows.length} Periods ▼`}
                      </button>
                    </div>
                  )}
                </div>
              )}

            </div>
          )}

        </div>

        {/* RIGHT COLUMN: SIDEBAR METRICS, FAQs & INFOS */}
        <div className={`space-y-6 ${isLayoutB ? 'lg:col-span-1' : 'lg:col-span-2'} lg:sticky lg:top-6 self-start print:hidden`}>
          
          {/* Custom SEO Sidebar integration */}
          <SEOSidebar 
            spec={spec} 
            onSelectCalculator={onSelectCalculator} 
            calculatorTitleMap={calculatorTitleMap}
          />

          {/* Collapsible FAQ Panels Accordion as secondary support */}
          {spec.faqs && spec.faqs.length > 0 && (
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h3 className="text-sm font-extrabold text-[#0D9488] flex items-center gap-1.5 border-b border-slate-100 pb-3 font-sans">
                <HelpCircle className="h-4.5 w-4.5 text-[#0D9488]" />
                Frequently Asked Answers
              </h3>
              
              <div className="space-y-2 pt-2">
                {spec.faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-[var(--bg-surface)] overflow-hidden transition-all duration-200"
                  >
                    <button
                      onClick={() => setOpenFaqIdx(openFaqIdx === idx ? null : idx)}
                      className="flex w-full items-center justify-between p-3.5 text-left text-xs font-bold text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)] transition font-sans"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown className={`h-4 w-4 text-[var(--text-muted)] transition-transform duration-200 ${
                        openFaqIdx === idx ? 'rotate-180' : ''
                      }`} />
                    </button>
                    {openFaqIdx === idx && (
                      <div className="border-t border-[var(--border-color)] bg-[var(--bg-surface-hover)] p-3.5 text-xs text-[var(--text-secondary)] leading-relaxed font-sans">
                        {faq.a}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
