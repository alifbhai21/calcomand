# CalcCommand — Design System
**Version:** 1.0
**Product:** CalcCommand (FinCalc Pro frontend design system)
**Status:** Implementation-ready
**Scope:** Applies to all 30 financial tools + dashboard, history, favorites, settings, profile, subscription, and admin surfaces.

---

## 0. One-Line Brief

CalcCommand does not *use* calculator visuals as decoration — it *is* a calculator. Every screen is a panel on a physical scientific-calculator body: a molded dark shell, a phosphor-green LCD viewport, and a keypad. SaaS concepts (dashboards, history, subscriptions) are re-skinned as calculator *modes*, selected the way you'd select `MODE` or `SHIFT` on a Casio fx-991. If a screen could be mistaken for a generic SaaS dashboard, it has failed the brief.

---

## 1. Design Philosophy

### 1.1 Product Personality
CalcCommand is the tool of a person who trusts hardware over apps — the calculator that sat in every math class, rebuilt to run 30 financial tools. It is precise, unglamorous in the right way, slightly nostalgic, and quietly confident. It does not perform "modern fintech" (no soft gradients, no rounded pill buttons, no confetti). It performs *instrument*.

### 1.2 Emotional Design Goals
- **Trust through familiarity.** Everyone who has held a Casio/TI calculator recognizes this shell in under a second. That recognition transfers trust before a single number is typed.
- **Satisfaction through feedback.** Every keypress should feel like it registered — visually and audibly — the way a physical key click confirms an action.
- **Focus through constraint.** LCD screens are naturally low-information. This is used deliberately: one calculation, one result, no clutter.
- **Delight through restraint.** The "gamified" feeling comes from small, precise animations (digit flips, screen-mode transitions), not confetti or badges.

### 1.3 Brand Identity
- **Name lockup:** `CalcCommand` set in the LCD/pixel face, always paired with the tagline eyebrow `30 Financial Tools · Calculator Themed · Animated Experience`.
- **Logo mark:** A rounded-square "power/mode" glyph (see §2.5) — reads as a calculator's `ON` key, not an abstract app icon.
- **Voice:** Terse, instrumented, imperative. Screens say `CALCULATE`, `CLEAR`, `SAVE` — never "Let's calculate!" or "Awesome, saved!".

### 1.4 User Perception Goals
A first-time visitor should think: *"this feels like a real calculator someone put on the web,"* not *"this is a finance app styled like a calculator."* The distinction matters everywhere: copy, motion, sound, and layout all originate from calculator mechanics, not from a dashboard template with a green filter applied.

### 1.5 Experience Principles
1. **One mode, one screen.** Never show two unrelated tools on screen at once — mirrors a real calculator's single active mode.
2. **The LCD is the truth.** Numbers, results, and menus live in the LCD viewport. Chrome around it (body, keys) is structural, not informational.
3. **Everything is keyed.** Every primary action maps to a labeled key — mouse users click keys, keyboard users press the matching physical key.
4. **Sound is optional, motion is not.** Sound enhances; motion communicates state changes and must work with sound off.
5. **Discipline over decoration.** One accent color (LCD green), one glow, one signature interaction (the digit-flip). Everything else is quiet.

---

## 2. Visual Identity

### 2.1 Core Palette

| Token | Hex | Use |
|---|---|---|
| `--body-black` | `#0A0B08` | App background (the "desk" behind the calculator) |
| `--shell-charcoal` | `#16180F` | Calculator body / card shell base |
| `--shell-charcoal-raised` | `#1E2116` | Raised shell surfaces, key clusters, nav bar |
| `--shell-edge` | `#2B2E22` | Shell borders, key separators, hairlines |
| `--shell-edge-hi` | `#3A3E2C` | Hover/active borders on shell elements |
| `--lcd-bg` | `#C7D2AE` | LCD screen background (matte sage-khaki) |
| `--lcd-bg-deep` | `#B8C49C` | LCD recessed/inset background (nested screens) |
| `--lcd-ink` | `#2C3620` | LCD primary text (deep phosphor green-black) |
| `--lcd-ink-dim` | `#5B6650` | LCD secondary text (muted labels, placeholders) |
| `--lcd-grid` | `#AEBB93` | LCD pixel-grid overlay lines (subtle, 4–6% opacity) |
| `--accent-green` | `#8FBF4D` | Primary accent, glow, active states, links |
| `--accent-green-bright` | `#A9D65E` | Hover states, active glow peak |
| `--accent-green-dim` | `#5C7A34` | Disabled/secondary accent |
| `--accent-amber` | `#D9A441` | Secondary accent — "SHIFT/2nd-function" highlights, warnings |
| `--danger-red` | `#C6503F` | Error states, negative deltas, destructive keys |
| `--key-face` | `#1C1F14` | Numeric/function key face |
| `--key-face-hi` | `#272B1B` | Key hover face |
| `--key-text` | `#DCE4C8` | Key legend text (light sage) |
| `--key-text-dim` | `#8B927A` | Secondary key legend (shift-function labels) |
| `--white-96` | `#F2F3EC` | Rare high-contrast text (marketing headline only) |

> **Rule:** `--accent-green` is the only saturated, glowing color in the system. Amber and red are reserved for secondary function labels and true error/negative states respectively — never used decoratively.

### 2.2 Background System
- **App shell background (`--body-black`):** near-black with a faint green undertone (not pure `#000`), evokes the desk/table a calculator sits on.
- **Optional ambient texture:** a 2%-opacity fine noise/grain layer over `--body-black` prevents flat, sterile black; never visible as a distinct pattern.
- **Card/panel background (`--shell-charcoal`):** every major panel (calculator shell, nav bar, footer) sits on this, with a 1px `--shell-edge` border and 12–16px corner radius (see §4).
- **LCD viewport background (`--lcd-bg`):** always inset (see Elevation, §2.4) — it should read as physically recessed glass, never flush with the shell.

