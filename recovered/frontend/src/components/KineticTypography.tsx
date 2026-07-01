
1: import React, { useEffect, useRef, useState } from 'react';
2: import gsap from 'gsap';
3: 
4: /**
5:  * KineticHeroH1 - Animates the main headline and accent word sequentially.
6:  * Rule 1: Large headline appears. Start: opacity: 0, translateY: 60px, scale: 1.1. End: opacity: 1, translateY: 0, scale: 1. Duration: 700ms. Easing: power4.out.
7:  * Rule 2: Accent text appears 200ms later. Accent word enters separately.
8:  */
9: interface KineticHeroH1Props {
10:   primaryText: string;
11:   accentText: string;
12:   subText?: string;
13: }
14: 
15: export const KineticHeroH1: React.FC<KineticHeroH1Props> = ({ primaryText, accentText, subText }) => {
16:   const containerRef = useRef<HTMLDivElement>(null);
17:   const titlePartRef = useRef<HTMLSpanElement>(null);
18:   const accentPartRef = useRef<HTMLSpanElement>(null);
19:   const subPartRef = useRef<HTMLSpanElement>(null);
20: 
21:   useEffect(() => {
22:     if (!containerRef.current) return;
23: 
24:     // Reset initial states to avoid any FOUC (Flash of Unstyled Content)
25:     gsap.set([titlePartRef.current, accentPartRef.current, subPartRef.current], {
26:       opacity: 0,
27:       y: 60,
28:       scale: 1.1,
29:     });
30: 
31:     const tl = gsap.timeline({ defaults: { ease: 'power4.out', duration: 0.7 } });
32: 
33:     // Headline entrance
34:     tl.to(titlePartRef.current, {
35:       opacity: 1,
36:       y: 0,
37:       scale: 1,
38:     });
39: 
40:     // Accent text appears 200ms later
41:     tl.to(accentPartRef.current, {
42:       opacity: 1,
43:       y: 0,
44:       scale: 1,
45:     }, '+=0.2');
46: 
47:     if (subText && subPartRef.current) {
48:       tl.to(subPartRef.current, {
49:         opacity: 1,
50:         y: 0,
51:         scale: 1,
52:       }, '+=0.15');
53:     }
54:   }, [primaryText, accentText, subText]);
55: 
56:   return (
57:     <div ref={containerRef} className="flex flex-col select-none">
58:       <h1 className="font-display uppercase text-slate-900 tracking-tighter leading-[0.9] text-[clamp(4rem,10vw,9rem)] font-[800]">
59:         <span ref={titlePartRef} className="inline-block transform-gpu origin-top">
60:           {primaryText}
61:         </span>
62:         <br />
63:         <span ref={accentPartRef} className="inline-block text-[#14B8A6] drop-shadow-[0_0_24px_rgba(20,184,166,0.15)] transform-gpu origin-top">
64:           {accentText}
65:         </span>
66:       </h1>
67:     </div>
68:   );
69: };
70: 
71: /**
72:  * SequentialLinesReveal - Reveals a series of feature listing lines with a stagger.
73:  * Rule 3: Lines reveal sequentially. Each line appears 120ms after the previous line.
74:  */
75: interface SequentialLinesProps {
76:   lines: string[];
77: }
78: 
79: export const SequentialLinesReveal: React.FC<SequentialLinesProps> = ({ lines }) => {
80:   const containerRef = useRef<HTMLDivElement>(null);
81: 
82:   useEffect(() => {
83:     if (!containerRef.current) return;
84: 
85:     const listItems = containerRef.current.querySelectorAll('.seq-reveal-line');
86:     gsap.set(listItems, { opacity: 0, y: 30 });
87: 
88:     const observer = new IntersectionObserver(([entry]) => {
89:       if (entry.isIntersecting) {
90:         gsap.to(listItems, {
91:           opacity: 1,
92:           y: 0,
93:           duration: 0.6,
94:           ease: 'power3.out',
95:           stagger: 0.12, // 120ms sequential stagger
96:         });
97:         observer.unobserve(entry.target);
98:       }
99:     }, { threshold: 0.1 });
100: 
101:     observer.observe(containerRef.current);
102:     return () => observer.disconnect();
103:   }, [lines]);
104: 
105:   return (
106:     <div ref={containerRef} className="space-y-4">
107:       {lines.map((line, idx) => (
108:         <div key={idx} className="seq-reveal-line flex items-center gap-3">
109:           <div className="h-2 w-2 rounded-full bg-[#14B8A6]" />
110:           <span className="font-mono text-sm uppercase tracking-wider text-slate-550 text-slate-500 font-[500]">
111:             {line}
112:           </span>
113:         </div>
114:       ))}
115:     </div>
116:   );
117: };
118: 
119: /**
120:  * RotatingTypography - A rotating text display component for the hero.
121:  * Rule 4: Cycle through statements. Every 4 seconds, fade out y: -20px, swap, and fade in from y: 20px to 0.
122:  */
123: interface RotatingTypographyProps {
124:   items: string[];
125: }
126: 
127: export const RotatingTypography: React.FC<RotatingTypographyProps> = ({ items }) => {
128:   const [index, setIndex] = useState(0);
129:   const textRef = useRef<HTMLDivElement>(null);
130: 
131:   useEffect(() => {
132:     const interval = setInterval(() => {
133:       if (!textRef.current) return;
134: 
135:       // Animate out
136:       gsap.to(textRef.current, {
137:         opacity: 0,
138:         y: -20,
139:         duration: 0.5,
140:         ease: 'power2.inOut',
141:         onComplete: () => {
142:           setIndex((prev) => (prev + 1) % items.length);
143:           // Set initial starting position for animate-in
144:           gsap.set(textRef.current, { y: 20 });
145:           // Animate in
146:           gsap.to(textRef.current, {
147:             opacity: 1,
148:             y: 0,
149:             duration: 0.5,
150:             ease: 'power2.out',
151:           });
152:         }
153:       });
154:     }, 4000);
155: 
156:     return () => clearInterval(interval);
157:   }, [items]);
158: 
159:   return (
160:     <div className="h-[40px] overflow-hidden flex items-center">
161:       <div ref={textRef} className="text-lg md:text-xl font-mono text-[#0F766E] font-bold tracking-wide uppercase">
162:         ⚡ {items[index]}
163:       </div>
164:     </div>
165:   );
166: };
167: 
168: /**
169:  * ScrollRevealSection - Animated section titles.
170:  * Rule 5: Label appears first, then heading line 1, then heading line 2, then description. Stagger delay: 120ms.
171:  */
172: interface ScrollRevealSectionProps {
173:   label: string;
174:   headingLine1: string;
175:   headingLine2: string;
176:   description: string;
177: }
178: 
179: export const ScrollRevealSection: React.FC<ScrollRevealSectionProps> = ({
180:   label,
181:   headingLine1,
182:   headingLine2,
183:   description
184: }) => {
185:   const containerRef = useRef<HTMLDivElement>(null);
186:   const labelRef = useRef<HTMLSpanElement>(null);
187:   const line1Ref = useRef<HTMLHeadingElement>(null);
188:   const line2Ref = useRef<HTMLHeadingElement>(null);
189:   const descRef = useRef<HTMLParagraphElement>(null);
190: 
191:   useEffect(() => {
192:     if (!containerRef.current) return;
193: 
194:     const elements = [labelRef.current, line1Ref.current, line2Ref.current, descRef.current];
195:     gsap.set(elements, { opacity: 0, y: 30 });
196: 
197:     const observer = new IntersectionObserver(([entry]) => {
198:       if (entry.isIntersecting) {
199:         const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.6 } });
200:         tl.to(labelRef.current, { opacity: 1, y: 0 })
201:           .to(line1Ref.current, { opacity: 1, y: 0 }, '+=0.12')
202:           .to(line2Ref.current, { opacity: 1, y: 0 }, '+=0.12')
203:           .to(descRef.current, { opacity: 1, y: 0 }, '+=0.12');
204: 
205:         observer.unobserve(entry.target);
206:       }
207:     }, { threshold: 0.1 });
208: 
209:     observer.observe(containerRef.current);
210:     return () => observer.disconnect();
211:   }, [label, headingLine1, headingLine2, description]);
212: 
213:   return (
214:     <div ref={containerRef} className="flex flex-col space-y-4 max-w-4xl relative">
215:       <span ref={labelRef} className="text-xs uppercase font-bold tracking-[0.2em] text-[#14B8A6] inline-block relative z-10">
216:         {label}
217:       </span>
218:       <div className="relative font-display text-[clamp(2.5rem,5vw,5rem)] font-[700] text-[#0F172A] leading-[1] uppercase tracking-tight">
219:         {/* Subtle blurred teal decorative highlight behind heading text only */}
220:         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] max-w-[500px] h-[140%] -z-10 bg-[radial-gradient(circle,rgba(20,184,166,0.12),transparent_70%)] pointer-events-none filter blur-xl rounded-full" />
221:         <h2 ref={line1Ref} className="relative z-10">{headingLine1}</h2>
222:         <h2 ref={line2Ref} className="relative z-10 text-slate-400">{headingLine2}</h2>
223:       </div>
224:       <p ref={descRef} className="text-slate-500 font-sans max-w-2xl text-[15px] font-medium leading-relaxed relative z-10">
225:         {description}
226:       </p>
227:     </div>
228:   );
229: };
230: 
231: /**
232:  * AnimatedStatNumber - Animate counts from 0.
233:  * Rule 6: Stat number countup in 1 sec. Supports suffixes like '+', '%', or '/'.
234:  */
235: interface AnimatedStatNumberProps {
236:   finalValue: string; // e.g. "30+", "100%", "24/7"
237: }
238: 
239: export const AnimatedStatNumber: React.FC<AnimatedStatNumberProps> = ({ finalValue }) => {
240:   const containerRef = useRef<HTMLDivElement>(null);
241:   const [displayValue, setDisplayValue] = useState('0');
242: 
243:   useEffect(() => {
244:     if (!containerRef.current) return;
245: 
246:     // Parse the numerical portion and non-numerical portion
247:     const match = finalValue.match(/^(\d+)(.*)$/);
248:     if (!match) {
249:       setDisplayValue(finalValue);
250:       return;
251:     }
252: 
253:     const targetNum = parseInt(match[1], 10);
254:     const suffix = match[2];
255: 
256:     const observer = new IntersectionObserver(([entry]) => {
257:       if (entry.isIntersecting) {
258:         const proxy = { val: 0 };
259:         gsap.to(proxy, {
260:           val: targetNum,
261:           duration: 1.0,
262:           ease: 'power2.out',
263:           onUpdate: () => {
264:             setDisplayValue(Math.floor(proxy.val) + suffix);
265:           }
266:         });
267:         observer.unobserve(entry.target);
268:       }
269:     }, { threshold: 0.1 });
270: 
271:     observer.observe(containerRef.current);
272:     return () => observer.disconnect();
273:   }, [finalValue]);
274: 
275:   return (
276:     <div ref={containerRef} className="font-display text-[clamp(3.5rem,7vw,6.5rem)] font-[800] text-[#14B8A6] select-none leading-none tracking-tight">
277:       {displayValue}
278:     </div>
279:   );
280: };
281: 
282: /**
283:  * CTASectionAnimated - Handles Line 1, Line 2, and CTA Button sequence layout.
284:  * Rule 8: Headline split into lines. Line 1 enters, Line 2 enters, Button enters last.
285:  */
286: interface CTASectionAnimatedProps {
287:   label: string;
288:   line1: string;
289:   line2: string;
290:   description: string;
291:   onButtonClick: () => void;
292:   onSecondButtonClick?: () => void;
293:   buttonText: string;
294:   secondButtonText?: string;
295: }
296: 
297: export const CTASectionAnimated: React.FC<CTASectionAnimatedProps> = ({
298:   label,
299:   line1,
300:   line2,
301:   description,
302:   onButtonClick,
303:   onSecondButtonClick,
304:   buttonText,
305:   secondButtonText
306: }) => {
307:   const containerRef = useRef<HTMLDivElement>(null);
308:   const labelRef = useRef<HTMLSpanElement>(null);
309:   const line1Ref = useRef<HTMLHeadingElement>(null);
310:   const line2Ref = useRef<HTMLHeadingElement>(null);
311:   const descRef = useRef<HTMLParagraphElement>(null);
312:   const btnGroupRef = useRef<HTMLDivElement>(null);
313: 
314:   useEffect(() => {
315:     if (!containerRef.current) return;
316: 
317:     gsap.set([labelRef.current, line1Ref.current, line2Ref.current, descRef.current, btnGroupRef.current], {
318:       opacity: 0,
319:       y: 40,
320:     });
321: 
322:     const observer = new IntersectionObserver(([entry]) => {
323:       if (entry.isIntersecting) {
324:         const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.6 } });
325:         tl.to(labelRef.current, { opacity: 1, y: 0 })
326:           .to(line1Ref.current, { opacity: 1, y: 0 }, '+=0.12')
327:           .to(line2Ref.current, { opacity: 1, y: 0 }, '+=0.12')
328:           .to(descRef.current, { opacity: 1, y: 0 }, '+=0.12')
329:           .to(btnGroupRef.current, { opacity: 1, y: 0 }, '+=0.12');
330: 
331:         observer.unobserve(entry.target);
332:       }
333:     }, { threshold: 0.1 });
334: 
335:     observer.observe(containerRef.current);
336:     return () => observer.disconnect();
337:   }, [label, line1, line2]);
338: 
339:   return (
340:     <div ref={containerRef} className="max-w-4xl mx-auto bg-white border border-[#E5E7EB] text-[#0F172A] rounded-[2.5rem] p-8 md:p-16 relative overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.04)] select-none">
341:       {/* Decorative Blur Backgrounds */}
342:       <div className="absolute -right-10 -top-10 w-48 h-48 bg-[#14B8A6]/5 rounded-full blur-2xl pointer-events-none" />
343:       <div className="absolute -left-10 -bottom-10 w-48 h-48 bg-[#14B8A6]/5 rounded-full blur-2xl pointer-events-none" />
344:       
345:       <div className="relative z-10 text-center flex flex-col items-center">
346:         <span ref={labelRef} className="text-xs font-bold text-[#14B8A6] tracking-[0.2em] uppercase block mb-4">
347:           {label}
348:         </span>
349:         
350:         <h2 className="font-display text-[clamp(2rem,6vw,4.5rem)] font-[800] tracking-tighter leading-[0.95] text-[#0F172A] uppercase max-w-3xl mb-4">
351:           <div ref={line1Ref} className="transform-gpu">{line1}</div>
352:           <div ref={line2Ref} className="text-slate-400 transform-gpu">{line2}</div>
353:         </h2>
354:  
355:         <p ref={descRef} className="text-[#64748B] font-sans max-w-2xl text-[14px] leading-relaxed mb-8 opacity-90 font-medium font-sans">
356:           {description}
357:         </p>
358: 
359:         <div ref={btnGroupRef} className="flex flex-col sm:flex-row gap-4 justify-center w-full max-w-md">
360:           <button
361:             onClick={onButtonClick}
362:             className="w-full bg-[#14B8A6] hover:bg-[#0F766E] border border-transparent text-white font-extrabold text-xs uppercase tracking-widest px-8 py-4 rounded-xl select-none cursor-pointer duration-300 shadow-md transform active:scale-95 transition-all"
363:           >
364:             {buttonText} &rarr;
365:           </button>
366:           
367:           {secondButtonText && onSecondButtonClick && (
368:             <button
369:               onClick={onSecondButtonClick}
370:               className="w-full bg-white hover:bg-slate-50 border border-slate-205 border-slate-200 text-slate-700 hover:text-slate-900 font-extrabold text-xs uppercase tracking-widest px-8 py-4 rounded-xl select-none cursor-pointer duration-300 transform active:scale-95 transition-all"
371:             >
372:               {secondButtonText} &rarr;
373:             </button>
374:           )}
375:         </div>
376:       </div>
377:     </div>
378:   );
379: };

(End of file - total 379 lines)
