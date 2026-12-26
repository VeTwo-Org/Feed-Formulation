# Formulation Engine — Phase 09 — Daily Feed Intake constraint construction (2026-12-26)

**Status:** COMPLETE (implementation + tests + documentation).

## Objective

Build one aggregate `daily-feed-intake` constraint (`dfi-total`) from the Phase 08
variables and the normalized DFI lower/upper bounds, with one coefficient-1 term
per variable, without changing variable bounds or other constraints.

## Scope and exclusions

- Horse only; `kg/day` as-fed; one aggregate constraint, not per-feed DFI
  variables.
- Excluded: DM conversion, objective/solver work, variable-bound mutation, CP/DE
  constraint construction (Phase 10), and model assembly (Phase 11).

## Implementation

- `calc/formulation/dfiConstraint/types.ts` — `DfiConstraintTerm`
  (variableId, selectedItemId, coefficient),
  `DailyFeedIntakeConstraint` (id, kind `daily-feed-intake`, lowerBound,
  upperBound, quantityUnit `kg/day`, quantityBasis `kgAsFedPerDay`, terms),
  `DfiConstraintGenerationInput` (variables, dfiLower, dfiUpper), metadata, and
  the discriminated success/failure result.
- `calc/formulation/dfiConstraint/builder.ts` —
  `buildDailyFeedIntakeConstraint(input)`:
  - requires a non-empty variable list and unique `variableId`/`selectedItemId`
    values;
  - validates every variable's quantity unit (`kg/day`) and quantity basis
    (`kgAsFedPerDay`);
  - validates both DFI bounds as finite, non-negative `kg/day` as-fed values;
  - rejects `lower > upper` with `DFI_LOWER_GT_UPPER`;
  - builds one term per variable in order with coefficient `1` and the variable's
    `selectedItemId`;
  - returns the constraint with id `dfi-total`, kind `daily-feed-intake`, bounds
    copied exactly, and metadata (`termCount`, bounds);
  - returns `ok: false` with `constraint: null` on any fatal error.
- `calc/formulation/dfiConstraint/index.ts` — phase barrel exporting the builder
  and all Phase 09 types.
- `calc/formulation/index.ts` — re-exports the Phase 09 types and
  `buildDailyFeedIntakeConstraint`.
- No new error codes were added for Phase 09; it reuses the Phase 03/05/06
  taxonomy, including `DFI_LOWER_GT_UPPER`.

## Behavior contracts

- One aggregate constraint over all variables; one term per variable, in
  deterministic order, each with coefficient `1`.
- DFI bounds are copied exactly from the normalized bounds: no rounding,
  clamping, DM conversion, or unit changes.
- Equal lower/upper bounds and a zero lower bound are permitted.
- Variable bounds remain `0` / `null` and are not mutated; DFI bounds are not
  copied to variables.
- Empty variables, duplicate IDs, invalid units/bases, non-finite/negative bounds,
  and reversed bounds are fatal; missing values are never zero-filled.
- Purity/determinism: inputs are not mutated/frozen; repeated calls produce
  equivalent results; no solver/objective metadata (no row index,
  objective coefficient, or solver id).
- Failure: any fatal entry returns `ok: false`, `constraint: null`,
  `metadata: null`, and all diagnostics.

## Real-data evidence

- 500 kg `adult_average` DFI `1.5–2 %` body weight → `7.5–10 kg/day` as-fed; the
  constraint is `dfi-total` / `daily-feed-intake` with lower `7.5`, upper `10`,
  quantity unit `kg/day`, quantity basis `kgAsFedPerDay`, and 3 terms (one per
  variable), each with coefficient `1`.
- Variable bounds remain `0` / `null`; the DFI bounds are not copied to them.
- Mathematical evaluation (test-only): totals `[2,3,3]`, `[3,3,3]`, and
  `[5,4,4]` satisfy `[7.5,10]`; `[4,4,4]` and `[1,2,3]` violate it.
- Integration through the real Phase 07/08 pipeline yields `termCount: 3`.

## Verification

- Targeted Phase 09: 21/21 tests in
  `packages/core/test/formulation/dfiConstraint/dfiConstraint.test.ts`.
- Full formulation at the time of Phase 09: 609/609 (40 files). Current full
  formulation suite (after later phases): 731/731 (51 files).
- Typecheck: no `calc/formulation` errors; only pre-existing legacy missing-module
  errors remain.
- Targeted formulation DTS build succeeds; no new build failure.
- Prettier clean on new files; `git diff --check` clean.
- Workflow audit PASS (0/0/0); `data:check`/`data:validate` PASS.

## Limitations

- No global feasibility, optimality, or solver execution; this is a structural
  constraint only.
- No changes to CP/DE constraints or the optimization model; Phase 10/11 own
  those.
- Q7 remains a product decision for objective/constraint construction.

## Next phase

Phase 10 builds CP/DE daily-total constraints from Phase 06/07/08 artifacts and
leaves this DFI constraint unchanged. Phases 07–09 are now implemented; Phase 10
is complete; Phase 11 remains BLOCKED on Q7 (objective policy).

## Documentation gap reconciliation

This is the final Phase 07–09 report; the documentation gap is closed.
