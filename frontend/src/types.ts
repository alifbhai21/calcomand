export type Category = 'basic' | 'investment' | 'loan' | 'mortgage' | 'tax' | 'other';

export type InputType = 'number' | 'select' | 'toggle' | 'debts';

export interface InputConfig {
  id: string;
  label: string;
  type: InputType;
  default: any;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  options?: { value: string | number; label: string }[];
  suffix?: string;
  prefix?: string;
  help?: string;
}

export interface ResultCard {
  id: string;
  label: string;
  value: string | number;
  type: 'primary' | 'danger' | 'success' | 'neutral';
  isCurrency?: boolean;
}

export interface ChartDataItem {
  name: string;
  value: number;
  color?: string;
}

export interface AmortizationSchedule {
  headers: string[];
  rows: (string | number)[][];
}

export interface CalculatorResult {
  cards: ResultCard[];
  chartData?: ChartDataItem[];
  chartType?: 'pie' | 'bar' | 'line' | 'donut' | 'area' | 'double-line' | 'horizontal-bar' | 'stacked-bar';
  schedule?: AmortizationSchedule;
  extraMsg?: { text: string; type: 'warning' | 'info' | 'success' };
}

export interface FAQItem {
  q: string;
  a: string;
}

export interface CalculatorSpec {
  id: string;
  name: string;
  slug: string;
  category: Category;
  description: string;
  keywords: string;
  inputs: InputConfig[];
  calculate: (inputs: Record<string, any>, currencySymbol: string) => CalculatorResult;
  aboutText: string;
  faqs: FAQItem[];
}
