# Formulation Engine — Phase 14 Result Reconstruction and Verification

**Status:** COMPLETE for the solver-independent reconstruction scope (implementation, tests, documentation, and targeted/full verification below). Phase 11 remains BLOCKED on Q7/D6 for an executable production objective; production default execution remains blocked. Phase 14 is complete; Phase 15 is complete for its scope; Phase 16 is not implemented.

## Scope

Phase 14 consumes the verified Phase 13 `SolverResult` and reconstructs an explicit, independently verified result:

- maps stable model variable values to selected feeds and feed-level quantities;
- computes CP (`g/day`) and DE (`Mcal/day`) contributions from original model constraint coefficients, not from re-analysis of raw feed data;
- supports explicit output bases `kgAsFedPerDay` and `kgDMPerDay`;
- reconstructs feasibility or cost objectives and compares them with the solver-reported objective;
- verifies variable bounds, all model constraints, objective/cost consistency, totals, and DM conversions;
- returns one atomic result with either an accepted reconstruction or no ingredients/totals/objective.

Phase 14 does not rerun the solver, choose/default an objective, resolve Q7/D6, build a DM-basis solver model, perform presentation, or modify Phase 11/12/13 contracts.

## Public API

Added through the existing `calc/formulation/index.ts` / `"./formulation"` subpath; no new public subpath or package:

```ts
computeModelFingerprint(model: FormulationModel): string;
reconstructSolverResult(
  result: SolverResult,
  context: ReconstructionContext,
): ReconstructionResult;
```

`ReconstructionContext` accepts the optional pre-solve `model`, explicit `expectedModelFingerprint`, Phase 04 `request`, optional Phase 06 `normalized` snapshot, `outputBasis`, a required-for-acceptance `numericalPolicy`, and explicit `allowSolverToleranceReuse`.

A numerical policy is required for acceptance and contains explicit `id`, `source`, `variableTolerance`, `constraintTolerance`, and `objectiveTolerance` values. There are no defaults or invented epsilon scaling. Missing, null, or invalid policy returns `inconclusive_missing_verification`. Reusing Phase 13 tolerances requires explicit `allowSolverToleranceReuse` and records that provenance.

## Implementation

`packages/core/calc/formulation/resultReconstruction/`:

- `types.ts` — status/diagnostic/result contracts, numerical policy, ingredients/totals/objective/verification.
- `canonical.ts` — deterministic canonical JSON (sorted object keys, preserved array order) and SHA-256 model fingerprint with a domain/version tag.
- `mapping.ts` — variable/selection/feed identity mapping, duplicate detection, request/normalized cross-checks, solver-key validation, and as-only model metadata fallback.
- `quantities.ts` — as-fed/DM conversion, model-derived CP/DE contributions, cost contributions, ingredient/totals construction, and explicit missing handling.
- `objective.ts` — feasibility/cost objective reconstruction and solver-reported comparison.
- `verification.ts` — independent recomputation of variable bounds, all constraints, objective/cost consistency, totals, and DM conversions.
- `reconstruct.ts` — status state machine, model identity/policy preflight, atomic result construction, and deep freezing.
- `index.ts` — internal barrel.

The main barrel exports `computeModelFingerprint`, `reconstructSolverResult`, and the result/context/policy types. No new dependency is added.

New fatal/error codes: `MODEL_IDENTITY_UNAVAILABLE`, `RECONSTRUCTION_CONSTRAINT_VIOLATION`, `RECONSTRUCTION_OBJECTIVE_MISMATCH`, `RECONSTRUCTION_POLICY_VIOLATION`, `RECONSTRUCTION_NUMERICAL_POLICY_UNAVAILABLE`, `RECONSTRUCTION_NUMERICAL_VERIFICATION_FAILED`, and `RECONSTRUCTION_RESULT_UNAVAILABLE`. They are registered in `BLOCKING_CODES`; upstream blocking behavior is not weakened.

## Behavior contracts

