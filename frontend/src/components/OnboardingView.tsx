import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, ArrowRight, Sparkles, Coins, Landmark, Calendar, ShieldCheck, Mail, User } from 'lucide-react';
import { SUPPORTED_CURRENCIES } from './Header';

interface OnboardingViewProps {
  onBack: () => void;
  onComplete: (userCurrency: string) => void;
}

export default function OnboardingView({ onBack, onComplete }: OnboardingViewProps) {
  const [step, setStep] = useState<number>(1);
  const [selectedCurrency, setSelectedCurrency] = useState<string>('USD');
  const [focusAreas, setFocusAreas] = useState<string[]>([]);
  const [userGoal, setUserGoal] = useState<string>('retirement');
  
  // Retrieve authorized user name from sessionStorage if present
  const userSessionStr = sessionStorage.getItem('authorizedUser');
  const user = userSessionStr ? JSON.parse(userSessionStr) : { fullName: 'Investee', email: 'investor@fincalc.pro' };

  const handleToggleFocus = (area: string) => {
    if (focusAreas.includes(area)) {
      setFocusAreas(focusAreas.filter(a => a !== area));
    } else {
      setFocusAreas([...focusAreas, area]);
    }
  };

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      onComplete(selectedCurrency);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-8 select-none">
      
      {/* Progress Stepper Accent */}
      <div className="flex items-center justify-between mb-10 max-w-md mx-auto">
        <div className="flex items-center gap-2">
          <div className={`h-8 w-8 rounded-full flex items-center justify-center font-extrabold text-xs font-mono border duration-300 ${
            step >= 1 ? 'bg-[#14B8A6] border-[#14B8A6] text-white' : 'bg-white border-slate-200 text-slate-400'
          }`}>
            1
          </div>
          <span className={`text-xs font-bold font-mono tracking-wider transition-colors duration-300 ${step === 1 ? 'text-slate-800' : 'text-slate-400'}`}>PREF</span>
        </div>
        <div className={`h-0.5 w-16 transition-all duration-300 ${step >= 2 ? 'bg-[#14B8A6]' : 'bg-slate-100'}`} />
        <div className="flex items-center gap-2">
          <div className={`h-8 w-8 rounded-full flex items-center justify-center font-extrabold text-xs font-mono border duration-300 ${
            step >= 2 ? 'bg-[#14B8A6] border-[#14B8A6] text-white' : 'bg-white border-slate-200 text-slate-400'
          }`}>
            2
          </div>
          <span className={`text-xs font-bold font-mono tracking-wider transition-colors duration-300 ${step === 2 ? 'text-slate-800' : 'text-slate-400'}`}>FOCUS</span>
        </div>
        <div className={`h-0.5 w-16 transition-all duration-300 ${step >= 3 ? 'bg-[#14B8A6]' : 'bg-slate-100'}`} />
        <div className="flex items-center gap-2">
          <div className={`h-8 w-8 rounded-full flex items-center justify-center font-extrabold text-xs font-mono border duration-300 ${
            step >= 3 ? 'bg-[#14B8A6] border-[#14B8A6] text-white' : 'bg-white border-slate-200 text-slate-400'
          }`}>
            3
          </div>
          <span className={`text-xs font-bold font-mono tracking-wider transition-colors duration-300 ${step === 3 ? 'text-slate-800' : 'text-slate-400'}`}>FINALIZE</span>
        </div>
      </div>

      {/* Interactive Step Slider Panel Container */}
      <div className="bg-white border border-slate-200/80 rounded-[28px] shadow-xl p-8 md:p-12 transition-all duration-300">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <span className="text-[10px] font-extrabold text-[#14B8A6] bg-[#14B8A6]/10 border border-[#14B8A6]/20 px-3 py-1 rounded-full uppercase tracking-widest font-mono">
                  STEP 01: Profile Preferences
                </span>
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                  Welcome to CalcCommand, <span className="text-[#14B8A6] font-display">{user.fullName}</span>!
                </h2>
                <p className="text-xs text-slate-500 font-semibold max-w-lg leading-relaxed">
                  Let's personalize your planning workspace. Selecting your primary default currency will customize your future mortgage, interest, and paycheck projections.
                </p>
              </div>

              <div className="border-t border-slate-100 pt-6 space-y-4">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block font-mono">
                  Select Base Currency Specification
                </label>
                <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {Object.entries(SUPPORTED_CURRENCIES).slice(0, 8).map(([code, data]) => (
                    <button
                      key={code}
                      onClick={() => setSelectedCurrency(code)}
                      className={`flex items-center justify-between p-3.5 rounded-xl border transition-all duration-200 select-none cursor-pointer ${
                        selectedCurrency === code
                          ? 'border-[#14B8A6] bg-[#14B8A6]/5 ring-1 ring-[#14B8A6]'
                          : 'border-slate-100 bg-slate-50 hover:bg-slate-100/50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-base">{data.flag}</span>
                        <span className="text-xs font-extrabold text-slate-800">{code}</span>
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 font-mono">{data.symbol}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Step info block */}
              <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl flex items-start gap-3 mt-4 text-[11px] text-slate-500 font-semibold leading-relaxed">
                <Coins className="w-4.5 h-4.5 text-[#14B8A6] shrink-0 mt-0.5" />
                <span>By specifying {selectedCurrency} ({SUPPORTED_CURRENCIES[selectedCurrency]?.name}), the console modules will load formatting default placeholders matching this context. You may switch currency settings anytime in the global settings bar above.</span>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <span className="text-[10px] font-extrabold text-[#14B8A6] bg-[#14B8A6]/10 border border-[#14B8A6]/20 px-3 py-1 rounded-full uppercase tracking-widest font-mono">
                  STEP 02: Financial Focus Areas
                </span>
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                  What Are Your Focus Engines?
                </h2>
                <p className="text-xs text-slate-500 font-semibold max-w-lg leading-relaxed">
                  Select your primary areas of calculator planning interests. We'll pre-load targeted indicators and prioritize tools in your dashboard.
                </p>
              </div>

              <div className="border-t border-slate-100 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[
                  { key: 'mortgage', label: 'Mortgage & Home Assets', desc: 'Amortization rates, payoff periods, home refinancing.', icon: Landmark },
                  { key: 'investment', label: 'Wealth Growth & Stocks', desc: 'Compound rates, dynamic ROI formulas, ETF growth.', icon: Sparkles },
                  { key: 'retirement', label: 'Retirement & Pension', desc: '401k milestones, target nest eggs, annuities.', icon: Calendar },
                  { key: 'tax', label: 'Tax & Compliance Strategy', desc: 'Bracket optimization, take-home conversions.', icon: ShieldCheck }
                ].map((item) => {
                  const IconComponent = item.icon;
                  const isSelected = focusAreas.includes(item.key);
                  return (
                    <button
                      key={item.key}
                      onClick={() => handleToggleFocus(item.key)}
                      className={`flex items-start gap-3.5 p-4 rounded-xl border text-left transition-all duration-200 select-none cursor-pointer ${
                        isSelected
                          ? 'border-[#14B8A6] bg-[#14B8A6]/5 ring-1 ring-[#14B8A6]'
                          : 'border-slate-100 bg-slate-50 hover:bg-slate-100/50'
                      }`}
                    >
                      <div className={`p-2 rounded-lg ${isSelected ? 'bg-[#14B8A6] text-white' : 'bg-slate-200/50 text-slate-500'}`}>
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-xs font-bold text-slate-800">{item.label}</h4>
                          {isSelected && <Check className="w-3.5 h-3.5 text-[#14B8A6] shrink-0" />}
                        </div>
                        <p className="text-[11px] text-slate-500 font-semibold leading-relaxed">{item.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <span className="text-[10px] font-extrabold text-[#14B8A6] bg-[#14B8A6]/10 border border-[#14B8A6]/20 px-3 py-1 rounded-full uppercase tracking-widest font-mono">
                  STEP 03: Select Core Milestone Goal
                </span>
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                  Design Your Financial Target
                </h2>
                <p className="text-xs text-slate-500 font-semibold max-w-lg leading-relaxed">
                  Choose a core financial milestone scenario you'd like to calculate and track first inside your master control center.
                </p>
              </div>

              <div className="border-t border-slate-100 pt-6 space-y-4">
                {[
                  { key: 'retirement', title: 'Plan Safe Retirement', desc: 'Build a compounding strategy targeting over 1 Million in net assets.', tag: 'Investment' },
                  { key: 'loan', title: 'Eradicate Premium Debt', desc: 'Amortize loan balances and find faster refinancing schedules.', tag: 'Loans' },
                  { key: 'tax', title: 'Optimize Net Income', desc: 'Configure maximum tax brackets to maximize monthly take-home salary cash flow.', tag: 'Taxes' }
                ].map((scen) => (
                  <button
                    key={scen.key}
                    onClick={() => setUserGoal(scen.key)}
                    className={`w-full flex items-center justify-between p-4 rounded-xl border text-left transition-all duration-200 select-none cursor-pointer ${
                      userGoal === scen.key
                        ? 'border-[#14B8A6] bg-[#14B8A6]/5 ring-1 ring-[#14B8A6]'
                        : 'border-slate-100 bg-slate-50 hover:bg-slate-100/50'
                    }`}
                  >
                    <div>
                      <div class="flex items-center gap-2">
                        <span className="text-xs font-mono font-black text-[#14B8A6] bg-[#14B8A6]/10 px-2 py-0.5 rounded uppercase">{scen.tag}</span>
                        <h4 className="text-xs font-bold text-slate-800">{scen.title}</h4>
                      </div>
                      <p className="text-[11px] text-slate-500 font-semibold mt-1 leading-normal">{scen.desc}</p>
                    </div>
                    <div className={`h-5 w-5 rounded-full border flex items-center justify-center shrink-0 ${
                      userGoal === scen.key ? 'border-[#14B8A6] bg-[#14B8A6]' : 'border-slate-200 bg-white'
                    }`}>
                      {userGoal === scen.key && <Check className="w-3.5 h-3.5 text-white" />}
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stepper Buttons Panel */}
        <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
          <button
            onClick={() => {
              if (step > 1) {
                setStep(step - 1);
              } else {
                onBack();
              }
            }}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 tracking-wider font-mono uppercase bg-slate-100 hover:bg-slate-200 px-5  py-3.5 rounded-xl cursor-pointer active:scale-95 duration-200"
          >
            &larr; {step === 1 ? 'Cancel' : 'Back'}
          </button>
          
          <button
            onClick={handleNext}
            className="bg-[#14B8A6] hover:bg-tealHover text-white text-xs font-bold uppercase tracking-widest px-6 py-3.5 rounded-xl shadow-md active:scale-95 transition-all select-none cursor-pointer font-mono inline-flex items-center gap-1.5"
          >
            <span>{step === 3 ? 'Unify Workspace &rarr;' : 'Continue &rarr;'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
