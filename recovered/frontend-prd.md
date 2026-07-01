
1: # FinCalc Pro — Frontend PRD
2: **Version:** 1.0  
3: **Date:** June 2026  
4: **Author:** Alif  
5: **Status:** Ready for Development  
6: **Stack:** HTML5 + CSS3 + Vanilla JavaScript + Chart.js (CDN)  
7: **Hosting:** Vercel (Static)
8: 
9: ---
10: 
11: ## Table of Contents
12: 
13: 1. [Design System](#1-design-system)
14: 2. [Global Layout & Components](#2-global-layout--components)
15: 3. [Page Inventory](#3-page-inventory)
16: 4. [Homepage — index.html](#4-homepage--indexhtml)
17: 5. [Tool Page Template — Every Calculator](#5-tool-page-template--every-calculator)
18: 6. [All 30 Calculator Pages — Individual Specs](#6-all-30-calculator-pages--individual-specs)
19: 7. [Static Pages](#7-static-pages)
20: 8. [Admin Panel](#8-admin-panel)
21: 9. [Multi-Currency System](#9-multi-currency-system)
22: 10. [Chart.js Specifications](#10-chartjs-specifications)
23: 11. [JavaScript Architecture](#11-javascript-architecture)
24: 12. [SEO & Schema Markup — Per Page](#12-seo--schema-markup--per-page)
25: 13. [AdSense Integration](#13-adsense-integration)
26: 14. [Responsive Breakpoints](#14-responsive-breakpoints)
27: 15. [Accessibility Requirements](#15-accessibility-requirements)
28: 16. [Performance Rules](#16-performance-rules)
29: 17. [File Structure](#17-file-structure)
30: 
31: ---
32: 
33: ## 1. Design System
34: 
35: ### 1.1 Brand Identity
36: 
37: **FinCalc Pro** is a professional finance tool platform targeting English-speaking users globally. The visual language must communicate: *precision, trust, clarity*. The design is clean and data-forward — not flashy — because users are here to work with numbers, not be dazzled.
38: 
39: **Personality:** Trustworthy, fast, no-nonsense. Like a Bloomberg terminal that anyone can use.
40: 
41: ---
42: 
43: ### 1.2 Color Palette
44: 
45: | Token | Hex | Usage |
46: |---|---|---|
47: | `--color-primary` | `#1B5E20` | Header, footer, primary buttons, active nav |
48: | `--color-accent` | `#43A047` | CTAs, primary result card BG, links hover, range slider thumb |
49: | `--color-accent-light` | `#E8F5E9` | Accent tint for hover states, selected category pills |
50: | `--color-accent-dark` | `#2E7D32` | Pressed/active button state |
51: | `--color-danger` | `#E53935` | Interest amounts, warning states, validation errors |
52: | `--color-danger-light` | `#FFEBEE` | Error field background |
53: | `--color-warning` | `#F9A825` | PMI warning, high debt-to-income alerts |
54: | `--color-success` | `#43A047` | Positive result indicators |
55: | `--color-bg` | `#F5F5F5` | Page background |
56: | `--color-surface` | `#FAFAFA` | Slightly lifted surface (sidebar, subtle sections) |
57: | `--color-card` | `#FFFFFF` | Card, input, modal background |
58: | `--color-text` | `#212121` | Primary body text |
59: | `--color-text-secondary` | `#424242` | Sub-headings, table body |
60: | `--color-muted` | `#757575` | Labels, placeholder, meta text |
61: | `--color-muted-light` | `#9E9E9E` | Disabled state |
62: | `--color-border` | `#E0E0E0` | Input borders, dividers, table borders |
63: | `--color-border-focus` | `#43A047` | Focused input border |
64: | `--color-shadow` | `rgba(0,0,0,0.08)` | Card shadow |
65: | `--color-shadow-lg` | `rgba(0,0,0,0.15)` | Elevated card / modal shadow |
66: | `--color-header-bg` | `#1B5E20` | Site header background |
67: | `--color-footer-bg` | `#1A1A2E` | Site footer — deep navy, not green |
68: | `--color-footer-text` | `#B0BEC5` | Footer body text |
69: | `--color-overlay` | `rgba(0,0,0,0.5)` | Modal overlay |
70: 
71: **Dark Mode Colors (Class: `.dark-mode` on `<html>`):**
72: 
73: | Token | Dark Mode Value |
74: |---|---|
75: | `--color-bg` | `#121212` |
76: | `--color-surface` | `#1E1E1E` |
77: | `--color-card` | `#252525` |
78: | `--color-text` | `#E0E0E0` |
79: | `--color-text-secondary` | `#BDBDBD` |
80: | `--color-muted` | `#9E9E9E` |
81: | `--color-border` | `#333333` |
82: | `--color-shadow` | `rgba(0,0,0,0.3)` |
83: 
84: ---
85: 
86: ### 1.3 Typography
87: 
88: No external fonts — system stack only for maximum page speed.
89: 
90: ```css
91: --font-family-base: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
92: --font-family-mono: 'SF Mono', 'Fira Code', 'Consolas', monospace; /* Amortization table numbers */
93: ```
94: 
95: **Type Scale:**
96: 
97: | Token | Value | Usage |
98: |---|---|---|
99: | `--text-xs` | `0.75rem / 12px` | Fine print, table footnotes |
100: | `--text-sm` | `0.875rem / 14px` | Labels, badges, table data |
101: | `--text-base` | `1rem / 16px` | Body text, input values |
102: | `--text-lg` | `1.125rem / 18px` | Card subtitles, form field descriptions |
103: | `--text-xl` | `1.25rem / 20px` | Section sub-headings |
104: | `--text-2xl` | `1.5rem / 24px` | H2, H3 |
105: | `--text-3xl` | `1.875rem / 30px` | Page H1 (mobile) |
106: | `--text-4xl` | `2.25rem / 36px` | Page H1 (desktop) |
107: | `--text-result` | `2.5rem / 40px` | Primary result number |
108: | `--text-result-lg` | `3rem / 48px` | Hero result number (mortgage, retirement) |
109: 
110: **Font Weights:**
111: 
112: | Token | Value | Usage |
113: |---|---|---|
114: | `--font-normal` | `400` | Body, labels |
115: | `--font-medium` | `500` | Input values, table headers |
116: | `--font-semibold` | `600` | Card titles, button text |
117: | `--font-bold` | `700` | H1, result numbers, CTAs |
118: 
119: **Numeric Rendering:**
120: ```css
121: font-variant-numeric: tabular-nums; /* All number displays — prevents layout shift */
122: font-feature-settings: "tnum";
123: ```
124: 
125: ---
126: 
127: ### 1.4 Spacing Scale
128: 
129: ```css
130: --space-1:   4px
131: --space-2:   8px
132: --space-3:  12px
133: --space-4:  16px
134: --space-5:  20px
135: --space-6:  24px
136: --space-8:  32px
137: --space-10: 40px
138: --space-12: 48px
139: --space-16: 64px
140: --space-20: 80px
141: ```
142: 
143: ---
144: 
145: ### 1.5 Border Radius & Shadows
146: 
147: ```css
148: --radius-sm:   6px    /* Inputs, badges, small elements */
149: --radius-md:   10px   /* Buttons */
150: --radius-card: 14px   /* Cards */
151: --radius-lg:   20px   /* Hero cards, modals */
152: --radius-pill: 999px  /* Pills, tags */
153: 
154: --shadow-sm:   0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
155: --shadow-card: 0 2px 12px rgba(0,0,0,0.08);
156: --shadow-lg:   0 8px 30px rgba(0,0,0,0.12);
157: --shadow-focus: 0 0 0 3px rgba(67,160,71,0.25); /* Green focus ring */
158: ```
159: 
160: ---
161: 
162: ### 1.6 Transitions
163: 
164: ```css
165: --transition-fast:   0.15s ease;
166: --transition-base:   0.2s ease;
167: --transition-slow:   0.35s ease;
168: --transition-spring: cubic-bezier(0.34, 1.56, 0.64, 1); /* Hover lift */
169: ```
170: 
171: ---
172: 
173: ## 2. Global Layout & Components
174: 
175: ### 2.1 Site Header (`.site-header`)
176: 
177: **Sticky** — `position: sticky; top: 0; z-index: 100`  
178: **Height:** 64px desktop, 56px mobile  
179: **Background:** `var(--color-primary)` with subtle bottom shadow on scroll
180: 
181: ```
182: ┌──────────────────────────────────────────────────────────────────┐
183: │  🟢 FinCalc Pro         [Tools ▾]  [About]  [🌐 USD ▾]  [🌙]   │
184: └──────────────────────────────────────────────────────────────────┘
185: ```
186: 
187: **Left:** Logo — SVG icon + "FinCalc Pro" wordmark. Logo links to `/index.html`.  
188: **Center (desktop):** Navigation links — `Tools` (dropdown), `About`, `Privacy Policy`, `Contact`  
189: **Right:** Currency selector dropdown + Dark/Light mode toggle button
190: 
191: **Mobile:** Hamburger menu (☰) replaces center nav. Tapping opens fullscreen slide-in menu.  
192: **Logo text:** `FinCalc Pro` — white, `--font-bold`, 20px
193: 
194: **Tools Mega Dropdown (desktop only):**
195: ```
196: ┌──────────────────────────────────────────────────────┐
197: │  🔵 Basic          🟢 Investment    🟡 Loan           │
198: │  Tip Calculator    Compound Int.    EMI Calculator     │
199: │  Sales Tax         Investment       Mortgage           │
200: │  Discount          Savings          Auto Loan          │
201: │  Percentage        Retirement       Personal Loan      │
202: │  Simple Interest   401K             Student Loan       │
203: │  VAT               ROI              Credit Card        │
204: │  Salary            Break Even       Amortization       │
205: │                                                        │
206: │  🔴 Mortgage       🟠 Tax           🟣 Other           │
207: │  Mortgage Calc     Income Tax       Currency Conv.     │
208: │  Mortgage Payoff   Take Home Pay    Debt Payoff        │
209: │                    Self Emp. Tax    Interest Rate      │
210: │                    Capital Gains    Inflation Calc     │
211: └──────────────────────────────────────────────────────┘
212: ```
213: 
214: **Currency Selector (in header):**
215: - Dropdown with flag emoji + currency code
216: - Selecting a currency sets `window.SELECTED_CURRENCY` and triggers `updateAllCurrencyDisplays()`
217: - Persisted to `localStorage` key `fc_currency`
218: - Default: USD `$`
219: 
220: ---
221: 
222: ### 2.2 Site Footer (`.site-footer`)
223: 
224: **Background:** `var(--color-footer-bg)` (`#1A1A2E` — deep navy)  
225: **Text:** `var(--color-footer-text)`
226: 
227: ```
228: ┌──────────────────────────────────────────────────────────────────┐
229: │  🟢 FinCalc Pro                                                   │
230: │  Free online finance calculators — precise, fast, no signup.     │
231: │                                                                   │
232: │  TOOLS              COMPANY           LEGAL                       │
233: │  All Calculators    About Us          Privacy Policy              │
234: │  Basic Tools        Contact           Terms of Use                │
235: │  Investment Tools   Advertise         Cookie Policy               │
236: │  Loan Tools                                                       │
237: │  Tax Tools                                                        │
238: │  Mortgage Tools                                                   │
239: │                                                                   │
240: │  ──────────────────────────────────────────────────────────────  │
241: │  © 2026 FinCalc Pro · All calculations are estimates only         │
242: │  Not financial advice · Built with ❤️ for everyone               │
243: └──────────────────────────────────────────────────────────────────┘
244: ```
245: 
246: ---
247: 
248: ### 2.3 Component: Calculator Card (`.calculator-card`)
249: 
250: Used on tool pages to wrap the entire input + result area.
251: 
252: ```css
253: .calculator-card {
254:   background: var(--color-card);
255:   border-radius: var(--radius-card);
256:   box-shadow: var(--shadow-card);
257:   padding: var(--space-8);
258:   border: 1px solid var(--color-border);
259: }
260: ```
261: 
262: ---
263: 
264: ### 2.4 Component: Input Group (`.input-group`)
265: 
266: **Every input must have a paired range slider.** They sync in real-time via `oninput`.
267: 
268: ```
269: ┌──────────────────────────────────────────────┐
270: │  Loan Amount                    [💰 USD ▾]   │
271: │  ┌──────────────────────────────────────┐    │
272: │  │  $ 500,000                           │    │
273: │  └──────────────────────────────────────┘    │
274: │  ●────────────────────────────○              │
275: │  $10K                               $5M      │
276: └──────────────────────────────────────────────┘
277: ```
278: 
279: ```css
280: /* Input field */
281: .input-group input[type="number"] {
282:   width: 100%;
283:   padding: 12px 16px;
284:   font-size: var(--text-lg);
285:   font-weight: var(--font-medium);
286:   border: 2px solid var(--color-border);
287:   border-radius: var(--radius-sm);
288:   background: var(--color-card);
289:   color: var(--color-text);
290:   font-variant-numeric: tabular-nums;
291:   transition: border-color var(--transition-fast);
292: }
293: 
294: .input-group input[type="number"]:focus {
295:   border-color: var(--color-border-focus);
296:   box-shadow: var(--shadow-focus);
297:   outline: none;
298: }
299: 
300: /* Range slider — custom styled */
301: .input-group input[type="range"] {
302:   width: 100%;
303:   height: 6px;
304:   accent-color: var(--color-accent);
305:   cursor: pointer;
306: }
307: ```
308: 
309: **Currency prefix inside input:**  
310: When a currency field is active, show currency symbol as an inline prefix badge inside the input, not as a separate element.
311: 
312: ---
313: 
314: ### 2.5 Component: Result Cards Grid (`.result-cards`)
315: 
316: 3-column grid on desktop, 1-column on mobile.
317: 
318: ```
319: ┌─────────────────┬──────────────────┬─────────────────┐
320: │  Monthly EMI    │  Total Interest  │  Total Payment  │
321: │  ──────────     │  ──────────      │  ──────────     │
322: │  $10,234        │  $114,040        │  $614,040       │
323: │  [PRIMARY]      │  [DANGER]        │  [NEUTRAL]      │
324: └─────────────────┴──────────────────┴─────────────────┘
325: ```
326: 
327: **Primary card:** `background: var(--color-accent)` — white text, large number  
328: **Danger card:** `background: var(--color-danger-light)` — red number text  
329: **Neutral card:** `background: var(--color-surface)` — standard text color  
330: 
331: ```css
332: .result-card {
333:   padding: var(--space-6);
334:   border-radius: var(--radius-card);
335:   text-align: center;
336: }
337: .result-card .result-label {
338:   font-size: var(--text-sm);
339:   font-weight: var(--font-medium);
340:   text-transform: uppercase;
341:   letter-spacing: 0.05em;
342:   opacity: 0.8;
343: }
344: .result-card .result-value {
345:   font-size: var(--text-result);
346:   font-weight: var(--font-bold);
347:   font-variant-numeric: tabular-nums;
348:   line-height: 1.1;
349:   margin-top: var(--space-2);
350: }
351: .result-card.primary {
352:   background: var(--color-accent);
353:   color: white;
354: }
355: .result-card.danger { background: var(--color-danger-light); }
356: .result-card.danger .result-value { color: var(--color-danger); }
357: ```
358: 
359: ---
360: 
361: ### 2.6 Component: Ad Slot (`.ad-slot`)
362: 
363: ```css
364: .ad-slot {
365:   width: 100%;
366:   min-height: 90px;
367:   background: var(--color-surface);
368:   border: 1px dashed var(--color-border);
369:   border-radius: var(--radius-sm);
370:   display: flex;
371:   align-items: center;
372:   justify-content: center;
373:   margin: var(--space-8) 0;
374:   overflow: hidden;
375: }
376: /* Remove dashed border once AdSense fills the slot */
377: .ad-slot:has(ins.adsbygoogle[data-ad-status="filled"]) {
378:   border: none;
379:   background: transparent;
380: }
381: ```
382: 
383: ---
384: 
385: ### 2.7 Component: FAQ Accordion (`.faq-item`)
386: 
387: Uses native `<details>` + `<summary>` for SEO-friendly expansion.
388: 
389: ```css
390: .faq-item {
391:   border: 1px solid var(--color-border);
392:   border-radius: var(--radius-sm);
393:   margin-bottom: var(--space-3);
394:   overflow: hidden;
395: }
396: .faq-item summary {
397:   padding: var(--space-4) var(--space-5);
398:   font-weight: var(--font-semibold);
399:   cursor: pointer;
400:   list-style: none;
401:   display: flex;
402:   justify-content: space-between;
403:   align-items: center;
404:   background: var(--color-card);
405:   color: var(--color-text);
406: }
407: .faq-item summary::after {
408:   content: '+';
409:   font-size: var(--text-xl);
410:   color: var(--color-accent);
411:   transition: transform var(--transition-base);
412: }
413: .faq-item[open] summary::after {
414:   transform: rotate(45deg);
415: }
416: .faq-item .faq-answer {
417:   padding: var(--space-4) var(--space-5);
418:   background: var(--color-surface);
419:   color: var(--color-text-secondary);
420:   line-height: 1.7;
421:   border-top: 1px solid var(--color-border);
422: }
423: ```
424: 
425: ---
426: 
427: ### 2.8 Component: Related Tool Card (`.tool-card`)
428: 
429: ```css
430: .tool-card {
431:   display: flex;
432:   align-items: center;
433:   gap: var(--space-4);
434:   padding: var(--space-4) var(--space-5);
435:   background: var(--color-card);
436:   border: 1px solid var(--color-border);
437:   border-radius: var(--radius-card);
438:   text-decoration: none;
439:   color: var(--color-text);
440:   transition: transform var(--transition-spring), box-shadow var(--transition-base),
441:               border-color var(--transition-base);
442: }
443: .tool-card:hover {
444:   transform: translateY(-3px);
445:   box-shadow: var(--shadow-lg);
446:   border-color: var(--color-accent);
447: }
448: .tool-card .tool-icon {
449:   font-size: 2rem;
450:   width: 48px;
451:   height: 48px;
452:   display: flex;
453:   align-items: center;
454:   justify-content: center;
455:   background: var(--color-accent-light);
456:   border-radius: var(--radius-md);
457:   flex-shrink: 0;
458: }
459: ```
460: 
461: ---
462: 
463: ### 2.9 Component: Toast Notification (`.toast`)
464: 
465: For copy-to-clipboard, calculation saved, subscription success.
466: 
467: ```css
468: .toast {
469:   position: fixed;
470:   bottom: var(--space-6);
471:   right: var(--space-6);
472:   padding: var(--space-4) var(--space-6);
473:   background: var(--color-primary);
474:   color: white;
475:   border-radius: var(--radius-md);
476:   font-weight: var(--font-semibold);
477:   box-shadow: var(--shadow-lg);
478:   z-index: 9999;
479:   transform: translateY(100px);
480:   opacity: 0;
481:   transition: all var(--transition-slow);
482: }
483: .toast.show {
484:   transform: translateY(0);
485:   opacity: 1;
486: }
487: ```
488: 
489: ---
490: 
491: ### 2.10 Component: Currency Selector (`.currency-selector`)
492: 
493: Used in header AND on each tool's input fields.
494: 
495: ```html
496: <div class="currency-selector">
497:   <button class="currency-btn" id="currencyToggle">
498:     <span class="currency-flag">🇺🇸</span>
499:     <span class="currency-code">USD</span>
500:     <span class="currency-symbol">$</span>
501:     <svg class="chevron">...</svg>
502:   </button>
503:   <div class="currency-dropdown" id="currencyDropdown">
504:     <input type="search" class="currency-search" placeholder="Search currency...">
505:     <div class="currency-list">
506:       <!-- Populated by JS from SUPPORTED_CURRENCIES -->
507:     </div>
508:   </div>
509: </div>
510: ```
511: 
512: ---
513: 
514: ## 3. Page Inventory
515: 
516: | # | File | Type | Notes |
517: |---|---|---|---|
518: | 1 | `index.html` | Homepage | All 30 tools listed |
519: | 2 | `about.html` | Static | AdSense requirement |
520: | 3 | `privacy-policy.html` | Static | AdSense requirement |
521: | 4 | `contact.html` | Static | AdSense requirement, form to backend |
522: | 5 | `tools/tip-calculator.html` | Tool | Tier 1 |
523: | 6 | `tools/sales-tax-calculator.html` | Tool | Tier 1 |
524: | 7 | `tools/discount-calculator.html` | Tool | Tier 1 |
525: | 8 | `tools/percentage-calculator.html` | Tool | Tier 1 |
526: | 9 | `tools/simple-interest-calculator.html` | Tool | Tier 1 |
527: | 10 | `tools/vat-calculator.html` | Tool | Tier 1 |
528: | 11 | `tools/salary-calculator.html` | Tool | Tier 1 |
529: | 12 | `tools/loan-emi-calculator.html` | Tool | Tier 2 |
530: | 13 | `tools/compound-interest-calculator.html` | Tool | Tier 2 |
531: | 14 | `tools/investment-calculator.html` | Tool | Tier 2 |
532: | 15 | `tools/savings-calculator.html` | Tool | Tier 2 |
533: | 16 | `tools/retirement-calculator.html` | Tool | Tier 2 |
534: | 17 | `tools/401k-calculator.html` | Tool | Tier 2 |
535: | 18 | `tools/roi-calculator.html` | Tool | Tier 2 |
536: | 19 | `tools/break-even-calculator.html` | Tool | Tier 2 |
537: | 20 | `tools/auto-loan-calculator.html` | Tool | Tier 3 |
538: | 21 | `tools/personal-loan-calculator.html` | Tool | Tier 3 |
539: | 22 | `tools/student-loan-calculator.html` | Tool | Tier 3 |
540: | 23 | `tools/credit-card-payoff-calculator.html` | Tool | Tier 3 |
541: | 24 | `tools/mortgage-payoff-calculator.html` | Tool | Tier 3 |
542: | 25 | `tools/amortization-calculator.html` | Tool | Tier 3 |
543: | 26 | `tools/mortgage-calculator.html` | Tool | Tier 3 — Most Important |
544: | 27 | `tools/income-tax-calculator.html` | Tool | Tier 4 |
545: | 28 | `tools/take-home-pay-calculator.html` | Tool | Tier 4 |
546: | 29 | `tools/self-employment-tax-calculator.html` | Tool | Tier 4 |
547: | 30 | `tools/capital-gains-tax-calculator.html` | Tool | Tier 4 |
548: | 31 | `tools/currency-converter.html` | Tool | Tier 4, API-powered |
549: | 32 | `tools/debt-payoff-calculator.html` | Tool | Tier 4 |
550: | 33 | `tools/interest-rate-calculator.html` | Tool | Tier 4 |
551: | 34 | `tools/inflation-calculator.html` | Tool | Tier 4, API-powered |
552: | 35 | `admin/index.html` | Admin | Login page |
553: | 36 | `admin/dashboard.html` | Admin | Analytics dashboard |
554: 
555: ---
556: 
557: ## 4. Homepage — `index.html`
558: 
559: ### 4.1 Page Structure
560: 
561: ```
562: [HEAD]
563:   - Title: "Free Finance Calculators — Mortgage, Loan, Tax & More | FinCalc Pro"
564:   - Meta description: "30 free online finance calculators. Calculate mortgage payments,
565:     loan EMI, income tax, investment returns & more. Instant results, no signup needed."
566:   - Canonical: https://yourdomain.com/
567:   - OG tags, WebSite schema
568: 
569: [BODY]
570:   1. HEADER (sticky)
571:   2. HERO SECTION
572:   3. CATEGORY FILTER PILLS
573:   4. TOOLS GRID (30 cards)
574:   5. AD SLOT (between grid sections)
575:   6. WHY FINCALC PRO SECTION
576:   7. POPULAR TOOLS SECTION (Top 5 by traffic)
577:   8. NEWSLETTER SIGNUP SECTION
578:   9. FOOTER
579: ```
580: 
581: ---
582: 
583: ### 4.2 Hero Section
584: 
585: ```
586: ┌──────────────────────────────────────────────────────────────────┐
587: │                                                                  │
588: │   Free Finance Calculators                                       │
589: │   Built for Clarity, Not Complexity                              │
590: │                                                                  │
591: │   30 free tools — loan, mortgage, tax, investment.               │
592: │   Instant results. No signup. No ads blocking your answer.       │
593: │                                                                  │
594: │   [🔍 Search calculators...]                                     │
595: │                                                                  │
596: │   ──────────────────────────────────────────────────────         │
597: │   30 Free Tools    •    0 Signup Required    •    100% Free      │
598: │                                                                  │
599: └──────────────────────────────────────────────────────────────────┘
600: ```
601: 
602: **Background:** Subtle diagonal lines pattern (CSS only — `background-image: repeating-linear-gradient(...)`) over `var(--color-primary)` — no images.  
603: **Search bar:** Full-width on mobile, 600px max on desktop. Real-time JS filter on the tools grid below.  
604: **Stats row:** Counter-animated on first scroll into view.
605: 
606: ---
607: 
608: ### 4.3 Category Filter Pills
609: 
610: Sticky below hero on scroll. Tabs filter the tool grid.
611: 
612: ```
613: [All (30)]  [Basic (7)]  [Investment (8)]  [Loan (7)]  [Mortgage (3)]  [Tax (5)]
614: ```
615: 
616: **Active state:** `background: var(--color-accent)`, white text  
617: **Inactive:** `background: var(--color-card)`, border  
618: 
619: ---
620: 
621: ### 4.4 Tools Grid
622: 
623: **Layout:** 3 columns (desktop) → 2 columns (tablet) → 1 column (mobile)  
624: **Each card:**
625: 
626: ```
627: ┌──────────────────────────────────────┐
628: │  🏦                    [LOAN] pill   │
629: │                                      │
630: │  Loan EMI Calculator                 │
631: │  Calculate monthly EMI for any       │
632: │  loan. Includes amortization table.  │
633: │                                      │
634: │  600K+ searches/mo  •  $3.50 CPC    │
635: │                                      │
636: │  [Calculate Now →]                   │
637: └──────────────────────────────────────┘
638: ```
639: 
640: **CPC and search volume** are internal data — **DO NOT show on the live homepage**. Only the tool icon, name, short description, and CTA button are visible to users.
641: 
642: ```css
643: .home-tool-card {
644:   background: var(--color-card);
645:   border: 1px solid var(--color-border);
646:   border-radius: var(--radius-card);
647:   padding: var(--space-6);
648:   display: flex;
649:   flex-direction: column;
650:   gap: var(--space-3);
651:   transition: transform var(--transition-spring), box-shadow var(--transition-base);
652:   position: relative;
653:   overflow: hidden;
654: }
655: .home-tool-card:hover {
656:   transform: translateY(-4px);
657:   box-shadow: var(--shadow-lg);
658: }
659: /* Accent left border on hover */
660: .home-tool-card::before {
661:   content: '';
662:   position: absolute;
663:   left: 0; top: 0; bottom: 0;
664:   width: 4px;
665:   background: var(--color-accent);
666:   transform: scaleY(0);
667:   transition: transform var(--transition-base);
668: }
669: .home-tool-card:hover::before { transform: scaleY(1); }
670: 
671: .home-tool-card .category-pill {
672:   display: inline-block;
673:   padding: 2px 10px;
674:   border-radius: var(--radius-pill);
675:   font-size: var(--text-xs);
676:   font-weight: var(--font-semibold);
677:   text-transform: uppercase;
678:   letter-spacing: 0.04em;
679: }
680: /* Category colors */
681: .pill-basic      { background: #E3F2FD; color: #1565C0; }
682: .pill-investment { background: #E8F5E9; color: #2E7D32; }
683: .pill-loan       { background: #FFF3E0; color: #E65100; }
684: .pill-mortgage   { background: #F3E5F5; color: #6A1B9A; }
685: .pill-tax        { background: #FCE4EC; color: #B71C1C; }
686: ```
687: 
688: ---
689: 
690: ### 4.5 Homepage JSON-LD Schema
691: 
692: ```json
693: {
694:   "@context": "https://schema.org",
695:   "@type": "WebSite",
696:   "name": "FinCalc Pro",
697:   "url": "https://yourdomain.com",
698:   "description": "30 free online finance calculators",
699:   "potentialAction": {
700:     "@type": "SearchAction",
701:     "target": "https://yourdomain.com/?q={search_term_string}",
702:     "query-input": "required name=search_term_string"
703:   }
704: }
705: ```
706: 
707: ---
708: 
709: ## 5. Tool Page Template — Every Calculator
710: 
711: ### 5.1 Full HTML Structure (Required for ALL 30 Pages)
712: 
713: ```html
714: <!DOCTYPE html>
715: <html lang="en">
716: <head>
717:   <meta charset="UTF-8">
718:   <meta name="viewport" content="width=device-width, initial-scale=1.0">
719:   
720:   <!-- Page Identity Config — CHANGE THESE PER PAGE -->
721:   <script>
722:     window.TOOL_ID      = 'loan-emi-calculator';
723:     window.BACKEND_URL  = 'https://your-backend.railway.app';
724:     window.PAGE_TITLE   = 'Free Loan EMI Calculator';
725:   </script>
726:   
727:   <!-- SEO — CHANGE THESE PER PAGE -->
728:   <title>Free Loan EMI Calculator | Calculate Monthly EMI Instantly | FinCalc Pro</title>
729:   <meta name="description" content="Free EMI calculator — enter loan amount, interest rate & tenure for instant EMI. Includes amortization table and pie chart. No signup needed.">
730:   <link rel="canonical" href="https://yourdomain.com/tools/loan-emi-calculator">
731:   
732:   <!-- Open Graph -->
733:   <meta property="og:title"       content="Free Loan EMI Calculator | FinCalc Pro">
734:   <meta property="og:description" content="Calculate monthly EMI instantly — free, no signup.">
735:   <meta property="og:image"       content="https://yourdomain.com/assets/images/og-image.png">
736:   <meta property="og:url"         content="https://yourdomain.com/tools/loan-emi-calculator">
737:   <meta property="og:type"        content="website">
738:   
739:   <!-- Twitter Card -->
740:   <meta name="twitter:card"        content="summary_large_image">
741:   <meta name="twitter:title"       content="Free Loan EMI Calculator | FinCalc Pro">
742:   <meta name="twitter:description" content="Calculate monthly EMI instantly.">
743:   <meta name="twitter:image"       content="https://yourdomain.com/assets/images/og-image.png">
744:   
745:   <!-- Schema: WebApplication -->
746:   <script type="application/ld+json">
747:   {
748:     "@context": "https://schema.org",
749:     "@type": "WebApplication",
750:     "name": "Free Loan EMI Calculator",
751:     "url": "https://yourdomain.com/tools/loan-emi-calculator",
752:     "description": "Calculate monthly EMI for any loan instantly",
753:     "applicationCategory": "FinanceApplication",
754:     "operatingSystem": "Web Browser",
755:     "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
756:   }
757:   </script>
758:   
759:   <!-- Schema: FAQPage -->
760:   <script type="application/ld+json">
761:   {
762:     "@context": "https://schema.org",
763:     "@type": "FAQPage",
764:     "mainEntity": [
765:       {
766:         "@type": "Question",
767:         "name": "What is EMI?",
768:         "acceptedAnswer": {
769:           "@type": "Answer",
770:           "text": "EMI (Equated Monthly Installment) is a fixed monthly payment made to a lender to repay a loan over a set period."
771:         }
772:       }
773:       // ... 5 more Q&As
774:     ]
775:   }
776:   </script>
777:   
778:   <link rel="stylesheet" href="../css/style.css">
779:   <link rel="stylesheet" href="../css/tool.css">
780:   <link rel="icon" href="../assets/images/favicon.ico">
781: </head>
782: 
783: <body>
784: 
785:   <!-- 1. STICKY HEADER -->
786:   <header class="site-header" id="siteHeader">
787:     <!-- Logo, nav, currency selector, dark mode toggle -->
788:   </header>
789: 
790:   <!-- 2. BREADCRUMB -->
791:   <nav class="breadcrumb" aria-label="Breadcrumb">
792:     <ol>
793:       <li><a href="../index.html">Home</a></li>
794:       <li><span aria-current="page">Loan EMI Calculator</span></li>
795:     </ol>
796:   </nav>
797: 
798:   <main class="tool-main">
799: 
800:     <!-- 3. PAGE HERO -->
801:     <section class="tool-hero">
802:       <div class="container">
803:         <span class="tool-category-badge">Loan Calculator</span>
804:         <h1>Free Loan EMI Calculator</h1>
805:         <p class="tool-subtitle">Enter your loan details below for instant EMI calculation with full amortization breakdown.</p>
806:         <div class="tool-meta">
807:           <span>⚡ Real-time results</span>
808:           <span>📊 Chart & table included</span>
809:           <span>🔒 No signup needed</span>
810:         </div>
811:       </div>
812:     </section>
813: 
814:     <div class="container tool-layout">
815: 
816:       <!-- LEFT COLUMN: CALCULATOR + RESULTS -->
817:       <div class="tool-primary">
818: 
819:         <!-- 4. AD SLOT 1 — Above fold -->
820:         <div class="ad-slot ad-top" aria-label="Advertisement">
821:           <ins class="adsbygoogle"
822:                style="display:block"
823:                data-ad-client="ca-pub-XXXXXXXXXX"
824:                data-ad-slot="XXXXXXXXXX"
825:                data-ad-format="auto"
826:                data-full-width-responsive="true"></ins>
827:         </div>
828: 
829:         <!-- 5. CALCULATOR CARD -->
830:         <section class="calculator-card" id="calculator">
831:           <div class="calculator-header">
832:             <h2>Calculator</h2>
833:             <div class="calculator-actions">
834:               <select class="currency-select" id="currencySelect" aria-label="Select currency">
835:                 <!-- Populated by currency.js -->
836:               </select>
837:               <button class="btn-icon" id="resetBtn" title="Reset to defaults" aria-label="Reset">
838:                 ↺
839:               </button>
840:             </div>
841:           </div>
842: 
843:           <div class="inputs-grid">
844:             <!-- INPUT GROUP 1 -->
845:             <div class="input-group">
846:               <label for="principal">Loan Amount</label>
847:               <div class="input-with-prefix">
848:                 <span class="input-prefix currency-symbol">$</span>
849:                 <input type="number" id="principal" value="500000" min="1000" max="50000000"
850:                        step="1000" oninput="syncSlider(this,'principalSlider'); calculate()">
851:               </div>
852:               <input type="range" id="principalSlider" min="1000" max="5000000" step="1000" value="500000"
853:                      oninput="syncInput(this,'principal'); calculate()">
854:               <div class="slider-labels"><span>$1K</span><span>$5M</span></div>
855:             </div>
856: 
857:             <!-- INPUT GROUP 2 -->
858:             <div class="input-group">
859:               <label for="rate">Annual Interest Rate</label>
860:               <div class="input-with-suffix">
861:                 <input type="number" id="rate" value="8.5" min="0.1" max="30" step="0.1"
862:                        oninput="syncSlider(this,'rateSlider'); calculate()">
863:                 <span class="input-suffix">%</span>
864:               </div>
865:               <input type="range" id="rateSlider" min="0.1" max="30" step="0.1" value="8.5"
866:                      oninput="syncInput(this,'rate'); calculate()">
867:               <div class="slider-labels"><span>0.1%</span><span>30%</span></div>
868:             </div>
869: 
870:             <!-- INPUT GROUP 3 -->
871:             <div class="input-group">
872:               <label for="tenure">Loan Tenure</label>
873:               <div class="input-with-suffix">
874:                 <input type="number" id="tenure" value="60" min="1" max="360"
875:                        oninput="syncSlider(this,'tenureSlider'); calculate()">
876:                 <select id="tenureUnit" onchange="calculate()">
877:                   <option value="months" selected>Months</option>
878:                   <option value="years">Years</option>
879:                 </select>
880:               </div>
881:               <input type="range" id="tenureSlider" min="1" max="360" step="1" value="60"
882:                      oninput="syncInput(this,'tenure'); calculate()">
883:               <div class="slider-labels"><span>1 month</span><span>30 years</span></div>
884:             </div>
885:           </div>
886:         </section>
887: 
888:         <!-- 6. RESULT CARDS -->
889:         <section class="results-section" id="results" aria-live="polite" aria-label="Calculation results">
890:           <div class="result-cards" id="resultCards">
891:             <div class="result-card primary">
892:               <div class="result-label">Monthly EMI</div>
893:               <div class="result-value" id="emiResult">$10,234</div>
894:             </div>
895:             <div class="result-card danger">
896:               <div class="result-label">Total Interest</div>
897:               <div class="result-value" id="interestResult">$114,040</div>
898:             </div>
899:             <div class="result-card neutral">
900:               <div class="result-label">Total Payment</div>
901:               <div class="result-value" id="totalResult">$614,040</div>
902:             </div>
903:           </div>
904:           <!-- Action row below results -->
905:           <div class="result-actions">
906:             <button class="btn btn-outline" onclick="copyResults()">📋 Copy Results</button>
907:             <button class="btn btn-outline" onclick="shareCalculation()">🔗 Share Link</button>
908:             <button class="btn btn-outline" onclick="downloadPDF()">⬇️ Download PDF</button>
909:           </div>
910:         </section>
911: 
912:         <!-- 7. CHART -->
913:         <section class="chart-section">
914:           <h2>Payment Breakdown</h2>
915:           <div class="chart-wrapper">
916:             <canvas id="mainChart" width="400" height="300" aria-label="Loan breakdown pie chart"></canvas>
917:           </div>
918:         </section>
919: 
920:         <!-- 8. AD SLOT 2 — In-article (HIGHEST CTR) -->
921:         <div class="ad-slot ad-middle" aria-label="Advertisement">
922:           <ins class="adsbygoogle" ...></ins>
923:         </div>
924: 
925:         <!-- 9. AMORTIZATION TABLE -->
926:         <section class="table-section">
927:           <div class="table-header">
928:             <h2>Amortization Schedule</h2>
929:             <button class="btn btn-sm" onclick="downloadCSV()">⬇️ Download CSV</button>
930:           </div>
931:           <div class="table-wrapper">
932:             <table class="amortization-table" id="amortizationTable">
933:               <thead>
934:                 <tr>
935:                   <th>Month</th>
936:                   <th>EMI</th>
937:                   <th>Principal</th>
938:                   <th>Interest</th>
939:                   <th>Balance</th>
940:                 </tr>
941:               </thead>
942:               <tbody id="amortizationBody">
943:                 <!-- Populated by JS -->
944:               </tbody>
945:             </table>
946:           </div>
947:           <button class="btn btn-outline show-more-btn" id="showAllRows" onclick="toggleFullTable()">
948:             Show All 60 Rows ▼
949:           </button>
950:         </section>
951: 
952:         <!-- 10. HOW TO USE -->
953:         <section class="how-to-section">
954:           <h2>How to Use This Loan EMI Calculator</h2>
955:           <ol class="how-to-steps">
956:             <li>
957:               <span class="step-number">1</span>
958:               <div>
959:                 <strong>Enter your loan amount</strong>
960:                 <p>Type the total loan amount or drag the slider. Supports any currency via the dropdown.</p>
961:               </div>
962:             </li>
963:             <li>
964:               <span class="step-number">2</span>
965:               <div>
966:                 <strong>Set the interest rate</strong>
967:                 <p>Enter your lender's annual interest rate. Typical personal loan rates are 8–15%.</p>
968:               </div>
969:             </li>
970:             <li>
971:               <span class="step-number">3</span>
972:               <div>
973:                 <strong>Choose the tenure</strong>
974:                 <p>Select months or years. Longer tenure = lower EMI but more total interest.</p>
975:               </div>
976:             </li>
977:             <li>
978:               <span class="step-number">4</span>
979:               <div>
980:                 <strong>Read your results instantly</strong>
981:                 <p>Your EMI, total interest, and full amortization table update in real time.</p>
982:               </div>
983:             </li>
984:           </ol>
985:         </section>
986: 
987:         <!-- 11. ABOUT SECTION (400–500 words) -->
988:         <section class="about-section">
989:           <h2>About This Loan EMI Calculator</h2>
990:           <p><!-- 400–500 words of original content about the tool --></p>
991:         </section>
992: 
993:         <!-- 12. FAQ -->
994:         <section class="faq-section">
995:           <h2>Frequently Asked Questions</h2>
996:           <div class="faq-list">
997:             <details class="faq-item">
998:               <summary>What is EMI?</summary>
999:               <div class="faq-answer"><p>...</p></div>
1000:             </details>
1001:             <!-- 5 more <details> items -->
1002:           </div>
1003:         </section>
1004: 
1005:         <!-- 13. RELATED TOOLS -->
1006:         <section class="related-tools-section">
1007:           <h2>Related Calculators</h2>
1008:           <div class="related-tools-grid" id="relatedToolsGrid">
1009:             <!-- Populated by JS from backend or hardcoded -->
1010:           </div>
1011:         </section>
1012: 
1013:         <!-- 14. AD SLOT 3 — Before footer -->
1014:         <div class="ad-slot ad-bottom" aria-label="Advertisement">
1015:           <ins class="adsbygoogle" ...></ins>
1016:         </div>
1017: 
1018:       </div><!-- /tool-primary -->
1019: 
1020:     </div><!-- /tool-layout -->
1021:   </main>
1022: 
1023:   <!-- 15. FOOTER -->
1024:   <footer class="site-footer">
1025:     <!-- Links + copyright -->
1026:   </footer>
1027: 
1028:   <!-- 16. STICKY MOBILE FOOTER AD -->
1029:   <div class="sticky-mobile-ad" id="stickyMobileAd">
1030:     <button class="sticky-ad-close" onclick="this.parentElement.style.display='none'" aria-label="Close ad">✕</button>
1031:     <ins class="adsbygoogle"
1032:          style="display:inline-block;width:320px;height:50px"
1033:          data-ad-client="ca-pub-XXXXXXXXXX"
1034:          data-ad-slot="XXXXXXXXXX"></ins>
1035:   </div>
1036: 
1037:   <!-- SCRIPTS — Bottom of body -->
1038:   <script src="https://cdn.jsdelivr.net/npm/chart.js@4/dist/chart.umd.min.js"></script>
1039:   <script src="../js/utils.js"></script>
1040:   <script src="../js/currency.js"></script>
1041:   <script src="../js/analytics.js"></script>
1042:   <script src="../js/theme.js"></script>
1043:   <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"
1044:           data-ad-client="ca-pub-XXXXXXXXXX"></script>
1045:   <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
1046: 
1047:   <!-- CALCULATOR LOGIC (inline per page) -->
1048:   <script>
1049:     // Tool-specific logic here (see Section 6 for each tool)
1050:   </script>
1051: 
1052: </body>
1053: </html>
1054: ```
1055: 
1056: ---
1057: 
1058: ### 5.2 Tool Page Layout — Two Layouts Depending on Tool
1059: 
1060: **Layout A — Full Width** (tools without sidebar): 100% width, max 900px centered. Used for: Tip, Sales Tax, Discount, Percentage, Salary, VAT, Simple Interest, Inflation, Currency.
1061: 
1062: **Layout B — With Right Sidebar** (complex tools): Left column 65% + Right sidebar 35%. Used for: Mortgage, Retirement, Income Tax, Debt Payoff, 401K, Investment.
1063: 
1064: ```
1065: Layout B:
1066: ┌────────────────────────────────┬────────────────────┐
1067: │  CALCULATOR + RESULTS          │  SUMMARY SIDEBAR   │
1068: │  CHART                         │  ──────────────    │
1069: │  AD SLOT 2                     │  Key Numbers       │
1070: │  TABLE                         │  ──────────────    │
1071: │  HOW TO / ABOUT / FAQ          │  TIPS BOX          │
1072: │                                │  ──────────────    │
1073: │                                │  RELATED TOOLS     │
1074: └────────────────────────────────┴────────────────────┘
1075: ```
1076: 
1077: On tablet/mobile, sidebar collapses below the main column.
1078: 
1079: ---
1080: 
1081: ### 5.3 Table Styles (`.amortization-table`)
1082: 
1083: ```css
1084: .amortization-table {
1085:   width: 100%;
1086:   border-collapse: collapse;
1087:   font-size: var(--text-sm);
1088:   font-variant-numeric: tabular-nums;
1089: }
1090: .amortization-table th {
1091:   background: var(--color-primary);
1092:   color: white;
1093:   padding: var(--space-3) var(--space-4);
1094:   text-align: right;
1095:   font-weight: var(--font-semibold);
1096: }
1097: .amortization-table th:first-child { text-align: left; }
1098: .amortization-table td {
1099:   padding: var(--space-3) var(--space-4);
1100:   border-bottom: 1px solid var(--color-border);
1101:   text-align: right;
1102:   color: var(--color-text-secondary);
1103: }
1104: .amortization-table td:first-child { text-align: left; color: var(--color-muted); }
1105: .amortization-table tr:hover td { background: var(--color-accent-light); }
1106: .amortization-table .interest-cell { color: var(--color-danger); font-weight: var(--font-medium); }
1107: .amortization-table .principal-cell { color: var(--color-accent); font-weight: var(--font-medium); }
1108: /* Show only first 12 rows by default — "Show All" button toggles the rest */
1109: .amortization-table tr.hidden-row { display: none; }
1110: .amortization-table.show-all tr.hidden-row { display: table-row; }
1111: ```
1112: 
1113: ---
1114: 
1115: ## 6. All 30 Calculator Pages — Individual Specs
1116: 
1117: ### Tool #1 — Tip Calculator (`tip-calculator.html`)
1118: 
1119: **Title:** `Free Tip Calculator — Split Bill & Calculate Tip | FinCalc Pro`  
1120: **H1:** `Free Tip Calculator`  
1121: **Category:** Basic | **Chart:** Horizontal bar chart (per-person breakdown)  
1122: **Layout:** A (full width)  
1123: **Currency support:** Yes — prefix symbol
1124: 
1125: **Inputs:**
1126: | Input | Type | Default | Range | Label |
1127: |---|---|---|---|---|
1128: | Bill Amount | number + slider | 50 | 1–10,000 | Bill Total |
1129: | Tip % | number + slider | 18 | 0–50 | Tip Percentage |
1130: | Split | number | 1 | 1–20 | Number of People |
1131: | Rounding | select | — | No Rounding / Round Up / Round Down | Round Tip |
1132: 
1133: **Results:**
1134: | Card | Label | Color |
1135: |---|---|---|
1136: | Primary | Tip Amount | Accent (green) |
1137: | Secondary | Total Bill | Neutral |
1138: | Third | Per Person | Accent-light |
1139: 
1140: **Additional Row:** Show per-person tip amount + per-person total — both in selected currency.
1141: 
1142: **Tip Percentage Quick Buttons:** `[10%] [15%] [18%] [20%] [25%] [30%]` — clicking sets the slider
1143: 
1144: **Formula:**
1145: ```javascript
1146: function calculateTip(bill, tipPercent, people, rounding) {
1147:   let tip = bill * (tipPercent / 100);
1148:   if (rounding === 'up')   tip = Math.ceil(tip);
1149:   if (rounding === 'down') tip = Math.floor(tip);
1150:   const total      = bill + tip;
1151:   const perPerson  = total / people;
1152:   const tipPerPerson = tip / people;
1153:   return { tip, total, perPerson, tipPerPerson };
1154: }
1155: ```
1156: 
1157: **Chart:** Horizontal stacked bar — Bill Amount vs Tip Amount  
1158: **Chart colors:** `#43A047` (bill) + `#FFA726` (tip)
1159: 
1160: **FAQs (6):** What is a good tip %, How is tip calculated, Should I tip on tax, Tip for takeout, How to split tip, International tipping customs
1161: 
1162: ---
1163: 
1164: ### Tool #2 — Sales Tax Calculator (`sales-tax-calculator.html`)
1165: 
1166: **Title:** `Free Sales Tax Calculator — Add or Remove Tax Instantly | FinCalc Pro`  
1167: **H1:** `Free Sales Tax Calculator`  
1168: **Category:** Basic | **Chart:** Pie chart (pre-tax vs tax)  
1169: **Layout:** A
1170: 
1171: **Mode Toggle (tab switch):**
1172: - `[Add Tax]` — Calculate price with tax added
1173: - `[Remove Tax]` — Find pre-tax price from total
1174: 
1175: **Inputs:**
1176: | Input | Default | Range |
1177: |---|---|---|
1178: | Price / Amount | 100 | 0.01–1,000,000 |
1179: | Tax Rate (%) | 8.5 | 0–30 |
1180: 
1181: **Results:**
1182: | Mode | Card 1 | Card 2 | Card 3 |
1183: |---|---|---|---|
1184: | Add Tax | Tax Amount | Total with Tax | Effective Rate % |
1185: | Remove Tax | Pre-Tax Price | Tax Amount | Tax Rate Confirmed |
1186: 
1187: **Pre-filled US State Tax Rates Dropdown:**
1188: ```html
1189: <select id="stateTax" onchange="setTaxRate()">
1190:   <option value="">-- Select US State --</option>
1191:   <option value="0">Oregon (0%)</option>
1192:   <option value="4">New York (4%)</option>
1193:   <option value="7.25">California (7.25%)</option>
1194:   <!-- All 50 states + avg rate -->
1195: </select>
1196: ```
1197: 
1198: **Formula:**
1199: ```javascript
1200: // Add tax
1201: const taxAmount = price * (rate / 100);
1202: const totalWithTax = price + taxAmount;
1203: 
1204: // Remove tax (reverse)
1205: const preTaxPrice = total / (1 + rate / 100);
1206: const taxRemoved = total - preTaxPrice;
1207: ```
1208: 
1209: ---
1210: 
1211: ### Tool #3 — Discount Calculator (`discount-calculator.html`)
1212: 
1213: **Title:** `Free Discount Calculator — Calculate Sale Price & Savings | FinCalc Pro`  
1214: **H1:** `Free Discount Calculator`  
1215: **Category:** Basic | **Chart:** Pie — Original vs Savings  
1216: **Layout:** A
1217: 
1218: **Mode Toggle:**
1219: - `[% Off]` — Standard discount
1220: - `[Sale Price]` — Work backwards from final price  
1221: - `[Cashback]` — Cashback amount on purchase
1222: 
1223: **Inputs (% Off mode):**
1224: | Input | Default | Range |
1225: |---|---|---|
1226: | Original Price | 200 | 0.01–100,000 |
1227: | Discount % | 20 | 1–99 |
1228: 
1229: **Quick Discount Buttons:** `[5%] [10%] [15%] [20%] [25%] [30%] [40%] [50%]`
1230: 
1231: **Results:**
1232: | Card | Label |
1233: |---|---|
1234: | Primary | Final Price (You Pay) |
1235: | Danger | You Save |
1236: | Neutral | Discount Amount |
1237: 
1238: **Extra info row:** Original Price + Discount Percentage confirmed  
1239: 
1240: **Formula:**
1241: ```javascript
1242: const saving = price * (discount / 100);
1243: const finalPrice = price - saving;
1244: // Reverse:
1245: const discount = ((original - salePrice) / original) * 100;
1246: ```
1247: 
1248: ---
1249: 
1250: ### Tool #4 — Percentage Calculator (`percentage-calculator.html`)
1251: 
1252: **Title:** `Free Percentage Calculator — 3 Ways to Calculate Percentages | FinCalc Pro`  
1253: **H1:** `Free Percentage Calculator`  
1254: **Category:** Basic | **Chart:** Bar chart for comparison mode  
1255: **Layout:** A
1256: 
1257: **3 Mode Tabs (each is its own mini calculator):**
1258: 
1259: **Mode 1: "What is X% of Y?"**
1260: - Inputs: Percentage (X), Number (Y)  
1261: - Result: `X% of Y = [result]`
1262: 
1263: **Mode 2: "X is what % of Y?"**
1264: - Inputs: Value (X), Total (Y)
1265: - Result: `X is [result]% of Y`
1266: 
1267: **Mode 3: "% Change from X to Y"**
1268: - Inputs: Original Value (X), New Value (Y)
1269: - Result: `[+/-][result]%` — green if positive (increase), red if negative (decrease)
1270: 
1271: **All 3 modes show:** Step-by-step formula breakdown below result
1272: 
1273: **Formula:**
1274: ```javascript
1275: // Mode 1
1276: const result = (percent / 100) * number;
1277: // Mode 2
1278: const result = (value / total) * 100;
1279: // Mode 3
1280: const change = ((newVal - oldVal) / Math.abs(oldVal)) * 100;
1281: ```
1282: 
1283: ---
1284: 
1285: ### Tool #5 — Simple Interest Calculator (`simple-interest-calculator.html`)
1286: 
1287: **Title:** `Free Simple Interest Calculator — Calculate SI Instantly | FinCalc Pro`  
1288: **H1:** `Free Simple Interest Calculator`  
1289: **Category:** Basic | **Chart:** Bar chart — Principal vs SI vs Total  
1290: **Layout:** A
1291: 
1292: **Inputs:**
1293: | Input | Default | Range | Unit |
1294: |---|---|---|---|
1295: | Principal (P) | 10,000 | 100–10M | Currency |
1296: | Interest Rate (R) | 5 | 0.1–50 | % per year |
1297: | Time (T) | 2 | 0.1–30 | Years / Months toggle |
1298: 
1299: **Results:**
1300: | Card | Label |
1301: |---|---|
1302: | Primary | Simple Interest Earned |
1303: | Neutral | Total Amount (A = P + SI) |
1304: | Accent | Effective Annual Yield % |
1305: 
1306: **Formula:**
1307: ```javascript
1308: function simpleInterest(P, R, T) {
1309:   const SI    = (P * R * T) / 100;
1310:   const total = P + SI;
1311:   const yield = (SI / P) * 100;
1312:   return { SI, total, yieldPercent: yield };
1313: }
1314: ```
1315: 
1316: **Chart:** 3-bar chart — Principal (green), Interest (orange), Total (blue-green)
1317: 
1318: ---
1319: 
1320: ### Tool #6 — VAT Calculator (`vat-calculator.html`)
1321: 
1322: **Title:** `Free VAT Calculator — Add or Remove VAT Instantly | FinCalc Pro`  
1323: **H1:** `Free VAT Calculator`  
1324: **Category:** Basic | **Chart:** Pie — Net vs VAT  
1325: **Layout:** A
1326: 
1327: **Mode Toggle:**
1328: - `[Add VAT]` — Exclusive (calculate tax on top)
1329: - `[Remove VAT]` — Inclusive (extract tax from total)
1330: 
1331: **Pre-filled Country VAT Rates:**
1332: ```html
1333: <select id="countryVAT" onchange="setVATRate()">
1334:   <option value="20">🇬🇧 UK (20%)</option>
1335:   <option value="20">🇫🇷 France (20%)</option>
1336:   <option value="19">🇩🇪 Germany (19%)</option>
1337:   <option value="22">🇮🇹 Italy (22%)</option>
1338:   <option value="21">🇪🇸 Spain (21%)</option>
1339:   <option value="15">🇸🇦 Saudi Arabia (15%)</option>
1340:   <option value="10">🇦🇺 Australia (GST 10%)</option>
1341:   <option value="5">🇦🇪 UAE (5%)</option>
1342:   <option value="18">🇮🇳 India (GST avg 18%)</option>
1343:   <option value="">Custom...</option>
1344: </select>
1345: ```
1346: 
1347: **Formula:**
1348: ```javascript
1349: // Add VAT
1350: const vatAmount  = netAmount * (vatRate / 100);
1351: const grossTotal = netAmount + vatAmount;
1352: // Remove VAT
1353: const netAmount  = grossTotal / (1 + vatRate / 100);
1354: const vatAmount  = grossTotal - netAmount;
1355: ```
1356: 
1357: ---
1358: 
1359: ### Tool #7 — Salary Calculator (`salary-calculator.html`)
1360: 
1361: **Title:** `Free Salary Calculator — Convert Hourly, Daily, Monthly & Annual | FinCalc Pro`  
1362: **H1:** `Free Salary Calculator`  
1363: **Category:** Basic | **Chart:** Bar chart — all 5 pay periods side by side  
1364: **Layout:** A
1365: 
1366: **Input Mode: Choose starting point:**
1367: - Tab: Hourly | Daily | Weekly | Monthly | Annual
1368: 
1369: **Common Inputs:**
1370: | Input | Default | Notes |
1371: |---|---|---|
1372: | Hours per week | 40 | 1–168 |
1373: | Days per week | 5 | 1–7 |
1374: | Weeks per year | 52 | 48–52 |
1375: | Vacation days/year | 10 | 0–30 |
1376: 
1377: **Results Grid (all 5 at once):**
1378: ```
1379: ┌──────────┬──────────┬──────────┬──────────┬──────────┐
1380: │ Hourly   │ Daily    │ Weekly   │ Monthly  │ Annual   │
1381: │ $25.00   │ $200.00  │ $1,000   │ $4,333   │ $52,000  │
1382: └──────────┴──────────┴──────────┴──────────┴──────────┘
1383: ```
1384: 
1385: **Formula:**
1386: ```javascript
1387: function salaryConvert(amount, fromPeriod, hrsPerWeek, daysPerWeek, weeksPerYear) {
1388:   // Convert to annual first
1389:   const toAnnual = { hourly: hrsPerWeek * weeksPerYear, daily: daysPerWeek * weeksPerYear,
1390:     weekly: weeksPerYear, monthly: 12, annual: 1 };
1391:   const annual  = amount * toAnnual[fromPeriod];
1392:   const hourly  = annual / (hrsPerWeek * weeksPerYear);
1393:   const daily   = annual / (daysPerWeek * weeksPerYear);
1394:   const weekly  = annual / weeksPerYear;
1395:   const monthly = annual / 12;
1396:   return { hourly, daily, weekly, monthly, annual };
1397: }
1398: ```
1399: 
1400: ---
1401: 
1402: ### Tool #8 — Loan EMI Calculator (`loan-emi-calculator.html`)
1403: 
1404: *(Fully detailed in Section 5 template above)*
1405: 
1406: **Title:** `Free Loan EMI Calculator — Monthly EMI with Amortization Table | FinCalc Pro`  
1407: **H1:** `Free Loan EMI Calculator`  
1408: **Category:** Loan | **Chart:** Pie — Principal vs Total Interest  
1409: **Layout:** B (with sidebar)  
1410: **Table:** Full amortization schedule (12 rows visible, "Show All" toggle)  
1411: **Extras:** Comparison mode — toggle between 3 loan tenures and compare EMIs side by side
1412: 
1413: **Formula:** (see PRD Section 10.5 — exact formula must be used)
1414: 
1415: ---
1416: 
1417: ### Tool #9 — Compound Interest Calculator (`compound-interest-calculator.html`)
1418: 
1419: **Title:** `Free Compound Interest Calculator — Watch Your Money Grow | FinCalc Pro`  
1420: **H1:** `Free Compound Interest Calculator`  

(Output capped at 50 KB. Showing lines 1-1420. Use offset=1421 to continue.)
