# UI Architecture & Design System Audit

**Date:** 2026-12-29
**Status:** COMPLETE (audit, safe token foundation changes, documentation, and verification)
**Scope:** Existing web UI architecture, token foundation, components, layout/navigation, accessibility, responsiveness, performance/UX, and design documentation.

No business logic, scientific calculation, canonical data, public API, or solver behavior was changed. The pre-existing dirty working tree was preserved.

---

## 1. Executive summary

The application has a strong, recognisable editorial identity ("The Monochrome Veterinary Field Guide") and a modern stack (Next.js App Router, React, Tailwind CSS v4, Radix/shadcn primitives, GSAP/Lenis motion). The most urgent issues were foundational rather than visual:

1. **The declared token source and the runtime styling authority were out of sync.** `tokens/design-tokens.json` claimed to be the source of truth, but `tokens/tokens.css` + `styles/globals.css` actually drive the UI. The dark JSON values contradicted the runtime, and historical `docs/design-tokens/` documents describe a token package and validator that are deleted in the current checkout.
2. **Input boundaries failed WCAG 1.4.11 (non-text contrast, 3:1).** Light `--input` (`ink-400`, `#A3A3A3`) measured **2.52:1** on white and dark `--input` (`ink-700`, `#404040`) measured **1.89:1** on the night surface.
3. **Component primitives and editorial call sites disagree on shape and focus treatment.** `Button` defaults to `rounded-4xl`, `Input` to `rounded-3xl`, while the documented language and most call sites use `2px`–`6px` radii. The global focus outline tokens existed but were not wired, and primitives override the global outline with low-opacity ring utilities (`ring-ring/30`).
4. **Design-system documentation contains stale and contradictory statements** (dark background listed as pure `#000000`, buttons described as `2px` radius, "site is reference-only and does not expose a ration form", CSS "mirrors" JSON).
5. **Several smaller accessibility/consistency issues remain** (hard-coded colours outside tokens, duplicate SVG pattern IDs, missing table caption, micro typography, reduced-motion gaps, duplicated theme-toggle implementations).

This task fixed the token-foundation issues that were sufficiently understood and low-risk (night surface primitives, contrast-safe `--input`, content-width alignment, JSON sync, focus-token wiring) and documented the rest in a phased roadmap.

---

## 2. Method and sources inspected

### Repository sources

- `AGENTS.md`, `ROADMAP.md`, `DESIGN.md`, `package.json`, `components.json`, `tsconfig.json`, `next.config.ts`
- `tokens/design-tokens.json`, `tokens/tokens.css`, `tokens/Color.css`, `styles/globals.css`
- `docs/design-tokens/*` (historical; see discrepancy finding)
- `app/layout.tsx`, `app/page.tsx`, all species routes, `/formulation`, `/formulation/[species]/studio`, `/learn`, `/learn/[workflowId]`, `/login`, `/signup`
- `components/SiteChrome.tsx`, `SiteHeader.tsx`, `site-header.tsx`, `Nav.tsx`, `SiteFooter.tsx`, `ThemeProvider.tsx`, `grootstudio/theme-toggler.tsx`, `FormulationStudioPage.tsx`, `FormulationStartPage.tsx`, `formulation-studio-layout.tsx`, `ValidatedFormulationBuilder.tsx`, `MockFormulationBuilder.tsx`, `FormulationResultPanel.tsx`, `FormulationTable.tsx`, `SpeciesView.tsx`, `SpeciesExplorer.tsx`, `SpeciesCard.tsx`, `LevelSwitcher.tsx`, auth components, motion components
- `components/ui/*` (30 primitives), `components/reui/*`, `components/grootstudio/*`, `components/examples/*`
- `.agents/skills/modern-web-guidance/SKILL.md`, `skills-lock.json`, installed guide corpus (218 guides / 17 categories)

### Modern Web Guidance used

Mandatory search-first workflow via `pnpm dlx modern-web-guidance@latest` (not `npx`).

**Searches run:** design token theming / color contrast / dark mode toggle; responsive data table; accessible form validation errors; reduced motion animation; navigation drawer mobile; focus visible keyboard; fluid typography scaling.

**Guides retrieved and read:**

- `design-token-reactivity`, `color`, `dark-mode`
- `accessibility`, `responsive-table`, `responsive-design`
- `accessible-error-announcement`, `respect-os-text-scale`

**Applied to this task:** token contrast checks and light/dark semantic mapping, keyboard-visible focus token wiring, accessible error/announcement requirements reviewed against the formulation form (`label`/`aria-invalid`/`aria-describedby`/`role="alert"` already present), responsive table overflow checks, OS text scale/reduced-motion review, and audit of form labels.

