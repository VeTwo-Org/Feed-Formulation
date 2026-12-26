# Formulation Engine — Phase 08 — Decision variable generation (2026-12-26)

**Status:** COMPLETE (implementation + tests + documentation).

## Objective

Create one continuous, non-negative feed-quantity decision variable per selected
feed from the successful Phase 07 coefficient result, on the canonical as-fed
basis, without copying DFI bounds or adding solver metadata.

## Scope and exclusions

- Horse only; variables are `kg/day` as-fed; continuous; lower bound `0`; upper
  bound explicitly unbounded (`null`).
- Excluded: upper bounds from DFI or requirements, solver matrices/objective
  coefficients, variable-bound mutation, LP/model construction, and any change to
  Phase 07 coefficients.

## Implementation

- `calc/formulation/decisionVariables/types.ts` — `VariableDomain`
  (`"continuous"`), `VariableQuantityBasis` (`"kgAsFedPerDay"`),
  `DecisionVariableBound` (`number | null`, where `null` is explicitly unbounded),
  `DecisionVariable` (variableId, selectedItemId, sourceFeedId, optional
  displayName, kind, domain, quantityUnit, quantityBasis, lowerBound,
  upperBound, coefficientSelectedItemId), metadata, and the discriminated
  success/failure result.
- `calc/formulation/decisionVariables/generator.ts` —
  `generateDecisionVariables(coefficientResult)`:
  - requires a successful coefficient result and `quantityBasis`
    `kgAsFedPerDay`;
  - requires a non-empty feed list and unique `selectedItemId`s;
  - validates each source feed id and CP/DE units (`g/kg` / `Mcal/kg`), `asFed`
    basis, and `kg` denominator;
  - builds `feedQty:<selectedItemId>` with a unique-ID check, lower bound `0`,
    upper bound `null`, quantity unit `kg/day`, quantity basis
    `kgAsFedPerDay`, and `coefficientSelectedItemId` equal to `selectedItemId`;
  - builds metadata (`variableCount`, `unboundedUpperCount`) and returns
    `ok: false` with `variables: null` on any fatal error.
- `calc/formulation/decisionVariables/index.ts` — phase barrel exporting the
  generator and all Phase 08 types.
- `calc/formulation/index.ts` — re-exports the Phase 08 types and
  `generateDecisionVariables`.
- No new error codes were added for Phase 08; it reuses the Phase 05/06 taxonomy
  and blocking registration.

## Behavior contracts

- One variable per selected feed; stable ID prefix `feedQty:`; association by
  `selectedItemId`, never array position.
- Variables are continuous and non-negative; the upper bound is explicitly
  unbounded (`null`), not missing and not a finite default.
- DFI and requirement bounds are not copied into variables.
- Order follows the coefficient feeds, but the identity set is order-independent;
  reordering input preserves IDs and values.
- Same display name does not merge distinct feeds; display metadata is
  informational only.
- Purity/determinism: no input mutation/freeze; repeated calls produce equivalent
  results; no solver metadata (no `columnIndex` or `objectiveCoefficient`).
- Failure: any fatal entry returns `ok: false`, `quantityBasis` (or null on early
  structural failure), `variables: null`, `metadata: null`, and all diagnostics.
  Codes include `EMPTY_FEED_LIST`, `DUPLICATE_SELECTED_ITEM_ID`,
  `INCONSISTENT_REQUEST_COMPLETENESS`, `INCOMPATIBLE_UNIT_CONVERSION`,
  `NORMALIZATION_BASIS_CONFLICT`, `INVALID_REQUEST_STRUCTURE`,
  `INVALID_SELECTED_ITEM_ID`, and `INVALID_SOURCE_FEED_IDENTITY`.

## Real-data evidence

- 500 kg `adult_average` with alfalfa + oats + limestone (3 selected feeds)
  produces 3 variables with IDs `feedQty:item-0`, `feedQty:item-1`,
  `feedQty:item-2`; all have lower bound `0`, upper bound `null`, quantity unit
  `kg/day`, quantity basis `kgAsFedPerDay`, and metadata
  `variableCount: 3`, `unboundedUpperCount: 3`.
- A reordered coefficient set preserves the same variable-ID set.
- Three feeds sharing one display name remain three distinct variables.
- DFI bounds are not copied: every variable still has lower `0` / upper `null`.

## Verification

- Targeted Phase 08: 15/15 tests in
  `packages/core/test/formulation/decisionVariables/decisionVariables.test.ts`.
- Full formulation at the time of Phase 08: 588/588 (39 files). Current full
  formulation suite (after later phases): 731/731 (51 files).
- Typecheck: no `calc/formulation` errors; only pre-existing legacy missing-module
  errors remain.
- Targeted formulation DTS build succeeds; no new build failure.
- Prettier clean on new files; `git diff --check` clean.
- Workflow audit PASS (0/0/0); `data:check`/`data:validate` PASS.

## Limitations

- No upper bounds are inferred from requirements or DFI; variables remain
  explicitly unbounded until a later phase adds bounds (Phase 12/global
  feasibility, not started).
- No solver matrices, objective coefficients, or solution values are produced.
- Q7 remains a product decision for objective/constraint construction.

## Next phase

Phase 09 builds one aggregate DFI constraint from these variables and the
normalized DFI bounds. Phases 07–09 are now implemented; Phase 10 is complete;
Phase 11 remains BLOCKED on Q7 (objective policy).

## Documentation gap reconciliation

Phases 07–09 had implementation commits but no reports. This report closes the
Phase 08 portion; the Phase 09 report completes the backfill.
