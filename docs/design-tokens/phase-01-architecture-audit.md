# Phase 01 — Design Token System Audit and Architecture

> **HISTORICAL / SUPERSEDED (2026-12-29, Roadmap Phase A).** This audit predates the
> retirement of `packages/design-tokens/` and the current token-governance flow. For
> the current architecture, commands, and contrast evidence see
> [`../ui/design-system.md`](../ui/design-system.md) and
> [`../ui/token-governance-decision.md`](../ui/token-governance-decision.md).

**Status: SUCCESS — audit and architecture proposal complete; implementation has not started.**

## Scope and baseline

This audit inspected the token files, the application’s global CSS and Tailwind v4 integration, root layout/font setup, token imports and usage in the application, package scripts, and existing design documentation. It also inspected the separate workflow-learning SVG token module so it is not confused with the application token source.

Baseline commands: `pnpm web:lint` — **exit 0**, 0 errors, 2 warnings; `pnpm web:build` — **exit 0**, all 29 static pages generated. The Next build reports that type validation is skipped, so this is not a TypeScript check. Warnings from lint:

- `app/learn/[workflowId]/page.tsx:406`: `<img>` warning.
- `components/providers/SmoothScrolling.tsx:85`: unused eslint-disable directive warning.

There is no dedicated token package test, generation, schema-validation, contrast-validation, or freshness command to run at this phase. No token or consumer implementation was changed. The app build validates current CSS/Tailwind integration but does not create token-specific outputs; current application data/generated artifacts were not regenerated.

## Current implementation

### Files and source-of-truth finding

- `tokens/design-tokens.json` declares `name: "@vetwo/design-tokens"` and version `1.2.0`. Its description and `tokens/tokens.css` header both call this JSON the source of truth.
- `tokens/Color.css` defines a useful monochrome neutral ramp and black/white endpoints.
- `tokens/tokens.css` imports `Color.css` and manually defines light/dark CSS custom properties, including semantic surfaces, text, controls, charts, sidebar, editorial values, species tones, shadow, overlay, focus, and transitions.
- `styles/globals.css` imports `tokens/tokens.css`, maps selected variables into Tailwind v4 `@theme inline`, and provides CSS animation keyframes and base styling.
- `app/layout.tsx` is the only direct JSON import found in application code; it uses `designTokens.colorLight.background` for the viewport theme color. The runtime component styling contract is CSS variables and Tailwind utilities, not the JSON object.
- The JSON, `Color.css`, and `tokens.css` are **not generated or mechanically synchronized**. `tokens.css` contains theme values absent from JSON; JSON has values and notes that do not drive CSS; similar values differ (for example the JSON’s `layout.shadow.elevated` and the runtime `--shadow-elevated`). Therefore there is no single _effective_ source of truth today. JSON is the declared source; CSS is the application runtime authority.
- No `tokens/package.json`, TypeScript token definitions, package export map, or token-specific scripts/tests were found. The JSON `name` property does not establish a separately installable workspace package or public package contract. The repository root has application scripts but no token build pipeline.
- `packages/core/scripts/design-tokens.ts` and `packages/workflow-learning/src/svg/design-tokens.ts` are separate diagram-rendering design systems; neither imports the application token JSON. They are relevant consumers only if a future cross-package design-system boundary is explicitly chosen.

### Existing consumers and integration

