# Formulation Engine — Phase 12 Pre-Solve Validation

**Status:** COMPLETE (implementation + tests + documentation).

## Objective

Phase 12 adds solver-independent pre-solve validation to the Phase 11
`FormulationModel` contract. It proves infeasibility before any solver invocation
using exact rational interval analysis, and reports objective boundedness as
defensive, non-blocking analysis. It never invokes HiGHS/GLPK, builds solver
matrices, produces solution values, or claims feasibility/optimality. Phase 11
remains BLOCKED on Q7/D6 for an executable production objective; Phase 12 can
validate assembled models without one.

## Scope and exclusions

- In scope: assembled `FormulationModel` structural validation; exact rational
  bound tightening; safe feasibility proofs (infeasible only); objective
  boundedness analysis; non-blocking `OBJECTIVE_UNBOUNDED`; no solver/solution.
- Out of scope: solver execution, solver-specific matrices, solution values,
  optimality claims, global feasibility/optimality claims, DM conversion, unit
  conversion, objective/cost policy selection, and any change to Phase 01–11
  contracts or scientific data. Feasibility is never proven; only infeasibility
  can be proven.

## Implementation

- `calc/formulation/model/validation/types.ts` —
  `PreSolveFeasibility`, `PreSolveObjectiveAnalysis`, `PreSolveAnalysis`,
  `PreSolveValidationResult`, and the success/failure unions.
- `calc/formulation/model/validation/rational.ts` —
  exact `Rational` arithmetic from finite JS numbers via shortest decimal
  representation, with comparison/addition/multiplication/division helpers.
- `calc/formulation/model/validation/analysis.ts` —
  `buildAnalysisInput`, `tightenBounds`, `constraintRange`,
  `analyzeFeasibility`, `analyzeObjective`, `analyzeFormulationModel`, and
  `unknownAnalysis`. Bound tightening derives only upper bounds from non-negative
  coefficients and constraint upper bounds; negative coefficients do not tighten.
  Feasibility is proven only from an exact contradiction. Objective analysis is
  side/direction-aware and never claims `proven-feasible`.
- `calc/formulation/model/validation/validate.ts` —
  `validateFormulationModel(model)` with runtime structural validation, atomic
  result assembly, analysis skip on structural failure, fatal
  `MODEL_INFEASIBLE_PROVEN`, and warning `OBJECTIVE_UNBOUNDED`.
- `calc/formulation/model/validation/index.ts` — validation barrel.
- `calc/formulation/model/index.ts` and `calc/formulation/index.ts` — public
  exports through the existing `./formulation` subpath; no new public subpath.
- `calc/formulation/errors.ts` — added `MODEL_INFEASIBLE_PROVEN` (blocking) and
  `OBJECTIVE_UNBOUNDED` (warning); extended `FormulationErrorEntry` with optional
  model/variable/constraint/objective IDs, expected/actual values, units, and
  basis.
- `calc/formulation/validation/diagnostics.ts` — added
  `MODEL_INFEASIBLE_PROVEN` to `BLOCKING_CODES`; extended `entryKey` with the
  new IDs for stable dedupe.
- Tests in `test/formulation/model-validation/` —
  `helpers.ts`, `structural.test.ts`, `analysis.test.ts`, and
  `integration.test.ts`.

## Behavior contracts

- **Result:** `ok`, `valid`, `model` (same reference on success, `null` on
  failure), `diagnostics`, `blocking`, `warnings`, and `analysis`. Failure sets
  `valid=false`, `model=null`; success has `blocking=[]`.
- **`valid` vs `ok`:** `valid` is structural validity only; `ok` is true only
  when valid and no infeasibility is proven. Unknown feasibility still returns
  success. Passing validation never means feasible, bounded, optimal, or
  solver-ready.
- **Analysis:** `feasibility` is `"proven-infeasible"` or `"unknown"` only;
  never `"proven-feasible"`. Objective status is `"bounded"`, `"unbounded"`, or
  `"unknown"`, with side/direction-specific `boundedForDirection`.
  `regionBounded` is `true`, `false`, or `"unknown"` (all variable uppers finite
  after successful tightening, otherwise unknown).
- **Exact arithmetic:** finite JS numbers are converted from their shortest
  decimal representation; rational comparisons/arithmetic use `bigint`. There
  are no arbitrary tolerances. Tightening uses non-negative coefficients and
  finite upper bounds; a lower bound on a sum does not imply a per-variable lower
  bound. A fixed-point iteration is used; inconclusive tightening yields
  `unknown`, not feasibility.
- **Feasibility proof:** only a safe box relaxation (declared/tightened uppers
  plus declared lowers) is used. A constraint is proven violated only when
  `min > upper` or `max < lower`. Negative coefficients make feasibility
  `unknown`; no false feasibility proof.
- **Objective:** unboundedness is a non-blocking warning
  (`OBJECTIVE_UNBOUNDED`); it never fails validation. A feasibility-only
  objective with zero terms is bounded; a malformed/unrecognized objective is a
  structural blocking error. `OBJECTIVE_UNBOUNDED` does not imply the model is
  infeasible or that the objective direction is wrong.
- **Immutability/purity:** validation does not mutate or freeze the input; on
  success it returns the same model reference (not a clone/freeze). On failure it
  returns `model: null`. No new IDs, timestamps, randomness, solver metadata, or
  solution values.
- **Structural contract:** Phase 11's fixed `[DFI, CP, DE]` order, canonical
  `kgAsFedPerDay` basis, counts, objective policy/terms in variable order, dense
  coverage, and provenance consistency are enforced. Structural failures skip
  analysis and return `model: null`.
