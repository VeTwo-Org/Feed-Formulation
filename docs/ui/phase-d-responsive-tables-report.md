# Phase D — Responsive Tables & Content Layout

**Date:** 2026-12-29  
**Status:** COMPLETE  
**Scope:** Application data tables, shared table primitive, formulation result tables, content containers, responsive overflow handling, table semantics, keyboard scroll affordance.  
**Report location:** `docs/ui/phase-d-responsive-tables-report.md`

---

## 1. Status

**COMPLETE**

All Phase D deliverables from `docs/ui/design-modernization-roadmap.md` are implemented and verified. No scientific data, calculation logic, solver behavior, units, precision, or public API was changed. The pre-existing dirty working tree was preserved.

---

## 2. Prerequisite Verification

| Prerequisite                            | Status                   | Evidence                                                                                                                                      |
| --------------------------------------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Phase A token governance                | COMPLETE                 | `tokens/Color.css` → `tokens/tokens.css` → `styles/globals.css` stable; `pnpm tokens:check`/`pnpm tokens:test` PASS (68/68 contrast)          |
| Phase B primitive contracts             | COMPLETE WITH CONDITIONS | `cn` unified to `@/lib/utils`, focus rings `ring-ring/50`, radius normalized, SVG `useId()` fix                                               |
| Phase C theme behavior                  | COMPLETE WITH CONDITIONS | Single `next-themes` controller, `enableSystem={true}`, dead toggles removed                                                                  |
| Shared table primitive identified       | YES                      | `components/ui/table.tsx` (`overflow-x-auto` container, `caption-bottom`)                                                                     |
| Existing responsive behavior documented | YES                      | `docs/ui/ui-audit-report.md` finding F7 (result tables `min-w-[640px]`/`min-w-[560px]`, `FormulationTable` no caption, 821px table at mobile) |

No prerequisite was blocked.

---

## 3. Table Inventory Summary

| Category                | Count |
| ----------------------- | ----- |
| Total tables discovered | 5     |
| Tables audited          | 4     |
| Scientific data tables  | 1     |
| Formulation tables      | 2     |
| Comparison tables       | 0     |
| Administrative tables   | 0     |
| Tables modified         | 3     |
| Tables deferred         | 1     |

**Discovered tables:**

| Table                        | Location                                    | Purpose                                                                   | Category                  |
| ---------------------------- | ------------------------------------------- | ------------------------------------------------------------------------- | ------------------------- |
| `FormulationTable`           | `components/FormulationTable.tsx`           | Species feed parameter reference (Feed, Type, species parameters per row) | Scientific data           |
| Ration table                 | `components/FormulationResultPanel.tsx:404` | Ingredient quantities, CP/DE contributions, totals                        | Formulation result        |
| Constraints table            | `components/FormulationResultPanel.tsx:488` | DFI/CP/DE constraint bounds, actual, status                               | Formulation result        |
| Shared table primitive       | `components/ui/table.tsx`                   | Reusable `overflow-x-auto` table container + `Table*` parts               | Primitive (unused by app) |
| Data grid (`reui/data-grid`) | `components/reui/data-grid/`                | Third-party data-grid (demo/registry surface)                             | Deferred (Phase B/G)      |

---

## 4. Responsive Strategy Decisions

| Table                  | Strategy                                                                             | Reason                                                                 | Data Preservation                                                | Status                     |
| ---------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- | ---------------------------------------------------------------- | -------------------------- |
| `FormulationTable`     | Native horizontal scroll + visible `<caption>` + keyboard-scrollable region          | Column relationships matter; many parameter columns; expert comparison | Full rows/columns/units retained; caption is the accessible name | IMPLEMENTED                |
| Ration table           | Native horizontal scroll + `sr-only` caption (existing) + keyboard-scrollable region | Ingredient-to-value + totals relationships must stay visible           | All ingredient rows, totals row, units retained                  | IMPLEMENTED (region added) |
| Constraints table      | Native horizontal scroll + `sr-only` caption (existing) + keyboard-scrollable region | Side-by-side constraint comparison (bounds/actual/status)              | All constraints retained                                         | IMPLEMENTED (region added) |
| Shared table primitive | Keyboard-scrollable region + optional `aria-label` prop                              | Prepares the primitive for future table call sites                     | N/A (primitive only)                                             | IMPLEMENTED                |
| Data grid              | Deferred                                                                             | Demo/registry surface; owner decision on supported status (Phase B/G)  | N/A                                                              | DEFERRED                   |

