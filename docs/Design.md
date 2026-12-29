 VeTwo UI Design System Modernization Roadmap

\## Complete Execution Plan and Sequential AI Implementation Prompts

**Status:** Planning baseline established; Phases A–G are planned, not yet completed.  

**Primary reference reports:**

\- `docs/ui/ui-audit-report.md`

\- `docs/ui/design-token-change-report.md`

\- `docs/ui/design-modernization-roadmap.md`

\- `docs/ui/design-foundation-task-report.md`

\- `docs/ui/modern-web-guidance-policy.md`

\- `AGENTS.md`

\- `ROADMAP.md`

**Important:** This roadmap is an execution contract for future AI agents. Execute one phase at a time. Do not start the next phase until the current phase has passed its acceptance gates and its completion report has been reviewed.

\---
\# 2. Verified Baseline and Existing Findings

The previous foundation task reported the following facts. Re-verify any fact that may have changed before acting.

\## 2.1 Token authority

\- Runtime token authority is currently `tokens/tokens.css` together with `styles/globals.css`.

\- `tokens/design-tokens.json` is a declarative catalogue, not a mechanically generated source for runtime CSS.

\- The JSON file is imported only by `app/layout.tsx` for the light theme `themeColor`.

\- Historical `docs/design-tokens/` material refers to a deleted `@vetwo/design-tokens` package, validator, and `tokens:*` scripts. The package is absent in the current checkout.

\- Do not resurrect the deleted package merely because stale documentation mentions it. Phase A must make an explicit evidence-based decision.

\## 2.2 Existing token changes already made

The foundation task reported these changes:

\- Light `--input`: `ink-400` (`#A3A3A3`) → `ink-500` (`#737373`).

\- Dark `--input`: `ink-700` (`#404040`) → `ink-500` (`#737373`).

\- Dark `--muted-foreground`: `ink-400` → `ink-300` (`#D4D4D4`).

\- Dark surfaces were separated into a clearer elevation hierarchy:

  \- background `#0C0C0C`

  \- card `#141414`

  \- popover/muted `#1A1A1A`

\- Named night-surface primitives were added in `tokens/Color.css`.

\- `--content-max-width` was aligned to `1240px`.

\- Global `:focus-visible` now consumes focus-ring tokens with fallbacks.

\- `tokens/design-tokens.json` and `DESIGN.md` were synchronized with the current decisions.

Do not blindly repeat or reverse these changes. Inspect current files and Git history/status first.

\## 2.3 Existing audit findings

The previous audit identified 16 findings:

\### High

\- Token governance mismatch between runtime CSS, JSON catalogue, and stale documentation.

\- Input-border contrast failure, partially fixed by token changes.

\### Medium

\- Focus tokens existed but some primitives still used low-opacity ring utilities.

\- Radius/shape drift, including oversized rounded values on Button and Input compared with the documented editorial language.

\- Multiple theme implementations: `next-themes`, direct-DOM ThemeToggler, and unused alternatives.

\- Hard-coded colors in components such as SiteFooter, Threads, BlinkingSquares, reui, and grootstudio.

\- Responsive table concerns: missing caption on FormulationTable and a wide studio reference table on a 390px viewport.

\### Low / informational

\- Unused tokens.

\- Duplicate SVG pattern ID `engine-plate-grid`.

\- Small typography and low-opacity text issues.

\- Reduced-motion gaps in some GSAP/navigation and ThemeToggler behavior.

\- Plain `<img>` lint warning.

\- Misleading Arabic font declaration.

\- Duplicate `cn` implementations.

\- Multiple header shells/backdrop-blur patterns.

\- Auth panel surface styling.

Existing strengths included skip-link support, a single main landmark and page H1 on audited routes, labelled form controls, ARIA error descriptions, table captions/scopes in result panels, and reduced-motion support in many areas.

\## 2.4 Existing verification baseline

Previously reported:

\- `pnpm web:unit`: 3 files / 50 tests passed.

\- `pnpm web:lint`: passed with 26 pre-existing warnings.

\- `pnpm web:build`: passed; 24 routes built.

\- A custom headless Chromium/Playwright audit covered six routes, with no console errors and no page-level mobile horizontal overflow.

\- Token static checks reported 70 definitions, 17 references, zero missing references.

\- Contrast matrix reported zero failures for checked pairs.

\- `tokens/design-tokens.json` parsed successfully.

\- A standalone TypeScript check failed on four pre-existing missing-module errors:

  \- two references to `@tanstack/react-virtual` and related implicit-any error in `components/reui/data-grid/data-grid-table-virtual.tsx`

  \- one missing `../../packages/core/calc/main` reference in `scripts/data/integration.test.ts`

\- The web build is not a substitute for typechecking because `next.config.ts` has `typescript.ignoreBuildErrors: true`.

\- Playwright project suite, axe/Lighthouse, screen-reader session, Firefox/WebKit, forced-colors, OS text-scale, and full RTL matrix were not run.

Every phase must distinguish new failures from these known baseline issues. Re-run checks and update the baseline rather than assuming old results remain current.

\---

\# 3. Global Execution Rules for Every Phase

Every phase prompt below inherits these rules.

\## 3.1 Read before changing

Before implementation:

1\. Read `AGENTS.md` and `ROADMAP.md`.

2\. Read the relevant UI reports listed above.

3\. Read the previous phase completion report.

4\. Inspect `git status --short` and preserve all pre-existing changes.

5\. Inspect actual current files and package scripts. Never rely only on old documentation.

6\. Read `.agents/skills/modern-web-guidance/SKILL.md` for any UI-related work.

7\. Use the installed skill through `pnpm dlx modern-web-guidance@latest`; do not use `npx` in this workspace because it previously encountered `EDUPLICATEWORKSPACE`.

\## 3.2 Modern Web Guidance is mandatory for UI work

For each relevant feature:

1\. Search the skill catalog using a focused 2–5 word topic.

2\. Retrieve the relevant guide.

3\. Apply guidance only after reconciling it with project architecture and browser-support policy.

