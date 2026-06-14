# FinCalc Pro — Product Requirements Document (PRD)
**Version:** 1.0  
**Date:** June 2026  
**Author:** Alif  
**Status:** Ready for Development

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Goals & Success Metrics](#2-goals--success-metrics)
3. [Tech Stack](#3-tech-stack)
4. [Architecture Overview](#4-architecture-overview)
5. [Repository & Folder Structure](#5-repository--folder-structure)
6. [Environment Variables](#6-environment-variables)
7. [Database Design (MongoDB)](#7-database-design-mongodb)
8. [Backend API — Full Specification](#8-backend-api--full-specification)
9. [Frontend Architecture](#9-frontend-architecture)
10. [All 30 Tools — Specs & Formulas](#10-all-30-tools--specs--formulas)
11. [SEO Strategy](#11-seo-strategy)
12. [AdSense Strategy](#12-adsense-strategy)
13. [Security Checklist](#13-security-checklist)
14. [Build Timeline & Phases](#14-build-timeline--phases)
15. [Pre-Launch Checklist](#15-pre-launch-checklist)
16. [Income Projection](#16-income-projection)

---

## 1. Project Overview

### 1.1 What We Are Building

**FinCalc Pro** is a Finance Niche Multi-Tool Website containing **30 free online finance calculators**. Each tool is a separate, SEO-optimized HTML page that ranks on Google independently. Revenue is generated entirely through **Google AdSense** ads displayed on every page.

All calculator logic runs in **pure Vanilla JavaScript** — no server-side computation is needed. The **Node.js + MongoDB backend** exists solely for analytics tracking, email lead capture, contact form handling, tool configuration management (headless CMS), and dynamic sitemap generation.

### 1.2 Business Model

```
Google Organic Search (SEO)
        ↓
User visits calculator page
        ↓
Google AdSense ads display
        ↓
User clicks ad → $2–$10 CPC (Finance niche)
        ↓
MongoDB logs: visit, tool used, session data
        ↓
Monthly Income Target: $3,000–$5,000
```

### 1.3 Why MongoDB as Backend

Even though calculators run on pure JavaScript, MongoDB is used for:

| Purpose | What We Store | Why It Matters |
|---|---|---|
| Analytics Tracking | Tool usage counts, user sessions, popular tools | Know which tools drive most traffic |
| Email Leads | Newsletter signups from tool pages | Future monetization channel |
| Tool Configuration | Tool metadata, SEO data, status flags | CMS-like control over all 30 tools |
| Contact Form | User messages, bug reports | Site management |
| Sitemap Data | Dynamic sitemap generation | SEO automation |
| Rate Limiting | API call tracking | Prevent abuse |

---

## 2. Goals & Success Metrics

### 2.1 Primary Goal

Reach **$3,000–$5,000/month** from Google AdSense by Month 4 after launching all 30 tools.

### 2.2 Success Metrics

| Metric | Month 1 Target | Month 4 Target |
|---|---|---|
| Tools Live | 7 | 30 |
| Monthly Traffic | 50K–80K | 1.5M–2M |
| AdSense RPM | $18–$22 | $20–$35 |
| Monthly Income | $900–$1,760 | $3,000–$5,000+ |
| Google Search Console Impressions | 100K+ | 10M+ |
| Core Web Vitals LCP | < 2.5s | < 2.5s |

### 2.3 Non-Goals (Out of Scope for V1)

- Mobile apps (iOS/Android)
- Multi-language support
- Real-time collaborative features

---

## 3. Tech Stack

### 3.1 Full Stack Overview

| Layer | Technology | Notes |
|---|---|---|
| **Frontend** | HTML5 + CSS3 + Vanilla JavaScript | No frameworks — max page speed |
| **Charts** | Chart.js (CDN) | Pie charts, line charts, bar charts |
| **Backend Runtime** | Node.js (Active LTS — verify at nodejs.org) | REST API server |
| **Backend Framework** | Express.js | Search npm for latest stable + advisories |
| **Language** | JavaScript (Node.js — no TypeScript for simplicity) | |
| **Database** | MongoDB Atlas (M0 Free — 512MB) | Cloud-hosted |
| **ODM** | Mongoose | Match with MongoDB driver version |
| **Security Headers** | helmet | Search npm for latest |
| **CORS** | cors | Explicit origin allowlist |
| **Rate Limiting** | express-rate-limit | Per-route limits |
| **NoSQL Sanitize** | express-mongo-sanitize | Prevent injection |
| **User Agent Parser** | ua-parser-js | Device type detection |
| **Env Validation** | dotenv | .env file loading |
| **Logging** | morgan | HTTP request logging (dev) |

> **⚠️ Version Safety Rule:** Never hardcode version numbers. Before installing any package, search `"npm <package-name> latest version"` and `"<package-name> CVE"` to check for security advisories. Use `npm show <pkg> version` to confirm. Use `^` ranges in `package.json`.

### 3.2 Hosting Architecture

| Service | Purpose | Cost |
|---|---|---|
| Vercel | Frontend (30 HTML pages, static hosting) | Free |
| Railway or Render | Node.js backend server | Free tier |
| MongoDB Atlas | Database (M0 free cluster — 512MB) | Free |
| Namecheap | Domain name | ~$10/year |
| Cloudflare | CDN + DDoS protection + HTTPS | Free |
| **Total** | | **~$10/year** |

---

## 4. Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                              │
│  HTML5 + CSS3 + Vanilla JavaScript + Chart.js (CDN)         │
│  - 30 calculator HTML pages (tools/)                        │
│  - index.html (homepage — all tools listed)                 │
│  - about.html, privacy-policy.html, contact.html            │
│  - Mobile-first responsive design                           │
│  - Google AdSense auto ads + 3 manual ad slots per page     │
└─────────────────────────┬───────────────────────────────────┘
                          │ HTTP/REST API calls (fetch API)
                          │ Fire-and-forget — never blocks user
┌─────────────────────────▼───────────────────────────────────┐
│                        BACKEND                               │
│  Node.js + Express.js                                       │
│  - POST /api/analytics/event  (log page views & calcs)      │
│  - GET  /api/tools            (tool config data)            │
│  - POST /api/leads/subscribe  (email signup)                │
│  - POST /api/contact          (contact form)                │
│  - GET  /api/sitemap/generate (dynamic sitemap.xml)         │
│  - Rate limiting, CORS, helmet, mongo-sanitize              │
└─────────────────────────┬───────────────────────────────────┘
                          │ Mongoose ODM
┌─────────────────────────▼───────────────────────────────────┐
│                       DATABASE                               │
│  MongoDB Atlas (Free M0 tier — 512MB)                       │
│  Collections:                                               │
│  - tools           (30 tool configs — headless CMS)         │
│  - analytics       (raw events — TTL auto-purge 90 days)    │
│  - tool_stats      (aggregated daily stats per tool)        │
│  - leads           (email newsletter signups)               │
│  - contacts        (contact form submissions)               │
│  - saved_calculations (shareable calculation links)         │
└─────────────────────────────────────────────────────────────┘
```

### 4.1 Key Architecture Decisions

- **No SSR, no framework:** Pure HTML + Vanilla JS for maximum page speed and minimum complexity. Target Core Web Vitals: LCP < 2 seconds.
- **Analytics are fire-and-forget:** If the analytics API call fails, users are never blocked. All fetch calls to `/api/analytics` are wrapped in try/catch and fail silently.
- **MongoDB as headless CMS:** The `tools` collection stores all 30 tool metadata, SEO fields, FAQ content, and status flags. This allows enabling/disabling tools, updating SEO data, and changing descriptions without touching HTML files.
- **Auto-purge raw analytics:** A TTL index on the `analytics` collection auto-deletes raw events after 90 days, keeping the M0 free tier (512MB) under control.

---

## 5. Repository & Folder Structure

```
finance-calculator-website/
│
├── 📁 frontend/
│   ├── index.html                    # Homepage — all 30 tools listed
│   ├── about.html                    # About page (AdSense requirement)
│   ├── privacy-policy.html           # Privacy policy (AdSense requirement)
│   ├── contact.html                  # Contact page (AdSense requirement)
│   ├── sitemap.xml                   # Auto-generated by backend script
│   ├── robots.txt                    # SEO crawl rules
│   ├── ads.txt                       # AdSense publisher verification
│   │
│   ├── 📁 css/
│   │   ├── style.css                 # Global styles + CSS variables
│   │   ├── tool.css                  # Calculator page-specific styles
│   │   ├── home.css                  # Homepage styles
│   │   └── components.css            # Reusable component styles
│   │
│   ├── 📁 js/
│   │   ├── analytics.js              # FinCalcAnalytics object — send events to backend
│   │   ├── ads.js                    # AdSense ad management helpers
│   │   ├── utils.js                  # Shared utility functions (formatCurrency, etc.)
│   │   └── theme.js                  # Dark/light mode toggle
│   │
│   ├── 📁 tools/                     # All 30 calculator HTML files
│   │   ├── tip-calculator.html
│   │   ├── sales-tax-calculator.html
│   │   ├── discount-calculator.html
│   │   ├── percentage-calculator.html
│   │   ├── simple-interest-calculator.html
│   │   ├── vat-calculator.html
│   │   ├── salary-calculator.html
│   │   ├── loan-emi-calculator.html
│   │   ├── compound-interest-calculator.html
│   │   ├── investment-calculator.html
│   │   ├── savings-calculator.html
│   │   ├── retirement-calculator.html
│   │   ├── 401k-calculator.html
│   │   ├── roi-calculator.html
│   │   ├── break-even-calculator.html
│   │   ├── auto-loan-calculator.html
│   │   ├── personal-loan-calculator.html
│   │   ├── student-loan-calculator.html
│   │   ├── credit-card-payoff-calculator.html
│   │   ├── mortgage-payoff-calculator.html
│   │   ├── amortization-calculator.html
│   │   ├── mortgage-calculator.html
│   │   ├── income-tax-calculator.html
│   │   ├── take-home-pay-calculator.html
│   │   ├── self-employment-tax-calculator.html
│   │   ├── capital-gains-tax-calculator.html
│   │   ├── currency-converter.html
│   │   ├── debt-payoff-calculator.html
│   │   ├── interest-rate-calculator.html
│   │   └── inflation-calculator.html
│   │
│   └── 📁 assets/
│       ├── 📁 images/
│       │   ├── logo.svg
│       │   ├── og-image.png          # Open Graph social share image (1200×630)
│       │   └── favicon.ico
│       └── 📁 icons/
│           └── tool-icons.svg        # SVG sprite for tool icons
│
├── 📁 backend/
│   ├── server.js                     # Entry: MongoDB connect → listen
│   ├── .env                          # Secrets — NEVER commit
│   ├── .env.example                  # Template — always committed
│   ├── .gitignore
│   ├── package.json
│   │
│   ├── 📁 config/
│   │   ├── db.js                     # mongoose.connect + disconnect
│   │   └── cors.js                   # CORS configuration
│   │
│   ├── 📁 models/
│   │   ├── Tool.js                   # Tool metadata & SEO config
│   │   ├── Analytics.js              # Raw event tracking (TTL 90d)
│   │   ├── ToolStats.js              # Aggregated daily stats
│   │   ├── Lead.js                   # Email newsletter signups
│   │   ├── Contact.js                # Contact form submissions
│   │   └── Calculation.js            # Saved/shareable calculations
│   │
│   ├── 📁 routes/
│   │   ├── analytics.js              # POST /event, GET /summary, GET /tool/:id
│   │   ├── tools.js                  # GET /, GET /:slug, GET /:id/related
│   │   ├── leads.js                  # POST /subscribe
│   │   ├── contact.js                # POST /
│   │   ├── sitemap.js                # GET /generate
│   │   └── admin.js                  # Admin-protected analytics dashboard
│   │
│   ├── 📁 middleware/
│   │   ├── rateLimit.js              # Global + auth-specific limiters
│   │   ├── validate.js               # Input validation helpers
│   │   └── auth.js                   # Admin secret authentication
│   │
│   └── 📁 scripts/
│       ├── seedTools.js              # Seed all 30 tool configs to DB
│       └── generateSitemap.js        # Write sitemap.xml to frontend/
│
├── 📁 admin/
│   ├── index.html                    # Admin login page
│   └── dashboard.html                # Analytics dashboard (simple, password-protected)
│
└── README.md
```

### 5.1 .gitignore

```gitignore
# Dependencies
node_modules/

# Environment & secrets
.env
.env.*
!.env.example

# Build output
dist/
build/

# OS / Editor noise
.DS_Store
Thumbs.db
.vscode/
.idea/

# Logs
logs/
*.log
npm-debug.log*
```

---

## 6. Environment Variables

### 6.1 Backend `.env.example`

```env
# ── Server ──────────────────────────────────────────────────────────────
NODE_ENV=development
PORT=5000

# ── Database ─────────────────────────────────────────────────────────────
# Get from: MongoDB Atlas → Cluster → Connect → Connect your application
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/fincalc?retryWrites=true&w=majority

# ── Frontend URL (for CORS) ───────────────────────────────────────────────
# Development: http://localhost:3000
# Production: https://yourdomain.com
FRONTEND_URL=http://localhost:3000

# ── Admin Panel Secret ────────────────────────────────────────────────────
# Generate: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
ADMIN_SECRET=replace_with_strong_random_secret

# ── Optional: Email (Nodemailer for contact form) ─────────────────────────
EMAIL_USER=your@gmail.com
EMAIL_PASS=your-app-specific-password
EMAIL_FROM=noreply@yourdomain.com
```

### 6.2 MongoDB Atlas Setup Steps

```
Step 1: Go to mongodb.com/atlas → Create free account
Step 2: Create new Project → Name it "fincalc-website"
Step 3: Build a Cluster → M0 FREE tier → AWS → US East 1
Step 4: Create DB user:
        Username: fincalc_admin
        Password: [strong auto-generated — save it!]
Step 5: Network Access → Add IP → Allow from Anywhere (0.0.0.0/0)
        Required for Railway/Render deployment
Step 6: Connect → Connect your application → Node.js → Copy connection string
Step 7: Replace <password> in string with actual password
Step 8: Paste into MONGODB_URI in .env
Step 9: Run: npm run seed
```

---

## 7. Database Design (MongoDB)

### 7.1 Collection: `tools`

**Purpose:** Master config for all 30 calculators. Acts as a headless CMS — change SEO data, enable/disable tools, update FAQs without editing HTML files.

```javascript
// models/Tool.js
const mongoose = require('mongoose');

const ToolSchema = new mongoose.Schema({
  // Identity
  toolId:   { type: String, required: true, unique: true }, // 'loan-emi-calculator'
  name:     { type: String, required: true },               // 'Loan EMI Calculator'
  slug:     { type: String, required: true, unique: true }, // 'loan-emi-calculator'

  // SEO Fields
  seo: {
    title:           String,   // 'Free Loan EMI Calculator | FinCalc Pro' (max 60 chars)
    metaDescription: String,   // 150–160 chars — must include primary keyword + CTA
    h1:              String,   // 'Free Loan EMI Calculator' — exact primary keyword
    primaryKeyword:  String,   // 'loan emi calculator'
    keywords:        [String], // ['emi calculator', 'loan calculator', ...]
    canonicalUrl:    String,   // Full canonical URL
  },

  // Tool Metadata
  category: {
    type: String,
    enum: ['basic', 'investment', 'loan', 'mortgage', 'tax'],
    required: true,
  },
  tier:            { type: Number, enum: [1, 2, 3, 4] }, // Build priority
  description:     String,  // Short description for homepage card (1–2 sentences)
  longDescription: String,  // 400–500 word About section content

  // Business Intelligence
  estimatedMonthlySessions: Number,
  cpc:          Number,   // Estimated cost per click ($)
  searchVolume: String,   // '600K+' monthly searches

  // Status
  isLive:      { type: Boolean, default: false },
  isIndexable: { type: Boolean, default: true },

  // Internal Linking
  relatedTools: [String], // Array of toolIds

  // FAQ Content
  faqs: [{ question: String, answer: String }],

  // Display
  icon:  String, // Emoji or SVG name — '🏦'
  order: Number, // Display order on homepage

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Tool', ToolSchema);
```

**Sample Document:**

```json
{
  "toolId": "loan-emi-calculator",
  "name": "Loan EMI Calculator",
  "slug": "loan-emi-calculator",
  "seo": {
    "title": "Free Loan EMI Calculator | Calculate Monthly EMI Instantly",
    "metaDescription": "Free EMI calculator — enter loan amount, interest rate & tenure for instant EMI results. Includes amortization table and pie chart. No signup needed.",
    "h1": "Free Loan EMI Calculator",
    "primaryKeyword": "loan emi calculator",
    "keywords": ["emi calculator", "loan calculator", "personal loan emi", "monthly emi calculator"],
    "canonicalUrl": "https://yourdomain.com/tools/loan-emi-calculator"
  },
  "category": "loan",
  "tier": 2,
  "description": "Calculate your monthly EMI for any loan instantly",
  "estimatedMonthlySessions": 600000,
  "cpc": 3.50,
  "searchVolume": "600K+",
  "isLive": true,
  "isIndexable": true,
  "relatedTools": ["mortgage-calculator", "personal-loan-calculator", "amortization-calculator"],
  "faqs": [
    { "question": "What is EMI?", "answer": "EMI stands for Equated Monthly Installment..." },
    { "question": "How is EMI calculated?", "answer": "EMI = P × r × (1+r)^N ÷ ((1+r)^N – 1)..." }
  ],
  "icon": "🏦",
  "order": 8
}
```

---

### 7.2 Collection: `analytics`

**Purpose:** Track every tool page visit, calculation event, and user interaction. Raw events auto-delete after 90 days via TTL index to stay within 512MB Atlas free tier.

```javascript
// models/Analytics.js
const mongoose = require('mongoose');

const AnalyticsSchema = new mongoose.Schema({
  eventType: {
    type: String,
    required: true,
    enum: ['page_view', 'calculation_run', 'share_click', 'download_pdf', 'email_submit'],
  },
  toolId:     { type: String, required: true, index: true },
  sessionId:  String,   // crypto.randomUUID() — generated client-side
  referrer:   String,
  utmSource:  String,
  utmMedium:  String,
  utmCampaign: String,
  userAgent:  String,
  ipHash:     String,   // MD5 hash of IP — privacy-safe, never raw IP
  country:    String,
  deviceType: { type: String, enum: ['mobile', 'tablet', 'desktop'] },
  pageUrl:    String,
  pageTitle:  String,
  calculationData: {
    inputSummary:  mongoose.Schema.Types.Mixed,
    outputSummary: mongoose.Schema.Types.Mixed,
  },
  timestamp: { type: Date, default: Date.now, index: true },
});

// Compound indexes for common admin dashboard queries
AnalyticsSchema.index({ toolId: 1, timestamp: -1 });
AnalyticsSchema.index({ eventType: 1, timestamp: -1 });

// TTL index — auto-delete raw events after 90 days
AnalyticsSchema.index({ timestamp: 1 }, { expireAfterSeconds: 7776000 });

module.exports = mongoose.model('Analytics', AnalyticsSchema);
```

---

### 7.3 Collection: `tool_stats`

**Purpose:** Aggregated daily stats per tool. Used by admin dashboard — much faster than querying millions of raw analytics events.

```javascript
// models/ToolStats.js
const mongoose = require('mongoose');

const ToolStatsSchema = new mongoose.Schema({
  toolId: { type: String, required: true, index: true },
  date:   { type: String, required: true, index: true }, // 'YYYY-MM-DD'

  // Daily Counters
  pageViews:      { type: Number, default: 0 },
  uniqueSessions: { type: Number, default: 0 },
  calculations:   { type: Number, default: 0 },
  shares:         { type: Number, default: 0 },
  pdfDownloads:   { type: Number, default: 0 },

  // Device Breakdown
  mobileViews:  { type: Number, default: 0 },
  desktopViews: { type: Number, default: 0 },
  tabletViews:  { type: Number, default: 0 },

  // Traffic Sources
  organicTraffic:  { type: Number, default: 0 },
  socialTraffic:   { type: Number, default: 0 },
  directTraffic:   { type: Number, default: 0 },
  referralTraffic: { type: Number, default: 0 },

  topCountries: [{ country: String, count: Number }],
  updatedAt: { type: Date, default: Date.now },
});

// Unique constraint: one record per tool per day
ToolStatsSchema.index({ toolId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('ToolStats', ToolStatsSchema);
```

---

### 7.4 Collection: `leads`

**Purpose:** Email newsletter signups for future monetization via email marketing.

```javascript
// models/Lead.js
const mongoose = require('mongoose');

const LeadSchema = new mongoose.Schema({
  email:       { type: String, required: true, unique: true, lowercase: true, trim: true },
  sourceTool:  String,  // toolId of the page where they signed up
  sourceUrl:   String,
  leadMagnet:  {
    type: String,
    enum: ['save_calculation', 'newsletter', 'pdf_download', 'tax_guide'],
  },
  isVerified:    { type: Boolean, default: false },
  isSubscribed:  { type: Boolean, default: true },
  unsubscribedAt: Date,
  country:       String,
  consentGiven:  { type: Boolean, required: true },
  consentTimestamp: { type: Date, default: Date.now },
  ipHash:        String,
  createdAt:     { type: Date, default: Date.now },
});

module.exports = mongoose.model('Lead', LeadSchema);
```

---

### 7.5 Collection: `contacts`

**Purpose:** Contact form submissions — bug reports, partnerships, general questions.

```javascript
// models/Contact.js
const mongoose = require('mongoose');

const ContactSchema = new mongoose.Schema({
  name:    { type: String, required: true, trim: true },
  email:   { type: String, required: true, lowercase: true, trim: true },
  subject: { type: String, enum: ['bug_report', 'feature_request', 'business', 'general'], default: 'general' },
  message: { type: String, required: true, maxlength: 2000 },
  toolId:  String, // If message is about a specific tool
  status:  { type: String, enum: ['new', 'read', 'replied', 'closed'], default: 'new' },
  ipHash:  String,
  honeypot: String, // If filled = spam bot — reject silently
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Contact', ContactSchema);
```

---

### 7.6 Collection: `saved_calculations`

**Purpose:** Users can generate a shareable URL for their calculation result. Auto-expires after 30 days.

```javascript
// models/Calculation.js
const mongoose = require('mongoose');

const CalculationSchema = new mongoose.Schema({
  shareToken: { type: String, unique: true }, // Short token for URL: /share/abc123xyz
  toolId:     { type: String, required: true, index: true },
  email:      String,    // Optional — if user provided email
  sessionId:  String,
  inputs:     mongoose.Schema.Types.Mixed,   // { principal: 500000, rate: 8.5, tenure: 60 }
  outputs:    mongoose.Schema.Types.Mixed,   // { emi: 10234, totalInterest: 114040 }
  toolName:   String,
  currency:   { type: String, default: 'USD' },
  expiresAt:  { type: Date, default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
  createdAt:  { type: Date, default: Date.now },
});

// TTL index — MongoDB auto-deletes expired calculations
CalculationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
CalculationSchema.index({ shareToken: 1 });

module.exports = mongoose.model('Calculation', CalculationSchema);
```

---

### 7.7 Collections Summary

| Collection | Est. Docs/month | Est. Storage | Primary Purpose |
|---|---|---|---|
| tools | 30 (static) | ~50KB | Tool config & SEO (headless CMS) |
| analytics | 1M+ | ~200MB (auto-purged 90d) | Raw event tracking |
| tool_stats | 30 × 365 = ~11K/year | ~5MB | Aggregated daily stats |
| leads | Grows over time | ~1MB per 10K leads | Email list building |
| contacts | Low volume | ~1MB | Support messages |
| saved_calculations | Grows, auto-purges | ~10MB | Shareable calculation links |

**Atlas M0 Free Tier = 512MB — sufficient for the entire first year.**

---

## 8. Backend API — Full Specification

### 8.1 Server Setup (`backend/server.js`)

```javascript
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
require('dotenv').config();

const app = express();

// 1. Security headers
app.use(helmet());

// 2. CORS — explicit origin only, never wildcard
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'OPTIONS'],
}));

// 3. Body parsing with size limit
app.use(express.json({ limit: '10kb' }));

// 4. NoSQL injection prevention
app.use(mongoSanitize());

// 5. Global rate limit — 100 requests per 15 min per IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again later.' },
});
app.use('/api/', globalLimiter);

// 6. Routes
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/tools',     require('./routes/tools'));
app.use('/api/leads',     require('./routes/leads'));
app.use('/api/contact',   require('./routes/contact'));
app.use('/api/sitemap',   require('./routes/sitemap'));
app.use('/api/admin',     require('./routes/admin'));

// 7. Health check — no auth, no rate limit (for Render/Railway)
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/ready', async (req, res) => {
  const dbOk = mongoose.connection.readyState === 1;
  res.status(dbOk ? 200 : 503).json({ status: dbOk ? 'ready' : 'not ready', db: dbOk });
});

const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected');
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    process.exit(1);
  }
};

startServer();
```

---

### 8.2 API Endpoints Summary

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `/api/analytics/event` | Log page view or calculation event | No |
| GET | `/api/analytics/summary?days=30` | Site-wide aggregated stats | Admin |
| GET | `/api/analytics/tool/:toolId?days=30` | Per-tool analytics | Admin |
| GET | `/api/tools` | All live tools list | No |
| GET | `/api/tools/:slug` | Single tool full data | No |
| GET | `/api/tools/:toolId/related` | Related tools for internal linking | No |
| POST | `/api/leads/subscribe` | Email newsletter signup | No |
| POST | `/api/contact` | Contact form submission | No |
| GET | `/api/sitemap/generate` | Generate sitemap.xml content | No |
| GET | `/health` | Server liveness check | No |
| GET | `/ready` | Server readiness (DB connected) | No |

---

### 8.3 Analytics Routes (`routes/analytics.js`)

#### `POST /api/analytics/event`

**Purpose:** Log every page view and calculation event from the frontend. Called by `FinCalcAnalytics.trackEvent()`. Fails silently — never blocks the user.

**Request Body:**
```json
{
  "eventType": "page_view",
  "toolId": "loan-emi-calculator",
  "sessionId": "uuid-generated-client-side",
  "referrer": "https://google.com",
  "utmSource": "google",
  "utmMedium": "organic",
  "utmCampaign": "",
  "pageUrl": "https://yourdomain.com/tools/loan-emi-calculator",
  "pageTitle": "Free Loan EMI Calculator | FinCalc Pro",
  "calculationData": {
    "inputSummary": { "principal": 500000, "rate": 8.5, "tenure": 60 },
    "outputSummary": { "emi": 10234, "totalInterest": 114040 }
  }
}
```

**Response (always 200, even on error):**
```json
{ "success": true }
```

**Business Logic:**
- Parse user agent to detect `deviceType` (mobile / tablet / desktop)
- Hash IP with MD5 for GDPR-safe storage — never store raw IP
- Save raw event to `analytics` collection
- Upsert daily aggregated stats in `tool_stats` collection using `$inc`
- Traffic source logic: Google referrer or `utm_source=google` → `organicTraffic`; Reddit/social → `socialTraffic`; no referrer → `directTraffic`; other → `referralTraffic`

---

#### `GET /api/analytics/summary?days=30`

**Purpose:** Admin dashboard — site-wide aggregated stats for the last N days.

**Auth:** Admin secret header required — `x-admin-secret: <ADMIN_SECRET>`

**Response:**
```json
{
  "success": true,
  "summary": {
    "totalPageViews": 150000,
    "totalCalculations": 45000,
    "totalShares": 1200,
    "totalPdfDownloads": 300
  },
  "topTools": [
    { "_id": "mortgage-calculator", "totalViews": 35000, "totalCalcs": 12000 },
    { "_id": "loan-emi-calculator", "totalViews": 28000, "totalCalcs": 9500 }
  ],
  "period": "Last 30 days"
}
```

---

#### `GET /api/analytics/tool/:toolId?days=30`

**Purpose:** Admin dashboard — per-tool daily stats time series.

**Auth:** Admin secret header required.

**Response:**
```json
{
  "success": true,
  "toolId": "loan-emi-calculator",
  "dailyStats": [
    { "date": "2026-06-01", "pageViews": 1200, "calculations": 380, "mobileViews": 720 }
  ],
  "totals": {
    "totalPageViews": 28000,
    "totalCalculations": 9500,
    "mobileViews": 16800,
    "desktopViews": 11200,
    "organicTraffic": 22000,
    "socialTraffic": 3000
  }
}
```

---

### 8.4 Tools Routes (`routes/tools.js`)

#### `GET /api/tools`

**Purpose:** Homepage uses this to dynamically render the tool grid. Cached heavily on the frontend.

**Query Params:** `?category=loan` or `?tier=2` (optional filters)

**Response:**
```json
{
  "success": true,
  "count": 30,
  "tools": [
    {
      "toolId": "loan-emi-calculator",
      "name": "Loan EMI Calculator",
      "slug": "loan-emi-calculator",
      "description": "Calculate your monthly EMI for any loan instantly",
      "category": "loan",
      "tier": 2,
      "icon": "🏦",
      "order": 8,
      "cpc": 3.50,
      "searchVolume": "600K+"
    }
  ]
}
```

---

#### `GET /api/tools/:slug`

**Purpose:** Get full tool data including SEO fields and FAQs (for dynamic page generation if needed).

**Response:** Full tool document including `seo` object and `faqs` array.

---

#### `GET /api/tools/:toolId/related`

**Purpose:** Power the "Related Calculators" section on each tool page.

**Response:**
```json
{
  "success": true,
  "relatedTools": [
    { "toolId": "mortgage-calculator", "name": "Mortgage Calculator", "slug": "mortgage-calculator", "icon": "🏠" }
  ]
}
```

---

### 8.5 Leads Routes (`routes/leads.js`)

#### `POST /api/leads/subscribe`

**Purpose:** Email signup from any calculator page (via lead magnet: save calculation, get PDF, newsletter).

**Request Body:**
```json
{
  "email": "user@example.com",
  "sourceTool": "loan-emi-calculator",
  "leadMagnet": "save_calculation",
  "consentGiven": true,
  "honeypot": ""
}
```

**Business Logic:**
- If `honeypot` is filled → return fake success (silent bot rejection)
- GDPR consent required — 400 if `consentGiven` is false
- Email regex validation
- Hash IP with MD5
- Use `findOneAndUpdate` with `upsert: true` — no duplicate errors

**Response:**
```json
{ "success": true, "message": "Successfully subscribed!" }
```

---

### 8.6 Sitemap Route (`routes/sitemap.js`)

#### `GET /api/sitemap/generate`

**Purpose:** Dynamically generates `sitemap.xml` content. Run via `npm run generate-sitemap` script to write file to `frontend/sitemap.xml`.

**Response:** `Content-Type: application/xml` — full sitemap XML with all live, indexable tools + static pages.

All tool pages: `priority 0.8`, `changefreq monthly`  
Homepage: `priority 1.0`, `changefreq weekly`  
Mortgage Calculator (highest traffic): `priority 0.9`

---

### 8.7 Standard Error Response Shape

All errors across the entire API must follow this shape:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Consent is required",
    "fields": { "email": ["Invalid email address"] }
  }
}
```

**Error Codes:**

| HTTP | Code | When to Use |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Missing/invalid fields in request body |
| 400 | `INVALID_REQUEST` | Logically invalid request |
| 401 | `UNAUTHORIZED` | Admin secret missing or wrong |
| 404 | `NOT_FOUND` | Tool not found |
| 409 | `CONFLICT` | Duplicate email already exists |
| 429 | `RATE_LIMIT_EXCEEDED` | Too many requests |
| 500 | `INTERNAL_ERROR` | Unhandled server error |

---

### 8.8 23 SaaS Backend System Requirements

To expand FinCalc Pro into a full-featured SaaS application, the following backend connections and systems must be supported:

#### 1. Authentication System
- Purpose: User login, signup, logout, and access token validation.
- Routes:
  - `POST /api/auth/register` (User registration)
  - `POST /api/auth/login` (JWT token issuance via HTTPOnly cookies)
  - `POST /api/auth/logout` (Clearing cookies)
  - `GET /api/auth/me` (Current authenticated user data)
- Collections: `users`

#### 2. User Profile System
- Purpose: Profile view and management.
- Routes:
  - `GET /api/user/profile` (Get profile)
  - `PUT /api/user/profile` (Update profile)
- Collections: `users`

#### 3. Save History System
- Purpose: Track calculator execution logs.
- Routes:
  - `POST /api/history/save` (Save a calculation run)
  - `GET /api/history` (Retrieve run history)
- Collections: `calculationHistory`

#### 4. Saved Calculations System
- Purpose: Save favorite calculations permanently under user profiles.
- Routes:
  - `POST /api/calculations/save`
  - `GET /api/calculations`
  - `DELETE /api/calculations/:id`
- Collections: `savedCalculations`

#### 5. Favorites System
- Purpose: Bookmark favorite calculators/tools.
- Routes:
  - `POST /api/favorites`
  - `GET /api/favorites`
  - `DELETE /api/favorites/:id`
- Collections: `favorites`

#### 6. Analytics System
- Purpose: Tracking user visits, devices, referrers, and UTM variables.
- Routes:
  - `POST /api/analytics/track`
  - `GET /api/admin/analytics`
- Collections: `analytics`

#### 7. Admin Dashboard
- Purpose: Advanced administration analytics, users overview, stats.
- Routes:
  - `GET /api/admin/users`
  - `GET /api/admin/stats`
  - `GET /api/admin/analytics`
- Collections: `admins`, `analytics`, `users`

#### 8. Premium Tools System
- Purpose: Subscription-locked premium access rules.
- Routes:
  - `POST /api/subscription`
  - `GET /api/premium-access`
- Collections: `subscriptions`

#### 9. Payment Gateway System
- Purpose: Stripe checkout sessions and webhook handling.
- Routes:
  - `POST /api/payment/create-checkout`
  - `POST /api/payment/webhook`

#### 10. API Proxy System
- Purpose: Securely query and cache external finance APIs (preventing API keys exposure).
- Routes:
  - `GET /api/currency` (Frankfurter API proxy)
  - `GET /api/inflation` (World Bank API proxy)

#### 11. Security System
- Features: HTTP Headers (Helmet), CORS origin control, Rate limiting, NoSQL injection filtering, XSS validation sanitizers.

#### 12. Cache System
- Technology: Redis cache integration.
- Use Cases: caching exchange rates, analytics dashboard data, and popular tools configuration.

#### 13. Email System
- Purpose: OTP login/signup verification codes, welcome emails.
- Routes:
  - `POST /api/email/send-otp` (Dispatches OTP email via Resend)

#### 14. Notification System
- Purpose: Premium membership expiration alerts, user reminder emails.

#### 15. File Export System
- Purpose: Download calculation metrics.
- Routes:
  - `GET /api/export/pdf` (Generate PDF report)
  - `GET /api/export/csv` (Generate CSV data sheet)

#### 16. Search System
- Purpose: Look up tools dynamically.
- Routes:
  - `GET /api/search?q=loan`

#### 17. Logging System
- Technology: Winston / Pino file logging (creating logs for server anomalies and system errors).

#### 18. Monitoring System
- Technology: Sentry (error capturing) & UptimeRobot (health checks).

#### 19. Scheduler / Cron Jobs
- Technology: `node-cron` schedules (updating currency cache daily, cleaning up logs, subscription validity checks).

#### 20. Role & Permission System
- Roles: `user`, `premium`, `admin`, `super admin`.

#### 21. Session / Refresh Token System
- Features: Refresh token storage, access token rotation.

#### 22. SEO Backend Support
- Routes:
  - `GET /sitemap.xml` (Dynamically renders the XML sitemap)

#### 23. Anti-Bot System
- Features: Captcha validation, honeypot fields, IP-level registration blocks.

---

## 9. Frontend Architecture

### 9.1 Global Analytics Tracker (`frontend/js/analytics.js`)

This file is included on every page. It handles session management, UTM tracking, and sends events to the backend API. All calls fail silently — never block the user.

```javascript
const FinCalcAnalytics = {

  getSessionId() {
    let sessionId = sessionStorage.getItem('fc_session');
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      sessionStorage.setItem('fc_session', sessionId);
    }
    return sessionId;
  },

  getUTMParams() {
    const params = new URLSearchParams(window.location.search);
    return {
      utmSource:   params.get('utm_source') || '',
      utmMedium:   params.get('utm_medium') || '',
      utmCampaign: params.get('utm_campaign') || '',
    };
  },

  async trackEvent(eventType, toolId, extraData = {}) {
    try {
      await fetch(`${window.BACKEND_URL}/api/analytics/event`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventType,
          toolId,
          sessionId:  this.getSessionId(),
          referrer:   document.referrer,
          pageUrl:    window.location.href,
          pageTitle:  document.title,
          ...this.getUTMParams(),
          ...extraData,
        }),
      });
    } catch (error) {
      console.debug('Analytics event failed:', error); // Fail silently
    }
  },

  trackPageView(toolId)                   { this.trackEvent('page_view', toolId); },
  trackCalculation(toolId, inputs, outputs) {
    this.trackEvent('calculation_run', toolId, {
      calculationData: { inputSummary: inputs, outputSummary: outputs }
    });
  },
  trackPDFDownload(toolId) { this.trackEvent('download_pdf', toolId); },
  trackShare(toolId)       { this.trackEvent('share_click', toolId); },
};

// Auto-track page view on load (window.TOOL_ID set per-page)
document.addEventListener('DOMContentLoaded', () => {
  if (window.TOOL_ID) FinCalcAnalytics.trackPageView(window.TOOL_ID);
});
```

---

### 9.2 Standard Tool Page Template (HTML Structure)

Every one of the 30 calculator pages follows this exact structure and order. Never deviate from this layout.

```
[HEAD]
  - Title tag (keyword first, max 60 chars)
  - Meta description (150–160 chars, primary keyword + CTA)
  - Canonical URL
  - Open Graph tags (og:title, og:description, og:image, og:url)
  - WebApplication Schema (JSON-LD)
  - FAQPage Schema (JSON-LD with 6+ Q&As)
  - Link: style.css + tool.css
  - Script: window.TOOL_ID = 'tool-slug'
  - Script: window.BACKEND_URL = 'https://your-backend.railway.app'

[BODY]
  1. <header>            — Logo + top navigation links
  2. <h1>                — Exact primary keyword (ONE per page)
  3. <p class="subtitle"> — 1-sentence description
  4. AD SLOT 1           — .ad-slot.ad-top (leaderboard, above fold)
  5. <section .calculator-section>
       - Input group: number input + paired range slider (synced)
       - Inputs update results via oninput (real-time, no button click)
  6. <section .results-section>
       - Result cards grid (3 cards: primary result, secondary, total)
  7. <section .chart-section>
       - Chart.js canvas (pie chart, line chart, or bar chart)
  8. AD SLOT 2           — .ad-slot.ad-middle (in-article, HIGHEST CTR)
  9. <section .table-section>
       - Amortization table / data breakdown (where applicable)
  10. <section .how-to-section>
       - <h2>How to Use This [Tool Name]</h2>
       - 4 numbered steps
  11. <section .about-section>
       - <h2>About This [Tool Name]</h2>
       - 400–500 words original content
  12. <section .faq-section>
       - <h2>Frequently Asked Questions</h2>
       - 6+ Q&As using <details> tags (matches FAQ schema in head)
  13. <section .related-tools-section>
       - <h2>Related Calculators</h2>
       - 4–5 tool cards with links
  14. AD SLOT 3           — .ad-slot.ad-bottom (before footer)
  15. <footer>            — Copyright + Privacy Policy / About / Contact links

[SCRIPTS — bottom of body]
  - Chart.js CDN
  - ../js/analytics.js
  - AdSense script tag
  - Calculator logic (inline <script>)
```

---

### 9.3 CSS Design System (`frontend/css/style.css`)

```css
/* CSS Variables — single source of truth for all colors */
:root {
  --color-primary:    #1B5E20;  /* Dark green — header, footer, primary buttons */
  --color-accent:     #43A047;  /* Medium green — CTAs, primary result card */
  --color-danger:     #E53935;  /* Red — interest amounts, warning states */
  --color-bg:         #F5F5F5;  /* Page background */
  --color-card:       #FFFFFF;  /* Card/input background */
  --color-text:       #212121;  /* Primary text */
  --color-muted:      #757575;  /* Labels, secondary text */
  --color-border:     #E0E0E0;  /* Input borders */
  --color-shadow:     rgba(0,0,0,0.08);

  --font-family:      system-ui, -apple-system, sans-serif; /* No external fonts — speed */
  --font-size-base:   16px;
  --font-size-h1:     2rem;
  --font-size-h2:     1.5rem;
  --font-size-result: 2.5rem;
  --font-variant-numeric: tabular-nums; /* Prevent number layout shift */

  --radius-card:      12px;
  --shadow-card:      0 2px 12px var(--color-shadow);
  --transition:       0.2s ease;
}

/* Responsive Breakpoints */
/* Mobile:  320px –  767px → single column */
/* Tablet:  768px – 1023px → 2 column grid */
/* Desktop: 1024px+        → 3 column grid */
```

**Key Components Required:**

| Component | Class | Description |
|---|---|---|
| Sticky header | `.site-header` | Logo + nav, position sticky |
| Calculator card | `.calculator-card` | White card, shadow, rounded, padding |
| Input group | `.input-group` | label + number input + range slider |
| Result cards grid | `.result-cards` | CSS grid, 3 cols → 1 col on mobile |
| Primary result | `.result-card.primary` | Accent green BG, large number |
| Ad slot | `.ad-slot` | Centered, min-height 90px, subtle BG |
| FAQ item | `.faq-item` | Styled `<details>` with smooth animation |
| Related tool card | `.tool-card` | Icon + text, hover lift effect |
| Table wrapper | `.table-wrapper` | Horizontal scroll on mobile |
| Site footer | `.site-footer` | Dark green BG, white text |

---

### 9.4 Page Configuration (Per-Page Script)

Every tool page includes this at the top of `<head>` to configure the page identity:

```html
<script>
  window.TOOL_ID = 'loan-emi-calculator';   // Must match toolId in MongoDB
  window.BACKEND_URL = 'https://your-backend.railway.app';
</script>
```

---

## 10. All 30 Tools — Specs & Formulas

### 10.1 Tier 1 — Basic Tools (Build First — Week 1)

| # | Tool | Primary Keyword | Monthly Searches | CPC | Core Formula |
|---|---|---|---|---|---|
| 1 | Tip Calculator | tip calculator | 2M+ | $1.20 | Tip = Bill × (Tip% ÷ 100); Per Person = Total ÷ People |
| 2 | Sales Tax Calculator | sales tax calculator | 1M+ | $2.40 | Tax = Price × Rate ÷ 100; Reverse: Net = Total ÷ (1 + Rate ÷ 100) |
| 3 | Discount Calculator | discount calculator | 600K+ | $1.20 | Saving = Price × (Discount% ÷ 100); Final = Price – Saving |
| 4 | Percentage Calculator | percentage calculator | 5M+ | $1.50 | 3 modes: X% of Y; X is what % of Y; % change X→Y |
| 5 | Simple Interest Calculator | simple interest calculator | 400K+ | $2.00 | SI = (P × R × T) ÷ 100; Total = P + SI |
| 6 | VAT Calculator | vat calculator | 500K+ | $1.80 | Add: Total = Amount × (1 + Rate ÷ 100); Remove: Net = Total ÷ (1 + Rate ÷ 100) |
| 7 | Salary Calculator | salary calculator | 1.2M+ | $3.10 | Annual = Hourly × Hours/wk × 52; show Hourly / Daily / Weekly / Monthly / Annual |

---

### 10.2 Tier 2 — Investment Tools (Week 2)

| # | Tool | Primary Keyword | Monthly Searches | CPC | Key Feature |
|---|---|---|---|---|---|
| 8 | Loan EMI Calculator | loan emi calculator | 600K+ | $3.50 | Amortization table + pie chart |
| 9 | Compound Interest Calculator | compound interest calculator | 500K+ | $2.80 | Frequency dropdown (daily/monthly/annually) + growth line chart |
| 10 | Investment Calculator | investment calculator | 400K+ | $4.00 | Monthly contributions + inflation adjustment |
| 11 | Savings Calculator | savings calculator | 350K+ | $2.50 | Goal reverse mode (how much to save to reach target) |
| 12 | Retirement Calculator | retirement calculator | 600K+ | $6.50 | 4% safe withdrawal rule + life expectancy |
| 13 | 401K Calculator | 401k calculator | 300K+ | $5.80 | Employer match visualization + pre/post tax comparison |
| 14 | ROI Calculator | roi calculator | 400K+ | $3.80 | Simple ROI + annualized ROI toggle |
| 15 | Break Even Calculator | break even calculator | 250K+ | $3.50 | Revenue vs fixed/variable cost chart |

---

### 10.3 Tier 3 — Loan Type Tools (Week 3–4)

| # | Tool | Primary Keyword | Monthly Searches | CPC | Key Difference |
|---|---|---|---|---|---|
| 16 | Auto Loan Calculator | auto loan calculator | 500K+ | $4.50 | Trade-in value field + lease vs buy comparison |
| 17 | Personal Loan Calculator | personal loan calculator | 450K+ | $4.20 | APR including origination fee |
| 18 | Student Loan Calculator | student loan calculator | 350K+ | $3.80 | IBR plan comparison |
| 19 | Credit Card Payoff Calculator | credit card payoff calculator | 400K+ | $5.50 | Minimum payment trap visualization |
| 20 | Mortgage Payoff Calculator | mortgage payoff calculator | 300K+ | $4.80 | Extra payment savings visualization |
| 21 | Amortization Calculator | amortization calculator | 350K+ | $3.20 | Full schedule + CSV download |
| 22 | Mortgage Calculator | mortgage calculator | 8M+ | $5.20 | PITI breakdown (P&I + Tax + Insurance + PMI); PMI auto-triggers when down < 20% |

---

### 10.4 Tier 4 — Tax Tools (Highest CPC — Month 3)

| # | Tool | Primary Keyword | Monthly Searches | CPC | Key Feature |
|---|---|---|---|---|---|
| 23 | Income Tax Calculator | income tax calculator | 900K+ | $5.00 | 2026 US brackets, effective vs marginal rate |
| 24 | Take Home Pay Calculator | take home pay calculator | 300K+ | $3.50 | FICA + Federal + State breakdown |
| 25 | Self Employment Tax Calculator | self employment tax calculator | 150K+ | $5.50 | 15.3% SE tax + QBI deduction |
| 26 | Capital Gains Tax Calculator | capital gains tax calculator | 200K+ | $5.80 | Short-term vs long-term rates |
| 27 | Currency Converter | currency converter | 5M+ | $1.80 | Frankfurter.app free API — no key needed |
| 28 | Debt Payoff Calculator | debt payoff calculator | 200K+ | $4.50 | Avalanche vs Snowball method comparison |
| 29 | Interest Rate Calculator | interest rate calculator | 250K+ | $4.00 | Newton-Raphson iteration to solve for rate |
| 30 | Inflation Calculator | inflation calculator | 300K+ | $3.20 | World Bank / BLS free API integration |

---

### 10.5 Critical Formula Reference

#### Loan EMI Calculator (Tool #8)

```javascript
// Monthly EMI Formula
function calculateEMI(principal, annualRate, tenureMonths) {
  const r = annualRate / (12 * 100);   // Monthly interest rate
  const N = tenureMonths;
  const emi = principal * r * Math.pow(1 + r, N) / (Math.pow(1 + r, N) - 1);
  const totalPayment = emi * N;
  const totalInterest = totalPayment - principal;
  return { emi, totalPayment, totalInterest };
}

// Amortization Schedule
function generateAmortization(principal, annualRate, tenureMonths) {
  const r = annualRate / (12 * 100);
  const { emi } = calculateEMI(principal, annualRate, tenureMonths);
  let balance = principal;
  const schedule = [];
  for (let month = 1; month <= tenureMonths; month++) {
    const interestPaid  = balance * r;
    const principalPaid = emi - interestPaid;
    balance = Math.max(0, balance - principalPaid);
    schedule.push({ month, emi: Math.round(emi), principalPaid: Math.round(principalPaid),
      interestPaid: Math.round(interestPaid), closingBalance: Math.round(balance) });
  }
  return schedule;
}
```

---

#### Mortgage Calculator — PITI (Tool #22)

```javascript
function calculateMortgage({ homePrice, downPayment, loanTermYears, annualRate, annualPropertyTax, annualInsurance, pmiRate = 0.01 }) {
  const loanAmount        = homePrice - downPayment;
  const downPaymentPct    = (downPayment / homePrice) * 100;
  const N = loanTermYears * 12;
  const r = annualRate / (12 * 100);
  const principalAndInterest = loanAmount * r * Math.pow(1+r,N) / (Math.pow(1+r,N) - 1);
  const monthlyPropertyTax   = annualPropertyTax / 12;
  const monthlyInsurance     = annualInsurance / 12;
  const monthlyPMI           = downPaymentPct < 20 ? (loanAmount * pmiRate) / 12 : 0;
  const totalMonthlyPayment  = principalAndInterest + monthlyPropertyTax + monthlyInsurance + monthlyPMI;
  return { loanAmount, principalAndInterest, monthlyPropertyTax, monthlyInsurance, monthlyPMI,
    totalMonthlyPayment, downPaymentPct, totalInterest: (principalAndInterest * N) - loanAmount };
}
```

---

#### Income Tax Calculator — 2026 US Brackets (Tool #23)

```javascript
const TAX_BRACKETS_2026 = {
  single: [
    { min: 0,      max: 11600,   rate: 0.10 },
    { min: 11601,  max: 47150,   rate: 0.12 },
    { min: 47151,  max: 100525,  rate: 0.22 },
    { min: 100526, max: 191950,  rate: 0.24 },
    { min: 191951, max: 243725,  rate: 0.32 },
    { min: 243726, max: 609350,  rate: 0.35 },
    { min: 609351, max: Infinity, rate: 0.37 },
  ],
  married_filing_jointly: [
    { min: 0,      max: 23200,   rate: 0.10 },
    { min: 23201,  max: 94300,   rate: 0.12 },
    { min: 94301,  max: 201050,  rate: 0.22 },
    { min: 201051, max: 383900,  rate: 0.24 },
    { min: 383901, max: 487450,  rate: 0.32 },
    { min: 487451, max: 731200,  rate: 0.35 },
    { min: 731201, max: Infinity, rate: 0.37 },
  ],
};

const STANDARD_DEDUCTION_2026 = { single: 14600, married_filing_jointly: 29200, head_of_household: 21900 };

function calculateIncomeTax(grossIncome, filingStatus, preTaxDeductions = 0) {
  const standardDeduction = STANDARD_DEDUCTION_2026[filingStatus];
  const taxableIncome     = Math.max(0, grossIncome - preTaxDeductions - standardDeduction);
  const brackets          = TAX_BRACKETS_2026[filingStatus] || TAX_BRACKETS_2026.single;
  let totalTax = 0;
  for (const bracket of brackets) {
    if (taxableIncome <= bracket.min) break;
    const taxable = Math.min(taxableIncome, bracket.max) - bracket.min;
    totalTax += taxable * bracket.rate;
  }
  return {
    grossIncome, taxableIncome, totalTax,
    takeHomePay:   grossIncome - totalTax,
    effectiveRate: grossIncome > 0 ? ((totalTax / grossIncome) * 100).toFixed(2) : 0,
    marginalRate:  brackets.find(b => taxableIncome <= b.max)?.rate * 100 || 37,
  };
}
```

---

#### Currency Converter — Free API (Tool #27)

```javascript
// Frankfurter.app — completely free, no API key required
async function convertCurrency(amount, fromCurrency, toCurrency) {
  try {
    const response = await fetch(
      `https://api.frankfurter.app/latest?amount=${amount}&from=${fromCurrency}&to=${toCurrency}`
    );
    const data = await response.json();
    return { amount, fromCurrency, toCurrency, convertedAmount: data.rates[toCurrency], date: data.date };
  } catch (error) {
    return null; // Fail gracefully — show "unable to fetch rates" message
  }
}
```

---

## 11. SEO Strategy

### 11.1 On-Page SEO Rules (Every Tool Page — Non-Negotiable)

| Element | Rule | Example |
|---|---|---|
| Title Tag | Keyword first, max 60 chars | `Free Loan EMI Calculator \| FinCalc Pro` |
| Meta Description | 150–160 chars, include CTA | `Calculate monthly EMI instantly — free, no signup needed.` |
| H1 Tag | Exact primary keyword, ONE per page | `Free Loan EMI Calculator` |
| URL | Short, hyphenated, keyword-rich | `/tools/loan-emi-calculator` |
| H2 Tags | Secondary keywords + structural | `How to Use`, `What is EMI?`, `FAQ` |
| Word Count | Minimum 800 words per page | How-to + About + FAQ combined |
| FAQ Schema | JSON-LD FAQPage in `<head>` | Enables Google Featured Snippets |
| Internal Links | 4–5 related tools per page | Anchor text = exact tool name |
| Image Alt Text | Descriptive, keyword-inclusive | `loan emi pie chart principal vs interest` |
| Page Speed | Under 2 seconds | Vanilla JS only, no heavy frameworks |
| Canonical Tag | Exact page URL | Prevents duplicate content issues |

### 11.2 Schema Markup (Both Required on Every Tool Page)

**1. WebApplication Schema:**
```json
{
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "Free Loan EMI Calculator",
  "url": "https://yourdomain.com/tools/loan-emi-calculator",
  "description": "Calculate monthly EMI for any loan instantly",
  "applicationCategory": "FinanceApplication",
  "operatingSystem": "Web Browser",
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
}
```

**2. FAQPage Schema:**
```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "What is EMI?",
      "acceptedAnswer": { "@type": "Answer", "text": "EMI stands for Equated Monthly Installment..." }
    }
  ]
}
```

### 11.3 Internal Linking Map

```
Mortgage Calculator          ←→  Loan EMI Calculator
Loan EMI Calculator          ←→  Amortization Calculator
Amortization Calculator      ←→  Auto Loan / Personal Loan
Compound Interest            ←→  Investment / Savings Calculator
Retirement Calculator        ←→  401K / Investment Calculator
Income Tax                   ←→  Take Home Pay / Self Employment Tax
Capital Gains Tax            ←→  Income Tax Calculator
Debt Payoff                  ←→  Credit Card Payoff / Interest Rate
```

### 11.4 robots.txt

```
User-agent: *
Allow: /

Disallow: /admin/
Disallow: /api/

Sitemap: https://yourdomain.com/sitemap.xml
```

### 11.5 Traffic Building by Month

| Month | Channel | Action | Expected Result |
|---|---|---|---|
| 1 | Google Search Console | Submit sitemap, request indexing for all live pages | Pages indexed in 1–2 weeks |
| 1 | Reddit | Post in r/personalfinance, r/frugal with tool links | 500–2,000 initial visits |
| 1–2 | Pinterest | Create infographic pins per tool | Long-tail traffic, grows slowly |
| 2–3 | Backlinks | Submit to finance tool directories | Domain authority increase |
| 3+ | Google SEO | Long-tail keywords start ranking | Organic traffic compounding |
| 4+ | YouTube | "How to use [tool]" Shorts | Extra traffic + backlinks |

---

## 12. AdSense Strategy

### 12.1 Ad Placement Per Page (3 Slots + Sticky Mobile Footer)

```
┌──────────────────────────────────────────┐
│  HEADER / NAVIGATION                     │
├──────────────────────────────────────────┤
│  H1 + Subtitle                           │
├──────────────────────────────────────────┤
│  🟡 AD SLOT 1 — Leaderboard 728×90       │  ← Above fold = max impressions
│  (Responsive on mobile)                  │
├──────────────────────────────────────────┤
│  CALCULATOR INPUTS                       │
├──────────────────────────────────────────┤
│  RESULT CARDS                            │
├──────────────────────────────────────────┤
│  CHART                                   │
├──────────────────────────────────────────┤
│  🟡 AD SLOT 2 — In-Article 300×250       │  ← HIGHEST CTR position
├──────────────────────────────────────────┤
│  DATA TABLE (amortization etc.)          │
├──────────────────────────────────────────┤
│  HOW TO USE  /  ABOUT  /  FAQ            │
├──────────────────────────────────────────┤
│  🟡 AD SLOT 3 — Responsive               │  ← Before related tools
├──────────────────────────────────────────┤
│  RELATED TOOLS                           │
├──────────────────────────────────────────┤
│  🟡 STICKY FOOTER AD (mobile only)       │  ← Always visible on scroll
└──────────────────────────────────────────┘
```

### 12.2 AdSense Application Checklist

Before applying:

- [ ] Minimum 20–30 pages of original content live
- [ ] Privacy Policy page exists
- [ ] About page exists
- [ ] Contact page exists
- [ ] Site is HTTPS (Vercel/Cloudflare handles this)
- [ ] No copyright violations
- [ ] `ads.txt` in root: `google.com, pub-XXXXXXXXXX, DIRECT, f08c47fec0942fa0`
- [ ] Website live for at least 2–4 weeks
- [ ] Clear navigation and professional design
- [ ] All pages load in under 3 seconds

### 12.3 Income Projection Formula

```
Monthly Income = (Monthly Traffic ÷ 1,000) × RPM

Month 1:  65,000 visits × $20 RPM  = $1,300
Month 2: 175,000 visits × $20 RPM  = $3,500
Month 3: 350,000 visits × $22 RPM  = $7,700
Month 4+: 1,500,000 visits × $25 RPM = $37,500 gross
  (Conservative AdSense-optimized estimate: $3,000–$5,000/month)
```

---

## 13. Security Checklist

### 13.1 Backend Security

- [ ] All secrets in `.env` — zero hardcoded values in source code
- [ ] `.env` in `.gitignore` — never committed
- [ ] `helmet()` enabled — secure HTTP headers
- [ ] `cors()` with explicit origin list (`FRONTEND_URL`) — never `*`
- [ ] `express-mongo-sanitize()` — NoSQL injection prevention
- [ ] `express-rate-limit` on all `/api/` routes — 100 req / 15 min
- [ ] `express.json({ limit: '10kb' })` — payload size limit
- [ ] IP always hashed with MD5 before storing — never raw IP
- [ ] Admin routes protected with `x-admin-secret` header check
- [ ] `GET /health` and `GET /ready` — no auth, no rate limiting
- [ ] MongoDB restricted DB user (not root) with minimal permissions
- [ ] MongoDB Atlas IP allowlist configured for production server IP
- [ ] `npm audit` clean — zero high/critical vulnerabilities before deploy
- [ ] Contact form honeypot field check — silent rejection of bots
- [ ] GDPR consent required before storing email leads

### 13.2 Frontend Security

- [ ] No secrets anywhere in frontend code or HTML
- [ ] `window.BACKEND_URL` is the only config value in HTML — not sensitive
- [ ] AdSense publisher ID visible in HTML — this is expected and OK
- [ ] All user input (contact form, email) validated before API call
- [ ] No `dangerouslySetInnerHTML` patterns — Vanilla JS only
- [ ] URLs only use `https://` — no mixed content
- [ ] No `console.log` of any sensitive data in production

### 13.3 Infrastructure

- [ ] Vercel enforces HTTPS automatically
- [ ] Cloudflare CDN in front of Vercel — DDoS protection
- [ ] Railway/Render backend: environment variables set in deployment dashboard (not in code)
- [ ] MongoDB Atlas: `retryWrites=true&w=majority` in connection string
- [ ] Node.js Active LTS version used — verified at nodejs.org

---

## 14. Build Timeline & Phases

### Phase 1 — Week 1: Foundation

| Day | Task | Time | Deliverable |
|---|---|---|---|
| Day 1 AM | Domain purchase + Cloudflare setup + Vercel project | 2 hrs | Live domain with SSL |
| Day 1 PM | MongoDB Atlas cluster + DB user + connection test | 1 hr | Atlas connected |
| Day 2 AM | Global CSS (style.css, tool.css, home.css) | 3 hrs | Design system ready |
| Day 2 PM | Homepage (index.html) | 2 hrs | Homepage live |
| Day 3 | Backend: Node.js + Express setup + all routes + models | 5 hrs | API server running |
| Day 4 | Seed script: 30 tools → MongoDB; analytics.js frontend | 2 hrs | DB populated |
| Day 5 | Tip Calculator + Sales Tax Calculator | 4 hrs | 2 tools live |
| Day 6 | Discount Calculator + Percentage Calculator | 4 hrs | 4 tools live |
| Day 7 | Simple Interest + VAT + Salary Calculator | 4 hrs | 7 tools live |
| Day 7 PM | sitemap.xml, robots.txt, Search Console submit, AdSense apply | 2 hrs | SEO pipeline started |

### Phase 2 — Week 2: Core Finance Tools

| Day | Task | Time |
|---|---|---|
| Day 8–9 | Loan EMI Calculator (highest priority — 2 days, amortization + chart) | 8 hrs |
| Day 10 | Compound Interest Calculator + Chart.js growth curve | 4 hrs |
| Day 11 | Investment Calculator + Savings Calculator | 4 hrs |
| Day 12 | ROI Calculator + Break Even Calculator | 4 hrs |
| Day 13 | Retirement Calculator + 401K Calculator | 5 hrs |
| Day 14 | Analytics tracking test + Admin dashboard setup | 3 hrs |

### Phase 3 — Month 2: Loan & Mortgage Tools

| Week | Tools | Focus |
|---|---|---|
| Week 3 | Auto Loan, Personal Loan, Student Loan, Credit Card Payoff | Loan variants |
| Week 4 | Mortgage Calculator (2+ days — most important), Mortgage Payoff, Amortization | Highest traffic |
| Week 4 end | Currency Converter (Frankfurter API), Inflation Calculator | API-powered tools |

### Phase 4 — Month 3: Tax Tools + Optimization

| Week | Task |
|---|---|
| Week 9–10 | Income Tax, Take Home Pay, Self Employment Tax, Capital Gains Tax |
| Week 11 | Debt Payoff (Avalanche/Snowball), Interest Rate Calculator |
| Week 12 | AdSense optimization: test placements, enable Auto Ads, A/B test positions |

---

## 15. Pre-Launch Checklist

### 15.1 Per-Tool Checklist

**Calculator Functionality:**
- [ ] Results are mathematically correct (test with known manual calculation)
- [ ] Real-time update works — results change as user types (oninput)
- [ ] Sliders and number inputs are perfectly synced
- [ ] Edge cases handled: zero values, negative numbers, very large numbers
- [ ] Chart renders correctly on first page load AND updates on input change
- [ ] No JavaScript errors in browser console (F12 → Console tab)

**SEO:**
- [ ] Title tag: keyword first, max 60 characters
- [ ] Meta description: 150–160 chars with primary keyword
- [ ] H1: exact primary keyword, only ONE per page
- [ ] URL: `/tools/[keyword-slug]`
- [ ] FAQ section: minimum 6 Q&A pairs
- [ ] FAQ Schema (JSON-LD) in `<head>` — matches visible FAQ content
- [ ] WebApplication Schema (JSON-LD) in `<head>`
- [ ] Internal links: 4–5 related tools with correct URLs
- [ ] About section: minimum 400 words original content
- [ ] How to use section: 3–4 numbered steps

**Technical:**
- [ ] Mobile layout correct at 375px width (iPhone SE viewport)
- [ ] Page loads in under 3 seconds (test: pagespeed.web.dev)
- [ ] HTTPS working (green padlock)
- [ ] No broken links (all related tool links work)
- [ ] 3 ad slot divs present (.ad-top, .ad-middle, .ad-bottom)
- [ ] Canonical tag pointing to correct URL
- [ ] `ads.txt` file in root directory

**Analytics:**
- [ ] `window.TOOL_ID` matches MongoDB `toolId` exactly
- [ ] `window.BACKEND_URL` points to deployed backend
- [ ] Page view event fires on load (check Network tab in DevTools)
- [ ] Calculation event fires on calculate (check Network tab)

### 15.2 Site-Wide Checklist

**Required Pages:**
- [ ] Homepage — all 30 tools listed with categories
- [ ] About page — site purpose + creator info
- [ ] Privacy Policy — mentions AdSense, cookies, data collection
- [ ] Contact page — form working, submissions saved to MongoDB

**Google Tools:**
- [ ] Google Search Console — site verified, sitemap submitted
- [ ] Google Analytics 4 — GA4 tracking code on all pages
- [ ] Google AdSense — applied (2–4 weeks for approval)

**Technical SEO:**
- [ ] sitemap.xml — all 30 tool URLs + static pages
- [ ] robots.txt — allows all pages, disallows /admin/ and /api/
- [ ] Core Web Vitals: LCP < 2.5s, CLS < 0.1

**MongoDB Backend:**
- [ ] Atlas cluster running (M0 free)
- [ ] All 30 tools seeded to `tools` collection (`npm run seed`)
- [ ] Analytics events saving correctly (test page view)
- [ ] `tool_stats` daily records updating (check after 24hrs)
- [ ] Backend deployed to Railway/Render — not just local
- [ ] Environment variables set in deployment dashboard

---

## 16. Income Projection

| Month | Tools Live | Monthly Traffic | RPM | Est. Income |
|---|---|---|---|---|
| Month 1 | 7 | 50K–80K | $18–$22 | $900–$1,760 |
| Month 2 | 14 | 150K–200K | $18–$22 | $2,700–$4,400 |
| Month 3 | 21 | 300K–400K | $20–$25 | $6,000–$10,000 |
| Month 4+ | 30 | 1.5M–2M | $20–$35 | **$3,000–$5,000+** |

> **RPM note:** Finance niche commands the highest AdSense RPMs of any category. Tax tools (Tools #23–26) have the highest individual CPCs ($5–$6.50). Traffic peaks January–April during tax season.

---

## Quick Reference Card

| Item | Value |
|---|---|
| Total Tools | 30 Finance Calculators |
| Frontend | HTML5 + CSS3 + Vanilla JS + Chart.js (CDN) |
| Backend | Node.js + Express.js |
| Database | MongoDB Atlas (M0 Free — 512MB) |
| Hosting (Frontend) | Vercel (Free) |
| Hosting (Backend) | Railway or Render (Free tier) |
| CDN / HTTPS | Cloudflare (Free) |
| Total Running Cost | ~$10/year (domain only) |
| API Cost | $0 — 27 pure JS, 3 use free public APIs |
| First Tool to Build | Tip Calculator (#1 — simplest, 30 min) |
| Most Important Tool | Mortgage Calculator (#22 — 8M+ searches) |
| Highest CPC Tool | Retirement Calculator (#12 — $6.50 CPC) |
| Highest Traffic Potential | Percentage Calculator (#4 — 5M+ searches) |
| Build Time | ~3 months for all 30 tools |
| Income Target | $3,000–$5,000/month by Month 4 |
| Primary Traffic Source | Google Organic SEO |
| MongoDB Collections | tools, analytics, tool_stats, leads, contacts, saved_calculations |
| Free Currency API | frankfurter.app (no key needed) |
| Free Inflation API | World Bank / BLS public API |
| Admin Dashboard | Simple HTML page + ADMIN_SECRET env header |

---

*FinCalc Pro PRD v1.0 — Ready for Development*