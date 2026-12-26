# Formulation Engine — Validation and Errors

## Error severity

| Severity  | Meaning                                            |
| --------- | -------------------------------------------------- |
| `fatal`   | Blocks progression; throw `FormulationError`.      |
| `error`   | Blocks progression; collected as validation entry. |
| `warning` | Non-blocking; progression continues.               |

## Error taxonomy

| Code                              | Category         | Severity | Description                                                           |
| --------------------------------- | ---------------- | -------- | --------------------------------------------------------------------- |
| `MISSING_ANIMAL_CONTEXT`          | animal context   | fatal    | Horse context not resolved.                                           |
| `UNSUPPORTED_SPECIES`             | animal context   | fatal    | Species other than horse.                                             |
| `MISSING_CP_REQUIREMENT`          | requirements     | fatal    | CP requirement not resolvable.                                        |
| `MISSING_DE_REQUIREMENT`          | requirements     | fatal    | DE requirement not resolvable.                                        |
| `MISSING_DFI_LOWER`               | requirements     | fatal    | DFI lower bound missing.                                              |
| `MISSING_DFI_UPPER`               | requirements     | fatal    | DFI upper bound missing.                                              |
| `DFI_LOWER_GT_UPPER`              | requirements     | fatal    | Lower bound exceeds upper bound.                                      |
| `EMPTY_FEED_LIST`                 | feed selection   | fatal    | No feeds selected.                                                    |
| `UNKNOWN_FEED_ID`                 | feed selection   | fatal    | Feed id not in catalog.                                               |
| `DUPLICATE_FEED_ID`               | feed selection   | fatal    | Duplicate feed id selected.                                           |
| `MISSING_CLASSIFICATION`          | feed selection   | fatal    | Feed lacks classification.                                            |
| `MISSING_CP_ANALYSIS`             | feed analysis    | fatal    | CP analysis absent for a feed.                                        |
| `MISSING_DE_ANALYSIS`             | feed analysis    | fatal    | DE analysis absent for a feed.                                        |
| `MISSING_DRY_MATTER`              | feed analysis    | warning  | Dry matter absent (blocks DM conversion).                             |
| `UNKNOWN_UNIT`                    | units/bases      | fatal    | Unit symbol not supported.                                            |
| `UNSUPPORTED_MEASUREMENT_BASIS`   | units/bases      | fatal    | Basis missing or unsupported.                                         |
| `INCOMPATIBLE_UNIT_CONVERSION`    | units/bases      | fatal    | Conversion not supported.                                             |
| `NON_FINITE_NUMERIC_VALUE`        | numeric validity | fatal    | Non-finite or non-number value.                                       |
| `NEGATIVE_QUANTITY_OR_ANALYSIS`   | numeric validity | fatal    | Negative quantity or analysis.                                        |
| `INVALID_DRY_MATTER_FRACTION`     | numeric validity | fatal    | DM fraction not in (0, 1].                                            |
| `ENERGY_SYSTEM_MISMATCH`          | energy system    | fatal    | DE requirement vs analysis mismatch.                                  |
| `AMBIGUOUS_REQUIREMENT_SEMANTICS` | energy system    | fatal    | Target/semantics not resolved.                                        |
| `AMBIGUOUS_REQUIREMENT_SELECTION` | requirements     | fatal    | Multiple CP/DE entries; no documented selection.                      |
| `NON_CANONICAL_REQUIREMENT_KEY`   | requirements     | warning  | Unique identity match used because the exact key is absent.           |
| `UNKNOWN_REQUIREMENT_SEMANTICS`   | requirements     | fatal    | Unrecognized requirement semantics.                                   |
| `INVALID_REQUIREMENT_VALUE`       | numeric validity | fatal    | Invalid requirement/weight value (non-finite or non-positive weight). |
| `UNRESOLVED_MEASUREMENT_BASIS`    | units/bases      | fatal    | No daily-total basis could be resolved for CP/DE.                     |
| `UNSUPPORTED_HORSE_SCENARIO`      | capability       | fatal    | Unknown horse status/scenario from upstream.                          |
| `UPSTREAM_DOMAIN_FAILURE`         | upstream         | fatal    | Upstream nutrient/DFI failure with an unmapped code.                  |
| `UPSTREAM_STATUS_FAILURE`         | animal context   | fatal    | `resolveAnimalStatus()` failed in the raw wrapper.                    |
| `MISSING_DFI_UPPER`               | requirements     | fatal    | DFI upper bound missing (injected/synthetic or upstream gap).         |

