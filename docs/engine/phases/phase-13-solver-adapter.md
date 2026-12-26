# Formulation Engine — Phase 13 HiGHS Solver Adapter

**Status:** COMPLETE for the adapter, result contract, translation, execution,
verification, real HiGHS integration, and tests/documentation. Production
default execution remains BLOCKED on Q7/D6; Phase 11 remains BLOCKED for an
executable production objective. Phase 14 is complete for
reconstruction/verification; Phase 15/16 are not implemented.

## Objective

Phase 13 adds a production-shaped HiGHS solver adapter and an explicit solver
result contract for the Phase 11 `FormulationModel`. The adapter runs the
existing Phase 12 validation gate, translates the validated model, executes
HiGHS only for an accepted explicit model, distinguishes candidate from
accepted solutions, verifies optimal solutions, and returns a fully diagnostic
result for every outcome. It does not choose or default an objective policy,
resolve Q7/D6, perform solution reconstruction, or touch legacy solver/engine
code.

## Scope and exclusions

In scope: Phase 12 gate enforcement; neutral translation; HiGHS persistent
execution; status mapping; primal extraction; verification; candidate/accepted
separation; snapshot/freeze/immutability; injectable backend for tests; real
HiGHS and 500 kg integration; documentation and Phase 14 handoff.

Out of scope/prohibited: selecting or defaulting a production objective;
resolving Q7/D6; production default execution; solution reconstruction into
feed quantities/nutrient totals/presentation; reusing/importing/wrapping/
executing legacy formulation or solver code (`calc/solver/`, legacy
`calc/engine`, `calc/forceDynamicFormulation.ts`); changing scientific data,
formulas, objective semantics, or Phase 01–12 contracts; new public subpath,
new package, or new dependency; silent relaxation, zero-filling, arbitrary
defaults/tolerances, or accepting unverified solutions; staging, committing,
merging, rebasing, or history rewrite.

## Implementation

- `calc/formulation/solver/types.ts` — options, neutral `SolverInput`, backend
  status/result/interface, outcome/failure stage, candidate/verification/
  accepted/result contracts.
- `calc/formulation/solver/translator.ts` — `translateModel()` and
  `toHiGhsModelData()`: order/ID preservation, fixed constraint order, sparse
  CSC `ModelData`, objective sense/bounds, LP-only validation, and diagnostic
  translation failures.
- `calc/formulation/solver/highsBackend.ts` — lazy `highs` loading, persistent
  `Highs.withModel` lifecycle, optional `time_limit`, status mapping, primal/
  objective/tolerance extraction, detached copies, and exception handling.
- `calc/formulation/solver/verification.ts` — `verifySolution()`: finite/
  complete values, variable bounds, every constraint, objective recomputation,
  structured first failure, tolerance exposure, no relaxation/zero-fill.
- `calc/formulation/solver/solve.ts` — option validation, snapshot/freeze,
  Phase 12 gate, translation, backend execution, primal extraction, verification,
  outcome mapping, candidate/accepted separation, and frozen result construction.
- `calc/formulation/solver/index.ts` — internal public barrel.
- `calc/formulation/index.ts` — additive exports of `solveFormulationModel` and
  solver types through the existing `"./formulation"` subpath; no new public
  subpath.
- `calc/formulation/errors.ts` — added
  `SOLVER_INVALID_OPTIONS`, `SOLVER_GATE_NOT_READY`, `SOLVER_TRANSLATION_FAILED`,
  `SOLVER_BACKEND_UNAVAILABLE`, `SOLVER_RESULT_MALFORMED`,
  `SOLVER_VERIFICATION_FAILED`, and `SOLVER_STATUS_UNSUPPORTED`.
- `calc/formulation/validation/diagnostics.ts` — added the same codes to
  `BLOCKING_CODES` where they block acceptance; `SOLVER_GATE_NOT_READY` and
  `SOLVER_STATUS_UNSUPPORTED` remain registered taxonomy entries not emitted by
  the current path.
- `packages/core/package.json` / `pnpm-lock.yaml` — existing `highs` dependency
  range updated from `^1.14.2` to `^1.16.1` to cover the persistent API; no new
  dependency. The lockfile importer was updated; unrelated lockfile drift from
  the working tree/dependency upgrade is present and not part of Phase 13.

