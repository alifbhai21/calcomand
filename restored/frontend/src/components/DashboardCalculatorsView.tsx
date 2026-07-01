import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  Search, 
  BookOpen, 
  TrendingUp, 
  Coins, 
  DollarSign, 
  Percent, 
  Calendar,
  Calculator,
  ChevronRight
} from 'lucide-react';
import { CALCULATORS } from '../data/calculators';

interface DashboardCalculatorsViewProps {
  onBack: () => void;
  onSelectCalculator: (id: string) => void;
}

const CATEGORY_ICONS: Record<string, any> = {
  'Loan & Mortgage': Coins,
  'Investment & Retirement': TrendingUp,
  'Tax & Other': DollarSign
};

export default function DashboardCalculatorsView({ onBack, onSelectCalculator }: DashboardCalculatorsViewProps) {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'loan' | 'investment' | 'tax'>('all');

  const getCategory = (id: string, cat: string) => {
    const cid = id.toLowerCase();
    const ccat = cat.toLowerCase();
    if (cid.includes('mortgage') || cid.includes('loan') || cid.includes('emi') || cid.includes('debt') || cid.includes('amortization') || ccat.includes('loan') || ccat.includes('mortgage')) {
      return 'Loan & Mortgage';
    }
    if (cid.includes('investment') || cid.includes('retirement') || cid.includes('compound') || cid.includes('interest') || cid.includes('401k') || ccat.includes('investment') || ccat.includes('retirement')) {
      return 'Investment & Retirement';
    }
    return 'Tax & Other';
  };

  const calculatorsList = Object.keys(CALCULATORS).map((key) => {
    const spec = CALCULATORS[key];
    const category = getCategory(key, spec.category);
    return {
      id: key,
      name: spec.name,
      desc: spec.description,
      category
    };
  });

  const filteredCalculators = calculatorsList.filter((calc) => {
    const matchesSearch = calc.name.toLowerCase().includes(search.toLowerCase()) || 
                          calc.desc.toLowerCase().includes(search.toLowerCase());
    
    if (activeTab === 'all') return matchesSearch;
    if (activeTab === 'loan') return matchesSearch && calc.category === 'Loan & Mortgage';
    if (activeTab === 'investment') return matchesSearch && calc.category === 'Investment & Retirement';
    if (activeTab === 'tax') return matchesSearch && calc.category === 'Tax & Other';
    return matchesSearch;
  });

  return (
    <div className="w-full space-y-8 select-none">
      {/* Welcome segment */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-slate-50 border border-slate-100 p-8 rounded-3xl">
        <div className="space-y-2">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#14B8A6] duration-150 uppercase tracking-wider font-mono cursor-pointer mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </button>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <Calculator className="w-8 h-8 text-[#14B8A6]" />
            <span>Financial Calculator Catalog</span>
          </h1>
          <p className="text-xs text-slate-500 font-semibold max-w-xl">
            Select a verified computational engine to model loans, mortgages, compounds interest curves, tax brackets, and retirement plans.
          </p>
        </div>
      </div>

      {/* Navigation Tabs and Search */}
      <div className="bg-white border border-slate-200/80 rounded-[24px] p-6 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {[
            { id: 'all', label: 'All Engines' },
            { id: 'loan', label: 'Loans & Mortgages' },
            { id: 'investment', label: 'Investments & Growth' },
            { id: 'tax', label: 'Taxes & Other' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 text-xs font-bold rounded-xl cursor-pointer duration-200 select-none border transition-all ${
                activeTab === tab.id
                  ? 'bg-[#14B8A6] text-white border-transparent shadow-xs font-black'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search engines..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-xs font-semibold text-slate-800 pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-[#14B8A6] outline-none transition"
          />
        </div>
      </div>

      {/* Calculator Cards Grid */}
      {filteredCalculators.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCalculators.map((calc, index) => {
            const Icon = CATEGORY_ICONS[calc.category] || Calculator;
            return (
              <motion.div
                key={calc.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(0.15, index * 0.03) }}
                onClick={() => onSelectCalculator(calc.id)}
                className="bg-white border border-slate-200 rounded-[24px] p-6 shadow-xs hover:shadow-md hover:-translate-y-1.5 transition-all duration-300 cursor-pointer flex flex-col justify-between h-full group"
              >
                <div>
                  <div className="h-10 w-10 rounded-xl bg-[#14B8A6]/10 text-[#14B8A6] flex items-center justify-center mb-5 font-bold border border-[#14B8A6]/20">
                    <Icon className="w-5 h-5" />
                  </div>
                  
                  <span className="text-[9px] font-black tracking-widest text-[#14B8A6] uppercase font-mono mb-2 block">
                    {calc.category}
                  </span>
                  
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#14B8A6] transition-colors line-clamp-1">
                    {calc.name}
                  </h3>
                  
                  <p className="text-xs text-slate-400 font-semibold mt-2 line-clamp-2 leading-relaxed">
                    {calc.desc}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-50 flex items-center justify-between">
                  <span className="text-[10px] font-extrabold text-slate-400 group-hover:text-[#14B8A6] transition-colors uppercase tracking-widest font-mono">
                    Launch Engine
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#14B8A6] group-hover:translate-x-1 duration-200 shrink-0" />
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-[24px] py-16 text-center shadow-xs">
          <BookOpen className="w-12 h-12 text-slate-200 mx-auto mb-3 animate-bounce" />
          <h3 className="text-sm font-bold text-slate-700">No Computational Engines Found</h3>
          <p className="text-xs text-slate-400 font-semibold mt-1">Try refining your search keyword or selecting a different category.</p>
        </div>
      )}
    </div>
  );
}