4\. Do not retrieve all guides indiscriminately.

5\. Do not invent guide IDs, skill names, search results, or verification.

6\. Report searches, retrieved guides, applied recommendations, and consciously deferred recommendations.

Use examples such as:

\- `pnpm dlx modern-web-guidance@latest search "design token theming"`

\- `pnpm dlx modern-web-guidance@latest retrieve "<verified-guide-id>"`

\- `pnpm dlx modern-web-guidance@latest list --categories`

Use the actual CLI help and installed version if command syntax differs.

\## 3.3 Scope and safety

\- Do not commit, push, stage, merge, reset, stash, or rewrite history.

\- Do not overwrite or discard user changes.

\- Do not modify unrelated packages or domain/business logic.

\- Do not weaken tests, lint rules, type checks, or build checks to obtain a green result.

\- Do not introduce dependencies without documenting why native platform functionality or existing dependencies are insufficient.

\- Do not replace the existing styling or component architecture without an approved decision.

\- Do not edit generated files when an authoritative source exists.

\- Do not claim visual verification unless the UI was actually rendered and inspected.

\- Do not silently delete public token names, component APIs, or established variants.

\- Keep RTL and Arabic behavior in scope where the affected interface supports them.

\## 3.4 Phase state and reporting

At the beginning of each phase:

\- Confirm the previous phase is complete and its acceptance gates passed.

\- If the previous phase has blockers, fix or explicitly resolve them before proceeding.

\- Record the starting Git status and relevant baseline failures.

At the end of each phase:

\- Run all relevant checks.

\- Review the complete diff.

\- Run `git diff --check` on changed files and report any pre-existing whole-tree issues separately.

\- Update `AGENTS.md` and `ROADMAP.md`.

\- Create a phase report under `docs/ui/`.

\- Record exact commands and exit statuses.

\- Classify checks as Passed, Failed, Blocked, Not Run, or Not Applicable.

\- Record follow-up work and decisions needed from the project owner.

\- Do not mark a phase complete if a mandatory acceptance criterion is unmet.

Recommended phase report names:

\- `docs/ui/phase-a-token-governance-report.md`

\- `docs/ui/phase-b-component-primitives-report.md`

\- `docs/ui/phase-c-theme-unification-report.md`

\- `docs/ui/phase-d-responsive-layout-report.md`

\- `docs/ui/phase-e-accessibility-report.md`

\- `docs/ui/phase-f-motion-media-typography-i18n-report.md`

\- `docs/ui/phase-g-final-governance-report.md`

\---

\# 4. Phase A — Token Governance & Hygiene

**Relative complexity:** Medium  

**Priority:** Foundational  

**Depends on:** Foundation audit and owner review of existing token changes  

**Primary objective:** Establish a reliable, documented, testable source of truth for design tokens and remove governance ambiguity.

\## 4.1 Scope

1\. Re-inspect `tokens/tokens.css`, `tokens/Color.css`, `styles/globals.css`, `tokens/design-tokens.json`, `DESIGN.md`, and all token documentation.

2\. Trace runtime imports and consumers to establish actual authority.

3\. Search all token definitions, aliases, references, overrides, and direct values.

4\. Identify duplicate, unused, misleading, or conflicting tokens.

5\. Define the relationship between:

   \- primitive tokens

   \- semantic tokens

   \- optional component tokens

6\. Define naming, ownership, deprecation, and migration rules.

7\. Decide whether a generator/validator package is genuinely needed.

8\. If no package is needed, explicitly retire or rewrite stale documentation that implies it exists.

9\. If a package is recommended, do not implement it in this phase unless the current scope and repository architecture clearly justify a small, approved implementation. Prefer a documented decision gate.

10\. Add repeatable token validation for syntax, missing references, duplicate definitions, and theme key consistency using the lightest maintainable existing mechanism.

11\. Verify contrast for the actual semantic foreground/background/control pairs.

12\. Document the already-existing token improvements and avoid duplicating them.

\## 4.2 Required owner decision gate

The agent must prepare an evidence-based comparison of:

**Option 1 — Keep CSS as runtime source of truth**

\- `tokens/tokens.css` and `styles/globals.css` remain authoritative.

\- JSON remains a descriptive catalogue or is retired if it has no justified consumer.

\- Validation is implemented as a lightweight check without introducing a full package.

**Option 2 — Restore a dedicated design-token package**

\- Define package ownership, consumers, outputs, validation, versioning, and build integration.

\- Explain why multiple applications/packages need it.

\- Explain how generated output avoids drift.

\- Identify maintenance and dependency costs.

Do not select Option 2 simply because old docs describe it. If the evidence is insufficient to choose safely, document the decision as blocked pending owner approval. Continue only with noncontroversial documentation and inventory work.

\## 4.3 Deliverables

\- Canonical token authority decision.

\- Updated token architecture documentation.

\- Updated token naming and lifecycle rules.

\- Token validation mechanism or explicit rationale for not adding one.

\- Stale documentation corrected or marked historical.

\- Token inventory and unused/duplicate findings.

\- Contrast verification results.

\- `docs/ui/phase-a-token-governance-report.md`.

\## 4.4 Required tests and gates

\- Token syntax validation.

\- Reference/alias integrity.

\- Duplicate-definition detection.

\- Light/dark key consistency.

\- JSON parse and consistency checks where JSON remains supported.

\- Contrast checks for semantic text, surfaces, borders, controls, and focus.

\- Existing UI unit tests, lint, and production build where affected.

\- Verify no existing token consumer is broken.

\- Review all changed files and run diff checks.

\## 4.5 Acceptance criteria

Phase A is complete only when:

\- The runtime source of truth is explicit and accurate.

\- The role of `tokens/design-tokens.json` is explicit.

\- Stale package/validator documentation no longer misleads agents.

\- Token layers and naming rules are documented.

\- Validation can detect the agreed classes of token errors, or a reasoned decision documents why a check is not appropriate.

\- No token was removed without consumer analysis and migration handling.

\- Owner approval is recorded for any architectural decision requiring it.

\## 4.6 Full implementation prompt

