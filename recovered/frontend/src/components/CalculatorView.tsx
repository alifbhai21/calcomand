
1: import { useState, useEffect, useRef, useCallback } from 'react';
2: import { CalculatorSpec, CalculatorResult } from '../types';
3: import { ChevronDown, RefreshCw, Copy, Share2, Download, HelpCircle, AlertTriangle, CheckCircle, Info, FileSpreadsheet, Star } from 'lucide-react';
4: import DynamicChart from './DynamicChart';
5: import SEOSidebar from './SEOSidebar';
6: 
7: const FALLBACK_CURRENCIES: Record<string, string> = {
8:   AUD: "Australian Dollar",
9:   BGN: "Bulgarian Lev",
10:   BRL: "Brazilian Real",
11:   CAD: "Canadian Dollar",
12:   CHF: "Swiss Franc",
13:   CNY: "Chinese Renminbi Yuan",
14:   CZK: "Czech Koruna",
15:   DKK: "Danish Krone",
16:   EUR: "Euro",
17:   GBP: "British Pound Sterling",
18:   HKD: "Hong Kong Dollar",
19:   HUF: "Hungarian Forint",
20:   IDR: "Indonesian Rupiah",
21:   ILS: "Israeli New Sheqel",
22:   INR: "Indian Rupee",
23:   ISK: "Icelandic Króna",
24:   JPY: "Japanese Yen",
25:   KRW: "South Korean Won",
26:   MXN: "Mexican Peso",
27:   MYR: "Malaysian Ringgit",
28:   NOK: "Norwegian Krone",
29:   NZD: "New Zealand Dollar",
30:   PHP: "Philippine Peso",
31:   PLN: "Polish Złoty",
32:   RON: "Romanian Leu",
33:   SEK: "Swedish Krona",
34:   SGD: "Singapore Dollar",
35:   THB: "Thai Baht",
36:   TRY: "Turkish Lira",
37:   USD: "United States Dollar",
38:   ZAR: "South African Rand",
39:   BDT: "Bangladeshi Taka",
40: };
41: 
42: const FALLBACK_RATES: Record<string, number> = {
43:   USD: 1.0,
44:   EUR: 0.92,
45:   GBP: 0.78,
46:   JPY: 156.40,
47:   INR: 83.50,
48:   BDT: 117.50,
49:   CAD: 1.36,
50:   AUD: 1.51,
51:   CHF: 0.89,
52:   CNY: 7.24,
53:   BRL: 5.25,
54:   SGD: 1.34,
55: };
56: 
57: function SearchableSelect({
58:   label,
59:   value,
60:   options,
61:   onChange
62: }: {
63:   label: string;
64:   value: string;
65:   options: { value: string; label: string }[];
66:   onChange: (value: string) => void;
67: }) {
68:   const [isOpen, setIsOpen] = useState(false);
69:   const [search, setSearch] = useState('');
70:   const containerRef = useRef<HTMLDivElement>(null);
71: 
72:   useEffect(() => {
73:     function handleClickOutside(event: MouseEvent) {
74:       if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
75:         setIsOpen(false);
76:       }
77:     }
78:     document.addEventListener("mousedown", handleClickOutside);
79:     return () => document.removeEventListener("mousedown", handleClickOutside);
80:   }, []);
81: 
82:   const selectedOpt = options.find(o => o.value === value);
83:   const filtered = options.filter(o => 
84:     o.label.toLowerCase().includes(search.toLowerCase()) || 
85:     o.value.toLowerCase().includes(search.toLowerCase())
86:   );
87: 
88:   return (
89:     <div className="relative space-y-2" ref={containerRef}>
90:       <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
91:         {label}
92:       </label>
93:       <div
94:         onClick={() => { setIsOpen(!isOpen); setSearch(''); }}
95:         className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 h-11 cursor-pointer hover:border-[#0D9488] transition-all select-none shadow-xs"
96:       >
97:         <span className="text-xs font-mono font-bold text-slate-800">
98:           {selectedOpt ? selectedOpt.label : value}
99:         </span>
100:         <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-250 ${isOpen ? 'rotate-180' : ''}`} />
101:       </div>
102: 
103:       {isOpen && (
104:         <div className="absolute z-50 left-0 right-0 mt-1 max-h-64 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xl flex flex-col">
105:           <input
106:             type="text"
107:             placeholder="Search currency..."
108:             value={search}
109:             onChange={(e) => setSearch(e.target.value)}
110:             className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 outline-none mb-2 focus:border-[#0D9488]"
111:             autoFocus
112:           />
113:           <div className="overflow-y-auto max-h-44 space-y-1">
114:             {filtered.length > 0 ? (
115:               filtered.map((opt) => (
116:                 <div
117:                   key={opt.value}
118:                   onClick={() => {
119:                     onChange(opt.value);
120:                     setIsOpen(false);
121:                   }}
122:                   className={`cursor-pointer px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
123:                     opt.value === value
124:                       ? 'bg-[#0D9488] text-white'
125:                       : 'text-slate-700 hover:bg-slate-50'
126:                   }`}
127:                 >
128:                   <span className="font-mono">{opt.label}</span>
129:                   {opt.value === value && <span className="text-[10px] font-bold">✓</span>}
130:                 </div>
131:               ))
132:             ) : (
133:               <div className="px-3 py-2 text-xs font-semibold text-slate-400 text-center">
134:                 No matching currencies found
135:               </div>
136:             )}
137:           </div>
138:         </div>
139:       )}
140:     </div>
141:   );
142: }
143: 
144: interface CalculatorViewProps {
145:   spec: CalculatorSpec;
146:   currencySymbol: string;
147:   currencyCode: string;
148:   onBack: () => void;
149:   savedStates?: Record<string, any>;
150:   onSelectCalculator?: (id: string) => void;
151:   calculatorTitleMap?: Record<string, string>;
152:   onCalculate?: (id: string) => void;
153: }
154: 
155: export default function CalculatorView({ 
156:   spec, 
157:   currencySymbol, 
158:   currencyCode, 
159:   onBack,
160:   onSelectCalculator,
161:   calculatorTitleMap,
162:   onCalculate
163: }: CalculatorViewProps) {
164:   // Initialize inputs to their default configuration
165:   const [inputs, setInputs] = useState<Record<string, any>>(() => {
166:     const defaultData: Record<string, any> = {};
167:     // Check if query params contain state
168:     const urlParams = new URLSearchParams(window.location.search);
169:     const landingRevenue = localStorage.getItem('landing_revenue_input');
170:     
171:     spec.inputs.forEach((inp) => {
172:       const qVal = urlParams.get(inp.id);
173:       if (qVal !== null) {
174:         defaultData[inp.id] = inp.type === 'number' ? Number(qVal) : qVal;
175:       } else if (spec.id === 'currency-converter' && inp.id === 'fromCurr') {
176:         defaultData[inp.id] = 'USD';
177:       } else if (spec.id === 'currency-converter' && inp.id === 'toCurr') {
178:         defaultData[inp.id] = 'BDT';
179:       } else if (
180:         landingRevenue && 
181:         inp.type === 'number' && 
182:         (inp.id.toLowerCase().includes('amount') || 
183:          inp.id.toLowerCase().includes('principal') || 
184:          inp.id.toLowerCase().includes('salary') || 
185:          inp.id.toLowerCase().includes('income') || 
186:          inp.id.toLowerCase().includes('revenue') || 
187:          inp.id.toLowerCase().includes('price') ||
188:          inp.id.toLowerCase().includes('value'))
189:       ) {
190:         // Feed the live pre-calculated landing variable!
191:         defaultData[inp.id] = Number(landingRevenue);
192:       } else {
193:         defaultData[inp.id] = inp.default;
194:       }
195:     });
196:     return defaultData;
197:   });
198: 
199:   const [apiCurrencies, setApiCurrencies] = useState<Record<string, string>>(FALLBACK_CURRENCIES);
200:   const [apiRates, setApiRates] = useState<Record<string, number>>(FALLBACK_RATES);
201: 
202:   useEffect(() => {
203:     async function fetchDynamicCurrencies() {
204:       try {
205:         const response = await fetch('https://api.frankfurter.app/currencies');
206:         if (response.ok) {
207:           const data = await response.json();
208:           const merged = {
209:             ...data,
210:             BDT: 'Bangladeshi Taka',
211:             GBP: 'British Pound Sterling',
212:             USD: 'United States Dollar',
213:             EUR: 'Euro'
214:           };
215:           setApiCurrencies(merged);
216:         }
217:       } catch (err) {
218:         console.warn('Unable to load dynamic currencies, using premium fallbacks.', err);
219:       }
220:     }
221: 
222:     async function fetchDynamicRates() {
223:       try {
224:         const response = await fetch('https://api.frankfurter.app/latest?from=USD');
225:         if (response.ok) {
226:           const data = await response.json();
227:           if (data && data.rates) {
228:             setApiRates({
229:               ...data.rates,
230:               USD: 1.0,
231:               BDT: 117.50
232:             });
233:           }
234:         }
235:       } catch (err) {
236:         console.warn('Unable to load dynamic live rates, keeping realistic offline rates.', err);
237:       }
238:     }
239: 
240:     if (spec.id === 'currency-converter') {
241:       fetchDynamicCurrencies();
242:       fetchDynamicRates();
243:     }
244:   }, [spec.id]);
245: 
246:   const [result, setResult] = useState<CalculatorResult | null>(null);
247:   const latestResultRef = useRef<CalculatorResult | null>(null);
248:   const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);
249:   const [isCopied, setIsCopied] = useState(false);
250:   const [isShared, setIsShared] = useState(false);
251:   const [showFullAmortization, setShowFullAmortization] = useState(false);
252: 
253:   // Recalculate results instantly whenever user updates an input
254:   useEffect(() => {
255:     let computed: CalculatorResult | null = null;
256: 
257:     if (spec.id === 'currency-converter') {
258:       const amount = Number(inputs.amount) || 0;
259:       const from = inputs.fromCurr || 'USD';
260:       const to = inputs.toCurr || 'BDT';
261: 
262:       const fromRate = apiRates[from] ?? FALLBACK_RATES[from] ?? 1.0;
263:       const toRate = apiRates[to] ?? FALLBACK_RATES[to] ?? 1.0;
264: 
265:       const rate = toRate / fromRate;
266:       const converted = amount * rate;
267: 
268:       computed = {
269:         cards: [
270:           { 
271:             id: 'resCurrency', 
272:             label: 'Converted Amount', 
273:             value: `${to} ${converted.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 
274:             type: 'primary' 
275:           },
276:           { 
277:             id: 'ratioRate', 
278:             label: 'Official Spot Exchange Rate', 
279:             value: `1 ${from} = ${rate.toFixed(5)} ${to}`, 
280:             type: 'success' 
281:           }
282:         ],
283:         chartType: 'bar',
284:         chartData: [
285:           { name: `Source - ${from}`, value: amount, color: '#3b82f6' },
286:           { name: `Target - ${to}`, value: converted, color: '#0d9488' }
287:         ]
288:       };
289:     } else {
290:       try {
291:         computed = spec.calculate(inputs, currencySymbol);
292:       } catch (err) {
293:         console.error("Calculation failure", err);
294:       }
295:     }
296: 
297:     if (computed) {
298:       setResult(computed);
299:       latestResultRef.current = computed;
300:     }
301:   }, [inputs, spec, currencySymbol, apiRates]);
302: 
303:   // Debounced history save — triggers only on input change, uses ref to avoid stale closure
304:   useEffect(() => {
305:     if (Object.keys(inputs).length === 0) return;
306: 
307:     const timer = setTimeout(() => {
308:       onCalculate?.(spec.id);
309: 
310:       const isUserLoggedIn = sessionStorage.getItem('authorizedUser');
311:       if (isUserLoggedIn && latestResultRef.current) {
312:         fetch('/api/history/save', {
313:           method: 'POST',
314:           headers: { 'Content-Type': 'application/json' },
315:           body: JSON.stringify({
316:             toolName: spec.id,
317:             calculatorType: spec.id,
318:             inputs,
319:             inputData: inputs,
320:             outputs: latestResultRef.current,
321:             result: latestResultRef.current
322:           })
323:         }).catch((err) => console.error('Failed to save calculation history:', err));
324:       }
325:     }, 1500);
326: 
327:     return () => clearTimeout(timer);
328:   }, [inputs, spec.id, currencySymbol]);
329: 
330:   // Sync inputs with state
331:   const handleInputChange = (id: string, value: any) => {
332:     setInputs((prev) => ({ ...prev, [id]: value }));
333:   };
334: 
335:   // Reset inputs back to original defaults
336:   const handleReset = () => {
337:     const rawDefaults: Record<string, any> = {};
338:     spec.inputs.forEach((inp) => {
339:       rawDefaults[inp.id] = inp.default;
340:     });
341:     setInputs(rawDefaults);
342:     setIsCopied(false);
343:     setIsShared(false);
344:     // Clear custom URL params
345:     window.history.replaceState({}, '', window.location.pathname);
346:   };
347: 
348:   // 1. Copy calculations summary
349:   const handleCopyResults = async () => {
350:     if (!result) return;
351:     const cardsText = result.cards.map((c) => `${c.label}: ${c.value}`).join('\n');
352:     const inputsText = spec.inputs.map((inp) => `${inp.label}: ${inputs[inp.id]}`).join('\n');
353:     const summary = `--- ${spec.name} Report ---\n\n[Parameters]\n${inputsText}\n\n[Results]\n${cardsText}\n\nGenerated via CalcCommand (${currencyCode})`;
354:     
355:     try {
356:       await navigator.clipboard.writeText(summary);
357:       setIsCopied(true);
358:       setTimeout(() => setIsCopied(false), 2500);
359:     } catch (err) {
360:       console.error("Failed to copy", err);
361:     }
362:   };
363: 
364:   // 2. Shareable custom link
365:   const handleShareLink = async () => {
366:     const urlParams = new URLSearchParams();
367:     urlParams.set('calc', spec.id);
368:     Object.entries(inputs).forEach(([id, val]) => {
369:       urlParams.set(id, String(val));
370:     });
371: 
372:     const shareUrl = `${window.location.origin}${window.location.pathname}?${urlParams.toString()}`;
373:     
374:     try {
375:       await navigator.clipboard.writeText(shareUrl);
376:       setIsShared(true);
377:       setTimeout(() => setIsShared(false), 2500);
378:       window.history.replaceState({}, '', `?${urlParams.toString()}`);
379:     } catch (err) {
380:       console.error("Failed to copy link", err);
381:     }
382:   };
383: 
384:   // 3. Export Amortization Table / Schedule as CSV
385:   const handleExportCSV = () => {
386:     if (!result?.schedule) return;
387:     const { headers, rows } = result.schedule;
388:     const csvContent = [
389:       headers.join(','),
390:       ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
391:     ].join('\n');
392: 
393:     const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
394:     const url = URL.createObjectURL(blob);
395:     const link = document.createElement('a');
396:     link.setAttribute('href', url);
397:     link.setAttribute('download', `${spec.slug}-schedule.csv`);
398:     link.style.visibility = 'hidden';
399:     document.body.appendChild(link);
400:     link.click();
401:     document.body.removeChild(link);
402:   };
403: 
404:   // 4. Print Summary PDF view
405:   const handleDownloadPDF = () => {
406:     window.print();
407:   };
408: 
409:   // Determine Layout (Layout B is for investment, loan, mortgage, tax which have schedules or complex stats)
410:   const isLayoutB = ['mortgage-calculator', 'loan-emi-calculator', 'compound-interest-calculator', 'retirement-calculator', '401k-calculator', 'take-home-pay-calculator', 'debt-payoff-calculator', 'amortization-calculator'].includes(spec.id);
411: 
412:   return (
413:     <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 print:p-0">
414:       
415:       {/* Breadcrumb Nav */}
416:       <nav className="mb-6 flex flex-wrap items-center space-x-2 text-xs font-semibold text-[var(--text-muted)] print:hidden">
417:         <span onClick={onBack} className="cursor-pointer hover:text-[var(--accent-color)]">Catalog</span>
418:         <span>/</span>
419:         <span className="text-[var(--text-main)] truncate max-w-[200px]">{spec.name}</span>
420:       </nav>
421: 
422:       {/* Main Container Hero header */}
423:       <div className="mb-8 border-b border-[var(--border-color)] pb-6 sm:flex sm:items-center sm:justify-between">
424:         <div>
425:           <span className="inline-block rounded-full bg-[var(--accent-light)] px-3 py-1 text-xs font-bold text-[var(--accent-color)] text-nowrap">
426:             {spec.category.toUpperCase()}
427:           </span>
428:           <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--text-main)] sm:text-4xl">
429:             {spec.name}
430:           </h1>
431:           <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
432:             {spec.description}
433:           </p>
434:         </div>
435:         <div className="mt-4 flex flex-wrap items-center gap-3 sm:mt-0 print:hidden">
436:           <button
437:             onClick={handleReset}
438:             className="px-4 py-2 border border-slate-200 hover:border-[#0D9488] hover:bg-[#0D9488]/5 bg-white text-slate-700 font-semibold text-xs rounded-full transition-all cursor-pointer select-none active:scale-95 duration-200"
439:           >
440:             Reset Default
441:           </button>
442:           <button
443:             onClick={onBack}
444:             className="px-4 py-2 border border-slate-200 hover:border-[#0D9488] hover:bg-[#0D9488]/5 bg-white text-slate-700 font-semibold text-xs rounded-full transition-all cursor-pointer select-none active:scale-95 duration-200 lg:hidden"
445:           >
446:             All Calculators
447:           </button>
448:         </div>
449:       </div>
450: 
451:       {/* Grid Layout containing inputs, results, and sidebar info */}
452:       <div className={`grid grid-cols-1 ${isLayoutB ? 'lg:grid-cols-3' : 'lg:grid-cols-5'} gap-8 items-start`}>
453:         
454:         {/* LEFT COMPONENT: PARAMETERS & SLIDERS */}
455:         <div className={`space-y-6 ${isLayoutB ? 'lg:col-span-2' : 'lg:col-span-3'} print:w-full`}>
456:           
457:           {/* Inputs Card */}
458:           <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-sm transition-colors duration-200">
459:             <h2 className="text-base font-bold text-[var(--text-main)] mb-6 flex items-center">
460:               Configure Calculation Variables
461:             </h2>
462: 
463:             <div className="space-y-6">
464:               {spec.id === 'currency-converter' ? (
465:                 <>
466:                   {/* Amount input */}
467:                   <div className="space-y-2">
468:                     <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
469:                       Sum to Exchange
470:                     </label>
471:                     <div className="relative flex rounded-xl border border-slate-200 overflow-hidden h-11 focus-within:border-[#0D9488] focus-within:ring-1 focus-within:ring-[#0D9488] transition bg-white shadow-xs">
472:                       <span className="flex items-center bg-slate-50 px-3 text-xs font-semibold text-slate-400 border-r border-slate-100 pointer-events-none select-none">
473:                         $
474:                       </span>
475:                       <input
476:                         type="number"
477:                         value={inputs.amount ?? 1000}
478:                         onChange={(e) => handleInputChange('amount', Number(e.target.value))}
479:                         min="1"
480:                         max="100000000"
481:                         className="w-full bg-transparent px-4 text-xs font-mono font-bold text-slate-800 outline-none"
482:                       />
483:                     </div>
484:                   </div>
485: 
486:                   {/* Searchable Select From Currency */}
487:                   <SearchableSelect
488:                     label="Source Currency"
489:                     value={inputs.fromCurr || 'USD'}
490:                     options={Object.keys(apiCurrencies).sort().map(code => ({
491:                       value: code,
492:                       label: `${code} — ${apiCurrencies[code]}`
493:                     }))}
494:                     onChange={(val) => handleInputChange('fromCurr', val)}
495:                   />
496: 
497:                   {/* Searchable Select To Currency */}
498:                   <SearchableSelect
499:                     label="Target Currency"
500:                     value={inputs.toCurr || 'BDT'}
501:                     options={Object.keys(apiCurrencies).sort().map(code => ({
502:                       value: code,
503:                       label: `${code} — ${apiCurrencies[code]}`
504:                     }))}
505:                     onChange={(val) => handleInputChange('toCurr', val)}
506:                   />
507:                 </>
508:               ) : (
509:                 spec.inputs.map((inp) => (
510:                   <div key={inp.id} className="space-y-2">
511:                     <div className="flex items-center justify-between">
512:                       <label htmlFor={inp.id} className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
513:                         {inp.label}
514:                       </label>
515:                       {inp.help && (
516:                         <div className="group relative">
517:                           <HelpCircle className="h-3.5 w-3.5 text-[var(--text-muted)] hover:text-[var(--text-secondary)] cursor-help" />
518:                           <span className="absolute bottom-6 right-0 scale-0 rounded bg-slate-900 px-3 py-1.5 text-xs text-white group-hover:scale-100 transition shadow-md w-48 text-center pointer-events-none z-30">
519:                             {inp.help}
520:                           </span>
521:                         </div>
522:                       )}
523:                     </div>
524: 
525:                     {inp.type === 'number' && (
526:                       <div className="space-y-3">
527:                         <div className="relative flex rounded-md border border-[var(--border-color)] overflow-hidden h-11 focus-within:border-[var(--border-focus)] focus-within:ring-1 focus-within:ring-[var(--border-focus)] transition">
528:                           {inp.prefix && (
529:                             <span className="flex items-center bg-[var(--bg-surface-hover)] px-3 text-xs font-semibold text-[var(--text-muted)] border-r border-[var(--border-color)] pointer-events-none select-none">
530:                               {currencySymbol}
531:                             </span>
532:                           )}
533:                           <input
534:                             type="number"
535:                             id={inp.id}
536:                             value={inputs[inp.id] ?? ''}
537:                             onChange={(e) => handleInputChange(inp.id, Number(e.target.value))}
538:                             step={inp.step ?? 1}
539:                             min={inp.min ?? 0}
540:                             max={inp.max ?? 10000000000}
541:                             className="w-full bg-[var(--bg-surface)] px-3 text-sm font-semibold text-[var(--text-main)] outline-none"
542:                           />
543:                           {inp.suffix && (
544:                             <span className="flex items-center bg-[var(--bg-surface-hover)] px-3 text-xs font-semibold text-[var(--text-muted)] border-l border-[var(--border-color)] pointer-events-none select-none">
545:                               {inp.suffix}
546:                             </span>
547:                           )}
548:                         </div>
549: 
550:                         {/* Matching Range slider for responsive easy usage */}
551:                         {(inp.min !== undefined && inp.max !== undefined) && (
552:                           <div className="flex items-center space-x-3 pt-1 print:hidden">
553:                             <input
554:                               type="range"
555:                               min={inp.min}
556:                               max={inp.max}
557:                               step={inp.step ?? 1}
558:                               value={inputs[inp.id] ?? inp.min}
559:                               onChange={(e) => handleInputChange(inp.id, Number(e.target.value))}
560:                               className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[var(--border-color)] accent-[var(--accent-color)]"
561:                             />
562:                             <div className="flex justify-between w-full text-[10px] text-[var(--text-muted)] font-mono">
563:                               <span>{inp.prefix && currencySymbol}{inp.min.toLocaleString()}{inp.suffix}</span>
564:                               <span>{inp.prefix && currencySymbol}{inp.max.toLocaleString()}{inp.suffix}</span>
565:                             </div>
566:                           </div>
567:                         )}
568:                       </div>
569:                     )}
570: 
571:                     {inp.type === 'select' && (
572:                       <div className="relative flex rounded-md border border-[var(--border-color)] overflow-hidden h-11 focus-within:border-[var(--border-focus)] transition">
573:                         <select
574:                           id={inp.id}
575:                           value={inputs[inp.id] ?? ''}
576:                           onChange={(e) => handleInputChange(inp.id, e.target.value)}
577:                           className="w-full bg-[var(--bg-surface)] px-3 text-sm font-semibold text-[var(--text-main)] outline-none cursor-pointer"
578:                         >
579:                           {inp.options?.map((opt) => (
580:                             <option key={opt.value} value={opt.value}>
581:                               {opt.label}
582:                             </option>
583:                           ))}
584:                         </select>
585:                       </div>
586:                     )}
587:                   </div>
588:                 ))
589:               )}
590:             </div>
591:           </div>
592: 
593:           {/* Alert messages from calculation checks (like PMI alerts) */}
594:           {result?.extraMsg && (
595:             <div className={`flex items-start space-x-3 rounded-lg border p-4 shadow-sm transition-colors duration-200 ${
596:               result.extraMsg.type === 'warning'
597:                 ? 'bg-[var(--danger-light)] border-red-200 text-red-700 dark:border-red-950 dark:text-red-200'
598:                 : 'bg-[var(--success-light)] border-emerald-200 text-emerald-800 dark:border-emerald-950 dark:text-emerald-300'
599:             }`}>
600:               {result.extraMsg.type === 'warning' ? (
601:                 <AlertTriangle className="h-5 w-5 shrink-0 text-red-500" />
602:               ) : (
603:                 <CheckCircle className="h-5 w-5 shrink-0 text-emerald-500" />
604:               )}
605:               <div className="text-xs font-semibold leading-relaxed">
606:                 {result.extraMsg.text}
607:               </div>
608:             </div>
609:           )}
610: 
611:           {/* PRIMARY RESULTS SEGMENT */}
612:           {result && (
613:             <div className="space-y-6">
614:               {/* Output metric card rows */}
615:               <div id="kpi-result-container" className="flex flex-wrap gap-4 w-full items-stretch">
616:                 {result.cards.map((card) => (
617:                   <div
618:                     key={card.id}
619:                     id={`kpi-card-${card.id}`}
620:                     className={`rounded-xl border p-5 transition text-center shadow-sm flex flex-col justify-center flex-[1_1_280px] min-w-[280px] min-w-fit w-auto h-auto ${
621:                       card.type === 'primary'
622:                         ? 'bg-[var(--accent-light)] border-[var(--border-focus)] text-[var(--accent-color)]'
623:                         : card.type === 'danger'
624:                         ? 'bg-[var(--danger-light)] border-red-100 text-[var(--danger-color)]'
625:                         : card.type === 'success'
626:                         ? 'bg-[var(--success-light)] border-emerald-200 text-[var(--success-color)]'
627:                         : 'bg-[var(--bg-surface)] border-[var(--border-color)] text-[var(--text-main)]'
628:                     }`}
629:                   >
630:                     <span className="text-[10px] font-bold uppercase tracking-wider opacity-85 block mb-1">
631:                       {card.label}
632:                     </span>
633:                     <span className="text-[clamp(1.35rem,2.2vw,2.25rem)] font-black tracking-tight tabular-nums block break-words [word-break:break-word] [overflow-wrap:break-word]">
634:                       {card.value}
635:                     </span>
636:                   </div>
637:                 ))}
638:               </div>
639: 
640:               {/* Action utilities bar */}
641:               <div className="flex flex-wrap items-center gap-3 pt-2 pb-1 print:hidden justify-start">
642:                 <button
643:                   onClick={handleCopyResults}
644:                   className="px-4 py-2 border border-slate-200 hover:border-[#0D9488] hover:bg-[#0D9488]/5 bg-white text-slate-700 font-semibold text-xs rounded-full transition-all cursor-pointer select-none active:scale-95 duration-200 flex items-center gap-1.5"
645:                 >
646:                   <Copy className="h-3.5 w-3.5" />
647:                   <span>{isCopied ? 'Summary Copied!' : 'Copy Summary'}</span>
648:                 </button>
649:                 <button
650:                   onClick={handleShareLink}
651:                   className="px-4 py-2 border border-slate-200 hover:border-[#0D9488] hover:bg-[#0D9488]/5 bg-white text-slate-700 font-semibold text-xs rounded-full transition-all cursor-pointer select-none active:scale-95 duration-200 flex items-center gap-1.5"
652:                 >
653:                   <Share2 className="h-3.5 w-3.5" />
654:                   <span>{isShared ? 'Link Saved!' : 'Copy State Link'}</span>
655:                 </button>
656:                 <button
657:                   onClick={handleDownloadPDF}
658:                   className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-full shadow-xs hover:shadow transition-all cursor-pointer active:scale-95 duration-200 flex items-center gap-1.5"
659:                 >
660:                   <Download className="h-3.5 w-3.5" />
661:                   <span>Print PDF Report</span>
662:                 </button>
663:               </div>
664: 
665:               {/* Graphical Visualizations */}
666:               {result.chartData && result.chartData.length > 0 && (
667:                 <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-sm transition-colors duration-200">
668:                   <h3 className="text-sm font-bold text-[var(--text-main)] mb-1 flex items-center">
669:                     Projections Summary
670:                   </h3>
671:                   <p className="text-xs text-[var(--text-muted)] mb-6">
672:                     Interactive visualization of key computation proportions. Hover segments for percentages.
673:                   </p>
674:                   <DynamicChart
675:                     type={result.chartType}
676:                     data={result.chartData}
677:                     currencySymbol={currencySymbol}
678:                   />
679:                 </div>
680:               )}
681: 
682:               {/* Detailed Breakdown Ledger Table (e.g. Amortization schedules) */}
683:               {result.schedule && (
684:                 <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-sm overflow-hidden transition-colors duration-200">
685:                   <div className="flex flex-wrap items-center justify-between gap-4 mb-4 border-b border-[var(--border-color)] pb-3">
686:                     <div>
687:                       <h3 className="text-sm font-bold text-[var(--text-main)]">
688:                         Full Schedule Ledger
689:                       </h3>
690:                       <p className="text-xs text-[var(--text-muted)]">
691:                         Accurate timeline of payments, principal depreciation, and cumulative charges.
692:                       </p>
693:                     </div>
694:                     <button
695:                       onClick={handleExportCSV}
696:                       className="px-4 py-2 border border-slate-200 hover:border-[#0D9488] hover:bg-[#0D9488]/5 bg-white text-slate-700 font-semibold text-xs rounded-full transition-all cursor-pointer select-none active:scale-95 duration-200 flex items-center gap-1.5"
697:                     >
698:                       <FileSpreadsheet className="h-3.5 w-3.5" />
699:                       <span>Export CSV</span>
700:                     </button>
701:                   </div>
702: 
703:                   <div className="overflow-x-auto">
704:                     <table className="w-full text-left text-xs">
705:                       <thead>
706:                         <tr className="border-b border-[var(--border-color)] bg-[var(--bg-surface-hover)]">
707:                           {result.schedule.headers.map((h, i) => (
708:                             <th key={i} className="p-3 font-bold uppercase tracking-wider text-[var(--text-secondary)] select-none">
709:                               {h}
710:                             </th>
711:                           ))}
712:                         </tr>
713:                       </thead>
714:                       <tbody className="divide-y divide-[var(--border-color)] font-mono">
715:                         {result.schedule.rows
716:                           .slice(0, showFullAmortization ? undefined : 12)
717:                           .map((row, rIdx) => (
718:                             <tr key={rIdx} className="hover:bg-[var(--bg-surface-hover)] transition-colors duration-100">
719:                               {row.map((cell, cIdx) => (
720:                                 <td key={cIdx} className="p-3 font-semibold text-[var(--text-secondary)] tabular-nums">
721:                                   {cell}
722:                                 </td>
723:                               ))}
724:                             </tr>
725:                           ))}
726:                       </tbody>
727:                     </table>
728:                   </div>
729: 
730:                   {result.schedule.rows.length > 12 && (
731:                     <div className="mt-4 text-center print:hidden">
732:                       <button
733:                         onClick={() => setShowFullAmortization(!showFullAmortization)}
734:                         className="text-xs font-bold text-[var(--accent-color)] hover:underline"
735:                       >
736:                         {showFullAmortization ? 'Show Less (12 periods)' : `Show All ${result.schedule.rows.length} Periods ▼`}
737:                       </button>
738:                     </div>
739:                   )}
740:                 </div>
741:               )}
742: 
743:             </div>
744:           )}
745: 
746:         </div>
747: 
748:         {/* RIGHT COLUMN: SIDEBAR METRICS, FAQs & INFOS */}
749:         <div className={`space-y-6 ${isLayoutB ? 'lg:col-span-1' : 'lg:col-span-2'} lg:sticky lg:top-6 self-start print:hidden`}>
750:           
751:           {/* Custom SEO Sidebar integration */}
752:           <SEOSidebar 
753:             spec={spec} 
754:             onSelectCalculator={onSelectCalculator} 
755:             calculatorTitleMap={calculatorTitleMap}
756:           />
757: 
758:           {/* Collapsible FAQ Panels Accordion as secondary support */}
759:           {spec.faqs && spec.faqs.length > 0 && (
760:             <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
761:               <h3 className="text-sm font-extrabold text-[#0D9488] flex items-center gap-1.5 border-b border-slate-100 pb-3 font-sans">
762:                 <HelpCircle className="h-4.5 w-4.5 text-[#0D9488]" />
763:                 Frequently Asked Answers
764:               </h3>
765:               
766:               <div className="space-y-2 pt-2">
767:                 {spec.faqs.map((faq, idx) => (
768:                   <div
769:                     key={idx}
770:                     className="rounded-xl border border-slate-200 bg-[var(--bg-surface)] overflow-hidden transition-all duration-200"
771:                   >
772:                     <button
773:                       onClick={() => setOpenFaqIdx(openFaqIdx === idx ? null : idx)}
774:                       className="flex w-full items-center justify-between p-3.5 text-left text-xs font-bold text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)] transition font-sans"
775:                     >
776:                       <span>{faq.q}</span>
777:                       <ChevronDown className={`h-4 w-4 text-[var(--text-muted)] transition-transform duration-200 ${
778:                         openFaqIdx === idx ? 'rotate-180' : ''
779:                       }`} />
780:                     </button>
781:                     {openFaqIdx === idx && (
782:                       <div className="border-t border-[var(--border-color)] bg-[var(--bg-surface-hover)] p-3.5 text-xs text-[var(--text-secondary)] leading-relaxed font-sans">
783:                         {faq.a}
784:                       </div>
785:                     )}
786:                   </div>
787:                 ))}
788:               </div>
789:             </div>
790:           )}
791: 
792:         </div>
793: 
794:       </div>
795: 
796:     </div>
797:   );
798: }

(End of file - total 798 lines)