**Not applied as code changes (documented for roadmap):** container-query/reactive token migration, full `:user-invalid`/fallback form rewrite, drawer/modal primitive replacement, responsive-table redesign (mobile cards or sticky columns), and full accessibility automation. The existing form and navigation already satisfy the relevant core guidance; broader changes would exceed the safe token-foundation scope.

---

## 3. Findings

Severity rationale:

- **High** — WCAG AA failure affecting core interaction, or a governance failure that makes design decisions unreliable.
- **Medium** — significant accessibility, consistency, or maintenance risk that should be scheduled soon.
- **Low** — minor polish, hygiene, or edge-case issue.
- **Info** — observation or documentation note.

| ID  | Severity | Area                  | Finding                                                                                                                                                                                                                                                                                                                                                                                                                                 | Evidence                                                                                                                                                                                                                                                 | Recommendation / status                                                                                                                                                                                                                                                                                                         |
| --- | -------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F1  | High     | Token governance      | Declared source (`tokens/design-tokens.json`) and runtime authority (`tokens/tokens.css`) disagreed; `docs/design-tokens/` documents a `@vetwo/design-tokens` package, validator, tests, and commands that do not exist in the current checkout (`packages/design-tokens/` is deleted in the working tree, no `tokens:*` scripts in root `package.json`).                                                                               | `git ls-files packages/design-tokens` lists tracked package files, directory absent; `tokens/tokens.css` used raw dark hex values; `tokens/design-tokens.json` had `color.background: #000000`; contrast report references non-existent semantic tokens. | **Partially fixed:** JSON aligned with runtime values, dark night surfaces extracted to `Color.css`, header comments clarified runtime authority, `DESIGN.md` corrected. Remaining governance package/validator/stale historical docs: Roadmap **Phase A**. Do not follow `docs/design-tokens/` as current implementation docs. |
| F2  | High     | Accessibility / color | Input borders failed WCAG 2.2 AA 1.4.11 non-text contrast (3:1): light `ink-400` on white **2.52:1**, dark `ink-700` on `#0C0C0C` **1.89:1**.                                                                                                                                                                                                                                                                                           | Measured relative luminance/contrast ratios; `Field`/`select` use `border-input` (`VALIDATED` `FIELD_CLASS`, `components/ui/input.tsx` base).                                                                                                            | **Fixed:** `--input` is now `ink-500` (`#737373`) in both themes: **4.74:1** on white, **4.13:1** on `#0C0C0C`, **3.89:1** on `#141414` cards. See `design-token-change-report.md`.                                                                                                                                             |
| F3  | Medium   | Accessibility / focus | Global `:focus-visible` tokens (`--focus-ring-width`, `--focus-ring-offset`) were defined but unused; hard-coded `2px`/`2px` in `styles/globals.css`. Primitives use `focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/30`, relying on a **30% alpha** ring that is low-contrast, while other links use `ring-ring/50`. Keyboard focus is visible but inconsistent.                                              | Static source; browser computed style on focused `select#horse-status` and links (`box-shadow ... 30%`/`50%` color); global outline overridden by `outline-none`.                                                                                        | **Partially fixed:** global focus outline now uses `var(--focus-ring-width, 2px)` / `var(--focus-ring-offset, 2px)`. Primitive ring contrast and unification: Roadmap **Phase B / F**.                                                                                                                                          |
| F4  | Medium   | Design consistency    | Shape grammar drift: documented editorial radius is `2px`/`6px`, most editorial surfaces use `rounded-sm`/`rounded-[2px]`, but shadcn-derived `Button` defaults to `rounded-4xl`, `Input` to `rounded-3xl`, `Card` to `rounded-4xl`; header buttons override to `rounded-full`.                                                                                                                                                         | `components/ui/button.tsx`, `input.tsx`, `card.tsx`, `ValidatedFormulationBuilder.tsx`, `SiteHeader.tsx`; `DESIGN.md` corrected.                                                                                                                         | Roadmap **Phase B** (primitive API normalization) so pages inherit consistent shape. Do not edit dozens of call sites ad hoc.                                                                                                                                                                                                   |
| F5  | Medium   | Theme architecture    | Multiple theme implementations coexist: `next-themes` provider with light-only default, direct-DOM `ThemeToggler` (curtain portal, 550 ms delayed class switch), unused/alternate `ThemeToggle` in `ThemeProvider.tsx`, `DarkTheme.tsx`, `HeaderThemeToggle.tsx`. Toggle switches class after a JS timer; reduced-motion users still wait for the delay even though CSS transitions are shortened. `viewport.themeColor` is light-only. | `components/grootstudio/theme-toggler.tsx`, `components/providers/ThemeProvider.tsx`, `DarkTheme.tsx`, `HeaderThemeToggle.tsx`, `app/layout.tsx`; observed class + `localStorage` sync works after ~2.2 s in browser.                                    | Roadmap **Phase C** (single theme controller, immediate reduced-motion path, theme-color parity).                                                                                                                                                                                                                               |
| F6  | Medium   | Hard-coded colours    | Colours outside the token system remain in app chrome/demo components: `SiteFooter.tsx` (`#2e2e2e`, `#1a1a1a`), `Threads.tsx` (`#ffffff`), `BlinkingSquares.tsx` (`#0a0a0a`), `components/reui/*` `rgba` values, `components/grootstudio/github-calendar.tsx` palette.                                                                                                                                                                  | `grep` of hex/rgba outside `components/ui`/`examples`; matches enumerated.                                                                                                                                                                               | Roadmap **Phase C/G**: route chrome values through tokens; demo-only palettes explicitly isolated or removed.                                                                                                                                                                                                                   |
| F7  | Medium   | Responsive / tables   | Result tables use `min-w-[640px]` / `min-w-[560px]` inside `overflow-x-auto`; `FormulationTable` has no `<caption>` or `scope` attributes on its headers. At 390 px the page itself does not overflow (`scrollWidth === clientWidth === 390`), but tables require internal horizontal scrolling (821 px table on the Horse studio reference).                                                                                           | Browser audit at 1440×900 and 390×844; table widths and caption/scope checks; `FormulationResultPanel.tsx`, `FormulationTable.tsx`.                                                                                                                      | Roadmap **Phase D**: add captions/scopes to species reference table, scroll affordance/sticky first column or mobile-friendly layout; keep no-page-overflow behavior.                                                                                                                                                           |
| F8  | Low      | Token hygiene         | Several declared tokens are unused or only fallback-referenced: `--paper-deep`, `--ink-soft`, `--content-max-width` (no consumer; now aligned to 1240), `--overlay`, `--transition-fast`, `--transition-base`, `--shadow-card`/`--shadow-elevated` only via arbitrary utilities in `Nav`/`HeroCarousel`, while `.paper-panel` hard-codes its own `color-mix` shadow.                                                                    | CSS/TSX reference search; `tokens/tokens.css`, `styles/globals.css`.                                                                                                                                                                                     | Roadmap **Phase A**: adopt or remove with documented decisions; wire transition/shadow tokens or delete after consumer check.                                                                                                                                                                                                   |
| F9  | Low      | HTML validity / a11y  | Duplicate `id="engine-plate-grid"` on `/` because `EnginePlate` is rendered more than once by the carousel with a fixed SVG pattern id. Same definition so visual impact is minimal, but IDs must be unique.                                                                                                                                                                                                                            | Browser DOM audit `/` reported duplicate IDs `["engine-plate-grid"]`; `components/EnginePlate.tsx:76`.                                                                                                                                                   | Roadmap **Phase B**: use React `useId()` for SVG pattern IDs.                                                                                                                                                                                                                                                                   |
| F10 | Low      | Accessibility / text  | Micro typography: 20 occurrences of `text-[9px]`–`text-[11px]`, plus SVG labels 8.5–11 px; uppercase mono at 9–10 px is hard to read and scales poorly. Some `text-muted-foreground/40`–`/60` utilities produce very low-opacity text.                                                                                                                                                                                                  | Static grep; browser screenshots show small editorial labels.                                                                                                                                                                                            | Roadmap **Phase F**: enforce minimum readable size for real copy, reserve micro labels for decorative/metadata contexts, verify OS text scaling.                                                                                                                                                                                |
| F11 | Low      | Motion / a11y         | CSS has a strong global `prefers-reduced-motion` block and most JS animations check `matchMedia` (`Threads`, `BlinkingSquares`, `HeroCarousel`, `CipherReveal`, `SmoothScrolling`, `PageTransition`, ruler). `Nav.tsx` GSAP durations have no reduced-motion branch, and `ThemeToggler` waits on a timer regardless.                                                                                                                    | Source inspection (`Nav.tsx`, `theme-toggler.tsx`, `PageTransition.tsx`); browser screenshot of CipherReveal mid-animation confirmed animation is active for default users.                                                                              | Roadmap **Phase F**: add reduced-motion branch to Nav GSAP and make theme toggle instant for reduced-motion users.                                                                                                                                                                                                              |
| F12 | Low      | HTML / content        | `<img>` used for the dynamically rendered workflow diagram (`app/learn/[workflowId]/page.tsx:387`); lint warns. Image is lazy-loaded and responsive with alt text; a plain `<img>` is defensible for runtime public diagram files. `FormulationTable` table lacks caption.                                                                                                                                                              | `pnpm web:lint` warnings (26 total, 0 errors); `app/learn/[workflowId]/page.tsx`.                                                                                                                                                                        | Roadmap **Phase D/F**: decide between `next/image` with explicit dimensions or documented `<img>` exception; add caption/scope.                                                                                                                                                                                                 |
| F13 | Low      | Localization / fonts  | `next/font/google` requests Latin subset only; JSON declares `font.arabic = Instrument Sans` with no Arabic subset or RTL strategy. Arabic coverage remains unverified.                                                                                                                                                                                                                                                                 | `app/layout.tsx`, `tokens/design-tokens.json`.                                                                                                                                                                                                           | Roadmap **Phase F** (only if Arabic/RTL becomes a requirement; do not claim support without specimen verification).                                                                                                                                                                                                             |
| F14 | Info     | Architecture          | UI primitives import `cn` from external npm package `cn` while the app uses `@/lib/utils` (`clsx` + `tailwind-merge`); duplicate utility implementations increase bundle/consistency risk. `reui`/`examples`/`grootstudio` contain unused or demo-heavy code.                                                                                                                                                                           | `components/ui/*.tsx` imports; `lib/utils.ts`; package dependencies.                                                                                                                                                                                     | Roadmap **Phase B/G**: standardize on `@/lib/utils` during primitive normalization; decide which registry/demo components are supported surface.                                                                                                                                                                                |
| F15 | Info     | Navigation / chrome   | Two headers exist: `SiteHeader.tsx` for site chrome and `site-header.tsx` for studio shell; both use `ThemeToggler`. `SiteChrome` correctly removes site header/footer for studio, and `mainCount === 1` with one `#main-content` in all tested routes. Header uses `bg-background/90 backdrop-blur`, a deliberate departure from the no-glass design note.                                                                             | Source + browser audit (`mainCount: 1`, skip link present on all routes).                                                                                                                                                                                | Keep two shells for now; unify token/theme/focus behavior in Phase C. Document backdrop blur as accepted or remove it.                                                                                                                                                                                                          |
| F16 | Info     | Auth routes           | Auth pages have OAuth-only forms, labelled checkbox, terms links, and a status message; no email/password fields. `AuthShell` uses `backdrop-blur-md` on mobile and a `dark:bg-zinc-900` (non-monochrome Tailwind color) visual panel.                                                                                                                                                                                                  | `components/auth/*`; browser `/login` audit clean.                                                                                                                                                                                                       | Roadmap **Phase G**: replace `zinc-900`/backdrop with tokens or document exception.                                                                                                                                                                                                                                             |

