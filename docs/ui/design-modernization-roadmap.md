# UI Design Modernization Roadmap

**Date:** 2026-12-29
**Status:** In progress — Phase 0 (foundation) and Phase A (token governance) complete; Phases B–G pending approval.
**Inputs:** [`ui-audit-report.md`](ui-audit-report.md),
[`design-system.md`](design-system.md),
[`design-token-change-report.md`](design-token-change-report.md),
and findings from the Modern Web Guidance review.

This roadmap sequences the remaining UI work into small, independently
reviewable phases. It deliberately does **not** change scientific calculations,
formulation results, canonical data, or solver behaviour. Every phase must keep
the monochrome editorial identity and existing accessibility wins.

**How to read the metadata**

- **Objective** — the outcome that justifies the phase.
- **Scope** — what is included.
- **Out of scope** — boundaries to prevent creep.
- **Dependencies** — phases or decisions required first.
- **Deliverables** — concrete files/artifacts.
- **Risks** — what could regress or be misinterpreted.
- **Testing** — required automated/manual verification.
- **Acceptance criteria** — objective gates for completion.
- **Complexity** — S (≤ 1 focused session), M (multi-file/component change),
  L (cross-cutting with design decisions).
- **Order** — recommended sequence.

---

## Phase 0 — Design foundation (COMPLETE, 2026-12-29)

Token-foundation alignment, audit, documentation, Modern Web Guidance
integration, and configurable skill routing are complete. Details:
[`design-foundation-task-report.md`](design-foundation-task-report.md).

---

## Phase A — Token governance and hygiene (COMPLETE, 2026-12-29)

Completed: `packages/design-tokens/` formally retired; authoritative flow
`tokens/Color.css` → `tokens/tokens.css` → `styles/globals.css` with
`tokens/design-tokens.json` as a validated declarative catalogue; dead tokens
removed or adopted; `.paper-panel` consumes `--shadow-card` + `--shadow-elevated`;
`scripts/tokens/` static/contrast validator wired into `verify:domain`/`ci`;
stale `docs/design-tokens/*` bannered as historical. Decisions and evidence:
[`token-governance-decision.md`](token-governance-decision.md) and
[`phase-a-token-governance-report.md`](phase-a-token-governance-report.md).

- **Order:** 1
- **Complexity:** M
- **Dependencies:** Phase 0.
- **Objective:** Establish one trustworthy, verifiable token pipeline and remove
  ambiguity between the JSON catalogue, CSS runtime tokens, primitives, and
  historical docs.
- **Scope:**
  - Decide the fate of the deleted `packages/design-tokens/` package: either
    restore a minimal generator/validator from `tokens/design-tokens.json` →
    `tokens/tokens.css` (with a `tokens:check` script and CI gate) or formally
    retire the package and rewrite `docs/design-tokens/*` as historical with a
    clear banner.
  - Make `tokens/design-tokens.json` and `tokens/tokens.css` mechanically
    consistent (or reduce JSON to a non-duplicating metadata catalogue).
  - Adopt or remove defined-but-unused tokens after a full consumer audit:
    `--paper-deep`, `--ink-soft`, `--content-max-width`, `--overlay`,
    `--transition-fast`, `--transition-base`; decide whether `.paper-panel`
    should consume `--shadow-card`.
  - Add a static token check script (missing refs, duplicate keys, valid hex,
    light/dark parity, WCAG contrast matrix) and wire it into `verify:domain`/CI
    without disturbing existing web scripts.
  - Retire/supersede stale `docs/design-tokens/phase-*` claims and link to
    `docs/ui/design-system.md` as the current reference.
- **Out of scope:** changing colour values beyond governance corrections;
  component API changes; adding a new design framework.
- **Deliverables:** decision record in `docs/ui/`, updated `tokens/` pipeline or
  retirement notes, `tokens:check` script + tests if restored, refreshed
  `docs/design-tokens/*` headers, updated `AGENTS.md`/`ROADMAP.md`.
- **Risks:** resurrecting a package that was intentionally deleted in the
  working tree; breaking `app/layout.tsx` JSON import; token generation drift.
  Check git history/owner intent before restoring anything.
