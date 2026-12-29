# Phase 03 — Semantic Tokens and Theme Architecture

> **HISTORICAL / SUPERSEDED (2026-12-29, Roadmap Phase A).** The
> `@vetwo/design-tokens` package and this JSON schema are retired. Current runtime
> tokens live in `tokens/Color.css` + `tokens/tokens.css`; see
> [`../ui/design-system.md`](../ui/design-system.md) and
> [`../ui/token-governance-decision.md`](../ui/token-governance-decision.md).
>
> **Package location:** the later extraction documented in
> [`package-extraction.md`](package-extraction.md) moved the canonical JSON to
> `packages/design-tokens/design-tokens.json` and validation to
> `packages/design-tokens/src/`. Paths and commands below describe the
> historical Phase 03 implementation.

**Status: PARTIALLY COMPLETE — both themes satisfy the semantic contract and contrast checks; the required repository-wide TypeScript gate is blocked by pre-existing errors in modified data scripts.**

## Semantic contract

`themes.light.color` and `themes.dark.color` implement identical paths. Each semantic leaf is a `$type: "color"` token whose `$value` references a primitive using a brace reference. Semantic groups are:

- `text`: primary, secondary, tertiary, disabled, inverse, link, placeholder.
- `surface`: canvas, primary, secondary, elevated, sunken, overlay, inverse.
- `border`: subtle, default, strong, focus, disabled.
- `interactive`: primary, secondary, tertiary, hover, pressed, selected, disabled. Each state provides foreground, background, and border.
- `status`: success, warning, danger, info. Each provides foreground, background, border, icon, and subtle background. Icon color aliases foreground; the system requires visible text, an icon, or a distinct structural treatment to communicate the status. Monochrome color alone is insufficient.

Primitive aliases are resolved at validation time. Theme semantic tokens can refer only to primitives, preventing theme-to-theme or component-specific cycles. The validator verifies reference existence, cycles, theme completeness, token types, legacy mappings, and matching light/dark paths.

The semantic theme definitions are canonical data only in this phase. They do not regenerate `tokens/tokens.css` or alter the current UI. Tailwind and component consumers still use their existing CSS variables until the future output and integration phases.

## Light and dark mappings

Light and dark themes map the same semantic roles to the monochrome scale. The light theme uses a white canvas, near-black primary text and controls, restrained gray surfaces, and a visible focus border. The dark theme uses black/deep-neutral surfaces and near-white text and controls. Status backgrounds and foregrounds remain neutral in both themes.

Two small contrast corrections were made in the new semantic aliases, not in existing CSS consumers:

1. Existing `#737373` on black measures **4.48:1**, slightly below 4.5:1 AA for normal text. Dark tertiary text uses `#767676`, a new primitive with a documented reason.
2. Near-white text on the dark theme’s light hover/pressed surfaces did not have sufficient contrast. Those state foregrounds now use the existing near-black primitive.
3. Functional secondary, tertiary, and selected control boundaries now use the existing `#737373` neutral in both themes. The former light-theme hairline and dark-theme darker boundary did not consistently reach the 3:1 non-text target against the canvas.

Dark placeholder text uses the existing `#A3A3A3` neutral on the deep primary surface, where the slightly darker tertiary neutral was below AA. The CSS runtime mappings are unchanged; no visual consumer migration was attempted.

## Contrast validation

The validator uses WCAG relative luminance and contrast ratio calculations, including alpha compositing against the declared surface where applicable. Required checks cover normal and large text thresholds, primary/secondary/tertiary text, placeholder text, elevated and inverse surface pairs, default/focus borders, interactive foregrounds and boundaries for every state, and all four status foreground/background and border pairs in both themes.

- Normal text and interactive labels require **4.5:1** for AA. Reports also identify when the measured ratio reaches the **7:1 AAA** level.
- Focus and functional border indicators require **3:1** non-text contrast against relevant surfaces.
- Decorative subtle separators and inactive control states appear in the report as **ADVISORY**. The disabled state is not omitted: its measured ratio is included, with an advisory note reflecting applicable WCAG inactive-component exceptions.
- A decorative divider must not be the only boundary for an interactive control.

Latest deterministic report: **64 PASS, 0 FAIL, 8 ADVISORY**. The JSON report is machine-readable, and the Markdown report includes theme, foreground token, background token, measured ratio, threshold, and result for every check. Both are refreshed by `pnpm tokens:validate`.

## Legacy compatibility

The original top-level JSON fields (`color`, `colorLight`, `font`, `layout`, and `contrastNotes`) remain available, including the `colorLight.background` path used by `app/layout.tsx`. This preserves the direct JSON consumer and avoids changing app code in these phases.