Tests in `test/formulation/solver/`:
`translator.test.ts` (9), `verification.test.ts` (9),
`solver.test.ts` (19), and `highsBackend.integration.test.ts` (4): 41 tests
total. Coverage includes stable order/IDs/CSC structure, real model
translation, cost objective translation, duplicate/invalid translation failures,
verification bounds/constraints/objective/missing/non-finite, fake-backend gate
and status mapping, verification failure/candidate separation, malformed
results, backend exceptions, snapshot/freeze/immutability, no solver metadata,
proven-infeasible gate behavior without backend call, invalid options, time
limit forwarding, real 500 kg feasibility integration, real test-only cost
optimum (8 at `(8,0)`), determinism, and no solver metadata in the model.

## Behavior contracts

- **Result:** `ok` is true iff `outcome === "optimal"` and `accepted` is
  present. `outcome` is definitive; callers must not use `ok` alone.
- **Candidate vs accepted:** `candidate` is an unverified primal and is never
  accepted. `accepted` is present only for an optimal solution that passed full
  verification.
- **Gate:** Phase 12 validation is the single readiness gate. Proven
  infeasibility returns `infeasible` with validation diagnostics and no backend
  call; other blocking failures return `gateFailed` without a backend call.
  Invalid/undecided objectives remain blocked by the model/Phase 11 gate; Phase
  13 does not supply or interpret a production objective policy.
- **Snapshot:** the submitted model is cloned and deep-frozen; the original is
  not mutated/frozen. The validated snapshot is returned in `model` when the
  gate passes and is `null` on gate rejection. `validation` carries the internal
  Phase 12 result.
- **Translation:** stable variable order/IDs, fixed `[dfi-total,
cp-daily-total, de-daily-total]` order, objective terms in variable order,
  dense indexed constraints, bounds, and objective sense. LP/continuous only;
  unsupported/invalid structures fail with `SOLVER_TRANSLATION_FAILED`; no
  solver metadata/generated IDs/timestamps.
- **Backend:** default HiGHS persistent API; explicit optional time limit only
  (finite, positive, no default). Backend exceptions/error statuses return
  `backendUnavailable`; `notSet`/`empty` and malformed optimal/non-optimal
  results return `malformedResult`; no fallback to fake/legacy backends.
- **Verification:** uses the backend's primal feasibility tolerance for bounds
  and constraints, ignores infinite upper bounds, requires complete finite
  values, recomputes the objective, and compares with a documented epsilon-scaled
  tolerance. Missing/non-finite primitives are malformed, not candidates.
  Verification failures keep the candidate, return `verificationFailed`, name
  the first failing field/constraint/variable, and do not relax/retry/fill.
- **Outcomes:** `optimal`, `infeasible`, `unbounded`,
  `infeasibleOrUnbounded`, `limitReached`, `interrupted`, `unknown`,
  `verificationFailed`, `gateFailed`, `translationFailed`,
  `backendUnavailable`, `malformedResult`, `error`. No acceptance without a
  verified optimal solution; no fabricated candidates for infeasible/gate
  failures.
- **Immutability/freeze:** result, candidate, accepted, validated snapshot, and
  validation-derived data are deeply frozen; no timestamps, randomness, generated
  IDs, solver metadata in the model, or duration fields.

## Real-data evidence

- Real 500 kg `adult_average` feasibility model (alfalfa + oats + limestone;
  3 variables/3 constraints): `ok: true`, `outcome: "optimal"`, objective 0,
  accepted verification, all constraints satisfied, original model not
  mutated/frozen, result/model deeply frozen, backend version present. Alternate
  optima are not asserted by feed quantity.
- Test-only cost contract (`1/2` per TEST/kg, explicit test fixture, not
  production): optimum objective 8 at `(feedQty:item-a=8, feedQty:item-b=0)`;
  repeated solves deterministic for this unique optimum.
- Fake backend: gate failure (invalid model/proven infeasibility) does not call
  the backend; invalid options; translation failures; malformed/non-finite
  results; backend exception; verification failure with candidate/no accepted;
  all non-optimal status mappings; limit forwarding; frozen snapshots/results;
  no solver metadata.
- The 500 kg real integration exercises the actual Phase 11 assembly, Phase 12
  validation, Phase 13 translation/execution/verification, and the default HiGHS
  backend.