- `app/layout.tsx`: JSON theme-color field and `next/font/google` configuration.
- `styles/globals.css`: imports the semantic CSS file; exposes color, font, radius, species, and animation variables through Tailwind v4 `@theme inline`.
- `app/`, `components/`, and `lib/`: 195 matching references to token-related CSS utilities/variables were found in the scoped search. They primarily consume CSS/Tailwind semantic names such as `bg-background`, `text-foreground`, `border-border`, and species accent variables. Component styling also includes direct CSS values and Tailwind arbitrary values; a full property-level inventory belongs in the later integration phase.
- `DESIGN.md`: describes the monochrome identity, token CSS files, species accent roles, and intended appearance. It claims the CSS mirrors the JSON, which the implementation does not fully support.
- Theme selection is implemented by `components/providers/ThemeProvider.tsx` using `next-themes` and a `.dark` class. The light and dark mappings are both hand-authored in `tokens/tokens.css`.
- Tailwind integration is in `styles/globals.css` with Tailwind v4 CSS-first configuration; no standalone Tailwind config file was found.
- Existing CSS variables include shadcn-style aliases (`--background`, `--foreground`, `--card`, `--popover`, `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, chart and sidebar variables), editorial aliases (`--paper-deep`, `--ink-soft`), and `--species-accent-1` through `--species-accent-8`.

### Typography and Arabic support

The JSON names Instrument Sans, Fraunces, and IBM Plex Mono, plus font stacks and source notes. The root layout actually requests all three via `next/font/google`; each request currently specifies `subsets: ["latin"]`. The `arabic` field aliases Instrument Sans but does not configure an Arabic subset or verify Arabic glyph coverage, shaping, metrics, or rendering quality. No Arabic font-coverage test or specimen evidence was found. The system must treat Arabic fallback and mixed-script quality as unverified until actual font files and rendered specimens are checked. `font-feature-settings` in global CSS enables common Latin-oriented features but is not an RTL strategy.

## Naming and compatibility audit

No name is to be silently removed or renamed. The categories below describe current meaning and proposed treatment.

| Existing name/shape                                                                                                                   | Current classification                           | Finding and future treatment                                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `color.background`, `surface`, `elevated`, `primaryText`, `secondaryText`, `accent`, `alternateAccent`, `onAccent`, `border`, `input` | Mixed primitive and semantic values              | These describe interface roles and belong in semantic theme tokens. Preserve legacy access during migration.                                                                                                  |
| `secondaryGreen`                                                                                                                      | Misleading legacy semantic name                  | Value is gray in both themes; it is not green. Migrate to a role-based semantic name, keep a deprecated alias until consumers are verified.                                                                   |
| `success`, `warning`, `danger`, `info`                                                                                                | Incomplete semantic status tokens                | Currently each is a lone monochrome color, without foreground/background/border/icon/subtle variants. Expand as semantic status groups; communicate status with text/icon/shape, never hue alone.             |
| `colorLight`                                                                                                                          | Legacy theme object name                         | Theme selection is encoded in the property name and its contract differs from CSS. Map to a `theme.light` definition and retain an alias as required.                                                         |
| `contrastNotes`                                                                                                                       | Documentation metadata                           | The manually entered ratios are not computed and explicitly request later verification. Replace with generated reports and policy metadata; do not treat notes as accessibility evidence.                     |
| `font.sans`, `.arabic`, `.display`, `.mono`, `.stacks`, `.weights`, `.scalePx`                                                        | Primitive values mixed with role mappings        | Separate family/weight/size/line-height/tracking primitives from semantic type styles. Keep Arabic fallback as a platform configuration with verified coverage, not as an unsupported duplicate family claim. |
| `font.weightSources`, `monoNote`, `displayNote`, `trackingRule`, `strategy`                                                           | Documentation/build metadata                     | Move relevant provenance and implementation notes into design-system metadata or typography documentation; not render tokens.                                                                                 |
| `layout.contentMaxWidth`, `readingMaxWidth`                                                                                           | Semantic container roles                         | Preserve the 1280px and 840px intent as named container tokens.                                                                                                                                               |
| `layout.grid`                                                                                                                         | Responsive layout policy                         | Preserve 4/8/12 columns and existing margins/gutters as a starting point; document and validate as layout roles rather than color/style primitives.                                                           |
| `layout.spacing`                                                                                                                      | Primitive scale                                  | Preserve values initially; add semantic spacing roles that alias primitives.                                                                                                                                  |
| `layout.radius.control`, `.card`                                                                                                      | Primitive values currently used semantically     | Move base values into a restrained radius scale and map component roles to it.                                                                                                                                |
| `layout.radiusNote`                                                                                                                   | Documentation metadata                           | Move to radius guidance documentation.                                                                                                                                                                        |
| `layout.border.subtle`, `.subtleLight`                                                                                                | Theme-specific semantic values mixed into layout | Resolve under semantic border roles in light/dark theme definitions.                                                                                                                                          |
| `layout.shadow.card`, `.elevated`                                                                                                     | Semantic elevation roles                         | Move to a shared elevation/effect contract with theme-aware values, not raw layout.                                                                                                                           |
| `layout.focus.ring`, `.ringDark`, `.width`, `.offset`                                                                                 | Focus semantic and dimensional values mixed      | Separate color semantics from width/offset primitives and validate contrast/visibility.                                                                                                                       |
| `layout.transition.fast`, `.base`                                                                                                     | Duration primitives with legacy names            | Map to a named motion duration scale and transition roles; retain aliases while consumers migrate.                                                                                                            |
| CSS custom properties                                                                                                                 | Runtime compatibility interface                  | Treat as the current public-in-practice API even without a package export map. Preserve current names during staged migration.                                                                                |
| `.dark` class and Tailwind utility mappings                                                                                           | Theme/integration contract                       | Keep behavior stable while new semantic variables are introduced; avoid a visual redesign.                                                                                                                    |

## Proposed architecture

One platform-independent, validated canonical definition should generate all supported artifacts. The canonical source should be structured token JSON with a separately maintained schema and a small amount of VeTwo-specific metadata. W3C Design Tokens Community Group-compatible token objects and `$value`/`$type`/`$description`/`$ref` conventions should be used where useful; custom metadata should be isolated in a documented extension rather than presented as standard schema fields.

```text
Canonical definitions + metadata
          │ schema, reference, completeness and contrast validation
          ▼
  Resolved token model
      ┌───┼──────────┐
      ▼   ▼          ▼
     CSS  TS/JSON  platform adapters (future iOS/Android)
      │
      └── Tailwind mapping and application consumers
```

| Layer            | Responsibility                                                                                             | Example shape                                                                                                          | Rule                                                                                                                                                                               |
| ---------------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Primitives       | Raw reusable values without UI meaning                                                                     | `color.neutral.900`, `spacing.4`, `typography.family.sans`, `radius.small`, `zIndex.modal`                             | No component/state names; theme-independent unless a platform primitive truly differs.                                                                                             |
| Semantics        | User-interface meaning and the application contract                                                        | `color.text.primary`, `color.surface.canvas`, `color.border.focus`, `motion.duration.fast`, `layout.container.reading` | Application code consumes this layer. Light and dark themes must satisfy the same required semantic paths.                                                                         |
| Components       | Reusable component roles and state mappings                                                                | `component.button.primary.background`, `component.input.focus.border`                                                  | Refer to semantic tokens wherever possible; only add established reusable roles.                                                                                                   |
| Themes           | Complete mappings from semantic paths to primitive references                                              | `theme.light`, `theme.dark`                                                                                            | Same contract; no duplicated primitive palette. Theme is separate from density.                                                                                                    |
| Platform outputs | Generated platform-specific representations                                                                | Web CSS variables, TypeScript/JSON; future Swift/Kotlin adapters                                                       | Generated deterministically from canonical definitions; unsupported types fail clearly. iOS/Android remain future adapters until compiled and validated in real platform projects. |
| Metadata         | System identity, schema/version, provenance, deprecation, platform availability, documentation-only policy | package identity, token status, replacement, contrast policy                                                           | Do not mix explanatory prose or build source notes into render values.                                                                                                             |

### Naming and alias policy

Use stable dot-separated paths in canonical data and predictable kebab-case CSS names generated from those paths. Keep existing CSS names and JSON export paths available as compatibility aliases during migration. Mark aliases deprecated with a replacement and removal major version. Do not break direct JSON imports until every consumer has moved. A future package manifest/export map and TypeScript API must be additive first; package publication/versioning needs to follow the repository’s existing package policy rather than be inferred from the JSON `version` field.

## Phase sequence and gates

1. **Phase 01 — Audit and architecture (this report):** map authority and consumers; agree boundaries before edits.
2. **Phase 02 — Primitives:** define validated monochrome palette and non-color primitive scales while preserving observed values where justified.
3. **Phase 03 — Semantics/themes:** define a common light/dark contract, semantic status variants, and computed contrast report.
4. **Phase 04 — Typography:** build type styles and verify Latin/Arabic fallback with actual font availability and specimens.
5. **Phase 05 — Layout:** normalize breakpoints, grid, containers, spacing roles, and density profiles.
6. **Phase 06 — Effects/motion:** normalize elevation and transitions, including reduced-motion behavior.
7. **Phase 07 — Components:** add reusable button/control/surface/navigation/feedback roles.
8. **Phase 08 — Governance:** validate schema, naming, metadata, deprecation, versioning, and reference rules.
9. **Phase 09 — Outputs:** generate web output and specify honest future native-platform adapters.
10. **Phase 10 — DX/validation:** add deterministic generation, stale-output checks, schema/reference/theme/contrast tests and documented commands.
11. **Phase 11 — Integration:** migrate consumers in small increments with compatibility aliases and visual checks.

Each phase must read this report and verify its prior gate before editing. No phase should alter application appearance unless its report documents a necessary change and validation evidence. Native platform outputs must not be labeled production-ready without compilation against actual platform projects.

## Files and artifacts inspected

- `tokens/design-tokens.json`
- `tokens/Color.css`
- `tokens/tokens.css`
- `styles/globals.css`
- `app/layout.tsx`
- `components/providers/ThemeProvider.tsx`
- `DESIGN.md`
- `package.json`
- `packages/core/scripts/design-tokens.ts`
- `packages/workflow-learning/src/svg/design-tokens.ts`
- Application token usage under `app/`, `components/`, and `lib/`

## Limitations and next gate

The repository currently has no independently installable `@vetwo/design-tokens` package, no generated-output freshness baseline, no token-specific test baseline, and no machine-verified contrast data. No iOS or Android application is present in this checkout. Arabic glyph support is not established by the current Latin-only font configuration. The baseline lint warnings above predate this phase’s changes.

**Phase 01 acceptance: SUCCESS.** Phase 02 may begin from the architecture in this report; it must first resolve how a canonical JSON source and generated CSS will coexist with current CSS consumers, without removing compatibility names or changing the current monochrome appearance.