`legacyMetadata` marks every old dark/light color field deprecated and records a semantic replacement only when the values match exactly. Exact mappings include background, surface, elevated, primary text, secondary text, accent, and on-accent. Values such as `secondaryGreen`, `alternateAccent`, status colors, border, and input have **no exact semantic counterpart**; they remain as compatibility values with `replacement: null` and a reason. They are not silently deleted or guessed into unrelated semantic roles. The validator verifies every declared exact mapping against the resolved semantic value.

The old `contrastNotes` remain compatibility documentation and are not treated as measured evidence. The generated report is authoritative for current semantic contrast results.

## Validation and tests

Commands:

- `pnpm tokens:validate` — validates JSON/schema, references, primitive values, both theme contracts, legacy mappings, and required contrast gates; writes stable contrast reports.
- `pnpm tokens:test` — runs the first dedicated design-token test suite with Node’s test runner through the existing `tsx` dependency.
- `pnpm exec eslint tokens/validate.ts tokens/design-tokens.test.ts` — lint the new TypeScript files.
- Root TypeScript validation: `pnpm exec tsc --noEmit --pretty false`.

The token suite contains 11 tests covering primitive categories and values, token path uniqueness, duplicate raw JSON keys, malformed color rejection, complete semantic theme shape, reference resolution, unresolved/circular references, source immutability, legacy compatibility, known contrast calculations, full theme/state coverage, reproducibility, and advisory disabled-state reporting.

## Files changed

- `tokens/design-tokens.json`
- `tokens/validate.ts`
- `tokens/design-tokens.test.ts`
- `package.json`
- `docs/design-tokens/contrast-report.json`
- `docs/design-tokens/contrast-report.md`
- `docs/design-tokens/phase-02-primitives.md`
- `docs/design-tokens/phase-03-semantic-system.md`
- `AGENTS.md`
- `ROADMAP.md`

## Limitations and next gate

The token system still has no standalone package manifest. Semantic JSON is not yet emitted as CSS or TypeScript, and application components still use the manually maintained CSS theme. Arabic glyph coverage remains unverified because the current font files/configuration have not been checked for Arabic shaping or rendered specimens. No app appearance was changed in Phase 02 or 03. The existing whole-repository TypeScript check encounters unrelated errors in data scripts in the already-modified worktree; the isolated token TypeScript check is reported separately in the completion summary.

**Phase 03 status: PARTIALLY COMPLETE.** Required contrast checks pass in both themes, the semantic contracts match, and legacy direct JSON access remains compatible. The repository-wide TypeScript gate is blocked by pre-existing diagnostics in modified `scripts/data/**` files; resolve them and rerun the root check before Phase 04. Phase 04 must review this report and resolve outstanding limitations before adding text styles.

## Verification results

- `pnpm tokens:validate` — PASS; **64 PASS, 0 FAIL, 8 ADVISORY** across 72 checks.
- `pnpm tokens:test` — PASS; all 11 tests passed.
- Token-only TypeScript check — PASS.
- Token-file ESLint — PASS with 0 errors and 0 warnings.
- `pnpm web:lint` — PASS with 0 errors and 2 existing warnings (`app/learn/[workflowId]/page.tsx:406` `<img>` warning; `components/providers/SmoothScrolling.tsx:85` unused eslint-disable warning).
- `pnpm web:build` — PASS; all 29 pages generated. Next explicitly skipped TypeScript validation.
- Root `pnpm exec tsc --noEmit --pretty false` — FAIL/BLOCKED by diagnostics outside the token scope. The errors are in `scripts/data/gen-engine.test.ts`, `gen-postgres-live.test.ts`, `integration.test.ts`, `units-cleanup.test.ts`, `units-split.test.ts`, and `scripts/data/validate.ts`. These files were already modified when this task began. No type errors were reported in the new token files or `app/layout.tsx` after retaining the legacy `colorLight.background` property.
- `git diff --check` — PASS.

## Working-tree separation

At the start of implementation, the worktree already contained edits in `AGENTS.md`, `ROADMAP.md`, `data/README.md`, feed canonical/fixture data, `packages/core/**`, and `scripts/data/**`, plus the untracked `docs/data/` audit. These changes were recorded before token edits and were left untouched. During this task, further modified generated feed outputs and packages (`generated/csv`, `generated/sql`, `generated/sqlite`, and `packages/feed-data-*`) plus `data/horse/meta.json` and a Horse mock diet fixture appeared in `git status`; they were not present in the initial snapshot, were not written by token commands, and were not touched. Their origin is unknown. This task’s edits are confined to `tokens/design-tokens.json`, the two token TypeScript files, root `package.json` scripts, generated contrast reports, the Phase 02/03 reports, and additions to the design-token sections in `AGENTS.md` and `ROADMAP.md`. The app JSON consumer was not edited; compatibility was retained in the canonical JSON.
