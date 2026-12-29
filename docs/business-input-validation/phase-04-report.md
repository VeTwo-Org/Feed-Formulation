# Phase 04 Report — Business Input Validation Pipeline (Horse)

## Summary

Implemented a reusable, staged pre-calculation business input validation pipeline that composes the existing animal-status parameter validator (Task 02) and feed eligibility validator (Task 03). The pipeline runs four ordered stages — input structure validation → animal status & parameter validation (short-circuits on failure) → feed eligibility (non-blocking per-feed) → validated output — and exposes guarded execution boundary adapters that prevent invalid inputs from reaching `dailyFeedIntake()` or `formulate()`. Horse only, with explicit unsupported-species handling extensible to all seven species.

## Verification Results

| Check                                  | Result                                                                            |
| -------------------------------------- | --------------------------------------------------------------------------------- |
| Core typecheck (`tsc --noEmit`)        | PASS (0 errors)                                                                   |
| Core tests (`vitest run`)              | PASS (1228 tests across 31 files, including 43 new pipeline tests)                |
| Prettier format check                  | PASS (all new files clean)                                                        |
| Data validation (`pnpm data:validate`) | PASS (7 species)                                                                  |
| Workflow audit (`pnpm workflow:audit`) | PASS (0/0/0)                                                                      |
| Core build (tsup)                      | Pre-existing workspace conflicts (packages/ vs generated/) — unrelated to changes |

## Implemented Validation APIs

### `validateBusinessInput(input)`

- File: `packages/core/calc/validation/business-input/pipeline/validator.ts:100`
- Pure, deterministic staged validation
- Stage A: input structure (species, statusId, parameters, feedIds shape)
- Stage B: animal status & parameters via `validateAnimalInput()` — short-circuits on failure
- Stage C: feed eligibility via `evaluateCandidateFeeds()` — per-feed, non-blocking
- Stage D: validated output assembly
- Never throws for ordinary invalid input; never coerces, defaults, or mutates input
- Distinguishes invalid user input from missing canonical configuration

### `validateAndCalculateDailyFeedIntake(pipelineInput, weightKg, traceContext?)`

- File: `packages/core/calc/validation/business-input/pipeline/guarded.ts`
- Runs pipeline, then calls `dailyFeedIntake()` only when validation passes
- On failure: returns `valid: false`, does NOT invoke `dailyFeedIntake()`
- Passes `traceContext` through to DFI when tracing enabled

### `validateAndFormulate(pipelineInput, formulationInput, options)`

- File: `packages/core/calc/validation/business-input/pipeline/guarded.ts`
- Runs pipeline, then calls `formulate()` only when validation passes
- On failure: returns `valid: false`, does NOT invoke `formulate()`
- Overrides `formulationInput.species` with pipeline species

## Error Codes

| Code                                                         | Meaning                                                     |
| ------------------------------------------------------------ | ----------------------------------------------------------- |
| `PIPELINE_INVALID_INPUT_STRUCTURE`                           | Stage A: input shape invalid                                |
| All `ValidationErrorCode` / `HorseValidationErrorCode` codes | Stage B: species, status, parameter issues (passed through) |
| All `FeedValidationErrorCode` codes                          | Stage C: per-feed eligibility issues                        |

## Supported Species

| Species                    | Support level           | Stage B behavior                  |
| -------------------------- | ----------------------- | --------------------------------- |
| horse                      | Implemented             | Full parameter validation         |
| rabbit, goat, sheep, dairy | Known but unimplemented | `SPECIES_KNOWN_BUT_UNIMPLEMENTED` |
| beef, poultry              | No selectable statuses  | `SPECIES_NO_SELECTABLE_STATUSES`  |
| Any other                  | Unknown                 | `SPECIES_UNKNOWN`                 |

## Test Coverage (43 test cases)

1–7. Stage A input structure validation (empty species/statusId, non-object parameters, non-array feedIds, mixed entries, all-issues-together, valid structure) ✅
8–16. Stage B short-circuit on animal status failure (unknown species, known-but-unimplemented, no-statuses, unknown status ID, missing ageInMonths, age below 4 months, invalid parameter type, pipeline blocked) ✅
17–23. Stage C feed eligibility (all eligible, mixed eligible/disabled, zero conc rejects energy+protein, unknown feed ID, display label as feed ID, all disabled, positive proportions) ✅ 24. Configuration gaps (stallions_breeding → CONFIG_MISSING) ✅ 25. Display labels rejected (as statusId and as feedId) ✅
26–29. Determinism & non-mutation (repeated calls identical, input not mutated, feedIds not mutated, parameters not mutated) ✅
30–31. Result shape (success includes all fields, failure has issues) ✅
32–35. Guarded DFI (invalid → not called, missing param → not called, valid → called once, traceContext passed) ✅
36–38. Guarded formulate (invalid → not called, missing param → not called, valid → called once) ✅
39–43. Cross-stage integration (valid status + eligible feeds, all feeds disabled, single-feed/candidate-list agreement, input order preserved) ✅

## Never Behaviors (enforced by tests)

- Never throws for ordinary invalid input
- Never coerces, defaults, drops, or mutates inputs
- Never returns a validated value when Stage B has blocking errors
- Never silently skips unimplemented species
- Never uses display names for matching
- Never modifies existing calculation entry points

## File Locations

| File                                                                 | Purpose                                   |
| -------------------------------------------------------------------- | ----------------------------------------- |
| `packages/core/calc/validation/business-input/pipeline/types.ts`     | Pipeline types, PipelineErrorCode         |
| `packages/core/calc/validation/business-input/pipeline/validator.ts` | `validateBusinessInput` (Stage A–D)       |
| `packages/core/calc/validation/business-input/pipeline/guarded.ts`   | Guarded adapters                          |
| `packages/core/calc/validation/business-input/pipeline/index.ts`     | Pipeline barrel export                    |
| `packages/core/calc/validation/business-input/index.ts`              | Public barrel (includes pipeline exports) |
| `packages/core/test/business-input-validation-pipeline.test.ts`      | Tests (43 test cases)                     |

## Source-of-Truth Ownership

All validation rules are derived from existing canonical source:

- Pipeline types & logic: Implementation (new, no scientific data)
- Animal validation: `packages/core/calc/validation/business-input/species.ts` + `horse/`
- Feed eligibility: `packages/core/calc/validation/business-input/feed/`
- Feed catalog (types): `data/horse/feeds.json` → `@vetwo/feed-data-horse`
- Diet proportions: `data/horse/diet-proportion.json` → `@vetwo/feed-data-horse`
- Horse status IDs: `packages/core/calc/animal-status/horse/definitions.ts` (`HORSE_STATUS_IDS`)

## Downstream Entry Points (NOT Modified)

| Entry point               | File                                            |
| ------------------------- | ----------------------------------------------- |
| `dailyFeedIntake()`       | `packages/core/calc/consumption/workflow.ts:74` |
| `formulate()`             | `packages/core/calc/main.ts:19`                 |
| `calculateSingelSource()` | `packages/core/calc/horse/horse.ts:54`          |

## Unresolved Rules / Limitations

- Guarded adapters are additive — existing entry points remain unguarded unless wrapped by callers
- Other species (rabbit, goat, sheep, dairy) have no implemented validation rules (explicit failure, not silent pass)
- Beef and Poultry have no selectable status IDs
- Stallion/stallions diet-proportion mismatch (pre-existing canonical data gap) reported as CONFIG_MISSING at feed eligibility stage