`MISSING_DRY_MATTER` is a warning (non-blocking) because it blocks DM-basis
conversion but not all paths require DM conversion.

## Validation strategy

1. **Missing scientific data is fatal, never a warning.** CP/DE/DFI missing
   requirements must not be downgraded.
2. **Collect multiple independent errors where safe.** Stop at the first unsafe
   condition (e.g. invalid DM fraction, DFI lower > upper).
3. **Do not coerce, default, or mutate input.** Validation reads only.
4. **Guard helpers throw `FormulationError`** on invalid contract input.
5. **`ValidationOutcome`** reports `valid`, `errors`, `stoppedEarly`,
   `stoppedAtCode`.
6. **Phase 03 adapter result states:** `complete` (all CP/DE/DFI bounds valid),
   `partial` (some observations + a blocking diagnostic; not usable), or
   `failed` (no usable observations; no snapshot). Missing data is never
   zero-filled; partial/failed carry all diagnostics and are not usable downstream.
7. **Adapter selection/semantics:** exact CP/DE key wins; a unique identity match
   is a non-blocking note; multiple matches are ambiguous; unknown semantics are
   unresolved and rejected. Real CP/DE are minimum only (Q2); target/range/maximum
   require an explicit synthetic override.
8. **Phase 04 assembly vs partial upstream state:** structural/assembly failures
   are fatal and produce `ok: false` with all collected diagnostics. Unresolved
   upstream data (incomplete horse snapshot, unresolved feed classification or
   CP/DE/DM analysis, unknown unit/basis) produces `ok: true` with
   `completeness: "partial"` and warning-only diagnostics. It is never
   zero-filled, discarded, or promoted to complete.
9. **Assembly completeness:** duplicate/structural warnings do not reduce
   completeness; incomplete upstream data does. `complete` requires a complete
   horse snapshot and resolved feed classifications/nutrients.
10. **Settings are explicit-only:** unknown keys are dropped, invalid known values
    are fatal (`UNSUPPORTED_FORMULATION_SETTING`), and there are no defaults.
    `objectivePolicy` is metadata only; it is never interpreted or executed.
11. **No hidden enrichment:** request assembly never reclassifies/filters feeds,
    generates ids/timestamps/randomness, normalizes units/bases, or builds an LP
    model or solver. Validation (Phase 05) owns cross-field/feasibility checks;
    normalization (Phase 06) owns unit/basis conversion.

## Guard contract

| Guard                          | Asserts                                  | Error code on failure           |
| ------------------------------ | ---------------------------------------- | ------------------------------- |
| `assertPresent`                | analysis kind is `present`               | `MISSING_CP_ANALYSIS`           |
| `assertFiniteNumber`           | value is a finite number                 | `NON_FINITE_NUMERIC_VALUE`      |
| `assertNonNegative`            | value >= 0                               | `NEGATIVE_QUANTITY_OR_ANALYSIS` |
| `assertValidDryMatterFraction` | 0 < fraction <= 1                        | `INVALID_DRY_MATTER_FRACTION`   |
| `assertUnitSupported`          | unit in `SUPPORTED_UNITS`                | `UNKNOWN_UNIT`                  |
| `assertBasisSupported`         | basis is `asFed` or `DM`                 | `UNSUPPORTED_MEASUREMENT_BASIS` |
| `assertDfiBounds`              | lower <= upper, both finite/non-negative | `DFI_LOWER_GT_UPPER`            |

## Phase 04 request assembly diagnostics

Phase 04 assembly separates structural/assembly failures from unresolved upstream
data. Fatal entries produce `{ ok: false, diagnostics }` with all collected
diagnostics; warning-only entries produce `{ ok: true, request }` with
`completeness: "partial"` when upstream data is unresolved.