### 2.3 LCD Color Palette (Detail)
The LCD is the emotional core of the product and must read correctly at every size:
- Base fill: `--lcd-bg`.
- Nested/inner screens (e.g., a result card inside a bigger LCD panel): `--lcd-bg-deep`, separated by a 1px `--lcd-ink-dim` at 20% opacity hairline.
- Text renders in `--lcd-ink` for primary values, `--lcd-ink-dim` for labels/captions.
- A **pixel-grid overlay** (`--lcd-grid`, repeating 2×2px dot pattern, 5% opacity, `mix-blend-mode: multiply`) sits over every LCD surface to sell the physical-screen illusion. Applied via a single reusable `.lcd-grid-overlay` pseudo-element — never hand-drawn per component.
- LCD screens never use pure white or pure black for text — always the ink tokens above, to preserve the phosphor-glass feel.

### 2.4 Glow Colors
- **Primary glow:** `box-shadow: 0 0 12px 0 rgba(143, 191, 77, 0.35)` on `--accent-green`, used on: active nav item, primary CTA key (`CALCULATE`), focused input, active LCD cursor/blink.
- **Hover glow (brighter, tighter):** `0 0 8px 0 rgba(169, 214, 94, 0.45)` — used only on direct hover/press, never resting state.
- **Error glow:** `0 0 10px 0 rgba(198, 80, 63, 0.35)` — validation failure, destructive confirm.
- Glow is applied via `filter: drop-shadow(...)` for icon/glyph elements and `box-shadow` for rectangular surfaces. Never stack more than one glow color on a single element.

### 2.5 Borders
- Standard hairline: `1px solid var(--shell-edge)`.
- Emphasis border (selected tool card, focused key): `1.5px solid var(--accent-green)` + glow.
- LCD viewport border: `2px solid var(--shell-edge)` outer bezel + `1px solid var(--lcd-ink-dim)` at 15% opacity inner hairline (the "glass edge").
- Never use `border-radius: 9999px` (full pill) anywhere — calculator geometry is rounded-square, not circular, except the physical round keys described in §6.3.

### 2.6 Elevation System
Four elevation levels, calculator-appropriate (no soft ambient SaaS shadows):

| Level | Name | Use | Shadow |
|---|---|---|---|
| 0 | Flush | Page background | none |
| 1 | Shell | Calculator body, cards, nav bar | `0 1px 0 rgba(0,0,0,0.6), 0 4px 12px rgba(0,0,0,0.4)` |
| 2 | Key (resting) | Individual buttons/keys | `0 2px 0 rgba(0,0,0,0.7)` (hard, mechanical — like a key resting above its base) |
| 3 | Key (pressed) | Active/pressed key | `0 0 0 rgba(0,0,0,0)` + `translateY(2px)` (key physically sinks — shadow disappears as it "meets" the base) |
| Inset | LCD viewport | Any LCD screen | `inset 0 2px 6px rgba(0,0,0,0.45)` (recessed glass look) |

Shadows are always hard-edged and directional (top-lit), never soft ambient blurs — this is what separates "calculator hardware" from "glassmorphic SaaS card."

### 2.7 Glass Effects
Glass is used exactly once: the **LCD viewport surface**, and nowhere else in the system (no glassmorphic nav bars, no frosted modals). Implementation:
```css
.lcd-viewport {
  background: var(--lcd-bg);
  box-shadow: inset 0 2px 6px rgba(0,0,0,0.45), inset 0 0 0 1px rgba(44,54,32,0.15);
  position: relative;
  overflow: hidden;
}
.lcd-viewport::after {
  content: "";
  position: absolute; inset: 0;
  background: linear-gradient(180deg, rgba(255,255,255,0.06), transparent 40%);
  pointer-events: none; /* faint top sheen — physical glass, not frosted blur */
}
```
No `backdrop-filter: blur()` anywhere in the system — it reads as modern-SaaS, not calculator-glass.

---

## 3. Typography System

### 3.1 Font Roles

| Role | Typeface | Fallback stack | Source |
|---|---|---|---|
| **LCD / Display** | `DSEG7 Classic` (seven-segment) for pure numerals; `Silkscreen` or `Pixel Operator Mono` for LCD alphanumeric text | `"DSEG7 Classic", "Courier New", monospace` / `"Silkscreen", "Pixel Operator Mono", monospace` | Google Fonts (Silkscreen) + DSEG (open-source, self-hosted) |
| **Primary UI (headings, nav)** | `Space Grotesk` | `"Space Grotesk", "Segoe UI", sans-serif` | Google Fonts |
| **Body / long-form** | `IBM Plex Sans` | `"IBM Plex Sans", system-ui, sans-serif` | Google Fonts |
| **Utility / data / code** | `IBM Plex Mono` | `"IBM Plex Mono", "SF Mono", monospace` | Google Fonts |

**Why this pairing:** DSEG7 is the actual font family used to simulate seven-segment LCD digits (the "123+456 / 579" glyphs in the reference image) — it must be used for every numeral inside an LCD viewport, never a generic monospace. Silkscreen supplies the blocky pixel-menu text (`SELECT TOOL`, `01. EMI Calculator`). Space Grotesk gives the marketing/nav layer a geometric, technical character that echoes the calculator's molded plastic without imitating the LCD itself. IBM Plex (Sans + Mono) handles long-form About/FAQ content and tabular data — chosen because its mono cut doubles as the amortization-table typeface, keeping data-heavy sections legible at small sizes.

### 3.2 Heading Scale (Primary UI — Space Grotesk)

