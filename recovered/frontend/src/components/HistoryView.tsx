
1: import React, { useState, useEffect } from 'react';
2: import { motion, AnimatePresence } from 'motion/react';
3: import { 
4:   ArrowLeft, 
5:   Search, 
6:   Filter, 
7:   Trash2, 
8:   ChevronDown, 
9:   ChevronUp, 
10:   Calendar, 
11:   Calculator, 
12:   AlertCircle, 
13:   ChevronRight, 
14:   Info,
15:   Clock
16: } from 'lucide-react';
17: 
18: interface HistoryEntry {
19:   _id: string;
20:   calculatorType: string;
21:   toolName: string;
22:   inputData: Record<string, any>;
23:   inputs: Record<string, any>;
24:   result: {
25:     cards: Array<{ id: string; label: string; value: string; type?: string }>;
26:   };
27:   outputs: {
28:     cards: Array<{ id: string; label: string; value: string; type?: string }>;
29:   };
30:   createdAt: string;
31:   timestamp: string;
32: }
33: 
34: interface HistoryViewProps {
35:   onBack: () => void;
36:   onSelectCalculator: (id: string) => void;
37: }
38: 
39: const CALCULATOR_TITLES: Record<string, string> = {
40:   'mortgage-calculator': 'Mortgage Amortizer',
41:   'investment-calculator': 'Portfolio Compounder',
42:   'loan-emi-calculator': 'Auto/Personal EMI',
43:   'retirement-calculator': 'Retirement Planner',
44:   'income-tax-calculator': 'Income Tax Brackets',
45:   'compound-interest-calculator': 'Compound Interest Calculator'
46: };
47: 
48: export default function HistoryView({ onBack, onSelectCalculator }: HistoryViewProps) {
49:   const [history, setHistory] = useState<HistoryEntry[]>([]);
50:   const [search, setSearch] = useState('');
51:   const [filterType, setFilterType] = useState('');
52:   const [sortOrder, setSortOrder] = useState('desc');
53:   const [page, setPage] = useState(1);
54:   const [totalPages, setTotalPages] = useState(1);
55:   const [totalItems, setTotalItems] = useState(0);
56:   const [isLoading, setIsLoading] = useState(true);
57:   const [isError, setIsError] = useState(false);
58:   const [expandedId, setExpandedId] = useState<string | null>(null);
59: 
60:   const fetchHistory = async () => {
61:     setIsLoading(true);
62:     setIsError(false);
63:     try {
64:       const queryParams = new URLSearchParams({
65:         page: String(page),
66:         limit: '10',
67:         sort: sortOrder,
68:         search: search,
69:         calculatorType: filterType
70:       });
71:       const res = await fetch(`/api/history?${queryParams.toString()}`);
72:       if (!res.ok) throw new Error('Failed to fetch history');
73:       const data = await res.json();
74:       if (data.success && data.data) {
75:         setHistory(data.data.history || []);
76:         setTotalPages(data.data.pages || 1);
77:         setTotalItems(data.data.total || 0);
78:       } else {
79:         throw new Error('Invalid format');
80:       }
81:     } catch (err) {
82:       console.error(err);
83:       setIsError(true);
84:     } finally {
85:       setIsLoading(false);
86:     }
87:   };
88: 
89:   useEffect(() => {
90:     const timer = setTimeout(() => {
91:       fetchHistory();
92:     }, 300); // Debounce search changes
93: 
94:     return () => clearTimeout(timer);
95:   }, [page, filterType, sortOrder, search]);
96: 
97:   const handleDelete = async (id: string, e: React.MouseEvent) => {
98:     e.stopPropagation();
99:     if (!confirm('Are you sure you want to delete this calculation history entry?')) return;
100:     try {
101:       const res = await fetch(`/api/history/${id}`, {
102:         method: 'DELETE'
103:       });
104:       if (!res.ok) throw new Error('Deletion failed');
105:       const data = await res.json();
106:       if (data.success) {
107:         // Refresh page or update list
108:         if (history.length === 1 && page > 1) {
109:           setPage(prev => prev - 1);
110:         } else {
111:           fetchHistory();
112:         }
113:       }
114:     } catch (err) {
115:       alert('Failed to delete calculation history entry. Please try again.');
116:     }
117:   };
118: 
119:   const getCalculatorTitle = (type: string) => {
120:     return CALCULATOR_TITLES[type] || type.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
121:   };
122: 
123:   const formatKey = (key: string) => {
124:     return key
125:       .replace(/([A-Z])/g, ' $1')
126:       .replace(/^./, str => str.toUpperCase())
127:       .replace(/Curr$/, ' Currency')
128:       .replace(/Amt$/, ' Amount')
129:       .replace(/Int$/, ' Interest');
130:   };
131: 
132:   const formatValue = (val: any) => {
133:     if (typeof val === 'number') {
134:       return val.toLocaleString();
135:     }
136:     if (typeof val === 'boolean') {
137:       return val ? 'Yes' : 'No';
138:     }
139:     return String(val);
140:   };
141: 
142:   return (
143:     <div className="w-full space-y-8 select-none">
144:       {/* Header section */}
145:       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 border border-slate-100 p-8 rounded-3xl">
146:         <div className="space-y-2">
147:           <button
148:             onClick={onBack}
149:             className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#14B8A6] duration-150 uppercase tracking-wider font-mono cursor-pointer mb-2"
150:           >
151:             <ArrowLeft className="w-4 h-4" />
152:             <span>Back to Dashboard</span>
153:           </button>
154:           <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
155:             <Clock className="w-8 h-8 text-[#14B8A6]" />
156:             <span>Calculation History</span>
157:           </h1>
158:           <p className="text-xs text-slate-500 font-semibold max-w-xl">
159:             Review, inspect, or delete your previously completed calculations and compounding simulations below.
160:           </p>
161:         </div>
162:       </div>
163: 
164:       {/* Filters & Search controls */}
165:       <div className="bg-white border border-slate-200/80 rounded-[24px] p-6 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
166:         <div className="relative w-full md:max-w-xs">
167:           <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
168:           <input
169:             type="text"
170:             placeholder="Search engine type..."
171:             value={search}
172:             onChange={(e) => { setSearch(e.target.value); setPage(1); }}
173:             className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-xs font-semibold text-slate-800 pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-[#14B8A6] outline-none transition"
174:           />
175:         </div>
176: 
177:         <div className="flex flex-wrap gap-3 w-full md:w-auto items-center justify-end">
178:           {/* Calculator Category Filter */}
179:           <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
180:             <Filter className="w-3.5 h-3.5 text-slate-400 mr-2" />
181:             <select
182:               value={filterType}
183:               onChange={(e) => { setFilterType(e.target.value); setPage(1); }}
184:               className="cursor-pointer bg-transparent text-xs font-bold text-slate-700 outline-none"
185:             >
186:               <option value="">All Calculators</option>
187:               {Object.entries(CALCULATOR_TITLES).map(([id, label]) => (
188:                 <option key={id} value={id}>
189:                   {label}
190:                 </option>
191:               ))}
192:             </select>
193:           </div>
194: 
195:           {/* Sort Order */}
196:           <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
197:             <span className="text-[10px] font-bold text-slate-400 mr-1.5 uppercase font-mono">Date:</span>
198:             <select
199:               value={sortOrder}
200:               onChange={(e) => { setSortOrder(e.target.value); setPage(1); }}
201:               className="cursor-pointer bg-transparent text-xs font-bold text-slate-700 outline-none"
202:             >
203:               <option value="desc">Newest First</option>
204:               <option value="asc">Oldest First</option>
205:             </select>
206:           </div>
207:         </div>
208:       </div>
209: 
210:       {/* Main List Container */}
211:       <div className="bg-white border border-slate-200/80 rounded-[24px] shadow-sm p-6 sm:p-8 space-y-6">
212:         {isLoading ? (
213:           <div className="space-y-4 py-8">
214:             {[1, 2, 3].map((n) => (
215:               <div key={n} className="h-16 w-full bg-slate-100 animate-pulse rounded-xl" />
216:             ))}
217:           </div>
218:         ) : isError ? (
219:           <div className="py-12 text-center max-w-sm mx-auto space-y-4">
220:             <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
221:             <div>
222:               <h3 className="text-sm font-bold text-slate-900">Communication Failure</h3>
223:               <p className="text-xs text-slate-500 font-semibold mt-1">Failed to retrieve your calculation logs from the backend database server.</p>
224:             </div>
225:             <button
226:               onClick={fetchHistory}
227:               className="px-4 py-2 bg-[#14B8A6] hover:bg-tealHover text-white text-xs font-bold uppercase tracking-wider font-mono rounded-xl cursor-pointer duration-200"
228:             >
229:               Retry Connection
230:             </button>
231:           </div>
232:         ) : history.length === 0 ? (
233:           <div className="py-16 text-center max-w-sm mx-auto">
234:             <Calculator className="w-10 h-10 text-slate-200 mx-auto mb-3 animate-bounce" />
235:             <h3 className="text-sm font-bold text-slate-700">No Calculation Records Found</h3>
236:             <p className="text-xs text-slate-400 font-semibold mt-1">Launch an engine on the home screen to perform simulations and view history logs here.</p>
237:           </div>
238:         ) : (
239:           <div className="space-y-4">
240:             <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider font-mono px-2 flex justify-between">
241:               <span>Recorded Calculations Logs ({totalItems})</span>
242:               <span>Showing Page {page} of {totalPages}</span>
243:             </div>
244: 
245:             <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl overflow-hidden">
246:               {history.map((entry) => {
247:                 const type = entry.calculatorType || entry.toolName;
248:                 const date = new Date(entry.createdAt || entry.timestamp).toLocaleDateString(undefined, {
249:                   year: 'numeric',
250:                   month: 'short',
251:                   day: 'numeric',
252:                   hour: '2-digit',
253:                   minute: '2-digit'
254:                 });
255:                 const isExpanded = expandedId === entry._id;
256:                 const inputsObj = entry.inputData || entry.inputs || {};
257:                 const outputsObj = entry.result || entry.outputs || {};
258:                 
259:                 return (
260:                   <div key={entry._id} className="hover:bg-slate-50/35 transition-colors">
261:                     {/* Collapsed view header */}
262:                     <div 
263:                       onClick={() => setExpandedId(isExpanded ? null : entry._id)}
264:                       className="p-4 sm:p-5 flex items-center justify-between gap-4 cursor-pointer select-none"
265:                     >
266:                       <div className="space-y-1">
267:                         <div className="font-extrabold text-xs text-slate-800 flex items-center gap-2">
268:                           <span className="h-2 w-2 rounded-full bg-[#14B8A6]" />
269:                           <span>{getCalculatorTitle(type)}</span>
270:                         </div>
271:                         <div className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
272:                           <Calendar className="w-3.5 h-3.5 shrink-0" />
273:                           <span>{date}</span>
274:                         </div>
275:                       </div>
276: 
277:                       <div className="flex items-center gap-3">
278:                         <button
279:                           onClick={(e) => { e.stopPropagation(); onSelectCalculator(type); }}
280:                           className="px-3 py-1.5 text-[10px] font-extrabold bg-[#14B8A6]/10 text-[#14B8A6] hover:bg-[#14B8A6] hover:text-white rounded-lg transition duration-200 flex items-center gap-1 font-mono uppercase cursor-pointer"
281:                         >
282:                           <span>Launch</span>
283:                           <ChevronRight className="w-3 h-3" />
284:                         </button>
285:                         
286:                         <button
287:                           onClick={(e) => handleDelete(entry._id, e)}
288:                           className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition duration-200 cursor-pointer"
289:                           title="Purge calculation entry"
290:                         >
291:                           <Trash2 className="w-4.5 h-4.5" />
292:                         </button>
293: 
294:                         <div>
295:                           {isExpanded ? <ChevronUp className="w-4.5 h-4.5 text-slate-400" /> : <ChevronDown className="w-4.5 h-4.5 text-slate-400" />}
296:                         </div>
297:                       </div>
298:                     </div>
299: 
300:                     {/* Expanded details segment */}
301:                     <AnimatePresence>
302:                       {isExpanded && (
303:                         <motion.div
304:                           initial={{ opacity: 0, height: 0 }}
305:                           animate={{ opacity: 1, height: 'auto' }}
306:                           exit={{ opacity: 0, height: 0 }}
307:                           transition={{ duration: 0.25 }}
308:                           className="px-6 pb-6 pt-2 bg-slate-50/50 border-t border-slate-50 overflow-hidden"
309:                         >
310:                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
311:                             {/* Inputs side */}
312:                             <div className="space-y-3">
313:                               <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
314:                                 <Info className="w-4.5 h-4.5 text-[#14B8A6]" />
315:                                 <span>Input Parameters</span>
316:                               </h4>
317:                               <div className="bg-white border border-slate-100 rounded-xl p-4 divide-y divide-slate-50 shadow-xs">
318:                                 {Object.keys(inputsObj).map((key) => (
319:                                   <div key={key} className="py-2 flex justify-between text-xs font-semibold">
320:                                     <span className="text-slate-400">{formatKey(key)}</span>
321:                                     <span className="text-slate-700 font-mono">{formatValue(inputsObj[key])}</span>
322:                                   </div>
323:                                 ))}
324:                               </div>
325:                             </div>
326: 
327:                             {/* Outputs side */}
328:                             <div className="space-y-3">
329:                               <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
330:                                 <Calculator className="w-4.5 h-4.5 text-[#14B8A6]" />
331:                                 <span>Computed Projections</span>
332:                               </h4>
333:                               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
334:                                 {outputsObj?.cards?.map((card, i) => (
335:                                   <div 
336:                                     key={card.id || i}
337:                                     className={`p-4 rounded-xl border flex flex-col justify-center text-center ${
338:                                       card.type === 'primary' 
339:                                         ? 'bg-[#14B8A6]/5 border-[#14B8A6]/20 text-[#14B8A6]' 
340:                                         : 'bg-white border-slate-100 text-slate-800'
341:                                     }`}
342:                                   >
343:                                     <span className="text-[9px] font-bold uppercase tracking-wider opacity-85 block mb-1">
344:                                       {card.label}
345:                                     </span>
346:                                     <span className="text-base font-black tracking-tight font-mono truncate">
347:                                       {card.value}
348:                                     </span>
349:                                   </div>
350:                                 ))}
351:                               </div>
352:                             </div>
353:                           </div>
354:                         </motion.div>
355:                       )}
356:                     </AnimatePresence>
357:                   </div>
358:                 );
359:               })}
360:             </div>
361: 
362:             {/* Pagination Controls */}
363:             {totalPages > 1 && (
364:               <div className="flex items-center justify-between border-t border-slate-100 pt-6 font-mono">
365:                 <button
366:                   disabled={page === 1}
367:                   onClick={() => setPage(p => Math.max(1, p - 1))}
368:                   className="px-4 py-2 border border-slate-200 text-xs font-bold text-slate-600 rounded-xl disabled:opacity-45 hover:border-[#14B8A6] transition duration-200 cursor-pointer disabled:cursor-not-allowed select-none"
369:                 >
370:                   &larr; Previous Page
371:                 </button>
372:                 
373:                 <span className="text-xs font-bold text-slate-500">
374:                   Page {page} of {totalPages}
375:                 </span>
376: 
377:                 <button
378:                   disabled={page === totalPages}
379:                   onClick={() => setPage(p => Math.min(totalPages, p + 1))}
380:                   className="px-4 py-2 border border-slate-200 text-xs font-bold text-slate-600 rounded-xl disabled:opacity-45 hover:border-[#14B8A6] transition duration-200 cursor-pointer disabled:cursor-not-allowed select-none"
381:                 >
382:                   Next Page &rarr;
383:                 </button>
384:               </div>
385:             )}
386:           </div>
387:         )}
388:       </div>
389:     </div>
390:   );
391: }

(End of file - total 391 lines)
