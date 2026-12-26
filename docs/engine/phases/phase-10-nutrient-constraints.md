# Formulation Engine — Phase 10 (2026-12-26)

**Status:** COMPLETE (implementation + tests + documentation).

## Objective

Implement solver-independent CP and DE daily-total nutrient constraints from the
approved Phase 06 normalized input, Phase 07 coefficients, and Phase 08 variables.
No solver, objective, DFI/variable-bound mutation, DM conversion, or legacy path.

## Scope and exclusions

- Horse only; CP (`g/day`) and DE (`Mcal/day`); `minimum`/`maximum` requirement
  semantics; one dense term per variable; atomic aggregate.
- Excluded: optimization model, objective, solver call, DFI changes, variable bound
  changes, DM basis, range/target/equality semantics.

## Implementation

- `calc/formulation/nutrientConstraints/types.ts` — result/constraint/provenance
  types.
- `calc/formulation/nutrientConstraints/bounds.ts` — requirement-to-bound mapping,
  unit/time-basis validation, unsupported-semantics rejection.
- `calc/formulation/nutrientConstraints/builder.ts` — CP/DE builders, identity and
  cross-array validation, aggregate atomicity.
- `calc/formulation/nutrientConstraints/index.ts` — Phase 10 barrel.
- `calc/formulation/index.ts` and the existing `"./formulation"` subpath exports.
- `calc/formulation/errors.ts` — Phase 10 error codes.
- `calc/formulation/validation/diagnostics.ts` — blocking-code registration.
- Tests in `test/formulation/nutrientConstraints/` (7 files, 81 tests), including
  synthetic math, real 500 kg pipeline, requirement semantics, identity/mapping,
  units/bases, numeric/immutability, public API/boundaries, and integration.

## Contracts

- Canonical basis: variables `kg/day as-fed`; coefficients `g/kg as-fed` / `Mcal/kg
as-fed`; expressions `g/day` / `Mcal/day`.
- `minimum` → `[value, null]`; `maximum` → `[null, value]`. `range`, `target`,
  equality-like, and unknown semantics are rejected because the approved
  `Requirement<number>` contract has one value and no bound pair.
- CP must be `g/day`; DE must be `Mcal/day`. Concentration units, non-daily time
  bases, and non-as-fed bases are rejected. No unit conversion or rounding.
- Association is by `selectedItemId`; counts/ID sets are cross-checked; arrays are
  never joined by position. Duplicate IDs, unknown IDs, missing associations, and
  mismatched source feed identities are fatal.
- One dense term per variable, including explicit zeros, in deterministic variable
  order. Missing values are never zero-filled; zero coefficients/bounds are valid.
- Aggregate atomicity: `ok: true` only when both constraints are valid and there
  are no blocking diagnostics; otherwise `constraints: null` and all diagnostics.
- IDs: `cp-daily-total`, `de-daily-total`. No solver/objective metadata.

## Real-data evidence

500 kg `adult_average` with alfalfa + oats: CP `630 g/day` (reported `0.63 kg`,
source `630 g`), DE `16.7 Mcal/day` (reported `0.0334 Mcal/kg`, source
`16.7 Mcal/day`), DFI `7.5–10 kg/day` (`1.5–2 %`, as-fed). Full pipeline through
Phase 09 and Phase 10 is complete. DE supplied as `Mcal/kg` is rejected upstream
(Phase 03 partial, then Phase 06 `UNRESOLVED_DE_REQUIREMENT`), confirming DE is a
daily total in this engine.

## Verification

- Targeted Phase 10: 81/81 across 7 files.
- Full formulation: 690/690 across 47 files.
- Full core: 1754 passed; 5 pre-existing legacy suites fail due to pre-existing
  working-tree deletions (unrelated).
- Typecheck: no Phase 10/formulation errors; only pre-existing legacy
  missing-module errors remain. Targeted formulation build succeeds (256.01 KB ESM
  / 84.44 KB declarations); full package build exits 1 only at pre-existing
  missing legacy modules, unrelated.
- Prettier clean on Phase 10 files; `git diff --check` clean.
- Workflow audit PASS (0/0/0); `data:check`/`data:validate` PASS.

## Limitations

- `range`, `target`, and equality-like semantics are not representable by the
  approved requirement contract and are rejected, not fabricated.
- Q7 (objective policy: feasibility vs cost) remains pending; it does not block
  Phase 10 and must not be assumed by Phase 11.
- Phase 11 is not implemented.

## Next phase

Stop after Phase 10. Phase 11 (optimization model/solver handoff) requires the
Q7 product decision, any range/equality upstream contract extension, and explicit
authorization. Do not start it in this phase.

## Documentation gap reconciliation

Phases 07–09 had implementation commits but no phase reports in
`docs/engine/phases/`. The gap has been backfilled with
`phase-07-nutrient-coefficient-generation.md`,
`phase-08-decision-variables.md`, and
`phase-09-dfi-constraint.md`; this report now links to them rather than leaving
the gap open. No implementation changes are made here.