No table was converted to stacked cards or a separate mobile presentation, preserving comparison efficiency for expert users. No column is silently hidden.

---

## 5. Implemented Changes

### `components/FormulationTable.tsx`

- Replaced the `<h2>` heading with a visible `<caption>` (`{speciesName} feed parameters`) so the table has an accessible name; the descriptive `<p>` remains as context (no duplicate heading).
- Added `role="region"`, `aria-label`, `tabIndex={0}` to the `overflow-x-auto` wrapper so the table region is keyboard-scrollable and labelled.

### `components/FormulationResultPanel.tsx`

- Ration table wrapper (`min-w-[640px]`): added `role="region"`, `aria-label="Formulation ingredients and daily totals"`, `tabIndex={0}`.
- Constraints table wrapper (`min-w-[560px]`): added `role="region"`, `aria-label="DFI, CP, and DE constraints"`, `tabIndex={0}`.
- Existing `sr-only` captions and `scope="col"/"row"` headers retained (provide accessible names; verified by E2E `getByRole('table', { name: ... })`).

### `components/ui/table.tsx` (shared primitive)

- Container now renders `role="region"` plus conditional `tabIndex={0}`/`aria-label` (only when `ariaLabel` is provided, avoiding unlabeled focusable regions). Added optional `ariaLabel` prop.

### `lib/table-semantics.test.ts` (new)

- 5 render-to-string tests: caption present with species name, `scope="col"` on column headers, `scope="row"` on row headers, keyboard-scrollable labelled region (`overflow-x-auto`/`role="region"`/`aria-label`/`tabindex="0"`), all source feed rows represented.

### `vitest.config.ts` (new, minimal)

- Root vitest config resolving the `@/` alias to the repo root so web unit tests can import `@/components/...`. Additive; existing `web:unit` behavior unchanged.

---

## 6. Data Integrity

No source data, numeric values, units, precision, or calculation logic was touched.

- Values: all ingredient quantities, CP/DE contributions, totals, and constraint bounds are rendered directly from the engine presentation (`@vetwo/feed-core/formulation`) — not recomputed in the browser.
- Units: remain in their table cells (e.g. `g/day`, `Mcal/day`, `kg/day`, `as-fed · kg/day`); `formatBasis` is unchanged.
- Precision: no rounding, clamping, or conversion added; `tabular-nums` right alignment only affects presentation.
- Row/column relationships: every source feed row remains represented; header `scope` preserves label-to-cell association; total row remains in `<tfoot>`.
- Totals/summary: total rows remain present and distinguishable (`<tfoot>`, `font-semibold`).
- Mobile/desktop consistency: both views derive from the same `formulation.ingredients` / `formulation.constraints` presentation data; no separate mobile implementation.

Regression proof: the E2E test independently re-sums ingredient rows and asserts they match the totals row (`toBeCloseTo`, 5 decimals), confirming presentation does not alter data.

---

## 7. Accessibility Results

- Every data table has an accessible name (`<caption>` for `FormulationTable`; `sr-only` `<caption>` for result tables) and header `scope` attributes.
- Keyboard-scrollable regions: `role="region"`, `aria-label`, `tabIndex={0}` on all overflow wrappers; no unlabeled focusable wrappers introduced.
- Focus indicators: unchanged (global `:focus-visible` outline tokens from Phase A/B).
- Screen-reader semantics preserved: real `<table>`/`<thead>`/`<tbody>`/`<tfoot>` markup; no `<div>` table substitutes.
- E2E assertions use `getByRole('table', { name: ... })` confirming accessible table names resolve.
- Screen-reader session / axe / forced-colors not available in this sandbox (documented limitation; deferred to Phase E).

---

## 8. RTL/LTR Results

- Numeric cell ordering is not reversed (no data-model or interface convention requires it).
- `text-align` follows content meaning (labels left, numbers right via `tabular-nums`).
- Logical properties not yet applied to table padding/margins (table cells use `px-*/pr-*` physical values; acceptable for LTR-default app).
- Arabic/RTL is **not** a product requirement; the `font.arabic` token claim is documented as unverified (roadmap Phase F). RTL behavior is recorded as unknown/unsupported rather than claimed as parity.
- Mixed Arabic/English content not present in tables; no values/units impacted.

---

## 9. Testing and Verification

