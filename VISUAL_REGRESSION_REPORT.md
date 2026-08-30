# Visual Regression Audit
## Current `frontend/` vs Reference `reconstructed/frontend/`

---

## A. CSS / THEME / GLOBAL STYLES
**No regression.** `index.css` content is identical in both projects. Same Tailwind v4 `@import`, same `@theme` block, same CSS variables, same `.premium-calc-card`, `.elevated-section-container`, scrollbar styles.

---

## B. HEADER (Header.tsx) — 5 regressions

**B1. Logout prop dropped (line 45)**
The interface declares `onLogout: () => void`, but the current destructuring omits it. The reference includes it between `onNavigate` and the closing brace. Consequence: any logout trigger wired through Header gets `undefined`.

**B2. Logo click handler loses auth awareness (line 72-74)**
Current always calls `onNavigate('home')`. Reference checks if user exists and routes to dashboard instead. Visual: clicking the logo from the dashboard dumps you onto the landing page.

**B3. Home nav click loses auth routing (line 89)**
Same pattern — current hardcodes `onNavigate('home')`, reference conditionally routes to dashboard when authenticated.

**B4. Home nav active-state class drops dashboard check (line 91)**
Current condition: `currentPage === 'home' && !activeCalculatorId`.
Reference condition: `(currentPage === 'home' || currentPage === 'dashboard') && !activeCalculatorId`.
Result: the Home link never highlights teal when viewing dashboard pages.

**B5. Calculators nav click loses auth routing (lines 97-98)**
Current hardcodes navigation to home + scroll. Reference routes to dashboard calculators when user is logged in.

---

## C. DASHBOARD HOME (DashboardHome.tsx) — 5 regressions

**C1. Interface expanded with 4 extra fields (lines 50-53)**
Current adds `favoriteCount`, `mostUsedCalculator`, `savedCount`, `thisMonthCalculations` to `OverviewData`. Reference omits all four. If the API doesn't return these, cards display empty/zero values.

**C2. First stat card gains interactivity (lines 255-261)**
Current wraps the "Total Calculations" card in an `onClick` handler with `cursor-pointer hover:shadow-md hover:border-[#14b8a6]/30 hover:-translate-y-0.5`. Reference renders a static div with none of those classes or attributes.

**C3. "Saved Calcs" card uses API data vs hardcoded (line 275)**
Current: `(overview?.savedCount ?? 0).toLocaleString()`.
Reference: `Math.min(calcCount, 42)` hardcoded.

**C4. Third stat card width + label + value differ (lines 277-283)**
Current adds `sm:col-span-2` making the card span two columns. Labels it "Most Used Calculator" and reads `overview?.mostUsedCalculator`. Reference renders a full-width card labeled "Favorite" showing the first recent calculation's title.

**C5. "This Month" card uses API data vs hardcoded (line 291)**
Current: `(overview?.thisMonthCalculations ?? 0).toLocaleString()`.
Reference: `Math.min(calcCount, 156)` hardcoded.

---

## D. CALCULATOR VIEW (CalculatorView.tsx) — 6 regressions

**D1. rawInputs state tracking added (lines 198-208)**
Current maintains a parallel `rawInputs: Record<string, string>` for unprocessed keystrokes. Reference only has the numeric `inputs` state.

**D2. Favorite/bookmark feature added (lines 213-257)**
Current adds `isFavorite`, `favoriteLoading` booleans and a `toggleFavorite` async function that POSTs/DELETEs to `/api/favorites`, plus a useEffect checking favorite status on mount. Reference has none of this.

**D3. Number input handling differs (lines 367-371)**
Current adds `handleNumberInputChange` that parses raw strings and syncs both `rawInputs` and `inputs`. Reference only uses `handleInputChange` with direct numeric conversion.

**D4. Star button in calculator header (lines 472-480)**
Current inserts a `<Star>` icon button between the h1 title and reset button, toggling amber fill based on `isFavorite`. Reference omits this entirely; its h1 is a standalone element.

**D5. Header title wrapper structure (lines 468-481)**
Current wraps h1 and star button in `<div className="flex items-center gap-3 mt-2">`. Reference has `<h1 className="mt-2 ...">` as a standalone element with no flex container.

**D6. History save in calculation effect (lines 310-358 vs reference 254-329)**
Current's single useEffect computes the result and throttles `onCalculate`. Reference splits into two useEffects: one for calculation, one for debounced `onCalculate` plus a `POST /api/history/save` call when the user is logged in. Current has no history-save network call.

---

## E. DASHBOARD VIEW (DashboardView.tsx) — ARCHITECTURALLY DIFFERENT

This is the largest divergence. The two files share almost no structural DNA.