&gt; You are executing **Phase A — Token Governance & Hygiene** of the VeTwo UI Design System Modernization Roadmap.

&gt;

&gt; First read `AGENTS.md`, `ROADMAP.md`, `docs/ui/ui-audit-report.md`, `docs/ui/design-token-change-report.md`, `docs/ui/design-modernization-roadmap.md`, and the foundation task report. Inspect Git status and preserve all pre-existing changes.

&gt;

&gt; Your mission is to establish the authoritative, maintainable design-token governance model. Re-inspect the actual runtime token files and consumers; do not trust stale documentation. The current reported runtime authority is `tokens/tokens.css` plus `styles/globals.css`, while `tokens/design-tokens.json` is a declarative catalogue and historical docs refer to a deleted `@vetwo/design-tokens` package. Verify these claims against the current checkout.

&gt;

&gt; Inventory all primitive, semantic, and component tokens; aliases; references; duplicates; unused definitions; hard-coded values; light/dark mappings; and consumers. Propose a clear layered architecture without unnecessary component-level token proliferation.

&gt;

&gt; Prepare an evidence-based decision between keeping CSS as runtime source of truth with lightweight validation and restoring a dedicated design-token package. Evaluate actual consumers, number of applications, generation needs, drift risk, package ownership, build integration, versioning, and maintenance cost. Do not restore the deleted package just to match historical docs. If owner approval is required, make the decision gate explicit and do not make an irreversible architectural choice.

&gt;

&gt; Preserve the already-applied contrast, dark-surface, focus, and content-width changes unless current evidence demonstrates a defect. Verify actual contrast combinations and token consumers. Do not blindly reapply or reverse previous changes.

&gt;

&gt; Add a maintainable validation mechanism for agreed token invariants where justified. It should detect invalid syntax, broken references, duplicate definitions, and theme consistency issues without adding a heavy dependency unnecessarily. Update stale docs so they accurately distinguish implemented behavior from historical or proposed behavior.

&gt;

&gt; Consult Modern Web Guidance. Search and retrieve focused guides relevant to design-token theming, color/contrast, and token architecture. Use `pnpm dlx modern-web-guidance@latest`, not `npx`. Reconcile guidance with project conventions and document which recommendations were adopted or deferred.

&gt;

&gt; Run all relevant token checks, contrast checks, UI tests, lint, and build. Record exact commands and results. Distinguish new failures from known baseline TypeScript/module failures. Do not weaken checks.

&gt;

&gt; Update `AGENTS.md`, `ROADMAP.md`, and create `docs/ui/phase-a-token-governance-report.md`. Include the final authority decision, inventory, validation rules, migration implications, test evidence, unresolved owner decisions, and the next-phase readiness statement.

&gt;

&gt; Do not modify page layouts or broadly redesign components in this phase. Do not commit, stage, push, merge, reset, or stash.

&gt;

&gt; **Do not declare Phase A complete unless every acceptance criterion in this roadmap is met or explicitly marked as owner-blocked with a clear decision request.**

\---

\# 5. Phase B — Component Primitive Normalization

**Relative complexity:** Medium to Large  

**Priority:** Foundational  

**Depends on:** Phase A token governance  

**Primary objective:** Normalize core UI primitives so the same interaction and visual language is used throughout the application.

\## 5.1 Scope

1\. Inventory actual foundational components and their consumers.

2\. Identify duplicates and near-duplicates.

3\. Establish a component-state matrix for each primitive.

4\. Normalize only components with clear shared behavior.

5\. Align component styling with semantic tokens.

6\. Resolve radius, dimensions, spacing, typography, borders, and focus inconsistencies.

7\. Preserve public props, variants, and behavior unless a migration is documented.

8\. Avoid combining domain-specific components merely because they look similar.

9\. Ensure native HTML attributes remain available through React/TypeScript abstractions.

10\. Check keyboard, disabled, loading, error, selected, and high-contrast behavior.

\## 5.2 Component groups

Review in dependency order:

1\. Typography and text primitives.

2\. Buttons and icon buttons.

3\. Inputs, textareas, selects, checkboxes, and radio controls.

4\. Labels, help text, validation messages.

5\. Cards and surface containers.

6\. Badges and status indicators.

7\. Tooltips and popovers.

8\. Dialogs and dropdowns.

9\. Tabs and segmented controls.

10\. Alerts, toasts, and feedback components.

Do not assume every group must be changed. Record evidence and leave already-consistent components untouched.

\## 5.3 Component-state matrix

For each relevant primitive, define and test applicable states:

\- default

\- hover

\- focus-visible

\- active/pressed

\- disabled

\- loading

\- invalid

\- success

\- selected

\- expanded/collapsed

State definitions must be semantically appropriate; not every component needs every state.

\## 5.4 Deliverables

\- Component inventory and reuse map.

\- Core primitive conventions.

\- Component-state matrix.

\- Normalized components where justified.

\- Migration notes for changed APIs.

\- Component examples or documentation using existing project conventions.

\- `docs/ui/phase-b-component-primitives-report.md`.

\## 5.5 Required tests and gates

\- Component unit tests.

\- Keyboard interaction tests.

\- Native attribute forwarding tests.

\- Accessible name and label tests.

\- State/variant tests.

\- Visual checks at representative sizes and themes.

\- Typecheck, lint, format, and build for affected packages.

\- Regression checks for existing consumers.

\## 5.6 Acceptance criteria

\- Shared primitives have consistent tokens and state behavior.

\- Existing consumers remain functional.

\- Public API changes are either avoided or migrated explicitly.

\- Native semantics and attributes are preserved.

\- No unnecessary abstraction or dependency is introduced.

\- Representative light/dark and responsive states are verified.

\## 5.7 Full implementation prompt

&gt; You are executing **Phase B — Component Primitive Normalization**. Do not begin until Phase A is complete and its report and owner decisions have been reviewed.

&gt;

&gt; Read the project instructions, all UI foundation reports, the Phase A report, and the current component source. Inspect Git status and preserve unrelated changes.

&gt;

