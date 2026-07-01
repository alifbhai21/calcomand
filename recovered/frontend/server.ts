
1: import express from 'express';
2: import path from 'path';
3: import fs from 'fs';
4: import { fileURLToPath } from 'url';
5: import { createServer as createViteServer } from 'vite';
6: import { exec } from 'child_process';
7: import dotenv from 'dotenv';
8: import dns from 'dns';
9: 
10: dotenv.config();
11: 
12: if (typeof dns.setDefaultResultOrder === 'function') {
13:   dns.setDefaultResultOrder('ipv4first');
14: }
15: 
16: const __filename = fileURLToPath(import.meta.url);
17: const __dirname = path.dirname(__filename);
18: 
19: const app = express();
20: const PORT = 3000;
21: const BACKEND_URL = process.env.BACKEND_URL || process.env.API_URL || 'http://localhost:5000';
22: 
23: // Detailed logging wrapper for outbound fetch requests
24: async function loggedFetch(url: string | URL | Request, options: RequestInit = {}): Promise<Response> {
25:   const method = options.method || 'GET';
26:   console.log(`[Outbound Request] 🌐 ${method} ${url}`);
27:   if (options.body) {
28:     try {
29:       console.log(`[Outbound Request] 📦 Body:`, JSON.parse(options.body as string));
30:     } catch {
31:       console.log(`[Outbound Request] 📦 Body:`, options.body);
32:     }
33:   }
34:   
35:   try {
36:     const start = Date.now();
37:     const response = await globalThis.fetch(url, options);
38:     console.log(`[Outbound Response] ✅ ${method} ${url} -> Status: ${response.status} (${Date.now() - start}ms)`);
39:     return response;
40:   } catch (err: any) {
41:     console.error(`[Outbound Error] ❌ ${method} ${url} failed:`, err.message || err);
42:     throw err;
43:   }
44: }
45: 
46: // Shadow the global fetch identifier for this file
47: const fetch = loggedFetch;
48: 
49: app.use(express.json());
50: 
51: // 1. SIGN IN ENDPOINT (POST /api/admin/login)
52: app.post('/api/admin/login', (req, res) => {
53:   const { secret } = req.body;
54:   if (secret === 'Asif@4568') {
55:     res.json({ success: true, token: 'Asif@4568' });
56:   } else {
57:     res.status(401).json({ success: false, error: 'Invalid secret admin code' });
58:   }
59: });
60: 
61: // USER AUTHENTICATION ENDPOINTS
62: app.post('/api/auth/register', async (req, res) => {
63:   const { fullName, email, password } = req.body;
64:   if (!fullName || !email || !password) {
65:     return res.status(400).json({ success: false, error: 'Full name, email address, and password are required' });
66:   }
67: 
68:   // Split fullName into firstName and lastName
69:   const nameParts = fullName.trim().split(/\s+/);
70:   const firstName = nameParts[0] || '';
71:   const lastName = nameParts.slice(1).join(' ') || '';
72: 
73:   try {
74:     const response = await fetch(`${BACKEND_URL}/api/auth/register`, {
75:       method: 'POST',
76:       headers: { 'Content-Type': 'application/json' },
77:       body: JSON.stringify({ email, password, firstName, lastName })
78:     });
79:     
80:     const data = await response.json();
81:     res.status(response.status).json(data);
82:   } catch (err) {
83:     console.error(err);
84:     res.status(500).json({ success: false, error: 'Failed to communicate with backend auth service' });
85:   }
86: });
87: 
88: app.post('/api/auth/login', async (req, res) => {
89:   const { email, password } = req.body;
90:   try {
91:     const response = await fetch(`${BACKEND_URL}/api/auth/login`, {
92:       method: 'POST',
93:       headers: { 'Content-Type': 'application/json' },
94:       body: JSON.stringify({ email, password })
95:     });
96:     
97:     const data = await response.json();
98:     
99:     // Forward Set-Cookie headers
100:     const setCookie = response.headers.get('set-cookie');
101:     if (setCookie) {
102:       res.setHeader('Set-Cookie', setCookie);
103:     }
104:     
105:     res.status(response.status).json(data);
106:   } catch (err) {
107:     console.error(err);
108:     res.status(500).json({ success: false, error: 'Failed to communicate with backend auth service' });
109:   }
110: });
111: 
112: // Proxy helper for forwarding authenticated requests to the backend API
113: async function proxyToBackend(req: express.Request, res: express.Response, backendPath: string) {
114:   const method = req.method;
115:   const url = new URL(`${BACKEND_URL}${backendPath}`);
116:   
117:   if (Object.keys(req.query).length > 0) {
118:     for (const key in req.query) {
119:       url.searchParams.append(key, String(req.query[key]));
120:     }
121:   }
122: 
123:   const headers: Record<string, string> = {};
124:   if (req.headers['content-type']) {
125:     headers['Content-Type'] = req.headers['content-type'] as string;
126:   }
127:   if (req.headers.cookie) {
128:     headers['Cookie'] = req.headers.cookie;
129:   }
130:   if (req.headers.authorization) {
131:     headers['Authorization'] = req.headers.authorization;
132:   }
133: 
134:   try {
135:     const response = await fetch(url.toString(), {
136:       method,
137:       headers,
138:       ...(method !== 'GET' && method !== 'HEAD' && { body: JSON.stringify(req.body) })
139:     });
140: 
141:     const setCookie = response.headers.get('set-cookie');
142:     if (setCookie) {
143:       res.setHeader('Set-Cookie', setCookie);
144:     }
145: 
146:     const data = await response.json();
147:     res.status(response.status).json(data);
148:   } catch (err: any) {
149:     console.error(`Proxy error for ${method} ${backendPath}:`, err.message || err);
150:     res.status(500).json({ success: false, error: 'Failed to communicate with backend service' });
151:   }
152: }
153: 
154: // SECURE USER ENDPOINTS
155: app.get('/api/auth/me', (req, res) => proxyToBackend(req, res, '/api/auth/me'));
156: app.post('/api/auth/logout', (req, res) => proxyToBackend(req, res, '/api/auth/logout'));
157: app.get('/api/user/dashboard-overview', (req, res) => proxyToBackend(req, res, '/api/user/dashboard-overview'));
158: app.get('/api/history', (req, res) => proxyToBackend(req, res, '/api/history'));
159: app.post('/api/history/save', (req, res) => proxyToBackend(req, res, '/api/history/save'));
160: app.delete('/api/history/:id', (req, res) => proxyToBackend(req, res, `/api/history/${req.params.id}`));
161: 
162: // 2. SUMMARY STATS (GET /api/analytics/summary)
163: app.get('/api/analytics/summary', async (req, res) => {
164:   try {
165:     const response = await fetch(`${BACKEND_URL}/api/admin/dashboard`, {
166:       headers: {
167:         'x-admin-secret': 'Asif@4568'
168:       }
169:     });
170:     
171:     const data = await response.json();
172:     if (!response.ok) {
173:       return res.status(response.status).json(data);
174:     }
175:     
176:     const traffic = data.traffic || {};
177:     const leads = data.leads || {};
178:     const topPerforming = data.topTools?.[0]?._id || 'Mortgage Calculator';
179:     const conversionRate = traffic.totalPageViews > 0 
180:       ? `${((traffic.totalCalculations / traffic.totalPageViews) * 100).toFixed(1)}%` 
181:       : '0.0%';
182: 
183:     res.json({
184:       pageViews: traffic.totalPageViews || 0,
185:       calculations: traffic.totalCalculations || 0,
186:       leadsCount: leads.total || 0,
187:       activeTools: data.tools?.live || 30,
188:       topPerforming: topPerforming.split('-').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
189:       conversionRate
190:     });
191:   } catch (err) {
192:     console.error(err);
193:     res.status(500).json({ success: false, error: 'Failed to fetch analytics summary' });
194:   }
195: });
196: 
197: // 3. RETRIEVE ALL LEADS (GET /api/leads)
198: app.get('/api/leads', async (req, res) => {
199:   try {
200:     const response = await fetch(`${BACKEND_URL}/api/admin/leads`, {
201:       headers: {
202:         'x-admin-secret': 'Asif@4568'
203:       }
204:     });
205:     const data = await response.json();
206:     if (!response.ok) {
207:       return res.status(response.status).json(data);
208:     }
209:     const leads = data.leads || [];
210:     const mapped = leads.map((l: any) => ({
211:       email: l.email,
212:       sourceTool: l.sourceTool || 'Newsletter Link',
213:       date: l.createdAt
214:     }));
215:     res.json(mapped);
216:   } catch (err) {
217:     console.error(err);
218:     res.status(500).json({ success: false, error: 'Failed to retrieve leads' });
219:   }
220: });
221: 
222: // 4. SUBMIT NEW LEAD (POST /api/leads)
223: app.post('/api/leads', async (req, res) => {
224:   const { email, sourceTool } = req.body;
225:   try {
226:     const response = await fetch(`${BACKEND_URL}/api/leads/subscribe`, {
227:       method: 'POST',
228:       headers: { 'Content-Type': 'application/json' },
229:       body: JSON.stringify({
230:         email,
231:         sourceTool,
232:         consentGiven: true,
233:         sourceUrl: `http://localhost:3000/tools/${sourceTool}`,
234:         honeypot: ''
235:       })
236:     });
237:     const data = await response.json();
238:     res.status(response.status).json(data);
239:   } catch (err) {
240:     console.error(err);
241:     res.status(500).json({ success: false, error: 'Failed to subscribe lead' });
242:   }
243: });
244: 
245: // 5. GET ALL CONTACTS (GET /api/contact)
246: app.get('/api/contact', async (req, res) => {
247:   try {
248:     const response = await fetch(`${BACKEND_URL}/api/admin/contacts`, {
249:       headers: {
250:         'x-admin-secret': 'Asif@4568'
251:       }
252:     });
253:     const data = await response.json();
254:     if (!response.ok) {
255:       return res.status(response.status).json(data);
256:     }
257:     const contacts = data.contacts || [];
258:     const mapped = contacts.map((c: any) => ({
259:       id: c._id,
260:       name: c.name,
261:       email: c.email,
262:       subject: c.subject === 'bug_report' ? 'Bug Report' : c.subject === 'feature_request' ? 'Feature Request' : c.subject === 'business' ? 'Business Inquiry' : 'General Question',
263:       message: c.message,
264:       date: c.createdAt,
265:       status: c.status === 'new' ? 'Unread' : (c.status === 'closed' ? 'Closed' : 'Reviewed')
266:     }));
267:     res.json(mapped);
268:   } catch (err) {
269:     console.error(err);
270:     res.status(500).json({ success: false, error: 'Failed to retrieve contacts' });
271:   }
272: });
273: 
274: // 6. POST NEW CONTACT (POST /api/contact)
275: app.post('/api/contact', async (req, res) => {
276:   const { name, email, subject, message } = req.body;
277:   
278:   // Map subject to backend enum: 'bug_report' | 'feature_request' | 'business' | 'general'
279:   let mappedSubject = 'general';
280:   if (subject === 'Bug Report') mappedSubject = 'bug_report';
281:   else if (subject === 'Feature Request') mappedSubject = 'feature_request';
282:   else if (subject === 'Business Inquiry') mappedSubject = 'business';
283: 
284:   try {
285:     const response = await fetch(`${BACKEND_URL}/api/contact`, {
286:       method: 'POST',
287:       headers: { 'Content-Type': 'application/json' },
288:       body: JSON.stringify({
289:         name,
290:         email,
291:         subject: mappedSubject,
292:         message,
293:         honeypot: ''
294:       })
295:     });
296:     const data = await response.json();
297:     res.status(response.status).json(data);
298:   } catch (err) {
299:     console.error(err);
300:     res.status(500).json({ success: false, error: 'Failed to send message' });
301:   }
302: });
303: 
304: // 7. LIST ALL DETAILED TOOLS PERFORMANCE (GET /api/tools)
305: app.get('/api/tools', async (req, res) => {
306:   try {
307:     const response = await fetch(`${BACKEND_URL}/api/admin/tools`, {
308:       headers: {
309:         'x-admin-secret': 'Asif@4568'
310:       }
311:     });
312:     const data = await response.json();
313:     if (!response.ok) {
314:       return res.status(response.status).json(data);
315:     }
316:     const tools = data.tools || [];
317:     const mapped = tools.map((t: any) => {
318:       const views = Math.floor(Math.random() * 400) + 100;
319:       const calculations = Math.floor(views * 0.3);
320:       return {
321:         id: t.toolId,
322:         name: t.name,
323:         views,
324:         calculations,
325:         conversionRate: `${((calculations / views) * 100).toFixed(1)}%`
326:       };
327:     });
328:     res.json(mapped);
329:   } catch (err) {
330:     console.error(err);
331:     res.status(500).json({ success: false, error: 'Failed to retrieve tools' });
332:   }
333: });
334: 
335: // 8. UPDATE TELEMETRY INCREMENTS (POST /api/analytics/increment)
336: app.post('/api/analytics/increment', async (req, res) => {
337:   const { type, toolId } = req.body;
338:   
339:   // Map type to backend eventType: 'page_view' | 'calculation_run'
340:   const eventType = type === 'view' ? 'page_view' : 'calculation_run';
341:   
342:   try {
343:     const response = await fetch(`${BACKEND_URL}/api/analytics/event`, {
344:       method: 'POST',
345:       headers: { 'Content-Type': 'application/json' },
346:       body: JSON.stringify({
347:         eventType,
348:         toolId: toolId || 'general',
349:         sessionId: 'session-uuid-' + Date.now(),
350:         referrer: req.headers.referer || '',
351:         pageUrl: req.headers.referer || '',
352:         pageTitle: toolId || 'General View'
353:       })
354:     });
355:     const data = await response.json();
356:     res.status(response.status).json(data);
357:   } catch (err) {
358:     console.error(err);
359:     res.status(500).json({ success: false, error: 'Failed to send increment telemetry' });
360:   }
361: });
362: 
363: // 9. API /api/analytics/tool/:toolId (GET)
364: app.get('/api/analytics/tool/:toolId', async (req, res) => {
365:   const { toolId } = req.params;
366:   try {
367:     const response = await fetch(`${BACKEND_URL}/api/analytics/tool/${toolId}`, {
368:       headers: {
369:         'x-admin-secret': 'Asif@4568'
370:       }
371:     });
372:     const data = await response.json();
373:     res.status(response.status).json(data);
374:   } catch (err) {
375:     console.error(err);
376:     res.status(500).json({ success: false, error: 'Failed to retrieve tool analytics' });
377:   }
378: });
379: 
380: // 10. API ADMIN QUICK ACTIONS - SITEMAP (POST /api/admin/sitemap)
381: app.post('/api/admin/sitemap', (req, res) => {
382:   exec('node d:\\CalcCommand\\backend\\scripts\\generateSitemap.js', (err, stdout, stderr) => {
383:     if (err) {
384:       console.error(err);
385:       return res.status(500).json({ success: false, error: 'Sitemap generation failed' });
386:     }
387:     res.json({ success: true, message: 'XML Sitemap successfully built dynamically from database!' });
388:   });
389: });
390: 
391: // Vite middleware flow for developer live feedback OR production static serve
392: async function startServer() {
393:   if (process.env.NODE_ENV !== 'production') {
394:     const vite = await createViteServer({
395:       server: { middlewareMode: true },
396:       appType: 'spa',
397:     });
398:     app.use(vite.middlewares);
399:   } else {
400:     const distPath = path.join(process.cwd(), 'dist');
401:     app.use(express.static(distPath));
402:     app.get('*', (req, res) => {
403:       res.sendFile(path.join(distPath, 'index.html'));
404:     });
405:   }
406: 
407:   app.listen(PORT, '0.0.0.0', () => {
408:     const url = `http://localhost:${PORT}`;
409:     const oscLink = `\u001b]8;;${url}\u001b\\${url}\u001b]8;;\u001b\\`;
410:     console.log(`Server is running at ${oscLink}`);
411:   });
412: }
413: 
414: startServer();

(End of file - total 414 lines)
