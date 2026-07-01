
1: 'use strict';
2: 
3: /**
4:  * FinCalc Pro — Backend API Server
5:  *
6:  * Entry point:
7:  *   1. Loads .env
8:  *   2. Validates required environment variables
9:  *   3. Connects to MongoDB Atlas
10:  *   4. Applies all middleware (security, CORS, rate limiting, logging)
11:  *   5. Mounts all routes
12:  *   6. Starts HTTP server
13:  *   7. Handles graceful shutdown on SIGINT / SIGTERM
14:  */
15: 
16: require('dotenv').config();
17: 
18: const dns = require('dns');
19: if (typeof dns.setDefaultResultOrder === 'function') {
20:   dns.setDefaultResultOrder('ipv4first');
21: }
22: 
23: const express  = require('express');
24: const mongoose = require('mongoose');
25: const cors     = require('cors');
26: const helmet   = require('helmet');
27: const morgan   = require('morgan');
28: const cookieParser = require('cookie-parser');
29: const xss      = require('xss-clean');
30: 
31: const { connectDB, disconnectDB } = require('./config/db');
32: const { initRedis }               = require('./config/redis');
33: const corsOptions                 = require('./config/cors');
34: const { globalLimiter }           = require('./middleware/rateLimit');
35: const { initScheduler }           = require('./cron/scheduler');
36: 
37: const app = express();
38: 
39: // ─────────────────────────────────────────────────────────────────────────────
40: // 0. Validate required environment variables on startup
41: // ─────────────────────────────────────────────────────────────────────────────
42: const REQUIRED_ENV = ['MONGODB_URI', 'ADMIN_SECRET'];
43: const missingVars  = REQUIRED_ENV.filter((key) => !process.env[key]);
44: 
45: if (missingVars.length > 0) {
46:   console.error('❌ Missing required environment variables:');
47:   missingVars.forEach((v) => console.error(`   - ${v}`));
48:   console.error('\n👉 Copy .env.example to .env and fill in all values.\n');
49:   process.exit(1);
50: }
51: 
52: // ─────────────────────────────────────────────────────────────────────────────
53: // 1. Security headers (helmet)
54: //    Applies a comprehensive set of HTTP security headers.
55: //    CSP is configured to allow AdSense and Chart.js from CDN.
56: // ─────────────────────────────────────────────────────────────────────────────
57: app.use(
58:   helmet({
59:     contentSecurityPolicy: {
60:       directives: {
61:         defaultSrc: ["'self'"],
62:         scriptSrc:  ["'self'", 'https://cdn.jsdelivr.net', 'https://pagead2.googlesyndication.com'],
63:         styleSrc:   ["'self'", "'unsafe-inline'"],
64:         imgSrc:     ["'self'", 'data:', 'https:'],
65:         connectSrc: ["'self'"],
66:         fontSrc:    ["'self'"],
67:         objectSrc:  ["'none'"],
68:         upgradeInsecureRequests: [],
69:       },
70:     },
71:     crossOriginEmbedderPolicy: false, // Required for AdSense iframes
72:   })
73: );
74: 
75: // ─────────────────────────────────────────────────────────────────────────────
76: // 2. CORS — explicit origin allowlist
77: // ─────────────────────────────────────────────────────────────────────────────
78: app.use(cors(corsOptions));
79: 
80: // Handle preflight OPTIONS requests for all routes
81: app.options('*', cors(corsOptions));
82: 
83: // cookie-parser and xss sanitization
84: app.use(cookieParser());
85: app.use(xss());
86: 
87: // ─────────────────────────────────────────────────────────────────────────────
88: // 3. HTTP request logging (development only)
89: // ─────────────────────────────────────────────────────────────────────────────
90: if (process.env.NODE_ENV !== 'production') {
91:   app.use(morgan('dev'));
92: } else {
93:   // In production, log only errors (status >= 400) in a minimal format
94:   app.use(
95:     morgan('combined', {
96:       skip: (req, res) => res.statusCode < 400,
97:     })
98:   );
99: }
100: 
101: // ─────────────────────────────────────────────────────────────────────────────
102: // 4. Body parsing — limit to 10kb to prevent large payload DoS
103: // ─────────────────────────────────────────────────────────────────────────────
104: app.use(express.json({ limit: '5mb' }));
105: app.use(express.urlencoded({ extended: false, limit: '10kb' }));
106: 
107: // ─────────────────────────────────────────────────────────────────────────────
108: // 5. Trust proxy — required for Railway, Render, Vercel to get real client IP
109: //    Sets trust to 1 hop (the load balancer/proxy in front of the app)
110: // ─────────────────────────────────────────────────────────────────────────────
111: app.set('trust proxy', 1);
112: 
113: // ─────────────────────────────────────────────────────────────────────────────
114: // 6. Global rate limiting — 100 req / 15 min per IP across all /api/ routes
115: // ─────────────────────────────────────────────────────────────────────────────
116: app.use('/api/', globalLimiter);
117: 
118: // ─────────────────────────────────────────────────────────────────────────────
119: // 7. API Routes
120: // ─────────────────────────────────────────────────────────────────────────────
121: // sitemap.xml redirect
122: app.get('/sitemap.xml', (req, res) => res.redirect('/api/sitemap/generate'));
123: 
124: app.use('/api/auth',         require('./routes/auth'));
125: app.use('/api/user',         require('./routes/user'));
126: app.use('/api/history',      require('./routes/history'));
127: app.use('/api/calculations', require('./routes/calculations'));
128: app.use('/api/favorites',    require('./routes/favorites'));
129: app.use('/api/payment',      require('./routes/payment'));
130: app.use('/api/subscription', require('./routes/subscription'));
131: app.use('/api/email',        require('./routes/email'));
132: app.use('/api/export',       require('./routes/export'));
133: app.use('/api/search',       require('./routes/search'));
134: app.use('/api',              require('./routes/proxy')); // maps /api/currency & /api/inflation
135: 
136: app.use('/api/analytics', require('./routes/analytics'));
137: app.use('/api/tools',     require('./routes/tools'));
138: app.use('/api/leads',     require('./routes/leads'));
139: app.use('/api/contact',   require('./routes/contact'));
140: app.use('/api/sitemap',   require('./routes/sitemap'));
141: app.use('/api/admin',     require('./routes/admin'));
app.use('/api/admin',     require('./routes/admin-api'));
142: 
143: // ─────────────────────────────────────────────────────────────────────────────
144: // 8. Health Check endpoints — NO auth, NO rate limiting
145: //    Used by Railway/Render for container health monitoring.
146: // ─────────────────────────────────────────────────────────────────────────────
147: app.get('/health', (req, res) => {
148:   res.status(200).json({
149:     status:    'ok',
150:     timestamp: new Date().toISOString(),
151:     uptime:    Math.floor(process.uptime()),
152:     env:       process.env.NODE_ENV || 'development',
153:   });
154: });
155: 
156: app.get('/ready', (req, res) => {
157:   const dbReady = mongoose.connection.readyState === 1;
158:   const status  = dbReady ? 200 : 503;
159:   res.status(status).json({
160:     status:  dbReady ? 'ready' : 'not ready',
161:     db:      dbReady ? 'connected' : 'disconnected',
162:     dbState: mongoose.connection.readyState,
163:   });
164: });
165: 
166: // ─────────────────────────────────────────────────────────────────────────────
167: // 9. Root route — API documentation hint
168: // ─────────────────────────────────────────────────────────────────────────────
169: app.get('/', (req, res) => {
170:   res.status(200).json({
171:     name:    'FinCalc Pro API',
172:     version: '1.0.0',
173:     status:  'running',
174:     docs:    'See README.md for full API documentation',
175:     endpoints: {
176:       health:    'GET /health',
177:       ready:     'GET /ready',
178:       analytics: 'POST /api/analytics/event',
179:       tools:     'GET /api/tools',
180:       leads:     'POST /api/leads/subscribe',
181:       contact:   'POST /api/contact',
182:       sitemap:   'GET /api/sitemap/generate',
183:     },
184:   });
185: });
186: 
187: // ─────────────────────────────────────────────────────────────────────────────
188: // 10. 404 Handler — catch all unmatched routes
189: // ─────────────────────────────────────────────────────────────────────────────
190: app.use((req, res) => {
191:   res.status(404).json({
192:     success: false,
193:     error: {
194:       code:    'NOT_FOUND',
195:       message: `Route '${req.method} ${req.path}' does not exist`,
196:     },
197:   });
198: });
199: 
200: // ─────────────────────────────────────────────────────────────────────────────
201: // 11. Global error handler — catches any unhandled errors from route handlers
202: // ─────────────────────────────────────────────────────────────────────────────
203: // eslint-disable-next-line no-unused-vars
204: app.use((err, req, res, _next) => {
205:   // CORS error from our config
206:   if (err.message && err.message.startsWith('CORS:')) {
207:     return res.status(403).json({
208:       success: false,
209:       error: {
210:         code:    'CORS_ERROR',
211:         message: err.message,
212:       },
213:     });
214:   }
215: 
216:   // JSON parse error (malformed request body)
217:   if (err.type === 'entity.parse.failed') {
218:     return res.status(400).json({
219:       success: false,
220:       error: {
221:         code:    'INVALID_REQUEST',
222:         message: 'Invalid JSON in request body',
223:       },
224:     });
225:   }
226: 
227:   // Payload too large
228:   if (err.type === 'entity.too.large') {
229:     return res.status(413).json({
230:       success: false,
231:       error: {
232:         code:    'INVALID_REQUEST',
233:         message: 'Request body too large. Maximum size is 10KB.',
234:       },
235:     });
236:   }
237: 
238:   // Default internal error — don't leak stack traces in production
239:   const isDev = process.env.NODE_ENV !== 'production';
240:   console.error('Unhandled error:', err);
241: 
242:   res.status(err.status || 500).json({
243:     success: false,
244:     error: {
245:       code:    'INTERNAL_ERROR',
246:       message: isDev ? err.message : 'An internal server error occurred',
247:       ...(isDev && { stack: err.stack }),
248:     },
249:   });
250: });
251: 
252: // ─────────────────────────────────────────────────────────────────────────────
253: // 12. Start server
254: // ─────────────────────────────────────────────────────────────────────────────
255: const PORT = parseInt(process.env.PORT || '5000', 10);
256: 
257: let server;
258: 
259: async function startServer() {
260:   let dbConnected = false;
261: 
262:   try {
263:     // Phase 1 — Database
264:     console.log('');
265:     console.log('╔══════════════════════════════════════════════╗');
266:     console.log('║      FinCalc Pro — API Server Starting...    ║');
267:     console.log('╠══════════════════════════════════════════════╣');
268:     await connectDB();
269:     dbConnected = true;
270:   } catch (dbErr) {
271:     const isDev = process.env.NODE_ENV !== 'production';
272:     if (isDev) {
273:       console.error(`  ║  ❌ DB:       MongoDB failed — ${dbErr.message}`);
274:       console.log('  ║     ⚠️  Continuing in DEV mode (database features unavailable)');
275:     } else {
276:       console.error('  ║  ❌ DB:       MongoDB connection failed');
277:       console.error('  ║     ', dbErr.message);
278:       console.error('  ║     Stopping server — database is required in production.');
279:       process.exit(1);
280:     }
281:   }
282: 
283:   // Phase 2 — Redis (optional, never blocks startup)
284:   await initRedis();
285: 
286:   // Phase 3 — Background scheduler (wrapped so failures don't block)
287:   try {
288:     initScheduler();
289:     console.log('  ║  ⏰ Scheduler: initialized');
290:   } catch (schedErr) {
291:     console.error('  ║  ⚠️  Scheduler init failed:', schedErr.message);
292:   }
293: 
294:   // Phase 4 — HTTP server
295:   server = app.listen(PORT, () => {
296:     console.log('╠══════════════════════════════════════════════╣');
297:     console.log(`║  🚀 Server:   http://localhost:${PORT}           ║`);
298:     console.log(`║  🌍 Env:      ${(process.env.NODE_ENV || 'development').padEnd(30)}║`);
299:     console.log(`║  📦 DB:       ${dbConnected ? 'MongoDB connected'.padEnd(35) : 'NOT connected (dev mode)'.padEnd(35)}║`);
300:     console.log('╠══════════════════════════════════════════════╣');
301:     console.log('║  Endpoints:                                  ║');
302:     console.log(`║   GET  /health                               ║`);
303:     console.log(`║   GET  /ready                                ║`);
304:     console.log(`║   POST /api/analytics/event                  ║`);
305:     console.log(`║   GET  /api/tools                            ║`);
306:     console.log(`║   POST /api/leads/subscribe                  ║`);
307:     console.log(`║   POST /api/contact                          ║`);
308:     console.log(`║   GET  /api/sitemap/generate                 ║`);
309:     console.log(`║   GET  /api/admin/dashboard  (admin)         ║`);
310:     console.log('╚══════════════════════════════════════════════╝');
311:     console.log('  ✅ API ready — FinCalc Pro is fully operational');
312:     console.log('');
313:   });
314: 
315:   server.on('error', (err) => {
316:     if (err.code === 'EADDRINUSE') {
317:       console.error(`❌ Port ${PORT} is already in use. Try a different PORT in .env`);
318:     } else {
319:       console.error('❌ Server error:', err);
320:     }
321:     process.exit(1);
322:   });
323: }
324: 
325: // ─────────────────────────────────────────────────────────────────────────────
326: // 13. Graceful Shutdown
327: //     Closes the HTTP server and MongoDB connection cleanly on SIGINT/SIGTERM.
328: //     This ensures in-flight requests complete and DB writes are not truncated.
329: // ─────────────────────────────────────────────────────────────────────────────
330: async function shutdown(signal) {
331:   console.log(`\n⚡ Received ${signal}. Shutting down gracefully...`);
332: 
333:   if (server) {
334:     server.close(async () => {
335:       console.log('✅ HTTP server closed');
336:       try {
337:         await disconnectDB();
338:         console.log('✅ MongoDB disconnected');
339:         console.log('👋 Goodbye!\n');
340:         process.exit(0);
341:       } catch (err) {
342:         console.error('❌ Error during DB disconnect:', err.message);
343:         process.exit(1);
344:       }
345:     });
346: 
347:     // Force shutdown after 10 seconds if server hasn't closed
348:     setTimeout(() => {
349:       console.error('⚠️  Forced shutdown after timeout');
350:       process.exit(1);
351:     }, 10000);
352:   } else {
353:     process.exit(0);
354:   }
355: }
356: 
357: process.on('SIGINT',  () => shutdown('SIGINT'));
358: process.on('SIGTERM', () => shutdown('SIGTERM'));
359: 
360: // Handle unhandled promise rejections — log and exit
361: process.on('unhandledRejection', (reason, promise) => {
362:   console.error('❌ Unhandled Promise Rejection:', reason);
363:   console.error('   Promise:', promise);
364:   shutdown('unhandledRejection');
365: });
366: 
367: // Handle uncaught exceptions — log and exit
368: process.on('uncaughtException', (err) => {
369:   console.error('❌ Uncaught Exception:', err.message);
370:   console.error(err.stack);
371:   shutdown('uncaughtException');
372: });
373: 
374: // Start
375: startServer();

(End of file - total 375 lines)