&gt; Inventory the actual foundational component library and map consumers before changing implementations. Identify duplicated or inconsistent primitives, but do not consolidate components solely because they look similar. Distinguish shared primitives from domain-specific components.

&gt;

&gt; Normalize the highest-value shared primitives in a controlled sequence: typography/text, buttons, form controls, labels and validation messages, cards/surfaces, badges/status indicators, tooltips/popovers, dialogs/dropdowns, tabs, and alerts/notifications. Only modify groups for which the audit demonstrates a real inconsistency or defect.

&gt;

&gt; Use Phase A semantic tokens as the styling authority. Remove unjustified hard-coded values from the in-scope primitives. Align dimensions, spacing, radius, borders, typography, focus treatment, and theme behavior with documented design-system rules. Do not invent new tokens without documenting their purpose and consumers.

&gt;

&gt; For each component, define an appropriate state matrix: default, hover, focus-visible, active, disabled, loading, invalid, success, selected, and expanded/collapsed where relevant. Do not force irrelevant states onto components.

&gt;

&gt; Preserve existing public props, variants, HTML attributes, and behavior. In React/TypeScript abstractions, forward valid native attributes and avoid stripping attributes through narrow prop types. Maintain semantic HTML and avoid unnecessary ARIA when native semantics suffice.

&gt;

&gt; Search and retrieve Modern Web Guidance for the specific component patterns being changed, such as accessible buttons, form controls, validation, dialogs, focus-visible, and popovers. Do not retrieve every guide. Report exact guides and how their recommendations were applied.

&gt;

&gt; Add or update component tests for variants, states, keyboard behavior, accessible names, label associations, disabled behavior, and attribute forwarding. Inspect representative components in light/dark themes and mobile/desktop viewports. Run relevant unit tests, type checks, lint, formatting, and production builds.

&gt;

&gt; If a component requires a breaking API change, stop and document the compatibility impact and migration proposal rather than silently breaking consumers.

&gt;

&gt; Update `AGENTS.md`, `ROADMAP.md`, and create `docs/ui/phase-b-component-primitives-report.md` with the inventory, changes, consumer impact, tests, deferred issues, and readiness for Phase C.

&gt;

&gt; Do not redesign full pages, change business logic, or introduce a new component framework. Do not commit, stage, push, merge, reset, or stash.

&gt;

&gt; **Phase B is complete only when the modified primitives are consistent, tested, accessible, and their existing consumers have been regression-checked.**

\---

\# 6. Phase C — Theme Architecture Unification

**Relative complexity:** Medium  

**Priority:** Foundational  

**Depends on:** Phase A and Phase B  

**Primary objective:** Establish one predictable theme controller and consistent light/dark behavior.

\## 6.1 Scope

1\. Trace all theme providers, togglers, DOM mutations, storage, and system-preference handling.

2\. Identify the authoritative theme state and eliminate competing implementations only after consumer analysis.

3\. Preserve current supported theme modes and user preference behavior.

4\. Prevent or reduce theme flash during startup.

5\. Ensure server-rendered and client-rendered output remains consistent.

6\. Ensure all semantic tokens map correctly in light and dark themes.

7\. Review theme switching with reduced-motion preferences.

8\. Review theme color metadata and browser chrome behavior.

9\. Document theme ownership and extension rules.

\## 6.2 Explicit decision points

\- Keep or change `next-themes` based on actual integration requirements.

\- Decide whether direct-DOM ThemeToggler should be removed, rewritten, or retained as a safe adapter.

\- Decide how system preference, persisted preference, and initial server render interact.

\- Do not add a second theme library.

\## 6.3 Deliverables

\- One documented theme architecture.

\- Consolidated theme controller and toggle behavior.

\- Verified token mappings.

\- Startup/flash handling.

\- Theme test coverage.

\- `docs/ui/phase-c-theme-unification-report.md`.

\## 6.4 Required tests and gates

\- Light, dark, and system preference behavior.

\- Persisted preference behavior.

\- Initial load and reload behavior.

\- Theme toggle keyboard and accessible-name behavior.

\- No hydration mismatch introduced.

\- Reduced-motion behavior.

\- Representative page/component visual inspection.

\- Browser tests where supported.

\- Typecheck, lint, unit tests, and build.

\## 6.5 Acceptance criteria

\- There is one clearly documented theme authority.

\- No competing controller causes conflicting DOM state.

\- Theme persistence and system preference work as specified.

\- No avoidable flash or hydration regression is introduced.

\- Components use semantic theme tokens rather than duplicated theme-specific hard-coded colors.

\## 6.6 Full implementation prompt

&gt; You are executing **Phase C — Theme Architecture Unification**. Phase A and Phase B must be complete. Read their reports and inspect the current implementation before changing theme behavior.

&gt;

&gt; Trace every theme-related provider, hook, toggle, direct DOM mutation, storage mechanism, system-preference listener, theme-color metadata value, and unused alternative. The previous audit identified `next-themes`, a direct-DOM ThemeToggler, and unused alternatives; verify their current status and all consumers.

&gt;

&gt; Design one coherent theme architecture. Evaluate the existing `next-themes` integration before deciding whether to retain it. Do not introduce another theme library. Do not remove a controller until its behavior and consumers are understood.

&gt;

&gt; Define how light, dark, and system preference are resolved; how user choice is persisted; how initial server rendering avoids mismatches; and how theme changes are applied without unnecessary flashes. Preserve the project's existing supported behavior unless a documented owner-approved change is required.

&gt;

&gt; Ensure semantic tokens from Phase A provide the visual values in both themes. Components must not independently duplicate light/dark color decisions unless there is a documented exception.

&gt;

&gt; Review transitions and animations during theme changes. Respect `prefers-reduced-motion`; avoid delaying a theme update solely for decorative animation. Verify browser theme-color metadata where relevant.

&gt;

&gt; Consult Modern Web Guidance for dark-mode architecture, theme initialization, color-scheme behavior, and reduced-motion guidance. Search and retrieve only the guides relevant to the discovered implementation. Reconcile all recommendations with the actual framework and SSR architecture.

