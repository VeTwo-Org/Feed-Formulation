# VeTwo UI Design System

**Status:** Living reference — token governance aligned 2026-12-29 (Roadmap Phase A)
**Audience:** Engineers, designers, and AI agents editing the Next.js web UI.
**Companion documents:**

- [`token-governance-decision.md`](token-governance-decision.md) — source-of-truth flow, package retirement, dead-token decisions, validator contract
- [`ui-audit-report.md`](ui-audit-report.md) — current-state audit and severity rationale
- [`design-token-change-report.md`](design-token-change-report.md) — exact token changes and verification
- [`design-modernization-roadmap.md`](design-modernization-roadmap.md) — phased follow-up work
- [`modern-web-guidance-policy.md`](modern-web-guidance-policy.md) — mandatory web-platform guidance workflow and skill routing

The visual north star remains the "Monochrome Veterinary Field Guide" described in
[`DESIGN.md`](../../DESIGN.md). This document describes how the system is actually
implemented today. Where the implementation and the narrative diverge, the gap is
listed in the audit and roadmap rather than hidden.

---

## 1. Architecture

The UI styling stack is:

```text
tokens/Color.css            raw primitives (neutral ink scale + night surfaces)
        │
        ▼
tokens/tokens.css           semantic CSS custom properties (:root + .dark)
        │
        ▼
styles/globals.css          Tailwind CSS v4 @theme inline mapping + base layer
        │
        ▼
app/ + components/          Tailwind utilities and component styles
```

`tokens/design-tokens.json` is the **declarative token catalogue** (documentation,
tooling input, and the only JSON import used by the app: `colorLight.background`
for the light `viewport.themeColor`). It is **not** mechanically generated into CSS
and never overrides `tokens/tokens.css`. The effective runtime authority for
colours, spacing, radii, shadows, and focus styling is `tokens/tokens.css` +
`styles/globals.css`. The catalogue is kept mechanically consistent with the
runtime CSS by `pnpm tokens:check` (`scripts/tokens/validator.ts`), which also
checks missing references, duplicate keys, valid hex, light/dark parity, a WCAG 2.2
text/control/focus contrast matrix, and JSON↔CSS parity. See
[`token-governance-decision.md`](token-governance-decision.md).

`packages/design-tokens/` is formally retired and stays deleted. The historical
`docs/design-tokens/` documents describe that retired package and old
`tokens:*` scripts; each carries a historical/superseded banner, and
[`docs/design-tokens/README.md`](../design-tokens/README.md) indexes their status.
Do not use them as current implementation guidance.

### Theme switching

- Theme is a `.dark` class on `<html>`. `app/layout.tsx` wraps the app in
  `ThemeProvider` (`defaultTheme="light"`, `enableSystem={false}`,
  `disableTransitionOnChange`).
- The active header control is `components/grootstudio/theme-toggler.tsx`:
  it writes `localStorage.theme`, toggles `.dark` after a curtain transition, and
  relies on CSS transitions for the visual change. `ThemeToggle` in
  `components/providers/ThemeProvider.tsx`, `DarkTheme.tsx`, and
  `HeaderThemeToggle.tsx` are duplicate/alternate implementations.
- The `@custom-variant dark (&:where(.dark, .dark *));` declaration in
  `styles/globals.css` is what makes Tailwind `dark:` utilities respond to the
  class rather than the OS preference.
- `color-scheme` is set on `:root` (`light`) and `.dark` (`dark`) so native
  controls and scrollbars follow the active theme.
- The viewport `themeColor` is currently light-only (`#FFFFFF`); dark parity is
  roadmap Phase C.

---

## 2. Color tokens

Strictly monochrome: no hue is permitted. Status, selection, and emphasis are
communicated with tonal steps plus text, icon, or pattern.

### Primitives (`tokens/Color.css`)

