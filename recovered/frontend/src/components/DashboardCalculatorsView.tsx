
1: import { useState } from 'react';
2: import { motion } from 'motion/react';
3: import { 
4:   ArrowLeft, 
5:   Search, 
6:   BookOpen, 
7:   TrendingUp, 
8:   Coins, 
9:   DollarSign, 
10:   Percent, 
11:   Calendar,
12:   Calculator,
13:   ChevronRight
14: } from 'lucide-react';
15: import { CALCULATORS } from '../data/calculators';
16: 
17: interface DashboardCalculatorsViewProps {
18:   onBack: () => void;
19:   onSelectCalculator: (id: string) => void;
20: }
21: 
22: const CATEGORY_ICONS: Record<string, any> = {
23:   'Loan & Mortgage': Coins,
24:   'Investment & Retirement': TrendingUp,
25:   'Tax & Other': DollarSign
26: };
27: 
28: export default function DashboardCalculatorsView({ onBack, onSelectCalculator }: DashboardCalculatorsViewProps) {
29:   const [search, setSearch] = useState('');
30:   const [activeTab, setActiveTab] = useState<'all' | 'loan' | 'investment' | 'tax'>('all');
31: 
32:   const getCategory = (id: string, cat: string) => {
33:     const cid = id.toLowerCase();
34:     const ccat = cat.toLowerCase();
35:     if (cid.includes('mortgage') || cid.includes('loan') || cid.includes('emi') || cid.includes('debt') || cid.includes('amortization') || ccat.includes('loan') || ccat.includes('mortgage')) {
36:       return 'Loan & Mortgage';
37:     }
38:     if (cid.includes('investment') || cid.includes('retirement') || cid.includes('compound') || cid.includes('interest') || cid.includes('401k') || ccat.includes('investment') || ccat.includes('retirement')) {
39:       return 'Investment & Retirement';
40:     }
41:     return 'Tax & Other';
42:   };
43: 
44:   const calculatorsList = Object.keys(CALCULATORS).map((key) => {
45:     const spec = CALCULATORS[key];
46:     const category = getCategory(key, spec.category);
47:     return {
48:       id: key,
49:       name: spec.name,
50:       desc: spec.description,
51:       category
52:     };
53:   });
54: 
55:   const filteredCalculators = calculatorsList.filter((calc) => {
56:     const matchesSearch = calc.name.toLowerCase().includes(search.toLowerCase()) || 
57:                           calc.desc.toLowerCase().includes(search.toLowerCase());
58:     
59:     if (activeTab === 'all') return matchesSearch;
60:     if (activeTab === 'loan') return matchesSearch && calc.category === 'Loan & Mortgage';
61:     if (activeTab === 'investment') return matchesSearch && calc.category === 'Investment & Retirement';
62:     if (activeTab === 'tax') return matchesSearch && calc.category === 'Tax & Other';
63:     return matchesSearch;
64:   });
65: 
66:   return (
67:     <div className="w-full space-y-8 select-none">
68:       {/* Welcome segment */}
69:       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-slate-50 border border-slate-100 p-8 rounded-3xl">
70:         <div className="space-y-2">
71:           <button
72:             onClick={onBack}
73:             className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#14B8A6] duration-150 uppercase tracking-wider font-mono cursor-pointer mb-2"
74:           >
75:             <ArrowLeft className="w-4 h-4" />
76:             <span>Back to Dashboard</span>
77:           </button>
78:           <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
79:             <Calculator className="w-8 h-8 text-[#14B8A6]" />
80:             <span>Financial Calculator Catalog</span>
81:           </h1>
82:           <p className="text-xs text-slate-500 font-semibold max-w-xl">
83:             Select a verified computational engine to model loans, mortgages, compounds interest curves, tax brackets, and retirement plans.
84:           </p>
85:         </div>
86:       </div>
87: 
88:       {/* Navigation Tabs and Search */}
89:       <div className="bg-white border border-slate-200/80 rounded-[24px] p-6 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
90:         {/* Category Tabs */}
91:         <div className="flex flex-wrap gap-2 w-full md:w-auto">
92:           {[
93:             { id: 'all', label: 'All Engines' },
94:             { id: 'loan', label: 'Loans & Mortgages' },
95:             { id: 'investment', label: 'Investments & Growth' },
96:             { id: 'tax', label: 'Taxes & Other' }
97:           ].map((tab) => (
98:             <button
99:               key={tab.id}
100:               onClick={() => setActiveTab(tab.id as any)}
101:               className={`px-4 py-2 text-xs font-bold rounded-xl cursor-pointer duration-200 select-none border transition-all ${
102:                 activeTab === tab.id
103:                   ? 'bg-[#14B8A6] text-white border-transparent shadow-xs font-black'
104:                   : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100/50'
105:               }`}
106:             >
107:               {tab.label}
108:             </button>
109:           ))}
110:         </div>
111: 
112:         {/* Search */}
113:         <div className="relative w-full md:max-w-xs">
114:           <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
115:           <input
116:             type="text"
117:             placeholder="Search engines..."
118:             value={search}
119:             onChange={(e) => setSearch(e.target.value)}
120:             className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-xs font-semibold text-slate-800 pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-[#14B8A6] outline-none transition"
121:           />
122:         </div>
123:       </div>
124: 
125:       {/* Calculator Cards Grid */}
126:       {filteredCalculators.length > 0 ? (
127:         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
128:           {filteredCalculators.map((calc, index) => {
129:             const Icon = CATEGORY_ICONS[calc.category] || Calculator;
130:             return (
131:               <motion.div
132:                 key={calc.id}
133:                 initial={{ opacity: 0, y: 15 }}
134:                 animate={{ opacity: 1, y: 0 }}
135:                 transition={{ duration: 0.3, delay: Math.min(0.15, index * 0.03) }}
136:                 onClick={() => onSelectCalculator(calc.id)}
137:                 className="bg-white border border-slate-200 rounded-[24px] p-6 shadow-xs hover:shadow-md hover:-translate-y-1.5 transition-all duration-300 cursor-pointer flex flex-col justify-between h-full group"
138:               >
139:                 <div>
140:                   <div className="h-10 w-10 rounded-xl bg-[#14B8A6]/10 text-[#14B8A6] flex items-center justify-center mb-5 font-bold border border-[#14B8A6]/20">
141:                     <Icon className="w-5 h-5" />
142:                   </div>
143:                   
144:                   <span className="text-[9px] font-black tracking-widest text-[#14B8A6] uppercase font-mono mb-2 block">
145:                     {calc.category}
146:                   </span>
147:                   
148:                   <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#14B8A6] transition-colors line-clamp-1">
149:                     {calc.name}
150:                   </h3>
151:                   
152:                   <p className="text-xs text-slate-400 font-semibold mt-2 line-clamp-2 leading-relaxed">
153:                     {calc.desc}
154:                   </p>
155:                 </div>
156: 
157:                 <div className="mt-6 pt-4 border-t border-slate-50 flex items-center justify-between">
158:                   <span className="text-[10px] font-extrabold text-slate-400 group-hover:text-[#14B8A6] transition-colors uppercase tracking-widest font-mono">
159:                     Launch Engine
160:                   </span>
161:                   <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#14B8A6] group-hover:translate-x-1 duration-200 shrink-0" />
162:                 </div>
163:               </motion.div>
164:             );
165:           })}
166:         </div>
167:       ) : (
168:         <div className="bg-white border border-slate-200 rounded-[24px] py-16 text-center shadow-xs">
169:           <BookOpen className="w-12 h-12 text-slate-200 mx-auto mb-3 animate-bounce" />
170:           <h3 className="text-sm font-bold text-slate-700">No Computational Engines Found</h3>
171:           <p className="text-xs text-slate-400 font-semibold mt-1">Try refining your search keyword or selecting a different category.</p>
172:         </div>
173:       )}
174:     </div>
175:   );
176: }

(End of file - total 176 lines)