- **Codes:** `MODEL_INFEASIBLE_PROVEN` is blocking and is in
  `BLOCKING_CODES`; `OBJECTIVE_UNBOUNDED` is a warning. Reused structural codes
  (`INVALID_MODEL_INPUT`, `DUPLICATE_MODEL_ID`, `UNKNOWN_MODEL_VARIABLE`,
  `INVALID_MODEL_BOUNDS`, `INCONSISTENT_MODEL_IDENTITY`,
  `UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY`, `MISSING_OBJECTIVE_COEFFICIENT`,
  `NON_FINITE_OBJECTIVE_COEFFICIENT`, etc.) remain blocking.

## Real-data evidence

- The real 500 kg `adult_average` feasibility-only assembled model (alfalfa +
  oats + limestone) validates `ok: true`, `valid: true`, with the same model
  reference, `feasibility: "unknown"`, `objective.status: "bounded"`,
  `regionBounded: true`, and zero blocking entries. The analysis does not prove
  feasibility.
- The real 500 kg cost model (test-only `1/2/3` per TEST/kg) validates `ok:
true`; bound tightening via the finite DFI upper makes the objective bounded
  and the region bounded. A maximized real cost model is also bounded by the
  DFI upper.
- A synthetic infeasible model (DFI `0–2 kg/day`, CP minimum `500 g/day`,
  coefficients `120/80 g/kg`) proves infeasibility after tightening both
  variable uppers to `2 kg/day`; `MODEL_INFEASIBLE_PROVEN` is blocking and
  `model` is `null`.
- A synthetic exact-boundary model (CP minimum `0.3 g/day`, variable lowers
  `3` and `0`, DFI `0–100`) remains `unknown` and validates `ok: true`,
  demonstrating that exact rational arithmetic does not force an infeasible
  proof on an equality/boundary case.
- Defensive synthetic cases with a null DFI upper and unbounded variable uppers
  report objective unboundedness (`above` for maximization; `below` for
  minimization with a negative coefficient) while feasibility stays `unknown`;
  these are analysis warnings, not validation failures.
- No solver, solution, or solver-matrix fields are present in the validated
  result/model.

## Verification

- Targeted Phase 12: 23/23 tests across 3 files in
  `packages/core/test/formulation/model-validation/`.
- Full formulation suite: 754/754 (54 files).
- Full core suite: 1818 passed with 5 pre-existing legacy suite failures from
  pre-existing working-tree deletions of legacy modules
  (`calc/speciesData`, legacy `calc/engine`, `calc/solver`,
  `calc/validation/business-input`). These failures are unrelated to Phase 12.
- `pnpm --dir packages/core run check-types`: only the pre-existing legacy
  missing-module errors remain; no new `calc/formulation/model` errors.
- Targeted formulation build
  (`tsup calc/formulation/index.ts --format esm,cjs --dts`) succeeds:
  485.89 KB ESM / 93.33 KB declarations.
- `pnpm --dir packages/core workflow:audit` → PASS (0/0/0).
- `pnpm data:check` → PASS (generated packages synchronized).
- Prettier clean on changed/new files; `git diff --check` clean.

## Limitations

- No solver, solver-specific matrices, solution values, optimality claims, or
  global feasibility/optimality proof. Feasibility is never proven; only
  infeasibility can be proven.
- Objective unboundedness is a warning, not a failure; `OBJECTIVE_UNBOUNDED`
  does not by itself mean the model is infeasible or invalid.
- Bound tightening is a fixed-point interval relaxation. It is intentionally
  conservative and can leave feasibility `unknown`; it does not prove
  feasibility.
- `analyzeFormulationModel` is internal; public validation goes through
  `validateFormulationModel`. No new public subpath was added.
- Q7/D6 remain undecided; Phase 11 remains BLOCKED for an executable production
  objective. Phase 12 does not require an executable objective to validate
  assembled models, but it does not supply or interpret a production objective
  policy.
- No DM conversion, unit conversion, rounding, clamping, or missing-value
  zero-filling.
- Bazel was not rerun for this increment; new files are covered by the existing
  `calc/**/*.ts` and `test/**/*.test.ts` globs, and the full Vitest suite passes.
  The pre-existing legacy test-module failures remain.

## Next phase

Phase 13 supersedes this stop note for its own scope: Phase 13 is COMPLETE for
the HiGHS adapter/result contract and real-backend integration. It consumes the
validated `FormulationModel` and never treats Phase 12 validation success as
feasibility/optimality proof. Phase 11 remains BLOCKED on Q7/D6 until an explicit
feasibility approval or approved cost contract/source is provided and gates pass.
Phase 14 is complete for reconstruction/verification; Phase 15/16 are not
implemented and require a separate plan. See
`docs/engine/solver-adapter.md` and
`docs/engine/phases/phase-13-solver-adapter.md`.

## Documentation gap reconciliation

This phase adds the Phase 12 report and updates the Phase 11 handoff, engine
status pages, architecture/pipeline descriptions, error taxonomy, decision D25,
root `AGENTS.md`, and `ROADMAP.md`. No implementation or scientific/data changes
are made in this documentation update.

## Phase 13 supersession and handoff

The original "stop after Phase 12; no Phase 13/solver integration" was the
historical Phase 12 stop. Phase 13 is now COMPLETE for the adapter, result
contract, translation/execution/verification, real HiGHS integration, and
tests/documentation; it consumes the Phase 12-validated `FormulationModel` and
does not change Phase 12 validation behavior. Production default execution
remains BLOCKED on Q7/D6; Phase 11 remains BLOCKED for an executable production
objective; Phase 14 is complete for reconstruction/verification; Phase 15/16
are not implemented. See
`docs/engine/solver-adapter.md` and
`docs/engine/phases/phase-13-solver-adapter.md` for the contract, status mapping,
verification, evidence, limitations, and Phase 14 handoff.