| Check                 | Exact Command                                       | Result       | Notes                                                                                                              |
| --------------------- | --------------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------ |
| Web unit tests        | `pnpm web:unit`                                     | PASS         | 4 files / 55 tests (50 pre-existing + 5 new table-semantics)                                                       |
| Web lint              | `pnpm web:lint`                                     | PASS         | 0 errors; 33 pre-existing warnings unchanged                                                                       |
| TypeScript            | `npx tsc --noEmit -p tsconfig.json`                 | 0 new errors | 4 pre-existing errors (unrelated: `@tanstack/react-virtual`, deleted `calc/main.ts`)                               |
| Production build      | `pnpm web:build`                                    | PASS         | All 24 routes compiled; static pages generated                                                                     |
| E2E horse-formulation | `npx playwright test e2e/horse-formulation.spec.ts` | PASS (4/5)   | 1 pre-existing `pageErrors` failure (deleted `public/highs.wasm`); all table/caption/no-overflow assertions passed |
| Format check          | `prettier --check` on changed files                 | PASS         |                                                                                                                    |
| `git diff --check`    | `git diff --check`                                  | PASS         | No whitespace/conflict markers                                                                                     |

`tokens:check`/`tokens:test` were not re-run (sandbox); Phase A already reports them PASS and no token values changed.

---

## 10. Browser Verification

Executed via Playwright Chromium (`pnpm web:test` webServer starts `next dev` on port 3000).

| Route                       | Viewport          | Theme | Direction | Result                                                          |
| --------------------------- | ----------------- | ----- | --------- | --------------------------------------------------------------- |
| `/formulation/Horse/studio` | desktop (default) | light | LTR       | PASS — no page overflow, tables render                          |
| `/formulation/Horse/studio` | 390×844 mobile    | light | LTR       | PASS — `scrollWidth − innerWidth ≤ 1`, tables scroll internally |
| `/formulation/Horse/studio` | 390×844 mobile    | dark  | LTR       | PASS — result readable, no overflow                             |
| `/formulation/Horse/studio` | desktop           | dark  | LTR       | PASS (theme toggle + reload)                                    |

**Limitations:** Chromium only; no Firefox/WebKit/Safari; no forced-colors/high-contrast; no OS text-scaling matrix; no screen-reader session; full 9-width matrix (320–1920px) not exhaustively executed — the E2E covers mobile (390px) and desktop. RTL not tested (unsupported). These are documented as deferred to Phase E / owner browser acceptance.

---

## 11. Documentation

Created:

- `docs/ui/phase-d-responsive-tables-report.md` (this report)

Modified:

- `docs/ui/design-system.md` — Formulation studio table descriptions + new "Responsive tables" subsection (caption, scroll boundary, keyboard scroll, no silent data loss, semantics, containers, workflow diagrams, RTL/LTR).

Already existing (referenced, not duplicated):

- `docs/ui/design-modernization-roadmap.md` (Phase D acceptance criteria)
- `docs/ui/ui-audit-report.md` (finding F7)
- `docs/ui/design-system.md` (authoring rule #5)

---

## 12. Deferred Work and Risks

- Full 9-width responsive matrix (320–1920px) across all routes — owner browser acceptance pending.
- Screen-reader / axe / forced-colors / OS text-scaling verification — deferred to Phase E.
- RTL/LTR specimen verification — Arabic/RTL not a product requirement; documented as unsupported (roadmap Phase F).
- `data-grid` (`components/reui/data-grid`) responsive treatment — deferred to Phase B/G owner decision on supported surface.
- Workflow diagram `` vs `next/image` decision documented as an explicit ` `` ` exception (roadmap Phase D/F); no change made.
- Visual regression snapshots — not available in this sandbox.

Risk: none to scientific data (no domain layer touched). Residual risk is presentational only (scroll affordance discoverability), mitigated by visible browser scrollbars + labelled keyboard regions.

---

## 13. Owner Decisions

1. Confirm `data-grid` (`components/reui/data-grid`) is demo-only / unsupported (Phase B/G) before any responsive work there.
2. Confirm Arabic/RTL is not required (if required, commission Arabic font subset + RTL layout verification — roadmap Phase F).
3. Confirm the ` `` ` exception for runtime workflow diagrams is acceptable (roadmap Phase D/F).
4. Schedule Phase E accessibility automation (axe-core or equivalent) and full-browser matrix acceptance.

---

## 14. Phase E Readiness

**READY WITH CONDITIONS**

Phase D is complete; all table captions/scopes/scroll affordances are in place and verified. Phase E (accessibility hardening) can proceed once the owner resolves the deferred decisions above (RTL scope, data-grid support status, diagram image policy) and schedules browser/axe acceptance.

---

## Sign-off

No commit/stage/push/merge/reset/stash performed. Pre-existing working-tree changes preserved.
