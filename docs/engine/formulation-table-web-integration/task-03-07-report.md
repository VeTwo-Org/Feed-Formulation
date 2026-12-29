# Formulation Table Web Integration — Tasks 03–07 Report

**Status:** COMPLETE (Horse formulation table UI, engine-backed execution, failure states, and full verification).

Scope completed for `/Horse/formulation/start` per `docs/Phase-ui.md`:

- **Task 03 — Feed selection:** canonical feed options (`lib/formulation.ts` → `buildFeedCatalogOptions`, `lib/formulation-web.ts` → `FeedCatalogOption`) with display name, lowercase ID, type, CP/DE/DM values and units, explicit missing-analysis flags, and as-fed basis. The builder supports search by name/ID/type, add/remove, duplicate rejection, draft list with per-feed analyses, and canonical zero/non-convertible DM notices (for example `DM 0% is canonical but not usable for conversion; formulation stays on the as-fed basis`). Per-feed quantity limits are stated as not applied because the current engine contract does not model them. Draft amounts are not sent to the engine.
- **Task 04 — Server execution:** `app/actions/formulation.ts` (`formulateHorse`) is wired to `runFormulationPipeline` from `@vetwo/feed-core/formulation` with the explicit feasibility-only approval recorded in Task 01B. The server loads canonical data by ID, runs validation/request assembly/normalization/constraints/model assembly/real HiGHS solve/reconstruction/presentation, and returns the shared `FormulationPresentation` or a structured failure. The UI blocks duplicate submissions, shows loading (`Formulating…`, `aria-busy`), and never imports legacy modules.
- **Task 05 — Ration table:** `components/FormulationResultPanel.tsx` renders only presentation-model fields: ingredient rows (name, canonical ID, quantity, as-fed unit/basis, CP/DE contributions), totals row, and DFI/CP/DE constraint bounds/actual/status. No nutrient math or CP/DE recalculation occurs in React. Zero-quantity rows stay visible. When inputs change after a run, the existing result is marked `Needs recalculation` with a status notice until the form is resubmitted.
- **Task 06 — Failure states and UX:** failure rendering is table-free and distinguishes proven constraint conflicts (`No feasible formulation found`), solver/backend failure (`Solver failed`), unverified reconstruction (`Solution could not be verified`), status/feed/normalization/input failures, missing feed analysis, and unit/basis mismatch. Missing-analysis and basis callouts identify the diagnostic code, feed ID, and (for CP/DE/DM) the nutrient. Failure classification and notice helpers live in `lib/formulation-web.ts` with unit tests. Selections are preserved after failure for immediate retry; selected status changes reset stale parameter values. Mobile/keyboard/direction/units/light/dark were checked.
- **Task 07 — End-to-end tests:** `e2e/horse-formulation.spec.ts` covers the real engine run with real HiGHS, table/constraint rendering, independent row/total arithmetic in the browser, stale-result tracking and refresh, local required-field validation, infeasible conflict handling and retry with preserved selections, mobile/keyboard/dark-mode layout without overflow, feed search/duplicate rejection, and zero-DM notices. `packages/core/test/formulation/pipeline/web-pipeline.test.ts` adds a small hand-calculated feasible ration (`6 kg alfalfa + 2 kg oats + 1 kg limestone → DFI 9, CP 1316 g/day, DE 19.14 Mcal/day`) through the real web pipeline with a test-only backend, plus canonical-coefficient verification of the real 500 kg scenario, status mismatch, invalid weight/season, unknown feed, missing approval, infeasible and solver-failure separation. `web-isolation.test.ts` statically checks that `app/`, `components/`, and `lib/` import only approved core subpaths and no legacy modules, and that the result panel contains no independent nutrient math. Missing-analysis, DM/as-fed basis, and constraint-conflict engine behavior are covered by existing Phase 16 tests (`units-bases.test.ts`, `negative-infeasible.test.ts`, etc.).

## Visual / Manual Review

- Exercised `http://localhost:3000/Horse/formulation/start` manually and via Playwright:
  - Desktop light and dark, 1440 px: complete result panel below the form, ration table, totals, constraints, verification/objective metadata, explicit missing DM/cost messaging.
  - Mobile light, 390 px: no document-level horizontal overflow; wide tables scroll inside their own container.
  - Keyboard: focus + Enter submits; result region is announced via polite live region; labels and controls remain reachable.
  - Error/conflict state: infeasible limestone-only run shows a distinct conflict heading with no ration table and preserved inputs; removing the conflicting feed and retrying succeeds.
- Design follows the monochrome editorial token system in `DESIGN.md`; existing header/footer/hero/explainer components were preserved.

## Verification

- `pnpm --dir packages/core run check-types` — PASS.
- `pnpm --dir packages/core run test:types` — PASS.
- `pnpm --dir packages/core exec vitest run test/formulation` — 76 files / 883 tests PASS.
- `pnpm web:unit` — 6 tests PASS (`lib/formulation-web.test.ts`).
- `pnpm exec tsc --noEmit` — no errors in changed `app/`, `components/`, `lib/`, or `e2e/` files (pre-existing unrelated errors remain in `scripts/data/` and `components/examples|reui`).
- `pnpm web:lint` — 0 errors (25 pre-existing warnings).
- `pnpm web:build` — PASS (all routes compiled, including `/Horse/formulation/start`).
- `pnpm exec playwright test e2e/horse-formulation.spec.ts` — 5/5 PASS.
- Full Playwright suite — 54/54 PASS sequentially (`--workers=1`); one earlier parallel run had 4 navigation timing flakes in the pre-existing `species-navigation.spec.ts` (passed 45/45 on isolated rerun and in the sequential full run).
- `pnpm data:check` / `pnpm data:validate` — PASS (generated feed-data packages re-synchronized with `pnpm data:generate` after a formatting-only drift).
- `pnpm --dir packages/workflow-learning run workflow:audit` — PASS (0 errors / 0 warnings / 0 info).
- Prettier check on all changed app/core/e2e files — PASS.

## Confirmed Boundaries / Limitations

- Feasibility-only objective approved for this first integration; least-cost/cost/price/currency remains deferred and unapproved. The result explicitly states it is not a least-cost result.
- No DM conversion, no missing-value defaults, no zero-filling; missing DM stays explicit (`canonical DM missing or zero`) and as-fed remains the basis.
- Horse only; non-Horse species remain unchanged demo/unavailable flows.
- No production source formula, canonical scientific value, parser unit, tolerance, or generated dataset was changed in this UI work.
- Pre-existing out-of-scope issues remain: root `scripts/data/` zod type errors, `components/examples|reui` missing-module errors, full core build blocked by pre-existing legacy module deletions, 25 pre-existing lint warnings; `packages/core/dist/formulation/` is generated build output.
- No commit, stage, push, merge, reset, or stash was performed; unrelated working-tree changes were preserved.

## Task 03 Enhancement (2026-12-27)

Pure feed-selection helpers (`addFeedToDraft`, `removeFeedFromDraft`, `isFeedAlreadySelected`) were extracted from `ValidatedFormulationBuilder.tsx` into `lib/validation.ts` to make the add/remove/duplicate logic unit-testable without React. Dedicated unit tests in `lib/feed-selection.test.ts` cover catalog-free add/remove/duplicate prevention, two IDs with the same display name, input immutability, and add-then-remove lifecycle. `web:unit` now runs 3 files / 45 tests.
