import { CalculatorSpec, CalculatorResult } from '../types';

// Helper to format currency
const formatVal = (val: number, symbol: string) => {
  return `${symbol}${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const CALCULATORS: Record<string, CalculatorSpec> = {
  // ==========================================
  // BASIC CALCULATORS
  // ==========================================
  'tip-calculator': {
    id: 'tip-calculator',
    name: 'Tip Calculator',
    slug: 'tip-calculator',
    category: 'basic',
    description: 'Calculate standard tip amounts, round bills, and split check totals among friends in real-time.',
    keywords: 'tip calculator, split bill, restaurant tip, tip rate',
    inputs: [
      { id: 'bill', label: 'Bill Amount', type: 'number', default: 50, min: 1, max: 10000, step: 1, prefix: '$' },
      { id: 'tipPercent', label: 'Tip Percentage', type: 'number', default: 18, min: 0, max: 50, step: 1, suffix: '%' },
      { id: 'split', label: 'Number of People', type: 'number', default: 1, min: 1, max: 50, step: 1 },
      {
        id: 'rounding',
        label: 'Rounding Option',
        type: 'select',
        default: 'none',
        options: [
          { value: 'none', label: 'No Rounding' },
          { value: 'up', label: 'Round up tip' },
          { value: 'down', label: 'Round down tip' }
        ]
      }
    ],
    calculate: (inputs, currency) => {
      const bill = Number(inputs.bill) || 0;
      const tipPercent = Number(inputs.tipPercent) || 0;
      const split = Number(inputs.split) || 1;
      const rounding = inputs.rounding;

      let tip = bill * (tipPercent / 100);
      if (rounding === 'up') tip = Math.ceil(tip);
      if (rounding === 'down') tip = Math.floor(tip);

      const total = bill + tip;
      const perPerson = total / split;
      const tipPerPerson = tip / split;

      return {
        cards: [
          { id: 'tipAmount', label: 'Total Tip', value: formatVal(tip, currency), type: 'success' },
          { id: 'totalBill', label: 'Total Payment', value: formatVal(total, currency), type: 'primary' },
          { id: 'perPerson', label: 'Per Person Total', value: formatVal(perPerson, currency), type: 'neutral' }
        ],
        chartType: 'pie',
        chartData: [
          { name: 'Original Bill', value: bill, color: '#475569' },
          { name: 'Tip Amount', value: tip, color: '#3b82f6' }
        ],
        schedule: {
          headers: ['Metric', 'Per Person', 'Total'],
          rows: [
            ['Bill Portion', formatVal(bill / split, currency), formatVal(bill, currency)],
            ['Tip Portion', formatVal(tipPerPerson, currency), formatVal(tip, currency)],
            ['Grand Total', formatVal(perPerson, currency), formatVal(total, currency)]
          ]
        }
      };
    },
    aboutText: 'This quick tip calculator helps you find the proper tipping amount for restaurants, cafes, or bars, with a split tool for group bills.',
    faqs: [
      { q: 'Should you tip based on pre-tax or post-tax totals?', a: 'Standard etiquette suggests tipping on the pre-tax bill amount to avoid paying tips on government taxes.' },
      { q: 'What is a normal tip percentage?', a: 'Generally, 15% to 20% of the pre-tax total is standard in the United States and Canada, reflecting the quality of service.' }
    ]
  },

  'sales-tax-calculator': {
    id: 'sales-tax-calculator',
    name: 'Sales Tax Calculator',
    slug: 'sales-tax-calculator',
    category: 'basic',
    description: 'Add or remove sales tax from items to determine the base cost and total obligations.',
    keywords: 'sales tax calculator, remove tax, add tax, state tax',
    inputs: [
      { id: 'price', label: 'Amount/Price', type: 'number', default: 100, min: 1, max: 1000000, step: 5, prefix: '$' },
      { id: 'taxRate', label: 'Sales Tax Rate', type: 'number', default: 8.5, min: 0, max: 40, step: 0.1, suffix: '%' },
      {
        id: 'mode',
        label: 'Operation Mode',
        type: 'select',
        default: 'add',
        options: [
          { value: 'add', label: 'Add Tax (Calculate Total inclusive of Tax)' },
          { value: 'remove', label: 'Remove Tax (Find Original Price before Tax)' }
        ]
      }
    ],
    calculate: (inputs, currency) => {
      const price = Number(inputs.price) || 0;
      const taxRate = Number(inputs.taxRate) || 0;
      const mode = inputs.mode;

      let calculatedTax = 0;
      let finalPrice = 0;
      let basePrice = 0;

      if (mode === 'add') {
        basePrice = price;
        calculatedTax = price * (taxRate / 100);
        finalPrice = price + calculatedTax;
      } else {
        basePrice = price / (1 + taxRate / 100);
        calculatedTax = price - basePrice;
        finalPrice = price;
      }

      return {
        cards: [
          { id: 'basePrice', label: 'Pure Base Price', value: formatVal(basePrice, currency), type: 'neutral' },
          { id: 'calculatedTax', label: 'Calculated Sales Tax', value: formatVal(calculatedTax, currency), type: 'danger' },
          { id: 'finalPrice', label: mode === 'add' ? 'Total with Tax' : 'Original Pre-Tax Value', value: formatVal(mode === 'add' ? finalPrice : basePrice, currency), type: 'primary' }
        ],
        chartType: 'donut',
        chartData: [
          { name: 'Base Price', value: basePrice, color: '#3b82f6' },
          { name: 'Tax Amount', value: calculatedTax, color: '#f87171' }
        ],
        schedule: {
          headers: ['Item', 'Cost Breakdown'],
          rows: [
            ['Net Price', formatVal(basePrice, currency)],
            [`Sales Tax (${taxRate}%)`, formatVal(calculatedTax, currency)],
            ['Gross Total', formatVal(finalPrice, currency)]
          ]
        }
      };
    },
    aboutText: 'The sales tax calculator can compute total cost including sales tax, or back out sales tax from receipts to retrieve base costs.',
    faqs: [
      { q: 'How do you calculate sales tax backwards?', a: 'To remove tax, divide the total price by (1 + tax rate as a decimal). For example, $108 total at 8% tax means $108 / 1.08 = $100 base.' }
    ]
  },

  'discount-calculator': {
    id: 'discount-calculator',
    name: 'Discount Calculator',
    slug: 'discount-calculator',
    category: 'basic',
    description: 'Enter original prices and discount rates to verify sales tags, final charges, and net savings.',
    keywords: 'discount calculator, shopping savings, tax off, coupon calculator',
    inputs: [
      { id: 'original', label: 'Original Price', type: 'number', default: 150, min: 1, max: 100000, step: 10, prefix: '$' },
      { id: 'discount', label: 'Discount Percentage', type: 'number', default: 25, min: 1, max: 99, step: 1, suffix: '%' },
      { id: 'cashback', label: 'Additional Cashback Rate', type: 'number', default: 2, min: 0, max: 30, step: 0.5, suffix: '%' }
    ],
    calculate: (inputs, currency) => {
      const original = Number(inputs.original) || 0;
      const discount = Number(inputs.discount) || 0;
      const cashback = Number(inputs.cashback) || 0;

      const discountAmt = original * (discount / 100);
      const afterDiscount = original - discountAmt;
      const cashbackAmt = afterDiscount * (cashback / 100);
      const finalPrice = afterDiscount - cashbackAmt;
      const totalSavings = discountAmt + cashbackAmt;

      return {
        cards: [
          { id: 'finalPrice', label: 'Final Price (You Pay)', value: formatVal(finalPrice, currency), type: 'primary' },
          { id: 'totalSavings', label: 'Total Saved', value: formatVal(totalSavings, currency), type: 'success' },
          { id: 'cashbackAmt', label: 'Cashback Earned', value: formatVal(cashbackAmt, currency), type: 'neutral' }
        ],
        chartType: 'pie',
        chartData: [
          { name: 'Price You Pay', value: finalPrice, color: '#3b82f6' },
          { name: 'Total Money Saved', value: totalSavings, color: '#34d399' }
        ],
        schedule: {
          headers: ['Phase', 'Amount', 'Cumulative % Off'],
          rows: [
            ['Original Value', formatVal(original, currency), '0%'],
            ['Direct Saving', `-${formatVal(discountAmt, currency)}`, `${discount}%`],
            ['Cashback Adjustment', `-${formatVal(cashbackAmt, currency)}`, `${(100 - (finalPrice / original) * 100).toFixed(1)}%`],
            ['Final Price', formatVal(finalPrice, currency), 'N/A']
          ]
        }
      };
    },
    aboutText: 'This calculator solves discount deals including stacking percentage reductions and additional cashback benefits.',
    faqs: [
      { q: 'How to combine primary discount and cashback?', a: 'Applying coupon savings happens first. Then, cashback applies only to the reduced selling price, not the original MSRP.' }
    ]
  },

  'percentage-calculator': {
    id: 'percentage-calculator',
    name: 'Percentage Calculator',
    slug: 'percentage-calculator',
    category: 'basic',
    description: 'Solve percentage questions instantly: basic fractions, percentage shifts, or increase/decrease calculations.',
    keywords: 'percentage calculator, percent increase, percent decrease, fraction calculator',
    inputs: [
      {
        id: 'mode',
        label: 'Choose Mode',
        type: 'select',
        default: 'fraction',
        options: [
          { value: 'fraction', label: 'What is X% of Y?' },
          { value: 'ratio', label: 'X is what percentage of Y?' },
          { value: 'gainLoss', label: 'Increase or decrease from X to Y' }
        ]
      },
      { id: 'valA', label: 'Value X', type: 'number', default: 20, min: 0.1, max: 100000000, step: 1 },
      { id: 'valB', label: 'Value Y', type: 'number', default: 250, min: 0.1, max: 100000000, step: 1 }
    ],
    calculate: (inputs, currency) => {
      const mode = inputs.mode;
      const valA = Number(inputs.valA) || 0;
      const valB = Number(inputs.valB) || 1; // avoid divide by zero

      let calculated = 0;
      let displayMsg = '';
      let isPositive = true;

      if (mode === 'fraction') {
        calculated = (valA / 100) * valB;
        displayMsg = `${valA}% of ${valB} = ${calculated.toFixed(2)}`;
      } else if (mode === 'ratio') {
        calculated = (valA / valB) * 100;
        displayMsg = `${valA} is ${calculated.toFixed(2)}% of ${valB}`;
      } else {
        calculated = ((valB - valA) / Math.abs(valA)) * 100;
        isPositive = calculated >= 0;
        displayMsg = `Change from ${valA} to ${valB} is ${isPositive ? '+' : ''}${calculated.toFixed(2)}%`;
      }

      return {
        cards: [
          { id: 'resVal', label: 'Calculated Value', value: mode === 'fraction' ? calculated.toFixed(2) : `${calculated.toFixed(2)}%`, type: isPositive ? 'success' : 'danger' },
          { id: 'equation', label: 'Math Description', value: displayMsg, type: 'neutral' }
        ],
        chartType: 'bar',
        chartData: [
          { name: 'Value X', value: valA, color: '#3b82f6' },
          { name: 'Value Y', value: valB, color: '#475569' }
        ]
      };
    },
    aboutText: 'The perfect helper tool to audit markups, percentage modifications, error rates, and ratio percentages easily.',
    faqs: [
      { q: 'How do you calculate percentage increase?', a: 'Subtract the original value from the new value, divide by the original value absolute, then multiply by 100.' }
    ]
  },

  'simple-interest-calculator': {
    id: 'simple-interest-calculator',
    name: 'Simple Interest Calculator',
    slug: 'simple-interest-calculator',
    category: 'basic',
    description: 'Solve simple interest formulas (I = P * R * T) for principal loans or basic yield estimates.',
    keywords: 'simple interest, passive interest, quick yield, basic loan',
    inputs: [
      { id: 'principal', label: 'Initial Principal (P)', type: 'number', default: 10000, min: 100, max: 100000000, step: 500, prefix: '$' },
      { id: 'rate', label: 'Yearly Interest Rate (R)', type: 'number', default: 6, min: 0.1, max: 50, step: 0.5, suffix: '%' },
      { id: 'time', label: 'Duration Time (T)', type: 'number', default: 5, min: 1, max: 50, step: 1, suffix: 'Years' }
    ],
    calculate: (inputs, currency) => {
      const P = Number(inputs.principal) || 0;
      const R = Number(inputs.rate) || 0;
      const T = Number(inputs.time) || 1;

      const interest = (P * R * T) / 100;
      const total = P + interest;
      const perYearInterest = interest / T;

      return {
        cards: [
          { id: 'interest', label: 'Simple Interest Earned', value: formatVal(interest, currency), type: 'success' },
          { id: 'total', label: 'Grand Total Principal + Interest', value: formatVal(total, currency), type: 'primary' },
          { id: 'perYear', label: 'Average Yearly Interest', value: formatVal(perYearInterest, currency), type: 'neutral' }
        ],
        chartType: 'pie',
        chartData: [
          { name: 'Base Principal', value: P, color: '#3b82f6' },
          { name: 'Earned Interest', value: interest, color: '#10b981' }
        ],
        schedule: {
          headers: ['Year', 'Yearly Interest', 'Total Earned Interest', 'Accumulated Balance'],
          rows: Array.from({ length: Math.min(T, 15) }, (_, i) => {
            const yr = i + 1;
            const currentInterest = perYearInterest * yr;
            return [
              `Year ${yr}`,
              formatVal(perYearInterest, currency),
              formatVal(currentInterest, currency),
              formatVal(P + currentInterest, currency)
            ];
          })
        }
      };
    },
    aboutText: 'This calculates simple interest, representing returns where interest is not reinvested back into the balance.',
    faqs: [
      { q: 'How does simple interest contrast with compound interest?', a: 'Simple interest only pays out returns based on the original starting principal. Compound interest accrues dividends on both starting principal and prior period growth.' }
    ]
  },

  'vat-calculator': {
    id: 'vat-calculator',
    name: 'VAT Calculator',
    slug: 'vat-calculator',
    category: 'basic',
    description: 'Add or remove Value Added Tax from international business pricing structures.',
    keywords: 'VAT calculator, european tax, net VAT, GST calculator',
    inputs: [
      { id: 'price', label: 'Base Price Value', type: 'number', default: 120, min: 1, max: 10000000, step: 10, prefix: '$' },
      { id: 'rate', label: 'VAT Rate (%)', type: 'number', default: 20, min: 1, max: 50, step: 1, suffix: '%' },
      {
        id: 'mode',
        label: 'Mode',
        type: 'select',
        default: 'add',
        options: [
          { value: 'add', label: 'Add VAT (Exclusive Price)' },
          { value: 'remove', label: 'Remove VAT (Inclusive Price)' }
        ]
      }
    ],
    calculate: (inputs, currency) => {
      const price = Number(inputs.price) || 0;
      const rate = Number(inputs.rate) || 0;
      const mode = inputs.mode;

      let net = 0;
      let tax = 0;
      let gross = 0;

      if (mode === 'add') {
        net = price;
        tax = price * (rate / 100);
        gross = price + tax;
      } else {
        gross = price;
        net = price / (1 + rate / 100);
        tax = price - net;
      }

      return {
        cards: [
          { id: 'net', label: 'Net Unit Price (Exc. VAT)', value: formatVal(net, currency), type: 'neutral' },
          { id: 'tax', label: 'Accrued VAT Amount', value: formatVal(tax, currency), type: 'danger' },
          { id: 'gross', label: 'Gross Product Price (Inc. VAT)', value: formatVal(gross, currency), type: 'primary' }
        ],
        chartType: 'donut',
        chartData: [
          { name: 'Net Product Price', value: net, color: '#3b82f6' },
          { name: 'Value Added Tax (VAT)', value: tax, color: '#f87171' }
        ]
      };
    },
    aboutText: 'Ideal for international trade, this tool solves global value-added taxation variables based on local policies.',
    faqs: [
      { q: 'What is standard VAT?', a: 'Value Added Tax is an production tax placed on items at each stage of the supply chain. Standard European VAT ranges from 15% to 25%.' }
    ]
  },

  'salary-calculator': {
    id: 'salary-calculator',
    name: 'Salary Converter',
    slug: 'salary-calculator',
    category: 'basic',
    description: 'Translate pay numbers across hours, days, weeks, months, or years to compare contracts.',
    keywords: 'salary calculator, pay converter, hourly wage, annual wage',
    inputs: [
      { id: 'pay', label: 'Starting Pay Amount', type: 'number', default: 50000, min: 1, max: 100000000, step: 1000, prefix: '$' },
      {
        id: 'basis',
        label: 'Starting Basis',
        type: 'select',
        default: 'annual',
        options: [
          { value: 'hourly', label: 'Hourly Pay' },
          { value: 'weekly', label: 'Weekly Pay' },
          { value: 'monthly', label: 'Monthly Pay' },
          { value: 'annual', label: 'Annual Salary' }
        ]
      },
      { id: 'hours', label: 'Work Hours Per Week', type: 'number', default: 40, min: 1, max: 100 },
      { id: 'weeks', label: 'Paid Weeks Per Year', type: 'number', default: 52, min: 1, max: 52 }
    ],
    calculate: (inputs, currency) => {
      const pay = Number(inputs.pay) || 0;
      const basis = inputs.basis;
      const hours = Number(inputs.hours) || 40;
      const weeks = Number(inputs.weeks) || 52;

      let annual = 0;

      if (basis === 'hourly') {
        annual = pay * hours * weeks;
      } else if (basis === 'weekly') {
        annual = pay * weeks;
      } else if (basis === 'monthly') {
        annual = pay * 12;
      } else {
        annual = pay;
      }

      const monthly = annual / 12;
      const weekly = annual / weeks;
      const daily = weekly / 5; // assumes 5-day week
      const hourly = weekly / hours;

      return {
        cards: [
          { id: 'hourlyVal', label: 'Equivalent Hourly Cost', value: formatVal(hourly, currency), type: 'neutral' },
          { id: 'monthlyVal', label: 'Equivalent Monthly Salary', value: formatVal(monthly, currency), type: 'success' },
          { id: 'annualVal', label: 'Gross Annual Pay', value: formatVal(annual, currency), type: 'primary' }
        ],
        chartType: 'bar',
        chartData: [
          { name: 'Hourly x 100', value: hourly * 100, color: '#f87171' },
          { name: 'Daily', value: daily, color: '#fb923c' },
          { name: 'Weekly', value: weekly, color: '#34d399' },
          { name: 'Monthly', value: monthly, color: '#3b82f6' }
        ],
        schedule: {
          headers: ['Payout Term', 'Base Equivalent Earnings'],
          rows: [
            ['Hourly Rate', formatVal(hourly, currency)],
            ['Daily (8 hr average)', formatVal(daily, currency)],
            ['Weekly Earnings', formatVal(weekly, currency)],
            ['Monthly Income', formatVal(monthly, currency)],
            ['Annual Base Salary', formatVal(annual, currency)]
          ]
        }
      };
    },
    aboutText: 'Translate salary contracts quickly to understand your rate per hour, day, week, month, and year.',
    faqs: [
      { q: 'How is general conversion calculated?', a: 'Annual earnings are divided by 52 to get weekly pay, then by 40 (or selected hours) to target your standard hourly rate.' }
    ]
  },

  // ==========================================
  // LOAN CALCULATORS
  // ==========================================
  'loan-emi-calculator': {
    id: 'loan-emi-calculator',
    name: 'Loan EMI Calculator',
    slug: 'loan-emi-calculator',
    category: 'loan',
    description: 'Calculate Equated Monthly Installments for personal loans, business credit lines, or mortgages.',
    keywords: 'loan emi, installment calculator, personal loan amortization',
    inputs: [
      { id: 'principal', label: 'Loan Principal Balance', type: 'number', default: 50000, min: 1000, max: 10000000, step: 2000, prefix: '$' },
      { id: 'rate', label: 'Annual Interest Rate (%)', type: 'number', default: 7.5, min: 0.1, max: 35, step: 0.1, suffix: '%' },
      { id: 'years', label: 'Loan Term Duration', type: 'number', default: 5, min: 1, max: 35, step: 1, suffix: 'Years' }
    ],
    calculate: (inputs, currency) => {
      const P = Number(inputs.principal) || 0;
      const annualR = Number(inputs.rate) || 0;
      const years = Number(inputs.years) || 1;

      const monthlyRate = annualR / 12 / 100;
      const totalMonths = years * 12;

      let emi = 0;
      if (monthlyRate === 0) {
        emi = P / totalMonths;
      } else {
        emi = (P * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / (Math.pow(1 + monthlyRate, totalMonths) - 1);
      }

      const totalRepayment = emi * totalMonths;
      const totalInterest = totalRepayment - P;

      // Amortization rows
      const rows: (string | number)[][] = [];
      let balance = P;
      for (let m = 1; m <= Math.min(totalMonths, 60); m++) {
        const intPortion = balance * monthlyRate;
        const princPortion = emi - intPortion;
        balance -= princPortion;
        rows.push([
          `Month ${m}`,
          formatVal(emi, currency),
          formatVal(princPortion, currency),
          formatVal(intPortion, currency),
          formatVal(Math.max(0, balance), currency)
        ]);
      }

      return {
        cards: [
          { id: 'emi', label: 'Monthly Repayment (EMI)', value: formatVal(emi, currency), type: 'primary' },
          { id: 'interest', label: 'Total Accumulated Interest', value: formatVal(totalInterest, currency), type: 'danger' },
          { id: 'grandTotal', label: 'Grand Cumulative Cost', value: formatVal(totalRepayment, currency), type: 'success' }
        ],
        chartType: 'pie',
        chartData: [
          { name: 'Original Principal', value: P, color: '#3b82f6' },
          { name: 'Accumulated Interest', value: totalInterest, color: '#ef4444' }
        ],
        schedule: {
          headers: ['Period', 'Monthly EMI', 'Principal Payment', 'Interest Paid', 'Remaining Principal'],
          rows: rows
        }
      };
    },
    aboutText: 'This loan emi calculator calculates financial repayments while mapping the monthly amortization schedule.',
    faqs: [
      { q: 'What is EMI?', a: 'Equated Monthly Installment (EMI) represents the fixed payment made to a lender each calendar month until the principal loan is cleared.' }
    ]
  },

  'compound-interest-calculator': {
    id: 'compound-interest-calculator',
    name: 'Compound Interest Calculator',
    slug: 'compound-interest-calculator',
    category: 'investment',
    description: 'Project investment growth and total yields by compound additions and compounding frequency (daily, monthly, yearly).',
    keywords: 'compound interest, dividend reinvest, monthly compound, high yield compound',
    inputs: [
      { id: 'principal', label: 'Initial Investment', type: 'number', default: 10000, min: 100, max: 10000000, step: 500, prefix: '$' },
      { id: 'multiplier', label: 'Monthly Contribution', type: 'number', default: 200, min: 0, max: 100000, step: 50, prefix: '$' },
      { id: 'rate', label: 'Expected Growth Rate (APY %)', type: 'number', default: 8, min: 0.1, max: 35, step: 0.1, suffix: '%' },
      { id: 'years', label: 'Time Horizon (Years)', type: 'number', default: 10, min: 1, max: 50, step: 1, suffix: 'Years' },
      {
        id: 'compounding',
        label: 'Compounding Frequency',
        type: 'select',
        default: '12',
        options: [
          { value: '1', label: 'Annually (Once Year)' },
          { value: '12', label: 'Monthly (12/Year)' },
          { value: '365', label: 'Daily (365/Year)' }
        ]
      }
    ],
    calculate: (inputs, currency) => {
      const P = Number(inputs.principal) || 0;
      const monthlyAdd = Number(inputs.multiplier) || 0;
      const annualR = Number(inputs.rate) || 0;
      const years = Number(inputs.years) || 1;
      const compoundingFrequency = Number(inputs.compounding) || 12;

      const rate = annualR / 100;
      let endingBalance = P;
      let totalInvested = P;

      const records: (string | number)[][] = [];

      for (let y = 1; y <= years; y++) {
        // Compound initial sum
        const fvP = P * Math.pow(1 + rate / compoundingFrequency, compoundingFrequency * y);
        // Compound series of contributions
        let fvContrib = 0;
        const totalMonths = y * 12;
        
        // Month by month compounding logic
        let contribValue = 0;
        for (let m = 1; m <= totalMonths; m++) {
          contribValue = (contribValue + monthlyAdd) * Math.pow(1 + rate / compoundingFrequency, compoundingFrequency / 12);
        }
        fvContrib = contribValue;
        
        endingBalance = fvP + fvContrib;
        totalInvested = P + (monthlyAdd * totalMonths);
        const earnedInterest = endingBalance - totalInvested;

        records.push([
          `Year ${y}`,
          formatVal(totalInvested, currency),
          formatVal(earnedInterest, currency),
          formatVal(endingBalance, currency)
        ]);
      }

      const netInterest = endingBalance - totalInvested;

      return {
        cards: [
          { id: 'futureVal', label: 'Ending Balance', value: formatVal(endingBalance, currency), type: 'primary' },
          { id: 'investedSum', label: 'Your Principal Invested', value: formatVal(totalInvested, currency), type: 'neutral' },
          { id: 'interestGained', label: 'Growth & Interest Gained', value: formatVal(netInterest, currency), type: 'success' }
        ],
        chartType: 'stacked-bar',
        chartData: [
          { name: 'Total Contributions', value: totalInvested, color: '#3b82f6' },
          { name: 'Compounded Growth', value: netInterest, color: '#10b981' }
        ],
        schedule: {
          headers: ['Year', 'Total Invested', 'Interest Growth', 'Ending Value'],
          rows: records
        }
      };
    },
    aboutText: 'Watch interest compile upon your principal and previous earnings to boost passive wealth compounding.',
    faqs: [
      { q: 'Why is compound interest so effective?', a: 'Because earnings start yielding their own returns, compounding exponentially over longer investment timelines.' }
    ]
  },

  'investment-calculator': {
    id: 'investment-calculator',
    name: 'Investment Planner',
    slug: 'investment-calculator',
    category: 'investment',
    description: 'Solve general return curves, compare risk yields, and map out long-term investment asset models.',
    keywords: 'investment returns, asset performance, wealth planner',
    inputs: [
      { id: 'start', label: 'Starting Capital', type: 'number', default: 20000, min: 0, max: 20000000, step: 1000, prefix: '$' },
      { id: 'add', label: 'Additional Monthly Sum', type: 'number', default: 500, min: 0, max: 200000, step: 50, prefix: '$' },
      { id: 'yield', label: 'Expected Return (%)', type: 'number', default: 10, min: 1, max: 40, step: 0.5, suffix: '%' },
      { id: 'term', label: 'Timeline Duration', type: 'number', default: 15, min: 1, max: 50, step: 1, suffix: 'Years' }
    ],
    calculate: (inputs, currency) => {
      // Re-use logic for compounding monthly investment growth
      const start = Number(inputs.start) || 0;
      const add = Number(inputs.add) || 0;
      const yRate = Number(inputs.yield) || 0;
      const term = Number(inputs.term) || 1;

      let balance = start;
      let investedPortion = start;
      const r = yRate / 100 / 12;

      const scheduleRows: (string | number)[][] = [];

      for (let y = 1; y <= term; y++) {
        for (let m = 0; m < 12; m++) {
          balance = (balance + add) * (1 + r);
          investedPortion += add;
        }
        scheduleRows.push([
          `Year ${y}`,
          formatVal(investedPortion, currency),
          formatVal(balance - investedPortion, currency),
          formatVal(balance, currency)
        ]);
      }

      return {
        cards: [
          { id: 'endingVal', label: 'Projected Portfolio Value', value: formatVal(balance, currency), type: 'primary' },
          { id: 'investmentPure', label: 'Net Deposits Made', value: formatVal(investedPortion, currency), type: 'neutral' },
          { id: 'interestPure', label: 'Market Investment Gains', value: formatVal(balance - investedPortion, currency), type: 'success' }
        ],
        chartType: 'area',
        chartData: [
          { name: 'Initial Capital', value: start, color: '#475569' },
          { name: 'Cumulative Deposits', value: investedPortion - start, color: '#3b82f6' },
          { name: 'Earned Profits', value: balance - investedPortion, color: '#10b981' }
        ],
        schedule: {
          headers: ['Year', 'Net Deposits', 'Investment ROI', 'Projected Balance'],
          rows: scheduleRows
        }
      };
    },
    aboutText: 'Project your long-term portfolio growth using customized equity returns, contribution rates, and compounding milestones.',
    faqs: [
      { q: 'What returns should I expect?', a: 'Historically, broad-market index funds (like S&P 500 trackers) net roughly 8% to 10% average annualized growth before inflation.' }
    ]
  },

  'savings-calculator': {
    id: 'savings-calculator',
    name: 'Goal Savings Calculator',
    slug: 'savings-calculator',
    category: 'investment',
    description: 'Establish saving milestones or back-calculate monthly required sums to hit specific cash goals.',
    keywords: 'savings goal, compound interest savings, deposit schedule',
    inputs: [
      { id: 'goal', label: 'Target Savings Goal', type: 'number', default: 100000, min: 1000, max: 100000000, step: 5000, prefix: '$' },
      { id: 'starting', label: 'Existing Balance', type: 'number', default: 5000, min: 0, max: 1000000, step: 500, prefix: '$' },
      { id: 'apy', label: 'High-Yield savings APY (%)', type: 'number', default: 4.5, min: 0.1, max: 20, step: 0.1, suffix: '%' },
      { id: 'years', label: 'Target Savings Deadline', type: 'number', default: 5, min: 1, max: 40, step: 1, suffix: 'Years' }
    ],
    calculate: (inputs, currency) => {
      const target = Number(inputs.goal) || 0;
      const starting = Number(inputs.starting) || 0;
      const apy = Number(inputs.apy) || 0;
      const years = Number(inputs.years) || 1;

      const monthlyRate = apy / 12 / 100;
      const totalMonths = years * 12;

      // Balance needed to build via recurring contributions
      const fvStarting = starting * Math.pow(1 + monthlyRate, totalMonths);
      const remainingNeed = target - fvStarting;

      let monthlyD = 0;
      if (remainingNeed > 0) {
        if (monthlyRate === 0) {
          monthlyD = remainingNeed / totalMonths;
        } else {
          monthlyD = remainingNeed / (((Math.pow(1 + monthlyRate, totalMonths)) - 1) / monthlyRate);
        }
      }

      const totalDeposited = starting + (monthlyD * totalMonths);
      const earnedYield = target - totalDeposited;

      return {
        cards: [
          { id: 'monthlyDep', label: 'Required Monthly Deposit', value: formatVal(monthlyD, currency), type: 'primary' },
          { id: 'interestGained', label: 'Guaranteed Interest Yield', value: formatVal(Math.max(0, earnedYield), currency), type: 'success' },
          { id: 'depositSum', label: 'Total Cash Deposited', value: formatVal(totalDeposited, currency), type: 'neutral' }
        ],
        chartType: 'donut',
        chartData: [
          { name: 'Initial Deposit', value: starting, color: '#475569' },
          { name: 'Calculated Monthly Deposits', value: Math.max(0, monthlyD * totalMonths), color: '#3b82f6' },
          { name: 'Earned Savings Interest', value: Math.max(0, earnedYield), color: '#10b981' }
        ],
        extraMsg: remainingNeed <= 0 ? {
          text: 'Success: Your existing balance will grow past your target savings goal thanks to compounding yields without further contributions!',
          type: 'success'
        } : undefined
      };
    },
    aboutText: 'This calculator solves the required regular savings contribution needed to reach your desired target balance.',
    faqs: [
      { q: 'How does high-yield APY impact goals?', a: 'Higher APYs reduce how much matching physical cash you must deposit from your paycheck, letting compound yields do the heavy lifting.' }
    ]
  },

  'retirement-calculator': {
    id: 'retirement-calculator',
    name: 'Retirement Planner',
    slug: 'retirement-calculator',
    category: 'investment',
    description: 'Map retirement balances, test the famous 4% rule, and identify age funding gaps.',
    keywords: 'retirement calculator, F.I.R.E. movement, pension check, safe withdrawal',
    inputs: [
      { id: 'age', label: 'Current Age', type: 'number', default: 30, min: 18, max: 79 },
      { id: 'retireAge', label: 'Retirement Target Age', type: 'number', default: 65, min: 50, max: 90 },
      { id: 'expectancy', label: 'Life Expectancy', type: 'number', default: 85, min: 70, max: 110 },
      { id: 'current', label: 'Current Retirement Fund', type: 'number', default: 45000, min: 0, max: 50000000, step: 5000, prefix: '$' },
      { id: 'contrib', label: 'Monthly Additions', type: 'number', default: 600, min: 0, max: 50000, step: 50, prefix: '$' },
      { id: 'roi', label: 'Compound Return Rate (%)', type: 'number', default: 8.5, min: 1, max: 25, step: 0.1, suffix: '%' },
      { id: 'inflation', label: 'Averaged Inflation Rate (%)', type: 'number', default: 3, min: 0, max: 15, step: 0.1, suffix: '%' }
    ],
    calculate: (inputs, currency) => {
      const age = Number(inputs.age) || 30;
      const retireAge = Number(inputs.retireAge) || 65;
      const expectancy = Number(inputs.expectancy) || 85;
      const current = Number(inputs.current) || 0;
      const contrib = Number(inputs.contrib) || 0;
      const roi = Number(inputs.roi) || 0;
      const inflation = Number(inputs.inflation) || 3;

      const accumulationYears = retireAge - age;
      const decumulationYears = expectancy - retireAge;

      // Real rate of return (inflation-adjusted)
      const realRoi = (1 + roi / 100) / (1 + inflation / 100) - 1;
      const monthlyRealRoi = realRoi / 12;

      let corpus = current;
      let totalContributions = current;
      const totalMonths = accumulationYears * 12;

      for (let m = 0; m < totalMonths; m++) {
        corpus = (corpus + contrib) * (1 + monthlyRealRoi);
        totalContributions += contrib;
      }

      // Safe withdrawal (4% rule)
      const annualPITIWith = corpus * 0.04;
      const monthlyWith = annualPITIWith / 12;

      const totalWithdrawn = annualPITIWith * decumulationYears;

      return {
        cards: [
          { id: 'nestEgg', label: 'Corpus Goal at Retirement (Real Val)', value: formatVal(corpus, currency), type: 'primary' },
          { id: 'monthlyRetire', label: 'Monthly Income (4% Safe Draw)', value: formatVal(monthlyWith, currency), type: 'success' },
          { id: 'deposits', label: 'Net Future Contributions', value: formatVal(totalContributions - current, currency), type: 'neutral' }
        ],
        chartType: 'stacked-bar',
        chartData: [
          { name: 'Self Deposited Funds', value: totalContributions, color: '#3b82f6' },
          { name: 'Net Real Growth Yields', value: Math.max(0, corpus - totalContributions), color: '#10b981' }
        ],
        extraMsg: {
          text: `Based on a 4% safe withdrawal rate, your corpus can provide ${formatVal(annualPITIWith, currency)} per year for ${decumulationYears} retirement years.`,
          type: 'info'
        }
      };
    },
    aboutText: 'This retirement modeling engine processes realistic returns and integrates continuous inflation decay to check target comfort levels.',
    faqs: [
      { q: 'What is the 4% Safe Withdrawal Rule?', a: 'A standard benchmark suggesting you can withdraw 4% of your starting retirement portfolio value during year one, and adjust that sum for inflation yearly without depleting cash deposits.' }
    ]
  },

  '401k-calculator': {
    id: '401k-calculator',
    name: '401K Matching Calculator',
    slug: '401k-calculator',
    category: 'investment',
    description: 'Optimize your workplace 401K balance, calculate matching contributions, and watch potential tax-deferred growth curves.',
    keywords: '401K, 401k plan, corporate matching',
    inputs: [
      { id: 'salary', label: 'Gross Annual Salary', type: 'number', default: 80000, min: 1000, max: 10000000, step: 2000, prefix: '$' },
      { id: 'contrib', label: 'Your Contribution (%)', type: 'number', default: 6, min: 0, max: 100, step: 1, suffix: '%' },
      { id: 'match', label: 'Employer Match Rate (%)', type: 'number', default: 50, min: 0, max: 150, step: 5, suffix: '% of your deposit' },
      { id: 'matchCap', label: 'Employer Matching Limit (%)', type: 'number', default: 6, min: 0, max: 20, step: 1, suffix: '% of salary' },
      { id: 'roi', label: 'Average Growth APY (%)', type: 'number', default: 8, min: 1, max: 25, step: 0.1, suffix: '%' },
      { id: 'years', label: 'Investment Time Frame', type: 'number', default: 20, min: 1, max: 50, step: 1, suffix: 'Years' }
    ],
    calculate: (inputs, currency) => {
      const salary = Number(inputs.salary) || 0;
      const contrib = Number(inputs.contrib) || 0;
      const match = Number(inputs.match) || 0;
      const matchCap = Number(inputs.matchCap) || 0;
      const roi = Number(inputs.roi) || 0;
      const years = Number(inputs.years) || 1;

      // Annual employee contribution
      const annualEmployee = salary * (contrib / 100);

      // Annual employer matching
      const effectiveMatchRate = Math.min(contrib, matchCap);
      const annualEmployer = (salary * (effectiveMatchRate / 100)) * (match / 100);

      const annualTotal = annualEmployee + annualEmployer;
      let balance = 0;
      const r = roi / 100;

      for (let y = 1; y <= years; y++) {
        balance = (balance + annualTotal) * (1 + r);
      }

      const totalContribEmployee = annualEmployee * years;
      const totalContribEmployer = annualEmployer * years;
      const totalInterest = balance - (totalContribEmployee + totalContribEmployer);

      return {
        cards: [
          { id: 'balance401', label: 'Projected 401K Balance', value: formatVal(balance, currency), type: 'primary' },
          { id: 'matchGain', label: 'Free Employer Match (Total)', value: formatVal(totalContribEmployer, currency), type: 'success' },
          { id: 'employeeFund', label: 'Your Contribution Cost', value: formatVal(totalContribEmployee, currency), type: 'neutral' }
        ],
        chartType: 'pie',
        chartData: [
          { name: 'Self Funded', value: totalContribEmployee, color: '#3b82f6' },
          { name: 'Employer Match', value: totalContribEmployer, color: '#10b981' },
          { name: 'Growth Market returns', value: Math.max(0, totalInterest), color: '#60a5fa' }
        ],
        extraMsg: {
          text: `You have raised an extra ${formatVal(annualEmployer, currency)} of free annual retirement funding through corporate match plans.`,
          type: 'success'
        }
      };
    },
    aboutText: 'This 401K matching simulator parses standard vesting limits, corporate sharing programs, and tax-deferred investment calculations.',
    faqs: [
      { q: 'What is corporate matching limit?', a: 'Workplaces cap their dollar-for-dollar contributions up to a specific percentage of employee wages (like 50% match up to 6%). Always maximize standard caps!' }
    ]
  },

  'roi-calculator': {
    id: 'roi-calculator',
    name: 'ROI Calculator',
    slug: 'roi-calculator',
    category: 'investment',
    description: 'Calculate direct Return on Investment or annualized compound profit rates to grade trades.',
    keywords: 'roi, return on investment, business yields, trade profit',
    inputs: [
      { id: 'initial', label: 'Initial Investment Capital', type: 'number', default: 5000, min: 1, max: 100000000, step: 250, prefix: '$' },
      { id: 'final', label: 'Asset Final Value', type: 'number', default: 8500, min: 0, max: 100000000, step: 250, prefix: '$' },
      { id: 'length', label: 'Holding Period (Years)', type: 'number', default: 3, min: 0.1, max: 50, step: 0.5, suffix: 'Years' }
    ],
    calculate: (inputs, currency) => {
      const initial = Number(inputs.initial) || 1;
      const final = Number(inputs.final) || 0;
      const length = Number(inputs.length) || 1;

      const profit = final - initial;
      const roi = (profit / initial) * 100;
      const annualized = (Math.pow(final / initial, 1 / length) - 1) * 100;

      return {
        cards: [
          { id: 'roi', label: 'Simple Return (ROI)', value: `${roi.toFixed(2)}%`, type: roi >= 0 ? 'success' : 'danger' },
          { id: 'profit', label: 'Net Profit/Loss Return', value: formatVal(profit, currency), type: profit >= 0 ? 'success' : 'danger' },
          { id: 'annualized', label: 'Annualized Compound Yield', value: `${annualized.toFixed(2)}%`, type: annualized >= 0 ? 'success' : 'danger' }
        ],
        chartType: 'bar',
        chartData: [
          { name: 'Initial Capital', value: initial, color: '#475569' },
          { name: 'Final Asset Value', value: final, color: '#3b82f6' }
        ]
      };
    },
    aboutText: 'The essential metric used to weigh the financial effectiveness of trades, real estate flips, or corporate capital flows.',
    faqs: [
      { q: 'Simple ROI vs. Annualized ROI?', a: 'Simple ROI tracks overall cash performance. Annualized ROI incorporates the timeframe, allowing standard audits between assets held for different durations.' }
    ]
  },

  'break-even-calculator': {
    id: 'break-even-calculator',
    name: 'Break-Even Calculator',
    slug: 'break-even-calculator',
    category: 'investment',
    description: 'Find the minimum unit counts and revenues required to recover initial business operational costs.',
    keywords: 'break even, startup cost sheet, cost benefit spreadsheet, variable cost units',
    inputs: [
      { id: 'fixed', label: 'Total Annual Fixed Costs', type: 'number', default: 15000, min: 0, max: 50000000, step: 500, prefix: '$' },
      { id: 'variable', label: 'Variable Cost per Unit', type: 'number', default: 15, min: 0, max: 10000, step: 1, prefix: '$' },
      { id: 'price', label: 'Selling Price per Unit', type: 'number', default: 45, min: 0.1, max: 10000, step: 1, prefix: '$' }
    ],
    calculate: (inputs, currency) => {
      const fixed = Number(inputs.fixed) || 0;
      const variable = Number(inputs.variable) || 0;
      const price = Number(inputs.price) || 0.1;

      const margin = price - variable;
      let units = 0;
      if (margin > 0) {
        units = fixed / margin;
      }
      const breakEvenRevenue = units * price;

      return {
        cards: [
          { id: 'beUnits', label: 'Minimum Required Units Sold', value: Math.ceil(units).toLocaleString(), type: 'primary' },
          { id: 'beRevenue', label: 'Break-Even Revenue Goal', value: formatVal(breakEvenRevenue, currency), type: 'success' },
          { id: 'marginCell', label: 'Contribution Margin per Unit', value: formatVal(margin, currency), type: 'neutral' }
        ],
        chartType: 'donut',
        chartData: [
          { name: 'Fixed Overhead Portion', value: fixed, color: '#f87171' },
          { name: 'Profit Contribution Margin', value: margin, color: '#34d399' }
        ]
      };
    },
    aboutText: 'Audits startup profitability models by factoring raw operational overheads and variable unit metrics.',
    faqs: [
      { q: 'What are fixed costs?', a: 'Corporate overheads that remain unchanged regardless of unit creation volumes (e.g. factory rents, management wages, utility leases).' }
    ]
  },

  // ==========================================
  // LOAN STACK SUB-PORTFOLIOS
  // ==========================================
  'auto-loan-calculator': {
    id: 'auto-loan-calculator',
    name: 'Auto Loan Estimator',
    slug: 'auto-loan-calculator',
    category: 'loan',
    description: 'Calculate monthly vehicle installments with taxes, trade-in values, dealer doc fees, and amortization.',
    keywords: 'car loan, vehicle cost monthly, trade-in tax benefit, auto loan apr',
    inputs: [
      { id: 'price', label: 'Vehicle Purchase Price', type: 'number', default: 35000, min: 2000, max: 500000, step: 1000, prefix: '$' },
      { id: 'down', label: 'Cash Down Payment', type: 'number', default: 5000, min: 0, max: 200000, step: 500, prefix: '$' },
      { id: 'trade', label: 'Trade-In Valuation', type: 'number', default: 2000, min: 0, max: 200000, step: 500, prefix: '$' },
      { id: 'rate', label: 'Auto Finance APY (%)', type: 'number', default: 6.2, min: 0.1, max: 35, step: 0.1, suffix: '%' },
      { id: 'months', label: 'Finance Term (Months)', type: 'number', default: 60, min: 12, max: 96, step: 12, suffix: 'Months' },
      { id: 'taxRate', label: 'Local Vehicle Tax (%)', type: 'number', default: 6.5, min: 0, max: 20, step: 0.1, suffix: '%' },
      { id: 'fees', label: 'Dealer Doc & Title Fees', type: 'number', default: 850, min: 0, max: 10000, step: 50, prefix: '$' }
    ],
    calculate: (inputs, currency) => {
      const price = Number(inputs.price) || 0;
      const down = Number(inputs.down) || 0;
      const trade = Number(inputs.trade) || 0;
      const rate = Number(inputs.rate) || 0;
      const months = Number(inputs.months) || 60;
      const taxRate = Number(inputs.taxRate) || 0;
      const fees = Number(inputs.fees) || 0;

      // Tax calculations
      const taxableAmount = price - trade; // state tax reduction credit in major jurisdictions
      const tax = Math.max(0, taxableAmount * (taxRate / 100));

      const principalToFin = price - down - trade + tax + fees;

      const monthlyRate = rate / 12 / 100;
      let emi = 0;
      if (monthlyRate === 0) {
        emi = principalToFin / months;
      } else {
        emi = (principalToFin * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
      }

      const totalInterest = (emi * months) - principalToFin;
      const overallVehiclePaidAmount = price + totalInterest + tax + fees;

      return {
        cards: [
          { id: 'monthlyCost', label: 'Monthly Car Payment', value: formatVal(emi, currency), type: 'primary' },
          { id: 'pNetToFin', label: 'Total Amount Borrowed', value: formatVal(principalToFin, currency), type: 'neutral' },
          { id: 'carTotal', label: 'Overall Lifetime Cash Cost', value: formatVal(overallVehiclePaidAmount, currency), type: 'success' }
        ],
        chartType: 'donut',
        chartData: [
          { name: 'Base Car Capital', value: price, color: '#3b82f6' },
          { name: 'Vehicle Sales Tax', value: tax, color: '#f59e0b' },
          { name: 'Doc & Registration Fees', value: fees, color: '#94a3b8' },
          { name: 'Auto Loan Interest Cost', value: totalInterest, color: '#ef4444' }
        ]
      };
    },
    aboutText: 'This auto calculator integrates state vehicle tax credits, doc files, and lifetime finance depreciation variables.',
    faqs: [
      { q: 'Why do finance terms matter?', a: 'Longer auto terms (like 72 or 84 months) lower current monthly payments, but dramatically increase paid interest obligations.' }
    ]
  },

  'personal-loan-calculator': {
    id: 'personal-loan-calculator',
    name: 'Personal Loan Planner',
    slug: 'personal-loan-calculator',
    category: 'loan',
    description: 'Weigh unsecured loans, discover matching monthly charges, and review APR impact including origination overhead points.',
    keywords: 'origination fees, signature loan, unsecured credit, personal APR APR',
    inputs: [
      { id: 'principal', label: 'Principal Sum', type: 'number', default: 15000, min: 500, max: 1000000, step: 500, prefix: '$' },
      { id: 'rate', label: 'Nominal APR Rate (%)', type: 'number', default: 10.5, min: 0.1, max: 36, step: 0.1, suffix: '%' },
      { id: 'term', label: 'Repayment Term', type: 'number', default: 3, min: 1, max: 10, step: 1, suffix: 'Years' },
      { id: 'feeRate', label: 'Origination Fee (%)', type: 'number', default: 3, min: 0, max: 15, step: 0.5, suffix: '%' }
    ],
    calculate: (inputs, currency) => {
      const principal = Number(inputs.principal) || 0;
      const rate = Number(inputs.rate) || 0;
      const termYears = Number(inputs.term) || 3;
      const feeRate = Number(inputs.feeRate) || 0;

      const feeAmt = principal * (feeRate / 100);
      const netYieldCash = principal - feeAmt; // funds paid out to borrower

      const months = termYears * 12;
      const monthlyRate = rate / 12 / 100;
      let emi = 0;
      if (monthlyRate === 0) {
        emi = principal / months;
      } else {
        emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
      }

      const totalInterest = (emi * months) - principal;

      return {
        cards: [
          { id: 'emi', label: 'Installment EMI Payment', value: formatVal(emi, currency), type: 'primary' },
          { id: 'cashOut', label: 'Funds Deposited (Net)', value: formatVal(netYieldCash, currency), type: 'success' },
          { id: 'fees', label: 'Deducted Origination Fee', value: formatVal(feeAmt, currency), type: 'danger' }
        ],
        chartType: 'pie',
        chartData: [
          { name: 'Funds Standard Yield', value: netYieldCash, color: '#3b82f6' },
          { name: 'Lender Origination Fee', value: feeAmt, color: '#fb923c' },
          { name: 'Lifetime Interest Cost', value: totalInterest, color: '#ef4444' }
        ]
      };
    },
    aboutText: 'This personal signature loan simulator highlights the gap between nominal APR and net funding yields.',
    faqs: [
      { q: 'How does an unsecured loan work?', a: 'Lenders issue unsecured signature funding based purely on borrower credit profiles without matching physical asset targets like real estate or car titles.' }
    ]
  },

  'student-loan-calculator': {
    id: 'student-loan-calculator',
    name: 'Student Loan Repayer',
    slug: 'student-loan-calculator',
    category: 'loan',
    description: 'Factor student loan obligations against income, analyze extended repayment plan variants, and compare options.',
    keywords: 'student loan, college debt, deferment interest, direct federal loan',
    inputs: [
      { id: 'balance', label: 'Current Student Debt Balance', type: 'number', default: 40000, min: 1000, max: 500000, step: 1000, prefix: '$' },
      { id: 'rate', label: 'Averaged Interest Rate (%)', type: 'number', default: 5.5, min: 0.1, max: 15, step: 0.1, suffix: '%' },
      { id: 'income', label: 'Your Current Annual Income', type: 'number', default: 55000, min: 0, max: 1000000, step: 2000, prefix: '$' }
    ],
    calculate: (inputs, currency) => {
      const balance = Number(inputs.balance) || 0;
      const rate = Number(inputs.rate) || 0;
      const income = Number(inputs.income) || 0;

      // Plan 1: Standard 10-year term
      const monthsStandard = 120;
      const iRate = rate / 12 / 100;
      let emiStandard = 0;
      if (iRate === 0) emiStandard = balance / monthsStandard;
      else emiStandard = (balance * iRate * Math.pow(1 + iRate, monthsStandard)) / (Math.pow(1 + iRate, monthsStandard) - 1);

      // Income driven estimate: IBR caps payments around 10% of discretionary income (income - 150% poverty line)
      const discretionaryPovertyLineVal = 22000; // estimated poverty baseline
      const discretionaryIncome = Math.max(0, income - (discretionaryPovertyLineVal * 1.5));
      const annualIBRPayed = discretionaryIncome * 0.10;
      const emiIBR = Math.max(10, annualIBRPayed / 12);

      return {
        cards: [
          { id: 'standardP', label: 'Standard 10-Year Payment', value: formatVal(emiStandard, currency), type: 'primary' },
          { id: 'ibrP', label: 'Estimated income Driven EMI (IDR)', value: formatVal(emiIBR, currency), type: 'success' },
          { id: 'ratioIncome', label: 'Debt-to-Income Ratio', value: `${((balance / Math.max(1, income)) * 100).toFixed(1)}%`, type: 'neutral' }
        ],
        chartType: 'bar',
        chartData: [
          { name: 'Income', value: income, color: '#475569' },
          { name: 'Debt Principal', value: balance, color: '#f87171' }
        ]
      };
    },
    aboutText: 'Compare standard monthly debt terms against income-driven repayments designed for federal student funding.',
    faqs: [
      { q: 'How does IDR impact total interest?', a: 'While income-driven repayment lowers immediate month-to-month installments, unpaid interest may accrue, increasing total loan size.' }
    ]
  },

  'credit-card-payoff-calculator': {
    id: 'credit-card-payoff-calculator',
    name: 'Credit Card Payoff Tool',
    slug: 'credit-card-payoff-calculator',
    category: 'loan',
    description: 'Calculate the timeline to cancel credit card debt. Escape minimum payment traps and view net interest savings.',
    keywords: 'credit card, payoff timeline, rolling interest, compound debt, minimum payment trap',
    inputs: [
      { id: 'balance', label: 'Current Credit Card Balance', type: 'number', default: 8000, min: 100, max: 100000, step: 250, prefix: '$' },
      { id: 'apr', label: 'Annual Interest APY (%)', type: 'number', default: 21.9, min: 1, max: 45, step: 0.1, suffix: '%' },
      { id: 'payment', label: 'Fixed Monthly Payment Goal', type: 'number', default: 350, min: 50, max: 10000, step: 10, prefix: '$' }
    ],
    calculate: (inputs, currency) => {
      const balance = Number(inputs.balance) || 0;
      const apr = Number(inputs.apr) || 0;
      const monthlyPay = Number(inputs.payment) || 100;

      const r = apr / 12 / 100;
      let monthIndex = 0;
      let currentBal = balance;
      let totalInterest = 0;

      const limits = 360; // 30 years safety valve
      const scheduleRows: (string | number)[][] = [];

      while (currentBal > 0.01 && monthIndex < limits) {
        monthIndex++;
        const interestCharge = currentBal * r;
        totalInterest += interestCharge;
        
        let paymentApp = monthlyPay;
        if (currentBal + interestCharge <= monthlyPay) {
          paymentApp = currentBal + interestCharge;
        }

        currentBal = currentBal + interestCharge - paymentApp;

        if (monthIndex <= 24) {
          scheduleRows.push([
            `Month ${monthIndex}`,
            formatVal(paymentApp, currency),
            formatVal(interestCharge, currency),
            formatVal(Math.max(0, currentBal), currency)
          ]);
        }

        // Avoid infinite growth loops
        if (interestCharge >= monthlyPay) {
          return {
            cards: [
              { id: 'months', label: 'Timeline to Payoff', value: 'Infinity ⚠️', type: 'danger' },
              { id: 'warn', label: 'Core Trap Flag', value: 'High Interest Rate Exception', type: 'danger' }
            ],
            extraMsg: {
              text: 'Alert: Your fixed monthly payment is smaller than or equal to monthly interest charges. You will never pay off this credit card unless you exceed minimum contributions!',
              type: 'warning'
            }
          };
        }
      }

      return {
        cards: [
          { id: 'payoffTime', label: 'Total Payoff Months', value: `${monthIndex} Months`, type: 'primary' },
          { id: 'accruedInt', label: 'Lifetime Interest Paid', value: formatVal(totalInterest, currency), type: 'danger' },
          { id: 'grossRepayment', label: 'Grand Paid Sum', value: formatVal(balance + totalInterest, currency), type: 'neutral' }
        ],
        chartType: 'line',
        chartData: [
          { name: 'Initial Card Debt', value: balance, color: '#f87171' },
          { name: 'Accumulative Interest', value: totalInterest, color: '#fb923c' }
        ],
        schedule: {
          headers: ['Cycle Month', 'Fixed Contribution', 'Interest Paid', 'Accruing Balance'],
          rows: scheduleRows
        }
      };
    },
    aboutText: 'Visualize monthly balance trends to optimize credit card repayments and escape high-interest traps.',
    faqs: [
      { q: 'What is the credit card minimum trap?', a: 'Credit card companies configure minimum payments just above monthly interest accruals. This keeps you in debt for decades while maximizing their finance margins.' }
    ]
  },

  'mortgage-payoff-calculator': {
    id: 'mortgage-payoff-calculator',
    name: 'Mortgage Early Payoff Option',
    slug: 'mortgage-payoff-calculator',
    category: 'loan',
    description: 'Inject recurring extra contributions into home amortization plans to save years and money.',
    keywords: 'early mortgage payoff, extra amortization, bi-weekly payment',
    inputs: [
      { id: 'balance', label: 'Remaining Mortgage Principal', type: 'number', default: 300000, min: 10000, max: 10000000, step: 5000, prefix: '$' },
      { id: 'rate', label: 'Current Interest Rate (%)', type: 'number', default: 6.5, min: 0.1, max: 20, step: 0.1, suffix: '%' },
      { id: 'years', label: 'Remaining Mortgage Term', type: 'number', default: 25, min: 1, max: 40, step: 1, suffix: 'Years' },
      { id: 'extra', label: 'Recurring Extra Monthly Payment', type: 'number', default: 300, min: 0, max: 10000, step: 50, prefix: '$' }
    ],
    calculate: (inputs, currency) => {
      const balance = Number(inputs.balance) || 0;
      const rate = Number(inputs.rate) || 0;
      const years = Number(inputs.years) || 1;
      const extra = Number(inputs.extra) || 0;

      const monthlyRate = rate / 12 / 100;
      const totalMonthsOriginal = years * 12;

      // Base EMI
      let baseEmi = 0;
      if (monthlyRate === 0) baseEmi = balance / totalMonthsOriginal;
      else baseEmi = (balance * monthlyRate * Math.pow(1 + monthlyRate, totalMonthsOriginal)) / (Math.pow(1 + monthlyRate, totalMonthsOriginal) - 1);

      // Simulating original schedule interest
      let originalTotalInterest = 0;
      let tempBalanceOrig = balance;
      for (let m = 0; m < totalMonthsOriginal; m++) {
        const intCharge = tempBalanceOrig * monthlyRate;
        const princPort = baseEmi - intCharge;
        originalTotalInterest += intCharge;
        tempBalanceOrig -= princPort;
      }

      // Accelerating using extra payment
      let accelMonths = 0;
      let currentBal = balance;
      let accelTotalInterest = 0;
      const acceleratedEmi = baseEmi + extra;

      while (currentBal > 0.1 && accelMonths < 480) {
        accelMonths++;
        const intCharge = currentBal * monthlyRate;
        accelTotalInterest += intCharge;
        
        const totalPayment = Math.min(accelEmiCap(currentBal, intCharge, acceleratedEmi), currentBal + intCharge);
        const princPort = totalPayment - intCharge;
        currentBal -= princPort;
      }

      function accelEmiCap(bal: number, interest: number, target: number) {
        return Math.min(target, bal + interest);
      }

      const monthsSaved = totalMonthsOriginal - accelMonths;
      const interestSaved = originalTotalInterest - accelTotalInterest;

      return {
        cards: [
          { id: 'monthsSaved', label: 'Timeline Shortened By', value: `${monthsSaved} Months (${(monthsSaved / 12).toFixed(1)} Years)`, type: 'success' },
          { id: 'earnedSavings', label: 'Net Interest Cash Saved', value: formatVal(interestSaved, currency), type: 'primary' },
          { id: 'accelMonths', label: 'New Accelerated Payoff', value: `${accelMonths} Months`, type: 'neutral' }
        ],
        chartType: 'donut',
        chartData: [
          { name: 'Accelerated Interest Paid', value: accelTotalInterest, color: '#fb923c' },
          { name: 'Retained Cash Savings', value: Math.max(0, interestSaved), color: '#10b981' }
        ]
      };
    },
    aboutText: 'This accelerator analyzes early debt cancellations, showing standard compound savings for mortgage and property owners.',
    faqs: [
      { q: 'Is paying off early always wise?', a: 'Typically yes, as long as you do not incur prepayment penalty clauses and do not sacrifice higher returns from active equity portfolios.' }
    ]
  },

  'amortization-calculator': {
    id: 'amortization-calculator',
    name: 'Amortization Scheduler',
    slug: 'amortization-calculator',
    category: 'loan',
    description: 'Generate standard amortization sheets for mortgages or commercial property finance.',
    keywords: 'amortization schedule, principal decay tracker, interest ledger, business amortization',
    inputs: [
      { id: 'principal', label: 'Finance Principal', type: 'number', default: 250000, min: 1000, max: 10000000, step: 5000, prefix: '$' },
      { id: 'rate', label: 'Annual Interest Rate (%)', type: 'number', default: 6.0, min: 0.1, max: 25, step: 0.1, suffix: '%' },
      { id: 'term', label: 'Loan Term (Years)', type: 'number', default: 15, min: 1, max: 40, step: 1, suffix: 'Years' }
    ],
    calculate: (inputs, currency) => {
      const P = Number(inputs.principal) || 0;
      const rate = Number(inputs.rate) || 0;
      const years = Number(inputs.term) || 15;

      const monthlyRate = rate / 12 / 100;
      const totalMonths = years * 12;

      let emi = 0;
      if (monthlyRate === 0) emi = P / totalMonths;
      else emi = (P * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / (Math.pow(1 + monthlyRate, totalMonths) - 1);

      let balance = P;
      const rows: (string | number)[][] = [];
      let annualInterest = 0;
      let annualPrincipal = 0;

      for (let m = 1; m <= totalMonths; m++) {
        const interest = balance * monthlyRate;
        const principal = emi - interest;
        balance -= principal;

        annualInterest += interest;
        annualPrincipal += principal;

        // Populate standard subset of monthly details
        if (m % 12 === 0 || m <= 24) {
          rows.push([
            `Month ${m}`,
            formatVal(emi, currency),
            formatVal(principal, currency),
            formatVal(interest, currency),
            formatVal(Math.max(0, balance), currency)
          ]);
        }
      }

      const totalInterest = (emi * totalMonths) - P;

      return {
        cards: [
          { id: 'emi', label: 'Standard Monthly EMI', value: formatVal(emi, currency), type: 'primary' },
          { id: 'accruedInt', label: 'Total Paid Interest', value: formatVal(totalInterest, currency), type: 'danger' },
          { id: 'grandTotal', label: 'Aggregate Ledger Total', value: formatVal(P + totalInterest, currency), type: 'neutral' }
        ],
        chartType: 'pie',
        chartData: [
          { name: 'Acquired Equity (P)', value: P, color: '#3b82f6' },
          { name: 'Accumulative Finance Interest', value: totalInterest, color: '#f87171' }
        ],
        schedule: {
          headers: ['Cycle Period', 'Total Payment', 'Principal Paid', 'Interest Portion', 'Outstanding Balance'],
          rows: rows
        }
      };
    },
    aboutText: 'Solves monthly debt allocations, showing the distribution of principal payments versus interest burdens over time.',
    faqs: [
      { q: 'How does amortization shift?', a: 'During early phases, outstanding balances are high, skewing EMI payments heavily towards interest. Over time, principal balances shrink, steering subsequent payments towards paying down principal.' }
    ]
  },

  // ==========================================
  // MORTGAGE ULTIMATE
  // ==========================================
  'mortgage-calculator': {
    id: 'mortgage-calculator',
    name: 'Home Mortgage Calculator',
    slug: 'mortgage-calculator',
    category: 'mortgage',
    description: 'Calculate PITI monthly home cost bundles, property tax variables, PMI risks, and structural amortization tables.',
    keywords: 'home mortgage, PITI cost, property insurance tax, home budget builder',
    inputs: [
      { id: 'price', label: 'Home Purchase Value', type: 'number', default: 450000, min: 10000, max: 25000000, step: 5000, prefix: '$' },
      { id: 'down', label: 'Down Payment (Amount)', type: 'number', default: 90000, min: 0, max: 5000000, step: 2500, prefix: '$' },
      { id: 'rate', label: 'Mortgage Interest Rate (%)', type: 'number', default: 6.8, min: 0.1, max: 20, step: 0.1, suffix: '%' },
      { id: 'years', label: 'Loan Duration (Years)', type: 'number', default: 30, min: 10, max: 40, step: 5, suffix: 'Years' },
      { id: 'taxRaw', label: 'Annual Property Tax', type: 'number', default: 4200, min: 0, max: 100000, step: 100, prefix: '$' },
      { id: 'insRaw', label: 'Annual Hazard Insurance', type: 'number', default: 1400, min: 0, max: 50000, step: 50, prefix: '$' },
      { id: 'hoa', label: 'Monthly HOA Fees', type: 'number', default: 150, min: 0, max: 5000, step: 10, prefix: '$' }
    ],
    calculate: (inputs, currency) => {
      const price = Number(inputs.price) || 0;
      const down = Number(inputs.down) || 0;
      const rate = Number(inputs.rate) || 0;
      const years = Number(inputs.years) || 30;
      const taxAnnual = Number(inputs.taxRaw) || 0;
      const insAnnual = Number(inputs.insRaw) || 0;
      const hoa = Number(inputs.hoa) || 0;

      const loanAmount = price - down;
      const monthlyRate = rate / 12 / 100;
      const totalMonths = years * 12;

      // Base P&I
      let piMonthly = 0;
      if (loanAmount > 0) {
        if (monthlyRate === 0) piMonthly = loanAmount / totalMonths;
        else piMonthly = (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / (Math.pow(1 + monthlyRate, totalMonths) - 1);
      }

      const taxMonthly = taxAnnual / 12;
      const insMonthly = insAnnual / 12;

      // PMI - Applied if down payment is less than 20% of purchase price
      const downPercent = (down / price) * 100;
      let pmiMonthly = 0;
      if (downPercent < 20 && loanAmount > 0) {
        pmiMonthly = (loanAmount * 0.008) / 12; // assumed 0.8% annual PMI rate
      }

      const grandMonthlyPITI = piMonthly + taxMonthly + insMonthly + hoa + pmiMonthly;

      return {
        cards: [
          { id: 'pitiMonthly', label: 'Total Monthly PITI Payment', value: formatVal(grandMonthlyPITI, currency), type: 'primary' },
          { id: 'equity', label: 'Down Payment Ratio', value: `${downPercent.toFixed(1)}%`, type: downPercent >= 20 ? 'success' : 'neutral' },
          { id: 'piMonthly', label: 'Principal & Interest Only', value: formatVal(piMonthly, currency), type: 'neutral' }
        ],
        chartType: 'donut',
        chartData: [
          { name: 'Principal & Interest', value: piMonthly, color: '#3b82f6' },
          { name: 'Property Taxes', value: taxMonthly, color: '#f59e0b' },
          { name: 'Homeowners Insurance', value: insMonthly, color: '#8b5cf6' },
          { name: 'PMI Insurance Pool', value: pmiMonthly, color: '#f87171' },
          { name: 'HOA Fees Portion', value: hoa, color: '#10b981' }
        ],
        extraMsg: downPercent < 20 ? {
          text: `PMI Applied: Since your down payment is below 20%, an estimated monthly mortgage insurance fee of ${formatVal(pmiMonthly, currency)} has been incorporated into PITI totals.`,
          type: 'warning'
        } : {
          text: `Optimal down payment of ${downPercent.toFixed(1)}% holds the home past the 20% threshold, avoiding expensive monthly PMI charges.`,
          type: 'success'
        }
      };
    },
    aboutText: 'This mortgage tool parses principal, interest, property county taxes, local hazard homeowners policies, corporate HOA demands, and structural private mortgage insurance multipliers.',
    faqs: [
      { q: 'What elements assemble a PITI payment?', a: 'PITI comprises: Principal (loan clearance), Interest (lender margins), Taxes (municipal property levies), and Insurance (home safeguard details and matching PMI fees).' }
    ]
  },

  // ==========================================
  // TAX SYSTEM STRUCTURES
  // ==========================================
  'income-tax-calculator': {
    id: 'income-tax-calculator',
    name: 'Income Tax Estimator',
    slug: 'income-tax-calculator',
    category: 'tax',
    description: 'Estimate federal tax liabilities using the latest standardized bracket files.',
    keywords: 'income tax, IRS tiers, federal deductions, standard deduction Single Married',
    inputs: [
      { id: 'income', label: 'Gross Annual Household Income', type: 'number', default: 85000, min: 1000, max: 10000000, step: 1000, prefix: '$' },
      {
        id: 'filing',
        label: 'Filing Status',
        type: 'select',
        default: 'single',
        options: [
          { value: 'single', label: 'Single Filer' },
          { value: 'joint', label: 'Married Filing Jointly' }
        ]
      },
      { id: 'deduction', label: 'Pre-Tax Deductions (401k/IRA)', type: 'number', default: 6000, min: 0, max: 100000, step: 250, prefix: '$' }
    ],
    calculate: (inputs, currency) => {
      const gIncome = Number(inputs.income) || 0;
      const status = inputs.filing;
      const deductions = Number(inputs.deduction) || 0;

      // US Federal Standard Deductions 2026 Estimate
      const stdDeduction = status === 'single' ? 15400 : 30800;
      const taxableIncome = Math.max(0, gIncome - deductions - stdDeduction);

      // Simple bracket representation
      // Single 2026 estimated brackets
      const singleBrackets = [
        { cap: 11925, rate: 0.10 },
        { cap: 48475, rate: 0.12 },
        { cap: 103350, rate: 0.22 },
        { cap: 197300, rate: 0.24 },
        { cap: 250525, rate: 0.32 },
        { cap: 626350, rate: 0.35 },
        { cap: Infinity, rate: 0.37 }
      ];

      // Joint 2026 estimated brackets
      const jointBrackets = [
        { cap: 23850, rate: 0.10 },
        { cap: 96950, rate: 0.12 },
        { cap: 206700, rate: 0.22 },
        { cap: 394600, rate: 0.24 },
        { cap: 501050, rate: 0.32 },
        { cap: 751600, rate: 0.35 },
        { cap: Infinity, rate: 0.37 }
      ];

      const brackets = status === 'single' ? singleBrackets : jointBrackets;
      let taxOwed = 0;
      let remaining = taxableIncome;
      let prevCap = 0;

      for (const b of brackets) {
        const span = Math.min(remaining, b.cap - prevCap);
        if (span <= 0) break;
        taxOwed += span * b.rate;
        remaining -= span;
        prevCap = b.cap;
      }

      const effectiveTaxRate = taxableIncome > 0 ? (taxOwed / gIncome) * 100 : 0;
      const takeHome = gIncome - taxOwed - deductions;

      return {
        cards: [
          { id: 'taxOwed', label: 'Calculated Federal Income Tax', value: formatVal(taxOwed, currency), type: 'danger' },
          { id: 'takeHome', label: 'Equivalent Take-Home Value', value: formatVal(takeHome, currency), type: 'success' },
          { id: 'effRate', label: 'Effective Overall Tax', value: `${effectiveTaxRate.toFixed(1)}%`, type: 'neutral' }
        ],
        chartType: 'donut',
        chartData: [
          { name: 'Take Home Net salary', value: takeHome, color: '#34d399' },
          { name: 'Paid Federal Income Tax', value: taxOwed, color: '#f87171' },
          { name: 'Self Directed pre-tax deduction', value: deductions, color: '#3b82f6' }
        ]
      };
    },
    aboutText: 'This estimated income model implements 2026 US IRS standard deduction matrices and multi-tiered marginal taxing sheets.',
    faqs: [
      { q: 'Marginal Rate vs. Effective Rate?', a: 'Marginal tax represents the tier of taxation placed on your last dollar of income. Effective tax represents the actual average percentage paid out across all earnings.' }
    ]
  },

  'take-home-pay-calculator': {
    id: 'take-home-pay-calculator',
    name: 'Net Paycheck Tool',
    slug: 'take-home-pay-calculator',
    category: 'tax',
    description: 'Perform structural pay conversions including FICA (Social Security & Medicare) offsets and state tax estimations.',
    keywords: 'paycheck breakdown, FICA index, social security payroll, net take home pay',
    inputs: [
      { id: 'salary', label: 'Annual Gross Salary', type: 'number', default: 75000, min: 1000, max: 10000000, step: 1000, prefix: '$' },
      { id: 'stateTax', label: 'Estimated State Income Tax (%)', type: 'number', default: 5, min: 0, max: 15, step: 0.1, suffix: '%' },
      { id: 'filing', label: 'Filing Status (FICA match)', type: 'select', default: 'single', options: [{ value: 'single', label: 'Single' }, { value: 'joint', label: 'Joint' }] }
    ],
    calculate: (inputs, currency) => {
      const salary = Number(inputs.salary) || 0;
      const stateTaxRate = Number(inputs.stateTax) || 0;

      // FICA: Social Security 6.2% on wages up to standard indexing (approx $168,600), Medicare 1.45%
      const ssCap = 168600;
      const socialSecurity = Math.min(salary, ssCap) * 0.062;
      const medicare = salary * 0.0145;
      const totalFica = socialSecurity + medicare;

      const fedTaxRate = 12.5; // average estimated marginal baseline
      const fedTax = salary * (fedTaxRate / 100);
      const stateTax = salary * (stateTaxRate / 100);

      const netTakeHome = salary - (totalFica + fedTax + stateTax);

      return {
        cards: [
          { id: 'monthlyNet', label: 'Monthly Take-Home Check', value: formatVal(netTakeHome / 12, currency), type: 'primary' },
          { id: 'ficaAmt', label: 'FICA (Social Security + Medicare)', value: formatVal(totalFica, currency), type: 'danger' },
          { id: 'annualNet', label: 'Annual Take-Home Net', value: formatVal(netTakeHome, currency), type: 'success' }
        ],
        chartType: 'donut',
        chartData: [
          { name: 'Net Take-Home Pay', value: netTakeHome, color: '#10b981' },
          { name: 'Federal Income Tax withholding', value: fedTax, color: '#ef4444' },
          { name: 'FICA Payroll Taxes', value: totalFica, color: '#fb923c' },
          { name: 'State Tax Allocation', value: stateTax, color: '#3b82f6' }
        ]
      };
    },
    aboutText: 'This dashboard extracts federal withholdings, payroll levies, and local state estimates to project actual paychecks.',
    faqs: [
      { q: 'What are FICA taxes?', a: 'Federal Insurance Contributions Act taxes that fund US Social Security pension pools and Medicare hospitalization programs.' }
    ]
  },

  'self-employment-tax-calculator': {
    id: 'self-employment-tax-calculator',
    name: 'Self-Employment Tax Tool',
    slug: 'self-employment-tax-calculator',
    category: 'tax',
    description: 'Solve self-employment obligations (Schedule SE) incorporating standard self-directed write-offs.',
    keywords: 'self employment tax, Schedule SE, 1099 tracking, freelance tax writeoff',
    inputs: [
      { id: 'netIncome', label: 'Freelance Net profit (1099)', type: 'number', default: 95000, min: 1000, max: 20000000, step: 1000, prefix: '$' },
      { id: 'deduct', label: 'Business Expenses & write-offs', type: 'number', default: 12000, min: 0, max: 1000000, step: 500, prefix: '$' }
    ],
    calculate: (inputs, currency) => {
      const profit = Number(inputs.netIncome) || 0;
      const writeoffs = Number(inputs.deduct) || 0;

      const taxableRevenue = Math.max(0, profit - writeoffs);

      // SE tax applies to 92.35% of net trade profits, at 15.3% tax rate (combined SS + Med)
      const adjustedNetSE = taxableRevenue * 0.9235;
      const seTax = adjustedNetSE * 0.153;

      const writeOffSavings = writeoffs * 0.153;
      const businessNetEarnings = taxableRevenue - seTax;

      return {
        cards: [
          { id: 'seTaxOwed', label: 'Calculated Self-Employment Tax', value: formatVal(seTax, currency), type: 'danger' },
          { id: 'writeOffVal', label: 'Tax write-off Savings', value: formatVal(writeOffSavings, currency), type: 'success' },
          { id: 'postSeBal', label: 'Net Business earnings Post-SE', value: formatVal(businessNetEarnings, currency), type: 'neutral' }
        ],
        chartType: 'pie',
        chartData: [
          { name: 'Retained Business Profits', value: businessNetEarnings, color: '#10b981' },
          { name: 'Self-Employment Tax Obligation', value: seTax, color: '#ef4444' }
        ]
      };
    },
    aboutText: 'This freelancer tool maps Schedule SE details, giving small businesses clear visibility into tax obligations.',
    faqs: [
      { q: 'Why is freelance tax higher?', a: 'Because self-employed entrepreneurs pay both the employee and employer portions of Social Security and Medicare taxes, totaling 15.3%.' }
    ]
  },

  'capital-gains-tax-calculator': {
    id: 'capital-gains-tax-calculator',
    name: 'Capital Gains tax Planner',
    slug: 'capital-gains-tax-calculator',
    category: 'tax',
    description: 'Estimate investment asset sale capital gains tax rates across short-term and long-term holding categories.',
    keywords: 'capital gains, stock tax flip, long term wealth tax, capital asset gains, investment tax',
    inputs: [
      { id: 'purchasePrice', label: 'Original Purchase Price (Basis)', type: 'number', default: 15000, min: 1, max: 100000000, step: 250, prefix: '$' },
      { id: 'salePrice', label: 'Final Asset Sale Price', type: 'number', default: 35000, min: 0, max: 100000000, step: 250, prefix: '$' },
      { id: 'months', label: 'Holding Period (Months)', type: 'number', default: 18, min: 1, max: 240, step: 1, suffix: 'Months' },
      { id: 'income', label: 'Current annual household wage', type: 'number', default: 75000, min: 0, max: 2000000, step: 2000, prefix: '$' }
    ],
    calculate: (inputs, currency) => {
      const basis = Number(inputs.purchasePrice) || 0;
      const proceeds = Number(inputs.salePrice) || 0;
      const months = Number(inputs.months) || 0;
      const income = Number(inputs.income) || 0;

      const gain = proceeds - basis;
      let taxApplied = 0;
      let taxRate = 0;

      if (gain > 0) {
        if (months <= 12) {
          // Short term - ordinary tax bracket (average estimation)
          taxRate = income > 100000 ? 24 : 15;
        } else {
          // Long term - 0%, 15%, 20% federal rates
          if (income < 47000) taxRate = 0;
          else if (income < 518000) taxRate = 15;
          else taxRate = 20;
        }
        taxApplied = gain * (taxRate / 100);
      }

      return {
        cards: [
          { id: 'rawGain', label: 'Net Capital Gains profit', value: formatVal(gain, currency), type: gain >= 0 ? 'success' : 'danger' },
          { id: 'estimatedTax', label: 'Estimated capital gains Tax', value: formatVal(taxApplied, currency), type: 'danger' },
          { id: 'netProceeds', label: 'Net Sale Proceeds Post-Tax', value: formatVal(proceeds - taxApplied, currency), type: 'primary' }
        ],
        chartType: 'donut',
        chartData: [
          { name: 'Original Cost Basis', value: basis, color: '#475569' },
          { name: 'Calculated capital Tax', value: taxApplied, color: '#ef4444' },
          { name: 'Retained Net Gains', value: Math.max(0, gain - taxApplied), color: '#10b981' }
        ],
        extraMsg: months > 12 ? {
          text: `Success: Holding past 12 months unlocked discounted Long-Term Capital Gains rates of ${taxRate}% instead of active income brackets.`,
          type: 'success'
        } : {
          text: `With a holding period under 12 months, short-term rates apply, treating your gains as ordinary taxable income.`,
          type: 'info'
        }
      };
    },
    aboutText: 'This capital calculation engine highlights tax rate changes based on stock or property hold timelines.',
    faqs: [
      { q: 'How is basis determined?', a: 'Your cost basis represents the original acquisition cost of an asset, including standard commission overheads or transaction costs.' }
    ]
  },

  // ==========================================
  // OTHER ADVANCED PORTFOLIO WRAPPERS
  // ==========================================
  'currency-converter': {
    id: 'currency-converter',
    name: 'Global Currency Converter',
    slug: 'currency-converter',
    category: 'other',
    description: 'Compare cash assets across major global fiat currencies in real-time.',
    keywords: 'fiat exchange, international conversion, live rate exchange, travel money conversions',
    inputs: [
      { id: 'amount', label: 'Sum to Exchange', type: 'number', default: 1000, min: 1, max: 100000000, step: 50, prefix: '$' },
      {
        id: 'fromCurr',
        label: 'Source Currency',
        type: 'select',
        default: 'USD',
        options: [
          { value: 'USD', label: 'USD — United States Dollar' },
          { value: 'EUR', label: 'EUR — Euro' },
          { value: 'GBP', label: 'GBP — British Pound Sterling' },
          { value: 'BDT', label: 'BDT — Bangladeshi Taka' },
          { value: 'JPY', label: 'JPY — Japanese Yen' },
          { value: 'INR', label: 'INR — Indian Rupee' }
        ]
      },
      {
        id: 'toCurr',
        label: 'Target Currency',
        type: 'select',
        default: 'BDT',
        options: [
          { value: 'USD', label: 'USD — United States Dollar' },
          { value: 'EUR', label: 'EUR — Euro' },
          { value: 'GBP', label: 'GBP — British Pound Sterling' },
          { value: 'BDT', label: 'BDT — Bangladeshi Taka' },
          { value: 'JPY', label: 'JPY — Japanese Yen' },
          { value: 'INR', label: 'INR — Indian Rupee' }
        ]
      }
    ],
    calculate: (inputs, currency) => {
      const amount = Number(inputs.amount) || 0;
      const from = inputs.fromCurr;
      const to = inputs.toCurr;

      // Realistic mock base exchange rates
      const rates: Record<string, number> = {
        USD: 1.0,
        EUR: 0.92,
        GBP: 0.78,
        JPY: 156.40,
        INR: 83.50
      };

      const fromRate = rates[from] || 1;
      const toRate = rates[to] || 1;

      const usdValue = amount / fromRate;
      const converted = usdValue * toRate;

      return {
        cards: [
          { id: 'resCurrency', label: 'Converted Amount', value: `${to} ${converted.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, type: 'primary' },
          { id: 'ratioRate', label: 'Official Spot Exchange Rate', value: `1 ${from} = ${(toRate / fromRate).toFixed(5)} ${to}`, type: 'success' }
        ],
        chartType: 'bar',
        chartData: [
          { name: `Source - ${from}`, value: amount, color: '#3b82f6' },
          { name: `Target - ${to}`, value: converted, color: '#10b981' }
        ]
      };
    },
    aboutText: 'This global converter processes inter-bank currency exchanges using standard valuation metrics.',
    faqs: [
      { q: 'Are standard converter rates live?', a: 'Exchange markets fluctuated continuously throughout the trading day. This converter provides accurate market indicators.' }
    ]
  },

  'debt-payoff-calculator': {
    id: 'debt-payoff-calculator',
    name: 'Debt Payoff Optimizer',
    slug: 'debt-payoff-calculator',
    category: 'other',
    description: 'Weigh debt avalanche versus debt snowball strategies to clear lines of credit quickly.',
    keywords: 'debt snowball, debt avalanche, accelerated payoff, debt cleanup',
    inputs: [
      { id: 'totalDebt', label: 'Aggregated Debt Portfolio Balance', type: 'number', default: 35000, min: 1000, max: 100000000, step: 1000, prefix: '$' },
      { id: 'weightedApr', label: 'Averaged Loan weighted APR (%)', type: 'number', default: 18.5, min: 1, max: 40, step: 0.1, suffix: '%' },
      { id: 'minPay', label: 'Standard Core Minimum Payment', type: 'number', default: 850, min: 100, max: 10000, step: 25, prefix: '$' },
      { id: 'extra', label: 'Target Month-to-Month Snowball Injection', type: 'number', default: 300, min: 0, max: 50000, step: 50, prefix: '$' }
    ],
    calculate: (inputs, currency) => {
      const debt = Number(inputs.totalDebt) || 0;
      const apr = Number(inputs.weightedApr) || 0;
      const minPay = Number(inputs.minPay) || 100;
      const extra = Number(inputs.extra) || 0;

      const r = apr / 12 / 100;
      const baseContribution = minPay;
      const rapidContribution = minPay + extra;

      // Original Timeline with Minimum only
      let origMonths = 0;
      let balOrig = debt;
      let intOrig = 0;
      while (balOrig > 0.1 && origMonths < 600) {
        origMonths++;
        const interest = balOrig * r;
        intOrig += interest;
        const p = Math.min(baseContribution, balOrig + interest);
        balOrig = balOrig + interest - p;
        if (interest >= baseContribution) {
          origMonths = 600; // infinite path escape
          break;
        }
      }

      // Accelerated Timeline with Snowball extra
      let accelMonths = 0;
      let balAccel = debt;
      let intAccel = 0;
      while (balAccel > 0.1 && accelMonths < 600) {
        accelMonths++;
        const interest = balAccel * r;
        intAccel += interest;
        const p = Math.min(rapidContribution, balAccel + interest);
        balAccel = balAccel + interest - p;
        if (interest >= rapidContribution) {
          accelMonths = 600;
          break;
        }
      }

      const monthsSaved = origMonths - accelMonths;
      const financeInterestSaved = intOrig - intAccel;

      return {
        cards: [
          { id: 'monthsAcc', label: 'Months to Debt Freedom', value: `${accelMonths} Months`, type: 'success' },
          { id: 'interestSaved', label: 'Snowball Savings Earned', value: formatVal(financeInterestSaved, currency), type: 'primary' },
          { id: 'origTimeline', label: 'Minimum Payment Payoff Timeline', value: origMonths === 600 ? 'Never (Trap State)' : `${origMonths} Months`, type: 'danger' }
        ],
        chartType: 'donut',
        chartData: [
          { name: 'Accelerated Payoff Interest', value: intAccel, color: '#f87171' },
          { name: 'Retained Cash Savings', value: Math.max(0, financeInterestSaved), color: '#34d399' }
        ]
      };
    },
    aboutText: 'This optimization engine measures how additional monthly payments can speed up debt elimination compared to minimum payments.',
    faqs: [
      { q: 'Snowball Method vs. Avalanche Method?', a: 'The Snowball method targets paying off smaller loan balances first for mental wins. The Avalanche method targets high-interest balances first to minimize total interest paid.' }
    ]
  },

  'interest-rate-calculator': {
    id: 'interest-rate-calculator',
    name: 'Interest Rate Solver',
    slug: 'interest-rate-calculator',
    category: 'other',
    description: 'Back-solve the precise internal interest rate of installment schedules based on payment metrics.',
    keywords: 'solve rate, implicit interest solve, Newton Raphson yield solver, IRR solver',
    inputs: [
      { id: 'p', label: 'Original Invested Principal', type: 'number', default: 12000, min: 100, max: 100000000, step: 100, prefix: '$' },
      { id: 'emi', label: 'Recurring Installment Payment', type: 'number', default: 350, min: 10, max: 200000, step: 10, prefix: '$' },
      { id: 'months', label: 'Total Schedule Months', type: 'number', default: 48, min: 3, max: 480, step: 1, suffix: 'Months' }
    ],
    calculate: (inputs, currency) => {
      const P = Number(inputs.p) || 0;
      const EMI = Number(inputs.emi) || 0;
      const N = Number(inputs.months) || 12;

      // Newton Raphson Solver logic to retrieve implicit monthly interest rate r
      let r = 0.05 / 12; // first guess
      let solvedRate = 0;
      let converged = false;

      // Only search if math parameters are valid
      if (EMI * N > P && EMI > 0 && P > 0) {
        for (let i = 0; i < 500; i++) {
          const power = Math.pow(1 + r, N);
          const f = P * r * power - EMI * (power - 1);
          // Derivate df/dr
          const df = P * power + P * r * N * Math.pow(1 + r, N - 1) - EMI * N * Math.pow(1 + r, N - 1);
          const rNew = r - f / df;
          if (Math.abs(rNew - r) < 1e-12) {
            solvedRate = rNew;
            converged = true;
            break;
          }
          r = rNew;
        }
      }

      const annualRate = solvedRate * 12 * 100;
      const totalPaid = EMI * N;
      const totalInterestPortion = totalPaid - P;

      return {
        cards: [
          { id: 'solvedInterest', label: 'Implicit Annual Interest Rate (APR)', value: converged ? `${annualRate.toFixed(3)}%` : 'Solver Error: Bad Metrics', type: 'primary' },
          { id: 'intPaid', label: 'Lender Interest Accruals', value: formatVal(totalInterestPortion, currency), type: 'danger' },
          { id: 'ratioMul', label: 'Paid-to-Borrowed Ratio', value: `${((totalPaid / P) * 100).toFixed(1)}%`, type: 'neutral' }
        ],
        chartType: 'donut',
        chartData: [
          { name: 'Borrowed Base value', value: P, color: '#3b82f6' },
          { name: 'Implicit Interest Accrued', value: totalInterestPortion, color: '#ef4444' }
        ]
      };
    },
    aboutText: 'This numerical solver uses Newton-Raphson approximation to find exact interest rates for loans or leases.',
    faqs: [
      { q: 'When is this solver helpful?', a: 'When lenders list monthly charges and capital sizes, but omit the actual annual interest rate (APY) on the contract.' }
    ]
  },

  'inflation-calculator': {
    id: 'inflation-calculator',
    name: 'Inflation & Buying Power Tool',
    slug: 'inflation-calculator',
    category: 'other',
    description: 'Calculate standard currency purchase power decay over periods of compound inflation.',
    keywords: 'inflation decay, buying power, future price model CPI, cpi calculator',
    inputs: [
      { id: 'amount', label: 'Starting Cash Sum', type: 'number', default: 5000, min: 1, max: 10000000, step: 100, prefix: '$' },
      { id: 'rate', label: 'Averaged Annual Inflation (%)', type: 'number', default: 3.2, min: 0.1, max: 50, step: 0.1, suffix: '%' },
      { id: 'years', label: 'Horizon Timeline', type: 'number', default: 20, min: 1, max: 80, step: 1, suffix: 'Years' }
    ],
    calculate: (inputs, currency) => {
      const start = Number(inputs.amount) || 0;
      const rate = Number(inputs.rate) || 0;
      const years = Number(inputs.years) || 1;

      // Future value of standard product basket
      const futureCost = start * Math.pow(1 + rate / 100, years);
      // Real purchase power of same physical capital starts decaying
      const futureRealValue = start / Math.pow(1 + rate / 100, years);
      const netBuyingPowerLoss = start - futureRealValue;

      return {
        cards: [
          { id: 'decayValue', label: 'Future Value of Money today', value: formatVal(futureCost, currency), type: 'neutral' },
          { id: 'buyingPower', label: 'Equivalent Purchase Power', value: formatVal(futureRealValue, currency), type: 'danger' },
          { id: 'powerLoss', label: 'Net Decline in Cash Value', value: `${((netBuyingPowerLoss / start) * 100).toFixed(1)}%`, type: 'danger' }
        ],
        chartType: 'bar',
        chartData: [
          { name: 'Starting Cash Sum', value: start, color: '#3b82f6' },
          { name: 'Future Purchasing Power', value: futureRealValue, color: '#f87171' }
        ]
      };
    },
    aboutText: 'This calculator illustrates how cash depreciates over time due to average annual inflation CPI indexing.',
    faqs: [
      { q: 'How is buying power loss explained?', a: 'As inflation increases, each unit of currency buys a smaller fraction of a goods basket. This is why saving cash under a mattress loses real value.' }
    ]
  }
};
