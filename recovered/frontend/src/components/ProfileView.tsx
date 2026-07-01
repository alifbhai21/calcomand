
1: import React, { useState, useEffect } from 'react';
2: 
3: import { motion } from 'motion/react';
4: import { 
5:   ArrowLeft, 
6:   User, 
7:   Mail, 
8:   Calendar, 
9:   Calculator, 
10:   Shield, 
11:   Clock, 
12:   Save, 
13:   CheckCircle,
14:   AlertCircle
15: } from 'lucide-react';
16: 
17: interface ProfileViewProps {
18:   onBack: () => void;
19: }
20: 
21: interface UserProfile {
22:   firstName: string;
23:   lastName: string;
24:   email: string;
25:   role: string;
26:   memberSince: string;
27:   lastLogin: string;
28:   totalCalculations: number;
29: }
30: 
31: export default function ProfileView({ onBack }: ProfileViewProps) {
32:   const [profile, setProfile] = useState<UserProfile | null>(null);
33:   const [firstName, setFirstName] = useState('');
34:   const [lastName, setLastName] = useState('');
35:   const [email, setEmail] = useState('');
36:   
37:   const [isLoading, setIsLoading] = useState(true);
38:   const [isSaving, setIsSaving] = useState(false);
39:   const [successMsg, setSuccessMsg] = useState('');
40:   const [errorMsg, setErrorMsg] = useState('');
41: 
42:   const fetchProfileData = async () => {
43:     setIsLoading(true);
44:     setErrorMsg('');
45:     try {
46:       const res = await fetch('/api/user/dashboard-overview');
47:       if (!res.ok) throw new Error('Failed to fetch profile details');
48:       const data = await res.json();
49:       if (data.success && data.data) {
50:         const overview = data.data;
51:         const info = overview.profileInfo;
52:         
53:         // Split name for edit inputs if backend doesn't provide them separately
54:         const nameParts = info.name ? info.name.split(/\s+/) : ['', ''];
55:         
56:         setProfile({
57:           firstName: nameParts[0] || '',
58:           lastName: nameParts.slice(1).join(' ') || '',
59:           email: info.email,
60:           role: info.lastLogin ? 'Premium Member' : 'Member', // role representation
61:           memberSince: info.memberSince,
62:           lastLogin: info.lastLogin || info.memberSince,
63:           totalCalculations: overview.totalCalculations
64:         });
65:         
66:         setFirstName(nameParts[0] || '');
67:         setLastName(nameParts.slice(1).join(' ') || '');
68:         setEmail(info.email);
69:       }
70:     } catch (err) {
71:       console.error(err);
72:       setErrorMsg('Failed to sync profile statistics with server.');
73:     } finally {
74:       setIsLoading(false);
75:     }
76:   };
77: 
78:   useEffect(() => {
79:     fetchProfileData();
80:   }, []);
81: 
82:   const handleUpdate = async (e: React.FormEvent) => {
83:     e.preventDefault();
84:     setIsSaving(true);
85:     setErrorMsg('');
86:     setSuccessMsg('');
87: 
88:     try {
89:       const res = await fetch('/api/user/profile', {
90:         method: 'PUT',
91:         headers: { 'Content-Type': 'application/json' },
92:         body: JSON.stringify({ firstName, lastName, email })
93:       });
94:       const data = await res.json();
95:       if (!res.ok || !data.success) {
96:         throw new Error(data.error?.message || 'Failed to update profile');
97:       }
98: 
99:       setSuccessMsg('Profile updated successfully.');
100:       
101:       // Update session storage user details to sync header name
102:       const sessionUser = JSON.parse(sessionStorage.getItem('authorizedUser') || '{}');
103:       const updatedUser = {
104:         ...sessionUser,
105:         firstName,
106:         lastName,
107:         fullName: `${firstName} ${lastName}`.trim(),
108:         email
109:       };
110:       sessionStorage.setItem('authorizedUser', JSON.stringify(updatedUser));
111:       
112:       // Update local state
113:       if (profile) {
114:         setProfile({
115:           ...profile,
116:           firstName,
117:           lastName,
118:           email
119:         });
120:       }
121: 
122:       // Trigger standard local storage change event to notify other components (e.g. Header)
123:       window.dispatchEvent(new Event('storage'));
124:     } catch (err: any) {
125:       console.error(err);
126:       setErrorMsg(err.message || 'An error occurred while saving profile changes.');
127:     } finally {
128:       setIsSaving(false);
129:     }
130:   };
131: 
132:   const formatDate = (dateStr: string) => {
133:     if (!dateStr) return 'N/A';
134:     return new Date(dateStr).toLocaleDateString(undefined, {
135:       year: 'numeric',
136:       month: 'long',
137:       day: 'numeric'
138:     });
139:   };
140: 
141:   return (
142:     <div className="w-full space-y-8 select-none">
143:       {/* Header */}
144:       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-slate-50 border border-slate-100 p-8 rounded-3xl">
145:         <div className="space-y-2">
146:           <button
147:             onClick={onBack}
148:             className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#14B8A6] duration-150 uppercase tracking-wider font-mono cursor-pointer mb-2"
149:           >
150:             <ArrowLeft className="w-4 h-4" />
151:             <span>Back to Dashboard</span>
152:           </button>
153:           <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
154:             <User className="w-8 h-8 text-[#14B8A6]" />
155:             <span>Profile Settings</span>
156:           </h1>
157:           <p className="text-xs text-slate-500 font-semibold max-w-xl">
158:             Manage your credentials, view join details, and check your overall platform metrics statistics.
159:           </p>
160:         </div>
161:       </div>
162: 
163:       {isLoading ? (
164:         <div className="h-64 bg-white border border-slate-100 rounded-[24px] animate-pulse flex items-center justify-center">
165:           <span className="text-xs font-mono font-bold text-slate-400">Loading Profile Data...</span>
166:         </div>
167:       ) : errorMsg && !profile ? (
168:         <div className="bg-white border border-slate-200 rounded-[24px] p-8 text-center space-y-3">
169:           <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
170:           <h3 className="text-sm font-bold text-slate-700">Synchronization Error</h3>
171:           <p className="text-xs text-slate-400 font-semibold">{errorMsg}</p>
172:           <button
173:             onClick={fetchProfileData}
174:             className="px-4 py-2 bg-[#14B8A6] hover:bg-tealHover text-white text-xs font-bold uppercase tracking-wider font-mono rounded-xl cursor-pointer duration-200"
175:           >
176:             Retry Sync
177:           </button>
178:         </div>
179:       ) : (
180:         <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
181:           {/* Stats Summary Panel */}
182:           <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-[24px] p-6 sm:p-8 space-y-6 shadow-sm">
183:             <h3 className="text-xs font-bold text-slate-700 uppercase tracking-widest font-mono border-b border-slate-100 pb-3">
184:               Profile Summary
185:             </h3>
186: 
187:             <div className="space-y-4">
188:               <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-50/50 border border-slate-100">
189:                 <div className="h-10 w-10 bg-[#14B8A6]/10 text-[#14B8A6] rounded-xl flex items-center justify-center">
190:                   <User className="w-5 h-5" />
191:                 </div>
192:                 <div>
193:                   <p className="text-[10px] font-bold text-slate-400 uppercase font-mono">Full Name</p>
194:                   <p className="text-xs font-bold text-slate-800">{profile?.firstName} {profile?.lastName}</p>
195:                 </div>
196:               </div>
197: 
198:               <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-50/50 border border-slate-100">
199:                 <div className="h-10 w-10 bg-[#14B8A6]/10 text-[#14B8A6] rounded-xl flex items-center justify-center">
200:                   <Mail className="w-5 h-5" />
201:                 </div>
202:                 <div>
203:                   <p className="text-[10px] font-bold text-slate-400 uppercase font-mono">Email Address</p>
204:                   <p className="text-xs font-bold text-slate-800 truncate max-w-[200px]">{profile?.email}</p>
205:                 </div>
206:               </div>
207: 
208:               <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-50/50 border border-slate-100">
209:                 <div className="h-10 w-10 bg-[#14B8A6]/10 text-[#14B8A6] rounded-xl flex items-center justify-center">
210:                   <Calendar className="w-5 h-5" />
211:                 </div>
212:                 <div>
213:                   <p className="text-[10px] font-bold text-slate-400 uppercase font-mono">Join Date</p>
214:                   <p className="text-xs font-bold text-slate-800">{formatDate(profile?.memberSince || '')}</p>
215:                 </div>
216:               </div>
217: 
218:               <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-50/50 border border-slate-100">
219:                 <div className="h-10 w-10 bg-[#14B8A6]/10 text-[#14B8A6] rounded-xl flex items-center justify-center">
220:                   <Calculator className="w-5 h-5" />
221:                 </div>
222:                 <div>
223:                   <p className="text-[10px] font-bold text-slate-400 uppercase font-mono">Total Calculations</p>
224:                   <p className="text-xs font-extrabold text-[#14B8A6] font-mono">{profile?.totalCalculations} Runs</p>
225:                 </div>
226:               </div>
227: 
228:               <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-50/50 border border-slate-100">
229:                 <div className="h-10 w-10 bg-[#14B8A6]/10 text-[#14B8A6] rounded-xl flex items-center justify-center">
230:                   <Clock className="w-5 h-5" />
231:                 </div>
232:                 <div>
233:                   <p className="text-[10px] font-bold text-slate-400 uppercase font-mono">Last Login</p>
234:                   <p className="text-xs font-bold text-slate-800">{formatDate(profile?.lastLogin || '')}</p>
235:                 </div>
236:               </div>
237:             </div>
238:           </div>
239: 
240:           {/* Edit Details Panel */}
241:           <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-[24px] p-6 sm:p-8 space-y-6 shadow-sm">
242:             <h3 className="text-xs font-bold text-slate-700 uppercase tracking-widest font-mono border-b border-slate-100 pb-3">
243:               Modify Profile Details
244:             </h3>
245: 
246:             {successMsg && (
247:               <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100 flex items-start gap-3 text-xs text-emerald-800 font-medium">
248:                 <CheckCircle className="w-4.5 h-4.5 text-emerald-500 shrink-0 mt-0.5" />
249:                 <span>{successMsg}</span>
250:               </div>
251:             )}
252: 
253:             {errorMsg && (
254:               <div className="p-4 rounded-xl bg-rose-50 border border-rose-100 flex items-start gap-3 text-xs text-rose-700 font-medium">
255:                 <AlertCircle className="w-4.5 h-4.5 text-rose-500 shrink-0 mt-0.5" />
256:                 <span>{errorMsg}</span>
257:               </div>
258:             )}
259: 
260:             <form onSubmit={handleUpdate} className="space-y-5">
261:               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
262:                 <div className="space-y-1.5">
263:                   <label htmlFor="firstName" className="text-xs font-bold text-slate-600 uppercase tracking-wide block">First Name</label>
264:                   <input
265:                     type="text"
266:                     id="firstName"
267:                     value={firstName}
268:                     onChange={(e) => setFirstName(e.target.value)}
269:                     required
270:                     className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-xs font-semibold text-slate-800 px-4 py-3 rounded-xl border border-slate-200 focus:border-[#14B8A6] outline-none transition-all"
271:                   />
272:                 </div>
273: 
274:                 <div className="space-y-1.5">
275:                   <label htmlFor="lastName" className="text-xs font-bold text-slate-600 uppercase tracking-wide block">Last Name</label>
276:                   <input
277:                     type="text"
278:                     id="lastName"
279:                     value={lastName}
280:                     onChange={(e) => setLastName(e.target.value)}
281:                     required
282:                     className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-xs font-semibold text-slate-800 px-4 py-3 rounded-xl border border-slate-200 focus:border-[#14B8A6] outline-none transition-all"
283:                   />
284:                 </div>
285:               </div>
286: 
287:               <div className="space-y-1.5">
288:                 <label htmlFor="email" className="text-xs font-bold text-slate-600 uppercase tracking-wide block">Email Address</label>
289:                 <input
290:                   type="email"
291:                   id="email"
292:                   value={email}
293:                   onChange={(e) => setEmail(e.target.value)}
294:                   required
295:                   className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-xs font-semibold text-slate-800 px-4 py-3 rounded-xl border border-slate-200 focus:border-[#14B8A6] outline-none transition-all"
296:                 />
297:               </div>
298: 
299:               <div className="flex justify-end pt-3 border-t border-slate-50">
300:                 <button
301:                   type="submit"
302:                   disabled={isSaving}
303:                   className="px-5 py-3 bg-[#14B8A6] hover:bg-tealHover text-white text-xs font-bold uppercase tracking-wider font-mono rounded-xl cursor-pointer duration-200 inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed select-none"
304:                 >
305:                   <Save className="w-4 h-4" />
306:                   <span>{isSaving ? 'Saving Changes...' : 'Save Settings'}</span>
307:                 </button>
308:               </div>
309:             </form>
310:           </div>
311:         </div>
312:       )}
313:     </div>
314:   );
315: }

(End of file - total 315 lines)
