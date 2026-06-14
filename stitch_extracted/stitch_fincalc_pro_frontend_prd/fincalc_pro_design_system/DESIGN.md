---
name: FinCalc Pro Design System
colors:
  surface: '#f7fbf1'
  surface-dim: '#d8dbd2'
  surface-bright: '#f7fbf1'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f5ec'
  surface-container: '#ecefe6'
  surface-container-high: '#e6e9e0'
  surface-container-highest: '#e0e4db'
  on-surface: '#191d17'
  on-surface-variant: '#41493e'
  inverse-surface: '#2d322c'
  inverse-on-surface: '#eff2e9'
  outline: '#717a6d'
  outline-variant: '#c0c9bb'
  surface-tint: '#2a6b2c'
  primary: '#00450d'
  on-primary: '#ffffff'
  primary-container: '#1b5e20'
  on-primary-container: '#90d689'
  inverse-primary: '#91d78a'
  secondary: '#006e1c'
  on-secondary: '#ffffff'
  secondary-container: '#98f994'
  on-secondary-container: '#0c7521'
  tertiary: '#6b1d3d'
  on-tertiary: '#ffffff'
  tertiary-container: '#883454'
  on-tertiary-container: '#ffaec6'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#acf4a4'
  primary-fixed-dim: '#91d78a'
  on-primary-fixed: '#002203'
  on-primary-fixed-variant: '#0c5216'
  secondary-fixed: '#98f994'
  secondary-fixed-dim: '#7ddc7a'
  on-secondary-fixed: '#002204'
  on-secondary-fixed-variant: '#005313'
  tertiary-fixed: '#ffd9e2'
  tertiary-fixed-dim: '#ffb1c8'
  on-tertiary-fixed: '#3e001d'
  on-tertiary-fixed-variant: '#7a2949'
  background: '#f7fbf1'
  on-background: '#191d17'
  surface-variant: '#e0e4db'
typography:
  display-result:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-h1:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-h2:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  headline-h1-mobile:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  container-max: 1200px
  gutter: 24px
  margin-desktop: 48px
  margin-mobile: 16px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
---

## Brand & Style
The design system is engineered for precision, reliability, and financial clarity. The target audience includes professionals, investors, and homeowners who require high-utility tools for complex calculations. 

The visual style is **Corporate / Modern**, emphasizing a clean, "data-first" interface. It prioritizes high legibility and a logical hierarchy to instill confidence and trust. The interface avoids unnecessary flourishes, focusing instead on structural integrity, clear information grouping, and a systematic approach to density.

## Colors
The palette is rooted in "Financial Green," symbolizing growth, stability, and prosperity. 

- **Primary & Secondary:** Used for brand presence, primary actions, and success states.
- **Danger:** Reserved strictly for error states, negative financial trends, or destructive actions (e.g., "Clear All Data").
- **Neutral Scale:** A rigorous scale of grays ensures high contrast ratios for accessibility.
- **Thematic Logic:** In dark mode, surface colors shift to deep charcoals to reduce eye strain during prolonged analysis while maintaining the saturation of the primary green accents.

## Typography
This design system utilizes **Inter** (system-ui preference) for its exceptional legibility and neutral, professional tone. 

The "Result" style is the centerpiece of the system, utilizing `tabular-nums` to ensure that digits align perfectly in vertical columns, which is critical for financial comparisons. Headlines use slightly tighter letter spacing to maintain a sturdy, authoritative feel, while body copy remains open for readability.

## Layout & Spacing
The system employs a **12-column fluid grid** for desktop, transitioning to a **4-column grid** for mobile. 

- **Alignment:** Consistent 8px base unit for all padding and margins.
- **Rhythm:** Input fields and labels should follow a "tight stack" (8px), while distinct card sections use a "loose stack" (32px).
- **Responsive Behavior:** On mobile, side-by-side inputs (e.g., "Interest Rate" and "Loan Term") reflow to a single-column vertical stack to ensure large touch targets and legible text.

## Elevation & Depth
The depth model is restrained and functional. We use **Tonal Layers** combined with **Ambient Shadows** to define the interactive hierarchy.

- **Background:** Flat #F5F5F5 (#121212 in dark mode).
- **Cards:** Elevated with a subtle `0 2px 12px` shadow with 8% opacity (black tint in light mode, deep indigo/black tint in dark mode).
- **Inputs:** Inset shadows are avoided. Instead, use a 1px border that thickens to 2px on focus using the Primary Green color.
- **Modals/Overlays:** Use a higher elevation shadow and a 40% opacity backdrop blur to isolate calculation results from the background inputs.

## Shapes
The shape language balances modern approachability with structured professionality.

- **Containers/Cards:** 12px corner radius to softly frame large data sets.
- **Interactive Elements:** 8px radius for buttons, input fields, and dropdowns. This slight reduction in radius compared to containers creates a nested visual harmony.
- **Status Indicators:** Chips and badges use a full "pill" radius (999px) to distinguish them from actionable buttons.

## Components
### Buttons
- **Primary:** Solid #1B5E20 background with White text. Bold weight.
- **Secondary:** Border #1B5E20 with Primary Green text.
- **Ghost:** No border or background; used for "Cancel" or "Reset" actions.

### Input Fields
- **State:** Default has a 1px #E0E0E0 border. On focus, the border transitions to #43A047 with a subtle outer glow of the same color.
- **Labels:** Always positioned above the input, never floating, to ensure the user always has context during data entry.

### Cards
- White (#FFFFFF) background in light mode, #1E1E1E in dark mode.
- Internal padding is strictly 24px on all sides to prevent data "clumping."

### Data Tables
- Use subtle zebra-striping (2% opacity of primary color) for long calculation schedules (e.g., Amortization Tables) to help eye-tracking across rows.

### Result Callouts
- Large calculation results should be featured in a high-contrast container (Secondary Green background with White text) or use the "Display Result" typography style with a Primary Green color.