**Current** is a standalone simulation manager with:
- Props: `{onLogout, onSelectCalculator}`
- Imports: motion, AnimatePresence, Coins, Award, DollarSign, Calendar
- State: `user`, `currencySymbol`, `savedSimulations`, form fields
- Layout: flat `<div className="w-full space-y-8 select-none">`
- Sections: welcome hero with "Active Premium Account" badge, 4 stat cards (Profile Audit Index 95%, Calculations Saved, Global Focus Rate 7.4% CAGR, Launch Status Active/STANDBY), saved simulations CRUD table, workspace shortcuts panel, dark goal tracker card

**Reference** is a full dashboard shell with sidebar + topbar:
- Props: `{onLogout, onSelectCalculator, onNavigate}` (extra prop)
- Imports: LayoutDashboard, Heart, User, Settings, Bell, Search, Eye, Filter, Download
- State: `user`, `overview`, `isLoading`, `isError` (server-driven)
- Layout: fixed 280px sidebar with nav links, sticky topbar with search + bell + avatar
- Sections: teal welcome banner with member-since/last-login badges, 4 stat cards (Total Calculations, Saved Calcs, Favorite, This Month), monthly activity bar chart, usage distribution donut, calculation history table, quick activity feed, recommended card

**Note:** Neither version of DashboardView is actually used in the routing. App.tsx routes `/dashboard` to `AuthenticatedLayout` which renders `DashboardHome` via `<Outlet>`. So this file is dead code in both projects.

---

## F. AUTHENTICATED LAYOUT (AuthenticatedLayout.tsx)
**No regression.** Both files are 144 lines with identical JSX, classes, props, and sidebar/topbar structure.

---

## G. HISTORY VIEW (HistoryView.tsx) — 2 minor regressions

**G1. Missing AbortController timeout (line 60-91)**
Current adds `const controller = new AbortController()` with a 10-second timeout to `fetchHistory`. Reference has no abort controller or timeout.

**G2. Error handling differs (lines 84-87)**
Current checks `err?.name !== 'AbortError'` before setting `isError`. Reference sets `isError = true` unconditionally for any catch.

---

## H. PROFILE VIEW (ProfileView.tsx) — 1 JSX bug

**H1. `class=` instead of `className=` on 3 label elements (lines 263, 275, 288)**
Current uses `class="text-xs font-bold..."` on three `<label>` elements. Reference uses `className="text-xs font-bold..."`. In React JSX, `class` is not the correct attribute — it should be `className`. React will emit a console warning and the class may not apply correctly in strict mode.

---

## I. KINETIC TYPOGRAPHY (KineticTypography.tsx)
**No regression.** Both files are identical in content (379 vs 380 lines, difference is a leading blank line in reference).

---

## J. DASHBOARD CALCULATORS VIEW (DashboardCalculatorsView.tsx)
**No regression.** Content is identical. Only indentation/whitespace formatting differs.

---

## K. MISSING ASSETS

**K1. `frontend/public/logo.jpg` does not exist.**
Both `index.html:7` (`<link rel="icon" href="/logo.jpg">`) and `login.html:53` (`<img src="/logo.jpg">`) reference it. The entire `frontend/public/` directory contains only `auth/login.html` and `auth/signup.html` — no images, fonts, or icons.

---

## L. LOGIN / SIGNUP HTML — Error display bug

**L1. `login.html:334` and `signup.html:496`**
Both pages set `errorMsg.textContent = rdata.error`. The backend returns `error` as `{code: string, message: string}`. Assigning an object to `textContent` produces `[object Object]` via JavaScript's implicit `.toString()`.

---

## SUMMARY: Files requiring repair

| Priority | File | Issue type |
|----------|------|------------|
| HIGH | `Header.tsx` | 5 behavioral regressions — auth-aware routing lost |
| HIGH | `login.html` | Object-to-string coercion in error display |
| HIGH | `signup.html` | Same object-to-string coercion |
| HIGH | `public/logo.jpg` | Missing asset — favicon + login header broken |
| MEDIUM | `DashboardHome.tsx` | 5 data-binding and interactivity divergences |
| MEDIUM | `CalculatorView.tsx` | 6 functional differences — favorites, input handling, history save |
| MEDIUM | `ProfileView.tsx` | `class=` instead of `className=` on 3 labels |
| LOW | `HistoryView.tsx` | Missing abort timeout on fetch |
| LOW | `DashboardView.tsx` | Entirely different component (dead code — not routed) |
| NONE | `index.css` | Identical |
| NONE | `AuthenticatedLayout.tsx` | Identical |
| NONE | `KineticTypography.tsx` | Identical |
| NONE | `DashboardCalculatorsView.tsx` | Identical |
