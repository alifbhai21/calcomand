
1: import { CalculatorSpec } from '../types';
2: import { SEO_DATA } from '../data/seoData';
3: import { Info, Award, HelpCircle, AlertTriangle, ArrowRight, BookOpen } from 'lucide-react';
4: 
5: interface SEOSidebarProps {
6:   spec: CalculatorSpec;
7:   onSelectCalculator?: (id: string) => void;
8:   calculatorTitleMap?: Record<string, string>;
9: }
10: 
11: export default function SEOSidebar({ spec, onSelectCalculator, calculatorTitleMap }: SEOSidebarProps) {
12:   const seoInfo = SEO_DATA[spec.id];
13: 
14:   // If no custom SEO metadata is found (safeguard fallback), generate dynamic metadata.
15:   const defaultMeta = {
16:     title: spec.name,
17:     keyword: spec.keywords || spec.name.toLowerCase(),
18:     description: spec.aboutText || `Use the premium ${spec.name} to quickly configure and calculate accurate outcomes. Enter your financial variables above, and get a detailed ledger report, graphical visualizations, and a printable PDF summary in seconds.`,
19:     formula: 'Result calculated instantly based on input parameters',
20:     formulaLabel: 'Mathematical Calculation Logic',
21:     tips: [
22:       'Double check all input figures for accuracy to secure the most precise estimations.',
23:       'Export your calculated timelines as CSV spreadsheets for custom planning and records.',
24:       'Consult a certified financial adviser for highly specialized or legally binding matters.'
25:     ],
26:     mistakes: [
27:       'Assuming generalized estimates match direct quotes from individual custom lenders.',
28:       'Disregarding additional administrative fees, taxes, or local municipality variables.'
29:     ],
30:     related: ['mortgage-calculator', 'loan-emi-calculator', 'compound-interest-calculator', 'income-tax-calculator']
31:   };
32: 
33:   const seo = seoInfo || defaultMeta;
34: 
35:   // Retrieve human friendly titles for related calculators
36:   const getCalcTitle = (id: string) => {
37:     if (calculatorTitleMap && calculatorTitleMap[id]) {
38:       return calculatorTitleMap[id];
39:     }
40:     // formatting fallback: "loan-emi-calculator" -> "Loan EMI Calculator"
41:     return id.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
42:   };
43: 
44:   const handleLinkClick = (id: string) => {
45:     if (onSelectCalculator) {
46:       onSelectCalculator(id);
47:       window.scrollTo({ top: 0, behavior: 'smooth' });
48:     }
49:   };
50: 
51:   return (
52:     <aside 
53:       id="seo-knowledge-sidebar" 
54:       className="space-y-6"
55:       aria-label="Financial Learning and SEO Reference Sidebar"
56:     >
57:       {/* 1. SECTION: WHAT IS THIS CALCULATOR? */}
58:       <section 
59:         className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow duration-200 hover:shadow-sm"
60:         id="seo-about-section"
61:       >
62:         <header className="flex items-center gap-2 mb-3">
63:           <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0D9488]/10 text-[#0D9488]">
64:             <BookOpen className="h-4.5 w-4.5" />
65:           </div>
66:           <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
67:             What is the {seo.title}?
68:           </h3>
69:         </header>
70:         <p className="text-xs leading-relaxed text-slate-600 font-medium whitespace-pre-line">
71:           {seo.description}
72:         </p>
73:         <div className="mt-4 pt-3 border-t border-slate-150 flex flex-wrap gap-1.5">
74:           <span className="text-[9px] font-bold text-slate-405 uppercase tracking-wider text-slate-400 bg-slate-50 py-1 px-2.5 rounded-md">
75:             Keyword: {seo.keyword.split(',')[0]}
76:           </span>
77:           <span className="text-[9px] font-bold text-slate-405 uppercase tracking-wider text-[#0D9488] bg-[#0D9488]/5 py-1 px-2.5 rounded-md">
78:             Topical Guide
79:           </span>
80:         </div>
81:       </section>
82: 
83:       {/* 2. SECTION: KEY FORMULA */}
84:       <section 
85:         className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow duration-200 hover:shadow-sm"
86:         id="seo-formula-section"
87:         itemScope 
88:         itemType="https://schema.org/HowTo"
89:       >
90:         <header className="flex items-center gap-2 mb-3">
91:           <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-[#0D9488]">
92:             <Award className="h-4.5 w-4.5" />
93:           </div>
94:           <h3 className="text-sm font-extrabold text-slate-900 tracking-tight" itemprop="name">
95:             {seo.formulaLabel}
96:           </h3>
97:         </header>
98:         <p className="text-[9px] font-bold text-slate-450 uppercase tracking-widest text-slate-400 mb-2">
99:           Primary Formula
100:         </p>
101:         <div 
102:           className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3.5 font-mono text-xs font-bold text-[#0D9488] whitespace-pre-wrap break-all leading-relaxed"
103:           itemprop="steps"
104:         >
105:           {seo.formula}
106:         </div>
107:         <p className="mt-2.5 text-[10px] text-slate-450 italic leading-relaxed font-semibold text-slate-500">
108:           * This underlying calculation is processed instantly on client-side arrays.
109:         </p>
110:       </section>
111: 
112:       {/* 3. SECTION: QUICK TIPS */}
113:       <section 
114:         className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow duration-200 hover:shadow-sm"
115:         id="seo-tips-section"
116:       >
117:         <header className="flex items-center gap-2 mb-4">
118:           <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-[#0D9488]">
119:             <Info className="h-4.5 w-4.5" />
120:           </div>
121:           <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
122:             Quick Actionable Tips
123:           </h3>
124:         </header>
125:         <ul className="space-y-4" role="list">
126:           {seo.tips.map((tip, idx) => (
127:             <li key={idx} className="flex items-start gap-2.5 text-xs font-semibold text-slate-600 leading-relaxed">
128:               <span 
129:                 className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0D9488]/10 text-[#0D9488] text-[9px] font-black"
130:                 aria-hidden="true"
131:               >
132:                 ✓
133:               </span>
134:               <span>{tip}</span>
135:             </li>
136:           ))}
137:         </ul>
138:       </section>
139: 
140:       {/* 4. SECTION: COMMON MISTAKES */}
141:       <section 
142:         className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow duration-200 hover:shadow-sm"
143:         id="seo-mistakes-section"
144:       >
145:         <header className="flex items-center gap-2 mb-4">
146:           <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600">
147:             <AlertTriangle className="h-4.5 w-4.5" />
148:           </div>
149:           <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
150:             Common Mistakes to Avoid
151:           </h3>
152:         </header>
153:         <ul className="space-y-4" role="list">
154:           {seo.mistakes.map((mistake, idx) => (
155:             <li key={idx} className="flex items-start gap-2.5 text-xs font-semibold text-slate-600 leading-relaxed">
156:               <span 
157:                 className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600 text-[10px] font-black"
158:                 aria-hidden="true"
159:               >
160:                 !
161:               </span>
162:               <span>{mistake}</span>
163:             </li>
164:           ))}
165:         </ul>
166:       </section>
167: 
168:       {/* 5. SECTION: RELATED CALCULATORS */}
169:       <section 
170:         className="rounded-2xl border border-slate-200 bg-[#FAFBFB] p-6 shadow-xs transition-shadow duration-200 hover:shadow-sm"
171:         id="seo-links-section"
172:       >
173:         <header className="flex items-center gap-2 mb-4">
174:           <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
175:             <ArrowRight className="h-4.5 w-4.5" />
176:           </div>
177:           <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
178:             Related Calculators
179:           </h3>
180:         </header>
181:         <div className="space-y-2 mt-3 flex flex-col" role="navigation" aria-label="Internal Resource Linking">
182:           {seo.related.map((id) => (
183:             <button
184:               key={id}
185:               onClick={() => handleLinkClick(id)}
186:               className="group flex items-center justify-between w-full text-left bg-white border border-slate-150 hover:border-[#0D9488] p-3 rounded-xl transition duration-200 cursor-pointer text-xs font-extrabold text-slate-700 hover:text-[#0D9488]"
187:             >
188:               <span>{getCalcTitle(id)}</span>
189:               <span className="text-slate-350 group-hover:text-[#0D9488] translate-x-0 group-hover:translate-x-1 transition-transform font-serif font-bold">
190:                 &rarr;
191:               </span>
192:             </button>
193:           ))}
194:         </div>
195:       </section>
196:     </aside>
197:   );
198: }

(End of file - total 198 lines)