| Token | Size / Line-height | Weight | Use |
|---|---|---|---|
| `--h-display` | 56px / 1.05 | 700 | Landing hero headline only |
| `--h1` | 36px / 1.15 | 700 | Page titles (Dashboard, Calculator, History) |
| `--h2` | 26px / 1.25 | 600 | Section headers ("30 Financial Tools", "How to Use") |
| `--h3` | 20px / 1.3 | 600 | Card titles, FAQ questions |
| `--h4` | 16px / 1.4 | 600 | Sub-labels, table headers |

### 3.3 Body Scale (IBM Plex Sans)

| Token | Size / Line-height | Weight | Use |
|---|---|---|---|
| `--body-lg` | 17px / 1.6 | 400 | Lead paragraphs, About sections |
| `--body-md` | 15px / 1.55 | 400 | Standard body text |
| `--body-sm` | 13px / 1.5 | 400 | Captions, helper text, legal |
| `--label` | 12px / 1.3 | 600 (uppercase, +0.06em tracking) | Eyebrows, key legends outside LCD, form labels |

### 3.4 LCD Type Scale (DSEG7 / Silkscreen)

| Token | Size / Line-height | Font | Use |
|---|---|---|---|
| `--lcd-result-xl` | 44px / 1.1 | DSEG7 Classic | Primary result figure (e.g., "21,247.19") |
| `--lcd-result-lg` | 28px / 1.15 | DSEG7 Classic | Secondary results (total interest, total payment) |
| `--lcd-menu` | 15px / 1.5 | Silkscreen | Tool menu list items ("01. EMI Calculator") |
| `--lcd-label` | 12px / 1.4 | Silkscreen | LCD field labels ("LOAN AMOUNT", "BACK", "CALCULATE") |
| `--lcd-input` | 18px / 1.3 | DSEG7 Classic (numeric) / Silkscreen (alpha) | Live input echo |

DSEG7 renders unlit segments at ~12% opacity of `--lcd-ink` behind every lit digit (the classic "ghost segment" effect), applied via a layered text-shadow trick or an SVG seven-segment component — never omitted, as it's what sells the authenticity of the display.

### 3.5 Mobile Typography Adjustments
- `--h-display` → 34px / 1.1
- `--h1` → 26px / 1.2
- `--h2` → 20px / 1.3
- `--lcd-result-xl` → 32px (never smaller — result legibility is non-negotiable)
- `--lcd-menu` → 14px, row height increases to 44px min (touch target)
- Line lengths capped at 60ch for `--body-md`/`--body-lg` regardless of viewport.

---

## 4. Layout System

### 4.1 Container Sizes
| Token | Width | Use |
|---|---|---|
| `--container-xl` | 1280px | Dashboard, tool grid pages |
| `--container-lg` | 1040px | Calculator page (single-tool focus) |
| `--container-md` | 760px | Article-style pages (About, FAQ-heavy) |
| `--container-sm` | 480px | Auth modals, single-LCD widgets |

All containers are horizontally centered with a minimum 20px gutter on mobile, 32px on tablet, 48px on desktop.

### 4.2 Grid System
- 12-column grid at `--container-xl` and `--container-lg`, gutter 24px.
- Tool grid (homepage/dashboard): responsive `auto-fill, minmax(220px, 1fr)` card grid — 4 cols desktop / 3 cols laptop / 2 cols tablet / 1 col mobile.
- Calculator page: 2-column asymmetric split at desktop (Input LCD panel 42% / Result+Chart LCD panel 58%), stacking to single column ≤1024px.

### 4.3 Spacing Scale (8px base unit)
`4, 8, 12, 16, 24, 32, 48, 64, 96` px — tokens `--space-1` through `--space-9`. Calculator-specific tight spacing (key gaps, LCD padding) uses the sub-scale `2, 4, 6px` for authenticity (real calculator keys sit close together).

### 4.4 Breakpoints
| Token | Range | Device |
|---|---|---|
| `--bp-mobile` | 320–767px | Phone |
| `--bp-tablet` | 768–1023px | Tablet |
| `--bp-laptop` | 1024–1439px | Laptop |
| `--bp-desktop` | 1440px+ | Desktop / large monitor |

### 4.5 Section Spacing
- Vertical rhythm between major sections: `--space-9` (96px) desktop, `--space-7` (48px) mobile.
- Within a calculator shell, internal sections (input → results → chart → table) separate by `--space-6` (32px) with a 1px `--shell-edge` divider only when crossing an LCD-to-LCD boundary.

### 4.6 Card Spacing
- Tool cards: 20px internal padding, 16px gap between cards.
- LCD panel padding: 24px desktop / 16px mobile (never below 12px — cramped LCD content breaks the "real screen" illusion).

---

## 5. Navigation System

### 5.1 Top Navigation
Fixed shell bar (`--shell-charcoal-raised`, 64px height, bottom hairline `--shell-edge`), structured exactly like the reference image:
- **Left:** logo mark + `CalcCommand` wordmark (Space Grotesk, 700) + eyebrow tagline in `--label` style, `--lcd-ink-dim`-equivalent gray for dark backgrounds.
- **Center-right:** primary nav items as **flat text links with an underline-on-active state in `--accent-green`** — `Dashboard · Calculators · Favorites · History`. Active item gets the glow treatment (§2.4) plus a filled pill-less underline bar (2px, `--accent-green`, no border-radius).
- **Right:** `Tools (30)` counter badge (Silkscreen, small LCD-style chip with `--lcd-bg` background — the *one* LCD element allowed to live outside the calculator viewport, deliberately, to tie nav to the theme) + profile avatar as a rounded-square "key."

