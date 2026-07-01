
1: 'use strict';
2: 
3: const mongoose = require('mongoose');
4: const crypto   = require('crypto');
5: 
6: const CalculationSchema = new mongoose.Schema(
7:   {
8:     shareToken: {
9:       type: String,
10:       unique: true,
11:       default: () => crypto.randomBytes(6).toString('hex'), // e.g. "a1b2c3d4e5f6" — 12 chars
12:     },
13:     toolId: {
14:       type: String,
15:       required: [true, 'toolId is required'],
16:       trim: true,
17:       lowercase: true,
18:     },
19:     email:     { type: String, trim: true, lowercase: true },
20:     sessionId: { type: String, trim: true },
21:     inputs:    { type: mongoose.Schema.Types.Mixed },
22:     outputs:   { type: mongoose.Schema.Types.Mixed },
23:     toolName:  { type: String, trim: true },
24:     currency: {
25:       type: String,
26:       default: 'USD',
27:       uppercase: true,
28:       trim: true,
29:     },
30:     expiresAt: {
31:       type: Date,
32:       default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
33:     },
34:     createdAt: { type: Date, default: Date.now },
35:   },
36:   {
37:     timestamps: false,
38:   }
39: );
40: 
41: // TTL index — MongoDB auto-deletes when expiresAt is reached
42: CalculationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
43: CalculationSchema.index({ shareToken: 1 });
44: CalculationSchema.index({ toolId: 1 });
45: CalculationSchema.index({ sessionId: 1 });
46: 
47: module.exports = mongoose.model('Calculation', CalculationSchema);

(End of file - total 47 lines)
