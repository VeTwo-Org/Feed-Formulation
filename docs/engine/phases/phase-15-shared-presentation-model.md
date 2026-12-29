# Formulation Engine — Phase 15 Shared Presentation Model

**Status:** COMPLETE for the shared presentation model, lightweight consumer demonstrations, and documentation. Phase 16 is complete for verification-only end-to-end verification. Phase 11 remains BLOCKED on Q7/D6 for a cost production objective; a scoped feasibility-only Horse web integration is executable (Task 02, 2026-12-27), while production default cost execution remains blocked.

## Implemented

- New pure presentation module:
  - `packages/core/calc/formulation/presentation/types.ts`
  - `packages/core/calc/formulation/presentation/formatting.ts`
  - `packages/core/calc/formulation/presentation/presentation.ts`
  - `packages/core/calc/formulation/presentation/index.ts`
- Public exports through the existing `calc/formulation/index.ts` and `"./formulation"` subpath:
  - `buildFormulationPresentation(outcome, options?)`
  - `defaultPresentationFormat`
  - `FormulationPresentation`, `PresentationFormulation`, `PresentationFailure`
  - presentation option/format/ingredient/totals/objective/constraint types
- No new package, public subpath, runtime dependency, solver, model field, or scientific calculation.

## API

```ts
buildFormulationPresentation(
  outcome: ReconstructionResult,
  options?: PresentationOptions,
): FormulationPresentation
```

`PresentationOptions` includes an optional `model` (for full original constraint metadata), an optional `includeObjective`, and a partial `format` policy. `PresentationFormatPolicy` makes locale, rounding, unavailable text, currency display, zero-row visibility, identifier visibility, constraint inclusion, diagnostic inclusion, verification-status display, and residual display explicit. No ambient locale/timezone/timestamps and no silent data defaults.

The result is a discriminated union:

- `kind: "formulation"` only for a Phase 14 `accepted` outcome with ingredients, totals, objective, and verification. It contains raw values plus display strings, stable ingredient/variable/selection/feed identities, totals/DFI/cost, a least-cost or feasibility-only objective summary, constraint review, verification, diagnostics/warnings, and metadata.
- `kind: "failure"` for every non-accepted Phase 14 status. It contains the status, a precise `FailureReason`, summary, solver outcome, optional fingerprint/model identity, partial verification if present, related constraint IDs, diagnostics/warnings, and metadata. It has no `ingredients` or `totals` fields.

## Behavior

- Accepted presentations use canonical Phase 14 values and totals; display rounding never changes raw values. Totals derive from Phase 14 totals, not rounded rows.
- Constraint review uses the supplied original model when provided; otherwise it derives DFI/CP/DE entries from the reconstruction outcome. DFI bounds/status/residuals come from the totals; CP/DE bounds are explicit `null` when original model metadata is unavailable, while actuals/status/residuals remain available.
- Zero-quantity rows are preserved by default. `showZeroQuantityRows: false` hides them from the ingredient array without changing totals or the underlying reconstruction.
- Missing values remain explicit `Missing`/null/unavailable. No defaults, zero-fill, substitution, rounding, clamping, relaxation, or solver rerun. A feasibility-only objective is never labeled least-cost and does not show a cost total. Currency conversion and raw-price calculation are not performed.
- Failure presentation distinguishes invalid input, policy violation, non-eligible results, missing verification, infeasible, unbounded, infeasible-or-unbounded, timeout/iteration limit, interruption, solver/backend error, malformed payload, model mismatch, reconstruction rejection, numerical verification failure, missing numerical policy, and inconclusive/unsupported outcomes. It does not label every failure infeasible or identify a responsible constraint without evidence.
- The builder is pure/deterministic, does not mutate the reconstruction outcome, and is suitable for CLI/web/PDF adapters.
- No production CLI/web/PDF renderer was present. Lightweight representative plain-text and minimal HTML adapters in the test suite demonstrate the shared consumption contract. Future renderers should consume only `FormulationPresentation`.

## Tests

Added `packages/core/test/formulation/presentation/presentation.test.ts` (14 tests) and `presentation-consumers.test.ts` (3 tests), covering:

- Accepted multi-ingredient and zero-quantity rows.
- Raw/display separation, locale/rounding, explicit zero vs missing, missing DM/cost, least-cost vs feasibility-only, objective omission, determinism/immutability.
- Constraint review with and without original model metadata.
- Missing-policy, infeasible, timeout, model-mismatch, and missing-verification failures without ingredient/total tables.
- Invalid presentation input without inventing a table.
- Shared plain-text/HTML consumption and failure table-free behavior.

## Verification

- Targeted Phase 14 + presentation tests: 9 files / 51 tests passing.
- New presentation suite: 17 tests passing.
- Full formulation suite: 67 files / 846 tests passing.
- `workflow:audit`: PASS 0/0/0.
- `pnpm data:check`: PASS.
- Prettier: clean on new files.
- Core typecheck/test:types: no new presentation errors; only the pre-existing legacy missing-module errors remain.
- Targeted formulation build succeeds (ESM/CJS/DTS). Full package build remains blocked by pre-existing missing legacy modules (`calc/speciesData`, legacy `calc/engine`, legacy `calc/solver`, legacy `calc/types`), unrelated to Phase 15.
- Full core Vitest has the same pre-existing legacy missing-module suites and was not run to a clean full-suite summary in this increment; formulation coverage is complete.

## Limitations

- Phase 15 itself does not implement Phase 16 end-to-end CLI/web/PDF rendering or a new design system; Phase 16 adds verification-only tests for the existing presentation and full real-engine chain, not a renderer.
- No production cost objective/execution; Q7/D6 has a scoped feasibility-only decision for the first Horse web integration (2026-12-27), and least-cost remains deferred/unapproved.
- No production cost/price/currency contract; cost is limited to explicit Phase 14 cost objectives and test-only fixtures.
- Constraint metadata without an original model is explicitly partial for CP/DE bounds/policies.
- No solver rerun, solver metadata in the canonical presentation, or claim beyond the accepted Phase 14 result.

## Phase 16 handoff

Phase 16 consumed `FormulationPresentation` directly and added verification-only end-to-end coverage: `packages/core/test/formulation/e2e/` (7 test files / 27 tests) chains the real pipeline through presentation, including synthetic optima, DFI boundaries, the real 500 kg horse scenario, DM/as-fed boundaries, negative/infeasible/corrupted cases, presentation consistency, and legacy isolation. See `phase-16-end-to-end-verification.md`. A scoped feasibility-only web integration is executable (Task 02); least-cost/cost remains deferred and unapproved, and a separate production cost execution/rendering phase would require an approved contract.