### Positives worth preserving

- Strong monochrome editorial identity with consistent display/body/mono pairing and rich diagram/plate system.
- Existing accessibility baseline is better than typical: skip link, landmark `main`, `aria-current` nav links, labelled form fields with `aria-invalid`/`aria-describedby`, `role="alert"` errors, `aria-live` statuses, table captions and `scope` in result panels, `aria-hidden` decorative SVGs, reduced-motion CSS and JS handling in most motion components.
- Form error/validation UX distinguishes first-attempt failure from stale prior success and preserves selections.
- Workflow learning pages are long-form, readable, and keep canonical data separate from presentation.
- Real engine-backed Horse studio is functional and responsive without page-level horizontal overflow.

---

## 4. Rendered and browser verification

Performed against the production build (`pnpm web:build`, `pnpm web:start --port 3010`) with Playwright Chromium (headless).

### Routes checked (desktop 1440×900)

`/`, `/formulation`, `/formulation/Horse/studio`, `/learn`, `/learn/ANIMAL_STATUS`, `/login`

- All returned HTTP **200**, no console errors.
- `lang="en"`, one `<main>`, one `<h1>`, skip link `#main-content` present on every route.
- **0** unlabelled form controls, **0** unnamed buttons/links, **0** images missing `alt`.
- Computed light tokens: `--background: #fff`, `--card: #fff`, `--input: #737373`, `--focus-ring-width: 2px`, `--focus-ring-offset: 2px`, `--content-max-width: 1240px`.
- Result-panel tables have captions and `scope` on headers; studio reference table has `scope` but no caption (F7).
- Duplicate id `engine-plate-grid` found only on `/` (F9).