- **Testing:** token script unit tests for missing ref/parity/contrast; JSON
  parse; `pnpm web:build`; browser computed token check light/dark; `git diff
--check`.
- **Acceptance criteria:**
  - One documented source-of-truth flow with no contradictory docs.
  - Token validation runs in CI and fails on missing reference, duplicate key,
    or contrast violation for control/text tokens.
  - No dead tokens remain undecided; each is referenced or removed with reason.
- **Evidence/examples:** audit findings F1, F8; `tokens/tokens.css` header note.

---

## Phase B — Component primitive normalization

- **Order:** 2
- **Complexity:** M/L
- **Dependencies:** Phase A (token names stable).
- **Status:** COMPLETE WITH CONDITIONS (2026-12-29). Report: `phase-b-component-primitive-normalization-report.md`.
- **Objective:** Make shared primitives express the editorial design system by
  default so call sites stop fighting them.
- **Scope:**
  - Normalize shape/radius defaults: reconcile `Button` (`rounded-4xl` = 34 px),
    `Input` (`rounded-3xl` = 26 px), `Card`/`Select`/`Textarea`/`Toggle` with the
    documented 2–6 px editorial radius; keep intentional pill/circle usages
    explicit.
  - Unify `cn` utility: `components/ui/*` imports external `cn` while app code
    uses `@/lib/utils`; standardize on `@/lib/utils` and verify no style
    regressions.
  - Normalize focus treatment: replace low-opacity primitive rings
    (`focus-visible:ring-ring/30`, `ring-ring/50`) with a consistent ≥ 3:1
    focus-visible treatment consistent with the global outline tokens or a
    shared focus utility; ensure `outline-none` is never used without a visible
    replacement.
  - Replace fixed SVG pattern IDs (`EnginePlate.tsx` `engine-plate-grid`) with
    `useId()` to eliminate duplicate DOM IDs when rendered multiple times.
  - Audit primitive variants actually used by app code and trim/isolate unused
    `components/reui`, `components/examples`, `components/grootstudio` surfaces
    or mark them unsupported/demo-only.
- **Out of scope:** page-level visual redesign; changing interaction logic;
  replacing Radix/shadcn with another framework.
- **Deliverables:** updated `components/ui/*` primitives, shared focus
  utility/tokens if needed, `useId()` fix, inventory note for demo components,
  unit/visual checks.
- **Risks:** primitive radius change can ripple into every page and modal;
  focus-ring changes can regress contrast in dark mode; removing `cn` package
  can break transitive imports if any file relies on its exact merge config.
  Do one primitive family at a time with screenshots.
- **Testing:** `pnpm web:unit`; `pnpm web:lint`; `pnpm web:build`; Playwright
  screenshots light/dark desktop+mobile for `/`, `/formulation/Horse/studio`,
  `/learn`, `/login`; keyboard Tab pass on each; DOM duplicate-ID check;
  contrast check for focus ring against all surfaces.
- **Acceptance criteria:**
  - Shared primitives render the intended 2–6 px shape unless a call site
    explicitly opts into a pill/circle.
  - Zero duplicate IDs in audited routes.
  - Every focusable element shows a visible focus indicator with ≥ 3:1 contrast
    against its adjacent background in both themes.
  - No app-facing primitive imports an unapproved utility copy.
- **Evidence/examples:** audit findings F3, F4, F9, F14.

---

## Phase C — Theme architecture unification

