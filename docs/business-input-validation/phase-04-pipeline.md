# Phase 04 — Business Input Validation Pipeline (Horse)

## Public Validation Contract

### Entry point: `validateBusinessInput(input)`

File: `packages/core/calc/validation/business-input/pipeline/validator.ts:100`

```ts
export function validateBusinessInput(input: PipelineInput): PipelineResult;
```

### Pipeline input

File: `packages/core/calc/validation/business-input/pipeline/types.ts`

```ts
export interface PipelineInput {
  readonly species: string;
  readonly statusId: string;
  readonly parameters: Record<string, unknown>;
  readonly feedIds: readonly string[];
}
```

### Pipeline result

File: `packages/core/calc/validation/business-input/pipeline/types.ts`

```ts
export interface PipelineSuccess<T = ValidatedBusinessInput> {
  readonly valid: true;
  readonly value: T;
  readonly issues: readonly ValidationIssue[];
}

export interface PipelineFailure {
  readonly valid: false;
  readonly value: never;
  readonly issues: readonly ValidationIssue[];
}

export type PipelineResult<T = ValidatedBusinessInput> = PipelineSuccess<T> | PipelineFailure;
```

### Validated business input

File: `packages/core/calc/validation/business-input/pipeline/types.ts`

```ts
export interface ValidatedBusinessInput {
  readonly species: string;
  readonly statusId: string;
  readonly parameters: ValidatedAnimalInput['parameters'];
  readonly eligibleFeeds: readonly string[];
  readonly disabledFeeds: readonly string[];
  readonly feedResults: readonly CandidateFeedResult[];
}
```

## Staged Execution Order

| Stage                              | Action                                                | Failure behavior                                                         |
| ---------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------ |
| **A** — Input structure            | Validate species, statusId, parameters, feedIds shape | `PIPELINE_INVALID_INPUT_STRUCTURE` per field; no further stages          |
| **B** — Animal status & parameters | `validateAnimalInput(species, statusId, parameters)`  | Short-circuits — Stage C NOT executed                                    |
| **C** — Feed eligibility           | `evaluateCandidateFeeds(species, statusId, feedIds)`  | Per-feed failures collected; disabled feeds listed but pipeline succeeds |
| **D** — Validated output           | Assemble `ValidatedBusinessInput`                     | Returned only when Stage B passed                                        |

### Stage A — Input structure validation

Checks that `species` is a non-empty string, `statusId` is a non-empty string, `parameters` is a plain object (not null, not array), and `feedIds` is an array of strings. All structural failures are reported together with field-scoped paths (`["species"]`, `["statusId"]`, `["parameters"]`, `["feedIds"]`).

### Stage B — Animal status & parameters (short-circuits)

Delegates to `validateAnimalInput()` which:

1. Classifies species (unknown / known-but-unimplemented / no-statuses / supported)
2. Verifies `statusId` is a canonical status ID (display labels rejected)
3. Validates required parameters (e.g. `ageInMonths` for all Horse statuses)
4. Validates parameter types, numeric bounds, integer constraints
5. Validates conditional requirements (productionCategory-dependent fields)
6. Validates cross-field constraints (worker/maintained/breeder field conflicts)

If Stage B returns `valid: false`, the pipeline returns immediately — feed eligibility is NOT evaluated. This guarantees no downstream calculation receives invalid animal input.

### Stage C — Feed eligibility (non-blocking)

Delegates to `evaluateCandidateFeeds()` which independently evaluates each feed ID. Per-feed results are preserved in `feedResults`. Feeds that pass are in `eligibleFeeds`; feeds that fail are in `disabledFeeds`. The pipeline succeeds even when some feeds are disabled — the downstream caller decides whether to proceed with only eligible feeds or block entirely.

### Stage D — Validated output

Returns `ValidatedBusinessInput` with the validated parameters, separated eligible/disabled feed lists, and per-feed detail results. The `parameters` field comes from `validateAnimalInput()` output (which may normalize legacy keys like `age` → `ageInMonths` on a shallow copy without mutating the original input).

## Guarded Execution Boundary

File: `packages/core/calc/validation/business-input/pipeline/guarded.ts`

Two additive adapters gate downstream calculation entry points behind the pipeline. Existing entry points (`dailyFeedIntake`, `formulate`) are NOT modified.

### `validateAndCalculateDailyFeedIntake(pipelineInput, weightKg, traceContext?)`

```ts
export function validateAndCalculateDailyFeedIntake(
  pipelineInput: PipelineInput,
  weightKg: number,
  traceContext?: TraceContext
): PipelineResult<DailyFeedIntakeResult>;
```