| Token                     | Value     | Role                                                      |
| ------------------------- | --------- | --------------------------------------------------------- |
| `--color-white`           | `#ffffff` | Paper / light surface, inverse text                       |
| `--color-black`           | `#000000` | Raw black primitive (no longer used as the dark canvas)   |
| `--color-ink-50`          | `#fafafa` | Dark primary text and controls                            |
| `--color-ink-100`         | `#f5f5f5` | Light secondary/muted surfaces, dark secondary foreground |
| `--color-ink-200`         | `#e5e5e5` | Light chart/tonal step                                    |
| `--color-ink-300`         | `#d4d4d4` | Light decorative border, dark muted text/destructive      |
| `--color-ink-400`         | `#a3a3a3` | Tertiary tones, dark chart step                           |
| `--color-ink-500`         | `#737373` | **Input boundaries in both themes**, mid chart step       |
| `--color-ink-600`         | `#525252` | Light muted text, metadata                                |
| `--color-ink-700`         | `#404040` | Light destructive/soft ink, dark chart step               |
| `--color-ink-800`         | `#262626` | Species accent step                                       |
| `--color-ink-900`         | `#171717` | Light secondary foreground                                |
| `--color-ink-950`         | `#0a0a0a` | Light primary text, actions, focus ring                   |
| `--color-night-surface`   | `#0c0c0c` | Dark page canvas and sidebar                              |
| `--color-night-elevated`  | `#141414` | Dark cards and paper panels                               |
| `--color-night-popover`   | `#1a1a1a` | Dark popovers, muted surface                              |
| `--color-night-secondary` | `#1c1c1c` | Dark secondary surface and sidebar accent                 |
| `--color-night-rule`      | `#2e2e2e` | Dark hairline/decorative dividers                         |

### Semantic tokens (`tokens/tokens.css`)

| Semantic role                                | Light                     | Dark                     | Notes                                     |
| -------------------------------------------- | ------------------------- | ------------------------ | ----------------------------------------- |
| `--background`                               | `#ffffff`                 | `#0c0c0c`                | Page canvas                               |
| `--foreground`                               | `#0a0a0a`                 | `#fafafa`                | Primary text                              |
| `--card` / `--card-foreground`               | `#ffffff` / `#0a0a0a`     | `#141414` / `#fafafa`    | Panels/cards                              |
| `--popover` / `--popover-foreground`         | `#ffffff` / `#0a0a0a`     | `#1a1a1a` / `#fafafa`    | Menus/popovers                            |
| `--primary` / `--primary-foreground`         | `#0a0a0a` / `#ffffff`     | `#fafafa` / `#0a0a0a`    | Primary actions                           |
| `--secondary` / `--secondary-foreground`     | `#f5f5f5` / `#171717`     | `#1c1c1c` / `#f5f5f5`    | Secondary surfaces                        |
| `--muted` / `--muted-foreground`             | `#f5f5f5` / `#525252`     | `#1a1a1a` / `#d4d4d4`    | Muted surface + supporting text           |
| `--accent` / `--accent-foreground`           | `#0a0a0a` / `#ffffff`     | `#fafafa` / `#0a0a0a`    | Monochrome accent                         |
| `--destructive` / `--destructive-foreground` | `#404040` / `#ffffff`     | `#d4d4d4` / `#0a0a0a`    | Error/destructive tone (never hue alone)  |
| `--border`                                   | `#d4d4d4`                 | `#2e2e2e`                | Decorative hairline (intentionally < 3:1) |
| `--input`                                    | `#737373`                 | `#737373`                | Control boundary (≥ 3:1, WCAG 1.4.11)     |
| `--ring`                                     | `#0a0a0a`                 | `#fafafa`                | Focus ring                                |
| `--chart-1` … `--chart-5`                    | ink 950→300               | ink 50→600               | Monochrome data ramp                      |
| `--sidebar*`                                 | ink 50 canvas, ink 950 fg | night surface, ink 50 fg | Sidebar shell                             |
| `--species-accent-1` … `-8`                  | ink ramp                  | ink ramp                 | Species tonal accents (never hue)         |

### Measured contrast

WCAG 2.2 relative luminance is
`L = 0.2126 R + 0.7152 G + 0.0722 B` where each channel is linearised from sRGB
(`c ≤ 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055)^2.4`), and contrast is
`(L_lighter + 0.05) / (L_darker + 0.05)`.

| Pair                                | Ratio   | Requirement           | Result |
| ----------------------------------- | ------- | --------------------- | ------ |
| Light primary on white              | 19.80:1 | 4.5:1 text            | PASS   |
| Light muted (`#525252`) on white    | 7.81:1  | 4.5:1 text            | PASS   |
| Light `--input` on white            | 4.74:1  | 3:1 non-text (1.4.11) | PASS   |
| Light focus ring on white           | 19.80:1 | 3:1 non-text          | PASS   |
| Dark primary on `#0c0c0c`           | 18.74:1 | 4.5:1 text            | PASS   |
| Dark muted on `#0c0c0c`             | 13.20:1 | 4.5:1 text            | PASS   |
| Dark muted on muted `#1a1a1a`       | 11.74:1 | 4.5:1 text            | PASS   |
| Dark primary on card `#141414`      | 17.65:1 | 4.5:1 text            | PASS   |
| Dark `--input` on `#0c0c0c`         | 4.13:1  | 3:1 non-text          | PASS   |
| Dark `--input` on card `#141414`    | 3.89:1  | 3:1 non-text          | PASS   |
| Dark `--input` on popover `#1a1a1a` | 3.67:1  | 3:1 non-text          | PASS   |
| Dark focus ring on `#0c0c0c`        | 18.74:1 | 3:1 non-text          | PASS   |
| Light decorative border on white    | 1.48:1  | decorative only       | N/A    |
| Dark decorative border on `#0c0c0c` | 1.44:1  | decorative only       | N/A    |

