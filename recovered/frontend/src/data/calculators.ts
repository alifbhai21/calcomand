
1: import { CalculatorSpec, CalculatorResult } from '../types';
2: 
3: // Helper to format currency
4: const formatVal = (val: number, symbol: string) => {
5:   return `${symbol}${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
6: };
7: 
8: export const CALCULATORS: Record<string, CalculatorSpec> = {
9:   // ==========================================
10:   // BASIC CALCULATORS
11:   // ==========================================
12:   'tip-calculator': {
13:     id: 'tip-calculator',
14:     name: 'Tip Calculator',
15:     slug: 'tip-calculator',
16:     category: 'basic',
17:     description: 'Calculate standard tip amounts, round bills, and split check totals among friends in real-time.',
18:     keywords: 'tip calculator, split bill, restaurant tip, tip rate',
19:     inputs: [
20:       { id: 'bill', label: 'Bill Amount', type: 'number', default: 50, min: 1, max: 10000, step: 1, prefix: '$' },
21:       { id: 'tipPercent', label: 'Tip Percentage', type: 'number', default: 18, min: 0, max: 50, step: 1, suffix: '%' },
22:       { id: 'split', label: 'Number of People', type: 'number', default: 1, min: 1, max: 50, step: 1 },
23:       {
24:         id: 'rounding',
25:         label: 'Rounding Option',
26:         type: 'select',
27:         default: 'none',
28:         options: [
29:           { value: 'none', label: 'No Rounding' },
30:           { value: 'up', label: 'Round up tip' },
31:           { value: 'down', label: 'Round down tip' }
32:         ]
33:       }
34:     ],
35:     calculate: (inputs, currency) => {
36:       const bill = Number(inputs.bill) || 0;
37:       const tipPercent = Number(inputs.tipPercent) || 0;
38:       const split = Number(inputs.split) || 1;
39:       const rounding = inputs.rounding;
40: 
41:       let tip = bill * (tipPercent / 100);
42:       if (rounding === 'up') tip = Math.ceil(tip);
43:       if (rounding === 'down') tip = Math.floor(tip);
44: 
45:       const total = bill + tip;
46:       const perPerson = total / split;
47:       const tipPerPerson = tip / split;
48: 
49:       return {
50:         cards: [
51:           { id: 'tipAmount', label: 'Total Tip', value: formatVal(tip, currency), type: 'success' },
52:           { id: 'totalBill', label: 'Total Payment', value: formatVal(total, currency), type: 'primary' },
53:           { id: 'perPerson', label: 'Per Person Total', value: formatVal(perPerson, currency), type: 'neutral' }
54:         ],
55:         chartType: 'pie',
56:         chartData: [
57:           { name: 'Original Bill', value: bill, color: '#475569' },
58:           { name: 'Tip Amount', value: tip, color: '#3b82f6' }
59:         ],
60:         schedule: {
61:           headers: ['Metric', 'Per Person', 'Total'],
62:           rows: [
63:             ['Bill Portion', formatVal(bill / split, currency), formatVal(bill, currency)],
64:             ['Tip Portion', formatVal(tipPerPerson, currency), formatVal(tip, currency)],
65:             ['Grand Total', formatVal(perPerson, currency), formatVal(total, currency)]
66:           ]
67:         }
68:       };
69:     },
70:     aboutText: 'This quick tip calculator helps you find the proper tipping amount for restaurants, cafes, or bars, with a split tool for group bills.',
71:     faqs: [
72:       { q: 'Should you tip based on pre-tax or post-tax totals?', a: 'Standard etiquette suggests tipping on the pre-tax bill amount to avoid paying tips on government taxes.' },
73:       { q: 'What is a normal tip percentage?', a: 'Generally, 15% to 20% of the pre-tax total is standard in the United States and Canada, reflecting the quality of service.' }
74:     ]
75:   },
76: 
77:   'sales-tax-calculator': {
78:     id: 'sales-tax-calculator',
79:     name: 'Sales Tax Calculator',
80:     slug: 'sales-tax-calculator',
81:     category: 'basic',
82:     description: 'Add or remove sales tax from items to determine the base cost and total obligations.',
83:     keywords: 'sales tax calculator, remove tax, add tax, state tax',
84:     inputs: [
85:       { id: 'price', label: 'Amount/Price', type: 'number', default: 100, min: 1, max: 1000000, step: 5, prefix: '$' },
86:       { id: 'taxRate', label: 'Sales Tax Rate', type: 'number', default: 8.5, min: 0, max: 40, step: 0.1, suffix: '%' },
87:       {
88:         id: 'mode',
89:         label: 'Operation Mode',
90:         type: 'select',
91:         default: 'add',
92:         options: [
93:           { value: 'add', label: 'Add Tax (Calculate Total inclusive of Tax)' },
94:           { value: 'remove', label: 'Remove Tax (Find Original Price before Tax)' }
95:         ]
96:       }
97:     ],
98:     calculate: (inputs, currency) => {
99:       const price = Number(inputs.price) || 0;
100:       const taxRate = Number(inputs.taxRate) || 0;
101:       const mode = inputs.mode;
102: 
103:       let calculatedTax = 0;
104:       let finalPrice = 0;
105:       let basePrice = 0;
106: 
107:       if (mode === 'add') {
108:         basePrice = price;
109:         calculatedTax = price * (taxRate / 100);
110:         finalPrice = price + calculatedTax;
111:       } else {
112:         basePrice = price / (1 + taxRate / 100);
113:         calculatedTax = price - basePrice;
114:         finalPrice = price;
115:       }
116: 
117:       return {
118:         cards: [
119:           { id: 'basePrice', label: 'Pure Base Price', value: formatVal(basePrice, currency), type: 'neutral' },
120:           { id: 'calculatedTax', label: 'Calculated Sales Tax', value: formatVal(calculatedTax, currency), type: 'danger' },
121:           { id: 'finalPrice', label: mode === 'add' ? 'Total with Tax' : 'Original Pre-Tax Value', value: formatVal(mode === 'add' ? finalPrice : basePrice, currency), type: 'primary' }
122:         ],
123:         chartType: 'donut',
124:         chartData: [
125:           { name: 'Base Price', value: basePrice, color: '#3b82f6' },
126:           { name: 'Tax Amount', value: calculatedTax, color: '#f87171' }
127:         ],
128:         schedule: {
129:           headers: ['Item', 'Cost Breakdown'],
130:           rows: [
131:             ['Net Price', formatVal(basePrice, currency)],
132:             [`Sales Tax (${taxRate}%)`, formatVal(calculatedTax, currency)],
133:             ['Gross Total', formatVal(finalPrice, currency)]
134:           ]
135:         }
136:       };
137:     },
138:     aboutText: 'The sales tax calculator can compute total cost including sales tax, or back out sales tax from receipts to retrieve base costs.',
139:     faqs: [
140:       { q: 'How do you calculate sales tax backwards?', a: 'To remove tax, divide the total price by (1 + tax rate as a decimal). For example, $108 total at 8% tax means $108 / 1.08 = $100 base.' }
141:     ]
142:   },
143: 
144:   'discount-calculator': {
145:     id: 'discount-calculator',
146:     name: 'Discount Calculator',
147:     slug: 'discount-calculator',
148:     category: 'basic',
149:     description: 'Enter original prices and discount rates to verify sales tags, final charges, and net savings.',
150:     keywords: 'discount calculator, shopping savings, tax off, coupon calculator',
151:     inputs: [
152:       { id: 'original', label: 'Original Price', type: 'number', default: 150, min: 1, max: 100000, step: 10, prefix: '$' },
153:       { id: 'discount', label: 'Discount Percentage', type: 'number', default: 25, min: 1, max: 99, step: 1, suffix: '%' },
154:       { id: 'cashback', label: 'Additional Cashback Rate', type: 'number', default: 2, min: 0, max: 30, step: 0.5, suffix: '%' }
155:     ],
156:     calculate: (inputs, currency) => {
157:       const original = Number(inputs.original) || 0;
158:       const discount = Number(inputs.discount) || 0;
159:       const cashback = Number(inputs.cashback) || 0;
160: 
161:       const discountAmt = original * (discount / 100);
162:       const afterDiscount = original - discountAmt;
163:       const cashbackAmt = afterDiscount * (cashback / 100);
164:       const finalPrice = afterDiscount - cashbackAmt;
165:       const totalSavings = discountAmt + cashbackAmt;
166: 
167:       return {
168:         cards: [
169:           { id: 'finalPrice', label: 'Final Price (You Pay)', value: formatVal(finalPrice, currency), type: 'primary' },
170:           { id: 'totalSavings', label: 'Total Saved', value: formatVal(totalSavings, currency), type: 'success' },
171:           { id: 'cashbackAmt', label: 'Cashback Earned', value: formatVal(cashbackAmt, currency), type: 'neutral' }
172:         ],
173:         chartType: 'pie',
174:         chartData: [
175:           { name: 'Price You Pay', value: finalPrice, color: '#3b82f6' },
176:           { name: 'Total Money Saved', value: totalSavings, color: '#34d399' }
177:         ],
178:         schedule: {
179:           headers: ['Phase', 'Amount', 'Cumulative % Off'],
180:           rows: [
181:             ['Original Value', formatVal(original, currency), '0%'],
182:             ['Direct Saving', `-${formatVal(discountAmt, currency)}`, `${discount}%`],
183:             ['Cashback Adjustment', `-${formatVal(cashbackAmt, currency)}`, `${(100 - (finalPrice / original) * 100).toFixed(1)}%`],
184:             ['Final Price', formatVal(finalPrice, currency), 'N/A']
185:           ]
186:         }
187:       };
188:     },
189:     aboutText: 'This calculator solves discount deals including stacking percentage reductions and additional cashback benefits.',
190:     faqs: [
191:       { q: 'How to combine primary discount and cashback?', a: 'Applying coupon savings happens first. Then, cashback applies only to the reduced selling price, not the original MSRP.' }
192:     ]
193:   },
194: 
195:   'percentage-calculator': {
196:     id: 'percentage-calculator',
197:     name: 'Percentage Calculator',
198:     slug: 'percentage-calculator',
199:     category: 'basic',
200:     description: 'Solve percentage questions instantly: basic fractions, percentage shifts, or increase/decrease calculations.',
201:     keywords: 'percentage calculator, percent increase, percent decrease, fraction calculator',
202:     inputs: [
203:       {
204:         id: 'mode',
205:         label: 'Choose Mode',
206:         type: 'select',
207:         default: 'fraction',
208:         options: [
209:           { value: 'fraction', label: 'What is X% of Y?' },
210:           { value: 'ratio', label: 'X is what percentage of Y?' },
211:           { value: 'gainLoss', label: 'Increase or decrease from X to Y' }
212:         ]
213:       },
214:       { id: 'valA', label: 'Value X', type: 'number', default: 20, min: 0.1, max: 100000000, step: 1 },
215:       { id: 'valB', label: 'Value Y', type: 'number', default: 250, min: 0.1, max: 100000000, step: 1 }
216:     ],
217:     calculate: (inputs, currency) => {
218:       const mode = inputs.mode;
219:       const valA = Number(inputs.valA) || 0;
220:       const valB = Number(inputs.valB) || 1; // avoid divide by zero
221: 
222:       let calculated = 0;
223:       let displayMsg = '';
224:       let isPositive = true;
225: 
226:       if (mode === 'fraction') {
227:         calculated = (valA / 100) * valB;
228:         displayMsg = `${valA}% of ${valB} = ${calculated.toFixed(2)}`;
229:       } else if (mode === 'ratio') {
230:         calculated = (valA / valB) * 100;
231:         displayMsg = `${valA} is ${calculated.toFixed(2)}% of ${valB}`;
232:       } else {
233:         calculated = ((valB - valA) / Math.abs(valA)) * 100;
234:         isPositive = calculated >= 0;
235:         displayMsg = `Change from ${valA} to ${valB} is ${isPositive ? '+' : ''}${calculated.toFixed(2)}%`;
236:       }
237: 
238:       return {
239:         cards: [
240:           { id: 'resVal', label: 'Calculated Value', value: mode === 'fraction' ? calculated.toFixed(2) : `${calculated.toFixed(2)}%`, type: isPositive ? 'success' : 'danger' },
241:           { id: 'equation', label: 'Math Description', value: displayMsg, type: 'neutral' }
242:         ],
243:         chartType: 'bar',
244:         chartData: [
245:           { name: 'Value X', value: valA, color: '#3b82f6' },
246:           { name: 'Value Y', value: valB, color: '#475569' }
247:         ]
248:       };
249:     },
250:     aboutText: 'The perfect helper tool to audit markups, percentage modifications, error rates, and ratio percentages easily.',
251:     faqs: [
252:       { q: 'How do you calculate percentage increase?', a: 'Subtract the original value from the new value, divide by the original value absolute, then multiply by 100.' }
253:     ]
254:   },
255: 
256:   'simple-interest-calculator': {
257:     id: 'simple-interest-calculator',
258:     name: 'Simple Interest Calculator',
259:     slug: 'simple-interest-calculator',
260:     category: 'basic',
261:     description: 'Solve simple interest formulas (I = P * R * T) for principal loans or basic yield estimates.',
262:     keywords: 'simple interest, passive interest, quick yield, basic loan',
263:     inputs: [
264:       { id: 'principal', label: 'Initial Principal (P)', type: 'number', default: 10000, min: 100, max: 100000000, step: 500, prefix: '$' },
265:       { id: 'rate', label: 'Yearly Interest Rate (R)', type: 'number', default: 6, min: 0.1, max: 50, step: 0.5, suffix: '%' },
266:       { id: 'time', label: 'Duration Time (T)', type: 'number', default: 5, min: 1, max: 50, step: 1, suffix: 'Years' }
267:     ],
268:     calculate: (inputs, currency) => {
269:       const P = Number(inputs.principal) || 0;
270:       const R = Number(inputs.rate) || 0;
271:       const T = Number(inputs.time) || 1;
272: 
273:       const interest = (P * R * T) / 100;
274:       const total = P + interest;
275:       const perYearInterest = interest / T;
276: 
277:       return {
278:         cards: [
279:           { id: 'interest', label: 'Simple Interest Earned', value: formatVal(interest, currency), type: 'success' },
280:           { id: 'total', label: 'Grand Total Principal + Interest', value: formatVal(total, currency), type: 'primary' },
281:           { id: 'perYear', label: 'Average Yearly Interest', value: formatVal(perYearInterest, currency), type: 'neutral' }
282:         ],
283:         chartType: 'pie',
284:         chartData: [
285:           { name: 'Base Principal', value: P, color: '#3b82f6' },
286:           { name: 'Earned Interest', value: interest, color: '#10b981' }
287:         ],
288:         schedule: {
289:           headers: ['Year', 'Yearly Interest', 'Total Earned Interest', 'Accumulated Balance'],
290:           rows: Array.from({ length: Math.min(T, 15) }, (_, i) => {
291:             const yr = i + 1;
292:             const currentInterest = perYearInterest * yr;
293:             return [
294:               `Year ${yr}`,
295:               formatVal(perYearInterest, currency),
296:               formatVal(currentInterest, currency),
297:               formatVal(P + currentInterest, currency)
298:             ];
299:           })
300:         }
301:       };
302:     },
303:     aboutText: 'This calculates simple interest, representing returns where interest is not reinvested back into the balance.',
304:     faqs: [
305:       { q: 'How does simple interest contrast with compound interest?', a: 'Simple interest only pays out returns based on the original starting principal. Compound interest accrues dividends on both starting principal and prior period growth.' }
306:     ]
307:   },
308: 
309:   'vat-calculator': {
310:     id: 'vat-calculator',
311:     name: 'VAT Calculator',
312:     slug: 'vat-calculator',
313:     category: 'basic',
314:     description: 'Add or remove Value Added Tax from international business pricing structures.',
315:     keywords: 'VAT calculator, european tax, net VAT, GST calculator',
316:     inputs: [
317:       { id: 'price', label: 'Base Price Value', type: 'number', default: 120, min: 1, max: 10000000, step: 10, prefix: '$' },
318:       { id: 'rate', label: 'VAT Rate (%)', type: 'number', default: 20, min: 1, max: 50, step: 1, suffix: '%' },
319:       {
320:         id: 'mode',
321:         label: 'Mode',
322:         type: 'select',
323:         default: 'add',
324:         options: [
325:           { value: 'add', label: 'Add VAT (Exclusive Price)' },
326:           { value: 'remove', label: 'Remove VAT (Inclusive Price)' }
327:         ]
328:       }
329:     ],
330:     calculate: (inputs, currency) => {
331:       const price = Number(inputs.price) || 0;
332:       const rate = Number(inputs.rate) || 0;
333:       const mode = inputs.mode;
334: 
335:       let net = 0;
336:       let tax = 0;
337:       let gross = 0;
338: 
339:       if (mode === 'add') {
340:         net = price;
341:         tax = price * (rate / 100);
342:         gross = price + tax;
343:       } else {
344:         gross = price;
345:         net = price / (1 + rate / 100);
346:         tax = price - net;
347:       }
348: 
349:       return {
350:         cards: [
351:           { id: 'net', label: 'Net Unit Price (Exc. VAT)', value: formatVal(net, currency), type: 'neutral' },
352:           { id: 'tax', label: 'Accrued VAT Amount', value: formatVal(tax, currency), type: 'danger' },
353:           { id: 'gross', label: 'Gross Product Price (Inc. VAT)', value: formatVal(gross, currency), type: 'primary' }
354:         ],
355:         chartType: 'donut',
356:         chartData: [
357:           { name: 'Net Product Price', value: net, color: '#3b82f6' },
358:           { name: 'Value Added Tax (VAT)', value: tax, color: '#f87171' }
359:         ]
360:       };
361:     },
362:     aboutText: 'Ideal for international trade, this tool solves global value-added taxation variables based on local policies.',
363:     faqs: [
364:       { q: 'What is standard VAT?', a: 'Value Added Tax is an production tax placed on items at each stage of the supply chain. Standard European VAT ranges from 15% to 25%.' }
365:     ]
366:   },
367: 
368:   'salary-calculator': {
369:     id: 'salary-calculator',
370:     name: 'Salary Converter',
371:     slug: 'salary-calculator',
372:     category: 'basic',
373:     description: 'Translate pay numbers across hours, days, weeks, months, or years to compare contracts.',
374:     keywords: 'salary calculator, pay converter, hourly wage, annual wage',
375:     inputs: [
376:       { id: 'pay', label: 'Starting Pay Amount', type: 'number', default: 50000, min: 1, max: 100000000, step: 1000, prefix: '$' },
377:       {
378:         id: 'basis',
379:         label: 'Starting Basis',
380:         type: 'select',
381:         default: 'annual',
382:         options: [
383:           { value: 'hourly', label: 'Hourly Pay' },
384:           { value: 'weekly', label: 'Weekly Pay' },
385:           { value: 'monthly', label: 'Monthly Pay' },
386:           { value: 'annual', label: 'Annual Salary' }
387:         ]
388:       },
389:       { id: 'hours', label: 'Work Hours Per Week', type: 'number', default: 40, min: 1, max: 100 },
390:       { id: 'weeks', label: 'Paid Weeks Per Year', type: 'number', default: 52, min: 1, max: 52 }
391:     ],
392:     calculate: (inputs, currency) => {
393:       const pay = Number(inputs.pay) || 0;
394:       const basis = inputs.basis;
395:       const hours = Number(inputs.hours) || 40;
396:       const weeks = Number(inputs.weeks) || 52;
397: 
398:       let annual = 0;
399: 
400:       if (basis === 'hourly') {
401:         annual = pay * hours * weeks;
402:       } else if (basis === 'weekly') {
403:         annual = pay * weeks;
404:       } else if (basis === 'monthly') {
405:         annual = pay * 12;
406:       } else {
407:         annual = pay;
408:       }
409: 
410:       const monthly = annual / 12;
411:       const weekly = annual / weeks;
412:       const daily = weekly / 5; // assumes 5-day week
413:       const hourly = weekly / hours;
414: 
415:       return {
416:         cards: [
417:           { id: 'hourlyVal', label: 'Equivalent Hourly Cost', value: formatVal(hourly, currency), type: 'neutral' },
418:           { id: 'monthlyVal', label: 'Equivalent Monthly Salary', value: formatVal(monthly, currency), type: 'success' },
419:           { id: 'annualVal', label: 'Gross Annual Pay', value: formatVal(annual, currency), type: 'primary' }
420:         ],
421:         chartType: 'bar',
422:         chartData: [
423:           { name: 'Hourly x 100', value: hourly * 100, color: '#f87171' },
424:           { name: 'Daily', value: daily, color: '#fb923c' },
425:           { name: 'Weekly', value: weekly, color: '#34d399' },
426:           { name: 'Monthly', value: monthly, color: '#3b82f6' }
427:         ],
428:         schedule: {
429:           headers: ['Payout Term', 'Base Equivalent Earnings'],
430:           rows: [
431:             ['Hourly Rate', formatVal(hourly, currency)],
432:             ['Daily (8 hr average)', formatVal(daily, currency)],
433:             ['Weekly Earnings', formatVal(weekly, currency)],
434:             ['Monthly Income', formatVal(monthly, currency)],
435:             ['Annual Base Salary', formatVal(annual, currency)]
436:           ]
437:         }
438:       };
439:     },
440:     aboutText: 'Translate salary contracts quickly to understand your rate per hour, day, week, month, and year.',
441:     faqs: [
442:       { q: 'How is general conversion calculated?', a: 'Annual earnings are divided by 52 to get weekly pay, then by 40 (or selected hours) to target your standard hourly rate.' }
443:     ]
444:   },
445: 
446:   // ==========================================
447:   // LOAN CALCULATORS
448:   // ==========================================
449:   'loan-emi-calculator': {
450:     id: 'loan-emi-calculator',
451:     name: 'Loan EMI Calculator',
452:     slug: 'loan-emi-calculator',
453:     category: 'loan',
454:     description: 'Calculate Equated Monthly Installments for personal loans, business credit lines, or mortgages.',
455:     keywords: 'loan emi, installment calculator, personal loan amortization',
456:     inputs: [
457:       { id: 'principal', label: 'Loan Principal Balance', type: 'number', default: 50000, min: 1000, max: 10000000, step: 2000, prefix: '$' },
458:       { id: 'rate', label: 'Annual Interest Rate (%)', type: 'number', default: 7.5, min: 0.1, max: 35, step: 0.1, suffix: '%' },
459:       { id: 'years', label: 'Loan Term Duration', type: 'number', default: 5, min: 1, max: 35, step: 1, suffix: 'Years' }
460:     ],
461:     calculate: (inputs, currency) => {
462:       const P = Number(inputs.principal) || 0;
463:       const annualR = Number(inputs.rate) || 0;
464:       const years = Number(inputs.years) || 1;
465: 
466:       const monthlyRate = annualR / 12 / 100;
467:       const totalMonths = years * 12;
468: 
469:       let emi = 0;
470:       if (monthlyRate === 0) {
471:         emi = P / totalMonths;
472:       } else {
473:         emi = (P * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / (Math.pow(1 + monthlyRate, totalMonths) - 1);
474:       }
475: 
476:       const totalRepayment = emi * totalMonths;
477:       const totalInterest = totalRepayment - P;
478: 
479:       // Amortization rows
480:       const rows: (string | number)[][] = [];
481:       let balance = P;
482:       for (let m = 1; m <= Math.min(totalMonths, 60); m++) {
483:         const intPortion = balance * monthlyRate;
484:         const princPortion = emi - intPortion;
485:         balance -= princPortion;
486:         rows.push([
487:           `Month ${m}`,
488:           formatVal(emi, currency),
489:           formatVal(princPortion, currency),
490:           formatVal(intPortion, currency),
491:           formatVal(Math.max(0, balance), currency)
492:         ]);
493:       }
494: 
495:       return {
496:         cards: [
497:           { id: 'emi', label: 'Monthly Repayment (EMI)', value: formatVal(emi, currency), type: 'primary' },
498:           { id: 'interest', label: 'Total Accumulated Interest', value: formatVal(totalInterest, currency), type: 'danger' },
499:           { id: 'grandTotal', label: 'Grand Cumulative Cost', value: formatVal(totalRepayment, currency), type: 'success' }
500:         ],
501:         chartType: 'pie',
502:         chartData: [
503:           { name: 'Original Principal', value: P, color: '#3b82f6' },
504:           { name: 'Accumulated Interest', value: totalInterest, color: '#ef4444' }
505:         ],
506:         schedule: {
507:           headers: ['Period', 'Monthly EMI', 'Principal Payment', 'Interest Paid', 'Remaining Principal'],
508:           rows: rows
509:         }
510:       };
511:     },
512:     aboutText: 'This loan emi calculator calculates financial repayments while mapping the monthly amortization schedule.',
513:     faqs: [
514:       { q: 'What is EMI?', a: 'Equated Monthly Installment (EMI) represents the fixed payment made to a lender each calendar month until the principal loan is cleared.' }
515:     ]
516:   },
517: 
518:   'compound-interest-calculator': {
519:     id: 'compound-interest-calculator',
520:     name: 'Compound Interest Calculator',
521:     slug: 'compound-interest-calculator',
522:     category: 'investment',
523:     description: 'Project investment growth and total yields by compound additions and compounding frequency (daily, monthly, yearly).',
524:     keywords: 'compound interest, dividend reinvest, monthly compound, high yield compound',
525:     inputs: [
526:       { id: 'principal', label: 'Initial Investment', type: 'number', default: 10000, min: 100, max: 10000000, step: 500, prefix: '$' },
527:       { id: 'multiplier', label: 'Monthly Contribution', type: 'number', default: 200, min: 0, max: 100000, step: 50, prefix: '$' },
528:       { id: 'rate', label: 'Expected Growth Rate (APY %)', type: 'number', default: 8, min: 0.1, max: 35, step: 0.1, suffix: '%' },
529:       { id: 'years', label: 'Time Horizon (Years)', type: 'number', default: 10, min: 1, max: 50, step: 1, suffix: 'Years' },
530:       {
531:         id: 'compounding',
532:         label: 'Compounding Frequency',
533:         type: 'select',
534:         default: '12',
535:         options: [
536:           { value: '1', label: 'Annually (Once Year)' },
537:           { value: '12', label: 'Monthly (12/Year)' },
538:           { value: '365', label: 'Daily (365/Year)' }
539:         ]
540:       }
541:     ],
542:     calculate: (inputs, currency) => {
543:       const P = Number(inputs.principal) || 0;
544:       const monthlyAdd = Number(inputs.multiplier) || 0;
545:       const annualR = Number(inputs.rate) || 0;
546:       const years = Number(inputs.years) || 1;
547:       const compoundingFrequency = Number(inputs.compounding) || 12;
548: 
549:       const rate = annualR / 100;
550:       let endingBalance = P;
551:       let totalInvested = P;
552: 
553:       const records: (string | number)[][] = [];
554: 
555:       for (let y = 1; y <= years; y++) {
556:         // Compound initial sum
557:         const fvP = P * Math.pow(1 + rate / compoundingFrequency, compoundingFrequency * y);
558:         // Compound series of contributions
559:         let fvContrib = 0;
560:         const totalMonths = y * 12;
561:         
562:         // Month by month compounding logic
563:         let contribValue = 0;
564:         for (let m = 1; m <= totalMonths; m++) {
565:           contribValue = (contribValue + monthlyAdd) * Math.pow(1 + rate / compoundingFrequency, compoundingFrequency / 12);
566:         }
567:         fvContrib = contribValue;
568:         
569:         endingBalance = fvP + fvContrib;
570:         totalInvested = P + (monthlyAdd * totalMonths);
571:         const earnedInterest = endingBalance - totalInvested;
572: 
573:         records.push([
574:           `Year ${y}`,
575:           formatVal(totalInvested, currency),
576:           formatVal(earnedInterest, currency),
577:           formatVal(endingBalance, currency)
578:         ]);
579:       }
580: 
581:       const netInterest = endingBalance - totalInvested;
582: 
583:       return {
584:         cards: [
585:           { id: 'futureVal', label: 'Ending Balance', value: formatVal(endingBalance, currency), type: 'primary' },
586:           { id: 'investedSum', label: 'Your Principal Invested', value: formatVal(totalInvested, currency), type: 'neutral' },
587:           { id: 'interestGained', label: 'Growth & Interest Gained', value: formatVal(netInterest, currency), type: 'success' }
588:         ],
589:         chartType: 'stacked-bar',
590:         chartData: [
591:           { name: 'Total Contributions', value: totalInvested, color: '#3b82f6' },
592:           { name: 'Compounded Growth', value: netInterest, color: '#10b981' }
593:         ],
594:         schedule: {
595:           headers: ['Year', 'Total Invested', 'Interest Growth', 'Ending Value'],
596:           rows: records
597:         }
598:       };
599:     },
600:     aboutText: 'Watch interest compile upon your principal and previous earnings to boost passive wealth compounding.',
601:     faqs: [
602:       { q: 'Why is compound interest so effective?', a: 'Because earnings start yielding their own returns, compounding exponentially over longer investment timelines.' }
603:     ]
604:   },
605: 
606:   'investment-calculator': {
607:     id: 'investment-calculator',
608:     name: 'Investment Planner',
609:     slug: 'investment-calculator',
610:     category: 'investment',
611:     description: 'Solve general return curves, compare risk yields, and map out long-term investment asset models.',
612:     keywords: 'investment returns, asset performance, wealth planner',
613:     inputs: [
614:       { id: 'start', label: 'Starting Capital', type: 'number', default: 20000, min: 0, max: 20000000, step: 1000, prefix: '$' },
615:       { id: 'add', label: 'Additional Monthly Sum', type: 'number', default: 500, min: 0, max: 200000, step: 50, prefix: '$' },
616:       { id: 'yield', label: 'Expected Return (%)', type: 'number', default: 10, min: 1, max: 40, step: 0.5, suffix: '%' },
617:       { id: 'term', label: 'Timeline Duration', type: 'number', default: 15, min: 1, max: 50, step: 1, suffix: 'Years' }
618:     ],
619:     calculate: (inputs, currency) => {
620:       // Re-use logic for compounding monthly investment growth
621:       const start = Number(inputs.start) || 0;
622:       const add = Number(inputs.add) || 0;
623:       const yRate = Number(inputs.yield) || 0;
624:       const term = Number(inputs.term) || 1;
625: 
626:       let balance = start;
627:       let investedPortion = start;
628:       const r = yRate / 100 / 12;
629: 
630:       const scheduleRows: (string | number)[][] = [];
631: 
632:       for (let y = 1; y <= term; y++) {
633:         for (let m = 0; m < 12; m++) {
634:           balance = (balance + add) * (1 + r);
635:           investedPortion += add;
636:         }
637:         scheduleRows.push([
638:           `Year ${y}`,
639:           formatVal(investedPortion, currency),
640:           formatVal(balance - investedPortion, currency),
641:           formatVal(balance, currency)
642:         ]);
643:       }
644: 
645:       return {
646:         cards: [
647:           { id: 'endingVal', label: 'Projected Portfolio Value', value: formatVal(balance, currency), type: 'primary' },
648:           { id: 'investmentPure', label: 'Net Deposits Made', value: formatVal(investedPortion, currency), type: 'neutral' },
649:           { id: 'interestPure', label: 'Market Investment Gains', value: formatVal(balance - investedPortion, currency), type: 'success' }
650:         ],
651:         chartType: 'area',
652:         chartData: [
653:           { name: 'Initial Capital', value: start, color: '#475569' },
654:           { name: 'Cumulative Deposits', value: investedPortion - start, color: '#3b82f6' },
655:           { name: 'Earned Profits', value: balance - investedPortion, color: '#10b981' }
656:         ],
657:         schedule: {
658:           headers: ['Year', 'Net Deposits', 'Investment ROI', 'Projected Balance'],
659:           rows: scheduleRows
660:         }
661:       };
662:     },
663:     aboutText: 'Project your long-term portfolio growth using customized equity returns, contribution rates, and compounding milestones.',
664:     faqs: [
665:       { q: 'What returns should I expect?', a: 'Historically, broad-market index funds (like S&P 500 trackers) net roughly 8% to 10% average annualized growth before inflation.' }
666:     ]
667:   },
668: 
669:   'savings-calculator': {
670:     id: 'savings-calculator',
671:     name: 'Goal Savings Calculator',
672:     slug: 'savings-calculator',
673:     category: 'investment',
674:     description: 'Establish saving milestones or back-calculate monthly required sums to hit specific cash goals.',
675:     keywords: 'savings goal, compound interest savings, deposit schedule',
676:     inputs: [
677:       { id: 'goal', label: 'Target Savings Goal', type: 'number', default: 100000, min: 1000, max: 100000000, step: 5000, prefix: '$' },
678:       { id: 'starting', label: 'Existing Balance', type: 'number', default: 5000, min: 0, max: 1000000, step: 500, prefix: '$' },
679:       { id: 'apy', label: 'High-Yield savings APY (%)', type: 'number', default: 4.5, min: 0.1, max: 20, step: 0.1, suffix: '%' },
680:       { id: 'years', label: 'Target Savings Deadline', type: 'number', default: 5, min: 1, max: 40, step: 1, suffix: 'Years' }
681:     ],
682:     calculate: (inputs, currency) => {
683:       const target = Number(inputs.goal) || 0;
684:       const starting = Number(inputs.starting) || 0;
685:       const apy = Number(inputs.apy) || 0;
686:       const years = Number(inputs.years) || 1;
687: 
688:       const monthlyRate = apy / 12 / 100;
689:       const totalMonths = years * 12;
690: 
691:       // Balance needed to build via recurring contributions
692:       const fvStarting = starting * Math.pow(1 + monthlyRate, totalMonths);
693:       const remainingNeed = target - fvStarting;
694: 
695:       let monthlyD = 0;
696:       if (remainingNeed > 0) {
697:         if (monthlyRate === 0) {
698:           monthlyD = remainingNeed / totalMonths;
699:         } else {
700:           monthlyD = remainingNeed / (((Math.pow(1 + monthlyRate, totalMonths)) - 1) / monthlyRate);
701:         }
702:       }
703: 
704:       const totalDeposited = starting + (monthlyD * totalMonths);
705:       const earnedYield = target - totalDeposited;
706: 
707:       return {
708:         cards: [
709:           { id: 'monthlyDep', label: 'Required Monthly Deposit', value: formatVal(monthlyD, currency), type: 'primary' },
710:           { id: 'interestGained', label: 'Guaranteed Interest Yield', value: formatVal(Math.max(0, earnedYield), currency), type: 'success' },
711:           { id: 'depositSum', label: 'Total Cash Deposited', value: formatVal(totalDeposited, currency), type: 'neutral' }
712:         ],
713:         chartType: 'donut',
714:         chartData: [
715:           { name: 'Initial Deposit', value: starting, color: '#475569' },
716:           { name: 'Calculated Monthly Deposits', value: Math.max(0, monthlyD * totalMonths), color: '#3b82f6' },
717:           { name: 'Earned Savings Interest', value: Math.max(0, earnedYield), color: '#10b981' }
718:         ],
719:         extraMsg: remainingNeed <= 0 ? {
720:           text: 'Success: Your existing balance will grow past your target savings goal thanks to compounding yields without further contributions!',
721:           type: 'success'
722:         } : undefined
723:       };
724:     },
725:     aboutText: 'This calculator solves the required regular savings contribution needed to reach your desired target balance.',
726:     faqs: [
727:       { q: 'How does high-yield APY impact goals?', a: 'Higher APYs reduce how much matching physical cash you must deposit from your paycheck, letting compound yields do the heavy lifting.' }
728:     ]
729:   },
730: 
731:   'retirement-calculator': {
732:     id: 'retirement-calculator',
733:     name: 'Retirement Planner',
734:     slug: 'retirement-calculator',
735:     category: 'investment',
736:     description: 'Map retirement balances, test the famous 4% rule, and identify age funding gaps.',
737:     keywords: 'retirement calculator, F.I.R.E. movement, pension check, safe withdrawal',
738:     inputs: [
739:       { id: 'age', label: 'Current Age', type: 'number', default: 30, min: 18, max: 79 },
740:       { id: 'retireAge', label: 'Retirement Target Age', type: 'number', default: 65, min: 50, max: 90 },
741:       { id: 'expectancy', label: 'Life Expectancy', type: 'number', default: 85, min: 70, max: 110 },
742:       { id: 'current', label: 'Current Retirement Fund', type: 'number', default: 45000, min: 0, max: 50000000, step: 5000, prefix: '$' },
743:       { id: 'contrib', label: 'Monthly Additions', type: 'number', default: 600, min: 0, max: 50000, step: 50, prefix: '$' },
744:       { id: 'roi', label: 'Compound Return Rate (%)', type: 'number', default: 8.5, min: 1, max: 25, step: 0.1, suffix: '%' },
745:       { id: 'inflation', label: 'Averaged Inflation Rate (%)', type: 'number', default: 3, min: 0, max: 15, step: 0.1, suffix: '%' }
746:     ],
747:     calculate: (inputs, currency) => {
748:       const age = Number(inputs.age) || 30;
749:       const retireAge = Number(inputs.retireAge) || 65;
750:       const expectancy = Number(inputs.expectancy) || 85;
751:       const current = Number(inputs.current) || 0;
752:       const contrib = Number(inputs.contrib) || 0;
753:       const roi = Number(inputs.roi) || 0;
754:       const inflation = Number(inputs.inflation) || 3;
755: 
756:       const accumulationYears = retireAge - age;
757:       const decumulationYears = expectancy - retireAge;
758: 
759:       // Real rate of return (inflation-adjusted)
760:       const realRoi = (1 + roi / 100) / (1 + inflation / 100) - 1;
761:       const monthlyRealRoi = realRoi / 12;
762: 
763:       let corpus = current;
764:       let totalContributions = current;
765:       const totalMonths = accumulationYears * 12;
766: 
767:       for (let m = 0; m < totalMonths; m++) {
768:         corpus = (corpus + contrib) * (1 + monthlyRealRoi);
769:         totalContributions += contrib;
770:       }
771: 
772:       // Safe withdrawal (4% rule)
773:       const annualPITIWith = corpus * 0.04;
774:       const monthlyWith = annualPITIWith / 12;
775: 
776:       const totalWithdrawn = annualPITIWith * decumulationYears;
777: 
778:       return {
779:         cards: [
780:           { id: 'nestEgg', label: 'Corpus Goal at Retirement (Real Val)', value: formatVal(corpus, currency), type: 'primary' },
781:           { id: 'monthlyRetire', label: 'Monthly Income (4% Safe Draw)', value: formatVal(monthlyWith, currency), type: 'success' },
782:           { id: 'deposits', label: 'Net Future Contributions', value: formatVal(totalContributions - current, currency), type: 'neutral' }
783:         ],
784:         chartType: 'stacked-bar',
785:         chartData: [
786:           { name: 'Self Deposited Funds', value: totalContributions, color: '#3b82f6' },
787:           { name: 'Net Real Growth Yields', value: Math.max(0, corpus - totalContributions), color: '#10b981' }
788:         ],
789:         extraMsg: {
790:           text: `Based on a 4% safe withdrawal rate, your corpus can provide ${formatVal(annualPITIWith, currency)} per year for ${decumulationYears} retirement years.`,
791:           type: 'info'
792:         }
793:       };
794:     },
795:     aboutText: 'This retirement modeling engine processes realistic returns and integrates continuous inflation decay to check target comfort levels.',
796:     faqs: [
797:       { q: 'What is the 4% Safe Withdrawal Rule?', a: 'A standard benchmark suggesting you can withdraw 4% of your starting retirement portfolio value during year one, and adjust that sum for inflation yearly without depleting cash deposits.' }
798:     ]
799:   },
800: 
801:   '401k-calculator': {
802:     id: '401k-calculator',
803:     name: '401K Matching Calculator',
804:     slug: '401k-calculator',
805:     category: 'investment',
806:     description: 'Optimize your workplace 401K balance, calculate matching contributions, and watch potential tax-deferred growth curves.',
807:     keywords: '401K, 401k plan, corporate matching',
808:     inputs: [
809:       { id: 'salary', label: 'Gross Annual Salary', type: 'number', default: 80000, min: 1000, max: 10000000, step: 2000, prefix: '$' },
810:       { id: 'contrib', label: 'Your Contribution (%)', type: 'number', default: 6, min: 0, max: 100, step: 1, suffix: '%' },
811:       { id: 'match', label: 'Employer Match Rate (%)', type: 'number', default: 50, min: 0, max: 150, step: 5, suffix: '% of your deposit' },
812:       { id: 'matchCap', label: 'Employer Matching Limit (%)', type: 'number', default: 6, min: 0, max: 20, step: 1, suffix: '% of salary' },
813:       { id: 'roi', label: 'Average Growth APY (%)', type: 'number', default: 8, min: 1, max: 25, step: 0.1, suffix: '%' },
814:       { id: 'years', label: 'Investment Time Frame', type: 'number', default: 20, min: 1, max: 50, step: 1, suffix: 'Years' }
815:     ],
816:     calculate: (inputs, currency) => {
817:       const salary = Number(inputs.salary) || 0;
818:       const contrib = Number(inputs.contrib) || 0;
819:       const match = Number(inputs.match) || 0;
820:       const matchCap = Number(inputs.matchCap) || 0;
821:       const roi = Number(inputs.roi) || 0;
822:       const years = Number(inputs.years) || 1;
823: 
824:       // Annual employee contribution
825:       const annualEmployee = salary * (contrib / 100);
826: 
827:       // Annual employer matching
828:       const effectiveMatchRate = Math.min(contrib, matchCap);
829:       const annualEmployer = (salary * (effectiveMatchRate / 100)) * (match / 100);
830: 
831:       const annualTotal = annualEmployee + annualEmployer;
832:       let balance = 0;
833:       const r = roi / 100;
834: 
835:       for (let y = 1; y <= years; y++) {
836:         balance = (balance + annualTotal) * (1 + r);
837:       }
838: 
839:       const totalContribEmployee = annualEmployee * years;
840:       const totalContribEmployer = annualEmployer * years;
841:       const totalInterest = balance - (totalContribEmployee + totalContribEmployer);
842: 
843:       return {
844:         cards: [
845:           { id: 'balance401', label: 'Projected 401K Balance', value: formatVal(balance, currency), type: 'primary' },
846:           { id: 'matchGain', label: 'Free Employer Match (Total)', value: formatVal(totalContribEmployer, currency), type: 'success' },
847:           { id: 'employeeFund', label: 'Your Contribution Cost', value: formatVal(totalContribEmployee, currency), type: 'neutral' }
848:         ],
849:         chartType: 'pie',
850:         chartData: [
851:           { name: 'Self Funded', value: totalContribEmployee, color: '#3b82f6' },
852:           { name: 'Employer Match', value: totalContribEmployer, color: '#10b981' },
853:           { name: 'Growth Market returns', value: Math.max(0, totalInterest), color: '#60a5fa' }
854:         ],
855:         extraMsg: {
856:           text: `You have raised an extra ${formatVal(annualEmployer, currency)} of free annual retirement funding through corporate match plans.`,
857:           type: 'success'
858:         }
859:       };
860:     },
861:     aboutText: 'This 401K matching simulator parses standard vesting limits, corporate sharing programs, and tax-deferred investment calculations.',
862:     faqs: [
863:       { q: 'What is corporate matching limit?', a: 'Workplaces cap their dollar-for-dollar contributions up to a specific percentage of employee wages (like 50% match up to 6%). Always maximize standard caps!' }
864:     ]
865:   },
866: 
867:   'roi-calculator': {
868:     id: 'roi-calculator',
869:     name: 'ROI Calculator',
870:     slug: 'roi-calculator',
871:     category: 'investment',
872:     description: 'Calculate direct Return on Investment or annualized compound profit rates to grade trades.',
873:     keywords: 'roi, return on investment, business yields, trade profit',
874:     inputs: [
875:       { id: 'initial', label: 'Initial Investment Capital', type: 'number', default: 5000, min: 1, max: 100000000, step: 250, prefix: '$' },
876:       { id: 'final', label: 'Asset Final Value', type: 'number', default: 8500, min: 0, max: 100000000, step: 250, prefix: '$' },
877:       { id: 'length', label: 'Holding Period (Years)', type: 'number', default: 3, min: 0.1, max: 50, step: 0.5, suffix: 'Years' }
878:     ],
879:     calculate: (inputs, currency) => {
880:       const initial = Number(inputs.initial) || 1;
881:       const final = Number(inputs.final) || 0;
882:       const length = Number(inputs.length) || 1;
883: 
884:       const profit = final - initial;
885:       const roi = (profit / initial) * 100;
886:       const annualized = (Math.pow(final / initial, 1 / length) - 1) * 100;
887: 
888:       return {
889:         cards: [
890:           { id: 'roi', label: 'Simple Return (ROI)', value: `${roi.toFixed(2)}%`, type: roi >= 0 ? 'success' : 'danger' },
891:           { id: 'profit', label: 'Net Profit/Loss Return', value: formatVal(profit, currency), type: profit >= 0 ? 'success' : 'danger' },
892:           { id: 'annualized', label: 'Annualized Compound Yield', value: `${annualized.toFixed(2)}%`, type: annualized >= 0 ? 'success' : 'danger' }
893:         ],
894:         chartType: 'bar',
895:         chartData: [
896:           { name: 'Initial Capital', value: initial, color: '#475569' },
897:           { name: 'Final Asset Value', value: final, color: '#3b82f6' }
898:         ]
899:       };
900:     },
901:     aboutText: 'The essential metric used to weigh the financial effectiveness of trades, real estate flips, or corporate capital flows.',
902:     faqs: [
903:       { q: 'Simple ROI vs. Annualized ROI?', a: 'Simple ROI tracks overall cash performance. Annualized ROI incorporates the timeframe, allowing standard audits between assets held for different durations.' }
904:     ]
905:   },
906: 
907:   'break-even-calculator': {
908:     id: 'break-even-calculator',
909:     name: 'Break-Even Calculator',
910:     slug: 'break-even-calculator',
911:     category: 'investment',
912:     description: 'Find the minimum unit counts and revenues required to recover initial business operational costs.',
913:     keywords: 'break even, startup cost sheet, cost benefit spreadsheet, variable cost units',
914:     inputs: [
915:       { id: 'fixed', label: 'Total Annual Fixed Costs', type: 'number', default: 15000, min: 0, max: 50000000, step: 500, prefix: '$' },
916:       { id: 'variable', label: 'Variable Cost per Unit', type: 'number', default: 15, min: 0, max: 10000, step: 1, prefix: '$' },
917:       { id: 'price', label: 'Selling Price per Unit', type: 'number', default: 45, min: 0.1, max: 10000, step: 1, prefix: '$' }
918:     ],
919:     calculate: (inputs, currency) => {
920:       const fixed = Number(inputs.fixed) || 0;
921:       const variable = Number(inputs.variable) || 0;
922:       const price = Number(inputs.price) || 0.1;
923: 
924:       const margin = price - variable;
925:       let units = 0;
926:       if (margin > 0) {
927:         units = fixed / margin;
928:       }
929:       const breakEvenRevenue = units * price;
930: 
931:       return {
932:         cards: [
933:           { id: 'beUnits', label: 'Minimum Required Units Sold', value: Math.ceil(units).toLocaleString(), type: 'primary' },
934:           { id: 'beRevenue', label: 'Break-Even Revenue Goal', value: formatVal(breakEvenRevenue, currency), type: 'success' },
935:           { id: 'marginCell', label: 'Contribution Margin per Unit', value: formatVal(margin, currency), type: 'neutral' }
936:         ],
937:         chartType: 'donut',
938:         chartData: [
939:           { name: 'Fixed Overhead Portion', value: fixed, color: '#f87171' },
940:           { name: 'Profit Contribution Margin', value: margin, color: '#34d399' }
941:         ]
942:       };
943:     },
944:     aboutText: 'Audits startup profitability models by factoring raw operational overheads and variable unit metrics.',
945:     faqs: [
946:       { q: 'What are fixed costs?', a: 'Corporate overheads that remain unchanged regardless of unit creation volumes (e.g. factory rents, management wages, utility leases).' }
947:     ]
948:   },
949: 
950:   // ==========================================
951:   // LOAN STACK SUB-PORTFOLIOS
952:   // ==========================================
953:   'auto-loan-calculator': {
954:     id: 'auto-loan-calculator',
955:     name: 'Auto Loan Estimator',
956:     slug: 'auto-loan-calculator',
957:     category: 'loan',
958:     description: 'Calculate monthly vehicle installments with taxes, trade-in values, dealer doc fees, and amortization.',
959:     keywords: 'car loan, vehicle cost monthly, trade-in tax benefit, auto loan apr',
960:     inputs: [
961:       { id: 'price', label: 'Vehicle Purchase Price', type: 'number', default: 35000, min: 2000, max: 500000, step: 1000, prefix: '$' },
962:       { id: 'down', label: 'Cash Down Payment', type: 'number', default: 5000, min: 0, max: 200000, step: 500, prefix: '$' },
963:       { id: 'trade', label: 'Trade-In Valuation', type: 'number', default: 2000, min: 0, max: 200000, step: 500, prefix: '$' },
964:       { id: 'rate', label: 'Auto Finance APY (%)', type: 'number', default: 6.2, min: 0.1, max: 35, step: 0.1, suffix: '%' },
965:       { id: 'months', label: 'Finance Term (Months)', type: 'number', default: 60, min: 12, max: 96, step: 12, suffix: 'Months' },
966:       { id: 'taxRate', label: 'Local Vehicle Tax (%)', type: 'number', default: 6.5, min: 0, max: 20, step: 0.1, suffix: '%' },
967:       { id: 'fees', label: 'Dealer Doc & Title Fees', type: 'number', default: 850, min: 0, max: 10000, step: 50, prefix: '$' }
968:     ],
969:     calculate: (inputs, currency) => {
970:       const price = Number(inputs.price) || 0;
971:       const down = Number(inputs.down) || 0;
972:       const trade = Number(inputs.trade) || 0;
973:       const rate = Number(inputs.rate) || 0;
974:       const months = Number(inputs.months) || 60;
975:       const taxRate = Number(inputs.taxRate) || 0;
976:       const fees = Number(inputs.fees) || 0;
977: 
978:       // Tax calculations
979:       const taxableAmount = price - trade; // state tax reduction credit in major jurisdictions
980:       const tax = Math.max(0, taxableAmount * (taxRate / 100));
981: 
982:       const principalToFin = price - down - trade + tax + fees;
983: 
984:       const monthlyRate = rate / 12 / 100;
985:       let emi = 0;
986:       if (monthlyRate === 0) {
987:         emi = principalToFin / months;
988:       } else {
989:         emi = (principalToFin * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
990:       }
991: 
992:       const totalInterest = (emi * months) - principalToFin;
993:       const overallVehiclePaidAmount = price + totalInterest + tax + fees;
994: 
995:       return {
996:         cards: [
997:           { id: 'monthlyCost', label: 'Monthly Car Payment', value: formatVal(emi, currency), type: 'primary' },
998:           { id: 'pNetToFin', label: 'Total Amount Borrowed', value: formatVal(principalToFin, currency), type: 'neutral' },
999:           { id: 'carTotal', label: 'Overall Lifetime Cash Cost', value: formatVal(overallVehiclePaidAmount, currency), type: 'success' }
1000:         ],
1001:         chartType: 'donut',
1002:         chartData: [
1003:           { name: 'Base Car Capital', value: price, color: '#3b82f6' },
1004:           { name: 'Vehicle Sales Tax', value: tax, color: '#f59e0b' },
1005:           { name: 'Doc & Registration Fees', value: fees, color: '#94a3b8' },
1006:           { name: 'Auto Loan Interest Cost', value: totalInterest, color: '#ef4444' }
1007:         ]
1008:       };
1009:     },
1010:     aboutText: 'This auto calculator integrates state vehicle tax credits, doc files, and lifetime finance depreciation variables.',
1011:     faqs: [
1012:       { q: 'Why do finance terms matter?', a: 'Longer auto terms (like 72 or 84 months) lower current monthly payments, but dramatically increase paid interest obligations.' }
1013:     ]
1014:   },
1015: 
1016:   'personal-loan-calculator': {
1017:     id: 'personal-loan-calculator',
1018:     name: 'Personal Loan Planner',
1019:     slug: 'personal-loan-calculator',
1020:     category: 'loan',
1021:     description: 'Weigh unsecured loans, discover matching monthly charges, and review APR impact including origination overhead points.',
1022:     keywords: 'origination fees, signature loan, unsecured credit, personal APR APR',
1023:     inputs: [
1024:       { id: 'principal', label: 'Principal Sum', type: 'number', default: 15000, min: 500, max: 1000000, step: 500, prefix: '$' },
1025:       { id: 'rate', label: 'Nominal APR Rate (%)', type: 'number', default: 10.5, min: 0.1, max: 36, step: 0.1, suffix: '%' },
1026:       { id: 'term', label: 'Repayment Term', type: 'number', default: 3, min: 1, max: 10, step: 1, suffix: 'Years' },
1027:       { id: 'feeRate', label: 'Origination Fee (%)', type: 'number', default: 3, min: 0, max: 15, step: 0.5, suffix: '%' }
1028:     ],
1029:     calculate: (inputs, currency) => {
1030:       const principal = Number(inputs.principal) || 0;
1031:       const rate = Number(inputs.rate) || 0;
1032:       const termYears = Number(inputs.term) || 3;
1033:       const feeRate = Number(inputs.feeRate) || 0;
1034: 
1035:       const feeAmt = principal * (feeRate / 100);
1036:       const netYieldCash = principal - feeAmt; // funds paid out to borrower
1037: 
1038:       const months = termYears * 12;
1039:       const monthlyRate = rate / 12 / 100;
1040:       let emi = 0;
1041:       if (monthlyRate === 0) {
1042:         emi = principal / months;
1043:       } else {
1044:         emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
1045:       }
1046: 
1047:       const totalInterest = (emi * months) - principal;
1048: 
1049:       return {
1050:         cards: [
1051:           { id: 'emi', label: 'Installment EMI Payment', value: formatVal(emi, currency), type: 'primary' },
1052:           { id: 'cashOut', label: 'Funds Deposited (Net)', value: formatVal(netYieldCash, currency), type: 'success' },
1053:           { id: 'fees', label: 'Deducted Origination Fee', value: formatVal(feeAmt, currency), type: 'danger' }
1054:         ],
1055:         chartType: 'pie',
1056:         chartData: [
1057:           { name: 'Funds Standard Yield', value: netYieldCash, color: '#3b82f6' },
1058:           { name: 'Lender Origination Fee', value: feeAmt, color: '#fb923c' },
1059:           { name: 'Lifetime Interest Cost', value: totalInterest, color: '#ef4444' }
1060:         ]
1061:       };
1062:     },
1063:     aboutText: 'This personal signature loan simulator highlights the gap between nominal APR and net funding yields.',
1064:     faqs: [
1065:       { q: 'How does an unsecured loan work?', a: 'Lenders issue unsecured signature funding based purely on borrower credit profiles without matching physical asset targets like real estate or car titles.' }
1066:     ]
1067:   },
1068: 
1069:   'student-loan-calculator': {
1070:     id: 'student-loan-calculator',
1071:     name: 'Student Loan Repayer',
1072:     slug: 'student-loan-calculator',
1073:     category: 'loan',
1074:     description: 'Factor student loan obligations against income, analyze extended repayment plan variants, and compare options.',
1075:     keywords: 'student loan, college debt, deferment interest, direct federal loan',
1076:     inputs: [
1077:       { id: 'balance', label: 'Current Student Debt Balance', type: 'number', default: 40000, min: 1000, max: 500000, step: 1000, prefix: '$' },
1078:       { id: 'rate', label: 'Averaged Interest Rate (%)', type: 'number', default: 5.5, min: 0.1, max: 15, step: 0.1, suffix: '%' },
1079:       { id: 'income', label: 'Your Current Annual Income', type: 'number', default: 55000, min: 0, max: 1000000, step: 2000, prefix: '$' }
1080:     ],
1081:     calculate: (inputs, currency) => {
1082:       const balance = Number(inputs.balance) || 0;
1083:       const rate = Number(inputs.rate) || 0;

(Output capped at 50 KB. Showing lines 1-1083. Use offset=1084 to continue.)