&gt;

&gt; Add tests for light, dark, and system preference; persisted choice; first load and reload; theme toggle keyboard behavior and accessible name; and any relevant hydration/initialization behavior. Run browser checks and inspect representative routes in both themes.

&gt;

&gt; Document the final controller architecture, removed or retained alternatives, persistence semantics, startup behavior, and any unresolved limitations in `docs/ui/phase-c-theme-unification-report.md`.

&gt;

&gt; Update `AGENTS.md` and `ROADMAP.md`. Run all relevant tests, lint, typecheck, format, and build checks. Separate known baseline failures from regressions.

&gt;

&gt; Do not perform unrelated page redesigns or alter business logic. Do not commit, stage, push, merge, reset, or stash.

&gt;

&gt; **Do not mark Phase C complete until theme state has one clear authority and light/dark/system behavior has been verified.**

\---

\# 7. Phase D — Responsive Tables & Content Layout

**Relative complexity:** Medium  

**Priority:** High  

**Depends on:** Phases A–C  

**Primary objective:** Make content and data-heavy interfaces usable across mobile, tablet, laptop, and desktop without losing information or meaning.

\## 7.1 Scope

1\. Inventory all tables and major content containers.

2\. Classify tables by purpose and information density.

3\. Identify missing captions, headers, scopes, labels, and descriptions.

4\. Define a suitable responsive strategy per table:

   \- internal horizontal scrolling

   \- responsive column prioritization

   \- stacked/card representation only when semantics remain clear

   \- alternate compact presentation when justified

5\. Ensure scroll regions are discoverable and keyboard accessible.

6\. Review sticky headers and columns for clipping and layering.

7\. Review container widths and content reading widths.

8\. Review responsive grids, page gutters, navigation, and long-form content.

9\. Preserve scientific and numeric comparability in data tables.

10\. Avoid hiding critical data without an accessible alternative.

\## 7.2 Viewport matrix

At minimum inspect:

\- 320px

\- 375px

\- 390px

\- 430px

\- 768px

\- 1024px

\- 1280px

\- 1440px or wider

Use actual supported browser tooling and capture evidence.

\## 7.3 Deliverables

\- Table and content-layout inventory.

\- Responsive strategy per table category.

\- Fixed responsive defects.

\- Table accessibility improvements.

\- `docs/ui/phase-d-responsive-layout-report.md`.

\## 7.4 Required tests and gates

\- No unintended page-level horizontal overflow.

\- Intentional table overflow is contained and usable.

\- Table captions, headers, and scopes are correct.

\- Keyboard access to scrollable table regions where needed.

\- Sticky behavior does not obscure content or focus.

\- Representative screenshot/visual checks.

\- Browser tests at the viewport matrix where feasible.

\- Existing unit tests, lint, typecheck, and build.

\## 7.5 Acceptance criteria

\- Every important table has an intentional responsive strategy.

\- Critical information remains available on small screens.

\- Page-level overflow is eliminated unless explicitly justified.

\- Tables remain semantically accessible.

\- Layout containers and reading widths follow the design system.

\## 7.6 Full implementation prompt

&gt; You are executing **Phase D — Responsive Tables & Content Layout**. Do not begin until Phases A, B, and C are complete. Read their reports, current UI audit findings, and relevant page/component source.

&gt;

&gt; Inventory all data tables and major content layouts. Include the Horse Studio, FormulationTable, result panels, reference tables, and any other table discovered in the repository. Verify the previous finding that a studio reference table is approximately 821px wide on a 390px viewport; do not assume it remains unchanged.

&gt;

&gt; Classify each table by purpose, density, importance of columns, interaction needs, and data relationships. Select a responsive strategy for each table rather than applying one global transformation. Possible strategies include contained horizontal scrolling, column prioritization, a semantically equivalent stacked view, or a purpose-built compact presentation.

&gt;

&gt; Do not convert scientific or comparison-heavy tables into cards if doing so makes row/column relationships harder to understand. Never hide critical data without providing a discoverable and accessible alternative. Ensure captions, column headers, row headers, scopes, and accessible descriptions are correct.

&gt;

&gt; Review scroll container discoverability, keyboard access, sticky headers/columns, focus visibility, clipping, z-index, and touch behavior. Review page containers, reading widths, gutters, grids, long-form text, and navigation at narrow widths.

&gt;

&gt; Inspect at minimum 320px, 375px, 390px, 430px, 768px, 1024px, 1280px, and 1440px or wider where supported. Distinguish intentional internal table scrolling from unintended page-level horizontal overflow.

&gt;

&gt; Consult Modern Web Guidance for responsive tables, responsive layout, container queries, and accessible overflow. Search and retrieve focused guides. Use modern CSS only when browser support and project policy allow it; provide fallbacks where necessary.

&gt;

&gt; Add or update tests for table semantics, captions, scrolling behavior, responsive rendering, and critical content availability. Use browser automation and screenshots where available. Do not claim visual verification without inspecting actual rendered pages.

&gt;

&gt; Update `AGENTS.md`, `ROADMAP.md`, and create `docs/ui/phase-d-responsive-layout-report.md`. Include the table inventory, strategy per table, viewport evidence, accessibility findings, tests, and deferred work.

&gt;

&gt; Do not change domain calculations, scientific values, or business logic. Do not commit, stage, push, merge, reset, or stash.

&gt;

&gt; **Phase D is complete only when the responsive strategy is documented and verified for every in-scope critical table and content layout.**

\---

\# 8. Phase E — Accessibility Hardening & Automated Checks

**Relative complexity:** Medium to Large  

**Priority:** High  

**Depends on:** Phases A–D  

**Primary objective:** Move accessibility from ad hoc component fixes to an explicit, testable engineering standard.

\## 8.1 Scope

1\. Re-audit semantic landmarks and heading structure.

2\. Review keyboard navigation and focus order.

3\. Review visible focus and focus restoration.

4\. Review form labels, descriptions, errors, and announcements.

5\. Review dialogs, popovers, dropdowns, and menus.