- Accepted only when identity is verified, the result is an eligible accepted optimal solution, all mapping/conversion/constraint/objective checks pass, and the supplied numerical policy verifies them. A result whose Phase 13 verification is not verified cannot be accepted.
- Failure results have `ingredients: null` and `totals: null`; no partial rows, zero-filled quantities, or fabricated totals.
- Accepted results are deeply frozen/deterministic, preserve original model precision, and do not mutate inputs or result/model objects.
- Model identity: content fingerprint over canonical JSON with domain/version tag and SHA-256; object key order is irrelevant, array order is significant. Reordered identical content is a different fingerprint. The module does not add `modelId` to `FormulationModel`.
- DM: feed DM comes from the request feed descriptor or normalized analysis. Usable DM is `%` with basis `asFed` and `0 < value <= 100`. Missing/unusable DM is explicit `Missing`, never default 100%/90%, never zero. As-fed output accepts explicit missing DM with a missing DM total; DM output requires usable DM for every selected feed and returns `inconclusive_missing_verification` otherwise. A zero/invalid limestone DM in source data is therefore not defaulted.
- CP/DE contributions use model constraint terms/coefficients. DFI uses the original model expression/bounds. Cost is reconstructed only for an explicit cost objective and cost terms; feasibility-only cost is not applicable/missing. No prices, currency, exchange, or cost contracts are invented.
- If both `request` and `normalized` are supplied, their feed/item identities and normalized coefficients/DFI bounds must match the model; mismatches are rejected. Without either, model variable `sourceFeedId`/`displayName` is used as identity metadata, with DM explicitly missing unless the request/normalized supplies it.
- Numeric verification uses the caller policy for variable bounds, constraint activity, objective/cost, and totals. No clamping, rounding, zero-filling, intermediate rounding, silent relaxation, or solver rerun. Infeasible/limit/unbounded/verification-failed/non-optimal outcomes remain `unavailable_non_eligible_result`.
- `totals.dfi.actual`/bounds remain as-fed (`kgAsFedPerDay`) because the canonical model is as-fed. DM output changes quantity basis and per-feed DM quantities, not the DFI constraint semantics.

## Real-data and synthetic verification

- Real 500 kg `adult_average` feasibility model (alfalfa + oats + limestone), solver values `[6, 2, 1]`, objective 0: accepted with DFI `9`, CP `1316 g/day`, DE `19.14 Mcal/day`, as-fed total `9 kg/day`. Exact feed quantities are a test-selected feasible point, not a uniqueness/optimality claim.
- As-fed output with one feed DM set missing: accepted with explicit missing DM for that ingredient and a missing DM total; as-fed totals remain present.
- DM output on a real-data alfalfa + oats two-feed fixture: accepted with DM quantities equal to as-fed × feed DM and a consistent DM total; DFI remains as-fed `8 kg/day`.
- Real 500 kg DM output with limestone: inconclusive because the source limestone DM is `0`; the implementation does not replace it with 100%/90%. This documents the source-data limitation.
- Test-only cost model (`1/1` per TEST/kg, bounds `[0,10]`): accepted with reconstructed cost `8` at `(8,0)`; components/totals consistent. A corrupted solver-reported cost `9` is rejected with `RECONSTRUCTION_OBJECTIVE_MISMATCH`.
- Corrupted primals (e.g. all zeros, or a value outside a tight explicit policy) are rejected; infeasible/limit outcomes are unavailable; wrong model fingerprint/model or duplicate/incomplete model structures are rejected without partial totals.

## Tests

34 new tests across 7 files in `test/formulation/resultReconstruction/` (API, mapping, quantities, objective, verification/corruption, immutability/real integration, corrupted/incomplete models). Full formulation suite: 846/846 across 67 files after Phase 15. Full core: 1893 passed with the same 5 pre-existing legacy suite failures from pre-existing working-tree deletions.

Targeted formulation build: ESM 577.72 KB / CJS 582.22 KB / DTS 106.77 KB (ESM+CJS+DTS) via `tsup calc/formulation/index.ts --format esm,cjs --dts --sourcemap false --out-dir /tmp/phase14-build`.

Verification: new-file typecheck clean; full formulation 846/846; full core 1893 passed with the same 5 pre-existing legacy suite failures; targeted formulation build succeeds; workflow audit PASS (0/0/0); `data:check`/`data:validate` PASS; Prettier clean on new/changed files; `git diff --check` clean. Bazel //packages/core:vitest PASS for build and runs 1893/1893 tests across 91 files; the target exits 1 only for the same 5 pre-existing legacy missing-module suites (`calc/speciesData`, legacy `calc/engine`, `calc/solver`, `calc/validation/business-input`, and their feed/pipeline entry points).

## Limitations

- No solver rerun, solver matrices/solution metadata, or Phase 16 behavior. Phase 15 presentation is a separate consumer of the Phase 14 result.
- No production default objective/execution; Phase 11 remains BLOCKED on Q7/D6. The cost fixture is explicitly test-only.
- No optimality claim beyond the Phase 13 verified optimal result; alternate optima are not asserted by quantity.
- Canonical model is as-fed-only (`kgAsFedPerDay`). A DM-basis solver model is not created/solved; DM output conversion is supported when feed DM is available.
- No DM conversion of solver result basis, no rounding/clamping/zero-filling, no partial totals on failure.
- Source limestone DM `0` makes real 500 kg DM output inconclusive rather than defaulted.

## Next phase

Phase 15 — shared presentation model — is COMPLETE for its scope. Phase 16 is not implemented. Phase 11 remains BLOCKED on Q7/D6; complete it only after an explicit objective decision, passing gates, and documentation synchronization. Phase 14 does not choose/default a production objective.