## Verification (actual runs)

- `pnpm --dir packages/core exec vitest run test/formulation/solver` →
  4 files, 41/41 passed.
- `pnpm --dir packages/core exec vitest run test/formulation` → 58 files,
  795/795 passed.
- `pnpm --dir packages/core exec vitest run` → 1859 tests passed; 5 pre-existing
  failed suites from pre-existing working-tree legacy deletions:
  `test/Engine.test.ts`, `test/business-input-validation-feed.test.ts`,
  `test/business-input-validation-pipeline.test.ts`,
  `test/business-input-validation.test.ts`, and `test/speciesData.test.ts`
  (missing `calc/speciesData`, legacy `calc/engine`/`calc/solver`, and
  `calc/validation/business-input` modules). No new failures; these are
  unrelated to Phase 13.
- `pnpm --dir packages/core run check-types` and
  `pnpm --dir packages/core exec tsc -p tsconfig.test.json --noEmit` → only the
  pre-existing legacy missing-module errors; no new `calc/formulation/solver`
  or formulation errors.
- Targeted formulation build
  (`pnpm --dir packages/core exec tsup calc/formulation/index.ts --format
esm,cjs --dts`) succeeds: 515.53 KB ESM, 519.84 KB CJS, 98.61 KB
  declarations (ESM+DTS).
- `pnpm --dir packages/core run circular` → PASS
  (`No circular dependency found!`, 116 files; 12 pre-existing warnings).
- `pnpm --dir packages/core run workflow:audit` → PASS (0 ERRORs/0 WARNINGs/0
  INFOs).
- `pnpm data:check` → PASS (generated feed-data packages synchronized).
- Prettier clean on changed/new files; `git diff --check` clean.
- Bazel: `bazel build //packages/core:vitest` PASS. `bazel test
//packages/core:vitest` runs the full suite (1859 tests passed); the target
  still exits 1 only because 5 pre-existing legacy suites fail to load missing
  modules (`calc/speciesData`, legacy `calc/engine`/`calc/solver`, and
  `calc/validation/business-input`), with no new Phase 13 failures. New files are
  covered by existing `calc/**/*.ts` and `test/**/*.test.ts` globs.

## Limitations

- Phase 13 itself performs no solution reconstruction, feed quantities, nutrient
  totals, requirement comparisons, presentation, or Phase 15/16 behavior; Phase
  14 separately implements solver-independent reconstruction/verification for
  its scope.
- No production default execution until Q7/D6 approves an objective policy and
  any required source/contract. Explicit feasibility approvals or explicit
  test-only cost contracts make a validated model executable for verification;
  that is not a production objective decision.
- Alternate optima are not asserted by quantity; only constraints/objective are
  asserted for non-unique fixtures.
- No DM conversion, rounding, clamping, zero-filling, solver-matrix retention,
  solver metadata in the model, or feasibility/optimality proof beyond the
  verified optimal result. Phase 12 proves infeasibility only; Phase 13 verifies
  an optimal primal but does not claim global feasibility or optimality beyond
  the backend result and verification.
- Bound tightening/analysis remains Phase 12 behavior; Phase 13 does not change
  it.
- `highs` is an existing core dependency, not a new package; its range was
  updated. Bazel build PASS; Bazel test runs the full suite with 1859 passes
  and only the same 5 pre-existing legacy suite failures.

## Next phase

Stop after Phase 14. Phase 14 is complete for solver-independent
reconstruction/verification; Phase 15/16 are not implemented. Phase 11 remains
BLOCKED on Q7/D6 for an executable production objective; complete it only after
an explicit objective decision, passing gates, and documentation synchronization.
Phase 15/16 require that decision plus a separate plan; the Phase 13 solver
result is input to Phase 14, and no values may be fabricated or zero-filled.

## Documentation gap reconciliation

This phase adds the Phase 13 report and `docs/engine/solver-adapter.md`, and
updates the engine status/navigation, pipeline Step 9, architecture, contracts,
validation/error taxonomy, horse capabilities, units/bases context, decisions
D27, model-assembly ownership/handoff, Phase 12 supersession note,
`phase-reports.md`, `AGENTS.md`, and `ROADMAP.md`. No implementation or
scientific/data changes are made in the documentation update.