6\. Review table semantics.

7\. Review color contrast and non-color status communication.

8\. Review reduced motion and zoom/text scaling.

9\. Review screen-reader naming and status updates.

10\. Add automated accessibility checks to appropriate test workflows.

11\. Document what automation cannot prove and preserve manual testing requirements.

\## 8.2 Tooling decision

Evaluate existing test infrastructure before adding dependencies.

Potential tools include:

\- axe-core

\- Playwright accessibility checks

\- existing browser test utilities

Do not add multiple overlapping tools without justification. Document chosen versions, integration points, and limitations.

\## 8.3 Deliverables

\- Accessibility standards for the project.

\- Automated checks in the appropriate test layer.

\- Fixed high-impact issues.

\- Manual testing checklist.

\- Known limitations and exceptions.

\- `docs/ui/phase-e-accessibility-report.md`.

\## 8.4 Required tests and gates

\- Automated accessibility scan on representative routes.

\- Keyboard-only workflow checks.

\- Focus management tests.

\- Form error announcement tests.

\- Dialog open/close and focus restoration tests.

\- Contrast checks for relevant token pairs.

\- Reduced-motion and text scaling checks where supported.

\- Manual screen-reader testing for critical flows where environment permits.

\- No suppression of findings without documented rationale.

\## 8.5 Acceptance criteria

\- Critical routes have automated accessibility coverage.

\- High-impact findings are fixed or explicitly blocked with evidence.

\- Keyboard workflows are usable.

\- Form errors and dynamic status updates are announced appropriately.

\- Manual limitations are documented honestly.

\## 8.6 Full implementation prompt

&gt; You are executing **Phase E — Accessibility Hardening & Automated Checks**. Phases A–D must be complete. Read the phase reports and existing accessibility findings before implementation.

&gt;

&gt; Perform a focused accessibility review of the application using semantic HTML and WCAG principles. Inspect landmarks, heading hierarchy, keyboard order, focus visibility, accessible names, form labels/descriptions/errors, dynamic announcements, dialogs, popovers, dropdowns, menus, tables, contrast, zoom/text scaling, and reduced-motion behavior.

&gt;

&gt; Prioritize real user impact. Do not add ARIA attributes where native HTML already provides the required semantics. Do not treat a clean automated scan as proof of full accessibility.

&gt;

&gt; Evaluate the current testing infrastructure before introducing tools. Consider axe-core and Playwright integration only if they fit the existing stack and provide meaningful coverage. Avoid overlapping dependencies. Document the chosen tool, version, integration point, and limitations.

&gt;

&gt; Add automated accessibility checks to representative critical routes and component tests. Ensure checks detect meaningful violations and fail appropriately. Do not broadly suppress rules. Every suppression must have a precise explanation, scope, and follow-up if it is temporary.

&gt;

&gt; Add tests for keyboard navigation, focus visibility, focus restoration, form error associations and announcements, dialog behavior, table semantics, and dynamic status updates. Recheck contrast using the actual semantic token combinations. Where possible, test reduced-motion and text scaling behavior.

&gt;

&gt; Perform manual keyboard and screen-reader testing for critical workflows when the environment allows it. If a manual test cannot be performed, state that clearly and do not claim it passed.

&gt;

&gt; Consult Modern Web Guidance for accessibility, keyboard focus, accessible error announcements, dialog patterns, and text scaling. Search and retrieve the relevant guides and document how they influenced the implementation.

&gt;

&gt; Update `AGENTS.md`, `ROADMAP.md`, and create `docs/ui/phase-e-accessibility-report.md`. Include findings, severity, fixes, automated coverage, manual checks, tool decisions, exceptions, and remaining risks.

&gt;

&gt; Run the complete relevant test suite, lint, typecheck, format, and build. Do not weaken existing checks. Separate baseline failures from new regressions.

&gt;

&gt; Do not alter domain logic or unrelated UI architecture. Do not commit, stage, push, merge, reset, or stash.

&gt;

&gt; **Phase E is complete only when critical routes have meaningful automated coverage and remaining manual testing limitations are explicitly documented.**

\---

\# 9. Phase F — Motion, Media, Typography & i18n

**Relative complexity:** Medium  

**Priority:** Medium  

**Depends on:** Phases A–E  

**Primary objective:** Refine motion, media handling, typography, and language-direction behavior into a consistent system.

\## 9.1 Motion

\- Inventory CSS animations, transitions, GSAP, timers, and interaction motion.

\- Define motion tokens only where repeated patterns justify them.

\- Respect `prefers-reduced-motion`.

\- Avoid blocking interactions for decorative animation.

\- Ensure motion does not create focus or layout problems.

\- Review navigation, theme toggles, drawers, dialogs, and loading states.

\## 9.2 Media

\- Inventory `<img>`, Next Image, SVG, video, and other media.

\- Review dimensions, loading behavior, responsive sources, alt text, and performance.

\- Resolve the plain `<img>` lint warning only after understanding its context.

\- Ensure decorative images are treated as decorative and meaningful images have appropriate alternatives.

\- Avoid changing assets or image appearance without a reason.

\## 9.3 Typography

\- Review font declarations and actual loaded font files.

\- Validate Arabic and Latin font usage rather than trusting misleading declarations.

\- Establish consistent type roles and scales.

\- Review line height, wrapping, long text, code, numeric values, and responsive scaling.

\- Respect user text scaling and browser zoom.

\- Avoid unnecessary font dependencies or excessive weights.

\## 9.4 Internationalization and RTL/LTR

\- Review Arabic and English pages and mixed-direction content.

\- Use logical CSS properties where appropriate.

\- Review icons, navigation, forms, tables, dialogs, and alignment.

\- Avoid blindly mirroring icons whose meaning is not directional.

\- Test mixed Latin/Arabic strings, numbers, units, and scientific values.

\- Preserve content meaning and data order.

\## 9.5 Deliverables

\- Motion conventions and reduced-motion fixes.

\- Media usage guidance and targeted fixes.

\- Typography system documentation.

\- RTL/LTR verification and fixes.

