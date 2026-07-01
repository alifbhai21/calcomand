
1: import { useState } from 'react';
2: import { motion, AnimatePresence } from 'motion/react';
3: import { Check, ArrowRight, Sparkles, Coins, Landmark, Calendar, ShieldCheck, Mail, User } from 'lucide-react';
4: import { SUPPORTED_CURRENCIES } from './Header';
5: 
6: interface OnboardingViewProps {
7:   onBack: () => void;
8:   onComplete: (userCurrency: string) => void;
9: }
10: 
11: export default function OnboardingView({ onBack, onComplete }: OnboardingViewProps) {
12:   const [step, setStep] = useState<number>(1);
13:   const [selectedCurrency, setSelectedCurrency] = useState<string>('USD');
14:   const [focusAreas, setFocusAreas] = useState<string[]>([]);
15:   const [userGoal, setUserGoal] = useState<string>('retirement');
16:   
17:   // Retrieve authorized user name from sessionStorage if present
18:   const userSessionStr = sessionStorage.getItem('authorizedUser');
19:   const user = userSessionStr ? JSON.parse(userSessionStr) : { fullName: 'Investee', email: 'investor@fincalc.pro' };
20: 
21:   const handleToggleFocus = (area: string) => {
22:     if (focusAreas.includes(area)) {
23:       setFocusAreas(focusAreas.filter(a => a !== area));
24:     } else {
25:       setFocusAreas([...focusAreas, area]);
26:     }
27:   };
28: 
29:   const handleNext = () => {
30:     if (step < 3) {
31:       setStep(step + 1);
32:     } else {
33:       onComplete(selectedCurrency);
34:     }
35:   };
36: 
37:   return (
38:     <div className="w-full max-w-4xl mx-auto py-8 select-none">
39:       
40:       {/* Progress Stepper Accent */}
41:       <div className="flex items-center justify-between mb-10 max-w-md mx-auto">
42:         <div className="flex items-center gap-2">
43:           <div className={`h-8 w-8 rounded-full flex items-center justify-center font-extrabold text-xs font-mono border duration-300 ${
44:             step >= 1 ? 'bg-[#14B8A6] border-[#14B8A6] text-white' : 'bg-white border-slate-200 text-slate-400'
45:           }`}>
46:             1
47:           </div>
48:           <span className={`text-xs font-bold font-mono tracking-wider transition-colors duration-300 ${step === 1 ? 'text-slate-800' : 'text-slate-400'}`}>PREF</span>
49:         </div>
50:         <div className={`h-0.5 w-16 transition-all duration-300 ${step >= 2 ? 'bg-[#14B8A6]' : 'bg-slate-100'}`} />

(Showing lines 1-50 of 264. Use offset=51 to continue.)
