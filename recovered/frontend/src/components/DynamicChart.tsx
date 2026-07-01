
1: import { useState } from 'react';
2: import { ChartDataItem } from '../types';
3: 
4: interface DynamicChartProps {
5:   type?: 'pie' | 'bar' | 'line' | 'donut' | 'area' | 'double-line' | 'horizontal-bar' | 'stacked-bar';
6:   data: ChartDataItem[];
7:   currencySymbol: string;
8: }
9: 
10: export default function DynamicChart({ type = 'donut', data, currencySymbol }: DynamicChartProps) {
11:   const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
12: 
13:   if (!data || data.length === 0) return null;
14: 
15:   // Filter out zero or negative values for circular visualization to avoid mathematical errors, but allow zeros for other charts.
16:   const visData = (type === 'pie' || type === 'donut')
17:     ? data.filter((item) => item.value > 0)
18:     : data.filter((item) => item.value >= 0);
19:   const total = visData.reduce((acc, curr) => acc + curr.value, 0) || 1;
20: 
21:   // Set default beautiful colors if none provided
22:   const getPaletteColor = (idx: number, customColor?: string) => {
23:     if (customColor) return customColor;
24:     const defaultPalette = ['#3b82f6', '#10b981', '#fb923c', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];
25:     return defaultPalette[idx % defaultPalette.length];
26:   };
27: 
28:   const formatCurrency = (val: number) => {
29:     return `${currencySymbol}${val.toLocaleString('en-US', {
30:       minimumFractionDigits: 2,
31:       maximumFractionDigits: 2,
32:     })}`;
33:   };
34: 
35:   if (type === 'pie' || type === 'donut') {
36:     // Math to compute path arcs for circular segments
37:     let accumulatedAngle = 0;
38:     const isDonut = type === 'donut';
39: 
40:     const segments = visData.map((item, idx) => {
41:       const percentage = (item.value / total) * 100;
42:       const angle = (item.value / total) * 360;
43:       const startAngle = accumulatedAngle;
44:       accumulatedAngle += angle;
45: 
46:       // Polar to cartesian coords helper
47:       const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
48:         const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
49:         return {
50:           x: centerX + radius * Math.cos(angleInRadians),
51:           y: centerY + radius * Math.sin(angleInRadians),
52:         };
53:       };
54: 
55:       const x = 100;
56:       const y = 100;
57:       const r = 80;
58: 
59:       const start = polarToCartesian(x, y, r, startAngle);
60:       const end = polarToCartesian(x, y, r, startAngle + angle);
61:       const largeArcFlag = angle <= 180 ? '0' : '1';
62: 
63:       // Arc path
64:       const d = [
65:         `M ${x} ${y}`,
66:         `L ${start.x} ${start.y}`,
67:         `A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`,
68:         'Z',
69:       ].join(' ');
70: 
71:       return {
72:         path: d,
73:         item,
74:         percentage,
75:         color: getPaletteColor(idx, item.color),
76:       };
77:     });
78: 
79:     return (
80:       <div className="flex flex-col items-center justify-around gap-6 py-4 md:flex-row">
81:         {/* SVG Circle visualizer */}
82:         <div className="relative h-56 w-56">
83:           <svg viewBox="0 0 200 200" className="h-full w-full rotate-[-45deg] scale-100 transition duration-300">
84:             {segments.map((seg, idx) => (
85:               <path
86:                 key={idx}
87:                 d={seg.path}
88:                 fill={seg.color}
89:                 className="cursor-pointer transition duration-200 hover:opacity-90 hover:scale-[1.02] origin-center"
90:                 onMouseEnter={() => setHoveredIdx(idx)}
91:                 onMouseLeave={() => setHoveredIdx(null)}
92:               />
93:             ))}
94:             {/* If Donut, overlay central background hole */}
95:             {isDonut && (
96:               <circle
97:                 cx="100"
98:                 cy="100"
99:                 r="48"
100:                 fill="var(--bg-surface)"
101:                 className="transition-colors duration-200"
102:               />
103:             )}
104:           </svg>
105: 
106:           {/* Centered details text for donut mode */}
107:           {isDonut && (
108:             <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none p-3 select-none">
109:               <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
110:                 {hoveredIdx !== null ? visData[hoveredIdx].name : 'Total Portfolio'}
111:               </span>
112:               <span className="text-base font-extrabold text-[var(--text-main)] tabular-nums">
113:                 {hoveredIdx !== null
114:                   ? formatCurrency(visData[hoveredIdx].value)
115:                   : formatCurrency(total)}
116:               </span>
117:               <span className="text-[9px] font-medium text-[var(--text-muted)] mt-0.5">
118:                 {hoveredIdx !== null ? `${((visData[hoveredIdx].value / total) * 100).toFixed(1)}%` : '100%'}
119:               </span>
120:             </div>
121:           )}
122:         </div>
123: 
124:         {/* Chart Legends list */}
125:         <div className="flex flex-col space-y-2.5 max-w-xs w-full">
126:           {segments.map((seg, idx) => (
127:             <div
128:               key={idx}
129:               onMouseEnter={() => setHoveredIdx(idx)}
130:               onMouseLeave={() => setHoveredIdx(null)}
131:               className={`flex items-center justify-between rounded-md p-2 transition cursor-pointer ${
132:                 hoveredIdx === idx ? 'bg-[var(--bg-surface-hover)] shadow-sm' : ''
133:               }`}
134:             >
135:               <div className="flex items-center space-x-2.5">
136:                 <span className="h-3 w-3 shrink-0 rounded-sm" style={{ backgroundColor: seg.color }} />
137:                 <span className="text-xs font-semibold text-[var(--text-secondary)] truncate max-w-[150px]">
138:                   {seg.item.name}
139:                 </span>
140:               </div>
141:               <div className="text-right">
142:                 <div className="font-mono text-xs font-bold text-[var(--text-main)]">
143:                   {formatCurrency(seg.item.value)}
144:                 </div>
145:                 <div className="text-[10px] text-[var(--text-muted)]">
146:                   {seg.percentage.toFixed(1)}%
147:                 </div>
148:               </div>
149:             </div>
150:           ))}
151:         </div>
152:       </div>
153:     );
154:   }
155: 
156:   // Bar and stacked representation (Used for multi-year projections, brackets, cost trends, etc.)
157:   const maxVal = Math.max(...visData.map((item) => item.value)) || 1;
158: 
159:   if (type === 'stacked-bar' || type === 'area' || type === 'line' || type === 'bar') {
160:     return (
161:       <div className="w-full">
162:         {/* Bars Container */}
163:         <div className="flex h-48 items-end justify-between gap-1 border-b border-[var(--border-color)] pb-3">
164:           {visData.map((item, idx) => {
165:             const heightPercent = Math.max(5, (item.value / maxVal) * 100);
166:             const color = getPaletteColor(idx, item.color);
167:             return (
168:               <div
169:                 key={idx}
170:                 onMouseEnter={() => setHoveredIdx(idx)}
171:                 onMouseLeave={() => setHoveredIdx(null)}
172:                 className="group relative flex flex-1 flex-col items-center"
173:               >
174:                 {/* Tooltip Popup on hovered bar */}
175:                 {hoveredIdx === idx && (
176:                   <div className="absolute top-[-3.5rem] z-20 whitespace-nowrap rounded bg-slate-900 px-2.5 py-1.5 text-center text-xs text-white shadow-md pointer-events-none">
177:                     <div className="font-medium text-[10px] text-slate-300">{item.name}</div>
178:                     <div className="font-mono font-bold leading-tight">{formatCurrency(item.value)}</div>
179:                   </div>
180:                 )}
181: 
182:                 {/* Actual vertical bar strip */}
183:                 <div
184:                   className="w-full rounded-t-sm transition-all duration-300 group-hover:brightness-110"
185:                   style={{
186:                     height: `${heightPercent}%`,
187:                     backgroundColor: color,
188:                     opacity: hoveredIdx === null || hoveredIdx === idx ? 1 : 0.6,
189:                   }}
190:                 />
191:               </div>
192:             );
193:           })}
194:         </div>
195: 
196:         {/* X Axis Labels */}
197:         <div className="flex justify-between mt-3 px-1">
198:           {visData.length > 0 && (
199:             <>
200:               <span className="text-[10px] font-semibold text-[var(--text-muted)]">
201:                 {visData[0].name}
202:               </span>
203:               {visData.length > 2 && (
204:                 <span className="text-[10px] font-semibold text-[var(--text-muted)]">
205:                   {visData[Math.floor(visData.length / 2)].name}
206:                 </span>
207:               )}
208:               <span className="text-[10px] font-semibold text-[var(--text-muted)]">
209:                 {visData[visData.length - 1].name}
210:               </span>
211:             </>
212:           )}
213:         </div>
214: 
215:         {/* Legend pills */}
216:         <div className="flex flex-wrap items-center justify-center gap-4 mt-6">
217:           {visData.slice(0, 4).map((item, idx) => (
218:             <div key={idx} className="flex items-center space-x-1.5">
219:               <span className="h-2 w-2 rounded-full" style={{ backgroundColor: getPaletteColor(idx, item.color) }} />
220:               <span className="text-[10px] font-medium text-[var(--text-secondary)]">{item.name}</span>
221:             </div>
222:           ))}
223:         </div>
224:       </div>
225:     );
226:   }
227: 
228:   return null;
229: }

(End of file - total 229 lines)
