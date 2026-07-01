
1: 'use strict';
2: 
3: const express = require('express');
4: const router = express.Router();
5: const crypto = require('crypto');
6: const bcrypt = require('bcryptjs');
7: const User = require('../models/User');
8: const UserSettings = require('../models/UserSettings');
9: const CalculationHistory = require('../models/CalculationHistory');
10: const Favorite = require('../models/Favorite');
11: const Subscription = require('../models/Subscription');
12: const { requireUser } = require('../middleware/auth');
13: 
14: // GET /api/settings — fetch all settings (auto-create defaults)
15: router.get('/', requireUser, async (req, res) => {
16:   try {
17:     let settings = await UserSettings.findOne({ userId: req.user._id });
18:     if (!settings) {
19:       settings = await UserSettings.create({ userId: req.user._id });
20:     }
21:     return res.status(200).json({ success: true, settings });
22:   } catch (err) {
23:     console.error('Fetch settings error:', err);
24:     return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch settings.' } });
25:   }
26: });
27: 
28: // PUT /api/settings — update settings (partial merge)
29: router.put('/', requireUser, async (req, res) => {
30:   try {
31:     const updates = req.body;
32:     const allowedTop = ['account', 'security', 'appearance', 'calculatorPrefs', 'notifications', 'privacy', 'api', 'backup'];
33:     const filtered = {};
34:     for (const key of allowedTop) {
35:       if (updates[key] && typeof updates[key] === 'object') {
36:         filtered[key] = updates[key];
37:       }
38:     }
39:     const settings = await UserSettings.findOneAndUpdate(
40:       { userId: req.user._id },
41:       { $set: filtered },
42:       { new: true, upsert: true }
43:     );
44:     return res.status(200).json({ success: true, message: 'Settings updated.', settings });
45:   } catch (err) {
46:     console.error('Update settings error:', err);
47:     return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update settings.' } });
48:   }
49: });
50: 
51: // PUT /api/settings/account — update account section
52: router.put('/account', requireUser, async (req, res) => {
53:   try {
54:     const { fullName, username, phone, country, timezone, language, profilePhoto, email } = req.body;
55:     let settings = await UserSettings.findOne({ userId: req.user._id });
56:     if (!settings) settings = await UserSettings.create({ userId: req.user._id });
57: 
58:     if (fullName !== undefined) settings.account.fullName = fullName;
59:     if (username !== undefined) settings.account.username = username;
60:     if (phone !== undefined) settings.account.phone = phone;
61:     if (country !== undefined) settings.account.country = country;
62:     if (timezone !== undefined) settings.account.timezone = timezone;
63:     if (language !== undefined) settings.account.language = language;
64:     if (profilePhoto !== undefined) settings.account.profilePhoto = profilePhoto;
65:     await settings.save();
66: 
67:     if (email !== undefined && email !== req.user.email) {
68:       const taken = await User.findOne({ email: email.toLowerCase() });
69:       if (taken && taken._id.toString() !== req.user._id.toString()) {
70:         return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Email is already in use.' } });
71:       }
72:       await User.findByIdAndUpdate(req.user._id, { email: email.toLowerCase() });
73:     }
74: 
75:     if (fullName !== undefined) {
76:       const parts = fullName.trim().split(/\s+/);
77:       await User.findByIdAndUpdate(req.user._id, {
78:         firstName: parts[0] || '',
79:         lastName: parts.slice(1).join(' ') || ''
80:       });
81:     }
82: 
83:     return res.status(200).json({ success: true, message: 'Account updated.', settings });
84:   } catch (err) {
85:     console.error('Update account error:', err);
86:     return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update account.' } });
87:   }
88: });
89: 
90: // PUT /api/settings/security/password — change password
91: router.put('/security/password', requireUser, async (req, res) => {
92:   try {
93:     const { currentPassword, newPassword } = req.body;
94:     if (!currentPassword || !newPassword) {
95:       return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Current and new passwords are required.' } });
96:     }
97:     if (newPassword.length < 8) {
98:       return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'New password must be at least 8 characters.' } });
99:     }
100:     const user = await User.findById(req.user._id);
101:     const isMatch = await bcrypt.compare(currentPassword, user.password);
102:     if (!isMatch) {
103:       return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Current password is incorrect.' } });
104:     }
105:     user.password = await bcrypt.hash(newPassword, 10);
106:     await user.save();
107: 
108:     let settings = await UserSettings.findOne({ userId: req.user._id });
109:     if (!settings) settings = await UserSettings.create({ userId: req.user._id });
110:     settings.security.lastPasswordChange = new Date();
111:     await settings.save();
112: 
113:     return res.status(200).json({ success: true, message: 'Password changed successfully.' });
114:   } catch (err) {
115:     console.error('Change password error:', err);
116:     return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to change password.' } });
117:   }
118: });
119: 
120: // PUT /api/settings/security/2fa — toggle 2FA
121: router.put('/security/2fa', requireUser, async (req, res) => {
122:   try {
123:     const { enabled } = req.body;
124:     let settings = await UserSettings.findOne({ userId: req.user._id });
125:     if (!settings) settings = await UserSettings.create({ userId: req.user._id });
126:     settings.security.twoFactorEnabled = !!enabled;
127:     await settings.save();
128:     return res.status(200).json({ success: true, message: `Two-factor authentication ${enabled ? 'enabled' : 'disabled'}.`, twoFactorEnabled: settings.security.twoFactorEnabled });
129:   } catch (err) {
130:     console.error('Toggle 2FA error:', err);
131:     return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update 2FA setting.' } });
132:   }
133: });
134: 
135: // GET /api/settings/security/sessions — login history
136: router.get('/security/sessions', requireUser, async (req, res) => {
137:   try {
138:     const user = await User.findById(req.user._id).select('lastLogin createdAt refreshToken');
139:     const sessions = [];
140:     if (user.lastLogin) {
141:       sessions.push({ loginAt: user.lastLogin, label: 'Last login', current: true });
142:     }
143:     if (user.createdAt) {
144:       sessions.push({ loginAt: user.createdAt, label: 'Account created', current: false });
145:     }
146:     return res.status(200).json({ success: true, sessions });
147:   } catch (err) {
148:     console.error('Fetch sessions error:', err);
149:     return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch sessions.' } });
150:   }
151: });
152: 
153: // POST /api/settings/security/logout-all — clear refresh token
154: router.post('/security/logout-all', requireUser, async (req, res) => {
155:   try {
156:     await User.findByIdAndUpdate(req.user._id, { refreshToken: null });
157:     return res.status(200).json({ success: true, message: 'All other sessions have been logged out.' });
158:   } catch (err) {
159:     console.error('Logout all error:', err);
160:     return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to logout all sessions.' } });
161:   }
162: });
163: 
164: // PUT /api/settings/appearance
165: router.put('/appearance', requireUser, async (req, res) => {
166:   try {
167:     const { theme, accentColor, fontSize, compactMode, sidebarPosition } = req.body;
168:     let settings = await UserSettings.findOne({ userId: req.user._id });
169:     if (!settings) settings = await UserSettings.create({ userId: req.user._id });
170:     if (theme !== undefined) settings.appearance.theme = theme;
171:     if (accentColor !== undefined) settings.appearance.accentColor = accentColor;
172:     if (fontSize !== undefined) settings.appearance.fontSize = fontSize;
173:     if (compactMode !== undefined) settings.appearance.compactMode = compactMode;
174:     if (sidebarPosition !== undefined) settings.appearance.sidebarPosition = sidebarPosition;
175:     await settings.save();
176:     return res.status(200).json({ success: true, message: 'Appearance updated.', settings });
177:   } catch (err) {
178:     console.error('Update appearance error:', err);
179:     return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update appearance.' } });
180:   }
181: });
182: 
183: // PUT /api/settings/calculator-prefs
184: router.put('/calculator-prefs', requireUser, async (req, res) => {
185:   try {
186:     const { defaultCurrency, numberFormat, decimalPlaces, interestType, autoSave, restoreSession } = req.body;
187:     let settings = await UserSettings.findOne({ userId: req.user._id });
188:     if (!settings) settings = await UserSettings.create({ userId: req.user._id });
189:     if (defaultCurrency !== undefined) settings.calculatorPrefs.defaultCurrency = defaultCurrency;
190:     if (numberFormat !== undefined) settings.calculatorPrefs.numberFormat = numberFormat;
191:     if (decimalPlaces !== undefined) settings.calculatorPrefs.decimalPlaces = decimalPlaces;
192:     if (interestType !== undefined) settings.calculatorPrefs.interestType = interestType;
193:     if (autoSave !== undefined) settings.calculatorPrefs.autoSave = autoSave;
194:     if (restoreSession !== undefined) settings.calculatorPrefs.restoreSession = restoreSession;
195:     await settings.save();
196:     return res.status(200).json({ success: true, message: 'Calculator preferences updated.', settings });
197:   } catch (err) {
198:     console.error('Update calculator prefs error:', err);
199:     return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update calculator preferences.' } });
200:   }
201: });
202: 
203: // PUT /api/settings/notifications
204: router.put('/notifications', requireUser, async (req, res) => {
205:   try {
206:     const { emailNotifs, pushNotifs, weeklySummary, monthlyReport, marketingEmails, securityAlerts } = req.body;
207:     let settings = await UserSettings.findOne({ userId: req.user._id });
208:     if (!settings) settings = await UserSettings.create({ userId: req.user._id });
209:     if (emailNotifs !== undefined) settings.notifications.emailNotifs = emailNotifs;
210:     if (pushNotifs !== undefined) settings.notifications.pushNotifs = pushNotifs;
211:     if (weeklySummary !== undefined) settings.notifications.weeklySummary = weeklySummary;
212:     if (monthlyReport !== undefined) settings.notifications.monthlyReport = monthlyReport;
213:     if (marketingEmails !== undefined) settings.notifications.marketingEmails = marketingEmails;
214:     if (securityAlerts !== undefined) settings.notifications.securityAlerts = securityAlerts;
215:     await settings.save();
216:     return res.status(200).json({ success: true, message: 'Notification preferences updated.', settings });
217:   } catch (err) {
218:     console.error('Update notifications error:', err);
219:     return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update notification preferences.' } });
220:   }
221: });
222: 
223: // PUT /api/settings/privacy
224: router.put('/privacy', requireUser, async (req, res) => {
225:   try {
226:     const { profileVisibility, cookiePrefs, dataCollection } = req.body;
227:     let settings = await UserSettings.findOne({ userId: req.user._id });
228:     if (!settings) settings = await UserSettings.create({ userId: req.user._id });
229:     if (profileVisibility !== undefined) settings.privacy.profileVisibility = profileVisibility;
230:     if (cookiePrefs !== undefined) settings.privacy.cookiePrefs = cookiePrefs;
231:     if (dataCollection !== undefined) settings.privacy.dataCollection = dataCollection;
232:     await settings.save();
233:     return res.status(200).json({ success: true, message: 'Privacy settings updated.', settings });
234:   } catch (err) {
235:     console.error('Update privacy error:', err);
236:     return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update privacy settings.' } });
237:   }
238: });
239: 
240: // POST /api/settings/api-key/regenerate
241: router.post('/api-key/regenerate', requireUser, async (req, res) => {
242:   try {
243:     const key = `cc_${crypto.randomBytes(32).toString('hex')}`;
244:     let settings = await UserSettings.findOne({ userId: req.user._id });
245:     if (!settings) settings = await UserSettings.create({ userId: req.user._id });
246:     settings.api.apiKey = key;
247:     await settings.save();
248:     return res.status(200).json({ success: true, message: 'API key regenerated.', apiKey: key });
249:   } catch (err) {
250:     console.error('Regenerate API key error:', err);
251:     return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to regenerate API key.' } });
252:   }
253: });
254: 
255: // PUT /api/settings/api — update webhook URL
256: router.put('/api', requireUser, async (req, res) => {
257:   try {
258:     const { webhookUrl } = req.body;
259:     let settings = await UserSettings.findOne({ userId: req.user._id });
260:     if (!settings) settings = await UserSettings.create({ userId: req.user._id });
261:     if (webhookUrl !== undefined) settings.api.webhookUrl = webhookUrl;
262:     await settings.save();
263:     return res.status(200).json({ success: true, message: 'API settings updated.', settings });
264:   } catch (err) {
265:     console.error('Update API settings error:', err);
266:     return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update API settings.' } });
267:   }
268: });
269: 
270: // PUT /api/settings/backup
271: router.put('/backup', requireUser, async (req, res) => {
272:   try {
273:     const { autoBackup } = req.body;
274:     let settings = await UserSettings.findOne({ userId: req.user._id });
275:     if (!settings) settings = await UserSettings.create({ userId: req.user._id });
276:     if (autoBackup !== undefined) settings.backup.autoBackup = autoBackup;
277:     await settings.save();
278:     return res.status(200).json({ success: true, message: 'Backup settings updated.', settings });
279:   } catch (err) {
280:     console.error('Update backup error:', err);
281:     return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update backup settings.' } });
282:   }
283: });
284: 
285: // POST /api/settings/backup/export — export all user data
286: router.post('/backup/export', requireUser, async (req, res) => {
287:   try {
288:     const userId = req.user._id;
289:     const settings = await UserSettings.findOne({ userId }) || {};
290:     const history = await CalculationHistory.find({ userId }).sort({ createdAt: -1 }).limit(500);
291:     const favorites = await Favorite.find({ userId });
292:     const subscription = await Subscription.findOne({ userId });
293: 
294:     const exportData = {
295:       exportedAt: new Date().toISOString(),
296:       user: { email: req.user.email, firstName: req.user.firstName, lastName: req.user.lastName },
297:       settings: settings.toObject ? settings.toObject() : {},
298:       calculationHistory: history.map(h => ({ toolName: h.toolName, inputs: h.inputs, outputs: h.outputs, createdAt: h.createdAt })),
299:       favorites: favorites.map(f => f.toObject ? f.toObject() : f),
300:       subscription: subscription ? subscription.toObject() : null
301:     };
302: 
303:     res.setHeader('Content-Type', 'application/json');
304:     res.setHeader('Content-Disposition', `attachment; filename=calccommand-backup-${Date.now()}.json`);
305:     return res.status(200).json(exportData);
306:   } catch (err) {
307:     console.error('Export data error:', err);
308:     return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to export data.' } });
309:   }
310: });
311: 
312: // POST /api/settings/danger/delete-history
313: router.post('/danger/delete-history', requireUser, async (req, res) => {
314:   try {
315:     const { confirm } = req.body;
316:     if (confirm !== 'DELETE_MY_HISTORY') {
317:       return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Type DELETE_MY_HISTORY to confirm.' } });
318:     }
319:     await CalculationHistory.deleteMany({ userId: req.user._id });
320:     return res.status(200).json({ success: true, message: 'All calculation history has been deleted.' });
321:   } catch (err) {
322:     console.error('Delete history error:', err);
323:     return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to delete history.' } });
324:   }
325: });
326: 
327: // POST /api/settings/danger/remove-favorites
328: router.post('/danger/remove-favorites', requireUser, async (req, res) => {
329:   try {
330:     const { confirm } = req.body;
331:     if (confirm !== 'REMOVE_ALL_FAVORITES') {
332:       return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Type REMOVE_ALL_FAVORITES to confirm.' } });
333:     }
334:     await Favorite.deleteMany({ userId: req.user._id });
335:     return res.status(200).json({ success: true, message: 'All favorites have been removed.' });
336:   } catch (err) {
337:     console.error('Remove favorites error:', err);
338:     return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to remove favorites.' } });
339:   }
340: });
341: 
342: // POST /api/settings/danger/reset-settings
343: router.post('/danger/reset-settings', requireUser, async (req, res) => {
344:   try {
345:     const { confirm } = req.body;
346:     if (confirm !== 'RESET_ALL_SETTINGS') {
347:       return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Type RESET_ALL_SETTINGS to confirm.' } });
348:     }
349:     await UserSettings.findOneAndDelete({ userId: req.user._id });
350:     const fresh = await UserSettings.create({ userId: req.user._id });
351:     return res.status(200).json({ success: true, message: 'Settings have been reset to defaults.', settings: fresh });
352:   } catch (err) {
353:     console.error('Reset settings error:', err);
354:     return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to reset settings.' } });
355:   }
356: });
357: 
358: // POST /api/settings/danger/delete-account
359: router.post('/danger/delete-account', requireUser, async (req, res) => {
360:   try {
361:     const { confirm, password } = req.body;
362:     if (confirm !== 'DELETE_MY_ACCOUNT') {
363:       return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Type DELETE_MY_ACCOUNT to confirm.' } });
364:     }
365:     if (!password) {
366:       return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Password is required to delete your account.' } });
367:     }
368:     const user = await User.findById(req.user._id);
369:     const isMatch = await bcrypt.compare(password, user.password);
370:     if (!isMatch) {
371:       return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Incorrect password.' } });
372:     }
373:     await CalculationHistory.deleteMany({ userId: req.user._id });
374:     await Favorite.deleteMany({ userId: req.user._id });
375:     await UserSettings.findOneAndDelete({ userId: req.user._id });
376:     await Subscription.findOneAndDelete({ userId: req.user._id });
377:     await User.findByIdAndDelete(req.user._id);
378:     return res.status(200).json({ success: true, message: 'Account deleted successfully.' });
379:   } catch (err) {
380:     console.error('Delete account error:', err);
381:     return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to delete account.' } });
382:   }
383: });
384: 
385: // GET /api/settings/subscription — get current subscription
386: router.get('/subscription', requireUser, async (req, res) => {
387:   try {
388:     const sub = await Subscription.findOne({ userId: req.user._id });
389:     return res.status(200).json({ success: true, subscription: sub || { plan: 'free', status: 'active' } });
390:   } catch (err) {
391:     console.error('Fetch subscription error:', err);
392:     return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch subscription.' } });
393:   }
394: });
395: 
396: module.exports = router;

(End of file - total 396 lines)
