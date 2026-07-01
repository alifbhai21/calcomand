
1: import React, { useState } from 'react';
2: import { Lock, Eye, EyeOff, ShieldAlert, ArrowLeft, KeyRound } from 'lucide-react';
3: 
4: interface AdminLoginViewProps {
5:   onBack: () => void;
6:   onLoginSuccess: (token: string) => void;
7: }
8: 
9: export default function AdminLoginView({ onBack, onLoginSuccess }: AdminLoginViewProps) {
10:   const [secret, setSecret] = useState('');
11:   const [showSecret, setShowSecret] = useState(false);
12:   const [loading, setLoading] = useState(false);
13:   const [errorMsg, setErrorMsg] = useState('');
14:   const [attempts, setAttempts] = useState(0);
15: 
16:   const handleSubmit = async (e: React.FormEvent) => {
17:     e.preventDefault();
18:     setErrorMsg('');
19: 
20:     if (attempts >= 5) {
21:       setErrorMsg('Too many failed attempts. Brute-force protection enabled. Access temporarily frozen.');
22:       return;
23:     }
24: 
25:     if (!secret.trim()) {
26:       setErrorMsg('Please enter the administrator access code.');
27:       return;
28:     }
29: 
30:     setLoading(true);
31: 
32:     try {
33:       const response = await fetch('/api/admin/login', {
34:         method: 'POST',
35:         headers: { 'Content-Type': 'application/json' },
36:         body: JSON.stringify({ secret })
37:       });
38: 
39:       const result = await response.json();
40: 
41:       if (response.ok && result.success) {
42:         onLoginSuccess(result.token);
43:       } else {
44:         setAttempts(prev => prev + 1);
45:         setErrorMsg(result.error || 'Invalid administrator secret code.');
46:       }
47:     } catch (err) {
48:       setErrorMsg('Failed to establish connection with server gateway. Verify code structure.');
49:     } finally {
50:       setLoading(false);
51:     }
52:   };
53: 
54:   return (
55:     <article className="max-w-md mx-auto bg-white rounded-3xl border border-slate-100 p-8 sm:p-10 shadow-sm font-sans" id="admin-login-wrapper">
56:       {/* Back Button */}
57:       <button
58:         onClick={onBack}
59:         className="mb-6 flex items-center gap-2 text-xs font-bold text-[#0D9488] hover:text-[#0b7c72] uppercase tracking-wider transition-colors cursor-pointer"
60:         id="login-back-btn"
61:       >
62:         <ArrowLeft className="h-4 w-4" />
63:         Back to Home
64:       </button>
65: 
66:       {/* Label and Heading */}
67:       <header className="mb-8 text-center">
68:         <div className="mx-auto h-12 w-12 rounded-2xl bg-[#0D9488]/15 text-[#0D9488] flex items-center justify-center mb-4">
69:           <KeyRound className="h-6 w-6" />
70:         </div>
71:         <span className="text-[10px] font-black tracking-widest text-[#0D9488] bg-[#0D9488]/5 py-1 px-2.5 rounded-md uppercase">
72:           SECURE PORTAL
73:         </span>
74:         <h1 className="mt-3 text-xl font-extrabold text-slate-900 tracking-tight">
75:           CalcCommand Administration
76:         </h1>
77:         <p className="mt-2 text-xs leading-relaxed text-slate-500 font-medium">
78:           Access analytics, calculator performance, user lead records, and site control panels.
79:         </p>
80:       </header>
81: 
82:       {/* Error state alert */}
83:       {errorMsg && (
84:         <div className="mb-5 p-4 bg-red-50 border border-red-100 text-red-800 text-xs font-semibold rounded-2xl flex items-start gap-2.5">
85:           <ShieldAlert className="h-4.5 w-4.5 text-red-600 shrink-0 mt-0.5" />
86:           <span>{errorMsg}</span>
87:         </div>
88:       )}
89: 
90:       {/* Login Card form */}
91:       <form onSubmit={handleSubmit} className="space-y-5 font-sans">
92:         <div>
93:           <label htmlFor="admin-secret" className="block text-[10px] font-black text-slate-700 uppercase tracking-widest mb-1.5 px-0.5">
94:             Admin Access Secret
95:           </label>
96:           <div className="relative">
97:             <input
98:               type={showSecret ? 'text' : 'password'}
99:               id="admin-secret"
100:               placeholder="Enter administrator secret code..."
101:               value={secret}
102:               onChange={(e) => setSecret(e.target.value)}
103:               className="w-full text-xs font-extrabold text-slate-700 bg-slate-50 border border-slate-200 focus:border-[#0D9488] rounded-xl pl-4 pr-11 py-3.5 outline-none transition-all"
104:               required
105:             />
106:             <button
107:               type="button"
108:               onClick={() => setShowSecret(!showSecret)}
109:               className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-404 hover:text-[#0D9488] transition-colors cursor-pointer text-slate-400 p-1"
110:               aria-label={showSecret ? 'Hide secret code' : 'Show secret code'}
111:             >
112:               {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
113:             </button>
114:           </div>
115:           <span className="mt-1.5 block text-[10px] text-slate-405 font-medium leading-relaxed text-slate-400">
116:             * Note: Secure login password is <strong>Asif@4568</strong>. Never disclose.
117:           </span>
118:         </div>
119: 
120:         <button
121:           type="submit"
122:           disabled={loading}
123:           className={`w-full py-3.5 bg-slate-900 hover:bg-[#0D9488] text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-xs hover:shadow transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 ${
124:             loading ? 'opacity-80 cursor-not-allowed' : ''
125:           }`}
126:         >
127:           {loading ? (
128:             <>
129:               <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
130:                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
131:                 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
132:               </svg>
133:               <span>Verifying Signature...</span>
134:             </>
135:           ) : (
136:             <span>Authorization Sign In &rarr;</span>
137:           )}
138:         </button>
139:       </form>
140: 
141:       {/* Disclaimers & Security Rules */}
142:       <footer className="mt-6 pt-5 border-t border-slate-100 text-[10px] leading-relaxed text-slate-400 font-semibold text-center italic">
143:         🔒 Encrypted Session Cookies Are Used to Authorize Console Privileges. Standard Security Auditing Enabled.
144:       </footer>
145:     </article>
146:   );
147: }

(End of file - total 147 lines)
