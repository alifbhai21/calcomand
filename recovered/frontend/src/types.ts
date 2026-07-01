
1: export type Category = 'basic' | 'investment' | 'loan' | 'mortgage' | 'tax' | 'other';
2: 
3: export type InputType = 'number' | 'select' | 'toggle' | 'debts';
4: 
5: export interface InputConfig {
6:   id: string;
7:   label: string;
8:   type: InputType;
9:   default: any;
10:   min?: number;
11:   max?: number;
12:   step?: number;
13:   placeholder?: string;
14:   options?: { value: string | number; label: string }[];
15:   suffix?: string;
16:   prefix?: string;
17:   help?: string;
18: }
19: 
20: export interface ResultCard {
21:   id: string;
22:   label: string;
23:   value: string | number;
24:   type: 'primary' | 'danger' | 'success' | 'neutral';
25:   isCurrency?: boolean;
26: }
27: 
28: export interface ChartDataItem {
29:   name: string;
30:   value: number;
31:   color?: string;
32: }
33: 
34: export interface AmortizationSchedule {
35:   headers: string[];
36:   rows: (string | number)[][];
37: }
38: 
39: export interface CalculatorResult {
40:   cards: ResultCard[];
41:   chartData?: ChartDataItem[];
42:   chartType?: 'pie' | 'bar' | 'line' | 'donut' | 'area' | 'double-line' | 'horizontal-bar' | 'stacked-bar';
43:   schedule?: AmortizationSchedule;
44:   extraMsg?: { text: string; type: 'warning' | 'info' | 'success' };
45: }
46: 
47: export interface FAQItem {
48:   q: string;
49:   a: string;
50: }
51: 
52: export interface CalculatorSpec {
53:   id: string;
54:   name: string;
55:   slug: string;
56:   category: Category;
57:   description: string;
58:   keywords: string;
59:   inputs: InputConfig[];
60:   calculate: (inputs: Record<string, any>, currencySymbol: string) => CalculatorResult;
61:   aboutText: string;
62:   faqs: FAQItem[];
63: }

(End of file - total 63 lines)