| Code                                 | Severity | Meaning / condition                                                                                                           |
| ------------------------------------ | -------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `MISSING_REQUEST_ID`                 | fatal    | `identity` is missing/null, or `identity.id` is missing/null.                                                                 |
| `INVALID_REQUEST_ID`                 | fatal    | `id` is not a string, is blank, contains control characters, or a supplied `correlationId` is not a non-empty string.         |
| `UNSUPPORTED_REQUEST_SCHEMA_VERSION` | fatal    | `identity.schemaVersion` differs from `"1.0"`.                                                                                |
| `INVALID_SELECTED_ITEM_ID`           | fatal    | Selection item id is missing, non-string, or blank.                                                                           |
| `DUPLICATE_SELECTED_ITEM_ID`         | fatal    | Same `itemId` occurs more than once.                                                                                          |
| `INVALID_SOURCE_FEED_IDENTITY`       | fatal    | Selected feed is not an object, or `feedId`/`sourceDataset`/`speciesScope` is missing/blank.                                  |
| `MISSING_FEED_SOURCE_REFERENCE`      | fatal    | `feed.identity.sourceRef` is missing/blank.                                                                                   |
| `UNRESOLVED_FEED_CLASSIFICATION`     | warning  | Classification is missing or its status is not `known`.                                                                       |
| `MISSING_FEED_CP_ANALYSIS`           | warning  | CP descriptor is missing or status is not `present`.                                                                          |
| `MISSING_FEED_DE_ANALYSIS`           | warning  | DE descriptor is missing or status is not `present`.                                                                          |
| `MISSING_FEED_DM_ANALYSIS`           | warning  | DM descriptor is missing or status is not `present`.                                                                          |
| `INVALID_FEED_NUTRIENT_ANALYSIS`     | warning  | Descriptor is invalid/non-numeric/ambiguous/unsupported unit or basis.                                                        |
| `AMBIGUOUS_FEED_NUTRIENT_ANALYSIS`   | warning  | CP/DE/DM descriptor status is `ambiguous`.                                                                                    |
| `UNKNOWN_FEED_NUTRIENT_UNIT`         | warning  | Descriptor unit is not supported.                                                                                             |
| `UNSUPPORTED_FEED_MEASUREMENT_BASIS` | warning  | Descriptor basis is missing/unsupported.                                                                                      |
| `DUPLICATE_SOURCE_FEED_IDENTITY`     | warning  | Same scoped source identity selected more than once with distinct item ids; selections are preserved.                         |
| `CONFLICTING_SOURCE_FEED_IDENTITY`   | fatal    | Same scoped source identity has distinct content; no merge.                                                                   |
| `FEED_ID_SHARED_ACROSS_NAMESPACES`   | warning  | Same feed id appears in multiple source namespaces; scoped identities remain distinct.                                        |
| `EMPTY_FEED_LIST`                    | fatal    | `selectedFeeds` is empty.                                                                                                     |
| `MISSING_HORSE_SNAPSHOT`             | fatal    | Horse result is missing/null, or has no snapshot.                                                                             |
| `UNSUPPORTED_SPECIES`                | fatal    | Horse/snapshot species is not `horse`.                                                                                        |
| `INCOMPLETE_HORSE_SNAPSHOT`          | warning  | Adapter state is not `complete`; snapshot preserved and marked unresolved.                                                    |
| `UNRESOLVED_CP_REQUIREMENT`          | warning  | Snapshot CP is missing.                                                                                                       |
| `UNRESOLVED_DE_REQUIREMENT`          | warning  | Snapshot DE is missing.                                                                                                       |
| `UNRESOLVED_DFI_LOWER`               | warning  | Snapshot DFI lower is missing.                                                                                                |
| `UNRESOLVED_DFI_UPPER`               | warning  | Snapshot DFI upper is missing.                                                                                                |
| `UNSUPPORTED_FORMULATION_SETTING`    | fatal    | Settings is not an object, `quantityBasis`/known value is invalid, or `objectivePolicy` is not `feasibility`/`cost`/supplied. |

