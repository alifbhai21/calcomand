
1: 'use strict';
2: 
3: const mongoose = require('mongoose');
4: 
5: const AnalyticsSchema = new mongoose.Schema(
6:   {
7:     eventType: {
8:       type: String,
9:       required: [true, 'eventType is required'],
10:       enum: {
11:         values: ['page_view', 'calculation_run', 'share_click', 'download_pdf', 'email_submit'],
12:         message: 'eventType must be one of: page_view, calculation_run, share_click, download_pdf, email_submit',
13:       },
14:     },
15:     toolId: {
16:       type: String,
17:       required: [true, 'toolId is required'],
18:       trim: true,
19:       lowercase: true,
20:     },
21:     sessionId:   { type: String, trim: true },
22:     referrer:    { type: String, trim: true },
23:     utmSource:   { type: String, trim: true },
24:     utmMedium:   { type: String, trim: true },
25:     utmCampaign: { type: String, trim: true },
26:     userAgent:   { type: String },
27:     ipHash:      { type: String }, // MD5 hash of IP — privacy-safe, never raw IP
28:     country:     { type: String, trim: true },
29:     deviceType: {
30:       type: String,
31:       enum: {
32:         values: ['mobile', 'tablet', 'desktop', 'unknown'],
33:         message: 'deviceType must be one of: mobile, tablet, desktop, unknown',
34:       },
35:       default: 'unknown',
36:     },
37:     pageUrl:   { type: String },
38:     pageTitle: { type: String },
39:     calculationData: {
40:       inputSummary:  { type: mongoose.Schema.Types.Mixed },
41:       outputSummary: { type: mongoose.Schema.Types.Mixed },
42:     },
43:     timestamp: {
44:       type: Date,
45:       default: Date.now,
46:     },
47:   },
48:   {
49:     // Disable automatic createdAt/updatedAt — we use timestamp field directly
50:     timestamps: false,
51:   }
52: );
53: 
54: // Compound indexes for common admin dashboard queries
55: AnalyticsSchema.index({ toolId: 1, timestamp: -1 });
56: AnalyticsSchema.index({ eventType: 1, timestamp: -1 });
57: 
58: // TTL index — auto-delete raw events after 90 days (7,776,000 seconds)
59: AnalyticsSchema.index({ timestamp: 1 }, { expireAfterSeconds: 7776000 });
60: 
61: module.exports = mongoose.model('Analytics', AnalyticsSchema);

(End of file - total 61 lines)
