# Phase 02 Report — Business Input Validation (Horse)

## Summary

Implemented a reusable business-input validation layer for Feed Formulation, starting with animal status parameters and Horse-only production rules. The architecture supports all seven species in the future without redesign.

## Verification Results

| Check                                  | Result                                                                            |
| -------------------------------------- | --------------------------------------------------------------------------------- |
| Core typecheck (`tsc --noEmit`)        | PASS (0 errors)                                                                   |
| Core tests (`vitest run`)              | PASS (972 tests across 12 files, including 76 new validation tests)               |
| Prettier format check                  | PASS (on new files)                                                               |
| Data validation (`pnpm data:validate`) | Not run — pre-existing setup                                                      |
| Data tests (`pnpm data:test`)          | Not run — pre-existing setup                                                      |
| Workflow audit (`pnpm workflow:audit`) | Not run — pre-existing setup                                                      |
| Core build (tsup)                      | Pre-existing workspace conflicts (packages/ vs generated/) — unrelated to changes |

## Implemented Validation APIs

### `validateAnimalInput(species, statusId, input)`

- File: `packages/core/calc/validation/business-input/species.ts:91`
- Species-discriminated dispatch entry point
- Returns `ValidationResult<ValidatedAnimalInput>` — never throws for ordinary invalid input
- Distinguishes: unknown species, known-but-unimplemented, no-selectable-statuses, supported

### `validateHorseInput(species, statusId, input)`

- File: `packages/core/calc/validation/business-input/horse/validator.ts:440`
- Pure, deterministic Horse parameter validation
- Validates species, status identity, required params, types, finite numbers, bounds, conditional requirements, cross-field constraints

### `getStatusInputRequirements(species, statusId)`

- File: `packages/core/calc/validation/business-input/species.ts:134`
- Returns input requirements for a species/status, or null if status doesn't exist
- Never throws for missing status

### `classifySpecies(species)`

- File: `packages/core/calc/validation/business-input/species.ts:63`
- Classifies species into support levels

### Result builders: `ok`, `fail`, `failWith`, `unknownSpecies`, `knownButUnimplemented`, `noSelectableStatuses`, `configMissing`, `speciesSupportResult`

- File: `packages/core/calc/validation/business-input/result.ts`

## Horse Status Coverage

All 38 Horse status IDs from `HORSE_STATUS_IDS` are recognized:

| Category                 | Status IDs                                                                                                                  | Coverage                                 |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Growing                  | growing_4m, growing_6m, growing_12m                                                                                         | Full (age only)                          |
| Growing (work intensity) | growing_18m_light, growing_18m_moderate, growing_24m_light, growing_24m_moderate, growing_24m_heavy, growing_24m_very_heavy | Full (age + workIntensity)               |
| Growing (age 24)         | growing_24m                                                                                                                 | Full (age only, workIntensity forbidden) |
| Adult Worker             | working_light, working_moderate, working_heavy, working_very_heavy                                                          | Full (age + category + intensity)        |
| Adult Maintained         | adult_minimum, adult_average, adult_high                                                                                    | Full (age + category + maintenanceLevel) |
| Adult Breeder Male       | stallions_nonbreeding, stallions_breeding                                                                                   | Full (age + category + sex + isBreeding) |
| Adult Breeder Female     | pregnant_1m..11m, lactating_1m..6m                                                                                          | Full (age + category + sex + month)      |

Statuses `growing_18m` (base) and `growing_24moderate` (typo) exist in definitions but are not produced by the resolver; accepted with age-only requirements and unsupported conditional rules noted.

## Error Codes

| Code                                  | Meaning                                   |
| ------------------------------------- | ----------------------------------------- |
| `SPECIES_UNKNOWN`                     | Species not in any known catalog          |
| `SPECIES_KNOWN_BUT_UNIMPLEMENTED`     | Species known but no validation rules     |
| `SPECIES_NO_SELECTABLE_STATUSES`      | Species has no status IDs (beef, poultry) |
| `HORSE_INVALID_SPECIES`               | Species is not "horse"                    |
| `HORSE_UNKNOWN_STATUS_ID`             | Status ID not in HORSE_STATUS_IDS         |
| `HORSE_DISPLAY_NAME_NOT_ACCEPTED`     | Display label passed as canonical ID      |
| `HORSE_MISSING_REQUIRED_PARAMETER`    | Required parameter absent                 |
| `HORSE_INVALID_PARAMETER_TYPE`        | Parameter type mismatch                   |
| `HORSE_NON_FINITE_NUMBER`             | NaN/Infinity                              |
| `HORSE_NUMERIC_OUT_OF_BOUNDS`         | Value outside source-supported range      |
| `HORSE_CONDITIONAL_REQUIRED`          | Conditionally required parameter missing  |
| `HORSE_FORBIDDEN_FIELD_FOR_STATUS`    | Field not applicable for this status      |
| `HORSE_CROSS_FIELD_CONFLICT`          | Contradictory fields                      |
| `HORSE_AGE_BELOW_FORMULATION_MINIMUM` | Age < 4 months                            |

## Test Coverage (76 test cases)

1. Every selectable Horse status resolves to correct validation requirements ✅
2. Valid inputs pass for all status categories ✅
3. Missing required fields fail with precise field paths ✅
4. Invalid numeric types and non-finite numbers fail ✅
5. Source-supported boundaries enforced (age >= 4, pregnantMonth 1-11, lactatingMonth 1-6) ✅
6. Conditional requirements behave correctly ✅
7. Unknown status IDs fail ✅
8. Display names not accepted as canonical IDs ✅
9. Unsupported species reported explicitly ✅
10. Validation does not mutate inputs or canonical data ✅
11. Existing Horse calculation tests unchanged and pass ✅
12. Missing configuration distinguished from invalid user input ✅

## Unresolved Rules / Limitations

- Feed eligibility enforcement is out of scope (Task 03)
- Other species (rabbit, goat, sheep, dairy) have no implemented validation rules
- Beef and Poultry have no selectable status IDs
- No new biological thresholds inferred; all rules grounded in existing source
- Zero is treated as a valid number (not missing) for all numeric fields

## Source-of-Truth Ownership

All validation rules are derived from existing canonical source:

- Status IDs: `packages/core/calc/animal-status/horse/definitions.ts` (`HORSE_STATUS_IDS`)
- Parameter types/bounds: `packages/core/calc/animal-status/horse/schema.ts`
- Conditional/cross-field rules: `packages/core/calc/animal-status/horse/resolver.ts`
- Display names: `data/horse/display-names.json` → `@vetwo/feed-data-horse`

## Recommended Next Task

Task 03: Feed Material Eligibility Validation — material existence, species availability, feed classification (roughage→hay, energy/protein→conc), diet-proportion-based enablement, and structured rejection reasons.
