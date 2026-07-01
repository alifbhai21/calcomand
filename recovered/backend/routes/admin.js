
1: 'use strict';
2: 
3: const express  = require('express');
4: const router   = express.Router();
5: const mongoose = require('mongoose');
6: 
7: const Tool      = require('../models/Tool');
8: const Analytics = require('../models/Analytics');
9: const ToolStats = require('../models/ToolStats');
10: const Lead      = require('../models/Lead');
11: const Contact   = require('../models/Contact');
12: 
13: const { requireAdmin }        = require('../middleware/auth');
14: const { parseIntParam } = require('../middleware/validate');
15: const { buildErrorResponse }  = require('../utils/helpers');
16: 
17: // All admin routes require authentication
18: router.use(requireAdmin);
19: 
20: // ─────────────────────────────────────────────────────────────────────────────
21: // GET /api/admin/dashboard
22: // High-level dashboard stats — counts, recent activity, DB health.
23: // ─────────────────────────────────────────────────────────────────────────────
24: router.get('/dashboard', async (req, res) => {
25:   try {
26:     const days = parseIntParam(req.query.days, 30, 1, 365);
27:     const startDate = new Date();
28:     startDate.setDate(startDate.getDate() - days);
29:     const startDateStr = startDate.toISOString().slice(0, 10);
30: 
31:     // Run all queries in parallel for speed
32:     const [
33:       totalTools,
34:       liveTools,
35:       totalLeads,
36:       newLeads,
37:       totalContacts,
38:       openContacts,
39:       [siteSummary],
40:       recentContacts,
41:       topTools,
42:     ] = await Promise.all([
43:       Tool.countDocuments(),
44:       Tool.countDocuments({ isLive: true }),
45:       Lead.countDocuments(),
46:       Lead.countDocuments({ createdAt: { $gte: startDate } }),
47:       Contact.countDocuments(),
48:       Contact.countDocuments({ status: 'new' }),
49:       ToolStats.aggregate([
50:         { $match: { date: { $gte: startDateStr } } },
51:         {
52:           $group: {
53:             _id:               null,
54:             totalPageViews:    { $sum: '$pageViews' },
55:             totalCalculations: { $sum: '$calculations' },
56:             totalShares:       { $sum: '$shares' },
57:           },
58:         },
59:       ]),
60:       Contact.find({ status: 'new' }, { name: 1, email: 1, subject: 1, createdAt: 1, _id: 1 })
61:         .sort({ createdAt: -1 })
62:         .limit(5)
63:         .lean(),
64:       ToolStats.aggregate([
65:         { $match: { date: { $gte: startDateStr } } },
66:         {
67:           $group: {
68:             _id:        '$toolId',
69:             totalViews: { $sum: '$pageViews' },
70:             totalCalcs: { $sum: '$calculations' },
71:           },
72:         },
73:         { $sort: { totalViews: -1 } },
74:         { $limit: 5 },
75:       ]),
76:     ]);
77: 
78:     // MongoDB connection info
79:     const dbState = ['disconnected', 'connected', 'connecting', 'disconnecting'];
80: 
81:     return res.status(200).json({
82:       success: true,
83:       period:  `Last ${days} days`,
84:       tools: {
85:         total: totalTools,
86:         live:  liveTools,
87:         draft: totalTools - liveTools,
88:       },
89:       leads: {
90:         total: totalLeads,
91:         newInPeriod: newLeads,
92:       },
93:       contacts: {
94:         total: totalContacts,
95:         open:  openContacts,
96:         recent: recentContacts,
97:       },
98:       traffic: {
99:         totalPageViews:    siteSummary?.totalPageViews    || 0,
100:         totalCalculations: siteSummary?.totalCalculations || 0,
101:         totalShares:       siteSummary?.totalShares       || 0,
102:       },
103:       topTools,
104:       db: {
105:         status: dbState[mongoose.connection.readyState] || 'unknown',
106:         host:   mongoose.connection.host   || 'unknown',
107:         name:   mongoose.connection.name   || 'unknown',
108:       },
109:     });
110:   } catch (err) {
111:     console.error('GET /api/admin/dashboard error:', err);
112:     return res.status(500).json(
113:       buildErrorResponse('INTERNAL_ERROR', 'Failed to fetch dashboard data')
114:     );
115:   }
116: });
117: 
118: // ─────────────────────────────────────────────────────────────────────────────
119: // GET /api/admin/tools
120: // All tools (including draft/unlive) for admin management.
121: // ─────────────────────────────────────────────────────────────────────────────
122: router.get('/tools', async (req, res) => {
123:   try {
124:     const tools = await Tool.find({}, { __v: 0 })
125:       .sort({ order: 1 })
126:       .lean();
127: 
128:     return res.status(200).json({
129:       success: true,
130:       count:   tools.length,
131:       tools,
132:     });
133:   } catch (err) {
134:     console.error('GET /api/admin/tools error:', err);
135:     return res.status(500).json(
136:       buildErrorResponse('INTERNAL_ERROR', 'Failed to fetch tools')
137:     );
138:   }
139: });
140: 
141: // ─────────────────────────────────────────────────────────────────────────────
142: // PATCH /api/admin/tools/:toolId/toggle
143: // Toggle isLive status for a tool.
144: // ─────────────────────────────────────────────────────────────────────────────
145: router.patch('/tools/:toolId/toggle', async (req, res) => {
146:   try {
147:     const toolId = req.params.toolId.toLowerCase().trim();
148: 
149:     const tool = await Tool.findOne({ toolId });
150:     if (!tool) {
151:       return res.status(404).json(
152:         buildErrorResponse('NOT_FOUND', `Tool '${toolId}' not found`)
153:       );
154:     }
155: 
156:     tool.isLive = !tool.isLive;
157:     await tool.save();
158: 
159:     return res.status(200).json({
160:       success: true,
161:       message: `Tool '${toolId}' is now ${tool.isLive ? 'live' : 'draft'}`,
162:       tool: { toolId: tool.toolId, name: tool.name, isLive: tool.isLive },
163:     });
164:   } catch (err) {
165:     console.error('PATCH /api/admin/tools/:toolId/toggle error:', err);
166:     return res.status(500).json(
167:       buildErrorResponse('INTERNAL_ERROR', 'Failed to toggle tool status')
168:     );
169:   }
170: });
171: 
172: // ─────────────────────────────────────────────────────────────────────────────
173: // GET /api/admin/leads?page=1&limit=50
174: // Paginated list of email leads.
175: // ─────────────────────────────────────────────────────────────────────────────
176: router.get('/leads', async (req, res) => {
177:   try {
178:     const page  = parseIntParam(req.query.page, 1, 1, 10000);
179:     const limit = parseIntParam(req.query.limit, 50, 1, 200);
180:     const skip  = (page - 1) * limit;
181: 
182:     const [leads, total] = await Promise.all([
183:       Lead.find({}, { ipHash: 0, __v: 0 })
184:         .sort({ createdAt: -1 })
185:         .skip(skip)
186:         .limit(limit)
187:         .lean(),
188:       Lead.countDocuments(),
189:     ]);
190: 
191:     return res.status(200).json({
192:       success: true,
193:       total,
194:       page,
195:       limit,
196:       pages:  Math.ceil(total / limit),
197:       leads,
198:     });
199:   } catch (err) {
200:     console.error('GET /api/admin/leads error:', err);
201:     return res.status(500).json(
202:       buildErrorResponse('INTERNAL_ERROR', 'Failed to fetch leads')
203:     );
204:   }
205: });
206: 
207: // ─────────────────────────────────────────────────────────────────────────────
208: // GET /api/admin/contacts?status=new&page=1&limit=20
209: // Paginated list of contact form submissions.
210: // ─────────────────────────────────────────────────────────────────────────────
211: router.get('/contacts', async (req, res) => {
212:   try {
213:     const page  = parseIntParam(req.query.page, 1, 1, 10000);
214:     const limit = parseIntParam(req.query.limit, 20, 1, 100);
215:     const skip  = (page - 1) * limit;
216: 
217:     const filter = {};
218:     if (req.query.status) {
219:       const validStatuses = ['new', 'read', 'replied', 'closed'];
220:       if (validStatuses.includes(req.query.status)) {
221:         filter.status = req.query.status;
222:       }
223:     }
224: 
225:     const [contacts, total] = await Promise.all([
226:       Contact.find(filter, { ipHash: 0, honeypot: 0, __v: 0 })
227:         .sort({ createdAt: -1 })
228:         .skip(skip)
229:         .limit(limit)
230:         .lean(),
231:       Contact.countDocuments(filter),
232:     ]);
233: 
234:     return res.status(200).json({
235:       success: true,
236:       total,
237:       page,
238:       limit,
239:       pages:    Math.ceil(total / limit),
240:       contacts,
241:     });
242:   } catch (err) {
243:     console.error('GET /api/admin/contacts error:', err);
244:     return res.status(500).json(
245:       buildErrorResponse('INTERNAL_ERROR', 'Failed to fetch contacts')
246:     );
247:   }
248: });
249: 
250: // ─────────────────────────────────────────────────────────────────────────────
251: // PATCH /api/admin/contacts/:id/status
252: // Update contact status (new → read → replied → closed)
253: // Body: { "status": "read" }
254: // ─────────────────────────────────────────────────────────────────────────────
255: router.patch('/contacts/:id/status', async (req, res) => {
256:   try {
257:     const { id } = req.params;
258:     const newStatus = req.body.status;
259:     const validStatuses = ['new', 'read', 'replied', 'closed'];
260: 
261:     if (!validStatuses.includes(newStatus)) {
262:       return res.status(400).json(
263:         buildErrorResponse('VALIDATION_ERROR', `status must be one of: ${validStatuses.join(', ')}`)
264:       );
265:     }
266: 
267:     const contact = await Contact.findByIdAndUpdate(
268:       id,
269:       { $set: { status: newStatus } },
270:       { new: true, select: '-ipHash -honeypot -__v' }
271:     ).lean();
272: 
273:     if (!contact) {
274:       return res.status(404).json(
275:         buildErrorResponse('NOT_FOUND', 'Contact not found')
276:       );
277:     }
278: 
279:     return res.status(200).json({ success: true, contact });
280:   } catch (err) {
281:     if (err.name === 'CastError') {
282:       return res.status(400).json(
283:         buildErrorResponse('VALIDATION_ERROR', 'Invalid contact ID format')
284:       );
285:     }
286:     console.error('PATCH /api/admin/contacts/:id/status error:', err);
287:     return res.status(500).json(
288:       buildErrorResponse('INTERNAL_ERROR', 'Failed to update contact status')
289:     );
290:   }
291: });
292: 
293: // ─────────────────────────────────────────────────────────────────────────────
294: // GET /api/admin/raw-events?toolId=loan-emi-calculator&limit=50
295: // View recent raw analytics events (for debugging).
296: // ─────────────────────────────────────────────────────────────────────────────
297: router.get('/raw-events', async (req, res) => {
298:   try {
299:     const limit  = parseIntParam(req.query.limit, 50, 1, 200);
300:     const filter = {};
301: 
302:     if (req.query.toolId) {
303:       filter.toolId = req.query.toolId.toLowerCase().trim();
304:     }
305:     if (req.query.eventType) {
306:       filter.eventType = req.query.eventType;
307:     }
308: 
309:     const events = await Analytics.find(filter, { ipHash: 0, userAgent: 0, __v: 0 })
310:       .sort({ timestamp: -1 })
311:       .limit(limit)
312:       .lean();
313: 
314:     return res.status(200).json({
315:       success: true,
316:       count:   events.length,
317:       events,
318:     });
319:   } catch (err) {
320:     console.error('GET /api/admin/raw-events error:', err);
321:     return res.status(500).json(
322:       buildErrorResponse('INTERNAL_ERROR', 'Failed to fetch raw events')
323:     );
324:   }
325: });
326: 
327: module.exports = router;

(End of file - total 327 lines)