Decorative `--border` is intentionally below 3:1. It must never be the only
visual boundary of an interactive control; use `--input` (or another ≥ 3:1 cue).

---

## 3. Typography

- **Body/UI:** Instrument Sans (variable, latin subset, self-hosted via
  `next/font/google`, CSS variable `--font-instrument`).
- **Display/editorial:** Fraunces (`--font-fraunces`), used for editorial
  headings and figures.
- **Mono/metadata:** IBM Plex Mono 400/500/600 (`--font-plex-mono`), uppercase
  mono labels, numeric tabular data.
- Tailwind aliases in `styles/globals.css`: `font-sans`, `font-display`,
  `font-mono`.
- Reading measure: `.reading-column` caps prose at `--reading-max-width: 840px`
  with a `840px` fallback.
- Declared scale steps (`tokens/design-tokens.json`): 12, 14, 16, 20, 24, 30,
  36, 44, 52 px.

Known issue: ~20 call sites use `text-[9px]`–`text-[11px]` (plus small SVG labels)
and several low-opacity text utilities (`text-muted-foreground/40`–`/60`). Micro
labels are part of the editorial language but need a minimum-size and
contrast policy in roadmap Phase F/E.

---

## 4. Layout, spacing, shape, elevation

- **Content frame:** `max-w-[var(--content-max-width)]` (`1240px`) with `20px`
  mobile and `32px` `sm` gutters across the page shells (`app/page.tsx`,
  `app/learn/page.tsx`, `components/SiteHeader.tsx`,
  `components/FormulationStudioPage.tsx`, `components/SpeciesView.tsx`,
  `components/FormulationStartPage.tsx`, `components/SiteFooter.tsx`).
- **Reading column:** 840 px maximum (`.reading-column`); workflow pages pair it
  with a sticky contents rail.
- **Spacing scale (declared):** 4, 8, 12, 16, 24, 32, 48, 64 px.
- **Radius:** base `--radius: 0.375rem` (6 px). Tailwind v4 scale derived in
  `styles/globals.css`: `sm` 4 px, `md` 6 px, `lg` 10 px, `xl` 14 px, `2xl` 20 px,
  `3xl` 26 px, `4xl` 34 px. The editorial language intends ~2–6 px corners;
  `Button` (`rounded-4xl`) and `Input` (`rounded-3xl`) defaults currently drift
  and are overridden at most call sites. Normalizing the primitives is roadmap
  Phase B.
- **Borders:** 1 px hairlines. Decorative `--border`; control boundaries
  `--input`.
- **Shadows:** `--shadow-card` (`0 1px 2px rgb(0 0 0 / 0.08)` light,
  `0 1px 2px rgb(0 0 0 / 0.4)` dark) and `--shadow-elevated`
  (`0 12px 32px -24px rgb(0 0 0 / 0.3)` light,
  `0 8px 24px rgb(0 0 0 / 0.45)` dark). They are consumed through
  `shadow-[var(--shadow-card)]` / `shadow-[var(--shadow-elevated)]` in `Nav` and
  `HeroCarousel`, and by `.paper-panel` as
  `box-shadow: var(--shadow-card), var(--shadow-elevated)`. The old hard-coded
  `color-mix` shadow on `.paper-panel` was removed in Phase A.
- **Focus:** global `:focus-visible` uses
  `outline: var(--focus-ring-width, 2px) solid color-mix(in oklch, var(--ring) 75%, transparent)`
  and `outline-offset: var(--focus-ring-offset, 2px)`. Component primitives often
  replace the outline with `focus-visible:outline-none focus-visible:ring-*`
  utilities at 30–50 % ring opacity; unifying ring contrast/behaviour is roadmap
  Phase B/F.
- **Overlay:** no dedicated overlay token; Radix overlays use their own utilities.
  The unused `--overlay` token was removed in Phase A.