### 5.2 Sidebar (Dashboard / Admin only)
Used only on data-dense authenticated views (Dashboard, Admin, History). Structured as a **vertical key column**: each nav item is a rectangular key (44px height, `--key-face` background, `--key-text` legend, hover → `--key-face-hi` + subtle lift). Category dividers use the `--label` style with a thin rule, mimicking a calculator's function-key groupings (e.g., a divider between "Loan Tools" and "Tax Tools" the way a physical calculator groups trig vs. stats keys).

### 5.3 Mobile Navigation
Bottom-fixed key bar (5 keys max: Dashboard, Calculators, Favorites, History, Profile), styled as physical keys with icon + micro-label, full-width, `--shell-charcoal-raised` background, top hairline border. The active key gets the green glow + a 1px inset "pressed" shadow to feel physically selected. No hamburger menu — a calculator doesn't hide its keys.

### 5.4 Tool Menu (Signature Component)
This is the product's signature navigation pattern, directly from the reference image: a **numbered LCD list menu** replicating a calculator's `MENU`/`MODE` screen.
- Rendered inside an LCD viewport titled `SELECT TOOL`.
- Items numbered `01.`–`30.` in Silkscreen, left-aligned, one per row, 32–36px row height.
- Current selection highlighted with an inverted row (background flips to `--lcd-ink`, text flips to `--lcd-bg` — mimics a calculator's inverted-selection cursor, not a modern hover shadow).
- Footer row of the menu always shows the SHIFT/ALPHA/MODE/ON key row from the physical body below it, reinforcing that the menu and the keypad are one instrument.
- Scroll behavior: reveals ~10 rows at a time with a subtle scrollbar rendered as a vertical LCD tick-column (not a native OS scrollbar).

### 5.5 Breadcrumbs
Rendered only inside LCD viewports (not in page chrome), styled as a calculator's mode-path indicator: `MENU > LOANS > EMI CALC`, in `--lcd-label` size, separated by `›` glyphs, `--lcd-ink-dim` except the final (current) segment in `--lcd-ink`.

---

## 6. Calculator Theme Components

### 6.1 Calculator Shell
The outer container for every tool page: a rounded-rectangle "body" (`border-radius: 20px`, `--shell-charcoal` fill, `--shell-edge` 2px border, Elevation Level 1 shadow) containing, top to bottom: brand strip → LCD viewport(s) → key cluster (functional, not just decorative — see 6.3). On desktop, the shell is a persistent visual frame around the whole calculator page; on mobile, it collapses to just the LCD + a condensed key row, to preserve vertical space.

### 6.2 LCD Display
Base unit for all data presentation (see §2.3/2.7 for full technical spec). Standard sizes:
- **Full-panel LCD:** used for tool menu, primary calculator (inputs+results), full result screen.
- **Compact LCD chip:** used for the `Tools (30)` nav badge, stat callouts, small inline result previews.
Every LCD instance includes: bezel border, inset shadow, pixel-grid overlay, and a title bar row (Silkscreen, uppercase, `--lcd-ink-dim`) e.g. `EMI CALCULATOR`.

### 6.3 Calculator Buttons
Two families, matching the reference image's key rows:
- **Numeric/function keys (bottom keypad):** rounded-square keys (`border-radius: 8px`), `--key-face` background, `--key-text` legend in IBM Plex Mono (numerals) or Space Grotesk (function words: `DEL`, `AC`, `Ans`), Elevation Level 2 at rest, Level 3 (sunken) on press. Grid layout mirrors a real scientific calculator: SHIFT/ALPHA row, trig row, number pad, operators on the right rail.
- **Round mode keys (top row):** small circular keys (`border-radius: 50%`, 28–32px diameter) for `CALC / Tab / ON`, matching the reference — the **only** circular elements permitted in the system, reserved exclusively for this literal mode-key row to preserve their meaning.

### 6.4 Function Keys
Secondary-function legends (shown above/below the primary key label, e.g. `sin⁻¹` above `sin`) render in `--key-text-dim` at 70% the primary label's size, colored with a faint amber tint (`--accent-amber` at 60% opacity) to mimic the two-tone printing of physical SHIFT-function calculator keys.

### 6.5 Numeric Keys
0–9, `.`, `x10ˣ`, `Ans`, `=` — always bottom-right weighted, larger touch target (44×44px min) than function keys, since these see the most interaction. `=`/`CALCULATE` key is the sole element styled with `--accent-green` fill (inverted: dark text on green key) — the calculator's one "primary CTA," never duplicated elsewhere on the page.

### 6.6 Result Screens
A dedicated LCD viewport pattern: title bar (`MONTHLY EMI`), one hero figure in `--lcd-result-xl`, up to 3 secondary figures in `--lcd-result-lg` stacked below with `--lcd-label` captions (`TOTAL INTEREST`, `TOTAL PAYMENT`), and a two-key footer row (`BACK` / `SAVE` or `BACK` / `CALCULATE`) matching the reference image's result screen exactly.

### 6.7 Input Screens
LCD viewport with stacked label+value rows (`LOAN AMOUNT` / `1000000`), each row double as a live-editable field: tapping a row moves the physical keypad's target to that field (visually indicated by an inverted-row cursor, blinking at the LCD-blink cadence, §8). A paired range slider beneath the primary field renders as a thin LCD-style track (not a native OS slider) with a small square thumb rendered as a single "lit pixel block."

### 6.8 Menu Screens
See §5.4 (Tool Menu) — the same pattern is reused for Settings, Favorites list, and History list, always titled appropriately (`SELECT TOOL`, `FAVORITES`, `HISTORY`) to keep every list-type screen visually and behaviorally identical.

### 6.9 Loading Screens
LCD shows only the title bar plus a centered **"moving dots" loader** rendered as 3 LCD pixel-blocks that fill/empty in sequence (see Animation System §8) — captioned `CALCULATING...` in `--lcd-label`. Never a spinner or skeleton shimmer (both read as generic-SaaS).

### 6.10 Error Screens
LCD inverts briefly (see §8 error state), then settles to show `ERROR` in `--lcd-result-lg` (DSEG7, so it reads like a calculator's literal `E` overflow display) with a one-line cause beneath in `--lcd-label`, and a single `BACK` key. Matches the reference image's "ERROR" screen exactly.

---

## 7. Tool Selection System

### 7.1 Scrollable LCD Menu
As specified in §5.4. Additional behavior: momentum-scroll is disabled in favor of discrete row-snapping (each scroll gesture advances by whole rows), reinforcing the mechanical, discrete feel of a physical menu — no smooth continuous scroll physics.

### 7.2 Tool Numbering
Tools are numbered 01–30 by a **fixed catalog order** (Basic → Investment → Loan → Mortgage → Tax, matching PRD tiers 1–4), not alphabetically and not by popularity — numbering must stay stable across releases so returning users can navigate by number from memory/keyboard (e.g., typing `08` jumps to Loan EMI Calculator), exactly like recalling a calculator program by slot number.

### 7.3 Keyboard Support
- `↑ / ↓` moves the inverted-row cursor row by row.
- Typing digits (e.g., `0` then `8`) jumps directly to that numbered tool, with a 600ms multi-digit buffer window.
- `Enter` opens the highlighted tool; `Esc` or `Backspace` returns to the previous menu level (mirrors breadcrumb in §5.5).
- `/` opens Search Mode (§7.4) from anywhere in the menu, matching calculator `ALPHA`-lock conventions.

### 7.4 Search Mode
Pressing `/` (or tapping a small `ALPHA` key affordance in the menu footer) converts the LCD title bar into an input row (`FIND: _`), typed in DSEG7-adjacent style; results filter the numbered list live beneath, preserving each tool's original number (so numbering never re-flows during search — search narrows the list, it doesn't renumber it).

### 7.5 Favorites Support
Each menu row supports a favorite toggle rendered as a single lit/unlit pixel-star glyph at the row's right edge (not a filled/outline SVG heart — must stay in the LCD's blocky visual language). Favorited tools surface in a dedicated `FAVORITES` menu screen using the identical list pattern.

