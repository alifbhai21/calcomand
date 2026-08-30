import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check } from 'lucide-react';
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

  const userSessionStr = sessionStorage.getItem('authorizedUser');
  const user = userSessionStr ? JSON.parse(userSessionStr) : { fullName: 'User' };

  const handleToggleFocus = (area: string) => {
    setFocusAreas(prev => prev.includes(area) ? prev.filter(a => a !== area) : [...prev, area]);
  };

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
    else onComplete(selectedCurrency);
  };

  return (
    <div className="w-full select-none">
      {/* Progress stepper */}
      <div className="flex items-center justify-between mb-8 max-w-md mx-auto">
        {[
          { num: 1, label: 'PREF' },
          { num: 2, label: 'FOCUS' },
          { num: 3, label: 'FINAL' },
        ].map((s, idx) => (
          <div key={s.num} className="flex items-center gap-2">
            {idx > 0 && <div className={`h-0.5 w-12 transition-all ${step >= s.num ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'}`} />}
            <div className={`w-8 h-8 flex items-center justify-center font-[var(--font-dseg)] text-xs border transition-all ${
              step >= s.num ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--text-on-accent)]' : 'bg-[var(--input-bg)] border-[var(--border)] text-[var(--text-muted)]'
            }`}>{s.num}</div>
            <span className={`font-[var(--font-lcd)] text-[10px] uppercase tracking-wider ${step === s.num ? 'text-[var(--text)]' : 'text-[var(--text-muted)]'}`}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Step panel */}
      <div className="bg-[var(--surface)] border-2 border-[var(--border)] rounded-[var(--radius-shell)] shadow-[var(--shadow-shell)] overflow-hidden">
        <div className="bg-[var(--surface-2)] border-b border-[var(--border)] px-4 py-2">
          <span className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase">
            STEP {String(step).padStart(2, '0')}: {step === 1 ? 'PROFILE PREFERENCES' : step === 2 ? 'FINANCIAL FOCUS' : 'CORE MILESTONE'}
          </span>
        </div>

        <div className="p-6 md:p-8">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }} className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-[var(--text)] mb-1">
                    Welcome, <span className="text-[var(--accent)]">{user.fullName}</span>
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>
                    Select your primary default currency to customize projections.
                  </p>
                </div>
                <div>
                  <label className="font-[var(--font-lcd)] text-[10px] text-[var(--text-muted)] uppercase block mb-2">BASE CURRENCY</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                    {Object.entries(SUPPORTED_CURRENCIES).slice(0, 8).map(([code, data]) => (
                      <button key={code} onClick={() => setSelectedCurrency(code)}
                        className={`flex items-center justify-between p-3 border transition-all cursor-pointer ${
                          selectedCurrency === code
                            ? 'border-[var(--accent)] bg-[var(--accent)]/10 shadow-[var(--ring-soft)]'
                            : 'border-[var(--border)] bg-[var(--input-bg)] hover:border-[var(--border-strong)]'
                        }`}>
                        <div className="flex items-center gap-2">
                          <span className="font-[var(--font-lcd)] text-xs text-[var(--text)]">{code}</span>
                        </div>
                        <span className="font-[var(--font-dseg)] text-[10px] text-[var(--text-muted)]">{data.symbol}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }} className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-[var(--text)] mb-1">Financial Focus Areas</h2>
                  <p className="text-xs text-[var(--text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>
                    Select your primary areas of interest. We'll prioritize tools in your dashboard.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { key: 'mortgage', label: 'Mortgage & Home', desc: 'Amortization, payoff, refinancing.', icon: '🏦' },
                    { key: 'investment', label: 'Wealth & Stocks', desc: 'Compound rates, ROI, growth.', icon: '📈' },
                    { key: 'retirement', label: 'Retirement & Pension', desc: '401k, nest eggs, annuities.', icon: '🌴' },
                    { key: 'tax', label: 'Tax & Compliance', desc: 'Bracket optimization, take-home.', icon: '📄' },
                  ].map((item) => (
                    <button key={item.key} onClick={() => handleToggleFocus(item.key)}
                      className={`flex items-start gap-3 p-4 border text-left transition-all cursor-pointer ${
                        focusAreas.includes(item.key)
                          ? 'border-[var(--accent)] bg-[var(--accent)]/10 shadow-[var(--ring-soft)]'
                          : 'border-[var(--border)] bg-[var(--input-bg)] hover:border-[var(--border-strong)]'
                      }`}>
                      <span className="text-lg">{item.icon}</span>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-[var(--text)]">{item.label}</span>
                          {focusAreas.includes(item.key) && <Check className="w-3 h-3 text-[var(--accent)]" />}
                        </div>
                        <p className="text-[11px] text-[var(--text-muted)] mt-0.5" style={{ fontFamily: 'var(--font-body)' }}>{item.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }} className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-[var(--text)] mb-1">Core Milestone Goal</h2>
                  <p className="text-xs text-[var(--text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>
                    Choose a financial milestone to track first.
                  </p>
                </div>
                <div className="space-y-2">
                  {[
                    { key: 'retirement', title: 'Plan Safe Retirement', desc: 'Build a compounding strategy targeting 1M+ in net assets.', tag: 'Investment' },
                    { key: 'loan', title: 'Eradicate Premium Debt', desc: 'Amortize loan balances and find faster refinancing.', tag: 'Loans' },
                    { key: 'tax', title: 'Optimize Net Income', desc: 'Maximize monthly take-home salary cash flow.', tag: 'Taxes' },
                  ].map((scen) => (
                    <button key={scen.key} onClick={() => setUserGoal(scen.key)}
                      className={`w-full flex items-center justify-between p-4 border text-left transition-all cursor-pointer ${
                        userGoal === scen.key
                          ? 'border-[var(--accent)] bg-[var(--accent)]/10 shadow-[var(--ring-soft)]'
                          : 'border-[var(--border)] bg-[var(--input-bg)] hover:border-[var(--border-strong)]'
                      }`}>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-[var(--font-lcd)] text-[9px] text-[var(--accent)] bg-[var(--accent)]/10 px-1.5 py-0.5 uppercase">{scen.tag}</span>
                          <span className="text-xs font-bold text-[var(--text)]">{scen.title}</span>
                        </div>
                        <p className="text-[11px] text-[var(--text-muted)] mt-1" style={{ fontFamily: 'var(--font-body)' }}>{scen.desc}</p>
                      </div>
                      <div className={`w-5 h-5 border flex items-center justify-center shrink-0 ${
                        userGoal === scen.key ? 'border-[var(--accent)] bg-[var(--accent)]' : 'border-[var(--border)]'
                      }`}>
                        {userGoal === scen.key && <Check className="w-3 h-3 text-[var(--text-on-accent)]" />}
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Nav buttons */}
          <div className="mt-6 pt-4 border-t border-[var(--border)] flex items-center justify-between">
            <button onClick={() => step > 1 ? setStep(step - 1) : onBack()}
              className="calc-key px-4 py-2 text-[10px] font-[var(--font-lcd)]">
              ← {step === 1 ? 'CANCEL' : 'BACK'}
            </button>
            <button onClick={handleNext}
              className="calc-key calc-key-accent px-6 py-2 text-[10px] font-[var(--font-lcd)]">
              {step === 3 ? 'UNIFY WORKSPACE →' : 'CONTINUE →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