- **Order:** 3
- **Complexity:** M
- **Dependencies:** Phase B (focus/primitive changes don't conflict).
- **Status:** COMPLETE WITH CONDITIONS (2026-12-29). Report: `phase-c-theme-architecture-report.md`.
- **Objective:** One theme controller, predictable persistence, no duplicate
  toggles, and complete dark/light browser chrome.
- **Scope:**
  - Choose `next-themes` (`ThemeProvider`) as the single controller or keep the
    direct-DOM toggle; remove or archive the dead alternates (`ThemeToggle` in
    `ThemeProvider.tsx`, `DarkTheme.tsx`, `HeaderThemeToggle.tsx`) once unused
    imports are confirmed.
  - Keep `defaultTheme="light"` / explicit behaviour unless product requests
    system default; if `enableSystem` changes, document the decision.
  - Remove theme-switch delay for `prefers-reduced-motion: reduce` users
    (instant class change, no curtain).
  - Provide light/dark `viewport.themeColor` parity (or media-queried meta) and
    verify mobile browser chrome.
  - Ensure no flash of wrong theme on first paint; verify `localStorage.theme`
    and class state after reload and navigation.
  - Consider `suppressHydrationWarning` requirements if switching providers.
- **Out of scope:** adding a theme customizer, colour themes beyond monochrome,
  user account theme preference sync.
- **Deliverables:** single theme module/provider, removed dead toggles, updated
  `app/layout.tsx` metadata/viewport, reduced-motion switch path, docs update.
- **Risks:** hydration mismatch/flash; persistence key mismatch losing existing
  user preference; removing a toggle still referenced by a component.
- **Testing:** browser checks for initial load (fresh storage), toggle, reload,
  cross-route navigation, reduced-motion emulation, no-flash check; `pnpm
web:unit`; `pnpm web:lint`; `pnpm web:build`; Playwright theme persistence test.
- **Acceptance criteria:**
  - Exactly one active theme controller and one toggle component in app chrome.
  - Light/dark state survives reload; no console/hydration errors.
  - Reduced-motion users switch instantly.
  - `themeColor` matches the active theme in supported browsers.
- **Evidence/examples:** audit findings F5, F11; browser dark toggle observation.

---

## Phase D — Responsive tables and content layout

- **Order:** 4
- **Complexity:** M
- **Dependencies:** Phase B/C (primitive focus/theme consistency).
- **Objective:** Make data tables accessible and usable on narrow screens
  without page overflow or lost context.
- **Scope:**
  - Add `<caption>` (or `aria-labelledby`) and consistent `scope` to
    `FormulationTable` and any remaining data tables.
  - Review result tables (`min-w-[640px]`/`min-w-[560px]`) and species reference
    table (`821 px` at mobile) for scroll affordances, keyboard scroll access,
    sticky header/first column, or mobile card alternative. Follow Modern Web
    Guidance `responsive-table` / `responsive-design` recommendations.
  - Ensure overflow wrappers are focusable/keyboard-scrollable where appropriate
    (`tabIndex=0`, `role="region"`, `aria-label`) or provide a non-scroll mobile
    presentation.
  - Maintain `.reading-column` and long-form workflow layout; verify large
    tables and diagrams do not cause page-level horizontal scroll at 320–390 px.
  - Decide `<img>` vs `next/image` for runtime workflow diagrams and document
    the chosen exception if `img` remains.
- **Out of scope:** redesigning engine result content or nutrient math; changing
  table data contracts.
- **Deliverables:** caption/scope updates, responsive table component/pattern,
  docs update, Playwright mobile/table tests.
- **Risks:** turning dense formulation tables into cards may reduce
  scan/comparison efficiency for expert users; sticky columns can interact with
  existing sticky headers; adding focusability can introduce extra tab stops if
  not labelled.
- **Testing:** Playwright at 320, 390, 768, 1440 px; table keyboard scroll;
  caption/scope DOM assertions; `scrollWidth === clientWidth` on every audited
  route; `pnpm web:unit`/`lint`/`build`.
- **Acceptance criteria:**
  - Every data table has an accessible name and header scopes.
  - No page-level horizontal overflow at 320 px on audited routes.
  - Wide tables remain usable with keyboard and touch; scroll affordance is
    visible.
  - Workflow diagram image strategy documented with dimensions/alt.
- **Evidence/examples:** audit findings F7, F12; browser mobile audit
  (`scrollWidth === clientWidth === 390`, table width 821 px).

---

## Phase E — Accessibility hardening and automated checks

- **Order:** 5
- **Complexity:** M/L
- **Dependencies:** Phases B–D (focus, tables, theme stable enough to assert).
- **Objective:** Make accessibility verification repeatable and close remaining
  WCAG gaps beyond the token fixes.
- **Scope:**
  - Add automated accessibility checks (e.g., Playwright + axe-core or
    equivalent) for key routes in light/dark and mobile/desktop; optionally a
    Lighthouse/CI budget if the repo accepts the dependency.
  - Audit and fix low-opacity text utilities (`text-muted-foreground/40`–`/60`)
    where they are used for real copy; define a minimum contrast policy and
    prefer semantic tokens over opacity.
  - Micro typography policy: replace or justify 9–11 px copy; test OS text
    scaling (browser zoom, text-size adjust, 200% zoom reflow) per Modern Web
    Guidance `respect-os-text-scale`.
  - Forms: review `:user-invalid`/native validation + custom error messaging
    against `accessible-error-announcement`; keep existing `aria-describedby`/
    `role="alert"` patterns; test screen-reader flow for the Horse form.
  - Forced-colors/high-contrast mode check; ensure focus indicators and borders
    survive `forced-colors: active` (use system colors where appropriate).
  - Keyboard-only walkthroughs (skip link, menu/sheet trap, dialog focus
    return, result panel reachability).
  - Reduced-motion audit for `Nav` GSAP and `ThemeToggler` (also tracked Phase F;
    coordinate ownership).
- **Out of scope:** full WCAG certification, third-party accessibility vendor
  audit, non-web clients.
- **Deliverables:** accessibility test suite/config, fixes to contrast/text/
  forms/focus, forced-colors rules, test report, updated docs.
- **Risks:** adding a new test dependency needs root approval; axe-core findings
  may be noisy without triage policy; forced-colors fixes can alter editorial
  styling in normal mode if not scoped to the media query.
- **Testing:** automated a11y assertions on `/`, `/formulation/Horse/studio`,
  `/learn`, `/learn/[workflowId]`, `/login`, `/signup`; manual keyboard +
  screen-reader spot check (at least one browser/screen reader pair);
  forced-colors emulation; zoom/text-scale checks; `pnpm web:test`.
- **Acceptance criteria:**
  - Automated a11y checks run in CI on agreed routes with 0 serious/critical
    violations (or documented, accepted exceptions).
  - No real copy below the agreed minimum size/contrast policy.
  - Keyboard-only task completion for the Horse formulation flow including
    error recovery.
  - Forced-colors mode remains operable.
- **Evidence/examples:** audit findings F3, F10, F11; browser audit 0
  unlabelled controls baseline; `ValidatedFormulationBuilder` existing ARIA.

---

## Phase F — Motion, media, typography and i18n

- **Order:** 6
- **Complexity:** M
- **Dependencies:** Phases B/C (theme toggle + primitives), E for text policy.
- **Objective:** Reduce motion/media risk and make typography intentional.
- **Scope:**
  - Add `prefers-reduced-motion` branch to `Nav.tsx` GSAP animations; ensure
    `PageTransition`, `ThemeToggler`, and all ongoing JS animations respect the
    preference (including mid-animation changes where feasible).
  - Decide motion library ownership: consolidate redundant animation approaches
    where practical or document why both `gsap` and `motion` remain (bundle/perf
    review).
  - Review animation performance: avoid layout-thrashing properties, use
    transform/opacity, respect content-visibility/LCP where relevant.
  - Typography cleanup coordinated with Phase E: define micro-label usage,
    avoid low-opacity prose, document font loading strategy.
  - Arabic/RTL readiness is **only** in scope if product requires it; otherwise
    remove or annotate the misleading `font.arabic = Instrument Sans` declaration
    and document unsupported RTL status. If required, commission proper Arabic
    font subset and RTL layout verification.
  - Revisit `<img>` vs `next/image` if Phase D deferred the decision.
- **Out of scope:** adding new animated hero effects, new locale frameworks,
  changing copy/brand voice.
- **Deliverables:** reduced-motion fixes, motion library decision note,
  typography/i18n decisions, updated token/typography docs.
- **Risks:** altering branded animations can change perceived polish; removing a
  motion library can regress complex transitions; font changes can alter layout.
- **Testing:** reduced-motion emulation (Playwright `reducedMotion: 'reduce'`)
  across routes; animation smoke checks; visual screenshots; build size check if
  consolidating libraries; RTL specimen only if pursued.
- **Acceptance criteria:**
  - Every JS animation has a reduced-motion path or is disabled instantly.
  - Motion libraries are consolidated or have a written ownership rationale.
  - Typography/micro-label policy is documented and applied.
  - Arabic/RTL is either supported with verified fonts/layout or explicitly
    documented as unsupported without misleading token claims.
- **Evidence/examples:** audit findings F11, F13; `Nav.tsx` GSAP durations,
  `ThemeToggler` 550 ms gate.

---

## Phase G — Hard-coded colours, surface cleanup and design governance

- **Order:** 7
- **Complexity:** M
- **Dependencies:** Phases A–F for stable tokens/primitives/theme.
- **Objective:** Close remaining drift and prevent regressions with clear
  ownership and automated guardrails.
- **Scope:**
  - Replace hard-coded colours outside tokens: `SiteFooter.tsx` (`#2e2e2e`,
    `#1a1a1a`), `Threads.tsx` (`#ffffff`), `BlinkingSquares.tsx` (`#0a0a0a`),
    `AuthShell.tsx` (`dark:bg-zinc-900`, backdrop blur), `components/reui/*`
    `rgba` values, `github-calendar.tsx` palette. Either route through tokens or
    isolate clearly as demo-only external data-viz palettes with documentation.
  - Decide the header glassmorphism policy: either accept and document
    `backdrop-blur` (current `SiteHeader`, auth panel) or remove it to match the
    original no-glass note.
  - Evaluate consolidating `SiteHeader.tsx` and `site-header.tsx` or document
    their distinct shells; align studio/header theme toggles.
  - Add guardrails: lint rule/script prohibiting raw hex/rgba in app UI call
    sites outside approved token/demo files; optional visual regression
    snapshots for key routes.
  - Publish a short contribution checklist in `docs/ui/design-system.md`
    and keep `DESIGN.md` + docs synchronized after each phase.
- **Out of scope:** wholesale removal of demo/registry components without a
  usage inventory; redesigning auth or footer visuals beyond token compliance.
- **Deliverables:** tokenized colours or documented exceptions, glass policy
  decision, header consolidation decision, lint/guard script, visual regression
  baseline if approved, updated docs.
- **Risks:** removing hard-coded colours can alter third-party/demo visuals;
  header consolidation can break studio layout; lint guardrails can create noise
  if allowlist not precise.
- **Testing:** `pnpm web:lint`, new guard script, visual diff of affected
  hotspots, Playwright route smoke, `pnpm web:build`, `git diff --check`.
- **Acceptance criteria:**
  - Zero undocumented raw hex/rgba colours in app chrome and shared UI.
  - Header/glass decision documented and consistent.
  - Automated guardrail fails on new token bypasses.
  - Docs, tokens, and implementation agree at phase completion.
- **Evidence/examples:** audit findings F6, F15, F16.

---

## Recommended sequencing and decision gates

1. **Phase A** — needed before any token-value churn can be trusted.
2. **Phase B** — highest visual-consistency/accessibility payoff from shared
   primitives.
3. **Phase C** — removes theme duplication before accessibility automation.
4. **Phase D** — responsive table/a11y usability.
5. **Phase E** — lock accessibility with automated checks after structural
   changes settle.
6. **Phase F** — motion/media/typography polish.
7. **Phase G** — cleanup and regression guardrails.

**Decisions requiring product/owner input before starting:**

- ~~Restore vs retire `packages/design-tokens/` (Phase A).~~ **Resolved 2026-12-29: retired** (see [`token-governance-decision.md`](token-governance-decision.md)).
- Whether the dark-mode surface lift (Phase 0 T05–T08) and input contrast
  changes are accepted as the visual baseline.
- Whether to add automated accessibility/visual-regression dependencies
  (Phases E/G) and which scripts/CI gates they attach to.
- Whether Arabic/RTL is a product requirement (Phase F).
- Whether header `backdrop-blur` is accepted or removed (Phase G).
- Whether unused `components/reui`, `components/examples`, `components/grootstudio`
  code is supported product surface or demo-only (Phases B/G).

## Phase boundary

Phase 0 (foundation) and Phase A (token governance and hygiene) are complete.
Phases B–G have not been started; no commit/stage/merge/push was performed.
