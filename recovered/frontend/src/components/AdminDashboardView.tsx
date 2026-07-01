
1: import { useState, useEffect } from 'react';
2: import { 
3:   TrendingUp, 
4:   Eye, 
5:   Calculator, 
6:   Mail, 
7:   Award, 
8:   RefreshCw, 
9:   LogOut, 
10:   FileText, 
11:   Download, 
12:   CheckCircle2, 
13:   HelpCircle, 
14:   ArrowLeft, 
15:   Percent, 
16:   ShieldCheck, 
17:   AlertTriangle 
18: } from 'lucide-react';
19: 
20: interface AdminDashboardProps {
21:   token: string;
22:   onLogout: () => void;
23: }
24: 
25: interface SummaryStats {
26:   pageViews: number;
27:   calculations: number;
28:   leadsCount: number;
29:   activeTools: number;
30:   topPerforming: string;
31:   conversionRate: string;
32: }
33: 
34: interface Lead {
35:   email: string;
36:   sourceTool: string;
37:   date: string;
38: }
39: 
40: interface ContactMessage {
41:   id: string;
42:   name: string;
43:   email: string;
44:   subject: string;
45:   message: string;
46:   date: string;
47:   status: 'Unread' | 'Reviewed' | 'Closed';
48: }
49: 
50: interface ToolPerformance {
51:   id: string;
52:   name: string;
53:   views: number;
54:   calculations: number;
55:   conversionRate: string;
56: }
57: 
58: export default function AdminDashboardView({ token, onLogout }: AdminDashboardProps) {
59:   // States
60:   const [stats, setStats] = useState<SummaryStats | null>(null);
61:   const [leads, setLeads] = useState<Lead[]>([]);
62:   const [contacts, setContacts] = useState<ContactMessage[]>([]);
63:   const [tools, setTools] = useState<ToolPerformance[]>([]);
64:   
65:   const [loading, setLoading] = useState(true);
66:   const [errorMsg, setErrorMsg] = useState('');
67:   const [activeTab, setActiveTab] = useState<'overview' | 'tools' | 'leads' | 'contacts'>('overview');
68:   const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
69: 
70:   // Quick action success notifications
71:   const [actionSuccess, setActionSuccess] = useState('');
72: 
73:   const fetchDashboardData = async () => {
74:     setLoading(true);
75:     setErrorMsg('');
76:     try {
77:       // Parallel fetches for speed and efficiency
78:       const [statsRes, leadsRes, contactsRes, toolsRes] = await Promise.all([
79:         fetch('/api/analytics/summary'),
80:         fetch('/api/leads'),
81:         fetch('/api/contact'),
82:         fetch('/api/tools')
83:       ]);
84: 
85:       if (!statsRes.ok || !leadsRes.ok || !contactsRes.ok || !toolsRes.ok) {
86:         throw new Error('Failure response from server endpoints');
87:       }
88: 
89:       const [statsData, leadsData, contactsData, toolsData] = await Promise.all([
90:         statsRes.json(),
91:         leadsRes.json(),
92:         contactsRes.json(),
93:         toolsRes.json()
94:       ]);
95: 
96:       setStats(statsData);
97:       setLeads(leadsData);
98:       setContacts(contactsData);
99:       setTools(toolsData);
100:     } catch (err) {
101:       console.error(err);
102:       setErrorMsg('Failed to load real-time analytics stream. Verify server connection.');
103:     } finally {
104:       setLoading(false);
105:     }
106:   };
107: 
108:   useEffect(() => {
109:     fetchDashboardData();
110:   }, [token]);
111: 
112:   // Handle Quick Actions
113:   const handleGenerateSitemap = async () => {
114:     setActionSuccess('');
115:     try {
116:       const res = await fetch('/api/admin/sitemap', { method: 'POST' });
117:       const data = await res.json();
118:       if (res.ok && data.success) {
119:         setActionSuccess(data.message || 'Sitemap XML built successfully!');
120:         setTimeout(() => setActionSuccess(''), 4000);
121:       }
122:     } catch {
123:       alert('Sitemap generation failed.');
124:     }
125:   };
126: 
127:   const handleExportAnalytics = () => {
128:     setActionSuccess('');
129:     // Mock CSV Downloader
130:     const csvContent = "data:text/csv;charset=utf-8," 
131:       + ["Report ID,Metric Name,Value", "1,Total Page Views," + (stats?.pageViews || 0), "2,Total Calculations," + (stats?.calculations || 0), "3,Leads Captured," + (stats?.leadsCount || 0), "4,Conversion Rate," + (stats?.conversionRate || '0%')].join("\n");
132:     const encodedUri = encodeURI(csvContent);
133:     const link = document.createElement("a");
134:     link.setAttribute("href", encodedUri);
135:     link.setAttribute("download", "fincalc_analytics_export.csv");
136:     document.body.appendChild(link);
137:     link.click();
138:     document.body.removeChild(link);
139:     
140:     setActionSuccess('Analytics report exported as CSV spreadsheet!');
141:     setTimeout(() => setActionSuccess(''), 4000);
142:   };
143: 
144:   if (loading) {
145:     return (
146:       <div className="max-w-6xl mx-auto bg-white rounded-3xl border border-slate-100 p-8 sm:p-12 shadow-sm space-y-8 font-sans" id="dashboard-loading-skeleton">
147:         {/* Skeleton Header */}
148:         <div className="flex justify-between items-center animate-pulse">
149:           <div className="space-y-2">
150:             <div className="h-4 w-28 bg-slate-100 rounded-md" />
151:             <div className="h-7 w-64 bg-slate-100 rounded-md" />
152:           </div>
153:           <div className="h-10 w-24 bg-slate-100 rounded-full" />
154:         </div>
155: 
156:         {/* Skeleton Grid Cards */}
157:         <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
158:           {[1, 2, 3, 4].map((i) => (
159:             <div key={i} className="h-28 bg-slate-50/50 rounded-2xl border border-slate-100 p-5 space-y-4">
160:               <div className="h-5 w-5 bg-slate-100 rounded-md" />
161:               <div className="space-y-2">
162:                 <div className="h-4 w-12 bg-slate-100 rounded-md" />
163:                 <div className="h-3 w-16 bg-slate-100 rounded-md" />
164:               </div>
165:             </div>
166:           ))}
167:         </div>
168: 
169:         {/* Skeleton Body Graph block */}
170:         <div className="h-64 bg-slate-50 rounded-3xl animate-pulse" />
171:       </div>
172:     );
173:   }
174: 
175:   return (
176:     <div className="max-w-6xl mx-auto space-y-8 font-sans" id="admin-dashboard-container">
177:       
178:       {/* HEADER BAR */}
179:       <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white border border-slate-100 rounded-2xl p-6 shadow-xs relative shrink-0">
180:         <div>
181:           <span className="text-[10px] font-black tracking-widest text-[#0D9488] bg-[#0D9488]/5 py-1 px-2.5 rounded-md uppercase">
182:             ADMIN PANEL Active
183:           </span>
184:           <h1 className="mt-1.5 text-2xl font-extrabold text-slate-900 tracking-tight leading-none">
185:             CalcCommand Admin Workspace
186:           </h1>
187:           <p className="mt-2 text-xs text-slate-500 font-semibold uppercase">
188:             Realtime Operational Stream Analytics
189:           </p>
190:         </div>
191:         
192:         {/* Navigation Tab controls + Logout */}
193:         <div className="flex items-center gap-2 w-full sm:w-auto">
194:           <button
195:             onClick={fetchDashboardData}
196:             title="Refresh real-time streams"
197:             className="p-2 border border-slate-200 hover:border-[#0D9488] text-slate-500 hover:text-[#0D9488] transition rounded-xl cursor-pointer"
198:           >
199:             <RefreshCw className="h-4 w-4" />
200:           </button>
201:           <button
202:             onClick={onLogout}
203:             className="px-4 py-2.5 bg-red-50 hover:bg-red-100/80 text-red-700 font-bold text-xs uppercase tracking-wider rounded-xl transition flex items-center gap-1.5 cursor-pointer ml-auto sm:ml-0"
204:           >
205:             <LogOut className="h-3.5 w-3.5" />
206:             Sign Out
207:           </button>
208:         </div>
209:       </header>
210: 
211:       {/* QUICK STATUS NOTIFICATIONS */}
212:       {actionSuccess && (
213:         <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs sm:text-sm font-semibold rounded-2xl flex items-center gap-2 animate-fadeIn">
214:           <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
215:           <span>{actionSuccess}</span>
216:         </div>
217:       )}
218: 
219:       {/* ERROR STREAM ALERT */}
220:       {errorMsg && (
221:         <div className="p-4 bg-red-50 border border-red-100 text-red-805 text-xs font-semibold rounded-2xl flex items-center gap-2">
222:           <AlertTriangle className="h-5 w-5 text-red-650 shrink-0" />
223:           <span>{errorMsg}</span>
224:         </div>
225:       )}
226: 
227:       {/* METRIC ROW BANNER CARDS */}
228:       <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
229:         {/* CARD 1: Views */}
230:         <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs hover:shadow-sm transition flex flex-col justify-between">
231:           <div className="flex justify-between items-center mb-3">
232:             <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Total Traffic Views</span>
233:             <div className="h-7 w-7 rounded-lg bg-teal-50 text-[#0D9488] flex items-center justify-center">
234:               <Eye className="h-4 w-4" />
235:             </div>
236:           </div>
237:           <div>
238:             <span className="text-xl sm:text-2xl font-black text-slate-800 font-sans tracking-tight">
239:               {(stats?.pageViews || 0).toLocaleString()}
240:             </span>
241:             <span className="block text-[10px] text-slate-403 text-slate-400 font-semibold uppercase mt-1">
242:               Platform aggregates
243:             </span>
244:           </div>
245:         </div>
246: 
247:         {/* CARD 2: Calculations */}
248:         <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs hover:shadow-sm transition flex flex-col justify-between">
249:           <div className="flex justify-between items-center mb-3">
250:             <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Calculations Solves</span>
251:             <div className="h-7 w-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
252:               <Calculator className="h-4 w-4" />
253:             </div>
254:           </div>
255:           <div>
256:             <span className="text-xl sm:text-2xl font-black text-slate-800 font-sans tracking-tight">
257:               {(stats?.calculations || 0).toLocaleString()}
258:             </span>
259:             <span className="block text-[10px] text-slate-403 text-slate-400 font-semibold uppercase mt-1">
260:               Active computations
261:             </span>
262:           </div>
263:         </div>
264: 
265:         {/* CARD 3: Leads count */}
266:         <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs hover:shadow-sm transition flex flex-col justify-between">
267:           <div className="flex justify-between items-center mb-3">
268:             <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Leads Newsletter</span>
269:             <div className="h-7 w-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
270:               <Mail className="h-4 w-4" />
271:             </div>
272:           </div>
273:           <div>
274:             <span className="text-xl sm:text-2xl font-black text-slate-800 font-sans tracking-tight">
275:               {(stats?.leadsCount || 0).toLocaleString()}
276:             </span>
277:             <span className="block text-[10px] text-slate-403 text-slate-400 font-semibold uppercase mt-1">
278:               Active CRM Profiles
279:             </span>
280:           </div>
281:         </div>
282: 
283:         {/* CARD 4: Conv Rate & Top performing */}
284:         <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs hover:shadow-sm transition flex flex-col justify-between">
285:           <div className="flex justify-between items-center mb-3">
286:             <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Solving Conversion</span>
287:             <div className="h-7 w-7 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
288:               <Percent className="h-4 w-4" />
289:             </div>
290:           </div>
291:           <div>
292:             <span className="text-xl sm:text-2xl font-black text-slate-805 font-sans tracking-tight text-[#0D9488]">
293:               {stats?.conversionRate || '0%'}
294:             </span>
295:             <span className="block text-[10px] text-slate-403 text-slate-400 font-semibold uppercase mt-1 truncate">
296:               Top: {stats?.topPerforming || 'Mortgage'}
297:             </span>
298:           </div>
299:         </div>
300:       </section>
301: 
302:       {/* DASHBOARD TAB NAV */}
303:       <nav className="flex border-b border-slate-150 text-xs font-bold font-sans">
304:         {(['overview', 'tools', 'leads', 'contacts'] as const).map((tab) => (
305:           <button
306:             key={tab}
307:             onClick={() => setActiveTab(tab)}
308:             className={`px-4 sm:px-6 py-3.5 border-b-2 uppercase tracking-wider cursor-pointer font-extrabold ${
309:               activeTab === tab 
310:                 ? 'border-[#0D9488] text-[#0D9488]' 
311:                 : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-200'
312:             }`}
313:           >
314:             {tab}
315:           </button>
316:         ))}
317:       </nav>
318: 
319:       {/* TAB CONTENTS - ROUTING */}
320:       {activeTab === 'overview' && (
321:         <div className="space-y-8 animate-fadeIn">
322:           
323:           {/* ANALYTICS CHARTS SECTION (Interactive premium SVG Line curves) */}
324:           <section className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs">
325:             <header className="flex justify-between items-center mb-6">
326:               <div>
327:                 <h3 className="text-sm font-extrabold text-slate-900 uppercase">
328:                   Website Traffic &amp; Calculations Monthly Trends
329:                 </h3>
330:                 <p className="text-[11px] text-slate-400 font-semibold uppercase">
331:                   Aggregate monthly views compared with mathematical session payouts
332:                 </p>
333:               </div>
334:               
335:               <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-wider">
336:                 <div className="flex items-center gap-1.5">
337:                   <span className="h-2 w-2 rounded-full bg-[#0D9488]" />
338:                   <span className="text-slate-600">Page Views</span>
339:                 </div>
340:                 <div className="flex items-center gap-1.5">
341:                   <span className="h-2 w-2 rounded-full bg-emerald-400" />
342:                   <span className="text-slate-600">Calculations</span>
343:                 </div>
344:               </div>
345:             </header>
346: 
347:             {/* Custom interactive responsive Area SVG graph */}
348:             <div className="w-full h-64 bg-[#FCFDFD] border border-slate-100 rounded-2xl p-4 flex items-center justify-center relative">
349:               <svg 
350:                 viewBox="0 0 600 200" 
351:                 className="w-full h-full text-slate-400 select-none"
352:                 preserveAspectRatio="none"
353:               >
354:                 {/* Horizontal Guide Lines */}
355:                 <line x1="0" y1="40" x2="600" y2="40" stroke="#f1f3f3" strokeWidth="1" strokeDasharray="3,3" />
356:                 <line x1="0" y1="80" x2="600" y2="80" stroke="#f1f3f3" strokeWidth="1" strokeDasharray="3,3" />
357:                 <line x1="0" y1="120" x2="600" y2="120" stroke="#f1f3f3" strokeWidth="1" strokeDasharray="3,3" />
358:                 <line x1="0" y1="160" x2="600" y2="160" stroke="#f1f3f3" strokeWidth="1" strokeDasharray="3,3" />
359: 
360:                 {/* AREA CHART PATHS */}
361:                 {/* Views curve (Primary #0D9488 teal) info: Jan, Feb, Mar, Apr, May, June */}
362:                 {/* points: (20,170) -> (120,120) -> (220,140) -> (320,80) -> (420,50) -> (580,30) */}
363:                 <defs>
364:                   <linearGradient id="gradientViews" x1="0" y1="0" x2="0" y2="1">
365:                     <stop offset="0%" stopColor="#0D9488" stopOpacity="0.15" />
366:                     <stop offset="100%" stopColor="#0D9488" stopOpacity="0.0" />
367:                   </linearGradient>
368:                   <linearGradient id="gradientCalculations" x1="0" y1="0" x2="0" y2="1">
369:                     <stop offset="0%" stopColor="#34D399" stopOpacity="0.15" />
370:                     <stop offset="100%" stopColor="#34D399" stopOpacity="0.0" />
371:                   </linearGradient>
372:                 </defs>
373:                 
374:                 {/* Fill Area */}
375:                 <path 
376:                   d="M 20 170 Q 120 120 220 140 T 320 80 T 420 50 T 580 30 L 580 180 L 20 180 Z" 
377:                   fill="url(#gradientViews)" 
378:                 />
379:                 <path 
380:                   d="M 20 180 Q 120 150 220 160 T 320 110 T 420 80 T 580 70 L 580 180 L 20 180 Z" 
381:                   fill="url(#gradientCalculations)" 
382:                 />
383: 
384:                 {/* Line Curves */}
385:                 <path 
386:                   d="M 20 170 Q 120 120 220 140 T 320 80 T 420 50 T 580 30" 
387:                   fill="none" 
388:                   stroke="#0D9488" 
389:                   strokeWidth="3.5" 
390:                   strokeLinecap="round" 
391:                 />
392:                 <path 
393:                   d="M 20 180 Q 120 150 220 160 T 320 110 T 420 80 T 580 70" 
394:                   fill="none" 
395:                   stroke="#34D399" 
396:                   strokeWidth="3" 
397:                   strokeLinecap="round" 
398:                 />
399: 
400:                 {/* Interactive Dot points */}
401:                 <circle cx="20" cy="170" r="4.5" fill="#0D9488" stroke="#ffffff" strokeWidth="1.5" />
402:                 <circle cx="120" cy="120" r="4.5" fill="#0D9488" stroke="#ffffff" strokeWidth="1.5" />
403:                 <circle cx="220" cy="140" r="4.5" fill="#0D9488" stroke="#ffffff" strokeWidth="1.5" />
404:                 <circle cx="320" cy="80" r="4.5" fill="#0D9488" stroke="#ffffff" strokeWidth="1.5" />
405:                 <circle cx="420" cy="50" r="4.5" fill="#0D9488" stroke="#ffffff" strokeWidth="1.5" />
406:                 <circle cx="580" cy="30" r="4.5" fill="#0D9488" stroke="#ffffff" strokeWidth="1.5" />
407: 
408:                 {/* Month Indicators */}
409:                 <text x="20" y="195" fill="#94a3b8" fontSize="9" fontWeight="bold" textAnchor="middle">JAN</text>
410:                 <text x="120" y="195" fill="#94a3b8" fontSize="9" fontWeight="bold" textAnchor="middle">FEB</text>
411:                 <text x="220" y="195" fill="#94a3b8" fontSize="9" fontWeight="bold" textAnchor="middle">MAR</text>
412:                 <text x="320" y="195" fill="#94a3b8" fontSize="9" fontWeight="bold" textAnchor="middle">APR</text>
413:                 <text x="420" y="195" fill="#94a3b8" fontSize="9" fontWeight="bold" textAnchor="middle">MAY</text>
414:                 <text x="580" y="195" fill="#94a3b8" fontSize="9" fontWeight="bold" textAnchor="end">JUN (CURRENT)</text>
415:               </svg>
416:             </div>
417:           </section>
418: 
419:           {/* TWO COLUMN GRID BELOW GRAPH */}
420:           <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
421:             
422:             {/* 1. COLUMN: QUICK OPERATIONS CONTROLS */}
423:             <section className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs flex flex-col justify-between">
424:               <div>
425:                 <h3 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-3 mb-4 uppercase">
426:                   Quick Controls
427:                 </h3>
428:                 <p className="text-xs text-slate-500 font-medium leading-relaxed mb-6">
429:                   Manage static parameters, export raw logs, and control XML discoverability.
430:                 </p>
431:                 
432:                 <div className="space-y-3">
433:                   <button
434:                     onClick={handleGenerateSitemap}
435:                     className="w-full py-3.5 bg-slate-50 hover:bg-[#0D9488]/5 border border-slate-200 hover:border-[#0D9488] text-slate-700 hover:text-[#0D9488] font-bold text-xs uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
436:                   >
437:                     <FileText className="h-4 w-4" />
438:                     Rebuild XML Sitemap
439:                   </button>
440: 
441:                   <button
442:                     onClick={handleExportAnalytics}
443:                     className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
444:                   >
445:                     <Download className="h-4 w-4" />
446:                     Export Analytics CSV
447:                   </button>
448:                 </div>
449:               </div>
450: 
451:               <div className="mt-8 pt-4 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-400 font-bold uppercase">
452:                 <ShieldCheck className="h-4 w-4 text-[#0D9488]" />
453:                 Authorized Admin Session Only
454:               </div>
455:             </section>
456: 
457:             {/* 2. COLUMN: RECENT LEADS (SUMMARY SNEAK PEEK) */}
458:             <section className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs lg:col-span-2">
459:               <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
460:                 <h3 className="text-sm font-extrabold text-slate-900 uppercase">
461:                   Recent Leads Capture
462:                 </h3>
463:                 <button 
464:                   onClick={() => setActiveTab('leads')}
465:                   className="text-xs font-bold text-[#0D9488] hover:underline cursor-pointer"
466:                 >
467:                   Manage All Leads &rarr;
468:                 </button>
469:               </div>
470: 
471:               <div className="overflow-x-auto">
472:                 <table className="w-full text-xs font-sans text-left border-collapse">
473:                   <thead>
474:                     <tr className="border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-wider">
475:                       <th className="pb-2.5">Email</th>
476:                       <th className="pb-2.5">Source Calculator</th>
477:                       <th className="pb-2.5 text-right">Registered</th>
478:                     </tr>
479:                   </thead>
480:                   <tbody className="font-semibold text-slate-600 divide-y divide-slate-50">
481:                     {leads.slice(0, 4).map((lead, idx) => (
482:                       <tr key={idx} className="hover:bg-slate-50/50">
483:                         <td className="py-2.5 font-bold text-slate-800">{lead.email}</td>
484:                         <td className="py-2.5 text-slate-500 font-sans">{lead.sourceTool}</td>
485:                         <td className="py-2.5 text-right text-slate-400">
486:                           {new Date(lead.date).toLocaleDateString()}
487:                         </td>
488:                       </tr>
489:                     ))}
490:                     {leads.length === 0 && (
491:                       <tr>
492:                         <td colSpan={3} className="py-6 text-center text-slate-450 italic">
493:                           No leads captured yet.
494:                         </td>
495:                       </tr>
496:                     )}
497:                   </tbody>
498:                 </table>
499:               </div>
500:             </section>
501:           </div>
502:         </div>
503:       )}
504: 
505:       {/* DETAILED TOOLS TABLE TAB */}
506:       {activeTab === 'tools' && (
507:         <section className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs animate-fadeIn">
508:           <header className="mb-4">
509:             <h3 className="text-sm font-extrabold text-slate-900 uppercase">
510:               Calculators Performance Matrix
511:             </h3>
512:             <p className="text-[11px] text-slate-400 font-bold uppercase mt-1">
513:               Tracks views, session computations, and individual conversion percentage scores
514:             </p>
515:           </header>
516: 
517:           <div className="overflow-x-auto">
518:             <table className="w-full text-xs font-sans text-left border-collapse">
519:               <thead>
520:                 <tr className="border-b border-slate-150 text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50/50">
521:                   <th className="p-3">Calculator Tool</th>
522:                   <th className="p-3 text-center">Page Views</th>
523:                   <th className="p-3 text-center">Computations</th>
524:                   <th className="p-3 text-right">Conversion Ratio</th>
525:                 </tr>
526:               </thead>
527:               <tbody className="font-bold text-slate-600 divide-y divide-slate-100">
528:                 {tools.map((item) => (
529:                   <tr key={item.id} className="hover:bg-slate-50/50">
530:                     <td className="p-3 font-extrabold text-slate-800 font-sans">{item.name}</td>
531:                     <td className="p-3 text-center font-mono text-slate-700">{item.views.toLocaleString()}</td>
532:                     <td className="p-3 text-center font-mono text-slate-700">{item.calculations.toLocaleString()}</td>
533:                     <td className="p-3 text-right font-mono text-[#0D9488]">{item.conversionRate}</td>
534:                   </tr>
535:                 ))}
536:               </tbody>
537:             </table>
538:           </div>
539:         </section>
540:       )}
541: 
542:       {/* CRM NEWSLETTER LEADS TAB */}
543:       {activeTab === 'leads' && (
544:         <section className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs animate-fadeIn">
545:           <header className="flex justify-between items-center mb-4">
546:             <div>
547:               <h3 className="text-sm font-extrabold text-slate-900 uppercase">
548:                 Marketing CRM Hub &amp; Leads Directory
549:               </h3>
550:               <p className="text-[11px] text-slate-400 font-bold uppercase mt-1">
551:                 Authorized user email databases collected for promotional marketing channels
552:               </p>
553:             </div>
554:             
555:             <span className="text-[10px] font-black text-[#0D9488] bg-[#0D9488]/10 py-1.5 px-3 rounded-full">
556:               {leads.length} LEADS REGISTERED
557:             </span>
558:           </header>
559: 
560:           <div className="overflow-x-auto">
561:             <table className="w-full text-xs font-sans text-left border-collapse">
562:               <thead>
563:                 <tr className="border-b border-slate-150 text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50/50">
564:                   <th className="p-3">Lead Email Coordinates</th>
565:                   <th className="p-3 font-sans">Acquisition Anchor</th>
566:                   <th className="p-3 text-right">Registration Date</th>
567:                 </tr>
568:               </thead>
569:               <tbody className="font-bold text-slate-600 divide-y divide-slate-100">
570:                 {leads.map((lead, idx) => (
571:                   <tr key={idx} className="hover:bg-slate-50/70">
572:                     <td className="p-3 text-slate-900 font-extrabold">{lead.email}</td>
573:                     <td className="p-3 text-slate-450 font-medium font-sans text-slate-500">{lead.sourceTool}</td>
574:                     <td className="p-3 text-right text-slate-400 font-mono">
575:                       {new Date(lead.date).toLocaleString()}
576:                     </td>
577:                   </tr>
578:                 ))}
579:                 {leads.length === 0 && (
580:                   <tr>
581:                     <td colSpan={3} className="p-10 text-center text-slate-450 italic">
582:                       Zero leads have opted in. Check newsletter integration.
583:                     </td>
584:                   </tr>
585:                 )}
586:               </tbody>
587:             </table>
588:           </div>
589:         </section>
590:       )}
591: 
592:       {/* CRM CONTACT CLIENTS INBOX TAB */}
593:       {activeTab === 'contacts' && (
594:         <section className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs animate-fadeIn">
595:           <header className="mb-4">
596:             <h3 className="text-sm font-extrabold text-slate-900 uppercase">
597:               Inbox Contact Form Enquiries ({contacts.length})
598:             </h3>
599:             <p className="text-[11px] text-slate-400 font-bold uppercase mt-1">
600:               Read and review general questions, bug reports and promotional partnerships proposals
601:             </p>
602:           </header>
603: 
604:           <div className="overflow-x-auto">
605:             <table className="w-full text-xs font-sans text-left border-collapse">
606:               <thead>
607:                 <tr className="border-b border-slate-150 text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50/50">
608:                   <th className="p-3">Sender</th>
609:                   <th className="p-3">Email Address</th>
610:                   <th className="p-3">Subject Type</th>
611:                   <th className="p-3">Status</th>
612:                   <th className="p-3 text-right">Action</th>
613:                 </tr>
614:               </thead>
615:               <tbody className="font-bold text-slate-600 divide-y divide-slate-100">
616:                 {contacts.map((message) => (
617:                   <tr key={message.id} className="hover:bg-slate-50/50">
618:                     <td className="p-3 font-extrabold text-slate-800">{message.name}</td>
619:                     <td className="p-3 text-slate-500 font-medium">{message.email}</td>
620:                     <td className="p-3">
621:                       <span className="bg-slate-100 px-2.5 py-1 rounded-md text-[10px] font-extrabold text-slate-600">
622:                         {message.subject}
623:                       </span>
624:                     </td>
625:                     <td className="p-3">
626:                       <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
627:                         message.status === 'Unread' 
628:                           ? 'bg-red-50 text-red-700' 
629:                           : message.status === 'Reviewed'
630:                           ? 'bg-amber-50 text-amber-700'
631:                           : 'bg-emerald-50 text-emerald-700'
632:                       }`}>
633:                         {message.status}
634:                       </span>
635:                     </td>
636:                     <td className="p-3 text-right">
637:                       <button
638:                         onClick={() => setSelectedMessage(message)}
639:                         className="px-3 py-1 bg-slate-100 hover:bg-[#0D9488]/10 hover:text-[#0D9488] rounded-lg transition font-bold"
640:                       >
641:                         Read Post &rarr;
642:                       </button>
643:                     </td>
644:                   </tr>
645:                 ))}
646:                 {contacts.length === 0 && (
647:                   <tr>
648:                     <td colSpan={5} className="p-10 text-center text-slate-450 italic">
649:                       No customer contact mails submitted yet.
650:                     </td>
651:                   </tr>
652:                 )}
653:               </tbody>
654:             </table>
655:           </div>
656:         </section>
657:       )}
658: 
659:       {/* OVERLAY POPUP READER MODAL - SPECIFIC CLIENT MESSAGE READING */}
660:       {selectedMessage && (
661:         <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" id="message-reader-modal">
662:           <div className="bg-white rounded-3xl border border-slate-100 max-w-lg w-full p-6 sm:p-8 space-y-4 shadow-xl">
663:             <header className="flex justify-between items-start border-b border-slate-100 pb-3">
664:               <div>
665:                 <span className="bg-[#0D9488]/10 text-[#0D9488] px-2.5 py-0.5 rounded-md text-[10px] font-bold">
666:                   {selectedMessage.subject}
667:                 </span>
668:                 <h3 className="text-sm font-extrabold text-slate-805 mt-1">
669:                   Message Details
670:                 </h3>
671:               </div>
672:               <button
673:                 onClick={() => setSelectedMessage(null)}
674:                 className="text-slate-400 hover:text-slate-700 font-sans font-bold text-sm bg-slate-50 p-1.5 h-7 w-7 flex items-center justify-center rounded-full border border-slate-200 cursor-pointer"
675:               >
676:                 ✕
677:               </button>
678:             </header>
679: 
680:             <div className="space-y-3.5 text-xs text-slate-600 font-semibold leading-relaxed">
681:               <div className="grid grid-cols-2 gap-2">
682:                 <div>
683:                   <span className="block text-[10px] text-slate-400 uppercase font-black">Client Name</span>
684:                   <span className="font-extrabold text-slate-900">{selectedMessage.name}</span>
685:                 </div>
686:                 <div>
687:                   <span className="block text-[10px] text-slate-400 uppercase font-black">Mailbox Coordinate</span>
688:                   <span className="font-extrabold text-slate-900 underline">{selectedMessage.email}</span>
689:                 </div>
690:               </div>
691: 
692:               <div>
693:                 <span className="block text-[10px] text-slate-400 uppercase font-black">Message Content</span>
694:                 <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-slate-700 whitespace-pre-line text-xs font-medium max-h-48 overflow-y-auto leading-relaxed">
695:                   &quot;{selectedMessage.message}&quot;
696:                 </div>
697:               </div>
698: 
699:               <div className="flex gap-2">
700:                 <button
701:                   onClick={() => {
702:                     // Update matching locally in state as shortcut
703:                     setContacts(prev => prev.map(c => c.id === selectedMessage.id ? { ...c, status: 'Closed' } : c));
704:                     setSelectedMessage(null);
705:                   }}
706:                   className="flex-1 py-2.5 bg-[#0D9488] hover:bg-[#0b7c72] text-white text-xs font-bold uppercase rounded-xl transition cursor-pointer text-center"
707:                 >
708:                   Mark as Reviewed / Close
709:                 </button>
710:                 <button
711:                   onClick={() => setSelectedMessage(null)}
712:                   className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold uppercase rounded-xl transition cursor-pointer text-center"
713:                 >
714:                   Back
715:                 </button>
716:               </div>
717:             </div>
718:           </div>
719:         </div>
720:       )}
721:     </div>
722:   );
723: }

(End of file - total 723 lines)