### Dark mode

- Toggling via the header control added `.dark`, persisted `theme = "dark"`, and computed body background `rgb(12, 12, 12)` (`#0C0C0C`), text `rgb(250, 250, 250)` (`#FAFAFA`), `--card: #141414`, `--input: #737373`.
- After the 550 ms curtain transition completes, dark content renders correctly (screenshot `/tmp/opencode/ui-home-dark-final.png` inspected).
- Theme toggle transition delay and reduced-motion behavior noted as F5/F11.

### Keyboard/focus

- Starting with keyboard interaction, Tab order reaches skip link/brand/nav links; focused primitive shows a visible `box-shadow` ring (e.g. `0 0 0 2px color-mix(... 50%, transparent)`), and the focused studio select shows border `rgb(250, 250, 250)` + 2 px ring.
- Global `:focus-visible` outline now resolves `var(--focus-ring-width)` / `var(--focus-ring-offset)`.
- Primitive focus ring opacity/outline overrides remain a consistency/contrast concern (F3).

### Mobile (390×844)

- `/`, `/formulation/Horse/studio`, `/learn`, `/learn/ANIMAL_STATUS`, `/login` all had `documentElement.scrollWidth === clientWidth === 390` (no page-level horizontal overflow).
- Studio reference table is 821 px wide inside an `overflow-x-auto` wrapper (internal scroll, acceptable but roadmap Phase D).
- Mobile sheet navigation, studio sidebar trigger, and dark theme render inspected via screenshots.

