
1: import React, { useState } from 'react';
2: import { Mail, MessageSquare, ChevronDown, CheckCircle, AlertTriangle, Send, ArrowLeft } from 'lucide-react';
3: 
4: interface ContactViewProps {
5:   onBack: () => void;
6: }
7: 
8: interface FaqItem {
9:   q: string;
10:   a: string;
11: }
12: 
13: export default function ContactView({ onBack }: ContactViewProps) {
14:   // Form State
15:   const [formData, setFormData] = useState({
16:     name: '',
17:     email: '',
18:     subject: 'General Question',
19:     message: ''
20:   });
21: 
22:   const [loading, setLoading] = useState(false);
23:   const [success, setSuccess] = useState(false);
24:   const [errorMsg, setErrorMsg] = useState('');
25: 
26:   // FAQ state
27:   const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);
28: 
29:   const faqItems: FaqItem[] = [
30:     {
31:       q: 'How accurate are the calculators on CalcCommand?',
32:       a: 'Extremely accurate. Our calculations are designed using standard consumer financial mathematical equations used by certified banks and tax regulators. All numbers resolve precisely up to 4 decimal figures. However, regional tax laws, municipal insurance rates, and corporate fees can vary. We strongly recommend consulting qualified professionals for binding contracts.'
33:     },
34:     {
35:       q: 'Are the calculators really free to use forever?',
36:       a: 'Yes, 100% free. We never implement monthly subscriptions, premium unlocks, token rates, or request bank credentials. Our operations are funded entirely through transparent contextual web advertisements and brand sponsorships.'
37:     },
38:     {
39:       q: 'Do I need to sign up or create an account to start?',
40:       a: 'No. Every calculator on our site loads instantly without requiring registration, logins, phone numbers, or emails. All calculator computations happen entirely in browser memory ensuring supreme privacy.'
41:     },
42:     {
43:       q: 'Can I export or save my calculations and amortization tables?',
44:       a: 'Yes. Most of our comprehensive calculators, including our Mortgage and Loan EMI tools, feature inline CSV/Spreadsheet exports, visual ledger audits, printable tables, and direct link generation, allowing you to save or share your financial timelines with clients.'
45:     }
46:   ];
47: 
48:   const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
49:     const { name, value } = e.target;
50:     setFormData(prev => ({
51:       ...prev,
52:       [name]: value
53:     }));
54:   };
55: 
56:   const handleSubmit = async (e: React.FormEvent) => {
57:     e.preventDefault();
58:     setSuccess(false);
59:     setErrorMsg('');
60: 
61:     // Client-side Validation helper
62:     if (!formData.name.trim()) {
63:       setErrorMsg('Please enter your full name.');
64:       return;
65:     }
66:     if (!formData.email.trim() || !formData.email.includes('@')) {
67:       setErrorMsg('Please enter a valid email address.');
68:       return;
69:     }
70:     if (!formData.message.trim() || formData.message.length < 10) {
71:       setErrorMsg('Please enter a message of at least 10 characters.');
72:       return;
73:     }
74: 
75:     setLoading(true);
76: 
77:     try {
78:       const response = await fetch('/api/contact', {
79:         method: 'POST',
80:         headers: { 'Content-Type': 'application/json' },
81:         body: JSON.stringify(formData)
82:       });
83: 
84:       const result = await response.json();
85: 
86:       if (response.ok && result.success) {
87:         setSuccess(true);
88:         // Clear form
89:         setFormData({
90:           name: '',
91:           email: '',
92:           subject: 'General Question',
93:           message: ''
94:         });
95:       } else {
96:         setErrorMsg(result.error || 'Server rejected message. Please try again.');
97:       }
98:     } catch (err) {
99:       setErrorMsg('Connection failure to our servers. Please try again later.');
100:     } finally {
101:       setLoading(false);
102:     }
103:   };
104: 
105:   return (
106:     <div className="max-w-4xl mx-auto space-y-12 font-sans" id="contact-page-wrapper">
107:       
108:       {/* 1. SECTION: HERO AND FORM */}
109:       <article className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-[0_4px_20px_rgba(0,0,0,0.04)] relative overflow-hidden">
110:         {/* Back Button */}
111:         <button
112:           onClick={onBack}
113:           className="mb-8 flex items-center gap-2 text-xs font-bold text-[#14B8A6] hover:text-[#0F766E] uppercase tracking-wider transition-colors cursor-pointer"
114:           id="contact-back-btn"
115:         >
116:           <ArrowLeft className="h-4 w-4" />
117:           Back to Dashboard
118:         </button>
119: 
120:         <header className="mb-8 text-center sm:text-left">
121:           <span className="text-[10px] font-black tracking-widest text-[#14B8A6] bg-[#14B8A6]/5 py-1.5 px-3 rounded-full uppercase border border-[#14B8A6]/10">
122:             Let's Collaborate
123:           </span>
124:           <h1 className="mt-4 text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
125:             Get In Touch
126:           </h1>
127:           <p className="mt-3 text-sm leading-relaxed text-slate-500 font-medium">
128:             Have questions, custom widget feedback, bug reports, or brand sponsorship inquiry? Drop us a line below and our response representatives will revert within 24 business hours.
129:           </p>
130:         </header>
131: 
132:         {/* Contact info cards */}
133:         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 text-xs font-semibold">
134:           <div className="p-4 bg-white rounded-2xl border border-slate-200 flex items-center gap-3 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
135:             <div className="h-9 w-9 rounded-xl bg-[#14B8A6]/10 text-[#14B8A6] flex items-center justify-center shrink-0">
136:               <Mail className="h-4.5 w-4.5" />
137:             </div>
138:             <div>
139:               <span className="block font-bold text-slate-400 text-[10px] uppercase">Corporate Mailbox</span>
140:               <span className="text-slate-700 font-extrabold">support@fincalc.pro</span>
141:             </div>
142:           </div>
143:           <div className="p-4 bg-white rounded-2xl border border-slate-200 flex items-center gap-3 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
144:             <div className="h-9 w-9 rounded-xl bg-[#14B8A6]/10 text-[#14B8A6] flex items-center justify-center shrink-0">
145:               <MessageSquare className="h-4.5 w-4.5" />
146:             </div>
147:             <div>
148:               <span className="block font-bold text-slate-400 text-[10px] uppercase">Office Timings</span>
149:               <span className="text-slate-700 font-extrabold">Mon - Fri · 9:00 AM - 5:00 PM EST</span>
150:             </div>
151:           </div>
152:         </div>
153: 
154:         {/* Contact Form with real validation states */}
155:         <form onSubmit={handleSubmit} className="space-y-5 border-t border-slate-100 pt-6 font-sans">
156:           {success && (
157:             <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs sm:text-sm font-semibold rounded-2xl flex items-center gap-2.5 animate-fadeIn">
158:               <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
159:               <span>Thank you! Your inquiry was successfully recorded. We will contact you soon.</span>
160:             </div>
161:           )}
162: 
163:           {errorMsg && (
164:             <div className="p-4 bg-red-50 border border-red-100 text-red-800 text-xs sm:text-sm font-semibold rounded-2xl flex items-center gap-2.5">
165:               <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
166:               <span>{errorMsg}</span>
167:             </div>
168:           )}
169: 
170:           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
171:             <div>
172:               <label htmlFor="name" className="block text-xs font-extrabold text-slate-700 uppercase tracking-widest mb-1.5 px-0.5">
173:                 Your Name
174:               </label>
175:               <input
176:                 type="text"
177:                 id="name"
178:                 name="name"
179:                 required
180:                 placeholder="e.g. Michael J. Scott"
181:                 value={formData.name}
182:                 onChange={handleInputChange}
183:                 className="w-full text-xs font-semibold text-slate-700 bg-white border border-slate-200 focus:border-[#14B8A6] focus:ring-1 focus:ring-[#14B8A6] rounded-xl px-4 py-3.5 fill-none outline-none transition-all"
184:               />
185:             </div>
186:             <div>
187:               <label htmlFor="email" className="block text-xs font-extrabold text-slate-700 uppercase tracking-widest mb-1.5 px-0.5">
188:                 Your Email Address
189:               </label>
190:               <input
191:                 type="email"
192:                 id="email"
193:                 name="email"
194:                 required
195:                 placeholder="e.g. mscott@dundermifflin.com"
196:                 value={formData.email}
197:                 onChange={handleInputChange}
198:                 className="w-full text-xs font-semibold text-slate-700 bg-white border border-slate-200 focus:border-[#14B8A6] focus:ring-1 focus:ring-[#14B8A6] rounded-xl px-4 py-3.5 fill-none outline-none transition-all"
199:               />
200:             </div>
201:           </div>
202: 
203:           <div>
204:             <label htmlFor="subject" className="block text-xs font-extrabold text-slate-700 uppercase tracking-widest mb-1.5 px-0.5">
205:               Inquiry Subject Category
206:             </label>
207:             <div className="relative">
208:               <select
209:                 id="subject"
210:                 name="subject"
211:                 value={formData.subject}
212:                 onChange={handleInputChange}
213:                 className="w-full text-xs font-semibold text-slate-700 bg-white border border-slate-200 focus:border-[#14B8A6] rounded-xl px-4 py-3.5 appearance-none outline-none cursor-pointer transition-all"
214:               >
215:                 <option value="General Question">General Question</option>
216:                 <option value="Bug Report">Bug Report</option>
217:                 <option value="Feature Request">Feature Request</option>
218:                 <option value="Business Inquiry">Business Inquiry</option>
219:               </select>
220:               <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none text-slate-400" />
221:             </div>
222:           </div>
223: 
224:           <div>
225:             <label htmlFor="message" className="block text-xs font-extrabold text-slate-700 uppercase tracking-widest mb-1.5 px-0.5">
226:               Detailed Message
227:             </label>
228:             <textarea
229:               id="message"
230:               name="message"
231:               required
232:               rows={5}
233:               placeholder="Please provide your questions or comments..."
234:               value={formData.message}
235:               onChange={handleInputChange}
236:               className="w-full text-xs font-semibold text-slate-750 text-slate-900 bg-white border border-slate-200 focus:border-[#14B8A6] focus:ring-1 focus:ring-[#14B8A6] rounded-xl px-4 py-3.5 fill-none outline-none transition-all resize-none"
237:             />
238:           </div>
239: 
240:           <button
241:             type="submit"
242:             disabled={loading}
243:             className={`w-full py-4 bg-slate-900 hover:bg-[#14B8A6] text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-xs hover:shadow transition-colors duration-200 flex items-center justify-center gap-2 cursor-pointer ${
244:               loading ? 'opacity-80 cursor-not-allowed' : ''
245:             }`}
246:           >
247:             {loading ? (
248:               <>
249:                 <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
250:                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
251:                   <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
252:                 </svg>
253:                 <span>Transmitting Data...</span>
254:               </>
255:             ) : (
256:               <>
257:                 <Send className="h-4 w-4" />
258:                 <span>Submit Secure Inquiry</span>
259:               </>
260:             )}
261:           </button>
262:         </form>
263:       </article>
264: 
265:       {/* 2. SECTION: FREQUENTLY ASKED QUESTIONS */}
266:       <section className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-[0_4px_20px_rgba(0,0,0,0.04)] font-sans" id="contact-faq-section">
267:         <header className="mb-6 pb-4 border-b border-slate-100">
268:           <h2 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2 font-sans">
269:             <MessageSquare className="h-5 w-5 text-[#14B8A6]" />
270:             Frequently Asked Questions
271:           </h2>
272:           <p className="text-xs text-slate-400 font-semibold uppercase mt-1 tracking-wider">
273:             Quick information about platform usage, parameters and storage
274:           </p>
275:         </header>
276: 
277:         <div className="space-y-3 font-sans">
278:           {faqItems.map((item, idx) => (
279:             <div
280:               key={idx}
281:               className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-[0_2px_10px_rgba(0,0,0,0.02)] transition-all duration-200"
282:             >
283:               <button
284:                 onClick={() => setOpenFaqIdx(openFaqIdx === idx ? null : idx)}
285:                 className="flex w-full items-center justify-between p-5 text-left text-xs sm:text-sm font-extrabold text-slate-800 hover:bg-[#14B8A6]/5 transition cursor-pointer"
286:               >
287:                 <span>{item.q}</span>
288:                 <ChevronDown className={`h-4.5 w-4.5 transition-transform duration-200 text-slate-400 ${
289:                   openFaqIdx === idx ? 'rotate-180 text-[#14B8A6]' : ''
290:                 }`} />
291:               </button>
292:               {openFaqIdx === idx && (
293:                 <div className="border-t border-slate-200 bg-white p-5 text-xs text-slate-600 font-medium leading-relaxed font-sans animate-fadeIn">
294:                   {item.a}
295:                 </div>
296:               )}
297:             </div>
298:           ))}
299:         </div>
300:       </section>
301: 
302:       {/* Footer Disclaimer */}
303:       <p className="text-center text-[10px] leading-relaxed text-slate-400 font-medium max-w-2xl mx-auto py-2">
304:         * Any inquiries submitted through the contact channels are held under physical security rules. No contact profiles are sold or leased to spam databases.
305:       </p>
306:     </div>
307:   );
308: }

(End of file - total 308 lines)