1. Runs pipeline stages A–D
2. If invalid → returns `PipelineResult` with `valid: false`; `dailyFeedIntake()` is NOT called
3. If valid → calls `dailyFeedIntake({ species, status: statusId, weightKg }, traceContext)` and returns wrapped result

### `validateAndFormulate(pipelineInput, formulationInput, options)`

```ts
export async function validateAndFormulate(
  pipelineInput: PipelineInput,
  formulationInput: DietFormulationInput,
  options: FormulationOptions
): Promise<PipelineResult<DietFormulationResult>>;
```

1. Runs pipeline stages A–D
2. If invalid → returns `PipelineResult` with `valid: false`; `formulate()` is NOT called
3. If valid → calls `formulate({ ...formulationInput, species: pipelineInput.species }, options)` and returns wrapped result

## Error Codes

| Code                                 | Meaning                                                              |
| ------------------------------------ | -------------------------------------------------------------------- |
| `PIPELINE_INVALID_INPUT_STRUCTURE`   | Stage A: species/statusId/parameters/feedIds shape invalid           |
| All `ValidationErrorCode` codes      | Stage B: species, status identity, parameter issues (passed through) |
| All `HorseValidationErrorCode` codes | Stage B: Horse-specific parameter issues (passed through)            |
| All `FeedValidationErrorCode` codes  | Stage C: per-feed eligibility issues (in `feedResults`)              |

Pipeline-specific codes are exported as `PipelineErrorCode` from `types.ts`.

## Never Behaviors

- **Never throws** for ordinary invalid input — returns structured `PipelineResult`
- **Never coerces, defaults, drops, or mutates** inputs — parameters are shallow-copied before normalization
- **Never returns a validated value** when Stage B has blocking errors
- **Never silently skips** unimplemented species — explicit `SPECIES_KNOWN_BUT_UNIMPLEMENTED` or `SPECIES_NO_SELECTABLE_STATUSES`
- **Never uses display names** for matching — canonical IDs only; display labels rejected with `DISPLAY_NAME_NOT_ACCEPTED`
- **Never modifies** existing calculation entry points — guarded adapters are additive only

## Supported Species (Horse only)

| Species                    | Support level           | Stage B behavior                                     |
| -------------------------- | ----------------------- | ---------------------------------------------------- |
| horse                      | Implemented             | Full parameter validation via `validateHorseInput`   |
| rabbit, goat, sheep, dairy | Known but unimplemented | `SPECIES_KNOWN_BUT_UNIMPLEMENTED` — explicit failure |
| beef, poultry              | No selectable statuses  | `SPECIES_NO_SELECTABLE_STATUSES` — explicit failure  |
| Any other                  | Unknown                 | `SPECIES_UNKNOWN` — explicit failure                 |

## Test Coverage (43 test cases)