- **Motion:** no dedicated transition-duration tokens; the unused
  `--transition-fast` / `--transition-base` tokens were removed in Phase A.
  Tailwind animations `fade-in/out`, `pop-in/out`, `slide-in/out-right`,
  `accordion-down/up`. The global `prefers-reduced-motion` rule collapses CSS
  animation/transition durations. JS animations in `Threads`, `BlinkingSquares`,
  `HeroCarousel`, `SmoothScrolling`, `CipherReveal`, `PageTransition`, and
  `ruler-scroll-progress` check `prefers-reduced-motion`; `Nav` GSAP and
  `ThemeToggler` delay still need review (roadmap Phase F).

---

## 5. UI surfaces and component patterns

### App shells

- `app/layout.tsx`: root document (`lang="en"`), font variables, `ThemeProvider`,
  skip link (`Skip to content` → `#main-content`), viewport `themeColor`.
- `SiteChrome` renders `SiteHeader` + `SiteFooter` for general routes and bypasses
  them for the formulation studio, where `FormulationStudioLayout` provides a
  sidebar shell (`SidebarInset id="main-content"`).
- Two headers exist: `components/SiteHeader.tsx` (global, translucent sticky bar
  with `backdrop-blur`, theme toggle, mobile `Sheet`) and
  `components/site-header.tsx` (studio top bar with `SidebarTrigger`). Both use
  `ThemeToggler`.
- `SiteFooter` and `AuthShell` contain hard-coded colours (`#2e2e2e`, `#1a1a1a`,
  `dark:bg-zinc-900`) tracked in roadmap Phase G.

### Editorial pages

- Home (`/`), species routes, `/learn`, and `/learn/[workflowId]` use the
  monochrome editorial layout: ruled rows, serif figures, numbered steps, SVG
  plates, and restrained motion.
- `/learn` lists canonical workflows; `/learn/[workflowId]` renders the workflow
  diagram with a plain `<img>` (`app/learn/[workflowId]/page.tsx:387`, lint
  warning) and long-form reading sections.

### Formulation studio (`/formulation`, `/formulation/[species]/studio`)

- `/formulation` is the species chooser; `/formulation/<Species>/studio` is the
  workspace. Horse is the only engine-backed species; others use
  `MockFormulationBuilder` with explicit unavailable states.
- `ValidatedFormulationBuilder` is the reference form pattern: native
  `select`/`input` with `Label htmlFor`, `aria-required`, `aria-invalid`,
  `aria-describedby`, field errors with `role="alert"`, status messages with
  `role="status"`, and a single submit guard. `FIELD_CLASS` uses
  `h-11 rounded-sm border-input bg-background focus-visible:ring-2`.
- `FormulationResultPanel` is the reference result pattern: semantic tables with
  `<caption>` and `scope="col"/"row"` inside `overflow-x-auto` wrappers
  (`min-w-[640px]`/`min-w-[560px]`); overflow wrappers are keyboard-scrollable
  regions (`role="region"`, `aria-label`, `tabIndex={0}`); failure states render
  table-free alert panels and preserve the previous result with a stale marker.
- `FormulationTable` (species reference) is a semantic table with a visible
  `<caption>`, `scope="col"/"row"` headers, and a keyboard-scrollable
  `overflow-x-auto` region (`role="region"`, `aria-label`, `tabIndex={0}`);
  it has no `<caption>`-less headings — the caption is the table's accessible name.
- `SpeciesView` / `FormulationStudioPage` show an "unavailable" notice when a
  species has no engine-backed feed data; do not invent values or conversions for
  unsupported species.

### Responsive tables

Every data table follows these rules (roadmap Phase D):

- **Accessible name:** every `<table>` has a visible `<caption>` (or `aria-labelledby`)
  plus `scope="col"` on column headers and `scope="row"` on row headers.
- **Scroll boundary:** wide tables sit inside an `overflow-x-auto` wrapper that is
  scoped to the table region only — the page must never gain horizontal overflow.
- **Keyboard scroll:** overflow wrappers that can scroll are focusable regions
  (`role="region"`, `aria-label`, `tabIndex={0}`) so touch and pointer users can
  pan and keyboard users can tab to and arrow-scroll the region. Never add an
  unlabeled focusable wrapper.
- **No silent data loss:** no column or row is hidden at narrow widths. Column
  prioritization only hides genuinely secondary data and always exposes it through
  a deliberate interaction; scientific values, units, totals, and summaries stay
  visible.
- **Semantics preserved:** tables remain real `<table>`/`<thead>`/`<tbody>`/`<tfoot>`
  markup. Numeric cells keep `tabular-nums` and right alignment; units stay in
  their cells; total/summary rows remain in `<tfoot>`.