### Screenshots inspected

- Desktop light home, desktop dark home (post-transition), desktop Horse studio, desktop learn workflow, mobile dark home/studio/learn workflow.
- Playwright screenshots are transient artifacts under `/tmp/opencode/ui-*.png`; they are not committed baselines.
- Note: hero/headline cipher animations were captured mid-animation in some screenshots; final copy is present in the accessible DOM (sr-only) as designed.

### Limitations

- Chromium only; no Firefox, WebKit/Safari, forced-colors, high-contrast, or OS text-scaling matrix.
- No screen-reader (NVDA/VoiceOver) session, no axe/Lighthouse audit, no visual regression snapshot suite.
- No Arabic/RTL specimen verification.
- Auth pages have no backend flow exercised beyond rendering.
- Interactive long-form engine workflows (form submission) are covered by existing project tests; this audit did not re-run full solver E2E.

---

## 5. What was changed in this task

1. `tokens/Color.css`: added named night-surface primitives (`--color-night-surface`, `--color-night-elevated`, `--color-night-popover`, `--color-night-secondary`, `--color-night-rule`).
2. `tokens/tokens.css`: dark surface tokens now reference the named night primitives with a consistent elevation hierarchy (`--background: #0C0C0C`, `--card: #141414`, `--popover`/`--muted: #1A1A1A`, `--secondary: #1C1C1C`, `--paper-deep: #141414`), `--muted-foreground` raised to `ink-300` (`#D4D4D4`) for small-label legibility, `--input` changed to `ink-500` (`#737373`) in both themes for WCAG 1.4.11, and `--content-max-width` aligned to `1240px`. Unchanged dark roles (`--border`, `--secondary`, `--sidebar*`) were re-expressed through the same primitives without changing their computed values. Header comment clarifies runtime authority.
3. `styles/globals.css`: `:focus-visible` now consumes `--focus-ring-width` / `--focus-ring-offset` with `2px` fallbacks (no visual change at default values; only the focus block was edited by this task).
4. `tokens/design-tokens.json`: legacy dark/light values, border/input, `layout.contentMaxWidth`, `layout.border`, `layout.shadowLight`/`shadowNote`, and `contrastNotes` aligned with runtime facts. No runtime consumer other than `colorLight.background` (unchanged `#FFFFFF`) exists.
5. `DESIGN.md`: corrected dark surfaces, input token, container/reading width, shape/focus drift, form availability, and header blur note.
6. New documentation under `docs/ui/`: this audit, `design-system.md`, `design-token-change-report.md`, `design-modernization-roadmap.md`, `modern-web-guidance-policy.md`, and `design-foundation-task-report.md`.
7. `AGENTS.md` and `ROADMAP.md`: added mandatory Modern Web Guidance workflow + configurable automatic skill routing, and recorded the design-system foundation status and phases A–G.

Detailed before/after values, consumers, compatibility, and verification are in `docs/ui/design-token-change-report.md`.