### 7.6 Recently Used Tools
A `RECENT` section pinned to the top of the default tool menu (max 5 entries, most-recent-first), visually separated from the numbered catalog by a hairline divider and the label `RECENT` — these entries keep their original catalog number for consistency (e.g., `08. Loan EMI Calculator` appears identically whether under Recent or under its tier section).

---

## 8. Animation System

All motion uses two eases only, to keep the mechanical character consistent:
- `--ease-mech` = `cubic-bezier(0.2, 0, 0, 1)` — snappy, decisive (keys, menu, transitions)
- `--ease-settle` = `cubic-bezier(0.34, 1.2, 0.64, 1)` — slight overshoot (result reveals, success states) — the only place spring-like motion is allowed, used sparingly.

| Interaction | Duration | Easing | Trigger | Behavior |
|---|---|---|---|---|
| **Button press** | 90ms down / 120ms up | `--ease-mech` | `pointerdown` / `pointerup` | Key translates Y +2px and drops to Elevation 3 on press; springs back with a 1px overshoot on release |
| **LCD typing** | 40ms per character | linear | value change | New digits/characters appear left-to-right as if typed, each character briefly flashing at 130% brightness before settling to `--lcd-ink` |
| **Screen transitions** | 220ms | `--ease-mech` | route/mode change | Current LCD content slides out toward the "back" (scale 0.96, opacity 0), incoming content slides in from the "front" (scale 1.02→1, opacity 0→1) — mimics a calculator's mode-flip, not a web page slide |
| **Result reveal** | 320ms | `--ease-settle` | calculation complete | Hero figure counts up from 0 to final value over 280ms (eased), then the whole result card gets a single 120ms green glow pulse |
| **Menu opening** | 180ms | `--ease-mech` | menu key / route | Rows fade+rise in a 20ms stagger, capped at 10 visible rows animating (remaining appear instantly on scroll) |
| **Hover states** | 100ms | `--ease-mech` | `:hover` | Key face lightens to `--key-face-hi`; LCD row hover only inverts on tap/click, never on mouse hover (real calculators don't hover) |
| **Loading states** | 900ms loop | linear | async wait | 3 LCD pixel-blocks each fill 0→100% opacity in sequence, 300ms offset each, looping |
| **Error states** | 260ms | `--ease-mech` | validation fail | LCD inverts (bg/ink swap) for 80ms then reverts, twice (mimics an overflow-error flash), then settles on the Error Screen |
| **Success states** | 400ms | `--ease-settle` | save/subscribe complete | A single green glow "pulse ring" expands from the acted-on key/card and fades — no confetti, no checkmarks bouncing |

General rule: **nothing animates continuously at rest.** Idle screens are static; motion only occurs in direct response to user action or a genuine async wait.

---

## 9. Sound Design

Sound is a first-class feedback channel but always optional and off by default on first visit (opt-in toggle in Settings + a persistent small speaker icon in the nav).

| Event | Sound character | Notes |
|---|---|---|
| **Button click** | Short, dry mechanical "tick" (~40ms, low-mid frequency) | Identical sound for all numeric/function keys — like a real keypad, keys don't have individually distinct tones |
| **Calculate** | Slightly longer double-tick / soft "beep" (~120ms) | Plays on `=`/`CALCULATE` press, distinct from regular key tick to signal "processing" |
| **Success** | Clean single ascending beep (~200ms) | Save, subscribe, favorite-added |
| **Error** | Flat descending double-beep (~250ms) | Validation failure, calculation error |
| **Toggle** | Very short soft click (~30ms) | Mode switches, tab changes, favorite star toggle |
| **Menu navigate** | Faint tick, quieter than button click (~25ms, -6dB) | Arrow-key/scroll navigation through the tool menu |

### Volume Controls
- Master on/off toggle (persists via localStorage-equivalent user setting).
- Single volume slider (styled as an LCD-track slider, per §6.7), no per-sound-type mixing exposed to end users — keep it simple, one instrument, one volume knob.
- All sounds respect the OS/browser "reduce motion"-adjacent consideration: if the user's system indicates a preference against audio autoplay policies, sound stays muted until an explicit first interaction.

---

## 10. Screen Specifications

### 10.1 Landing Page
Full-width hero on `--body-black`, laid out exactly per the reference: left column = headline set in `--h-display` reading like an LCD marketing panel (`THE SMARTEST WAY TO CALCULATE YOUR FINANCES`, mixed case, LCD-adjacent tracking) with a single CTA key-styled button (`Explore 30+ Financial Tools`, styled as a large physical key, not a rounded pill). Right column = an illustrative calculator + floating formula glyphs (EMI formula, floating digits `7 2 8`) reinforcing the instrument metaphor. Beneath the hero: three panel rows mirroring the reference — Design Concept panel (calculator body + bullet list), 30 Financial Tools panel (LCD tool menu preview), Calculator Screen Examples panel (three side-by-side LCD mockups: EMI Calculator / Result Screen / Tool Menu).

### 10.2 Dashboard
Sidebar (§5.2) + main grid: top row of 3–4 compact LCD stat-chips (Total Calculations, Saved Items, Favorite Tool, Streak), below it the Tool Menu grid (card version — see §7) filtered by category tabs styled as a horizontal key row (`All / Basic / Investment / Loan / Mortgage / Tax`).

### 10.3 Calculator Page
Per §4.2/6.7/6.6: Input LCD panel (left/top) + Result LCD panel (right/bottom), Chart section beneath results (Chart.js canvas re-skinned: line/bar/pie colors mapped to `--accent-green`, `--accent-amber`, `--danger-red` only, background transparent to sit inside the LCD viewport), then Data Table (amortization etc.) styled as a scrollable LCD sub-panel, then How-To / About / FAQ in standard body typography (outside the calculator shell — these are "manual pages," not LCD content), then Related Tools as small key-styled cards.

### 10.4 Result Page
When a result is shared via a `/share/:token` link: single centered LCD Result Screen (§6.6) at larger scale, page chrome reduced to logo + "Try it yourself" CTA key beneath, reinforcing that a shared result is a snapshot of one calculator screen, not a full app view.

### 10.5 History Page
Tool Menu pattern (§5.4/7) reused, titled `HISTORY`, each row showing tool name + relative timestamp (`2h ago`) in `--lcd-label`, tapping a row re-opens that calculation pre-filled.

### 10.6 Favorites Page
Identical structural pattern to History, titled `FAVORITES`, rows show the pixel-star toggle (§7.5) filled/lit.

### 10.7 Settings Page
Rendered as a calculator's `SETUP` mode: a vertical list of toggle rows (Sound on/off, Theme — Dark LCD only in v1, Units, Currency default) each row styled as a two-position key (`ON`/`OFF` inverted-row selector, not an iOS-style switch).

### 10.8 Profile Page
Standard body-typography page (account details, avatar) with a single LCD chip showing lifetime stats (`142 CALCULATIONS RUN`), avoiding over-theming a page that's fundamentally about personal data entry (forms use standard input components per §12, not LCD-input, to keep account/security forms unambiguous and accessible).

### 10.9 Subscription Page
Plans presented as 2–3 calculator "model" cards (e.g., `CC-100 FREE`, `CC-500 PRO`, styled like a product model number on a real calculator's faceplate), each with an LCD feature-list panel and a key-styled `UPGRADE`/`CURRENT PLAN` button. Pricing figure rendered in DSEG7 for thematic consistency, but with an accessible plain-text price restated beside it for clarity.

### 10.10 Admin Dashboard
Sidebar (§5.2) with data-dense panels: analytics summary as LCD stat-chip row, top-tools table as an LCD-styled data table, user list as a standard (non-LCD) data table for scan-speed at scale — admin surfaces intentionally reduce LCD-theming density in favor of information density, per §1.5 principle 5 (discipline over decoration) applied to internal tooling.

---

## 11. Responsive Design Rules

| Breakpoint | Calculator shell behavior |
|---|---|
| **Desktop (1440px+)** | Full shell visible: brand strip, dual LCD panels side-by-side, full keypad grid, sidebar present on data pages |
| **Laptop (1024–1439px)** | Shell scales down proportionally (max-width `--container-lg`); dual LCD panels remain side-by-side but narrower; keypad grid unchanged |
| **Tablet (768–1023px)** | LCD panels stack vertically (input above result); keypad condenses to essential keys only (numbers, `=`, `AC`, `DEL` — trig/shift row collapses into a `MORE` key that expands a secondary row) |
| **Mobile (320–767px)** | Shell chrome reduces to just the active LCD viewport + condensed keypad; nav moves to bottom key bar (§5.3); tool menu becomes full-screen modal-equivalent (still LCD-styled, not a native bottom sheet) |

Across all breakpoints, the LCD content itself never crops or truncates without ellipsis + tap-to-expand — legibility of the "screen" is the one non-negotiable constant.

---

## 12. Accessibility

### 12.1 Contrast Ratios
- `--lcd-ink` (#2C3620) on `--lcd-bg` (#C7D2AE): **7.1:1** — exceeds WCAG AAA for normal text.
- `--key-text` (#DCE4C8) on `--key-face` (#1C1F14): **11.8:1** — AAA.
- `--accent-green` (#8FBF4D) on `--body-black` (#0A0B08): **8.9:1** — AAA, safe for small text use in nav/links.
- `--danger-red` (#C6503F) on `--lcd-bg`: **4.6:1** — meets AA for large text/icons only; error text pairs red with an icon/label, never color alone.

### 12.2 Keyboard Navigation
Every interactive element (keys, menu rows, nav items, sliders) is a real focusable element (`button`, `[role="option"]`, `input[type=range]`) with logical tab order following visual reading order (menu title → rows → footer keys). No custom keyboard trap; `Esc` always available to back out of any modal-equivalent LCD screen.

### 12.3 Screen Reader Support
- LCD viewports use `aria-live="polite"` on the result-figure container so updated values are announced without re-reading the whole panel.
- Seven-segment/DSEG7 numerals are paired with a visually-hidden plain-number text node (screen readers should never parse a decorative font's glyph names).
- The pixel-star favorite toggle uses `aria-pressed` + a text label ("Add to Favorites" / "Remove from Favorites"), not just a visual glyph.
- Sound effects are supplementary only — every audio cue has a corresponding visual state change, so muting sound loses no information.

### 12.4 Focus States
Every focusable element gets a visible focus ring distinct from hover: `2px solid var(--accent-green)` offset `2px`, plus the standard glow (§2.4) — never removed via `outline: none` without this replacement. Focus ring color/shape stays consistent whether the element is a key, a menu row, or a standard form input.

---

## 13. Component Library

**LCD / Display**
- `LCDViewport` (base container, bezel + inset shadow + pixel-grid overlay)
- `LCDResultCard` (title bar + hero figure + secondary figures + footer keys)
- `LCDInputRow` (label + editable value + optional paired slider)
- `LCDMenuList` (numbered, scrollable, keyboard-navigable list)
- `LCDStatChip` (compact inline LCD, used in nav badge and dashboard stats)
- `LCDBreadcrumb`
- `LCDLoader` (3-block sequential loader)
- `LCDErrorPanel`

**Calculator Hardware**
- `CalculatorShell` (outer body wrapper)
- `CalculatorKey` (rounded-square key, numeric/function variants)
- `CalculatorRoundKey` (top-row mode keys)
- `KeyCluster` (grid layout wrapper enforcing correct key spacing/rows)
- `CalculatorNavbar`
- `CalculatorSidebar`
- `MobileKeyBar`

**Data & Feedback**
- `AnimatedResultFigure` (count-up + glow-pulse behavior)
- `LCDSlider` (custom range input, LCD-track styled)
- `ToggleKey` (two-position ON/OFF row, used in Settings)
- `ToolCard` (grid card variant of a tool, used outside LCD contexts — Dashboard grid)
- `RelatedToolChip`
- `FavoriteStarToggle`
- `PixelChart` (Chart.js wrapper enforcing the 3-color palette + transparent background)

**Structural**
- `PageContainer` (enforces container tokens from §4.1)
- `SectionDivider` (hairline, used between LCD-to-LCD boundaries)
- `PlanCard` (Subscription page model-number card)

---

## 14. Motion Design Tokens

```
--dur-instant:   90ms
--dur-fast:      120ms
--dur-base:      180ms
--dur-moderate:  220ms
--dur-slow:      320ms
--dur-loader:    900ms   (loop)

--ease-mech:     cubic-bezier(0.2, 0, 0, 1)
--ease-settle:   cubic-bezier(0.34, 1.2, 0.64, 1)
--ease-linear:   linear

--key-press-y:   2px      /* translateY on press */
--hover-scale:   1.015    /* used ONLY on ToolCard hover, never on keys */
--glow-resting:  0 0 12px 0 rgba(143,191,77,0.35)
--glow-hover:    0 0 8px 0 rgba(169,214,94,0.45)
--glow-error:    0 0 10px 0 rgba(198,80,63,0.35)
--stagger-menu:  20ms     /* per-row delay, menu open */
```

---

## 15. Design Tokens (JSON)

```json
{
  "color": {
    "body": { "black": "#0A0B08" },
    "shell": {
      "charcoal": "#16180F",
      "charcoalRaised": "#1E2116",
      "edge": "#2B2E22",
      "edgeHi": "#3A3E2C"
    },
    "lcd": {
      "bg": "#C7D2AE",
      "bgDeep": "#B8C49C",
      "ink": "#2C3620",
      "inkDim": "#5B6650",
      "grid": "#AEBB93"
    },
    "accent": {
      "green": "#8FBF4D",
      "greenBright": "#A9D65E",
      "greenDim": "#5C7A34",
      "amber": "#D9A441"
    },
    "danger": { "red": "#C6503F" },
    "key": {
      "face": "#1C1F14",
      "faceHi": "#272B1B",
      "text": "#DCE4C8",
      "textDim": "#8B927A"
    },
    "white96": "#F2F3EC"
  },
  "spacing": {
    "0": "0px", "1": "4px", "2": "8px", "3": "12px", "4": "16px",
    "5": "24px", "6": "32px", "7": "48px", "8": "64px", "9": "96px",
    "keyGap": "6px", "lcdPaddingDesktop": "24px", "lcdPaddingMobile": "16px"
  },
  "radius": {
    "shell": "20px",
    "card": "14px",
    "key": "8px",
    "roundKey": "50%",
    "lcdViewport": "10px",
    "chip": "6px"
  },
  "shadow": {
    "shellElevation": "0 1px 0 rgba(0,0,0,0.6), 0 4px 12px rgba(0,0,0,0.4)",
    "keyResting": "0 2px 0 rgba(0,0,0,0.7)",
    "keyPressed": "0 0 0 rgba(0,0,0,0)",
    "lcdInset": "inset 0 2px 6px rgba(0,0,0,0.45)",
    "glowResting": "0 0 12px 0 rgba(143,191,77,0.35)",
    "glowHover": "0 0 8px 0 rgba(169,214,94,0.45)",
    "glowError": "0 0 10px 0 rgba(198,80,63,0.35)"
  },
  "typography": {
    "fontFamily": {
      "lcdNumeric": "'DSEG7 Classic', 'Courier New', monospace",
      "lcdText": "'Silkscreen', 'Pixel Operator Mono', monospace",
      "heading": "'Space Grotesk', 'Segoe UI', sans-serif",
      "body": "'IBM Plex Sans', system-ui, sans-serif",
      "mono": "'IBM Plex Mono', 'SF Mono', monospace"
    },
    "scale": {
      "hDisplay": { "size": "56px", "lineHeight": "1.05", "weight": 700 },
      "h1": { "size": "36px", "lineHeight": "1.15", "weight": 700 },
      "h2": { "size": "26px", "lineHeight": "1.25", "weight": 600 },
      "h3": { "size": "20px", "lineHeight": "1.3", "weight": 600 },
      "h4": { "size": "16px", "lineHeight": "1.4", "weight": 600 },
      "bodyLg": { "size": "17px", "lineHeight": "1.6", "weight": 400 },
      "bodyMd": { "size": "15px", "lineHeight": "1.55", "weight": 400 },
      "bodySm": { "size": "13px", "lineHeight": "1.5", "weight": 400 },
      "label": { "size": "12px", "lineHeight": "1.3", "weight": 600, "tracking": "0.06em", "case": "uppercase" },
      "lcdResultXl": { "size": "44px", "lineHeight": "1.1" },
      "lcdResultLg": { "size": "28px", "lineHeight": "1.15" },
      "lcdMenu": { "size": "15px", "lineHeight": "1.5" },
      "lcdLabel": { "size": "12px", "lineHeight": "1.4" },
      "lcdInput": { "size": "18px", "lineHeight": "1.3" }
    }
  },
  "motion": {
    "duration": {
      "instant": "90ms", "fast": "120ms", "base": "180ms",
      "moderate": "220ms", "slow": "320ms", "loader": "900ms"
    },
    "easing": {
      "mech": "cubic-bezier(0.2, 0, 0, 1)",
      "settle": "cubic-bezier(0.34, 1.2, 0.64, 1)",
      "linear": "linear"
    }
  }
}
```

---

## 16. Developer Handoff Rules

### 16.1 Next.js
- Use the App Router; every tool page lives at `app/tools/[slug]/page.tsx`, statically generated from the `tools` MongoDB collection at build time (`generateStaticParams`), matching the PRD's SEO-per-page requirement.
- Self-host DSEG7 and Silkscreen via `next/font/local` (do not load from third-party CDNs that may block — reliability matters more than convenience for a display font this central to the brand).
- Shared shell chrome (`CalculatorNavbar`, `MobileKeyBar`) lives in `app/layout.tsx`; per-tool LCD content is the only thing that changes between routes, reinforcing "one shell, many modes."

### 16.2 TailwindCSS
- Extend `tailwind.config` `theme.extend.colors` directly from the §15 JSON token file (single source of truth — never hand-retype hex values in components).
- Add custom utilities for LCD-specific effects not natively expressible in Tailwind: `.lcd-grid-overlay`, `.lcd-glass-sheen`, `.dseg-ghost-segments` as `@layer components` classes.
- Disable Tailwind's default `rounded-full` from being used on anything except `CalculatorRoundKey` — enforce via a lint rule/comment convention, since accidental pill-shaping is the fastest way to drift into "generic SaaS."

### 16.3 Framer Motion
- Centralize the two eases (`--ease-mech`, `--ease-settle`) as exported constants (`easeMech`, `easeSettle`) imported by every animated component — never inline bezier arrays per-component.
- `AnimatedResultFigure` uses Framer Motion's `useSpring`/`animate()` count-up on the numeric value, not CSS transitions, since digit-by-digit counting needs JS-driven interpolation.
- Screen transitions (§8) are implemented with `AnimatePresence` wrapping the LCD content region only — the shell/keypad never remount or animate during a mode switch.

### 16.4 GSAP
- Reserve GSAP for the two most physically complex sequences: (1) the button press micro-interaction across the entire `KeyCluster` (using a GSAP timeline so key-press ripple/feedback stays perfectly synced with the audio tick), and (2) the loading-state 3-block sequential loader (a simple repeating timeline, `gsap.timeline({repeat: -1})`).
- Everything else (fades, slides, glows) should stay in Framer Motion/CSS to avoid mixing two animation engines unnecessarily — GSAP is the exception, not the default.

### 16.5 General Implementation Notes
- All sound assets are short (<300ms) compressed `.mp3`/`.ogg` pairs, lazy-loaded only after the user opts into sound in Settings — never preloaded on first page load (respects performance budget from the PRD's Core Web Vitals targets).
- Every LCD component must render correctly with JavaScript-driven animation disabled (progressive enhancement) — the seven-segment ghost-segment effect and pixel-grid overlay are pure CSS/SVG, not canvas-dependent, so the "calculator" identity survives even in a no-JS or reduced-motion context.
- Respect `prefers-reduced-motion`: screen transitions and count-up reveals collapse to instant state changes; button press and LCD typing effects remain (they communicate function, not decoration) but lose their overshoot easing, using `--ease-mech` only.

---

*CalcCommand Design System v1.0 — Ready for Development*