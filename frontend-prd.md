# FinCalc Pro — Frontend PRD
**Version:** 1.0  
**Date:** June 2026  
**Author:** Alif  
**Status:** Ready for Development  
**Stack:** HTML5 + CSS3 + Vanilla JavaScript + Chart.js (CDN)  
**Hosting:** Vercel (Static)

---

## Table of Contents

1. [Design System](#1-design-system)
2. [Global Layout & Components](#2-global-layout--components)
3. [Page Inventory](#3-page-inventory)
4. [Homepage — index.html](#4-homepage--indexhtml)
5. [Tool Page Template — Every Calculator](#5-tool-page-template--every-calculator)
6. [All 30 Calculator Pages — Individual Specs](#6-all-30-calculator-pages--individual-specs)
7. [Static Pages](#7-static-pages)
8. [Admin Panel](#8-admin-panel)
9. [Multi-Currency System](#9-multi-currency-system)
10. [Chart.js Specifications](#10-chartjs-specifications)
11. [JavaScript Architecture](#11-javascript-architecture)
12. [SEO & Schema Markup — Per Page](#12-seo--schema-markup--per-page)
13. [AdSense Integration](#13-adsense-integration)
14. [Responsive Breakpoints](#14-responsive-breakpoints)
15. [Accessibility Requirements](#15-accessibility-requirements)
16. [Performance Rules](#16-performance-rules)
17. [File Structure](#17-file-structure)

---

## 1. Design System

### 1.1 Brand Identity

**FinCalc Pro** is a professional finance tool platform targeting English-speaking users globally. The visual language must communicate: *precision, trust, clarity*. The design is clean and data-forward — not flashy — because users are here to work with numbers, not be dazzled.

**Personality:** Trustworthy, fast, no-nonsense. Like a Bloomberg terminal that anyone can use.

---

### 1.2 Color Palette

| Token | Hex | Usage |
|---|---|---|
| `--color-primary` | `#1B5E20` | Header, footer, primary buttons, active nav |
| `--color-accent` | `#43A047` | CTAs, primary result card BG, links hover, range slider thumb |
| `--color-accent-light` | `#E8F5E9` | Accent tint for hover states, selected category pills |
| `--color-accent-dark` | `#2E7D32` | Pressed/active button state |
| `--color-danger` | `#E53935` | Interest amounts, warning states, validation errors |
| `--color-danger-light` | `#FFEBEE` | Error field background |
| `--color-warning` | `#F9A825` | PMI warning, high debt-to-income alerts |
| `--color-success` | `#43A047` | Positive result indicators |
| `--color-bg` | `#F5F5F5` | Page background |
| `--color-surface` | `#FAFAFA` | Slightly lifted surface (sidebar, subtle sections) |
| `--color-card` | `#FFFFFF` | Card, input, modal background |
| `--color-text` | `#212121` | Primary body text |
| `--color-text-secondary` | `#424242` | Sub-headings, table body |
| `--color-muted` | `#757575` | Labels, placeholder, meta text |
| `--color-muted-light` | `#9E9E9E` | Disabled state |
| `--color-border` | `#E0E0E0` | Input borders, dividers, table borders |
| `--color-border-focus` | `#43A047` | Focused input border |
| `--color-shadow` | `rgba(0,0,0,0.08)` | Card shadow |
| `--color-shadow-lg` | `rgba(0,0,0,0.15)` | Elevated card / modal shadow |
| `--color-header-bg` | `#1B5E20` | Site header background |
| `--color-footer-bg` | `#1A1A2E` | Site footer — deep navy, not green |
| `--color-footer-text` | `#B0BEC5` | Footer body text |
| `--color-overlay` | `rgba(0,0,0,0.5)` | Modal overlay |

**Dark Mode Colors (Class: `.dark-mode` on `<html>`):**

| Token | Dark Mode Value |
|---|---|
| `--color-bg` | `#121212` |
| `--color-surface` | `#1E1E1E` |
| `--color-card` | `#252525` |
| `--color-text` | `#E0E0E0` |
| `--color-text-secondary` | `#BDBDBD` |
| `--color-muted` | `#9E9E9E` |
| `--color-border` | `#333333` |
| `--color-shadow` | `rgba(0,0,0,0.3)` |

---

### 1.3 Typography

No external fonts — system stack only for maximum page speed.

```css
--font-family-base: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
--font-family-mono: 'SF Mono', 'Fira Code', 'Consolas', monospace; /* Amortization table numbers */
```

**Type Scale:**

| Token | Value | Usage |
|---|---|---|
| `--text-xs` | `0.75rem / 12px` | Fine print, table footnotes |
| `--text-sm` | `0.875rem / 14px` | Labels, badges, table data |
| `--text-base` | `1rem / 16px` | Body text, input values |
| `--text-lg` | `1.125rem / 18px` | Card subtitles, form field descriptions |
| `--text-xl` | `1.25rem / 20px` | Section sub-headings |
| `--text-2xl` | `1.5rem / 24px` | H2, H3 |
| `--text-3xl` | `1.875rem / 30px` | Page H1 (mobile) |
| `--text-4xl` | `2.25rem / 36px` | Page H1 (desktop) |
| `--text-result` | `2.5rem / 40px` | Primary result number |
| `--text-result-lg` | `3rem / 48px` | Hero result number (mortgage, retirement) |

**Font Weights:**

| Token | Value | Usage |
|---|---|---|
| `--font-normal` | `400` | Body, labels |
| `--font-medium` | `500` | Input values, table headers |
| `--font-semibold` | `600` | Card titles, button text |
| `--font-bold` | `700` | H1, result numbers, CTAs |

**Numeric Rendering:**
```css
font-variant-numeric: tabular-nums; /* All number displays — prevents layout shift */
font-feature-settings: "tnum";
```

---

### 1.4 Spacing Scale

```css
--space-1:   4px
--space-2:   8px
--space-3:  12px
--space-4:  16px
--space-5:  20px
--space-6:  24px
--space-8:  32px
--space-10: 40px
--space-12: 48px
--space-16: 64px
--space-20: 80px
```

---

### 1.5 Border Radius & Shadows

```css
--radius-sm:   6px    /* Inputs, badges, small elements */
--radius-md:   10px   /* Buttons */
--radius-card: 14px   /* Cards */
--radius-lg:   20px   /* Hero cards, modals */
--radius-pill: 999px  /* Pills, tags */

--shadow-sm:   0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
--shadow-card: 0 2px 12px rgba(0,0,0,0.08);
--shadow-lg:   0 8px 30px rgba(0,0,0,0.12);
--shadow-focus: 0 0 0 3px rgba(67,160,71,0.25); /* Green focus ring */
```

---

### 1.6 Transitions

```css
--transition-fast:   0.15s ease;
--transition-base:   0.2s ease;
--transition-slow:   0.35s ease;
--transition-spring: cubic-bezier(0.34, 1.56, 0.64, 1); /* Hover lift */
```

---

## 2. Global Layout & Components

### 2.1 Site Header (`.site-header`)

**Sticky** — `position: sticky; top: 0; z-index: 100`  
**Height:** 64px desktop, 56px mobile  
**Background:** `var(--color-primary)` with subtle bottom shadow on scroll

```
┌──────────────────────────────────────────────────────────────────┐
│  🟢 FinCalc Pro         [Tools ▾]  [About]  [🌐 USD ▾]  [🌙]   │
└──────────────────────────────────────────────────────────────────┘
```

**Left:** Logo — SVG icon + "FinCalc Pro" wordmark. Logo links to `/index.html`.  
**Center (desktop):** Navigation links — `Tools` (dropdown), `About`, `Privacy Policy`, `Contact`  
**Right:** Currency selector dropdown + Dark/Light mode toggle button

**Mobile:** Hamburger menu (☰) replaces center nav. Tapping opens fullscreen slide-in menu.  
**Logo text:** `FinCalc Pro` — white, `--font-bold`, 20px

**Tools Mega Dropdown (desktop only):**
```
┌──────────────────────────────────────────────────────┐
│  🔵 Basic          🟢 Investment    🟡 Loan           │
│  Tip Calculator    Compound Int.    EMI Calculator     │
│  Sales Tax         Investment       Mortgage           │
│  Discount          Savings          Auto Loan          │
│  Percentage        Retirement       Personal Loan      │
│  Simple Interest   401K             Student Loan       │
│  VAT               ROI              Credit Card        │
│  Salary            Break Even       Amortization       │
│                                                        │
│  🔴 Mortgage       🟠 Tax           🟣 Other           │
│  Mortgage Calc     Income Tax       Currency Conv.     │
│  Mortgage Payoff   Take Home Pay    Debt Payoff        │
│                    Self Emp. Tax    Interest Rate      │
│                    Capital Gains    Inflation Calc     │
└──────────────────────────────────────────────────────┘
```

**Currency Selector (in header):**
- Dropdown with flag emoji + currency code
- Selecting a currency sets `window.SELECTED_CURRENCY` and triggers `updateAllCurrencyDisplays()`
- Persisted to `localStorage` key `fc_currency`
- Default: USD `$`

---

### 2.2 Site Footer (`.site-footer`)

**Background:** `var(--color-footer-bg)` (`#1A1A2E` — deep navy)  
**Text:** `var(--color-footer-text)`

```
┌──────────────────────────────────────────────────────────────────┐
│  🟢 FinCalc Pro                                                   │
│  Free online finance calculators — precise, fast, no signup.     │
│                                                                   │
│  TOOLS              COMPANY           LEGAL                       │
│  All Calculators    About Us          Privacy Policy              │
│  Basic Tools        Contact           Terms of Use                │
│  Investment Tools   Advertise         Cookie Policy               │
│  Loan Tools                                                       │
│  Tax Tools                                                        │
│  Mortgage Tools                                                   │
│                                                                   │
│  ──────────────────────────────────────────────────────────────  │
│  © 2026 FinCalc Pro · All calculations are estimates only         │
│  Not financial advice · Built with ❤️ for everyone               │
└──────────────────────────────────────────────────────────────────┘
```

---

### 2.3 Component: Calculator Card (`.calculator-card`)

Used on tool pages to wrap the entire input + result area.

```css
.calculator-card {
  background: var(--color-card);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-card);
  padding: var(--space-8);
  border: 1px solid var(--color-border);
}
```

---

### 2.4 Component: Input Group (`.input-group`)

**Every input must have a paired range slider.** They sync in real-time via `oninput`.

```
┌──────────────────────────────────────────────┐
│  Loan Amount                    [💰 USD ▾]   │
│  ┌──────────────────────────────────────┐    │
│  │  $ 500,000                           │    │
│  └──────────────────────────────────────┘    │
│  ●────────────────────────────○              │
│  $10K                               $5M      │
└──────────────────────────────────────────────┘
```

```css
/* Input field */
.input-group input[type="number"] {
  width: 100%;
  padding: 12px 16px;
  font-size: var(--text-lg);
  font-weight: var(--font-medium);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-card);
  color: var(--color-text);
  font-variant-numeric: tabular-nums;
  transition: border-color var(--transition-fast);
}

.input-group input[type="number"]:focus {
  border-color: var(--color-border-focus);
  box-shadow: var(--shadow-focus);
  outline: none;
}

/* Range slider — custom styled */
.input-group input[type="range"] {
  width: 100%;
  height: 6px;
  accent-color: var(--color-accent);
  cursor: pointer;
}
```

**Currency prefix inside input:**  
When a currency field is active, show currency symbol as an inline prefix badge inside the input, not as a separate element.

---

### 2.5 Component: Result Cards Grid (`.result-cards`)

3-column grid on desktop, 1-column on mobile.

```
┌─────────────────┬──────────────────┬─────────────────┐
│  Monthly EMI    │  Total Interest  │  Total Payment  │
│  ──────────     │  ──────────      │  ──────────     │
│  $10,234        │  $114,040        │  $614,040       │
│  [PRIMARY]      │  [DANGER]        │  [NEUTRAL]      │
└─────────────────┴──────────────────┴─────────────────┘
```

**Primary card:** `background: var(--color-accent)` — white text, large number  
**Danger card:** `background: var(--color-danger-light)` — red number text  
**Neutral card:** `background: var(--color-surface)` — standard text color  

```css
.result-card {
  padding: var(--space-6);
  border-radius: var(--radius-card);
  text-align: center;
}
.result-card .result-label {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  opacity: 0.8;
}
.result-card .result-value {
  font-size: var(--text-result);
  font-weight: var(--font-bold);
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
  margin-top: var(--space-2);
}
.result-card.primary {
  background: var(--color-accent);
  color: white;
}
.result-card.danger { background: var(--color-danger-light); }
.result-card.danger .result-value { color: var(--color-danger); }
```

---

### 2.6 Component: Ad Slot (`.ad-slot`)

```css
.ad-slot {
  width: 100%;
  min-height: 90px;
  background: var(--color-surface);
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: var(--space-8) 0;
  overflow: hidden;
}
/* Remove dashed border once AdSense fills the slot */
.ad-slot:has(ins.adsbygoogle[data-ad-status="filled"]) {
  border: none;
  background: transparent;
}
```

---

### 2.7 Component: FAQ Accordion (`.faq-item`)

Uses native `<details>` + `<summary>` for SEO-friendly expansion.

```css
.faq-item {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  margin-bottom: var(--space-3);
  overflow: hidden;
}
.faq-item summary {
  padding: var(--space-4) var(--space-5);
  font-weight: var(--font-semibold);
  cursor: pointer;
  list-style: none;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--color-card);
  color: var(--color-text);
}
.faq-item summary::after {
  content: '+';
  font-size: var(--text-xl);
  color: var(--color-accent);
  transition: transform var(--transition-base);
}
.faq-item[open] summary::after {
  transform: rotate(45deg);
}
.faq-item .faq-answer {
  padding: var(--space-4) var(--space-5);
  background: var(--color-surface);
  color: var(--color-text-secondary);
  line-height: 1.7;
  border-top: 1px solid var(--color-border);
}
```

---

### 2.8 Component: Related Tool Card (`.tool-card`)

```css
.tool-card {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-5);
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  text-decoration: none;
  color: var(--color-text);
  transition: transform var(--transition-spring), box-shadow var(--transition-base),
              border-color var(--transition-base);
}
.tool-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-lg);
  border-color: var(--color-accent);
}
.tool-card .tool-icon {
  font-size: 2rem;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-accent-light);
  border-radius: var(--radius-md);
  flex-shrink: 0;
}
```

---

### 2.9 Component: Toast Notification (`.toast`)

For copy-to-clipboard, calculation saved, subscription success.

```css
.toast {
  position: fixed;
  bottom: var(--space-6);
  right: var(--space-6);
  padding: var(--space-4) var(--space-6);
  background: var(--color-primary);
  color: white;
  border-radius: var(--radius-md);
  font-weight: var(--font-semibold);
  box-shadow: var(--shadow-lg);
  z-index: 9999;
  transform: translateY(100px);
  opacity: 0;
  transition: all var(--transition-slow);
}
.toast.show {
  transform: translateY(0);
  opacity: 1;
}
```

---

### 2.10 Component: Currency Selector (`.currency-selector`)

Used in header AND on each tool's input fields.

```html
<div class="currency-selector">
  <button class="currency-btn" id="currencyToggle">
    <span class="currency-flag">🇺🇸</span>
    <span class="currency-code">USD</span>
    <span class="currency-symbol">$</span>
    <svg class="chevron">...</svg>
  </button>
  <div class="currency-dropdown" id="currencyDropdown">
    <input type="search" class="currency-search" placeholder="Search currency...">
    <div class="currency-list">
      <!-- Populated by JS from SUPPORTED_CURRENCIES -->
    </div>
  </div>
</div>
```

---

## 3. Page Inventory

| # | File | Type | Notes |
|---|---|---|---|
| 1 | `index.html` | Homepage | All 30 tools listed |
| 2 | `about.html` | Static | AdSense requirement |
| 3 | `privacy-policy.html` | Static | AdSense requirement |
| 4 | `contact.html` | Static | AdSense requirement, form to backend |
| 5 | `tools/tip-calculator.html` | Tool | Tier 1 |
| 6 | `tools/sales-tax-calculator.html` | Tool | Tier 1 |
| 7 | `tools/discount-calculator.html` | Tool | Tier 1 |
| 8 | `tools/percentage-calculator.html` | Tool | Tier 1 |
| 9 | `tools/simple-interest-calculator.html` | Tool | Tier 1 |
| 10 | `tools/vat-calculator.html` | Tool | Tier 1 |
| 11 | `tools/salary-calculator.html` | Tool | Tier 1 |
| 12 | `tools/loan-emi-calculator.html` | Tool | Tier 2 |
| 13 | `tools/compound-interest-calculator.html` | Tool | Tier 2 |
| 14 | `tools/investment-calculator.html` | Tool | Tier 2 |
| 15 | `tools/savings-calculator.html` | Tool | Tier 2 |
| 16 | `tools/retirement-calculator.html` | Tool | Tier 2 |
| 17 | `tools/401k-calculator.html` | Tool | Tier 2 |
| 18 | `tools/roi-calculator.html` | Tool | Tier 2 |
| 19 | `tools/break-even-calculator.html` | Tool | Tier 2 |
| 20 | `tools/auto-loan-calculator.html` | Tool | Tier 3 |
| 21 | `tools/personal-loan-calculator.html` | Tool | Tier 3 |
| 22 | `tools/student-loan-calculator.html` | Tool | Tier 3 |
| 23 | `tools/credit-card-payoff-calculator.html` | Tool | Tier 3 |
| 24 | `tools/mortgage-payoff-calculator.html` | Tool | Tier 3 |
| 25 | `tools/amortization-calculator.html` | Tool | Tier 3 |
| 26 | `tools/mortgage-calculator.html` | Tool | Tier 3 — Most Important |
| 27 | `tools/income-tax-calculator.html` | Tool | Tier 4 |
| 28 | `tools/take-home-pay-calculator.html` | Tool | Tier 4 |
| 29 | `tools/self-employment-tax-calculator.html` | Tool | Tier 4 |
| 30 | `tools/capital-gains-tax-calculator.html` | Tool | Tier 4 |
| 31 | `tools/currency-converter.html` | Tool | Tier 4, API-powered |
| 32 | `tools/debt-payoff-calculator.html` | Tool | Tier 4 |
| 33 | `tools/interest-rate-calculator.html` | Tool | Tier 4 |
| 34 | `tools/inflation-calculator.html` | Tool | Tier 4, API-powered |
| 35 | `admin/index.html` | Admin | Login page |
| 36 | `admin/dashboard.html` | Admin | Analytics dashboard |

---

## 4. Homepage — `index.html`

### 4.1 Page Structure

```
[HEAD]
  - Title: "Free Finance Calculators — Mortgage, Loan, Tax & More | FinCalc Pro"
  - Meta description: "30 free online finance calculators. Calculate mortgage payments,
    loan EMI, income tax, investment returns & more. Instant results, no signup needed."
  - Canonical: https://yourdomain.com/
  - OG tags, WebSite schema

[BODY]
  1. HEADER (sticky)
  2. HERO SECTION
  3. CATEGORY FILTER PILLS
  4. TOOLS GRID (30 cards)
  5. AD SLOT (between grid sections)
  6. WHY FINCALC PRO SECTION
  7. POPULAR TOOLS SECTION (Top 5 by traffic)
  8. NEWSLETTER SIGNUP SECTION
  9. FOOTER
```

---

### 4.2 Hero Section

```
┌──────────────────────────────────────────────────────────────────┐
│                                                                  │
│   Free Finance Calculators                                       │
│   Built for Clarity, Not Complexity                              │
│                                                                  │
│   30 free tools — loan, mortgage, tax, investment.               │
│   Instant results. No signup. No ads blocking your answer.       │
│                                                                  │
│   [🔍 Search calculators...]                                     │
│                                                                  │
│   ──────────────────────────────────────────────────────         │
│   30 Free Tools    •    0 Signup Required    •    100% Free      │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

**Background:** Subtle diagonal lines pattern (CSS only — `background-image: repeating-linear-gradient(...)`) over `var(--color-primary)` — no images.  
**Search bar:** Full-width on mobile, 600px max on desktop. Real-time JS filter on the tools grid below.  
**Stats row:** Counter-animated on first scroll into view.

---

### 4.3 Category Filter Pills

Sticky below hero on scroll. Tabs filter the tool grid.

```
[All (30)]  [Basic (7)]  [Investment (8)]  [Loan (7)]  [Mortgage (3)]  [Tax (5)]
```

**Active state:** `background: var(--color-accent)`, white text  
**Inactive:** `background: var(--color-card)`, border  

---

### 4.4 Tools Grid

**Layout:** 3 columns (desktop) → 2 columns (tablet) → 1 column (mobile)  
**Each card:**

```
┌──────────────────────────────────────┐
│  🏦                    [LOAN] pill   │
│                                      │
│  Loan EMI Calculator                 │
│  Calculate monthly EMI for any       │
│  loan. Includes amortization table.  │
│                                      │
│  600K+ searches/mo  •  $3.50 CPC    │
│                                      │
│  [Calculate Now →]                   │
└──────────────────────────────────────┘
```

**CPC and search volume** are internal data — **DO NOT show on the live homepage**. Only the tool icon, name, short description, and CTA button are visible to users.

```css
.home-tool-card {
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  transition: transform var(--transition-spring), box-shadow var(--transition-base);
  position: relative;
  overflow: hidden;
}
.home-tool-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}
/* Accent left border on hover */
.home-tool-card::before {
  content: '';
  position: absolute;
  left: 0; top: 0; bottom: 0;
  width: 4px;
  background: var(--color-accent);
  transform: scaleY(0);
  transition: transform var(--transition-base);
}
.home-tool-card:hover::before { transform: scaleY(1); }

.home-tool-card .category-pill {
  display: inline-block;
  padding: 2px 10px;
  border-radius: var(--radius-pill);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
/* Category colors */
.pill-basic      { background: #E3F2FD; color: #1565C0; }
.pill-investment { background: #E8F5E9; color: #2E7D32; }
.pill-loan       { background: #FFF3E0; color: #E65100; }
.pill-mortgage   { background: #F3E5F5; color: #6A1B9A; }
.pill-tax        { background: #FCE4EC; color: #B71C1C; }
```

---

### 4.5 Homepage JSON-LD Schema

```json
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "FinCalc Pro",
  "url": "https://yourdomain.com",
  "description": "30 free online finance calculators",
  "potentialAction": {
    "@type": "SearchAction",
    "target": "https://yourdomain.com/?q={search_term_string}",
    "query-input": "required name=search_term_string"
  }
}
```

---

## 5. Tool Page Template — Every Calculator

### 5.1 Full HTML Structure (Required for ALL 30 Pages)

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  
  <!-- Page Identity Config — CHANGE THESE PER PAGE -->
  <script>
    window.TOOL_ID      = 'loan-emi-calculator';
    window.BACKEND_URL  = 'https://your-backend.railway.app';
    window.PAGE_TITLE   = 'Free Loan EMI Calculator';
  </script>
  
  <!-- SEO — CHANGE THESE PER PAGE -->
  <title>Free Loan EMI Calculator | Calculate Monthly EMI Instantly | FinCalc Pro</title>
  <meta name="description" content="Free EMI calculator — enter loan amount, interest rate & tenure for instant EMI. Includes amortization table and pie chart. No signup needed.">
  <link rel="canonical" href="https://yourdomain.com/tools/loan-emi-calculator">
  
  <!-- Open Graph -->
  <meta property="og:title"       content="Free Loan EMI Calculator | FinCalc Pro">
  <meta property="og:description" content="Calculate monthly EMI instantly — free, no signup.">
  <meta property="og:image"       content="https://yourdomain.com/assets/images/og-image.png">
  <meta property="og:url"         content="https://yourdomain.com/tools/loan-emi-calculator">
  <meta property="og:type"        content="website">
  
  <!-- Twitter Card -->
  <meta name="twitter:card"        content="summary_large_image">
  <meta name="twitter:title"       content="Free Loan EMI Calculator | FinCalc Pro">
  <meta name="twitter:description" content="Calculate monthly EMI instantly.">
  <meta name="twitter:image"       content="https://yourdomain.com/assets/images/og-image.png">
  
  <!-- Schema: WebApplication -->
  <script type="application/ld+json">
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
  </script>
  
  <!-- Schema: FAQPage -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "What is EMI?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "EMI (Equated Monthly Installment) is a fixed monthly payment made to a lender to repay a loan over a set period."
        }
      }
      // ... 5 more Q&As
    ]
  }
  </script>
  
  <link rel="stylesheet" href="../css/style.css">
  <link rel="stylesheet" href="../css/tool.css">
  <link rel="icon" href="../assets/images/favicon.ico">
</head>

<body>

  <!-- 1. STICKY HEADER -->
  <header class="site-header" id="siteHeader">
    <!-- Logo, nav, currency selector, dark mode toggle -->
  </header>

  <!-- 2. BREADCRUMB -->
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <ol>
      <li><a href="../index.html">Home</a></li>
      <li><span aria-current="page">Loan EMI Calculator</span></li>
    </ol>
  </nav>

  <main class="tool-main">

    <!-- 3. PAGE HERO -->
    <section class="tool-hero">
      <div class="container">
        <span class="tool-category-badge">Loan Calculator</span>
        <h1>Free Loan EMI Calculator</h1>
        <p class="tool-subtitle">Enter your loan details below for instant EMI calculation with full amortization breakdown.</p>
        <div class="tool-meta">
          <span>⚡ Real-time results</span>
          <span>📊 Chart & table included</span>
          <span>🔒 No signup needed</span>
        </div>
      </div>
    </section>

    <div class="container tool-layout">

      <!-- LEFT COLUMN: CALCULATOR + RESULTS -->
      <div class="tool-primary">

        <!-- 4. AD SLOT 1 — Above fold -->
        <div class="ad-slot ad-top" aria-label="Advertisement">
          <ins class="adsbygoogle"
               style="display:block"
               data-ad-client="ca-pub-XXXXXXXXXX"
               data-ad-slot="XXXXXXXXXX"
               data-ad-format="auto"
               data-full-width-responsive="true"></ins>
        </div>

        <!-- 5. CALCULATOR CARD -->
        <section class="calculator-card" id="calculator">
          <div class="calculator-header">
            <h2>Calculator</h2>
            <div class="calculator-actions">
              <select class="currency-select" id="currencySelect" aria-label="Select currency">
                <!-- Populated by currency.js -->
              </select>
              <button class="btn-icon" id="resetBtn" title="Reset to defaults" aria-label="Reset">
                ↺
              </button>
            </div>
          </div>

          <div class="inputs-grid">
            <!-- INPUT GROUP 1 -->
            <div class="input-group">
              <label for="principal">Loan Amount</label>
              <div class="input-with-prefix">
                <span class="input-prefix currency-symbol">$</span>
                <input type="number" id="principal" value="500000" min="1000" max="50000000"
                       step="1000" oninput="syncSlider(this,'principalSlider'); calculate()">
              </div>
              <input type="range" id="principalSlider" min="1000" max="5000000" step="1000" value="500000"
                     oninput="syncInput(this,'principal'); calculate()">
              <div class="slider-labels"><span>$1K</span><span>$5M</span></div>
            </div>

            <!-- INPUT GROUP 2 -->
            <div class="input-group">
              <label for="rate">Annual Interest Rate</label>
              <div class="input-with-suffix">
                <input type="number" id="rate" value="8.5" min="0.1" max="30" step="0.1"
                       oninput="syncSlider(this,'rateSlider'); calculate()">
                <span class="input-suffix">%</span>
              </div>
              <input type="range" id="rateSlider" min="0.1" max="30" step="0.1" value="8.5"
                     oninput="syncInput(this,'rate'); calculate()">
              <div class="slider-labels"><span>0.1%</span><span>30%</span></div>
            </div>

            <!-- INPUT GROUP 3 -->
            <div class="input-group">
              <label for="tenure">Loan Tenure</label>
              <div class="input-with-suffix">
                <input type="number" id="tenure" value="60" min="1" max="360"
                       oninput="syncSlider(this,'tenureSlider'); calculate()">
                <select id="tenureUnit" onchange="calculate()">
                  <option value="months" selected>Months</option>
                  <option value="years">Years</option>
                </select>
              </div>
              <input type="range" id="tenureSlider" min="1" max="360" step="1" value="60"
                     oninput="syncInput(this,'tenure'); calculate()">
              <div class="slider-labels"><span>1 month</span><span>30 years</span></div>
            </div>
          </div>
        </section>

        <!-- 6. RESULT CARDS -->
        <section class="results-section" id="results" aria-live="polite" aria-label="Calculation results">
          <div class="result-cards" id="resultCards">
            <div class="result-card primary">
              <div class="result-label">Monthly EMI</div>
              <div class="result-value" id="emiResult">$10,234</div>
            </div>
            <div class="result-card danger">
              <div class="result-label">Total Interest</div>
              <div class="result-value" id="interestResult">$114,040</div>
            </div>
            <div class="result-card neutral">
              <div class="result-label">Total Payment</div>
              <div class="result-value" id="totalResult">$614,040</div>
            </div>
          </div>
          <!-- Action row below results -->
          <div class="result-actions">
            <button class="btn btn-outline" onclick="copyResults()">📋 Copy Results</button>
            <button class="btn btn-outline" onclick="shareCalculation()">🔗 Share Link</button>
            <button class="btn btn-outline" onclick="downloadPDF()">⬇️ Download PDF</button>
          </div>
        </section>

        <!-- 7. CHART -->
        <section class="chart-section">
          <h2>Payment Breakdown</h2>
          <div class="chart-wrapper">
            <canvas id="mainChart" width="400" height="300" aria-label="Loan breakdown pie chart"></canvas>
          </div>
        </section>

        <!-- 8. AD SLOT 2 — In-article (HIGHEST CTR) -->
        <div class="ad-slot ad-middle" aria-label="Advertisement">
          <ins class="adsbygoogle" ...></ins>
        </div>

        <!-- 9. AMORTIZATION TABLE -->
        <section class="table-section">
          <div class="table-header">
            <h2>Amortization Schedule</h2>
            <button class="btn btn-sm" onclick="downloadCSV()">⬇️ Download CSV</button>
          </div>
          <div class="table-wrapper">
            <table class="amortization-table" id="amortizationTable">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>EMI</th>
                  <th>Principal</th>
                  <th>Interest</th>
                  <th>Balance</th>
                </tr>
              </thead>
              <tbody id="amortizationBody">
                <!-- Populated by JS -->
              </tbody>
            </table>
          </div>
          <button class="btn btn-outline show-more-btn" id="showAllRows" onclick="toggleFullTable()">
            Show All 60 Rows ▼
          </button>
        </section>

        <!-- 10. HOW TO USE -->
        <section class="how-to-section">
          <h2>How to Use This Loan EMI Calculator</h2>
          <ol class="how-to-steps">
            <li>
              <span class="step-number">1</span>
              <div>
                <strong>Enter your loan amount</strong>
                <p>Type the total loan amount or drag the slider. Supports any currency via the dropdown.</p>
              </div>
            </li>
            <li>
              <span class="step-number">2</span>
              <div>
                <strong>Set the interest rate</strong>
                <p>Enter your lender's annual interest rate. Typical personal loan rates are 8–15%.</p>
              </div>
            </li>
            <li>
              <span class="step-number">3</span>
              <div>
                <strong>Choose the tenure</strong>
                <p>Select months or years. Longer tenure = lower EMI but more total interest.</p>
              </div>
            </li>
            <li>
              <span class="step-number">4</span>
              <div>
                <strong>Read your results instantly</strong>
                <p>Your EMI, total interest, and full amortization table update in real time.</p>
              </div>
            </li>
          </ol>
        </section>

        <!-- 11. ABOUT SECTION (400–500 words) -->
        <section class="about-section">
          <h2>About This Loan EMI Calculator</h2>
          <p><!-- 400–500 words of original content about the tool --></p>
        </section>

        <!-- 12. FAQ -->
        <section class="faq-section">
          <h2>Frequently Asked Questions</h2>
          <div class="faq-list">
            <details class="faq-item">
              <summary>What is EMI?</summary>
              <div class="faq-answer"><p>...</p></div>
            </details>
            <!-- 5 more <details> items -->
          </div>
        </section>

        <!-- 13. RELATED TOOLS -->
        <section class="related-tools-section">
          <h2>Related Calculators</h2>
          <div class="related-tools-grid" id="relatedToolsGrid">
            <!-- Populated by JS from backend or hardcoded -->
          </div>
        </section>

        <!-- 14. AD SLOT 3 — Before footer -->
        <div class="ad-slot ad-bottom" aria-label="Advertisement">
          <ins class="adsbygoogle" ...></ins>
        </div>

      </div><!-- /tool-primary -->

    </div><!-- /tool-layout -->
  </main>

  <!-- 15. FOOTER -->
  <footer class="site-footer">
    <!-- Links + copyright -->
  </footer>

  <!-- 16. STICKY MOBILE FOOTER AD -->
  <div class="sticky-mobile-ad" id="stickyMobileAd">
    <button class="sticky-ad-close" onclick="this.parentElement.style.display='none'" aria-label="Close ad">✕</button>
    <ins class="adsbygoogle"
         style="display:inline-block;width:320px;height:50px"
         data-ad-client="ca-pub-XXXXXXXXXX"
         data-ad-slot="XXXXXXXXXX"></ins>
  </div>

  <!-- SCRIPTS — Bottom of body -->
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4/dist/chart.umd.min.js"></script>
  <script src="../js/utils.js"></script>
  <script src="../js/currency.js"></script>
  <script src="../js/analytics.js"></script>
  <script src="../js/theme.js"></script>
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"
          data-ad-client="ca-pub-XXXXXXXXXX"></script>
  <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>

  <!-- CALCULATOR LOGIC (inline per page) -->
  <script>
    // Tool-specific logic here (see Section 6 for each tool)
  </script>

</body>
</html>
```

---

### 5.2 Tool Page Layout — Two Layouts Depending on Tool

**Layout A — Full Width** (tools without sidebar): 100% width, max 900px centered. Used for: Tip, Sales Tax, Discount, Percentage, Salary, VAT, Simple Interest, Inflation, Currency.

**Layout B — With Right Sidebar** (complex tools): Left column 65% + Right sidebar 35%. Used for: Mortgage, Retirement, Income Tax, Debt Payoff, 401K, Investment.

```
Layout B:
┌────────────────────────────────┬────────────────────┐
│  CALCULATOR + RESULTS          │  SUMMARY SIDEBAR   │
│  CHART                         │  ──────────────    │
│  AD SLOT 2                     │  Key Numbers       │
│  TABLE                         │  ──────────────    │
│  HOW TO / ABOUT / FAQ          │  TIPS BOX          │
│                                │  ──────────────    │
│                                │  RELATED TOOLS     │
└────────────────────────────────┴────────────────────┘
```

On tablet/mobile, sidebar collapses below the main column.

---

### 5.3 Table Styles (`.amortization-table`)

```css
.amortization-table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
  font-variant-numeric: tabular-nums;
}
.amortization-table th {
  background: var(--color-primary);
  color: white;
  padding: var(--space-3) var(--space-4);
  text-align: right;
  font-weight: var(--font-semibold);
}
.amortization-table th:first-child { text-align: left; }
.amortization-table td {
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--color-border);
  text-align: right;
  color: var(--color-text-secondary);
}
.amortization-table td:first-child { text-align: left; color: var(--color-muted); }
.amortization-table tr:hover td { background: var(--color-accent-light); }
.amortization-table .interest-cell { color: var(--color-danger); font-weight: var(--font-medium); }
.amortization-table .principal-cell { color: var(--color-accent); font-weight: var(--font-medium); }
/* Show only first 12 rows by default — "Show All" button toggles the rest */
.amortization-table tr.hidden-row { display: none; }
.amortization-table.show-all tr.hidden-row { display: table-row; }
```

---

## 6. All 30 Calculator Pages — Individual Specs

### Tool #1 — Tip Calculator (`tip-calculator.html`)

**Title:** `Free Tip Calculator — Split Bill & Calculate Tip | FinCalc Pro`  
**H1:** `Free Tip Calculator`  
**Category:** Basic | **Chart:** Horizontal bar chart (per-person breakdown)  
**Layout:** A (full width)  
**Currency support:** Yes — prefix symbol

**Inputs:**
| Input | Type | Default | Range | Label |
|---|---|---|---|---|
| Bill Amount | number + slider | 50 | 1–10,000 | Bill Total |
| Tip % | number + slider | 18 | 0–50 | Tip Percentage |
| Split | number | 1 | 1–20 | Number of People |
| Rounding | select | — | No Rounding / Round Up / Round Down | Round Tip |

**Results:**
| Card | Label | Color |
|---|---|---|
| Primary | Tip Amount | Accent (green) |
| Secondary | Total Bill | Neutral |
| Third | Per Person | Accent-light |

**Additional Row:** Show per-person tip amount + per-person total — both in selected currency.

**Tip Percentage Quick Buttons:** `[10%] [15%] [18%] [20%] [25%] [30%]` — clicking sets the slider

**Formula:**
```javascript
function calculateTip(bill, tipPercent, people, rounding) {
  let tip = bill * (tipPercent / 100);
  if (rounding === 'up')   tip = Math.ceil(tip);
  if (rounding === 'down') tip = Math.floor(tip);
  const total      = bill + tip;
  const perPerson  = total / people;
  const tipPerPerson = tip / people;
  return { tip, total, perPerson, tipPerPerson };
}
```

**Chart:** Horizontal stacked bar — Bill Amount vs Tip Amount  
**Chart colors:** `#43A047` (bill) + `#FFA726` (tip)

**FAQs (6):** What is a good tip %, How is tip calculated, Should I tip on tax, Tip for takeout, How to split tip, International tipping customs

---

### Tool #2 — Sales Tax Calculator (`sales-tax-calculator.html`)

**Title:** `Free Sales Tax Calculator — Add or Remove Tax Instantly | FinCalc Pro`  
**H1:** `Free Sales Tax Calculator`  
**Category:** Basic | **Chart:** Pie chart (pre-tax vs tax)  
**Layout:** A

**Mode Toggle (tab switch):**
- `[Add Tax]` — Calculate price with tax added
- `[Remove Tax]` — Find pre-tax price from total

**Inputs:**
| Input | Default | Range |
|---|---|---|
| Price / Amount | 100 | 0.01–1,000,000 |
| Tax Rate (%) | 8.5 | 0–30 |

**Results:**
| Mode | Card 1 | Card 2 | Card 3 |
|---|---|---|---|
| Add Tax | Tax Amount | Total with Tax | Effective Rate % |
| Remove Tax | Pre-Tax Price | Tax Amount | Tax Rate Confirmed |

**Pre-filled US State Tax Rates Dropdown:**
```html
<select id="stateTax" onchange="setTaxRate()">
  <option value="">-- Select US State --</option>
  <option value="0">Oregon (0%)</option>
  <option value="4">New York (4%)</option>
  <option value="7.25">California (7.25%)</option>
  <!-- All 50 states + avg rate -->
</select>
```

**Formula:**
```javascript
// Add tax
const taxAmount = price * (rate / 100);
const totalWithTax = price + taxAmount;

// Remove tax (reverse)
const preTaxPrice = total / (1 + rate / 100);
const taxRemoved = total - preTaxPrice;
```

---

### Tool #3 — Discount Calculator (`discount-calculator.html`)

**Title:** `Free Discount Calculator — Calculate Sale Price & Savings | FinCalc Pro`  
**H1:** `Free Discount Calculator`  
**Category:** Basic | **Chart:** Pie — Original vs Savings  
**Layout:** A

**Mode Toggle:**
- `[% Off]` — Standard discount
- `[Sale Price]` — Work backwards from final price  
- `[Cashback]` — Cashback amount on purchase

**Inputs (% Off mode):**
| Input | Default | Range |
|---|---|---|
| Original Price | 200 | 0.01–100,000 |
| Discount % | 20 | 1–99 |

**Quick Discount Buttons:** `[5%] [10%] [15%] [20%] [25%] [30%] [40%] [50%]`

**Results:**
| Card | Label |
|---|---|
| Primary | Final Price (You Pay) |
| Danger | You Save |
| Neutral | Discount Amount |

**Extra info row:** Original Price + Discount Percentage confirmed  

**Formula:**
```javascript
const saving = price * (discount / 100);
const finalPrice = price - saving;
// Reverse:
const discount = ((original - salePrice) / original) * 100;
```

---

### Tool #4 — Percentage Calculator (`percentage-calculator.html`)

**Title:** `Free Percentage Calculator — 3 Ways to Calculate Percentages | FinCalc Pro`  
**H1:** `Free Percentage Calculator`  
**Category:** Basic | **Chart:** Bar chart for comparison mode  
**Layout:** A

**3 Mode Tabs (each is its own mini calculator):**

**Mode 1: "What is X% of Y?"**
- Inputs: Percentage (X), Number (Y)  
- Result: `X% of Y = [result]`

**Mode 2: "X is what % of Y?"**
- Inputs: Value (X), Total (Y)
- Result: `X is [result]% of Y`

**Mode 3: "% Change from X to Y"**
- Inputs: Original Value (X), New Value (Y)
- Result: `[+/-][result]%` — green if positive (increase), red if negative (decrease)

**All 3 modes show:** Step-by-step formula breakdown below result

**Formula:**
```javascript
// Mode 1
const result = (percent / 100) * number;
// Mode 2
const result = (value / total) * 100;
// Mode 3
const change = ((newVal - oldVal) / Math.abs(oldVal)) * 100;
```

---

### Tool #5 — Simple Interest Calculator (`simple-interest-calculator.html`)

**Title:** `Free Simple Interest Calculator — Calculate SI Instantly | FinCalc Pro`  
**H1:** `Free Simple Interest Calculator`  
**Category:** Basic | **Chart:** Bar chart — Principal vs SI vs Total  
**Layout:** A

**Inputs:**
| Input | Default | Range | Unit |
|---|---|---|---|
| Principal (P) | 10,000 | 100–10M | Currency |
| Interest Rate (R) | 5 | 0.1–50 | % per year |
| Time (T) | 2 | 0.1–30 | Years / Months toggle |

**Results:**
| Card | Label |
|---|---|
| Primary | Simple Interest Earned |
| Neutral | Total Amount (A = P + SI) |
| Accent | Effective Annual Yield % |

**Formula:**
```javascript
function simpleInterest(P, R, T) {
  const SI    = (P * R * T) / 100;
  const total = P + SI;
  const yield = (SI / P) * 100;
  return { SI, total, yieldPercent: yield };
}
```

**Chart:** 3-bar chart — Principal (green), Interest (orange), Total (blue-green)

---

### Tool #6 — VAT Calculator (`vat-calculator.html`)

**Title:** `Free VAT Calculator — Add or Remove VAT Instantly | FinCalc Pro`  
**H1:** `Free VAT Calculator`  
**Category:** Basic | **Chart:** Pie — Net vs VAT  
**Layout:** A

**Mode Toggle:**
- `[Add VAT]` — Exclusive (calculate tax on top)
- `[Remove VAT]` — Inclusive (extract tax from total)

**Pre-filled Country VAT Rates:**
```html
<select id="countryVAT" onchange="setVATRate()">
  <option value="20">🇬🇧 UK (20%)</option>
  <option value="20">🇫🇷 France (20%)</option>
  <option value="19">🇩🇪 Germany (19%)</option>
  <option value="22">🇮🇹 Italy (22%)</option>
  <option value="21">🇪🇸 Spain (21%)</option>
  <option value="15">🇸🇦 Saudi Arabia (15%)</option>
  <option value="10">🇦🇺 Australia (GST 10%)</option>
  <option value="5">🇦🇪 UAE (5%)</option>
  <option value="18">🇮🇳 India (GST avg 18%)</option>
  <option value="">Custom...</option>
</select>
```

**Formula:**
```javascript
// Add VAT
const vatAmount  = netAmount * (vatRate / 100);
const grossTotal = netAmount + vatAmount;
// Remove VAT
const netAmount  = grossTotal / (1 + vatRate / 100);
const vatAmount  = grossTotal - netAmount;
```

---

### Tool #7 — Salary Calculator (`salary-calculator.html`)

**Title:** `Free Salary Calculator — Convert Hourly, Daily, Monthly & Annual | FinCalc Pro`  
**H1:** `Free Salary Calculator`  
**Category:** Basic | **Chart:** Bar chart — all 5 pay periods side by side  
**Layout:** A

**Input Mode: Choose starting point:**
- Tab: Hourly | Daily | Weekly | Monthly | Annual

**Common Inputs:**
| Input | Default | Notes |
|---|---|---|
| Hours per week | 40 | 1–168 |
| Days per week | 5 | 1–7 |
| Weeks per year | 52 | 48–52 |
| Vacation days/year | 10 | 0–30 |

**Results Grid (all 5 at once):**
```
┌──────────┬──────────┬──────────┬──────────┬──────────┐
│ Hourly   │ Daily    │ Weekly   │ Monthly  │ Annual   │
│ $25.00   │ $200.00  │ $1,000   │ $4,333   │ $52,000  │
└──────────┴──────────┴──────────┴──────────┴──────────┘
```

**Formula:**
```javascript
function salaryConvert(amount, fromPeriod, hrsPerWeek, daysPerWeek, weeksPerYear) {
  // Convert to annual first
  const toAnnual = { hourly: hrsPerWeek * weeksPerYear, daily: daysPerWeek * weeksPerYear,
    weekly: weeksPerYear, monthly: 12, annual: 1 };
  const annual  = amount * toAnnual[fromPeriod];
  const hourly  = annual / (hrsPerWeek * weeksPerYear);
  const daily   = annual / (daysPerWeek * weeksPerYear);
  const weekly  = annual / weeksPerYear;
  const monthly = annual / 12;
  return { hourly, daily, weekly, monthly, annual };
}
```

---

### Tool #8 — Loan EMI Calculator (`loan-emi-calculator.html`)

*(Fully detailed in Section 5 template above)*

**Title:** `Free Loan EMI Calculator — Monthly EMI with Amortization Table | FinCalc Pro`  
**H1:** `Free Loan EMI Calculator`  
**Category:** Loan | **Chart:** Pie — Principal vs Total Interest  
**Layout:** B (with sidebar)  
**Table:** Full amortization schedule (12 rows visible, "Show All" toggle)  
**Extras:** Comparison mode — toggle between 3 loan tenures and compare EMIs side by side

**Formula:** (see PRD Section 10.5 — exact formula must be used)

---

### Tool #9 — Compound Interest Calculator (`compound-interest-calculator.html`)

**Title:** `Free Compound Interest Calculator — Watch Your Money Grow | FinCalc Pro`  
**H1:** `Free Compound Interest Calculator`  
**Category:** Investment | **Chart:** Line chart — balance over time  
**Layout:** B

**Inputs:**
| Input | Default | Range |
|---|---|---|
| Principal | 10,000 | 100–10M |
| Annual Rate | 8 | 0.1–50 |
| Time Period | 10 | 1–50 (years) |
| Compounding Frequency | Monthly | Daily / Weekly / Monthly / Quarterly / Semi-annually / Annually |
| Monthly Contribution | 0 | 0–100K |

**Results:**
| Card | Label |
|---|---|
| Primary | Future Value |
| Accent | Total Interest Earned |
| Neutral | Total Contributions |

**Formula:**
```javascript
function compoundInterest(P, r, n, t, monthlyContrib = 0) {
  // n = compounds per year
  const FV_lump = P * Math.pow(1 + r / n, n * t);
  // Future value of recurring monthly payments
  const monthly_r = r / 12;
  const months = t * 12;
  const FV_contrib = monthlyContrib > 0
    ? monthlyContrib * ((Math.pow(1 + monthly_r, months) - 1) / monthly_r)
    : 0;
  const totalFV           = FV_lump + FV_contrib;
  const totalContributions = P + (monthlyContrib * months);
  const interestEarned    = totalFV - totalContributions;
  return { totalFV, totalContributions, interestEarned };
}
```

**Chart:** Multi-line — Contributions (green) vs Interest (orange) stacked area over years  
**Chart shows year-by-year balance data points.**

---

### Tool #10 — Investment Calculator (`investment-calculator.html`)

**Title:** `Free Investment Calculator — Calculate Investment Returns | FinCalc Pro`  
**H1:** `Free Investment Calculator`  
**Category:** Investment | **Chart:** Stacked area — contributions vs growth  
**Layout:** B

**Inputs:** Initial Investment, Monthly Addition, Expected Return %, Investment Period (years), Inflation Rate % (optional)

**Results:** Future Value (Nominal), Future Value (Inflation-Adjusted), Total Contributions, Total Growth

**Inflation Toggle:** `[Inflation-adjusted ON/OFF]` — toggle switch  
**Chart:** Year-by-year stacked bar — contributions vs interest

---

### Tool #11 — Savings Calculator (`savings-calculator.html`)

**Title:** `Free Savings Calculator — How Much Will I Save? | FinCalc Pro`  
**H1:** `Free Savings Calculator`  
**Category:** Investment | **Chart:** Line chart  
**Layout:** A

**Two modes:**
- **Forward:** "How much will I save?" — inputs: current savings, monthly deposit, interest rate, years
- **Reverse (Goal Mode):** "How much do I need to save monthly to reach my goal?" — inputs: savings goal, current savings, interest rate, years

**Chart:** Milestone markers at 25%, 50%, 75%, 100% of goal

---

### Tool #12 — Retirement Calculator (`retirement-calculator.html`)

**Title:** `Free Retirement Calculator — How Much Do I Need to Retire? | FinCalc Pro`  
**H1:** `Free Retirement Calculator`  
**Category:** Investment | **Chart:** Stacked area — retirement corpus vs annual withdrawal  
**Layout:** B (sidebar shows retirement readiness score)

**Inputs:**
| Input | Default | Notes |
|---|---|---|
| Current Age | 30 | 18–65 |
| Retirement Age | 65 | 50–80 |
| Life Expectancy | 85 | 70–100 |
| Current Savings | 50,000 | — |
| Monthly Contribution | 500 | — |
| Expected Return (pre-retirement) | 8% | — |
| Expected Return (post-retirement) | 5% | — |
| Annual Expenses in Retirement | 60,000 | — |
| Inflation Rate | 3% | — |
| Social Security / Pension Income | 0 | Monthly |

**Results:** Retirement Corpus Needed, Projected Corpus, Monthly Income in Retirement, Years of Funding, Shortfall/Surplus  
**4% Rule:** Auto-calculate and display safe withdrawal based on 4% rule

---

### Tool #13 — 401K Calculator (`401k-calculator.html`)

**Title:** `Free 401K Calculator — Maximize Your 401K Returns | FinCalc Pro`  
**H1:** `Free 401K Calculator`  
**Category:** Investment | **Chart:** Stacked bar — employee + employer contributions + growth  
**Layout:** B

**Inputs:** Current age, Retirement age, Current 401K balance, Annual salary, Employee contribution %, Employer match %, Employer match cap %, Expected annual return

**Key Feature:** Visual employer match gauge — shows if user is capturing full employer match  
**Comparison:** Pre-tax (Traditional) vs Post-tax (Roth) comparison table

---

### Tool #14 — ROI Calculator (`roi-calculator.html`)

**Title:** `Free ROI Calculator — Calculate Return on Investment | FinCalc Pro`  
**H1:** `Free ROI Calculator`  
**Category:** Investment | **Chart:** Bar — initial investment vs final value  
**Layout:** A

**Mode Toggle:** Simple ROI | Annualized ROI

**Inputs:** Initial Investment, Final Value (or Net Profit), Investment Period (years, for annualized)

**Results:** ROI %, Net Profit/Loss, Annualized ROI % (if period given)

**Color logic:** Green result card if profit, Red if loss

**Formula:**
```javascript
const roi = ((finalValue - initialInvestment) / initialInvestment) * 100;
// Annualized
const annualizedROI = (Math.pow(finalValue / initialInvestment, 1 / years) - 1) * 100;
```

---

### Tool #15 — Break Even Calculator (`break-even-calculator.html`)

**Title:** `Free Break Even Calculator — Find Your Break Even Point | FinCalc Pro`  
**H1:** `Free Break Even Calculator`  
**Category:** Investment | **Chart:** Line chart — revenue vs costs  
**Layout:** B

**Inputs:** Fixed Costs, Variable Cost per Unit, Selling Price per Unit, Units Sold (optional for profit projection)

**Results:** Break Even Units, Break Even Revenue, Profit/Loss at entered units  
**Chart:** Revenue line vs Total Cost line — intersection point highlighted with annotation

---

### Tool #16 — Auto Loan Calculator (`auto-loan-calculator.html`)

**Title:** `Free Auto Loan Calculator — Monthly Car Payment Calculator | FinCalc Pro`  
**H1:** `Free Auto Loan Calculator`  
**Category:** Loan | **Chart:** Pie — Principal vs Interest  
**Layout:** B

**Inputs:** Vehicle Price, Down Payment, Trade-in Value, Loan Term, Interest Rate, Sales Tax Rate, Fees (registration, doc fee)

**Results:** Monthly Payment, Total Interest, Total Cost of Car, Effective APR  
**Comparison Tab:** Lease vs Buy — side-by-side monthly cost  
**Amortization table:** Yes (12-row preview)

---

### Tool #17 — Personal Loan Calculator (`personal-loan-calculator.html`)

**Title:** `Free Personal Loan Calculator — Monthly Payment & APR | FinCalc Pro`  
**H1:** `Free Personal Loan Calculator`  
**Category:** Loan | **Chart:** Pie  
**Layout:** A

**Inputs:** Loan Amount, Annual Interest Rate (APR), Loan Term, Origination Fee %

**Note:** APR includes origination fee for true cost comparison  
**Amortization table:** Yes

---

### Tool #18 — Student Loan Calculator (`student-loan-calculator.html`)

**Title:** `Free Student Loan Calculator — Monthly Payment & Payoff | FinCalc Pro`  
**H1:** `Free Student Loan Calculator`  
**Category:** Loan | **Chart:** Line — balance over time  
**Layout:** B

**Repayment Plan Comparison (tabs):**
| Plan | Description |
|---|---|
| Standard | 10-year fixed |
| Extended | 25-year fixed |
| Income-Based (IBR) | 10–15% of discretionary income |
| Graduated | Starts low, increases every 2 years |

**IBR Inputs:** Annual income, Family size, State  
**IBR formula:** `Payment = 0.10 × (AGI − 150% of poverty line) / 12`

---

### Tool #19 — Credit Card Payoff Calculator (`credit-card-payoff-calculator.html`)

**Title:** `Free Credit Card Payoff Calculator — How Long to Pay Off Debt? | FinCalc Pro`  
**H1:** `Free Credit Card Payoff Calculator`  
**Category:** Loan | **Chart:** Area chart — balance decay over time  
**Layout:** B

**Minimum Payment Trap Visualization:** Show the shocking total interest and time when paying only minimums  
**Inputs:** Current Balance, APR, Monthly Payment (or target payoff months)  
**Results:** Months to Payoff, Total Interest, Total Paid, Money saved vs paying minimums  
**Warning card:** Red alert if user enters only minimum payment amount

---

### Tool #20 — Mortgage Payoff Calculator (`mortgage-payoff-calculator.html`)

**Title:** `Free Mortgage Payoff Calculator — Extra Payments Save Thousands | FinCalc Pro`  
**H1:** `Free Mortgage Payoff Calculator`  
**Category:** Loan | **Chart:** Two-line chart — original payoff vs early payoff  
**Layout:** B

**Inputs:** Remaining Balance, Current Rate, Remaining Term, Extra Monthly Payment  
**Results:** Months Saved, Interest Saved, New Payoff Date  
**One-time extra payment option** + Bi-weekly payment option

---

### Tool #21 — Amortization Calculator (`amortization-calculator.html`)

**Title:** `Free Amortization Calculator — Full Payment Schedule | FinCalc Pro`  
**H1:** `Free Amortization Calculator`  
**Category:** Loan | **Chart:** Stacked bar — yearly principal vs interest  
**Layout:** B

**Inputs:** Loan Amount, Rate, Term (years + months), Start Date  
**Table:** Full schedule by default — all rows visible, with virtual scroll for performance  
**CSV Download:** Full schedule as `.csv`  
**Yearly Summary table:** Collapse all months into annual totals

---

### Tool #22 — Mortgage Calculator (`mortgage-calculator.html`)

**Title:** `Free Mortgage Calculator — PITI Monthly Payment Calculator | FinCalc Pro`  
**H1:** `Free Mortgage Calculator`  
**Category:** Mortgage | **Chart:** Donut — PITI breakdown (4 segments)  
**Layout:** B (this is the most important tool — most elaborate layout)

**Inputs:**
| Input | Default | Notes |
|---|---|---|
| Home Price | 400,000 | Currency |
| Down Payment | 80,000 | Currency or % toggle |
| Loan Term | 30 years | 10 / 15 / 20 / 25 / 30 |
| Interest Rate | 7.0% | |
| Annual Property Tax | 4,800 | |
| Annual Homeowners Insurance | 1,200 | |
| HOA Fee | 0 | Monthly |
| PMI Rate | 1% | Auto-shows only if down < 20% |

**PMI Warning Banner:**
```
⚠️ PMI Applied: Your down payment is less than 20%. PMI of $X/month will be added until
   you reach 20% equity (approx. Month XX). [Learn More]
```

**Results (PITI Donut):**
- Principal & Interest: `$X`
- Property Tax: `$X`
- Insurance: `$X`
- PMI (if applicable): `$X`
- **Total Monthly: `$X`** (big, center of donut)

**Comparison Table:** 15yr vs 30yr mortgage side-by-side  
**Amortization:** Full schedule with CSV download  
**Affordability Check:** Show max home price based on 28% front-end DTI rule

**Formula:** (use exact formula from PRD Section 10.5)

---

### Tool #23 — Income Tax Calculator (`income-tax-calculator.html`)

**Title:** `Free Income Tax Calculator 2026 — Federal Tax Estimator | FinCalc Pro`  
**H1:** `Free Income Tax Calculator 2026`  
**Category:** Tax | **Chart:** Horizontal stacked bar — bracket-by-bracket breakdown  
**Layout:** B

**Inputs:**
| Input | Default | Notes |
|---|---|---|
| Gross Annual Income | 75,000 | |
| Filing Status | Single | Single / MFJ / MFS / HOH |
| Pre-tax Deductions | 0 | 401K, HSA, etc. |
| Deduction Type | Standard | Standard / Itemized |
| Itemized Deductions | 0 | If itemized selected |

**Results:**
| Card | Label |
|---|---|
| Primary | Total Tax Owed |
| Secondary | Effective Tax Rate % |
| Accent | Marginal Tax Rate % |
| Green | Take Home Pay |

**Bracket Breakdown Table:**
| Bracket | Rate | Taxable in Bracket | Tax |
|---|---|---|---|
| $0 – $11,600 | 10% | $11,600 | $1,160 |
| $11,601 – $47,150 | 12% | $35,550 | $4,266 |
| … | | | |

**Formula:** (use exact 2026 brackets from PRD Section 10.5)

---

### Tool #24 — Take Home Pay Calculator (`take-home-pay-calculator.html`)

**Title:** `Free Take Home Pay Calculator — Net Salary After Taxes | FinCalc Pro`  
**H1:** `Free Take Home Pay Calculator`  
**Category:** Tax | **Chart:** Donut — gross pay breakdown  
**Layout:** B

**Inputs:** Gross Annual Salary, Filing Status, State (dropdown), Pay Frequency (weekly/bi-weekly/semi-monthly/monthly), Pre-tax deductions (401K, HSA, medical)

**Breakdown table:**
| Deduction | Amount | % |
|---|---|---|
| Federal Income Tax | $X | X% |
| Social Security (6.2%) | $X | 6.2% |
| Medicare (1.45%) | $X | 1.45% |
| State Tax (est.) | $X | X% |
| Pre-tax Deductions | $X | — |
| **Net Take Home** | **$X** | — |

---

### Tool #25 — Self Employment Tax Calculator (`self-employment-tax-calculator.html`)

**Title:** `Free Self Employment Tax Calculator 2026 — SE Tax Estimator | FinCalc Pro`  
**H1:** `Free Self Employment Tax Calculator`  
**Category:** Tax | **Chart:** Pie — SE tax vs income tax vs QBI deduction savings  
**Layout:** A

**Inputs:** Net Self-Employment Income, Filing Status, Other W2 Income (if any), Estimated Quarterly Payment Frequency

**Key results:** SE Tax (15.3%), Deductible half of SE tax, QBI Deduction (20%), Net Income Tax, Total Tax Burden, Quarterly Estimated Payment

**Formula:**
```javascript
function selfEmploymentTax(netIncome) {
  const seIncome   = netIncome * 0.9235; // 92.35% of net
  const seTax      = seIncome * 0.153;   // 15.3%
  const deductibleHalf = seTax / 2;
  const qbiDeduction   = netIncome * 0.20; // 20% QBI
  return { seTax, deductibleHalf, qbiDeduction };
}
```

---

### Tool #26 — Capital Gains Tax Calculator (`capital-gains-tax-calculator.html`)

**Title:** `Free Capital Gains Tax Calculator 2026 — Short & Long Term | FinCalc Pro`  
**H1:** `Free Capital Gains Tax Calculator`  
**Category:** Tax | **Chart:** Bar — purchase price vs selling price vs tax  
**Layout:** A

**Inputs:** Asset Purchase Price, Asset Sale Price, Holding Period (months), Filing Status, Annual Income

**Auto-detect short vs long term:** If holding < 12 months → short-term (ordinary income rates)  
**Long-term rates (2026):** 0% / 15% / 20% based on income  
**Results:** Capital Gain, Tax Rate Applied, Tax Owed, Net Proceeds After Tax

---

### Tool #27 — Currency Converter (`currency-converter.html`)

**Title:** `Free Currency Converter — Live Exchange Rates | FinCalc Pro`  
**H1:** `Free Currency Converter`  
**Category:** Other | **Chart:** Line chart — 30-day rate trend  
**Layout:** A

**Inputs:**
- Amount (with currency prefix)
- From Currency (searchable dropdown with flags)
- Swap button (⇄)
- To Currency (searchable dropdown with flags)

**Supported currencies:** All currencies from Frankfurter API (~33 major currencies)  
**Rate display:** `1 USD = 0.9234 EUR` + last updated timestamp  
**Historical chart:** 30-day price chart via `api.frankfurter.app/YYYY-MM-DD..YYYY-MM-DD?from=USD&to=EUR`

**Conversion grid:** Show top 8 major currencies simultaneously

```
1 USD =
  EUR 0.9234   GBP 0.7891   JPY 149.21   CAD 1.3621
  AUD 1.5234   CHF 0.8901   INR 83.21    CNY 7.2341
```

**Error handling:** "Unable to fetch live rates — showing last cached rates from [date]"

**API call:**
```javascript
async function fetchRates(base, amount, target) {
  const res = await fetch(`https://api.frankfurter.app/latest?amount=${amount}&from=${base}&to=${target}`);
  const data = await res.json();
  return data.rates[target];
}
```

---

### Tool #28 — Debt Payoff Calculator (`debt-payoff-calculator.html`)

**Title:** `Free Debt Payoff Calculator — Avalanche vs Snowball Method | FinCalc Pro`  
**H1:** `Free Debt Payoff Calculator`  
**Category:** Other | **Chart:** Stacked area chart — debt balances over time  
**Layout:** B

**Debt Entry:** Dynamic form — user can add multiple debts:
```
[+ Add Debt]
┌─────────────────────────────────────────────────────┐
│  Name: Credit Card 1    Balance: $5,000    APR: 22% │
│  Min Payment: $150                         [Remove] │
└─────────────────────────────────────────────────────┘
```

**Method Toggle:** `[Avalanche — Highest APR First]` vs `[Snowball — Lowest Balance First]`  
**Extra Monthly Payment:** slider — how much extra beyond minimums  
**Results:** Total months to debt-free, Total interest saved vs minimums, Comparison: Avalanche saves $X vs Snowball

---

### Tool #29 — Interest Rate Calculator (`interest-rate-calculator.html`)

**Title:** `Free Interest Rate Calculator — Solve for Unknown Rate | FinCalc Pro`  
**H1:** `Free Interest Rate Calculator`  
**Category:** Other | **Chart:** Line — rate sensitivity  
**Layout:** A

**Modes:**
- Given: Loan Amount, Monthly Payment, Term → Find: Interest Rate
- Given: Principal, Simple Interest Earned, Time → Find: Rate

**Newton-Raphson iteration for EMI-based rate solving:**
```javascript
function findInterestRate(P, EMI, N) {
  let r = 0.01; // Initial guess
  for (let i = 0; i < 1000; i++) {
    const f  = P * r * Math.pow(1+r,N) / (Math.pow(1+r,N)-1) - EMI;
    const df = P * (Math.pow(1+r,N) * (N*r - Math.pow(1+r,N) + 1)) /
               Math.pow(Math.pow(1+r,N)-1, 2);
    const rNew = r - f / df;
    if (Math.abs(rNew - r) < 1e-10) break;
    r = rNew;
  }
  return r * 12 * 100; // Annual rate %
}
```

---

### Tool #30 — Inflation Calculator (`inflation-calculator.html`)

**Title:** `Free Inflation Calculator — Future & Past Value of Money | FinCalc Pro`  
**H1:** `Free Inflation Calculator`  
**Category:** Other | **Chart:** Bar chart — purchasing power by year  
**Layout:** A

**Two Modes:**
- **Custom Rate:** User enters inflation rate %
- **Historical (API):** Uses World Bank CPI data for selected country

**Inputs:** Amount, Start Year, End Year (or future years), Country (for API mode), Custom rate %

**Results:** Inflated Value, Purchasing Power Loss %, Real Value Today  
**Formula:**
```javascript
const futureValue = amount * Math.pow(1 + rate/100, years);
const purchasingPowerLoss = ((futureValue - amount) / futureValue) * 100;
```

---

## 7. Static Pages

### 7.1 About Page (`about.html`)

**Title:** `About FinCalc Pro — Free Finance Calculators`

**Sections:**
1. Hero — "Our Mission: Make finance math simple for everyone"
2. What We Build — brief description of the 30 tools
3. Our Promise — Free forever, no signup, no hidden fees, privacy-first
4. How It Works — SEO-focused content, 300+ words
5. Contact CTA — link to contact page
6. No AdSense on this page — keep it clean for approval purposes

---

### 7.2 Privacy Policy (`privacy-policy.html`)

**Required content for AdSense:**
- What data we collect (analytics, contact forms, cookies)
- Google AdSense & DoubleClick cookie disclosure
- Google Analytics disclosure (if used)
- Third-party API disclosures (Frankfurter, World Bank)
- GDPR rights (EU users)
- CCPA rights (California users)
- Contact email for data requests
- Last updated date

---

### 7.3 Contact Page (`contact.html`)

**Title:** `Contact Us | FinCalc Pro`

**Form fields:**
- Name (required)
- Email (required, validated)
- Subject (dropdown: Bug Report / Feature Request / Business / General)
- Tool (optional dropdown — which calculator has the issue)
- Message (required, 2000 char limit with live counter)
- Honeypot field (hidden, CSS `display:none` — if filled = bot)
- Submit button: "Send Message"

**On success:** Show inline success message — "Message received! We'll reply within 48 hours."  
**On error:** Show specific field errors in red below each field

**Form submits to:** `POST /api/contact`

---

## 8. Admin Panel

### 8.1 Admin Login (`admin/index.html`)

```
┌───────────────────────────────────┐
│  🔐 FinCalc Pro Admin             │
│  ─────────────────────────────    │
│  Admin Secret                     │
│  [••••••••••••••••••••••••]       │
│                                   │
│  [Login to Dashboard]             │
│                                   │
│  ⚠️  Authorized personnel only   │
└───────────────────────────────────┘
```

**Auth logic:**
```javascript
async function login() {
  const secret = document.getElementById('secret').value;
  const res = await fetch(`${BACKEND_URL}/api/admin/stats`, {
    headers: { 'x-admin-secret': secret }
  });
  if (res.ok) {
    sessionStorage.setItem('admin_secret', secret);
    window.location.href = 'dashboard.html';
  } else {
    showError('Invalid admin secret');
  }
}
```

---

### 8.2 Admin Dashboard (`admin/dashboard.html`)

**Header:** Same logo, but with `[Logout]` button (clears `sessionStorage`). Dark theme.  
**Every API call adds header:** `'x-admin-secret': sessionStorage.getItem('admin_secret')`

**Dashboard Sections:**

#### 8.2.1 KPI Summary Row

```
┌──────────────┬──────────────┬──────────────┬──────────────┐
│ Total Views  │ Calculations │ Email Leads  │ Contacts     │
│ 150,432      │ 45,221       │ 1,234        │ 89           │
│ ↑ 12% 7d     │ ↑ 8% 7d      │ ↑ 24% 7d     │ ↑ 3% 7d      │
└──────────────┴──────────────┴──────────────┴──────────────┘
```

**Date range selector:** Last 7 / 30 / 90 days

---

#### 8.2.2 Top Tools Table

| Rank | Tool | Views | Calcs | Mobile % | Organic % |
|---|---|---|---|---|---|
| 🥇 | Mortgage Calculator | 35,000 | 12,000 | 68% | 82% |
| 🥈 | Loan EMI Calculator | 28,000 | 9,500 | 71% | 78% |
| … | | | | | |

Sortable by any column. Link each tool name to its live page.

---

#### 8.2.3 Traffic Chart

Line chart — daily page views for last 30 days. Multi-line: total vs top 3 tools.  
**Chart.js** with date labels on X-axis.

---

#### 8.2.4 Device Breakdown

Doughnut chart: Mobile % | Desktop % | Tablet %

---

#### 8.2.5 Traffic Sources

Horizontal bar: Organic | Direct | Social | Referral

---

#### 8.2.6 Email Leads Table

| Date | Email (partial) | Source Tool | Lead Magnet |
|---|---|---|---|
| 2026-06-01 | user@g***.com | Mortgage Calculator | save_calculation |

Show only partial emails: `user@gm***.com` — privacy

---

#### 8.2.7 Contact Messages

| Date | Name | Subject | Status | Action |
|---|---|---|---|---|
| 2026-06-01 | John D. | Bug Report | 🔴 New | [View] |

[View] opens a modal with full message.

---

#### 8.2.8 Tool Status Control

Table of all 30 tools with toggle switches:

| Tool | Category | Status | Indexable |
|---|---|---|---|
| Mortgage Calculator | Mortgage | 🟢 Live | ✅ |
| Inflation Calculator | Other | 🔴 Offline | ❌ |

Toggling calls `PUT /api/admin/tools/:toolId` — real-time status change.

---

### 8.3 Admin CSS (Separate Design: Dark Theme)

```css
/* admin/admin.css */
:root {
  --admin-bg:      #0F172A;
  --admin-surface: #1E293B;
  --admin-card:    #253148;
  --admin-border:  #334155;
  --admin-text:    #E2E8F0;
  --admin-muted:   #94A3B8;
  --admin-accent:  #43A047;
  --admin-danger:  #EF4444;
  --admin-warning: #F59E0B;
  --admin-success: #10B981;
}
```

---

## 9. Multi-Currency System

### 9.1 Supported Currencies

All currency amounts across all tools update when currency is changed. Stored in `localStorage`.

```javascript
// frontend/js/currency.js

const SUPPORTED_CURRENCIES = {
  USD: { symbol: '$',  name: 'US Dollar',         flag: '🇺🇸', locale: 'en-US' },
  EUR: { symbol: '€',  name: 'Euro',               flag: '🇪🇺', locale: 'de-DE' },
  GBP: { symbol: '£',  name: 'British Pound',      flag: '🇬🇧', locale: 'en-GB' },
  JPY: { symbol: '¥',  name: 'Japanese Yen',        flag: '🇯🇵', locale: 'ja-JP' },
  CAD: { symbol: 'CA$',name: 'Canadian Dollar',    flag: '🇨🇦', locale: 'en-CA' },
  AUD: { symbol: 'A$', name: 'Australian Dollar',  flag: '🇦🇺', locale: 'en-AU' },
  CHF: { symbol: 'Fr', name: 'Swiss Franc',        flag: '🇨🇭', locale: 'de-CH' },
  INR: { symbol: '₹',  name: 'Indian Rupee',       flag: '🇮🇳', locale: 'en-IN' },
  CNY: { symbol: '¥',  name: 'Chinese Yuan',       flag: '🇨🇳', locale: 'zh-CN' },
  BRL: { symbol: 'R$', name: 'Brazilian Real',     flag: '🇧🇷', locale: 'pt-BR' },
  MXN: { symbol: 'MX$',name: 'Mexican Peso',      flag: '🇲🇽', locale: 'es-MX' },
  SGD: { symbol: 'S$', name: 'Singapore Dollar',  flag: '🇸🇬', locale: 'en-SG' },
  HKD: { symbol: 'HK$',name: 'Hong Kong Dollar',  flag: '🇭🇰', locale: 'zh-HK' },
  NOK: { symbol: 'kr', name: 'Norwegian Krone',    flag: '🇳🇴', locale: 'nb-NO' },
  SEK: { symbol: 'kr', name: 'Swedish Krona',      flag: '🇸🇪', locale: 'sv-SE' },
  DKK: { symbol: 'kr', name: 'Danish Krone',       flag: '🇩🇰', locale: 'da-DK' },
  NZD: { symbol: 'NZ$',name: 'New Zealand Dollar', flag: '🇳🇿', locale: 'en-NZ' },
  ZAR: { symbol: 'R',  name: 'South African Rand', flag: '🇿🇦', locale: 'en-ZA' },
  AED: { symbol: 'د.إ',name: 'UAE Dirham',         flag: '🇦🇪', locale: 'ar-AE' },
  SAR: { symbol: '﷼',  name: 'Saudi Riyal',        flag: '🇸🇦', locale: 'ar-SA' },
  TRY: { symbol: '₺',  name: 'Turkish Lira',       flag: '🇹🇷', locale: 'tr-TR' },
  RUB: { symbol: '₽',  name: 'Russian Ruble',      flag: '🇷🇺', locale: 'ru-RU' },
  KRW: { symbol: '₩',  name: 'South Korean Won',  flag: '🇰🇷', locale: 'ko-KR' },
  IDR: { symbol: 'Rp', name: 'Indonesian Rupiah',  flag: '🇮🇩', locale: 'id-ID' },
  MYR: { symbol: 'RM', name: 'Malaysian Ringgit',  flag: '🇲🇾', locale: 'ms-MY' },
  THB: { symbol: '฿',  name: 'Thai Baht',          flag: '🇹🇭', locale: 'th-TH' },
  PHP: { symbol: '₱',  name: 'Philippine Peso',    flag: '🇵🇭', locale: 'en-PH' },
  PKR: { symbol: '₨',  name: 'Pakistani Rupee',    flag: '🇵🇰', locale: 'ur-PK' },
  BDT: { symbol: '৳',  name: 'Bangladeshi Taka',   flag: '🇧🇩', locale: 'bn-BD' },
  NGN: { symbol: '₦',  name: 'Nigerian Naira',     flag: '🇳🇬', locale: 'en-NG' },
  EGP: { symbol: 'E£', name: 'Egyptian Pound',     flag: '🇪🇬', locale: 'ar-EG' },
};

// Key functions
window.CurrencySystem = {
  current: localStorage.getItem('fc_currency') || 'USD',

  get(code) { return SUPPORTED_CURRENCIES[code] || SUPPORTED_CURRENCIES.USD; },

  set(code) {
    this.current = code;
    localStorage.setItem('fc_currency', code);
    this.updateAllDisplays();
    this.updateHeaderSelector();
  },

  format(amount, decimals = 2) {
    const c = this.get(this.current);
    return new Intl.NumberFormat(c.locale, {
      style: 'currency',
      currency: this.current,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(amount);
  },

  getSymbol() { return this.get(this.current).symbol; },

  updateAllDisplays() {
    // Update all .currency-symbol elements on the page
    document.querySelectorAll('.currency-symbol').forEach(el => {
      el.textContent = this.getSymbol();
    });
    // Update all .currency-code elements
    document.querySelectorAll('.currency-code').forEach(el => {
      el.textContent = this.current;
    });
    // Re-run the page's calculate() function
    if (typeof calculate === 'function') calculate();
  },

  populateDropdowns() {
    const dropdowns = document.querySelectorAll('.currency-select');
    dropdowns.forEach(select => {
      select.innerHTML = Object.entries(SUPPORTED_CURRENCIES)
        .map(([code, c]) => `<option value="${code}" ${code === this.current ? 'selected' : ''}>${c.flag} ${code} — ${c.name}</option>`)
        .join('');
      select.addEventListener('change', e => this.set(e.target.value));
    });
  }
};

// Init on every page
document.addEventListener('DOMContentLoaded', () => {
  CurrencySystem.populateDropdowns();
  CurrencySystem.updateAllDisplays();
});
```

### 9.2 Currency in Result Display

**All monetary results** use `CurrencySystem.format(value)` — never `$` hardcoded.

```javascript
// In every calculator's calculate() function:
document.getElementById('emiResult').textContent = CurrencySystem.format(emi);
document.getElementById('interestResult').textContent = CurrencySystem.format(totalInterest);
```

### 9.3 Tax Tools Currency Note

Tax calculators (Tools #23–#26) are US-specific. When a non-USD currency is selected, show a banner:

```
ℹ️  This tax calculator is based on US tax law. Results shown in [selected currency] are 
   for reference only. Tax laws differ by country.
```

---

## 10. Chart.js Specifications

### 10.1 CDN Import

```html
<script src="https://cdn.jsdelivr.net/npm/chart.js@4/dist/chart.umd.min.js"></script>
```

### 10.2 Global Chart Defaults (`js/charts.js`)

```javascript
Chart.defaults.font.family = "system-ui, -apple-system, sans-serif";
Chart.defaults.font.size   = 13;
Chart.defaults.color       = "#757575";
Chart.defaults.plugins.legend.position = 'bottom';
Chart.defaults.plugins.tooltip.callbacks.label = function(context) {
  // All tooltips show currency-formatted values
  const value = context.parsed || context.parsed.y;
  if (typeof value === 'number') return ' ' + CurrencySystem.format(value);
  return context.label;
};
Chart.defaults.animation.duration = 400;
Chart.defaults.responsive = true;
Chart.defaults.maintainAspectRatio = false;
```

### 10.3 Standard Color Palette for Charts

```javascript
const CHART_COLORS = {
  primary:    '#43A047', // Green — principal, contributions
  danger:     '#E53935', // Red — interest paid, tax
  neutral:    '#1565C0', // Blue — total, balance
  warning:    '#F9A825', // Yellow — savings, equity
  accent:     '#00ACC1', // Teal — growth, investment
  muted:      '#9E9E9E', // Gray — other
  primaryBg:  'rgba(67,160,71,0.15)',
  dangerBg:   'rgba(229,57,53,0.15)',
  neutralBg:  'rgba(21,101,192,0.15)',
};
```

### 10.4 Chart Type per Tool

| Tool | Chart Type | X-axis | Y-axis | Series |
|---|---|---|---|---|
| Tip Calculator | Horizontal Bar | Person # | Amount | Bill + Tip |
| Sales Tax | Pie | — | — | Pre-tax / Tax |
| Discount | Pie | — | — | Sale Price / Savings |
| Simple Interest | Bar (3 bars) | — | — | P / SI / Total |
| VAT | Pie | — | — | Net / VAT |
| Salary | Bar (5 bars) | Period | Amount | — |
| Loan EMI | Pie | — | — | Principal / Interest |
| Compound Interest | Line (area) | Year | Value | Contributions / Interest |
| Investment | Stacked Bar | Year | Value | Contributions / Growth |
| Savings | Line | Month | Balance | Current / Goal |
| Retirement | Stacked Area | Year | Value | Corpus / Withdrawals |
| 401K | Stacked Bar | Year | Value | Employee / Employer / Growth |
| ROI | Bar (2 bars) | — | — | Initial / Final |
| Break Even | Line | Units | $ | Revenue / Total Cost |
| Auto Loan | Pie | — | — | Principal / Interest |
| Personal Loan | Pie | — | — | Principal / Interest |
| Student Loan | Line | Month | Balance | Each plan as separate line |
| Credit Card | Area | Month | Balance | Balance decay |
| Mortgage Payoff | 2-Line | Month | Balance | Original / Extra Payment |
| Amortization | Stacked Bar | Year | $ | Principal / Interest |
| Mortgage | Donut | — | — | P&I / Tax / Insurance / PMI |
| Income Tax | Horizontal Stacked Bar | Bracket | $ | — |
| Take Home Pay | Donut | — | — | Net / Fed Tax / FICA / State |
| Self Emp. Tax | Pie | — | — | SE Tax / Income Tax / Saved |
| Capital Gains | Bar | — | — | Cost Basis / Gain / Tax |
| Currency | Line | Date | Rate | 30-day trend |
| Debt Payoff | Stacked Area | Month | Balance | Each debt |
| Interest Rate | Line | Rate % | Monthly Payment | Sensitivity |
| Inflation | Bar | Year | Value | Nominal / Real |

### 10.5 Chart Update Pattern

Every calculator's `calculate()` function must also call `updateChart()`:

```javascript
let mainChartInstance = null;

function updateChart(data) {
  const ctx = document.getElementById('mainChart').getContext('2d');
  if (mainChartInstance) mainChartInstance.destroy();
  mainChartInstance = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: ['Principal', 'Total Interest'],
      datasets: [{
        data: [data.principal, data.totalInterest],
        backgroundColor: [CHART_COLORS.primary, CHART_COLORS.danger],
        borderWidth: 0,
      }]
    },
    options: {
      plugins: {
        tooltip: {
          callbacks: {
            label: (c) => ` ${c.label}: ${CurrencySystem.format(c.parsed)}`
          }
        }
      }
    }
  });
}
```

---

## 11. JavaScript Architecture

### 11.1 File: `js/utils.js`

```javascript
// Shared utilities used across all calculator pages

const Utils = {

  // Format number with commas (without currency symbol)
  formatNumber(n, decimals = 2) {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(n);
  },

  // Sync number input ↔ range slider
  syncSlider(inputId, sliderId) {
    const input  = document.getElementById(inputId);
    const slider = document.getElementById(sliderId);
    if (input && slider) slider.value = input.value;
  },

  syncInput(sliderId, inputId) {
    const input  = document.getElementById(inputId);
    const slider = document.getElementById(sliderId);
    if (input && slider) input.value = slider.value;
  },

  // Show toast notification
  showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 350); }, 3000);
  },

  // Debounce for search/input performance
  debounce(fn, delay = 300) {
    let timer;
    return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); };
  },

  // Clamp value between min and max
  clamp(value, min, max) { return Math.min(Math.max(value, min), max); },

  // Generate a CSV download
  downloadCSV(filename, headers, rows) {
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  },

  // Copy text to clipboard
  async copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      this.showToast('Copied to clipboard!');
    } catch {
      this.showToast('Copy failed — please copy manually', 'error');
    }
  },

  // Validate email
  isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  },

  // Animate count-up on result change
  animateNumber(elementId, target, duration = 400, formatter) {
    const el    = document.getElementById(elementId);
    const start = parseFloat(el.dataset.lastValue) || 0;
    const range = target - start;
    const startTime = performance.now();
    const update = (currentTime) => {
      const elapsed  = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const current  = start + range * eased;
      el.textContent = formatter ? formatter(current) : Utils.formatNumber(current);
      if (progress < 1) requestAnimationFrame(update);
      else el.dataset.lastValue = target;
    };
    requestAnimationFrame(update);
  },
};

// Expose globals for inline oninput handlers
function syncSlider(input, sliderId) { Utils.syncSlider(input.id, sliderId); }
function syncInput(slider, inputId)  { Utils.syncInput(slider.id, inputId); }
```

---

### 11.2 File: `js/theme.js`

```javascript
const ThemeManager = {
  init() {
    const saved = localStorage.getItem('fc_theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved || (prefersDark ? 'dark' : 'light');
    this.apply(theme);
  },

  toggle() {
    const current = localStorage.getItem('fc_theme') || 'light';
    this.apply(current === 'light' ? 'dark' : 'light');
  },

  apply(theme) {
    document.documentElement.classList.toggle('dark-mode', theme === 'dark');
    localStorage.setItem('fc_theme', theme);
    const btn = document.getElementById('themeToggle');
    if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
  },
};

document.addEventListener('DOMContentLoaded', () => ThemeManager.init());
```

---

### 11.3 File: `js/analytics.js`

(Full implementation already in PRD Section 9.1 — copy exactly as specified)

---

### 11.4 File: `js/ads.js`

```javascript
const AdsManager = {
  // Refresh ad slots on single-page navigation (not needed for static HTML, included for future)
  refresh() {
    if (window.googletag && googletag.pubads) {
      googletag.pubads().refresh();
    }
  },

  // Initialize sticky mobile footer ad
  initStickyAd() {
    const sticky = document.getElementById('stickyMobileAd');
    if (!sticky) return;
    // Only show on mobile
    if (window.innerWidth > 768) { sticky.style.display = 'none'; return; }
    // Show after 3 seconds
    setTimeout(() => { sticky.style.display = 'flex'; (adsbygoogle = window.adsbygoogle || []).push({}); }, 3000);
  },
};

document.addEventListener('DOMContentLoaded', () => AdsManager.initStickyAd());
```

---

## 12. SEO & Schema Markup — Per Page

### 12.1 Meta Tag Template (All Tool Pages)

```html
<!-- Primary SEO -->
<title>[Primary Keyword] | Free [Tool Type] | FinCalc Pro</title>
<meta name="description" content="[150–160 char description with keyword + CTA]">
<link rel="canonical" href="https://yourdomain.com/tools/[tool-slug]">
<meta name="robots" content="index, follow">

<!-- Open Graph (Facebook/LinkedIn) -->
<meta property="og:type"        content="website">
<meta property="og:title"       content="[Tool Name] | FinCalc Pro">
<meta property="og:description" content="[Same as meta description]">
<meta property="og:image"       content="https://yourdomain.com/assets/images/og-image.png">
<meta property="og:image:width"  content="1200">
<meta property="og:image:height" content="630">
<meta property="og:url"         content="https://yourdomain.com/tools/[tool-slug]">
<meta property="og:site_name"   content="FinCalc Pro">

<!-- Twitter Card -->
<meta name="twitter:card"        content="summary_large_image">
<meta name="twitter:title"       content="[Tool Name] | FinCalc Pro">
<meta name="twitter:description" content="[Short description]">
<meta name="twitter:image"       content="https://yourdomain.com/assets/images/og-image.png">
```

### 12.2 Per-Tool SEO Data

| Tool | Title (max 60 chars) | H1 | Primary Keyword |
|---|---|---|---|
| Tip Calculator | Free Tip Calculator — Split Bills Easily | Free Tip Calculator | tip calculator |
| Sales Tax | Free Sales Tax Calculator — Add/Remove Tax | Free Sales Tax Calculator | sales tax calculator |
| Discount | Free Discount Calculator — Calculate Sale Price | Free Discount Calculator | discount calculator |
| Percentage | Free Percentage Calculator — 3 Calculation Modes | Free Percentage Calculator | percentage calculator |
| Simple Interest | Free Simple Interest Calculator — SI Instantly | Free Simple Interest Calculator | simple interest calculator |
| VAT | Free VAT Calculator — Add or Remove VAT | Free VAT Calculator | vat calculator |
| Salary | Free Salary Calculator — Hourly to Annual | Free Salary Calculator | salary calculator |
| Loan EMI | Free Loan EMI Calculator — Monthly EMI + Table | Free Loan EMI Calculator | loan emi calculator |
| Compound Interest | Free Compound Interest Calculator | Free Compound Interest Calculator | compound interest calculator |
| Investment | Free Investment Calculator — Grow Your Money | Free Investment Calculator | investment calculator |
| Savings | Free Savings Calculator — Reach Your Goals | Free Savings Calculator | savings calculator |
| Retirement | Free Retirement Calculator — How Much To Retire | Free Retirement Calculator | retirement calculator |
| 401K | Free 401K Calculator — Maximize Your Match | Free 401K Calculator | 401k calculator |
| ROI | Free ROI Calculator — Return on Investment | Free ROI Calculator | roi calculator |
| Break Even | Free Break Even Calculator | Free Break Even Calculator | break even calculator |
| Auto Loan | Free Auto Loan Calculator — Car Payments | Free Auto Loan Calculator | auto loan calculator |
| Personal Loan | Free Personal Loan Calculator — APR & EMI | Free Personal Loan Calculator | personal loan calculator |
| Student Loan | Free Student Loan Calculator — Payoff Plans | Free Student Loan Calculator | student loan calculator |
| Credit Card Payoff | Free Credit Card Payoff Calculator | Free Credit Card Payoff Calculator | credit card payoff calculator |
| Mortgage Payoff | Free Mortgage Payoff Calculator | Free Mortgage Payoff Calculator | mortgage payoff calculator |
| Amortization | Free Amortization Calculator — Full Schedule | Free Amortization Calculator | amortization calculator |
| Mortgage | Free Mortgage Calculator — PITI Payment | Free Mortgage Calculator | mortgage calculator |
| Income Tax | Free Income Tax Calculator 2026 — US Federal | Free Income Tax Calculator 2026 | income tax calculator |
| Take Home Pay | Free Take Home Pay Calculator — Net Salary | Free Take Home Pay Calculator | take home pay calculator |
| Self Emp. Tax | Free Self Employment Tax Calculator 2026 | Free Self Employment Tax Calculator | self employment tax calculator |
| Capital Gains | Free Capital Gains Tax Calculator 2026 | Free Capital Gains Tax Calculator | capital gains tax calculator |
| Currency Converter | Free Currency Converter — Live Rates | Free Currency Converter | currency converter |
| Debt Payoff | Free Debt Payoff Calculator — Avalanche & Snowball | Free Debt Payoff Calculator | debt payoff calculator |
| Interest Rate | Free Interest Rate Calculator — Solve for Rate | Free Interest Rate Calculator | interest rate calculator |
| Inflation | Free Inflation Calculator — Purchasing Power | Free Inflation Calculator | inflation calculator |

### 12.3 Internal Link Map (Required Links Per Page)

Every tool page must link to 4–5 related tools using exact tool names as anchor text.

| Page | Must Link To |
|---|---|
| Mortgage Calculator | Loan EMI Calculator, Amortization Calculator, Mortgage Payoff, Auto Loan, Personal Loan |
| Loan EMI Calculator | Mortgage Calculator, Personal Loan Calculator, Amortization Calculator, Compound Interest |
| Compound Interest | Investment Calculator, Savings Calculator, Retirement Calculator, Simple Interest |
| Income Tax | Take Home Pay Calculator, Self Employment Tax, Capital Gains Tax |
| Retirement Calculator | 401K Calculator, Investment Calculator, Compound Interest, Savings Calculator |
| Debt Payoff | Credit Card Payoff, Personal Loan, Interest Rate Calculator, Mortgage Payoff |
| Currency Converter | Inflation Calculator, Compound Interest, Investment Calculator |

---

## 13. AdSense Integration

### 13.1 ads.txt

Place in `/frontend/ads.txt`:
```
google.com, pub-XXXXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
```

### 13.2 Ad Slot Placement Per Page

```
AD SLOT 1  (.ad-top)    → 728×90 leaderboard on desktop / 320×100 on mobile — above calculator
AD SLOT 2  (.ad-middle) → 300×250 rectangle — between chart and table (HIGHEST CTR)
AD SLOT 3  (.ad-bottom) → Responsive — before related tools section
STICKY AD               → Mobile only — 320×50 fixed footer, appears after 3 seconds, has close ✕
```

### 13.3 AdSense Script (Bottom of Every Body)

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXX"
        crossorigin="anonymous"></script>
<!-- For each ad slot: -->
<ins class="adsbygoogle"
     style="display:block"
     data-ad-client="ca-pub-XXXXXXXXXX"
     data-ad-slot="XXXXXXXXXX"
     data-ad-format="auto"
     data-full-width-responsive="true"></ins>
<script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
```

---

## 14. Responsive Breakpoints

### 14.1 Breakpoint System

```css
/* Mobile First — all base styles are for mobile */

/* Tablet: 768px+ */
@media (min-width: 768px) {
  .result-cards      { grid-template-columns: repeat(3, 1fr); }
  .tools-grid        { grid-template-columns: repeat(2, 1fr); }
  .inputs-grid       { grid-template-columns: repeat(2, 1fr); }
}

/* Desktop: 1024px+ */
@media (min-width: 1024px) {
  .tools-grid        { grid-template-columns: repeat(3, 1fr); }
  .tool-layout       { display: grid; grid-template-columns: 1fr 340px; gap: 32px; }
  .site-header .nav  { display: flex; }
  .hamburger-btn     { display: none; }
}

/* Wide: 1280px+ */
@media (min-width: 1280px) {
  .container         { max-width: 1200px; }
  .tools-grid        { grid-template-columns: repeat(4, 1fr); }
}
```

### 14.2 Mobile-Specific Rules

- All inputs full width
- Sliders full width
- Result cards: 1 column, stacked
- Chart height: 250px (desktop 350px)
- Amortization table: horizontal scroll enabled
- Sticky mobile ad: show after 3 seconds, close button always visible
- Hamburger nav: slides in from right, full-screen overlay
- Font sizes: H1 = `2rem` (vs `2.5rem` desktop), result = `2rem` (vs `2.5rem`)

### 14.3 Touch Targets

All interactive elements minimum `44px × 44px` touch target on mobile.

---

## 15. Accessibility Requirements

### 15.1 Required ARIA Attributes

```html
<!-- Results section updates dynamically — announce to screen readers -->
<section aria-live="polite" aria-label="Calculation results" id="results">

<!-- Chart canvas -->
<canvas id="mainChart" role="img" aria-label="Loan payment breakdown pie chart showing 82% principal and 18% interest"></canvas>

<!-- Input groups -->
<div class="input-group" role="group" aria-labelledby="principalLabel">
  <label id="principalLabel" for="principal">Loan Amount</label>
  <input type="number" id="principal" aria-describedby="principalHelper">
  <span id="principalHelper" class="sr-only">Enter amount between $1,000 and $5,000,000</span>
</div>

<!-- Range slider -->
<input type="range" aria-label="Loan Amount slider" aria-valuemin="1000" aria-valuemax="5000000" aria-valuenow="500000">
```

### 15.2 Keyboard Navigation

- All inputs reachable via Tab
- Sliders controlled with Arrow keys
- FAQ `<details>` elements keyboard-accessible natively
- Modal close via Escape key
- Focus trap inside open mobile menu

### 15.3 Color Contrast

All text-on-background combinations must meet WCAG AA (4.5:1 ratio minimum):

| Combination | Ratio | Pass |
|---|---|---|
| `#212121` on `#FFFFFF` | 16.1:1 | ✅ AAA |
| `#FFFFFF` on `#1B5E20` | 9.4:1 | ✅ AAA |
| `#FFFFFF` on `#43A047` | 4.6:1 | ✅ AA |
| `#E53935` on `#FFFFFF` | 4.7:1 | ✅ AA |
| `#757575` on `#FFFFFF` | 4.6:1 | ✅ AA |

### 15.4 Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  *, ::before, ::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 16. Performance Rules

### 16.1 Target Core Web Vitals

| Metric | Target |
|---|---|
| LCP (Largest Contentful Paint) | < 2.0s |
| CLS (Cumulative Layout Shift) | < 0.1 |
| INP (Interaction to Next Paint) | < 200ms |
| TTFB (Time to First Byte) | < 800ms |
| Page Size (HTML + CSS + JS) | < 100KB uncompressed |

### 16.2 Performance Rules — Mandatory

1. **No external fonts** — system-ui stack only
2. **No CSS frameworks** — no Bootstrap, no Tailwind — custom CSS only
3. **Chart.js CDN** — single script, loaded with `defer`
4. **Analytics fire-and-forget** — always in try/catch, never blocks render
5. **Lazy load amortization rows** — show first 12 rows, render rest on "Show All" click
6. **Images**: logo is SVG (< 5KB), og-image.png pre-compressed (< 100KB), favicon.ico (< 5KB)
7. **CSS split**: `style.css` (global) + `tool.css` (tool pages only) — homepage does NOT load `tool.css`
8. **No jQuery** — pure Vanilla JS only
9. **Inline calculator script** — tool logic is inline in `<script>` at bottom of body — no extra HTTP request
10. **Preconnect for Chart.js CDN:**
    ```html
    <link rel="preconnect" href="https://cdn.jsdelivr.net">
    <link rel="dns-prefetch" href="https://cdn.jsdelivr.net">
    ```
11. **AdSense loads async** — `async` attribute on AdSense script — never blocks page
12. **Backend analytics calls use `navigator.sendBeacon` for unload events** where supported

### 16.3 HTML Optimizations

```html
<!-- Preload critical CSS -->
<link rel="preload" href="../css/style.css" as="style">

<!-- Favicon formats -->
<link rel="icon" type="image/x-icon" href="../assets/images/favicon.ico">
<link rel="apple-touch-icon" href="../assets/images/apple-touch-icon.png">
```

---

## 17. File Structure

```
frontend/
│
├── index.html                      # Homepage
├── about.html                      # About page
├── privacy-policy.html             # Privacy policy
├── contact.html                    # Contact form
├── sitemap.xml                     # Auto-generated
├── robots.txt                      # SEO crawl rules
├── ads.txt                         # AdSense verification
│
├── css/
│   ├── style.css                   # Global CSS variables, reset, typography, header, footer
│   ├── tool.css                    # Calculator page layout, inputs, result cards, tables
│   ├── home.css                    # Homepage-specific: hero, tools grid, category filters
│   └── components.css              # Toast, modal, breadcrumb, FAQ, chart wrapper
│
├── js/
│   ├── analytics.js                # FinCalcAnalytics — page view + event tracking
│   ├── currency.js                 # CurrencySystem — 31 currencies, formatting, selector
│   ├── utils.js                    # Shared: syncSlider, formatNumber, CSV, toast, debounce
│   ├── theme.js                    # Dark/light mode toggle + persistence
│   ├── ads.js                      # Sticky mobile ad init, AdSense helpers
│   └── charts.js                   # Chart.js global defaults + CHART_COLORS constant
│
├── tools/
│   ├── tip-calculator.html
│   ├── sales-tax-calculator.html
│   ├── discount-calculator.html
│   ├── percentage-calculator.html
│   ├── simple-interest-calculator.html
│   ├── vat-calculator.html
│   ├── salary-calculator.html
│   ├── loan-emi-calculator.html
│   ├── compound-interest-calculator.html
│   ├── investment-calculator.html
│   ├── savings-calculator.html
│   ├── retirement-calculator.html
│   ├── 401k-calculator.html
│   ├── roi-calculator.html
│   ├── break-even-calculator.html
│   ├── auto-loan-calculator.html
│   ├── personal-loan-calculator.html
│   ├── student-loan-calculator.html
│   ├── credit-card-payoff-calculator.html
│   ├── mortgage-payoff-calculator.html
│   ├── amortization-calculator.html
│   ├── mortgage-calculator.html
│   ├── income-tax-calculator.html
│   ├── take-home-pay-calculator.html
│   ├── self-employment-tax-calculator.html
│   ├── capital-gains-tax-calculator.html
│   ├── currency-converter.html
│   ├── debt-payoff-calculator.html
│   ├── interest-rate-calculator.html
│   └── inflation-calculator.html
│
├── assets/
│   ├── images/
│   │   ├── logo.svg                # SVG logo mark
│   │   ├── og-image.png            # 1200×630 Open Graph image
│   │   ├── favicon.ico
│   │   └── apple-touch-icon.png    # 180×180
│   └── icons/
│       └── tool-icons.svg          # SVG sprite (30 tool icons)
│
└── admin/
    ├── index.html                  # Admin login
    ├── dashboard.html              # Analytics dashboard
    └── admin.css                   # Dark-theme admin styles
```

---

## Quick Reference — Developer Checklist Per Tool Page

Before marking any tool page as "done", verify every item:

**Calculator Logic:**
- [ ] Formula matches PRD Section 10 exactly
- [ ] Real-time update: results change on every `oninput` — no button click needed
- [ ] Sliders and number inputs synced bidirectionally
- [ ] Edge cases: zero input shows `$0.00` (not NaN, not blank, not error)
- [ ] Negative numbers blocked by `min="0"` on inputs
- [ ] Chart updates in sync with inputs (no stale chart on input change)
- [ ] All monetary displays use `CurrencySystem.format()` — never hardcoded `$`

**Multi-Currency:**
- [ ] Currency selector populated by `CurrencySystem.populateDropdowns()`
- [ ] Header currency selector changes propagate to this page
- [ ] All result cards re-render when currency changes
- [ ] `localStorage` persistence: page reload keeps selected currency

**SEO:**
- [ ] Title: keyword first, ≤ 60 characters
- [ ] Meta description: 150–160 characters with keyword + CTA
- [ ] ONE `<h1>` on the page — exact primary keyword
- [ ] FAQ section: minimum 6 `<details>` Q&A pairs
- [ ] FAQPage JSON-LD schema in `<head>` — content matches visible FAQ
- [ ] WebApplication JSON-LD schema in `<head>`
- [ ] Canonical tag with correct full URL
- [ ] 4–5 internal links to related calculators with exact tool name as anchor text
- [ ] About section: minimum 400 words

**Analytics:**
- [ ] `window.TOOL_ID` set at top of `<head>` — matches MongoDB `toolId`
- [ ] `window.BACKEND_URL` set at top of `<head>`
- [ ] Page view fires on `DOMContentLoaded` (automatic via `analytics.js`)
- [ ] Calculation event fires when `calculate()` runs with input/output summary

**Ads:**
- [ ] 3 ad slot divs present: `.ad-top`, `.ad-middle`, `.ad-bottom`
- [ ] Sticky mobile ad div present: `#stickyMobileAd`
- [ ] AdSense `<ins>` tags inside each slot
- [ ] `(adsbygoogle = window.adsbygoogle || []).push({})` called for each slot

**Technical:**
- [ ] Mobile layout correct at 375px width
- [ ] Page loads under 3 seconds (test: pagespeed.web.dev)
- [ ] Zero JavaScript console errors on load
- [ ] Zero JavaScript console errors after using the calculator
- [ ] Dark mode works correctly — all colors use CSS variables, no hardcoded hex in HTML
- [ ] Breadcrumb nav present and links work
- [ ] Related tools section loads with correct links
- [ ] PDF download button calls `FinCalcAnalytics.trackPDFDownload()`
- [ ] Share button generates shareable URL via backend and copies to clipboard

---

*FinCalc Pro Frontend PRD v1.0 — Complete specification for 30 calculator pages, 4 static pages, admin panel, multi-currency system, Chart.js integration, SEO, and AdSense.*