
1: 'use strict';
2: 
3: const mongoose = require('mongoose');
4: 
5: const ToolSchema = new mongoose.Schema(
6:   {
7:     // ── Identity ──────────────────────────────────────────────────────────
8:     toolId: {
9:       type: String,
10:       required: [true, 'toolId is required'],
11:       unique: true,
12:       trim: true,
13:       lowercase: true,
14:     },
15:     name: {
16:       type: String,
17:       required: [true, 'name is required'],
18:       trim: true,
19:     },
20:     slug: {
21:       type: String,
22:       required: [true, 'slug is required'],
23:       unique: true,
24:       trim: true,
25:       lowercase: true,
26:     },
27: 
28:     // ── SEO Fields ────────────────────────────────────────────────────────
29:     seo: {
30:       title:           { type: String, maxlength: 60 },
31:       metaDescription: { type: String, maxlength: 160 },
32:       h1:              { type: String },
33:       primaryKeyword:  { type: String },
34:       keywords:        [{ type: String }],
35:       canonicalUrl:    { type: String },
36:     },
37: 
38:     // ── Tool Metadata ─────────────────────────────────────────────────────
39:     category: {
40:       type: String,
41:       required: [true, 'category is required'],
42:       enum: {
43:         values: ['basic', 'investment', 'loan', 'mortgage', 'tax'],
44:         message: 'category must be one of: basic, investment, loan, mortgage, tax',
45:       },
46:     },
47:     tier: {
48:       type: Number,
49:       enum: {
50:         values: [1, 2, 3, 4],
51:         message: 'tier must be 1, 2, 3, or 4',
52:       },
53:     },
54:     description:     { type: String, trim: true },
55:     longDescription: { type: String, trim: true },
56: 
57:     // ── Business Intelligence ─────────────────────────────────────────────
58:     estimatedMonthlySessions: { type: Number, min: 0 },
59:     cpc:          { type: Number, min: 0 },
60:     searchVolume: { type: String },
61: 
62:     // ── Status ────────────────────────────────────────────────────────────
63:     isLive:      { type: Boolean, default: false },
64:     isIndexable: { type: Boolean, default: true },
65: 
66:     // ── Internal Linking ──────────────────────────────────────────────────
67:     relatedTools: [{ type: String }],
68: 
69:     // ── FAQ Content ───────────────────────────────────────────────────────
70:     faqs: [
71:       {
72:         question: { type: String, required: true },
73:         answer:   { type: String, required: true },
74:       },
75:     ],
76: 
77:     // ── Display ───────────────────────────────────────────────────────────
78:     icon:  { type: String },
79:     order: { type: Number, min: 0 },
80:   },
81:   {
82:     timestamps: true, // adds createdAt + updatedAt automatically
83:   }
84: );
85: 
86: // Indexes
87: ToolSchema.index({ category: 1 });
88: ToolSchema.index({ tier: 1 });
89: ToolSchema.index({ isLive: 1 });
90: ToolSchema.index({ order: 1 });
91: 
92: module.exports = mongoose.model('Tool', ToolSchema);

(End of file - total 92 lines)
