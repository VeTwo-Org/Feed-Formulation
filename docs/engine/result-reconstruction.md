# Formulation Engine — Phase 14 Result Reconstruction

Phase 14 turns a verified Phase 13 solver result into an explicit reconstruction with feed quantities, CP/DE totals, an explicit objective, and independent numerical verification. Full evidence, limitations, and real/synthetic traces are in
[`phases/phase-14-result-reconstruction.md`](phases/phase-14-result-reconstruction.md).

## Public API

Exported through the existing `calc/formulation/index.ts` / `"./formulation"` subpath; no new subpath or dependency.

```ts
computeModelFingerprint(model: FormulationModel): string;

reconstructSolverResult(
  result: SolverResult,
  context: ReconstructionContext,
): ReconstructionResult;
```

`ReconstructionContext` supplies the optional pre-solve model, optional expected fingerprint, Phase 04 request, optional Phase 06 normalized snapshot, output basis, and a required-for-acceptance numerical policy. `allowSolverToleranceReuse` explicitly opts into reusing Phase 13 tolerances with provenance.

## Contract summary

- Accepted only with verified model identity, an eligible accepted optimal result, a valid explicit policy, and passing mapping/mapping-normalized/constraint/objective/total/DM checks.
- Failure results have `ingredients: null` and `totals: null`; no partial rows, zero-filled quantities, or fabricated totals.
- As-fed output accepts explicitly missing per-feed DM with a missing DM total; DM output requires usable DM for every selected feed and returns `inconclusive_missing_verification` otherwise.
- CP/DE contributions use model constraint coefficients. DFI uses original model expression/bounds. Cost is reconstructed only for an explicit cost objective and terms; feasibility-only cost is not applicable.
- The canonical model remains `kgAsFedPerDay`. DM output is an explicit reporting/conversion view, not a DM-basis solver model.
- A numerical policy is required; missing/null/invalid policy is inconclusive. There are no default tolerances.
- Accepted results are deeply frozen/deterministic, preserve precision, and do not mutate inputs.
- Content fingerprints use canonical JSON (sorted object keys, preserved array order) and SHA-256; reordered identical content is a different fingerprint. `FormulationModel` does not gain a `modelId`.

## Errors and statuses

New fatal/error codes: `MODEL_IDENTITY_UNAVAILABLE`, `RECONSTRUCTION_CONSTRAINT_VIOLATION`, `RECONSTRUCTION_OBJECTIVE_MISMATCH`, `RECONSTRUCTION_POLICY_VIOLATION`, `RECONSTRUCTION_NUMERICAL_POLICY_UNAVAILABLE`, `RECONSTRUCTION_NUMERICAL_VERIFICATION_FAILED`, and `RECONSTRUCTION_RESULT_UNAVAILABLE`. They are blocking in `BLOCKING_CODES`; upstream blocking behavior is unchanged.

Result statuses are `accepted`, `rejected_invalid_input`, `rejected_policy_violation`, `unavailable_non_eligible_result`, and `inconclusive_missing_verification`. A non-optimal/non-eligible outcome is unavailable; missing evidence is inconclusive; failed identity/policy/constraint/objective/numeric verification is rejected or inconclusive as specified by the phase report.

## Real-data note

The real 500 kg model includes limestone with source DM `0`. As-fed reconstruction is accepted with explicit missing DM for limestone; DM output is inconclusive rather than defaulting limestone to 100%/90%. A real alfalfa/oats two-feed fixture demonstrates successful DM conversion. Exact feed quantities in the 500 kg integration are a test-selected feasible point, not a uniqueness/optimality claim.

## Limitations and handoff

No solver rerun, solver metadata, DM-basis solver model, or production default objective/execution. Phase 14 remains COMPLETE for reconstruction/verification; Phase 15 now consumes its accepted/failure outcomes through `buildFormulationPresentation` in `calc/formulation/presentation/`. Phase 16 remains not implemented. Phase 11 remains BLOCKED on Q7/D6; production default execution remains blocked. Later explicit DM-basis work requires a separate plan.