Assembly never converts a missing/unresolved upstream value into zero, a default,
or a complete request. `DUPLICATE_SOURCE_FEED_IDENTITY` and
`FEED_ID_SHARED_ACROSS_NAMESPACES` are informational warnings and do not reduce
completeness; incomplete horse snapshots or unresolved feed classifications/analyses
do. `objectivePolicy` is metadata only and is never interpreted or executed.

## Phase 10 nutrient-constraint errors

All Phase 10 constraint failures are blocking for the aggregate. Individual
builders report the same codes for their nutrient; the aggregate returns
`constraints: null` and all diagnostics when either fails.

| Code | Severity | Trigger / behavior |
| --- | --- | --- |
| `UNSUPPORTED_REQUIREMENT_SEMANTICS` | fatal | `range`, `target`, or equality-like semantics on a single-value requirement; no bounds are fabricated. |
| `UNKNOWN_REQUIREMENT_SEMANTICS` | fatal | Unrecognised semantics value. |
| `UNRESOLVED_REQUIREMENT_TIME_BASIS` | fatal | Requirement unit is not a daily total (including concentration units such as `Mcal/kg` or `g/kg`). |
| `UNRESOLVED_MEASUREMENT_BASIS` | fatal | Requirement basis is not `asFed`/undefined. |
| `MISSING_COEFFICIENT_SET` | fatal | Coefficient result is missing, unsuccessful, or lacks a basis. |
| `MISSING_VARIABLE_SET` | fatal | Variable result is missing, unsuccessful, or lacks a basis. |
| `MISSING_NUTRIENT_COEFFICIENT` | fatal | A selected feed has no CP or DE coefficient. |
| `UNKNOWN_NUTRIENT_ID` | fatal | Coefficient nutrient id is not `cp` or `de`. |
| `UNKNOWN_COEFFICIENT_ITEM_ID` | fatal | A coefficient references an unknown selected item. |
| `MISSING_COEFFICIENT_VARIABLE_ASSOCIATION` | fatal | A selected item/variable lacks a coefficient or variable association. |
| `INCONSISTENT_SELECTED_ITEM_IDENTITY` | fatal | Coefficient/variable `sourceFeedId` does not match the normalized feed. |
| `UNSUPPORTED_VARIABLE_QUANTITY` | fatal | Variable quantity basis/kind/domain is outside the approved as-fed `kg/day` set. |
| `INVALID_REQUEST_STRUCTURE` | fatal | Malformed normalized/coefficient/variable structures or non-finite values. |
| `EMPTY_FEED_LIST` | fatal | Empty coefficient or variable list. |
| `DUPLICATE_SELECTED_ITEM_ID` | fatal | Duplicate item/variable/selected-item IDs. |
| `INCONSISTENT_REQUEST_COMPLETENESS` | fatal | Count mismatch or incomplete upstream set; arrays are not joined by position. |
| `NORMALIZATION_BASIS_CONFLICT` | fatal | Coefficient/variable/normalized basis is not `kgAsFedPerDay`. |

Missing values are never zero-filled; zero coefficients/bounds are valid.
Aggregate atomicity means a single nutrient failure invalidates the whole result.

## Implementation location

- Error taxonomy: `packages/core/calc/formulation/errors.ts`.
- Guards: `packages/core/calc/formulation/guards.ts`.
- Horse requirements/DFI adapter and diagnostics mapping:
  `packages/core/calc/formulation/horseRequirements.ts`.
- Phase 04 request assembly and its diagnostics:
  `packages/core/calc/formulation/requestAssembly.ts`.
- Phase 10 CP/DE constraint builders, bound mapping, and blocking codes:
  `packages/core/calc/formulation/nutrientConstraints/` and the Phase 10 entries in
  `calc/formulation/errors.ts` / `validation/diagnostics.ts`.
- Barrel: `packages/core/calc/formulation/index.ts`.
- Tests: `packages/core/test/formulation/errors-guards.test.ts`,
  `packages/core/test/formulation/horse-requirements/`,
  `packages/core/test/formulation/request-assembly/`, and
  `packages/core/test/formulation/nutrientConstraints/`.
