# FinCalc Pro — Backend API

Node.js + Express + MongoDB backend for FinCalc Pro finance calculator website.

---

## Quick Start

```bash
# 1. Go to backend directory
cd backend

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env — fill in MONGODB_URI and ADMIN_SECRET

# 4. Seed all 30 tools to MongoDB
npm run seed

# 5. Start development server
npm run dev
```

---

## Environment Variables

| Variable       | Required | Description |
|----------------|----------|-------------|
| `MONGODB_URI`  | ✅ Yes   | MongoDB Atlas connection string |
| `ADMIN_SECRET` | ✅ Yes   | Secret header for admin routes |
| `FRONTEND_URL` | No       | CORS allowed origin (default: localhost:3000) |
| `NODE_ENV`     | No       | `development` or `production` |
| `PORT`         | No       | Server port (default: 5000) |
| `SITE_BASE_URL`| No       | For sitemap generation (default: https://yourdomain.com) |

Generate a strong `ADMIN_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## API Endpoints

### Public Endpoints (no auth)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server liveness check |
| GET | `/ready` | DB readiness check |
| POST | `/api/analytics/event` | Log page view or calculation event |
| GET | `/api/tools` | All live tools (homepage grid) |
| GET | `/api/tools/:slug` | Single tool with SEO data |
| GET | `/api/tools/:toolId/related` | Related tools for a given tool |
| POST | `/api/leads/subscribe` | Email newsletter signup |
| POST | `/api/contact` | Contact form submission |
| GET | `/api/sitemap/generate` | Generate sitemap XML |

### Admin Endpoints (require `x-admin-secret` header)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/summary?days=30` | Site-wide analytics |
| GET | `/api/analytics/tool/:toolId?days=30` | Per-tool analytics |
| GET | `/api/admin/dashboard` | Full dashboard overview |
| GET | `/api/admin/tools` | All tools including drafts |
| PATCH | `/api/admin/tools/:toolId/toggle` | Toggle tool live/draft status |
| GET | `/api/admin/leads` | Paginated email leads |
| GET | `/api/admin/contacts` | Paginated contact submissions |
| PATCH | `/api/admin/contacts/:id/status` | Update contact status |
| GET | `/api/admin/raw-events` | Recent raw analytics events |

---

## Scripts

```bash
npm start              # Production start
npm run dev            # Development with auto-reload (Node.js --watch)
npm run seed           # Seed all 30 tools to MongoDB
npm run generate-sitemap  # Generate sitemap.xml to ../frontend/
```

---

## Analytics Event Payload

```json
{
  "eventType": "page_view",
  "toolId": "loan-emi-calculator",
  "sessionId": "uuid-from-client",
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

Event types: `page_view`, `calculation_run`, `share_click`, `download_pdf`, `email_submit`

---

## Error Response Shape

All errors follow this consistent shape:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable description",
    "fields": { "email": ["Invalid email address"] }
  }
}
```

| HTTP | Code | When |
|------|------|------|
| 400 | `VALIDATION_ERROR` | Missing/invalid request fields |
| 400 | `INVALID_REQUEST` | Logically invalid request |
| 401 | `UNAUTHORIZED` | Missing/wrong admin secret |
| 403 | `CORS_ERROR` | Origin not allowed |
| 404 | `NOT_FOUND` | Resource not found |
| 413 | `INVALID_REQUEST` | Payload too large |
| 429 | `RATE_LIMIT_EXCEEDED` | Too many requests |
| 500 | `INTERNAL_ERROR` | Unhandled server error |

---

## MongoDB Collections

| Collection | Purpose | TTL |
|-----------|---------|-----|
| `tools` | 30 tool configs — headless CMS | Never |
| `analytics` | Raw event tracking | 90 days (auto-purge) |
| `tool_stats` | Aggregated daily stats per tool | Never |
| `leads` | Email newsletter signups | Never |
| `contacts` | Contact form submissions | Never |
| `saved_calculations` | Shareable calculation links | 30 days (auto-purge) |

---

## Security Features

- `helmet` — HTTP security headers
- CORS — explicit origin allowlist (never `*`)
- Rate limiting — global (100/15min), analytics (300/15min), leads (10/hr), contact (5/hr)
- IP hashing — MD5 hash before storage, never raw IP
- Mongoose `sanitizeFilter: true` — NoSQL injection prevention
- Admin routes — timing-safe secret header comparison
- Honeypot fields — silent bot rejection on leads + contact
- 10KB body limit — prevents payload DoS
- GDPR consent required before storing email leads

---

## Deployment

### Railway / Render

1. Connect your GitHub repository
2. Set environment variables in the deployment dashboard
3. Set start command: `node server.js`
4. Health check URL: `GET /health`
5. Ready check URL: `GET /ready`

### MongoDB Atlas Network Access

For Railway/Render deployment, add `0.0.0.0/0` to MongoDB Atlas Network Access (allows all IPs). This is required because Railway/Render use dynamic IPs.

---

## Project Structure

```
backend/
├── server.js              # Entry point
├── package.json
├── .env.example
│
├── config/
│   ├── db.js              # MongoDB connect/disconnect
│   └── cors.js            # CORS configuration
│
├── models/
│   ├── Tool.js            # Tool metadata & SEO
│   ├── Analytics.js       # Raw events (TTL 90d)
│   ├── ToolStats.js       # Aggregated daily stats
│   ├── Lead.js            # Email signups
│   ├── Contact.js         # Contact form
│   └── Calculation.js     # Saved calculations (TTL 30d)
│
├── routes/
│   ├── analytics.js       # /api/analytics/*
│   ├── tools.js           # /api/tools/*
│   ├── leads.js           # /api/leads/*
│   ├── contact.js         # /api/contact
│   ├── sitemap.js         # /api/sitemap/*
│   └── admin.js           # /api/admin/* (protected)
│
├── middleware/
│   ├── auth.js            # Admin secret check
│   ├── rateLimit.js       # All rate limiters
│   └── validate.js        # Input validation helpers
│
├── utils/
│   └── helpers.js         # IP hash, device detect, traffic source
│
└── scripts/
    ├── seedTools.js       # Seed 30 tools → MongoDB
    └── generateSitemap.js # Write sitemap.xml → frontend/
```