\- `docs/ui/phase-f-motion-media-typography-i18n-report.md`.

\## 9.6 Required tests and gates

\- Reduced-motion checks.

\- Representative animation and interaction tests.

\- Image and media accessibility checks.

\- Font loading and responsive typography checks.

\- Arabic/English and RTL/LTR visual checks.

\- Mixed-direction content tests.

\- Lint, unit tests, typecheck, and build.

\## 9.7 Acceptance criteria

\- Motion is purposeful and respects user preferences.

\- Media is accessible and responsibly loaded.

\- Typography is consistent and readable.

\- Arabic/English and RTL/LTR layouts remain usable.

\- No unnecessary font or animation dependency is introduced.

\## 9.8 Full implementation prompt

&gt; You are executing **Phase F — Motion, Media, Typography & i18n**. Phases A–E must be complete. Read all previous phase reports and inspect current implementations before changing anything.

&gt;

&gt; Divide the work into four coordinated tracks: motion, media, typography, and internationalization/direction. Inventory actual implementations and consumers first.

&gt;

&gt; **Motion:** inspect CSS animations, transitions, GSAP, timers, navigation animation, theme toggles, drawers, dialogs, and loading states. Establish reusable motion tokens only where repeated behavior justifies them. Respect `prefers-reduced-motion` in both CSS and JavaScript. Avoid delaying essential state changes for decorative effects. Verify focus and layout stability during motion.

&gt;

&gt; **Media:** inventory images, SVG, video, and other media. Review intrinsic dimensions, responsive behavior, loading priority, lazy loading, alt text, decorative treatment, and performance. Investigate the existing plain `<img>` warning in context before changing it. Do not alter visual assets unnecessarily.

&gt;

&gt; **Typography:** inspect actual font declarations and loaded font assets. Verify Arabic and Latin font assignments, including the previously reported misleading Arabic font declaration. Define consistent type roles and responsive scales using existing tokens where possible. Check line height, wrapping, long-form content, code, numerical values, units, browser zoom, and user text scaling.

&gt;

&gt; **Internationalization:** inspect Arabic and English interfaces, RTL/LTR behavior, and mixed-direction content. Prefer logical CSS properties where appropriate. Review navigation, icons, forms, tables, dialogs, alignment, numbers, and scientific units. Do not mirror icons blindly; preserve their semantic meaning. Test Arabic/English strings and mixed numeric/unit content.

&gt;

&gt; Consult Modern Web Guidance for reduced motion, OS text scaling, responsive typography, media, and relevant RTL/browser guidance available in the installed skill. Search and retrieve targeted guides only.

&gt;

&gt; Add tests for reduced-motion behavior, media accessibility, font/typography behavior where practical, and direction-sensitive components. Perform actual visual checks for representative Arabic/English routes and mobile/desktop layouts. Document unsupported test environments honestly.

&gt;

&gt; Update `AGENTS.md`, `ROADMAP.md`, and create `docs/ui/phase-f-motion-media-typography-i18n-report.md`. Record conventions, changes, tests, and remaining gaps.

&gt;

&gt; Run relevant tests, lint, typecheck, format, and build. Preserve existing user changes and avoid unrelated domain logic changes.

&gt;

&gt; Do not commit, stage, push, merge, reset, or stash.

&gt;

&gt; **Phase F is complete only when the four tracks have documented conventions and representative behavior has been verified.**

\---

\# 10. Phase G — Hard-coded Colours, Surface Cleanup & Governance

**Relative complexity:** Medium  

**Priority:** Final consolidation  

**Depends on:** Phases A–F  

**Primary objective:** Remove unjustified design drift, verify system-wide adoption, and establish durable governance.

\## 10.1 Scope

1\. Re-scan the repository for hard-coded colors and design values.

2\. Classify each occurrence:

   \- semantic UI value that should use a token

   \- brand/illustration value that should remain literal

   \- third-party/demo-owned styling

   \- generated value

   \- data visualization value

   \- documented exception

3\. Migrate justified semantic values to tokens.

4\. Review surfaces, borders, shadows, radii, spacing, and typography consistency.

5\. Remove unused tokens only after verifying consumers and generated references.

6\. Resolve duplicate SVG IDs and similar global collision risks.

7\. Review duplicate utilities and shell patterns; do not consolidate unrelated code without a separate justified task.

8\. Establish lint/static checks or documented review rules to prevent future drift.

9\. Run a final multi-route and multi-viewport audit.

10\. Update all design-system documentation and close or carry forward remaining findings.

\## 10.2 Deliverables

\- Hard-coded design-value inventory.

\- Documented exceptions.

\- Final cleanup changes.

\- Governance checks.

\- Updated design system and audit report.

\- `docs/ui/phase-g-final-governance-report.md`.

\## 10.3 Required tests and gates

\- Token reference validation.

\- Hard-coded color scan with reviewed allowlist/exceptions.

\- Duplicate SVG ID check where feasible.

\- Light/dark regression checks.

\- Responsive viewport checks.

\- Accessibility checks from Phase E.

\- Representative visual regression review.

\- Full relevant tests, lint, typecheck, and production build.

\- Final diff and documentation audit.

\## 10.4 Acceptance criteria

\- All remaining hard-coded semantic UI colors are either tokenized or explicitly justified.

\- No unsafe automated replacement has been used.

\- Token cleanup has no broken consumers.

\- Exceptions are documented and owned.

\- Final design audit has no unresolved critical/high issue unless explicitly blocked and approved.

\- Governance rules are part of the permanent agent workflow.

\## 10.5 Full implementation prompt

&gt; You are executing **Phase G — Hard-coded Colours, Surface Cleanup & Governance**, the final phase of the VeTwo UI Design System Modernization Roadmap. Phases A–F must be complete. Read all phase reports, the current audit, design-system documentation, and project instructions.

&gt;

&gt; Perform a repository-wide scan for hard-coded colors and other design values. Classify every meaningful occurrence before changing it. Categories must distinguish semantic UI values, brand/illustration values, third-party or demo-owned styling, generated output, data visualization values, and documented exceptions.

