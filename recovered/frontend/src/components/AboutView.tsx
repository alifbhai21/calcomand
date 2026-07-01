
1: import { BookOpen, ShieldCheck, Heart, Award, CheckCircle, ArrowLeft } from 'lucide-react';
2: 
3: interface AboutViewProps {
4:   onBack: () => void;
5:   onNavigateToCalculator?: (id: string) => void;
6: }
7: 
8: export default function AboutView({ onBack, onNavigateToCalculator }: AboutViewProps) {
9:   return (
10:     <article className="max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-[0_4px_20px_rgba(0,0,0,0.04)] font-sans" id="about-us-container">
11:       {/* Back Button */}
12:       <button
13:         onClick={onBack}
14:         className="mb-8 flex items-center gap-2 text-xs font-bold text-[#14B8A6] hover:text-[#0F766E] uppercase tracking-wider transition-colors cursor-pointer"
15:         id="about-back-btn"
16:       >
17:         <ArrowLeft className="h-4 w-4" />
18:         Back to Dashboard
19:       </button>
20: 
21:       {/* Hero Badge & Header */}
22:       <header className="mb-10 text-center sm:text-left">
23:         <span className="text-[10px] font-black tracking-widest text-[#14B8A6] bg-[#14B8A6]/5 py-1.5 px-3 rounded-full uppercase border border-[#14B8A6]/10">
24:           About CalcCommand
25:         </span>
26:         <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
27:           Helping People Make Smarter Financial Decisions
28:         </h1>
29:         <p className="mt-4 text-sm leading-relaxed text-slate-600 font-medium">
30:           CalcCommand is a premier, independent web-based financial modeling and calculation portal. We provide 30 mathematical engines spanning mortgages, consumer loans, retirement projection arrays, annual wage take-home yields, small business break-even analysis, and personal budgets. Totally free, optimized, and processed instantly.
31:         </p>
32:       </header>
33: 
34:       {/* Grid Features */}
35:       <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
36:         <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-md transition-shadow">
37:           <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-[#14B8A6]/10 text-[#14B8A6] mb-4">
38:             <Award className="h-5 w-5" />
39:           </div>
40:           <h3 className="text-sm font-extrabold text-slate-900 mb-2">Institutional Accuracy</h3>
41:           <p className="text-xs text-slate-600 font-medium leading-relaxed">
42:             Our calculation matrices utilize industry-standard equations ensuring exact estimates up to four decimal places.
43:           </p>
44:         </div>
45: 
46:         <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-md transition-shadow">
47:           <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-[#14B8A6]/10 text-[#14B8A6] mb-4">
48:             <ShieldCheck className="h-5 w-5" />
49:           </div>
50:           <h3 className="text-sm font-extrabold text-slate-900 mb-2 font-sans">Strict Client Privacy</h3>

(Showing lines 1-50 of 167. Use offset=51 to continue.)