| #   | Test                                                                 | Status |
| --- | -------------------------------------------------------------------- | ------ |
| 1   | Empty species → PIPELINE_INVALID_INPUT_STRUCTURE                     | ✅     |
| 2   | Empty statusId → PIPELINE_INVALID_INPUT_STRUCTURE                    | ✅     |
| 3   | Non-object parameters → PIPELINE_INVALID_INPUT_STRUCTURE             | ✅     |
| 4   | Array parameters → PIPELINE_INVALID_INPUT_STRUCTURE                  | ✅     |
| 5   | Non-array feedIds → PIPELINE_INVALID_INPUT_STRUCTURE                 | ✅     |
| 6   | feedIds with non-string entries → PIPELINE_INVALID_INPUT_STRUCTURE   | ✅     |
| 7   | All structural issues reported together                              | ✅     |
| 8   | Valid structure passes Stage A                                       | ✅     |
| 9   | Unknown species → SPECIES_UNKNOWN, feed eligibility not evaluated    | ✅     |
| 10  | Known-but-unimplemented species → explicit failure                   | ✅     |
| 11  | No-selectable-statuses species → SPECIES_NO_SELECTABLE_STATUSES      | ✅     |
| 12  | Unknown status ID → HORSE_UNKNOWN_STATUS_ID                          | ✅     |
| 13  | Missing ageInMonths → HORSE_MISSING_REQUIRED_PARAMETER               | ✅     |
| 14  | Age below 4 months → HORSE_AGE_BELOW_FORMULATION_MINIMUM             | ✅     |
| 15  | Invalid parameter type → HORSE_INVALID_PARAMETER_TYPE                | ✅     |
| 16  | Stage B failure blocks pipeline                                      | ✅     |
| 17  | All eligible feeds → eligibleFeeds populated, disabledFeeds empty    | ✅     |
| 18  | Mixed eligible/disabled → separated correctly                        | ✅     |
| 19  | Zero conc rejects energy + protein with GROUP_NOT_ALLOWED            | ✅     |
| 20  | Unknown feed ID → FEED_UNKNOWN_FEED_ID on that feed's result         | ✅     |
| 21  | Display label as feed ID → FEED_DISPLAY_NAME_NOT_ACCEPTED            | ✅     |
| 22  | All feeds disabled → pipeline still valid                            | ✅     |
| 23  | Positive proportions allow all groups                                | ✅     |
| 24  | stallions_breeding → CONFIG_MISSING per feed, pipeline valid         | ✅     |
| 25  | Display label as statusId → DISPLAY_NAME_NOT_ACCEPTED                | ✅     |
| 26  | Repeated calls return identical results                              | ✅     |
| 27  | Input object not mutated                                             | ✅     |
| 28  | feedIds array not mutated                                            | ✅     |
| 29  | Parameters object not mutated (age normalization on copy)            | ✅     |
| 30  | Success result includes all expected fields                          | ✅     |
| 31  | Failure result has valid=false and issues                            | ✅     |
| 32  | Invalid pipeline → dailyFeedIntake NOT called                        | ✅     |
| 33  | Missing ageInMonths → dailyFeedIntake NOT called                     | ✅     |
| 34  | Valid pipeline → dailyFeedIntake called exactly once                 | ✅     |
| 35  | Valid pipeline passes traceContext through                           | ✅     |
| 36  | Invalid pipeline → formulate NOT called                              | ✅     |
| 37  | Missing ageInMonths → formulate NOT called                           | ✅     |
| 38  | Valid pipeline → formulate called exactly once                       | ✅     |
| 39  | Valid status + eligible feeds → full success                         | ✅     |
| 40  | Valid status + all feeds disabled → success with empty eligibleFeeds | ✅     |
| 41  | Single-feed and candidate-list decisions agree within pipeline       | ✅     |
| 42  | evaluateCandidateFeeds called within pipeline preserves input order  | ✅     |
| 43  | All pipeline tests pass (43/43)                                      | ✅     |

## File Locations

| File                                                                 | Purpose                                                                          |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `packages/core/calc/validation/business-input/pipeline/types.ts`     | Pipeline input/output/result types, PipelineErrorCode                            |
| `packages/core/calc/validation/business-input/pipeline/validator.ts` | Stage A–D pipeline validator (`validateBusinessInput`)                           |
| `packages/core/calc/validation/business-input/pipeline/guarded.ts`   | Guarded adapters (`validateAndCalculateDailyFeedIntake`, `validateAndFormulate`) |
| `packages/core/calc/validation/business-input/pipeline/index.ts`     | Pipeline barrel export                                                           |
| `packages/core/calc/validation/business-input/index.ts`              | Public barrel (includes pipeline exports)                                        |
| `packages/core/test/business-input-validation-pipeline.test.ts`      | Tests (43 test cases)                                                            |

## Source-of-Truth Ownership

| Asset                            | Owner          | Location                                                                     |
| -------------------------------- | -------------- | ---------------------------------------------------------------------------- |
| Pipeline types & result contract | Implementation | `packages/core/calc/validation/business-input/pipeline/types.ts`             |
| Staged validation logic          | Implementation | `packages/core/calc/validation/business-input/pipeline/validator.ts`         |
| Guarded execution boundary       | Implementation | `packages/core/calc/validation/business-input/pipeline/guarded.ts`           |
| Animal validation                | Implementation | `packages/core/calc/validation/business-input/species.ts` + `horse/`         |
| Feed eligibility                 | Implementation | `packages/core/calc/validation/business-input/feed/`                         |
| Feed catalog (types)             | Canonical      | `data/horse/feeds.json` → `@vetwo/feed-data-horse`                           |
| Diet proportions                 | Canonical      | `data/horse/diet-proportion.json` → `@vetwo/feed-data-horse`                 |
| Horse status IDs                 | Canonical      | `packages/core/calc/animal-status/horse/definitions.ts` (`HORSE_STATUS_IDS`) |

## Downstream Entry Points (NOT Modified)

| Entry point               | File                                            | Status                                                       |
| ------------------------- | ----------------------------------------------- | ------------------------------------------------------------ |
| `dailyFeedIntake()`       | `packages/core/calc/consumption/workflow.ts:74` | Unmodified; guarded by `validateAndCalculateDailyFeedIntake` |
| `formulate()`             | `packages/core/calc/main.ts:19`                 | Unmodified; guarded by `validateAndFormulate`                |
| `calculateSingelSource()` | `packages/core/calc/horse/horse.ts:54`          | Unmodified                                                   |