- **Containers:** page content uses `max-w-[var(--content-max-width)]` (`1240px`)
  with `20px` mobile / `32px` `sm` gutters; nested cards avoid multiple competing
  scroll areas; `.reading-column` caps long-form prose at `840px`.
- **Workflow diagrams:** runtime diagrams are plain ``elements with `alt`,
`loading="lazy"`, and explicit `max-w-[680px]`, inside an `overflow-x-auto`
figure container (documented`` exception — see roadmap Phase D/F).
- **RTL/LTR:** numeric cell ordering is not reversed unless the data model or an
  established interface convention requires it; mixed Arabic/English values and
  units must remain understandable. Unsupported RTL cases are documented, not
  claimed as parity.

### Auth

- `/login` and `/signup` use `AuthShell`, OAuth buttons, and an OAuth-only form
  with a labelled checkbox and status region. `AuthShell` uses `backdrop-blur-md`
  and `dark:bg-zinc-900` on a visual panel (non-token colour; roadmap Phase G).

### Motion and interaction

- Two motion libraries exist (`gsap`, `motion`). Existing motion components
  mostly respect reduced motion. `PageTransition` and `Nav` GSAP are the main
  remaining review targets.
- `ThemeToggler` runs a 550 ms curtain; reduced-motion users should get an
  immediate switch (roadmap Phase F).

---

## 6. Authoring rules

1. **Use semantic tokens** (`bg-background`, `text-muted-foreground`,
   `border-input`, `text-destructive`, etc.) before raw hex/rgba values. No hue.
2. **Never use decorative `--border` as the sole boundary of an interactive
   control**; use `--input`.
3. **Keep focus visible.** Do not remove focus styling without an equivalent
   high-contrast replacement; prefer semantic `focus-visible` rings of ≥ 3:1.
4. **Label every control**, associate errors via `aria-describedby`, announce
   errors (`role="alert"`) and status changes (`role="status"` / `aria-live`).
5. **Tables** need a caption (or accessible name via `aria-labelledby`), header
   `scope`, and an overflow wrapper at narrow widths; verify no page-level
   horizontal overflow.
6. **Respect `prefers-reduced-motion`** in every JS/CSS animation.
7. **No page-level overflow** at 320–390 px; test with the browser at mobile width.
8. **Do not invent scientific values, units, conversions, or empty states** in UI;
   render explicit unavailable/missing states from engine data.
9. **Keep canonical data out of UI presentation**; render engine/presentation
   outputs rather than recomputing nutrition math in components.
10. **Check Modern Web Guidance first** for HTML/CSS/client-JS work per
    [`modern-web-guidance-policy.md`](modern-web-guidance-policy.md) and the
    mandatory workflow in `AGENTS.md`.

---

## 7. Verification commands

| Purpose                       | Command                                                             |
| ----------------------------- | ------------------------------------------------------------------- |
| Token static + contrast check | `pnpm tokens:check` (add `-- --matrix` for full matrix)             |
| Token validator unit tests    | `pnpm tokens:test`                                                  |
| Unit tests (web/lib)          | `pnpm web:unit`                                                     |
| Lint (app, components, lib)   | `pnpm web:lint`                                                     |
| Production build              | `pnpm web:build`                                                    |
| Local production server       | `pnpm web:start --port 3010`                                        |
| Browser E2E                   | `pnpm web:test` (Playwright; requires server or config `webServer`) |
| Format check                  | `pnpm exec prettier --check <changed files>`                        |
| Whitespace / conflict check   | `git diff --check`                                                  |

`tokens:check` and `tokens:test` run first in `verify:domain`, which `ci` invokes.
The validator fails on missing token references, duplicate CSS/JSON keys, invalid
hex, light/dark parity breaks, JSON↔CSS catalogue drift, or any text (4.5:1) or
control/focus (3:1) contrast violation. There is no active token-package validator;
the historical `docs/design-tokens/` reports are archived under a banner.

---

## 8. Known gaps and next phases

See [`design-modernization-roadmap.md`](design-modernization-roadmap.md). In
short:

- **Phase A (complete):** token governance/validation, retired package and stale docs
  (see [`token-governance-decision.md`](token-governance-decision.md)).
- **Phase B:** component primitive normalization (radius, `cn`, focus rings, SVG IDs).
- **Phase C:** single theme controller, dark `themeColor`, reduced-motion switch.
- **Phase D:** responsive table captions, scopes, overflow affordances.
- **Phase E:** automated accessibility checks, contrast/scale/forced-colors.
- **Phase F:** reduced-motion gaps, `<img>` policy, micro typography, Arabic/RTL if required.
- **Phase G:** hard-coded colours, backdrop-blur policy, header consolidation, regression guardrails.
