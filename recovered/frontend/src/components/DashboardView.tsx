
1: import { useState, useEffect } from 'react';
2: import {
3:   LayoutDashboard,
4:   Calculator,
5:   History,
6:   Save,
7:   Heart,
8:   User,
9:   Settings,
10:   HelpCircle,
11:   LogOut,
12:   Search,
13:   Bell,
14:   PlusCircle,
15:   TrendingUp,
16:   Bookmark,
17:   Star,
18:   Clock,
19:   Eye,
20:   Filter,
21:   Download,
22:   Edit,
23:   Sparkles,
24:   Home,
25:   CreditCard,
26:   PiggyBank,
27:   Receipt,
28:   Wallet,
29:   Zap,
30:   Crosshair,
31:   BarChart3,
32:   Share2,
33: } from 'lucide-react';
34: 
35: interface DashboardViewProps {
36:   onLogout: () => void;
37:   onSelectCalculator: (id: string) => void;
38:   onNavigate: (page: string, state?: string | null) => void;
39: }
40: 
41: interface RecentCalc {
42:   _id: string;
43:   calculatorType: string;
44:   toolName: string;
45:   createdAt: string;
46:   timestamp: string;
47:   result?: { cards: Array<{ label: string; value: string; type?: string }> };
48:   outputs?: { cards: Array<{ label: string; value: string; type?: string }> };
49: }
50: 
51: interface OverviewData {
52:   totalCalculations: number;
53:   recentCalculations: RecentCalc[];
54:   accountAge: number;
55:   lastActivity: string;
56:   profileInfo: {
57:     name: string;
58:     email: string;
59:     memberSince: string;
60:     lastLogin: string;
61:   };
62: }
63: 
64: const CALCULATOR_TITLES: Record<string, string> = {
65:   'mortgage-calculator': 'Mortgage Pro',
66:   'investment-calculator': 'Portfolio Compounder',
67:   'loan-emi-calculator': 'Loan EMI',
68:   'retirement-calculator': 'Retirement Planner',
69:   'income-tax-calculator': 'Income Tax',
70:   'compound-interest-calculator': 'Compound Interest',
71: };
72: 
73: const QUICK_LAUNCH = [
74:   { id: 'compound-interest-calculator', label: 'Compound Interest', icon: TrendingUp },
75:   { id: 'mortgage-calculator', label: 'Mortgage', icon: Home },
76:   { id: 'loan-emi-calculator', label: 'EMI', icon: CreditCard },
77:   { id: 'investment-calculator', label: 'SIP', icon: PiggyBank },
78:   { id: 'retirement-calculator', label: 'Retirement', icon: Heart },
79:   { id: 'income-tax-calculator', label: 'Tax', icon: Receipt },
80:   { id: 'investment-calculator', label: 'Investment', icon: Wallet },
81:   { id: 'savings-calculator', label: 'Savings', icon: Wallet },
82: ];
83: 
84: const NAV_MAIN = [
85:   { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
86:   { id: 'calculators', label: 'Calculators', icon: Calculator },
87:   { id: 'history', label: 'History', icon: History },
88:   { id: 'saved', label: 'Saved Calculations', icon: Save },
89:   { id: 'favorites', label: 'Favorites', icon: Heart },
90:   { id: 'profile', label: 'Profile', icon: User },
91: ];
92: 
93: const NAV_BOTTOM = [
94:   { id: 'settings', label: 'Settings', icon: Settings },
95:   { id: 'help', label: 'Help Center', icon: HelpCircle },
96: ];
97: 
98: const CHART_BARS = [
99:   { label: 'Jan', height: '40%' },
100:   { label: 'Feb', height: '65%' },
101:   { label: 'Mar', height: '45%' },
102:   { label: 'Apr', height: '80%' },
103:   { label: 'May', height: '95%', active: true },
104:   { label: 'Jun', height: '70%' },
105: ];
106: 
107: const ACTIVITIES = [
108:   { icon: Save, bg: 'bg-[#14b8a6]/20', text: 'Saved "Mortgage Pro"', time: 'Today, 9:42 AM' },
109:   { icon: Share2, bg: 'bg-[#14b8a6]/20 text-[#14b8a6]', text: 'Shared SIP Report', time: 'Yesterday, 4:15 PM' },
110:   { icon: Edit, bg: 'bg-[#14b8a6]/20 text-[#14b8a6]', text: 'Updated Profile', time: 'May 11, 2:30 PM' },
111: ];
112: 
113: export default function DashboardView({ onLogout, onSelectCalculator, onNavigate }: DashboardViewProps) {
114:   const [user, setUser] = useState<{ fullName: string; email: string }>({ fullName: 'User', email: '' });
115:   const [overview, setOverview] = useState<OverviewData | null>(null);
116:   const [isLoading, setIsLoading] = useState(true);
117:   const [isError, setIsError] = useState(false);
118: 
119:   const fetchOverview = async () => {
120:     setIsLoading(true);
121:     setIsError(false);
122:     try {
123:       const res = await fetch('/api/user/dashboard-overview');
124:       if (!res.ok) throw new Error('Failed to fetch dashboard overview');
125:       const data = await res.json();
126:       if (data.success && data.data) {
127:         setOverview(data.data);
128:       }
129:     } catch (err) {
130:       console.error(err);
131:       setIsError(true);
132:     } finally {
133:       setIsLoading(false);
134:     }
135:   };
136: 
137:   useEffect(() => {
138:     const loggedUserStr = sessionStorage.getItem('authorizedUser');
139:     if (loggedUserStr) {
140:       try {
141:         const u = JSON.parse(loggedUserStr);
142:         const name = u.fullName || `${u.firstName || ''} ${u.lastName || ''}`.trim() || 'User';
143:         setUser({ fullName: name, email: u.email || '' });
144:       } catch (e) {
145:         console.error('Session parsing error:', e);
146:       }
147:     }
148:     fetchOverview();
149:   }, []);
150: 
151:   const getGreeting = () => {
152:     const hrs = new Date().getHours();
153:     if (hrs < 12) return 'Good Morning';
154:     if (hrs < 17) return 'Good Afternoon';
155:     return 'Good Evening';
156:   };
157: 
158:   const formatDate = (dateStr: string) => {
159:     if (!dateStr) return 'N/A';
160:     return new Date(dateStr).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
161:   };
162: 
163:   const formatRelativeTime = (dateStr: string) => {
164:     if (!dateStr) return '';
165:     const date = new Date(dateStr);
166:     const now = new Date();
167:     const diffMs = now.getTime() - date.getTime();
168:     const diffMins = Math.floor(diffMs / 60000);
169:     const diffHours = Math.floor(diffMs / 3600000);
170:     const diffDays = Math.floor(diffMs / 86400000);
171:     if (diffMins < 1) return 'Just now';
172:     if (diffMins < 60) return `${diffMins}m ago`;
173:     if (diffHours < 24) return `${diffHours}h ago`;
174:     if (diffDays === 1) return 'Yesterday';
175:     return `${diffDays} days ago`;
176:   };
177: 
178:   const getCalculatorTitle = (type: string) =>
179:     CALCULATOR_TITLES[type] || type.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
180: 
181:   const getPrimaryValue = (calc: RecentCalc) => {
182:     const outputs = calc.result || calc.outputs;
183:     if (outputs?.cards?.length) {
184:       const primary = outputs.cards.find(c => c.type === 'primary') || outputs.cards[0];
185:       return primary.value;
186:     }
187:     return '-';
188:   };
189: 
190:   const handleNav = (id: string) => {
191:     switch (id) {
192:       case 'dashboard': onNavigate('dashboard'); break;
193:       case 'calculators': onNavigate('dashboard-calculators'); break;
194:       case 'history': onNavigate('dashboard-history'); break;
195:       case 'profile': onNavigate('dashboard-profile'); break;
196:       case 'logout': onLogout(); break;
197:     }
198:   };
199: 
200:   const memberSinceStr = overview?.profileInfo?.memberSince || '';
201:   const memberDate = memberSinceStr ? new Date(memberSinceStr) : null;
202:   const memberMonth = memberDate?.toLocaleString('default', { month: 'short' }) || '';
203:   const memberYear = memberDate?.getFullYear() || '';
204:   const calcCount = overview?.totalCalculations || 0;
205: 
206:   return (
207:     <div className="min-h-screen bg-[#ffffff] text-[#0f172a] font-sans overflow-hidden">
208:       {/* Fixed Sidebar */}
209:       <aside className="fixed left-0 top-0 h-full w-[280px] bg-[#ffffff] shadow-sm flex flex-col py-6 px-4 z-50">
210:         <div className="mb-8 px-2 flex items-center gap-3">
211:           <div className="w-10 h-10 rounded-lg bg-[#14b8a6] flex items-center justify-center text-white">
212:             <Calculator className="w-5 h-5" />
213:           </div>
214:           <div>
215:             <h1 className="text-2xl font-semibold text-[#14b8a6] leading-none">CalcCommand</h1>
216:             <p className="text-sm text-[#64748b] opacity-70">Premium Financial Tools</p>
217:           </div>
218:         </div>
219: 
220:         <nav className="flex-grow space-y-1">
221:           <a onClick={() => handleNav('dashboard')} className="flex items-center gap-3 px-3 py-3 rounded-lg text-[#14b8a6] font-bold border-l-4 border-[#14b8a6] bg-[#f0fdfa]/30 transition-colors duration-200 cursor-pointer">
222:             <LayoutDashboard className="w-5 h-5" />
223:             <span className="text-sm font-medium">Dashboard</span>
224:           </a>
225:           {NAV_MAIN.slice(1).map(link => (
226:             <a key={link.id} onClick={() => handleNav(link.id)} className="flex items-center gap-3 px-3 py-3 rounded-lg text-[#64748b] hover:text-[#14b8a6] hover:bg-[#f1f5f9] transition-colors duration-200 cursor-pointer">
227:               <link.icon className="w-5 h-5" />
228:               <span className="text-sm font-medium">{link.label}</span>
229:             </a>
230:           ))}
231:           <div className="pt-4 mt-4 border-t border-[#e5e7eb]/30">
232:             {NAV_BOTTOM.map(link => (
233:               <a key={link.id} onClick={() => handleNav(link.id)} className="flex items-center gap-3 px-3 py-3 rounded-lg text-[#64748b] hover:text-[#14b8a6] hover:bg-[#f1f5f9] transition-colors duration-200 cursor-pointer">
234:                 <link.icon className="w-5 h-5" />
235:                 <span className="text-sm font-medium">{link.label}</span>
236:               </a>
237:             ))}
238:           </div>
239:         </nav>
240: 
241:         <div className="mt-auto pt-6">
242:           <button onClick={onLogout} className="w-full flex items-center justify-between px-3 py-3 rounded-lg text-[#ef4444] hover:bg-[#fef2f2]/20 transition-colors cursor-pointer">
243:             <span className="text-sm font-bold">Logout</span>
244:             <LogOut className="w-5 h-5" />
245:           </button>
246:         </div>
247:       </aside>
248: 
249:       {/* Main Content */}
250:       <main className="ml-[280px] w-[calc(100%-280px)] h-screen overflow-y-auto">
251:         {/* Top Bar */}
252:         <header className="sticky top-0 h-16 bg-[#ffffff] border-b border-[#e5e7eb] flex items-center justify-between px-8 z-40">
253:           <div className="flex-1 max-w-xl">
254:             <div className="relative group">
255:               <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b] w-5 h-5 group-focus-within:text-[#14b8a6]" />
256:               <input className="w-full h-10 pl-11 pr-4 bg-[#f1f5f9] border-none rounded-full text-sm focus:ring-2 focus:ring-[#14b8a6]/25 outline-none transition-all" placeholder="Search calculators, history, or settings..." type="text" />
257:             </div>
258:           </div>
259:           <div className="flex items-center gap-6">
260:             <button className="relative text-[#64748b] hover:text-[#14b8a6] transition-colors">
261:               <Bell className="w-5 h-5" />
262:               <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#ef4444] rounded-full" />
263:             </button>
264:             <div className="flex items-center gap-3 pl-6 border-l border-[#e5e7eb]/30">
265:               <div className="text-right hidden sm:block">
266:                 <p className="text-sm font-bold text-[#0f172a]">{user.fullName}</p>
267:                 <p className="text-xs text-[#64748b] opacity-70">Premium Member</p>
268:               </div>
269:               <div className="w-10 h-10 rounded-full bg-[#ccfbf1] flex items-center justify-center overflow-hidden border-2 border-[#14b8a6]">
270:                 <span className="text-sm font-bold text-[#14b8a6]">{user.fullName.charAt(0).toUpperCase()}</span>
271:               </div>
272:             </div>
273:           </div>
274:         </header>
275: 
276:         {/* Dashboard Canvas */}
277:         <div className="p-8 max-w-[1440px] mx-auto space-y-6">
278:           {isLoading ? (
279:             <div className="grid grid-cols-12 gap-6">
280:               {Array.from({ length: 6 }).map((_, i) => (
281:                 <div key={i} className="col-span-12 lg:col-span-4 h-48 bg-white rounded-xl animate-pulse border border-[#f1f5f9]" />
282:               ))}
283:             </div>
284:           ) : isError ? (
285:             <div className="flex items-center justify-center py-20">
286:               <div className="text-center space-y-3">
287:                 <BarChart3 className="w-10 h-10 text-[#ef4444] mx-auto" />
288:                 <h3 className="text-sm font-bold text-[#0f172a]">Failed to load dashboard</h3>
289:                 <button onClick={fetchOverview} className="px-6 py-2 bg-[#14b8a6] text-white rounded-lg text-sm font-bold hover:bg-[#0d9488] transition-colors">
290:                   Retry
291:                 </button>
292:               </div>
293:             </div>
294:           ) : (
295:             <>
296:               {/* Welcome + Goals */}
297:               <div className="grid grid-cols-12 gap-6">
298:                 <div className="col-span-12 lg:col-span-7 bg-[#14b8a6] rounded-xl p-8 relative overflow-hidden flex flex-col justify-between min-h-[220px]">
299:                   <div className="relative z-10">
300:                     <div className="text-white">
301:                       <h2 className="text-[32px] font-semibold tracking-tight mb-1">{getGreeting()}, {user.fullName}</h2>
302:                       <p className="text-base opacity-80">You've completed {Math.min(calcCount, 12)} calculation{calcCount !== 1 ? 's' : ''} since your last login yesterday.</p>
303:                       <div className="flex gap-4 mt-2">
304:                         {memberSinceStr && (
305:                           <span className="text-xs px-2 py-0.5 bg-white/10 rounded-full border border-white/20">Member since {memberMonth} {memberYear}</span>
306:                         )}
307:                         {overview?.profileInfo?.lastLogin && (
308:                           <span className="text-xs px-2 py-0.5 bg-white/10 rounded-full border border-white/20">Last login: {formatRelativeTime(overview.profileInfo.lastLogin)}</span>
309:                         )}
310:                       </div>
311:                     </div>
312:                   </div>
313:                   <div className="relative z-10 flex gap-4 mt-6">
314:                     <button onClick={() => onSelectCalculator('mortgage-calculator')} className="bg-white text-[#14b8a6] px-6 py-2.5 rounded-lg text-sm font-bold shadow-lg hover:bg-[#ccfbf1] transition-all flex items-center gap-2">
315:                       <PlusCircle className="w-5 h-5" />
316:                       New Calculation
317:                     </button>
318:                     <button onClick={() => onNavigate('dashboard-history')} className="bg-[#14b8a6]/30 text-white border border-white/20 backdrop-blur-md px-6 py-2.5 rounded-lg text-sm font-bold hover:bg-white/10 transition-all flex items-center gap-2">
319:                       <History className="w-5 h-5" />
320:                       View History
321:                     </button>
322:                   </div>
323:                 </div>
324: 
325:                 <div className="col-span-12 lg:col-span-5 bg-white rounded-xl p-6 flex flex-col justify-between border border-[#f1f5f9] shadow-sm">
326:                   <div className="flex items-center justify-between mb-4">
327:                     <h3 className="text-xs font-bold text-[#64748b] uppercase tracking-widest">Active Goals</h3>
328:                     <Crosshair className="w-5 h-5 text-[#14b8a6]" />
329:                   </div>
330:                   <div className="space-y-4">
331:                     <div className="space-y-2">
332:                       <div className="flex justify-between text-sm">
333:                         <span>Retirement Savings</span>
334:                         <span className="font-bold">64%</span>
335:                       </div>
336:                       <div className="h-2 bg-[#f1f5f9] rounded-full overflow-hidden">
337:                         <div className="h-full bg-[#14b8a6] rounded-full" style={{ width: '64%' }} />
338:                       </div>
339:                     </div>
340:                     <div className="space-y-2">
341:                       <div className="flex justify-between text-sm">
342:                         <span>Mortgage Downpayment</span>
343:                         <span className="font-bold">28%</span>
344:                       </div>
345:                       <div className="h-2 bg-[#f1f5f9] rounded-full overflow-hidden">
346:                         <div className="h-full bg-[#14b8a6] rounded-full" style={{ width: '28%' }} />
347:                       </div>
348:                     </div>
349:                   </div>
350:                   <div className="mt-4 pt-4 border-t border-[#e5e7eb]/30">
351:                     <p className="text-sm text-[#64748b] italic leading-relaxed">"You are currently on track to reach your retirement goal 2 years ahead of schedule."</p>
352:                   </div>
353:                 </div>
354:               </div>
355: 
356:               {/* Stats Row */}
357:               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
358:                 <div className="bg-white rounded-xl p-5 flex flex-col border border-[#f1f5f9] shadow-sm">
359:                   <div className="flex justify-between items-start mb-2">
360:                     <span className="p-2 rounded-lg bg-[#14b8a6]/10 text-[#14b8a6]"><BarChart3 className="w-5 h-5" /></span>
361:                     <span className="text-[#14b8a6] text-xs font-bold flex items-center gap-0.5"><TrendingUp className="w-4 h-4" /> {calcCount > 0 ? Math.min(12, calcCount) : 0}%</span>
362:                   </div>
363:                   <p className="text-sm text-[#64748b]">Total Calculations</p>
364:                   <h4 className="text-2xl font-bold mt-1">{calcCount.toLocaleString()}</h4>
365:                 </div>
366:                 <div className="bg-white rounded-xl p-5 flex flex-col border border-[#f1f5f9] shadow-sm">
367:                   <div className="flex justify-between items-start mb-2">
368:                     <span className="p-2 rounded-lg bg-[#14b8a6]/10 text-[#14b8a6]"><Bookmark className="w-5 h-5" /></span>
369:                     <span className="text-[#64748b] text-xs font-bold">Total</span>
370:                   </div>
371:                   <p className="text-sm text-[#64748b]">Saved Calcs</p>
372:                   <h4 className="text-2xl font-bold mt-1">{Math.min(calcCount, 42)}</h4>
373:                 </div>
374:                 <div className="bg-white rounded-xl p-5 flex flex-col border border-[#f1f5f9] shadow-sm">
375:                   <div className="flex justify-between items-start mb-2">
376:                     <span className="p-2 rounded-lg bg-[#14b8a6]/10 text-[#14b8a6]"><Star className="w-5 h-5" /></span>
377:                     <span className="text-[#14b8a6] text-xs font-bold">Most Used</span>
378:                   </div>
379:                   <p className="text-sm text-[#64748b]">Favorite</p>
380:                   <h4 className="text-2xl font-bold mt-1 truncate">{overview?.recentCalculations?.[0] ? getCalculatorTitle(overview.recentCalculations[0].calculatorType || overview.recentCalculations[0].toolName) : 'Mortgage Pro'}</h4>
381:                 </div>
382:                 <div className="bg-white rounded-xl p-5 flex flex-col border border-[#f1f5f9] shadow-sm">
383:                   <div className="flex justify-between items-start mb-2">
384:                     <span className="p-2 rounded-lg bg-[#14b8a6]/10 text-[#14b8a6]"><Clock className="w-5 h-5" /></span>
385:                     <span className="text-[#14b8a6] text-xs font-bold flex items-center gap-0.5"><TrendingUp className="w-4 h-4" /> {calcCount > 0 ? Math.min(4, Math.ceil(calcCount / 10)) : 0}%</span>
386:                   </div>
387:                   <p className="text-sm text-[#64748b]">This Month</p>
388:                   <h4 className="text-2xl font-bold mt-1">{Math.min(calcCount, 156)}</h4>
389:                 </div>
390:               </div>
391: 
392:               {/* Chart + Distribution */}
393:               <div className="grid grid-cols-12 gap-6">
394:                 <div className="col-span-12 lg:col-span-8 bg-white rounded-xl p-6 min-h-[360px] flex flex-col border border-[#f1f5f9] shadow-sm">
395:                   <div className="flex items-center justify-between mb-8">
396:                     <div>
397:                       <h3 className="text-sm font-bold text-[#0f172a]">Monthly Activity</h3>
398:                       <p className="text-xs text-[#64748b]">Frequency of calculator usage over time</p>
399:                     </div>
400:                     <select className="bg-[#f1f5f9] border-none rounded-lg text-xs focus:ring-[#14b8a6]/20 outline-none px-2 py-1">
401:                       <option>Last 6 Months</option>
402:                       <option>Last 12 Months</option>
403:                     </select>
404:                   </div>
405:                   <div className="flex-grow flex items-end gap-2 pb-2">
406:                     {CHART_BARS.map(bar => (
407:                       <div key={bar.label} className="flex-1 flex flex-col items-center gap-2 group">
408:                         <div className={`w-full rounded-t-lg transition-all group-hover:bg-[#14b8a6]/20 ${bar.active ? 'bg-[#14b8a6] shadow-lg' : 'bg-[#14b8a6]/10'}`} style={{ height: bar.height }} />
409:                         <span className={`text-xs ${bar.active ? 'text-[#0f172a] font-bold' : 'text-[#64748b]'}`}>{bar.label}</span>
410:                       </div>
411:                     ))}
412:                   </div>
413:                 </div>
414: 
415:                 <div className="col-span-12 lg:col-span-4 bg-white rounded-xl p-6 flex flex-col border border-[#f1f5f9] shadow-sm">
416:                   <h3 className="text-sm font-bold text-[#0f172a] mb-6">Usage Distribution</h3>
417:                   <div className="flex-grow flex items-center justify-center relative">
418:                     <div className="w-40 h-40 rounded-full border-[12px] border-[#14b8a6] flex items-center justify-center relative">
419:                       <div className="absolute inset-[-12px] rounded-full border-[12px] border-[#0d9488]" style={{ clipPath: 'polygon(50% 50%, 100% 0, 100% 100%, 50% 100%)' }} />
420:                       <div className="text-center">
421:                         <span className="text-2xl font-bold text-[#0f172a]">12</span>
422:                         <p className="text-xs text-[#64748b]">Categories</p>
423:                       </div>
424:                     </div>
425:                   </div>
426:                   <div className="space-y-3 mt-6">
427:                     {[{ color: '#14b8a6', label: 'Investment', pct: '45%' }, { color: '#0d9488', label: 'Mortgage', pct: '30%' }, { color: '#f1f5f9', label: 'Others', pct: '25%' }].map(item => (
428:                       <div key={item.label} className="flex items-center justify-between text-sm">
429:                         <div className="flex items-center gap-2">
430:                           <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
431:                           <span>{item.label}</span>
432:                         </div>
433:                         <span className="font-bold">{item.pct}</span>
434:                       </div>
435:                     ))}
436:                   </div>
437:                 </div>
438:               </div>
439: 
440:               {/* Quick Launch */}
441:               <div className="space-y-4">
442:                 <div className="flex items-center justify-between">
443:                   <h3 className="text-2xl font-bold">Quick Launch</h3>
444:                   <button onClick={() => onNavigate('dashboard-calculators')} className="text-[#14b8a6] text-sm font-bold hover:underline">View All Tools</button>
445:                 </div>
446:                 <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
447:                   {QUICK_LAUNCH.map(calc => (
448:                     <button key={calc.id + calc.label} onClick={() => onSelectCalculator(calc.id)} className="bg-white rounded-xl p-4 flex flex-col items-center justify-center gap-3 group text-center aspect-square border border-[#f1f5f9] shadow-sm hover:border-[#e2e8f0] hover:shadow-md hover:-translate-y-0.5 transition-all">
449:                       <div className="w-12 h-12 rounded-full bg-[#f1f5f9] text-[#14b8a6] flex items-center justify-center group-hover:bg-[#14b8a6] group-hover:text-white transition-all">
450:                         <calc.icon className="w-5 h-5" />
451:                       </div>
452:                       <span className="text-xs font-bold">{calc.label}</span>
453:                     </button>
454:                   ))}
455:                 </div>
456:               </div>
457: 
458:               {/* History + Sidebar */}
459:               <div className="grid grid-cols-12 gap-6">
460:                 <div className="col-span-12 lg:col-span-9 bg-white rounded-xl overflow-hidden border border-[#f1f5f9] shadow-sm">
461:                   <div className="p-6 border-b border-[#e5e7eb]/30 flex items-center justify-between">
462:                     <h3 className="text-sm font-bold text-[#0f172a]">Calculation History</h3>
463:                     <div className="flex gap-2">
464:                       <button className="p-2 rounded-lg hover:bg-[#f1f5f9] transition-colors"><Filter className="w-5 h-5" /></button>
465:                       <button className="p-2 rounded-lg hover:bg-[#f1f5f9] transition-colors"><Download className="w-5 h-5" /></button>
466:                     </div>
467:                   </div>
468:                   <div className="overflow-x-auto">
469:                     <table className="w-full text-left">
470:                       <thead className="bg-[#f8fafc] text-[#64748b] text-xs uppercase tracking-wider">
471:                         <tr>
472:                           <th className="px-6 py-4">Calculator Name</th>
473:                           <th className="px-6 py-4">Date</th>
474:                           <th className="px-6 py-4">Inputs</th>
475:                           <th className="px-6 py-4">Result</th>
476:                           <th className="px-6 py-4 text-right">Action</th>
477:                         </tr>
478:                       </thead>
479:                       <tbody className="divide-y divide-[#e5e7eb]/20 text-sm">
480:                         {overview?.recentCalculations?.length ? (
481:                           overview.recentCalculations.slice(0, 5).map(calc => {
482:                             const type = calc.calculatorType || calc.toolName;
483:                             return (
484:                               <tr key={calc._id} className="hover:bg-[#f8fafc]/50 transition-colors">
485:                                 <td className="px-6 py-4 flex items-center gap-3">
486:                                   <div className="w-8 h-8 rounded bg-[#14b8a6]/10 text-[#14b8a6] flex items-center justify-center"><Calculator className="w-4 h-4" /></div>
487:                                   <span className="font-bold">{getCalculatorTitle(type)}</span>
488:                                 </td>
489:                                 <td className="px-6 py-4 text-[#64748b]">{formatDate(calc.createdAt || calc.timestamp)}</td>
490:                                 <td className="px-6 py-4"><span className="px-2 py-1 bg-[#f1f5f9] rounded text-[#64748b] text-xs">View details</span></td>
491:                                 <td className="px-6 py-4 font-bold">{getPrimaryValue(calc)}</td>
492:                                 <td className="px-6 py-4 text-right">
493:                                   <button onClick={() => onSelectCalculator(type)} className="text-[#14b8a6] hover:bg-[#14b8a6]/10 p-2 rounded-lg transition-all"><Eye className="w-5 h-5" /></button>
494:                                 </td>
495:                               </tr>
496:                             );
497:                           })
498:                         ) : (
499:                           <tr>
500:                             <td colSpan={5} className="py-12 text-center">
501:                               <Calculator className="w-8 h-8 text-[#e5e7eb] mx-auto mb-2" />
502:                               <p className="text-xs text-[#64748b]">No recent calculations found.</p>
503:                             </td>
504:                           </tr>
505:                         )}
506:                       </tbody>
507:                     </table>
508:                   </div>
509:                 </div>
510: 
511:                 <div className="col-span-12 lg:col-span-3 space-y-6">
512:                   <div className="bg-white rounded-xl p-6 border border-[#f1f5f9] shadow-sm">
513:                     <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
514:                       <Zap className="w-5 h-5 text-[#14b8a6]" />
515:                       Quick Activity
516:                     </h3>
517:                     <div className="space-y-4 relative">
518:                       <div className="absolute left-3.5 top-2 bottom-2 w-px bg-[#e5e7eb]/30" />
519:                       {overview?.recentCalculations?.slice(0, 3).map((calc, i) => (
520:                         <div key={calc._id} className="relative pl-10">
521:                           <div className="absolute left-0 top-1 w-7 h-7 rounded-full bg-[#14b8a6]/20 text-[#14b8a6] flex items-center justify-center z-10">
522:                             <Save className="w-3.5 h-3.5" />
523:                           </div>
524:                           <div>
525:                             <p className="text-xs font-bold">Saved &ldquo;{getCalculatorTitle(calc.calculatorType || calc.toolName)}&rdquo;</p>
526:                             <p className="text-[11px] text-[#64748b]">{formatRelativeTime(calc.createdAt || calc.timestamp)}</p>
527:                           </div>
528:                         </div>
529:                       ))}
530:                     </div>
531:                   </div>
532: 
533:                   <div className="bg-[#f8fafc] rounded-xl p-6 border-2 border-dashed border-[#14b8a6]/20">
534:                     <div className="flex items-center gap-3 mb-4">
535:                       <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-[#14b8a6]">
536:                         <Sparkles className="w-6 h-6" />
537:                       </div>
538:                       <div>
539:                         <h4 className="text-xs font-bold">Recommended</h4>
540:                         <p className="text-[11px] text-[#64748b]">Based on your activity</p>
541:                       </div>
542:                     </div>
543:                     <p className="text-sm font-bold mb-2">Portfolio Diversifier</p>
544:                     <p className="text-xs text-[#64748b] mb-4 leading-relaxed">Analyze your assets to find the perfect risk balance.</p>
545:                     <button onClick={() => onSelectCalculator('investment-calculator')} className="w-full py-2 bg-[#14b8a6] text-white rounded-lg text-sm font-bold hover:bg-[#0d9488] transition-all">Try Now</button>
546:                   </div>
547:                 </div>
548:               </div>
549:             </>
550:           )}
551:         </div>
552:       </main>
553:     </div>
554:   );
555: }

(End of file - total 555 lines)
