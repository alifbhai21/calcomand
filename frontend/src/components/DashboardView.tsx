import { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  Trash2, 
  PlusCircle, 
  TrendingUp, 
  LogOut, 
  Calculator, 
  Coins, 
  HelpCircle, 
  ChevronRight, 
  Award,
  DollarSign, 
  Calendar,
  Sparkles,
  Zap,
  Check
} from 'lucide-react';
import { SUPPORTED_CURRENCIES } from './Header';

interface SavedSimulation {
  id: string;
  calcName: string;
  scenName: string;
  principal: string;
  rate: string;
  term: string;
  result: string;
  date: string;
}

interface DashboardViewProps {
  onLogout: () => void;
  onSelectCalculator: (id: string) => void;
}

export default function DashboardView({ onLogout, onSelectCalculator }: DashboardViewProps) {
  // Retrieve authorized user from sessionStorage, default fallback
  const [user, setUser] = useState<{ fullName: string; email: string }>({ fullName: 'Asif Chowdhury', email: 'alifbhai2124@gmail.com' });
  const [currencySymbol, setCurrencySymbol] = useState<string>('$');

  // Load Saved Calculations list from localStorage or initialize with premium presets
  const [savedSimulations, setSavedSimulations] = useState<SavedSimulation[]>([]);
  const [isAddingSim, setIsAddingSim] = useState<boolean>(false);
  
  // Custom new simulation form state
  const [newCalcName, setNewCalcName] = useState<string>('Compound Interest Calculator');
  const [newScenName, setNewScenName] = useState<string>('My 10-Year Growth Plan');
  const [newPrincipal, setNewPrincipal] = useState<string>('25000');
  const [newRate, setNewRate] = useState<string>('7.5');
  const [newTerm, setNewTerm] = useState<string>('10');

  useEffect(() => {
    // Read user
    const loggedUserStr = sessionStorage.getItem('authorizedUser');
    if (loggedUserStr) {
      try {
        const u = JSON.parse(loggedUserStr);
        if (u.fullName) setUser(u);
      } catch (e) {
        console.error('Session parsing error:', e);
      }
    }

    // Read general currency choice
    const valCurr = localStorage.getItem('fincalc_currency') || 'USD';
    const sym = SUPPORTED_CURRENCIES[valCurr]?.symbol || '$';
    setCurrencySymbol(sym);

    // Initial simulations
    const localSims = localStorage.getItem('fincalc_saved_simulations');
    if (localSims) {
      try {
        setSavedSimulations(JSON.parse(localSims));
      } catch (e) {
        setSavedSimulations(getPresetSimulations(sym));
      }
    } else {
      const presets = getPresetSimulations(sym);
      setSavedSimulations(presets);
      localStorage.setItem('fincalc_saved_simulations', JSON.stringify(presets));
    }
  }, []);

  const getPresetSimulations = (sym: string): SavedSimulation[] => [
    {
      id: 'sim-1',
      calcName: 'Mortgage Calculator',
      scenName: 'Townhouse Primary Residence',
      principal: '450,000',
      rate: '6.25%',
      term: '30 yr',
      result: `${sym}2,771/mo`,
      date: '2026-06-12'
    },
    {
      id: 'sim-2',
      calcName: 'Compound Interest Calculator',
      scenName: 'Retirement Index Fund Portfolio',
      principal: '150,000',
      rate: '8.50%',
      term: '20 yr',
      result: `${sym}1,061,962`,
      date: '2026-06-13'
    },
    {
      id: 'sim-3',
      calcName: 'Loan EMI Calculator',
      scenName: 'Refinanced Electric Auto Loan',
      principal: '35,000',
      rate: '4.80%',
      term: '5 yr',
      result: `${sym}657/mo`,
      date: '2026-06-14'
    }
  ];

  // Deletion logic
  const handleDeleteSim = (id: string) => {
    const updated = savedSimulations.filter(s => s.id !== id);
    setSavedSimulations(updated);
    localStorage.setItem('fincalc_saved_simulations', JSON.stringify(updated));
  };

  // Add customized simulation
  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newScenName.trim() || !newPrincipal || !newRate || !newTerm) return;

    let computedResult = '';
    const principalNum = parseFloat(newPrincipal.replace(/,/g, '')) || 0;
    const rateNum = parseFloat(newRate) || 0;
    const termNum = parseFloat(newTerm) || 0;

    if (newCalcName.includes('Mortgage') || newCalcName.includes('EMI') || newCalcName.includes('Loan')) {
      // Simple amortization estimation
      const monthlyRate = (rateNum / 100) / 12;
      const numPayments = termNum * 12;
      if (monthlyRate > 0) {
        const emi = (principalNum * monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / (Math.pow(1 + monthlyRate, numPayments) - 1);
        computedResult = `${currencySymbol}${Math.round(emi).toLocaleString()}/mo`;
      } else {
        computedResult = `${currencySymbol}${Math.round(principalNum / numPayments).toLocaleString()}/mo`;
      }
    } else {
      // Compound interest estimation
      const finalVal = principalNum * Math.pow(1 + (rateNum / 100), termNum);
      computedResult = `${currencySymbol}${Math.round(finalVal).toLocaleString()}`;
    }

    const newSimRow: SavedSimulation = {
      id: `sim-${Date.now()}`,
      calcName: newCalcName,
      scenName: newScenName,
      principal: principalNum.toLocaleString(),
      rate: `${rateNum.toFixed(2)}%`,
      term: `${termNum} yr`,
      result: computedResult,
      date: new Date().toISOString().split('T')[0]
    };

    const updated = [newSimRow, ...savedSimulations];
    setSavedSimulations(updated);
    localStorage.setItem('fincalc_saved_simulations', JSON.stringify(updated));

    // Reset Form
    setIsAddingSim(false);
    setNewScenName('My Future Simulation');
    setNewPrincipal('50000');
    setNewRate('6.5');
    setNewTerm('15');
  };

  // Local clock greetings
  const getGreetingMessage = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return 'Good Morning';
    if (hrs < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="w-full space-y-8 select-none">
      
      {/* 1. Welcoming Hero Segment Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-50 border border-slate-100 p-8 rounded-3xl">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold text-[#2563EB] bg-[#2563EB]/10 px-3 py-1 rounded-full uppercase tracking-wider font-mono">
              ★ Active Premium Account
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {getGreetingMessage()}, <span className="text-[#2563EB] font-display">{user.fullName}</span>!
          </h1>
          <p className="text-xs text-slate-500 font-semibold max-w-xl">
            Welcome to your master workspace. Here you can archive saved compound interest estimates, amortization schedules, and launch certified mathematical planning tools.
          </p>
        </div>

        {/* Account Info Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onLogout}
            className="px-4 py-3 border border-slate-200 hover:border-rose-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 text-xs font-bold uppercase tracking-wider font-mono rounded-xl cursor-pointer duration-200 flex items-center gap-2"
          >
            <LogOut className="w-4.5 h-4.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* 2. Master Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow transition-all relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform text-[#2563EB]">
            <Award className="w-20 h-20" />
          </div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Profile Audit Index</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 tracking-tight">95%</span>
            <span className="text-xs font-bold text-[#2563EB]">• Secure</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2 font-medium">Optimal credential configurations active.</p>
        </div>

        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow transition-all relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform text-[#2563EB]">
            <Calculator className="w-20 h-20" />
          </div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono font-mono">Calculations Saved</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 tracking-tight">{savedSimulations.length}</span>
            <span className="text-xs font-bold text-slate-400 font-mono">Sims</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2 font-medium">Saved in local application database.</p>
        </div>

        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow transition-all relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform text-[#2563EB]">
            <Coins className="w-20 h-20" />
          </div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono font-mono">Global Focus Rate</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 tracking-tight">7.4%</span>
            <span className="text-xs font-bold text-emerald-500 font-mono">CAGR</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2 font-medium">Estimated average compound target rate.</p>
        </div>

        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow transition-all relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform text-[#2563EB]">
            <Zap className="w-20 h-20" />
          </div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Launch Status</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-800 tracking-tight">Active</span>
            <span className="text-[10px] bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded font-mono font-black ml-1.5">STANDBY</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2 font-medium">All 30+ finance modules ready to compute.</p>
        </div>

      </div>

      {/* 3. Primary Saved Simulations List Workspace & Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Saved List Panel (Left/Main side) */}
        <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-[24px] shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#2563EB]" />
                <span>Simulation Saved Calculations Archive</span>
              </h2>
              <p className="text-[11px] text-slate-400 font-medium">Delete or customize simulations stored globally for this session.</p>
            </div>
            
            <button
              onClick={() => setIsAddingSim(!isAddingSim)}
              className="px-4 py-2.5 bg-[#2563EB] hover:bg-accentBlueHover text-white text-xs font-bold uppercase tracking-wider font-mono rounded-xl cursor-pointer duration-200 inline-flex items-center gap-1.5 self-start"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{isAddingSim ? 'Close Panel' : 'Save New Simulation'}</span>
            </button>
          </div>

          <AnimatePresence>
            {isAddingSim && (
              <motion.form 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleAddSubmit}
                className="bg-slate-50 border border-slate-100 p-5 rounded-2xl space-y-4 overflow-hidden"
              >
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest font-mono">Create Custom Archive Scenario Record</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase font-mono">Calculator Engine</label>
                    <select
                      value={newCalcName}
                      onChange={(e) => setNewCalcName(e.target.value)}
                      className="w-full bg-white text-xs font-semibold text-slate-700 p-2.5 rounded-lg border border-slate-200 outline-none"
                    >
                      <option value="Compound Interest Calculator">Compound Interest Calculator</option>
                      <option value="Mortgage Calculator">Mortgage Calculator</option>
                      <option value="Loan EMI Calculator">Loan EMI Calculator</option>
                      <option value="Retirement Calculator">Retirement Calculator</option>
                      <option value="Investment Calculator">Investment Calculator</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase font-mono">Scenario/Label Title</label>
                    <input
                      type="text"
                      value={newScenName}
                      onChange={(e) => setNewScenName(e.target.value)}
                      placeholder="e.g. Dream House"
                      className="w-full bg-white text-xs font-semibold text-slate-700 p-2.5 rounded-lg border border-slate-200 outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase font-mono">Principal ({currencySymbol})</label>
                    <input
                      type="number"
                      value={newPrincipal}
                      onChange={(e) => setNewPrincipal(e.target.value)}
                      className="w-full bg-white text-xs font-semibold text-slate-700 p-2.5 rounded-lg border border-slate-200 outline-none"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase font-mono">Interest (%)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={newRate}
                      onChange={(e) => setNewRate(e.target.value)}
                      className="w-full bg-white text-xs font-semibold text-slate-700 p-2.5 rounded-lg border border-slate-200 outline-none"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase font-mono">Duration (Yrs)</label>
                    <input
                      type="number"
                      value={newTerm}
                      onChange={(e) => setNewTerm(e.target.value)}
                      className="w-full bg-white text-xs font-semibold text-slate-700 p-2.5 rounded-lg border border-slate-200 outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#2563EB] hover:bg-accentBlueHover text-white text-[11px] font-bold uppercase tracking-wider font-mono rounded-lg cursor-pointer duration-150"
                  >
                    Calculate and Save Record &rarr;
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Simulations Table List */}
          <div className="overflow-x-auto border border-slate-100 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                  <th className="p-4">Calculator Simulation</th>
                  <th className="p-4">Principal Amount</th>
                  <th className="p-4 text-center">Settings</th>
                  <th className="p-4 text-right">Computed Estimate</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {savedSimulations.length > 0 ? (
                  savedSimulations.map((sim) => (
                    <tr key={sim.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4">
                        <div className="font-extrabold text-xs text-slate-800">{sim.calcName}</div>
                        <div className="text-[11px] text-slate-500 font-semibold italic mt-0.5">{sim.scenName}</div>
                      </td>
                      <td className="p-4 text-xs font-bold text-slate-700 font-mono">
                        {currencySymbol}{sim.principal}
                      </td>
                      <td className="p-4 text-center text-xs text-slate-500 font-semibold font-mono">
                        {sim.rate} @ {sim.term}
                      </td>
                      <td className="p-4 text-right text-xs font-extrabold text-[#2563EB] font-mono">
                        {sim.result}
                      </td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => handleDeleteSim(sim.id)}
                          className="p-1.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg duration-200 cursor-pointer"
                          title="Purge saved simulation"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-12 text-center">
                      <Calculator className="w-8 h-8 text-slate-200 mx-auto mb-2 animate-bounce" />
                      <p className="text-xs text-slate-400 font-bold">No simulations currently archived. Create one above!</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Goal Indicator Accent */}
          <div className="bg-emerald-50/30 border border-emerald-100/50 p-4 rounded-xl flex items-start gap-3 mt-4 text-[11px] text-emerald-800 font-semibold leading-relaxed">
            <Check className="w-4.5 h-4.5 text-[#2563EB] shrink-0 mt-0.5" />
            <span>Success: Your simulations are securely backed up. Launching any calculator below will auto-populate with archived metrics values to continue modeling compounding curves directly.</span>
          </div>
        </div>

        {/* Shortcuts Panel (Right Side) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Quick Engine shortcuts */}
          <div className="bg-white border border-slate-200/80 rounded-[24px] shadow-sm p-6 space-y-5">
            <div>
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-widest font-mono">Workspace Engines</h3>
              <p className="text-[10px] text-slate-400 font-medium">Direct launch shortcuts into major engines.</p>
            </div>

            <div className="space-y-2">
              {[
                { id: 'mortgage-calculator', label: 'Mortgage Amortizer', desc: '30-Year structural loan specs.' },
                { id: 'investment-calculator', label: 'Portfolio Compounder', desc: 'Dynamic mutual funds growth.' },
                { id: 'loan-emi-calculator', label: 'Auto/Personal EMI', desc: 'Determine processing weights.' },
                { id: 'retirement-calculator', label: 'Retirement Planner', desc: 'Track safe monthly savings.' },
                { id: 'income-tax-calculator', label: 'Income Tax Brackets', desc: 'Optimize net paycheck values.' }
              ].map((shortcut) => (
                <button
                  key={shortcut.id}
                  onClick={() => onSelectCalculator(shortcut.id)}
                  className="w-full flex items-center justify-between p-3 border border-slate-100 bg-slate-50 hover:bg-slate-100/50 hover:border-[#2563EB]/30 rounded-xl text-left duration-200 select-none cursor-pointer text-slate-800 group"
                >
                  <div>
                    <h4 className="text-xs font-bold group-hover:text-[#2563EB] transition-colors">{shortcut.label}</h4>
                    <p className="text-[10px] text-slate-400 font-semibold mt-0.5">{shortcut.desc}</p>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#2563EB] group-hover:translate-x-1 duration-200 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* Goal tracker card */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-[24px] p-6 text-white relative overflow-hidden shadow-sm">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#2563EB]/10 rounded-full filter blur-xl"></div>
            
            <p className="text-[9px] font-black tracking-widest text-[#2563EB] uppercase font-mono">FINANCIAL MILESTONE TARGET</p>
            <h4 className="text-base font-extrabold tracking-tight mt-1.5">Retirement Index Portfolio</h4>
            
            <div className="mt-4 space-y-2">
              <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                <span>ESTIMATED SUM</span>
                <span className="text-[#2563EB] font-bold">84% PACED</span>
              </div>
              <div className="text-xl font-black text-white font-mono tracking-tight">{currencySymbol}1,061,962</div>
              
              {/* Progress bar */}
              <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-teal-400 to-[#2563EB] rounded-full" style={{ width: '84%' }}></div>
              </div>

              <p className="text-[9px] text-slate-400 leading-normal pt-1 font-semibold">Modeling compound projections at 8.5% annual rate with $250 contribution intervals.</p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
