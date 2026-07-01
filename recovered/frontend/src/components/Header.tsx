
1: import { useState, useEffect } from 'react';
2: import { Sun, Moon, Search, DollarSign, ArrowLeftRight, HelpCircle, Menu } from 'lucide-react';
3: 
4: interface HeaderProps {
5:   darkMode: boolean;
6:   toggleDarkMode: () => void;
7:   currency: string;
8:   setCurrency: (c: string) => void;
9:   searchQuery: string;
10:   setSearchQuery: (query: string) => void;
11:   activeCalculatorId: string | null;
12:   setActiveCalculatorId: (id: string | null) => void;
13:   scrollToSection: (sectionId: string) => void;
14:   currentPage: string;
15:   onNavigate: (page: 'home' | 'about' | 'privacy' | 'contact' | 'admin-login' | 'dashboard' | 'dashboard-calculators' | 'dashboard-calculator' | 'dashboard-history' | 'dashboard-profile' | 'onboarding') => void;
16:   onLogout: () => void;
17: }
18: 
19: export const SUPPORTED_CURRENCIES: Record<string, { symbol: string; name: string; flag: string }> = {
20:   USD: { symbol: '$', name: 'US Dollar', flag: '🇺🇸' },
21:   EUR: { symbol: '€', name: 'Euro', flag: '🇪🇺' },
22:   GBP: { symbol: '£', name: 'British Pound', flag: '🇬🇧' },
23:   JPY: { symbol: '¥', name: 'Japanese Yen', flag: '🇯🇵' },
24:   INR: { symbol: '₹', name: 'Indian Rupee', flag: '🇮🇳' },
25:   CAD: { symbol: 'C$', name: 'Canadian Dollar', flag: '🇨🇦' },
26:   AUD: { symbol: 'A$', name: 'Australian Dollar', flag: '🇦🇺' },
27:   CHF: { symbol: 'Fr', name: 'Swiss Franc', flag: '🇨🇭' },
28:   CNY: { symbol: '¥', name: 'Chinese Yuan', flag: '🇨🇳' },
29:   BRL: { symbol: 'R$', name: 'Brazilian Real', flag: '🇧🇷' },
30:   SGD: { symbol: 'S$', name: 'Singapore Dollar', flag: '🇸🇬' },
31: };
32: 
33: export default function Header({
34:   darkMode,
35:   toggleDarkMode,
36:   currency,
37:   setCurrency,
38:   searchQuery,
39:   setSearchQuery,
40:   activeCalculatorId,
41:   setActiveCalculatorId,
42:   scrollToSection,
43:   currentPage,
44:   onNavigate,
45:   onLogout,
46: }: HeaderProps) {
47:   const [user, setUser] = useState<{ fullName: string; email: string } | null>(null);
48: 
49:   useEffect(() => {
50:     const checkUser = () => {
51:       const uStr = sessionStorage.getItem('authorizedUser');
52:       if (uStr) {
53:         try {
54:           setUser(JSON.parse(uStr));
55:         } catch (e) {
56:           setUser(null);
57:         }
58:       } else {
59:         setUser(null);
60:       }
61:     };
62:     checkUser();
63:     
64:     window.addEventListener('storage', checkUser);
65:     return () => window.removeEventListener('storage', checkUser);
66:   }, [currentPage]);
67: 
68:   return (
69:     <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/80 backdrop-blur-md">
70:       <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 sm:px-8">
71:         {/* Left Side: Logo */}
72:         <div 
73:           onClick={() => {
74:             if (user) {
75:               onNavigate('dashboard');
76:             } else {
77:               onNavigate('home');
78:             }
79:             setActiveCalculatorId(null);
80:             setSearchQuery('');
81:           }}
82:           className="flex cursor-pointer items-center space-x-2.5 transition active:scale-95"
83:           id="nav-logo-container"
84:         >
85:           <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#14B8A6] text-white shadow-sm font-extrabold select-none">
86:             F
87:           </div>
88:           <div>
89:             <span className="font-sans text-lg font-bold tracking-tight text-slate-900">
90:               FinCalc<span className="text-[#14B8A6]">.Pro</span>
91:             </span>
92:           </div>
93:         </div>
94: 
95:         {/* Center: Sleek Modern Navigation Links */}
96:         <nav className="hidden md:flex items-center space-x-8 text-[14px] font-semibold text-slate-600">
97:           <button 
98:             onClick={() => {
99:               if (user) {
100:                 onNavigate('dashboard');
101:               } else {
102:                 onNavigate('home');
103:               }
104:               setActiveCalculatorId(null);
105:               setSearchQuery('');
106:             }}
107:             className={`hover:text-[#14B8A6] transition-colors cursor-pointer select-none py-1 relative ${
108:               (currentPage === 'home' || currentPage === 'dashboard') && !activeCalculatorId ? 'text-[#14B8A6]' : ''
109:             }`}
110:           >
111:             Home
112:           </button>
113:           <button 
114:             onClick={() => {
115:               if (user) {
116:                 onNavigate('dashboard-calculators');
117:               } else {
118:                 onNavigate('home');
119:                 setActiveCalculatorId(null);
120:                 setSearchQuery('');
121:                 scrollToSection('calculators-catalog-section');
122:               }
123:             }}
124:             className={`hover:text-[#14B8A6] transition-colors cursor-pointer select-none py-1 relative ${
125:               currentPage === 'dashboard-calculators' ? 'text-[#14B8A6]' : ''
126:             }`}
127:           >
128:             Calculators
129:           </button>
130:           <button 
131:             onClick={() => onNavigate('about')}
132:             className={`hover:text-[#14B8A6] transition-colors cursor-pointer select-none py-1 relative ${
133:               currentPage === 'about' ? 'text-[#14B8A6]' : ''
134:             }`}
135:           >
136:             About
137:           </button>
138:           <button 
139:             onClick={() => onNavigate('contact')}
140:             className={`hover:text-[#14B8A6] transition-colors cursor-pointer select-none py-1 relative ${
141:               currentPage === 'contact' ? 'text-[#14B8A6]' : ''
142:             }`}
143:           >
144:             Contact
145:           </button>
146:           {user && (
147:             <>
148:               <button 
149:                 onClick={() => onNavigate('dashboard-history')}
150:                 className={`hover:text-[#14B8A6] transition-colors cursor-pointer select-none py-1 relative ${
151:                   currentPage === 'dashboard-history' ? 'text-[#14B8A6]' : ''
152:                 }`}
153:               >
154:                 History
155:               </button>
156:               <button 
157:                 onClick={() => onNavigate('dashboard-profile')}
158:                 className={`hover:text-[#14B8A6] transition-colors cursor-pointer select-none py-1 relative ${
159:                   currentPage === 'dashboard-profile' ? 'text-[#14B8A6]' : ''
160:                 }`}
161:               >
162:                 Profile
163:               </button>
164:             </>
165:           )}
166:         </nav>
167: 
168:         {/* Right Side: Global Settings & Auth Action Buttons */}
169:         <div className="flex items-center space-x-3.5">
170:           {/* Currency Dropdown Selector */}
171:           <div className="relative flex items-center bg-slate-50 border border-slate-100 rounded-full px-2.5 py-1">
172:             <span className="text-xs text-slate-400 font-bold mr-1.5 hidden lg:inline">CURRENCY:</span>
173:             <select
174:               value={currency}
175:               onChange={(e) => setCurrency(e.target.value)}
176:               className="cursor-pointer bg-transparent text-xs font-bold text-slate-700 outline-none select-none"
177:             >
178:               {Object.entries(SUPPORTED_CURRENCIES).map(([code, data]) => (
179:                 <option key={code} value={code}>
180:                   {data.flag} {code}
181:                 </option>
182:               ))}
183:             </select>
184:           </div>
185: 
186:           {user ? (
187:             <div className="flex items-center space-x-2">
188:               <button
189:                 onClick={() => onNavigate('dashboard')}
190:                 className={`px-3.5 py-1.5 text-xs font-bold rounded-full transition-all cursor-pointer active:scale-95 duration-200 select-none bg-slate-50 border hover:border-[#14B8A6] ${
191:                   currentPage === 'dashboard' ? 'border-[#14B8A6] text-[#14B8A6] bg-[#14B8A6]/5' : 'border-slate-100 text-slate-700'
192:                 }`}
193:               >
194:                 👤 Dashboard
195:               </button>
196:               <button
197:                 onClick={onLogout}
198:                 className="px-3 py-1.5 text-xs font-bold text-rose-500 hover:text-rose-600 hover:bg-rose-50 rounded-full cursor-pointer transition-all active:scale-95 duration-150"
199:               >
200:                 Exit
201:               </button>
202:             </div>
203:           ) : (
204:             <div className="flex items-center space-x-1.5">
205:               <a 
206:                 href="/auth/login.html"
207:                 className="px-3.5 py-2 hover:text-[#14B8A6] text-slate-600 font-bold text-xs transition-colors cursor-pointer select-none"
208:               >
209:                 Sign In
210:               </a>
211:               <a 
212:                 href="/auth/signup.html"
213:                 className="px-4 py-2 bg-[#14B8A6] hover:bg-tealHover text-white font-bold text-xs rounded-full shadow-xs hover:shadow transition-all cursor-pointer active:scale-95 duration-200 select-none"
214:               >
215:                 Sign Up &rarr;
216:               </a>
217:             </div>
218:           )}
219:         </div>
220:       </div>
221:     </header>
222:   );
223: }
224: 

(End of file - total 224 lines)
