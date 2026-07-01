
1: 'use strict';
2: 
3: const mongoose = require('mongoose');
4: 
5: const UserSettingsSchema = new mongoose.Schema({
6:   userId: {
7:     type: mongoose.Schema.Types.ObjectId,
8:     ref: 'User',
9:     required: true,
10:     unique: true
11:   },
12:   account: {
13:     fullName: { type: String, default: '' },
14:     username: { type: String, default: '', sparse: true },
15:     phone: { type: String, default: '' },
16:     country: { type: String, default: '' },
17:     timezone: { type: String, default: 'UTC' },
18:     language: { type: String, default: 'en' },
19:     profilePhoto: { type: String, default: '' }
20:   },
21:   security: {
22:     twoFactorEnabled: { type: Boolean, default: false },
23:     lastPasswordChange: { type: Date }
24:   },
25:   appearance: {
26:     theme: { type: String, enum: ['light', 'dark', 'system'], default: 'light' },
27:     accentColor: { type: String, default: '#14B8A6' },
28:     fontSize: { type: Number, default: 14, min: 12, max: 18 },
29:     compactMode: { type: Boolean, default: false },
30:     sidebarPosition: { type: String, enum: ['left', 'right'], default: 'left' }
31:   },
32:   calculatorPrefs: {
33:     defaultCurrency: { type: String, default: 'USD' },
34:     numberFormat: { type: String, enum: ['us', 'eu', 'in', 'uk'], default: 'us' },
35:     decimalPlaces: { type: Number, default: 2, min: 0, max: 6 },
36:     interestType: { type: String, enum: ['simple', 'compound'], default: 'compound' },
37:     autoSave: { type: Boolean, default: true },
38:     restoreSession: { type: Boolean, default: true }
39:   },
40:   notifications: {
41:     emailNotifs: { type: Boolean, default: true },
42:     pushNotifs: { type: Boolean, default: true },
43:     weeklySummary: { type: Boolean, default: false },
44:     monthlyReport: { type: Boolean, default: false },
45:     marketingEmails: { type: Boolean, default: false },
46:     securityAlerts: { type: Boolean, default: true }
47:   },
48:   privacy: {
49:     profileVisibility: { type: String, enum: ['public', 'private'], default: 'private' },
50:     cookiePrefs: { type: String, enum: ['all', 'essential', 'none'], default: 'all' },
51:     dataCollection: { type: Boolean, default: true }
52:   },
53:   api: {
54:     apiKey: { type: String, default: '' },
55:     webhookUrl: { type: String, default: '' }
56:   },
57:   backup: {
58:     autoBackup: { type: Boolean, default: false }
59:   }
60: }, {
61:   timestamps: true
62: });
63: 
64: UserSettingsSchema.pre('save', function (next) {
65:   this.updatedAt = new Date();
66:   next();
67: });
68: 
69: module.exports = mongoose.model('UserSettings', UserSettingsSchema);

(End of file - total 69 lines)