&gt;

&gt; Migrate only unjustified semantic UI values to the correct primitive or semantic token. Do not perform blind text replacement. Preserve intentional brand colors, illustrations, data visualization palettes, and third-party-owned styling unless the owner has approved a change.

&gt;

&gt; Review surface hierarchy, borders, shadows, radii, spacing, typography, and component consistency across the application. Remove unused tokens only after checking all consumers, aliases, generated outputs, and dynamic references. Resolve duplicate SVG IDs and other confirmed global collision risks. Do not broaden this phase into unrelated refactoring of duplicate utilities or application shells unless a concrete UI defect and safe migration are demonstrated.

&gt;

&gt; Add lightweight static checks or documented governance rules to prevent unjustified hard-coded semantic values from returning. Any allowlist must be narrow, explained, and reviewed; do not create a blanket suppression.

&gt;

&gt; Run a final audit across representative routes, themes, and viewport sizes. Recheck accessibility coverage established in Phase E, responsive behavior established in Phase D, theme behavior established in Phase C, and primitive consistency established in Phase B. Inspect actual rendered pages when browser tooling is available.

&gt;

&gt; Consult Modern Web Guidance for any remaining UI topics discovered during the audit. Do not mechanically retrieve guides that are no longer relevant. Report all skill use accurately.

&gt;

&gt; Update the main design-system documentation, final audit, `AGENTS.md`, and `ROADMAP.md`. Create `docs/ui/phase-g-final-governance-report.md` containing the final inventory, changes, exceptions, verification evidence, unresolved risks, and maintenance rules.

&gt;

&gt; Run the complete relevant test, lint, typecheck, formatting, token validation, accessibility, responsive, and build gates. Explicitly distinguish existing baseline failures from regressions. Review the entire diff and ensure unrelated user changes remain untouched.

&gt;

&gt; Do not commit, stage, push, merge, reset, or stash.

&gt;

&gt; **Phase G is complete only when the final audit is evidence-based, remaining exceptions are documented, and the project has enforceable ongoing design governance.**

\---

\# 11. Cross-Phase Acceptance and Release Gates

The following gates apply across the roadmap.

\## Gate 1 — Architecture and source-of-truth integrity

\- Token authority is explicit.

\- Theme ownership is explicit.

\- Component ownership is clear.

\- No stale docs misrepresent the implementation.

\## Gate 2 — Visual consistency

\- Shared components use the design system.

\- Light and dark themes are coherent.

\- Responsive behavior is intentional.

\- Visual exceptions are documented.

\## Gate 3 — Accessibility

\- Semantic structure is preserved.

\- Keyboard access works for critical workflows.

\- Focus is visible and managed correctly.

\- Forms and dynamic feedback are accessible.

\- Automated checks cover critical routes.

\- Manual limitations are documented.

\## Gate 4 — Engineering quality

\- Relevant tests pass.

\- Lint and formatting pass.

\- Production build passes.

\- Typecheck is run independently and reported accurately.

\- No checks have been weakened.

\- No new dependency is added without justification.

\## Gate 5 — Documentation and governance

\- `AGENTS.md` reflects current permanent rules.

\- `ROADMAP.md` reflects phase status.

\- Each phase has a completion report.

\- Modern Web Guidance is consulted for UI tasks.

\- Skill usage is reported accurately.

\- Future agents can continue without guessing.

\---

\# 12. Suggested Prompt Execution Sequence

Run prompts in this exact order:

1\. **Phase A prompt:** Token Governance & Hygiene.

2\. Review Phase A report and resolve the token authority decision.

3\. **Phase B prompt:** Component Primitive Normalization.

4\. Review Phase B report and verify consumers.

5\. **Phase C prompt:** Theme Architecture Unification.

6\. Review light/dark/system behavior.

7\. **Phase D prompt:** Responsive Tables & Content Layout.

8\. Review viewport evidence and table strategies.

9\. **Phase E prompt:** Accessibility Hardening & Automated Checks.

10\. Review automated and manual accessibility evidence.

11\. **Phase F prompt:** Motion, Media, Typography & i18n.

12\. Review Arabic/English and reduced-motion behavior.

13\. **Phase G prompt:** Hard-coded Colours, Surface Cleanup & Governance.

14\. Perform final owner review and accept or defer documented exceptions.

Do not combine all seven phases into one agent run. Each phase has dependencies and should produce a reviewable checkpoint.

\---

\# 13. Owner Review Decisions

The agent must not silently decide these matters if the evidence does not make the answer clear:

1\. Whether to restore a dedicated `@vetwo/design-tokens` package or retain CSS as the runtime source of truth.

2\. Whether the revised dark-mode surface palette is the desired visual baseline.

3\. Whether any public component API or token name may be deprecated.

4\. Whether new accessibility or visual-regression dependencies are approved.

5\. Whether third-party/demo components are in scope for full design-system adoption.

6\. Which browser versions and platforms are officially supported.

7\. Whether RTL and Arabic need full parity across every route or only specified product areas.

For each decision, the agent must present:

\- Current evidence.

\- Available options.

\- Trade-offs.

\- Recommended option, if evidence supports one.

\- Exact impact.

\- Whether owner approval is required.

\---

\# 14. Final Target State

When all seven phases are complete, the project should have:

\- A documented and reliable design-token source of truth.

\- A consistent semantic token system.

\- Reusable and predictable foundational components.

\- Unified light/dark/system theme behavior.

\- Responsive, accessible data tables and layouts.

\- Automated accessibility checks plus documented manual testing.

\- Consistent motion and reduced-motion behavior.

\- Reliable typography and Arabic/English RTL/LTR handling.

\- Controlled media and SVG behavior.

\- A reviewed and documented approach to hard-coded design values.

\- Permanent Modern Web Guidance integration in agent instructions.

\- Configurable skill routing for future task categories.

\- Phase reports and a final design-system maintenance policy.

The final result must be maintainable by future agents and developers. The objective is not a one-time visual cleanup; it is a design system that remains coherent as the product grows.

"