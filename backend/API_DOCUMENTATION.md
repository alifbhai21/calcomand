# CalcCommand Backend Documentation & API Reference

This documentation is a comprehensive guide to the CalcCommand API backend (built with Node.js, Express, and MongoDB). It details the system architecture, setup procedures, security schemes, data lifecycles, and a complete endpoint reference to enable any developer to seamlessly continue building from this codebase.

---

## Table of Contents
1. [System Architecture & Data Flow](#1-system-architecture--data-flow)
2. [Local Environment Setup & Commands](#2-local-environment-setup--commands)
3. [Authentication, Sessions & Rate Limiting](#3-authentication-sessions--rate-limiting)
4. [API Endpoints Reference by Category](#4-api-endpoints-reference-by-category)
   * [Authentication Endpoints](#authentication-endpoints)
   * [User Profile Endpoints](#user-profile-endpoints)
   * [Calculations & History Endpoints](#calculations--history-endpoints)
   * [Favorites Endpoints](#favorites-endpoints)
   * [Subscription & Payments Endpoints](#subscription--payments-endpoints)
   * [Email & Contacts Endpoints](#email--contacts-endpoints)
   * [Admin & Control Panel Endpoints](#admin--control-panel-endpoints)
   * [Public Directories & Utility Endpoints](#public-directories--utility-endpoints)
5. [Scenario Lifecycle Workflows (State Machines)](#5-scenario-lifecycle-workflows-state-machines)
6. [Error Registry & Status Codes](#6-error-registry--status-codes)

---

## 1. System Architecture & Data Flow

```mermaid
graph TD
    Client[Client App / Postman] -->|HTTP Request| Express[Express Server]
    Express -->|Middleware Validation| Security[Helmet/XSS/Honeypot]
    Express -->|Rate Limiter check| RateLimit[express-rate-limit]
    Express -->|Routing & Business Logic| Controllers[Route Handlers]
    Controllers -->|Read/Write Cache| Redis[Redis / Local Map Cache]
    Controllers -->|Query/Save Data| Mongoose[Mongoose Models]
    Mongoose -->|Database Ops| MongoDB[(MongoDB Atlas)]
    Controllers -->|Payment Processing| Stripe[Stripe API]
    Controllers -->|Email dispatch| Resend[Resend Email Service]
```

### Core Technologies
* **Runtime:** Node.js (v18+)
* **Framework:** Express.js
* **Database:** MongoDB Atlas (via Mongoose ORM)
* **Caching:** Redis (with local in-memory Map fallback)
* **Integrations:** Stripe (payments), Resend (verification emails)

---

## 2. Local Environment Setup & Commands

### Prerequisites
Ensure you have the following installed:
- Node.js (v18.x or higher)
- MongoDB (local instance or an active Atlas connection cluster)

### Installation
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy the environment template and populate secrets:
   ```bash
   cp .env.example .env
   ```
   Ensure `MONGODB_URI` and `ADMIN_SECRET` are correctly configured.

### Seeding Configured Tools
Before running the server, seed the collection of calculators. The platform relies on the `tools` collection in MongoDB to serve tool definitions, SEO metadata, and FAQs:
```bash
npm run seed
```

### CLI Script Reference
- `npm run dev` — Launches the server in development mode using Node's watch flag (`node --watch server.js`).
- `npm start` — Launches the server in production mode.
- `npm run generate-sitemap` — Generates `sitemap.xml` dynamically and writes it to the frontend source folder.

---

## 3. Authentication, Sessions & Rate Limiting

### User Auth Strategy
The backend uses a dual session strategy:
1. **Cookies (Stateful Clients):** Login sets an HTTP-Only, Secure `accessToken` cookie and a `refreshToken` cookie.
2. **Bearer Token (Headless Clients):** Requests also inspect the `Authorization: Bearer <jwt_token>` header.

The token payload contains the user's `id` and `role`. Access tokens expire in **15 minutes**; refresh tokens expire in **7 days**.

### Admin Auth Strategy
Admin routes require authentication via either:
1. An incoming `x-admin-secret` header matching the server's `ADMIN_SECRET` environment variable (verified using timing-safe comparisons).
2. An active JWT session belonging to a user with the role `admin` or `super admin`.

### Security Layers
* **Honeypot Fields:** Post requests (`/api/leads/subscribe`, `/api/contact`) include a hidden `honeypot` field. If bots fill this out, they receive a fake success status `200` without database persistence.
* **Payload Limits:** Request bodies are restricted to `10KB` limiters to prevent payload DoS.
* **Mongoose Sanitization:** Parameter filtering prevents NoSQL injection.

### Rate Limiter Thresholds
| Limiter | Target Routes | Limits | Window |
|---|---|---|---|
| `globalLimiter` | All `/api/*` endpoints | 100 requests | 15 minutes |
| `authLimiter` | `/api/auth/login`, `/api/auth/register` | 15 attempts | 15 minutes |
| `otpLimiter` | `/api/email/send-otp` | 5 requests | 1 hour |
| `contactLimiter` | `/api/contact` | 5 submissions | 1 hour |
| `strictLimiter` | `/api/leads/subscribe` | 10 signups | 1 hour |
| `analyticsLimiter` | `/api/analytics/event` | 300 requests | 15 minutes |

---

## 4. API Endpoints Reference by Category

### Authentication Endpoints
All user auth routes are prefix-mapped to `/api/auth`.

#### 1. Register User (`POST /api/auth/register`)
* **Description:** Register a new standard user account.
* **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe"
  }
  ```
* **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "User registered successfully.",
    "user": { "id": "60a92b...", "email": "user@example.com", "role": "user" }
  }
  ```
* **Error Responses:**
  - `400 Bad Request` (VALIDATION_ERROR): Email already registered or missing parameters.

#### 2. Login User (`POST /api/auth/login`)
* **Description:** Authenticates standard users, setting token cookies.
* **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
* **Success Response (200 OK):**
  Sets cookies `accessToken` (15m) and `refreshToken` (7d).
  ```json
  {
    "success": true,
    "message": "Login successful.",
    "user": { "id": "60a92b...", "email": "user@example.com", "role": "user" }
  }
  ```
* **Error Responses:**
  - `401 Unauthorized` (UNAUTHORIZED): Invalid credentials.

#### 3. Logout User (`POST /api/auth/logout`)
* **Description:** Clears standard session cookies and nullifies the DB refresh token.
* **Success Response (200 OK):**
  ```json
  { "success": true, "message": "Logged out successfully." }
  ```

#### 4. Current User Context (`GET /api/auth/me`)
* **Description:** Reads active token context to return session state.
* **Headers:** `Authorization: Bearer <token>` (optional if cookie is present)
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "user": { "_id": "60a92b...", "email": "user@example.com", "role": "user" }
  }
  ```

---

### User Profile Endpoints
Mapped to `/api/user`. Requires active user authorization.

#### 1. Get Profile (`GET /api/user/profile`)
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "user": { "_id": "6...", "email": "user@example.com", "role": "user", "firstName": "John", "lastName": "Doe" }
  }
  ```

#### 2. Update Profile (`PUT /api/user/profile`)
* **Request Body:**
  ```json
  {
    "firstName": "Johnnie",
    "lastName": "Doe",
    "email": "newemail@example.com"
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Profile updated successfully.",
    "user": { "id": "6...", "email": "newemail@example.com", "firstName": "Johnnie", "lastName": "Doe", "role": "user" }
  }
  ```
* **Error Responses:**
  - `400 Bad Request` (VALIDATION_ERROR): Email already in use by another user.

---

### Calculations & History Endpoints

#### 1. Save History Entry (`POST /api/history/save`)
* **Description:** Saves calculations transiently to a user's recent history feed (max 100 entries).
* **Requires Authorization:** Yes
* **Request Body:**
  ```json
  {
    "toolName": "Loan EMI Calculator",
    "inputs": { "principal": 500000, "rate": 8.5 },
    "outputs": { "emi": 10234 }
  }
  ```
* **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "Calculation history saved successfully.",
    "history": { "userId": "6...", "toolName": "Loan EMI Calculator", "inputs": {...}, "outputs": {...}, "_id": "60b912..." }
  }
  ```

#### 2. Get History Feed (`GET /api/history`)
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "count": 1,
    "history": [...]
  }
  ```

#### 3. Share Calculation (`POST /api/calculations/save`)
* **Description:** Saves calculation inputs permanently to generate a shareable snapshot link.
* **Request Body:**
  ```json
  {
    "toolId": "loan-emi-calculator",
    "title": "My Dream House Loan",
    "inputs": { "principal": 500000 },
    "outputs": { "emi": 10234 }
  }
  ```
* **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "Calculation saved permanently.",
    "calculation": { "_id": "6a90...", "title": "My Dream House Loan", "toolId": "loan-emi-calculator" }
  }
  ```

---

### Favorites Endpoints
Mapped to `/api/favorites`. Requires active user authorization.

#### 1. Toggle Add Favorite (`POST /api/favorites`)
* **Request Body:** `{ "toolId": "loan-emi-calculator" }`
* **Success Response (201 Created / 200 OK):**
  ```json
  { "success": true, "message": "Tool added to favorites." }
  ```

#### 2. List Favorites (`GET /api/favorites`)
* **Success Response (200 OK):**
  ```json
  { "success": true, "count": 1, "favorites": [{ "toolId": "loan-emi-calculator" }] }
  ```

#### 3. Delete Favorite (`DELETE /api/favorites/:id`)
* **URI Parameter:** `id` can be either the MongoDB Favorite object ID, or the tool slug (e.g. `loan-emi-calculator`).
* **Success Response (200 OK):**
  ```json
  { "success": true, "message": "Tool removed from favorites." }
  ```

---

### Subscription & Payments Endpoints

#### 1. Create Checkout Session (`POST /api/payment/create-checkout`)
* **Description:** Initiates Stripe checkout workflow. Falls back to mock redirection URL if Stripe environment secret keys are omitted.
* **Request Body:** `{ "plan": "monthly" }` // monthly or yearly
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "sessionId": "cs_test_...",
    "url": "https://checkout.stripe.com/pay/..."
  }
  ```

#### 2. Stripe Webhook Handler (`POST /api/payment/webhook`)
* **Description:** Receives event payloads from Stripe. On `checkout.session.completed`, the system updates user subscriptions and upgrades account roles.
* **Headers:** `stripe-signature` (used to verify payloads when key is present).
* **Success Response (200 OK):**
  ```json
  { "received": true }
  ```

#### 3. Update Subscription Dev Override (`POST /api/subscription`)
* **Description:** Manual testing bypass endpoint to configure active premium privileges locally.
* **Request Body:** `{ "plan": "premium", "durationDays": 30 }`
* **Success Response (200 OK):**
  ```json
  { "success": true, "message": "Subscription updated successfully." }
  ```

#### 4. Verify Premium Access (`GET /api/subscription/premium-access`)
* **Success Response (200 OK):**
  ```json
  { "success": true, "premiumAccess": true, "expiresAt": "2026-07-09T..." }
  ```

---

### Email & Contacts Endpoints

#### 1. Dispatches Verification OTP (`POST /api/email/send-otp`)
* **Description:** Generates a 6-digit random code (expiring in 10m). Dispatches through Resend. In local environments, the OTP code is exposed in the JSON response payload for sandboxed registration.
* **Request Body:** `{ "email": "user@example.com" }`
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Mock verification OTP code generated (Resend not configured). Check console logs.",
    "mockOtp": "834190"
  }
  ```

#### 2. Subscribe Lead Magnet (`POST /api/leads/subscribe`)
* **Request Body:**
  ```json
  {
    "email": "lead@example.com",
    "consentGiven": true,
    "sourceTool": "loan-emi-calculator",
    "sourceUrl": "http://localhost:3000/tools/loan-emi-calculator",
    "honeypot": ""
  }
  ```
* **Success Response (200 OK):**
  ```json
  { "success": true, "message": "Successfully subscribed!" }
  ```

#### 3. Submit Contact Form (`POST /api/contact`)
* **Request Body:**
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "subject": "bug",
    "message": "The tax calculator has a display bug.",
    "toolId": "income-tax-calculator",
    "honeypot": ""
  }
  ```
* **Success Response (201 Created):**
  ```json
  { "success": true, "message": "Your message has been received.", "id": "60c042..." }
  ```

---

### Admin & Control Panel Endpoints
Require either an active admin JWT or valid `x-admin-secret` header.

#### 1. Admin Dashboard Overview (`GET /api/admin/dashboard?days=30`)
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "tools": { "total": 30, "live": 28, "draft": 2 },
    "leads": { "total": 124, "newInPeriod": 12 },
    "contacts": { "total": 45, "open": 2, "recent": [...] },
    "traffic": { "totalPageViews": 8390 },
    "db": { "status": "connected", "host": "...", "name": "CalcCommand" }
  }
  ```

#### 2. Update Contact State (`PATCH /api/admin/contacts/:id/status`)
* **Description:** Transition states of support inquiries.
* **Request Body:** `{ "status": "replied" }` // new, read, replied, closed
* **Success Response (200 OK):**
  ```json
  { "success": true, "contact": { "_id": "60c...", "status": "replied" } }
  ```

---

### Public Directories & Utility Endpoints
Open endpoints with no authentication.

#### 1. Health Status (`GET /health`)
* **Success Response (200 OK):**
  ```json
  { "status": "ok", "timestamp": "2026-06-09T...", "uptime": 493 }
  ```

#### 2. Database Readiness (`GET /ready`)
* **Success Response (200 OK / 503 Service Unavailable):**
  ```json
  { "status": "ready", "db": "connected" }
  ```

#### 3. Analytics Event Collection (`POST /api/analytics/event`)
* **Description:** Logs views, calculations, downloads, and shares. Fires immediately and runs processing asynchronously.
* **Request Body:**
  ```json
  {
    "eventType": "calculation_run",
    "toolId": "loan-emi-calculator",
    "sessionId": "session-uuid-1234",
    "pageUrl": "http://localhost:3000/tools/loan-emi-calculator",
    "pageTitle": "Free Loan Calculator",
    "calculationData": {
      "inputSummary": { "principal": 500000 },
      "outputSummary": { "emi": 10234 }
    }
  }
  ```
* **Success Response (200 OK):**
  ```json
  { "success": true }
  ```

#### 4. List Live Tools (`GET /api/tools`)
* **Description:** Retrieve all live tools in the system. Supports optional category and tier filtering.
* **Query Parameters:**
  - `category` (optional): Filter tools by category (`basic`, `investment`, `loan`, `mortgage`, `tax`)
  - `tier` (optional): Filter tools by access tier (`1`, `2`, `3`, `4`)
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "count": 1,
    "tools": [
      {
        "toolId": "loan-emi-calculator",
        "name": "Loan EMI Calculator",
        "slug": "loan-emi-calculator",
        "description": "Calculate monthly loan EMIs",
        "category": "loan",
        "tier": 1,
        "icon": "percent",
        "order": 1,
        "cpc": 0.5,
        "searchVolume": "10k"
      }
    ]
  }
  ```

#### 5. Get Single Tool Details (`GET /api/tools/:slug`)
* **Description:** Retrieve full details for a live tool including SEO configuration, FAQ contents, and long descriptions.
* **URI Parameter:** `slug` - the tool identifier slug (e.g. `loan-emi-calculator`).
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "tool": {
      "toolId": "loan-emi-calculator",
      "name": "Loan EMI Calculator",
      "slug": "loan-emi-calculator",
      "seo": {
        "title": "EMI Calculator",
        "metaDescription": "Calculate EMIs",
        "keywords": ["emi", "loan"]
      },
      "category": "loan",
      "faqs": [
        { "question": "What is EMI?", "answer": "Equated Monthly Installment" }
      ]
    }
  }
  ```
* **Error Response (404 Not Found):**
  - Tool not found or is not live.

#### 6. Get Related Tools (`GET /api/tools/:toolId/related`)
* **Description:** Retrieve related tools/internal links for a specific tool.
* **URI Parameter:** `toolId` - the tool identifier.
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "relatedTools": [
      {
        "toolId": "mortgage-calculator",
        "name": "Mortgage Calculator",
        "slug": "mortgage-calculator"
      }
    ]
  }
  ```

#### 7. Search Calculator Tools (`GET /api/search`)
* **Description:** Perform full-text regex query matching against tool name, tool ID, descriptions, or keyword configurations.
* **Query Parameter:** `q` - the search phrase query (e.g. `loan`).
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "count": 1,
    "tools": [
      {
        "toolId": "loan-emi-calculator",
        "name": "Loan EMI Calculator"
      }
    ]
  }
  ```

#### 8. Proxy Exchange Rates (`GET /api/currency`)
* **Description:** Fetches and caches foreign exchange rates from the Frankfurter API.
* **Query Parameter:** `from` (optional): Base currency code, defaults to `USD`.
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "cached": false,
    "data": {
      "amount": 1,
      "base": "USD",
      "date": "2026-06-09",
      "rates": { "EUR": 0.92, "GBP": 0.79 }
    }
  }
  ```

#### 9. Proxy Inflation CPI Data (`GET /api/inflation`)
* **Description:** Fetches and caches annual inflation rates (CPI) from the World Bank API.
* **Query Parameter:** `country` (optional): Country 3-letter code, defaults to `USA`.
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "cached": false,
    "data": [
      {
        "indicator": { "id": "FP.CPI.TOTL.ZG", "value": "Inflation, consumer prices (annual %)" },
        "country": { "id": "US", "value": "United States" },
        "countryiso3code": "USA",
        "date": "2023",
        "value": 4.12
      }
    ]
  }
  ```

---

## 5. Scenario Lifecycle Workflows (State Machines)

### Scenario 1: Support Ticket Status Transitions (Contacts)
```mermaid
stateDiagram-v2
    [*] --> New : POST /api/contact
    New --> Read : PATCH status = 'read'
    Read --> Replied : PATCH status = 'replied'
    Replied --> Closed : PATCH status = 'closed'
    Read --> Closed : PATCH status = 'closed'
```
* **Action: Discard / Bot spam** -> If `honeypot` contains data, backend immediately returns `200` but ignores persistence (silently discards).
* **Action: Status Change** -> Admin checks `PATCH /api/admin/contacts/:id/status` using valid statuses (`['new', 'read', 'replied', 'closed']`). Invalid entries return `400 Bad Request`.

### Scenario 2: Payment & Premium Upgrade Lifecycle
```mermaid
sequenceDiagram
    participant User
    participant Backend
    participant Stripe
    User->>Backend: POST /api/payment/create-checkout (plan)
    Backend->>Stripe: Create session
    Stripe-->>Backend: Session details
    Backend-->>User: Redirect URL (Stripe Checkout)
    User->>Stripe: Completes payment
    Stripe->>Backend: POST /api/payment/webhook (checkout.session.completed)
    Backend->>Backend: Upgrade user role to 'premium'
    Backend->>Backend: Create Subscription & Payment logs
    User->>Backend: GET /api/subscription/premium-access
    Backend-->>User: true (with expiration date)
```

---

## 6. Error Registry & Status Codes

All errors returned by the API adhere to the following unified JSON scheme:
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Descriptive reason for failure",
    "fields": {
      "fieldName": ["Validation rule broken details"]
    }
  }
}
```

### Reference Table

| HTTP Status | Error Code | Common Causes | Recommended Client Response |
|---|---|---|---|
| **400 Bad Request** | `VALIDATION_ERROR` | Missing required payload parameters, invalid email formats, or incorrect status string values. | Inform the user to correct input fields. |
| **400 Bad Request** | `INVALID_REQUEST` | Malformed JSON syntax in HTTP request body. | Inspect payload construction on front-end. |
| **401 Unauthorized** | `UNAUTHORIZED` | Missing access cookie, invalid Bearer tokens, or missing `x-admin-secret` headers. | Redirect client to sign-in interface. |
| **403 Forbidden** | `FORBIDDEN` | Requesting premium functions without subscription, or calling admin routes as basic users. | Show access-denied warnings or tier upsell screen. |
| **403 Forbidden** | `CORS_ERROR` | Request originated from a origin domain not configured in CORS allowlist. | Verify client origin configuration. |
| **404 Not Found** | `NOT_FOUND` | Requesting unknown tool slug or incorrect routing paths. | Render a fallback 404 page. |
| **413 Payload Too Large** | `INVALID_REQUEST` | Uploading request body exceeding `10KB`. | Compress payload before dispatching. |
| **429 Too Many Requests** | `RATE_LIMIT_EXCEEDED`| Brute-forcing signup/auth endpoints or firing spam analytics events. | Back-off request sequence and retry after window. |
| **500 Internal Error** | `INTERNAL_ERROR` | Database connection errors, or crash in third-party API dependencies. | Log diagnostics and report server degradation. |
| **503 Service Unavailable**| *(Ready Check failure)* | MongoDB connection readyState is disconnected. | Notify site maintenance/downtime screens. |
