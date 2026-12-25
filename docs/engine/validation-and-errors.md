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

## Implementation location

- Error taxonomy: `packages/core/calc/formulation/errors.ts`.
- Guards: `packages/core/calc/formulation/guards.ts`.
- Horse requirements/DFI adapter and diagnostics mapping:
  `packages/core/calc/formulation/horseRequirements.ts`.
- Barrel: `packages/core/calc/formulation/index.ts`.
- Tests: `packages/core/test/formulation/errors-guards.test.ts` and
  `packages/core/test/formulation/horse-requirements/`.
