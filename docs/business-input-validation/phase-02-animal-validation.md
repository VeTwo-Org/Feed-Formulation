# Phase 02 — Animal Input Validation

## Public Validation Contracts

### Entry point: `validateAnimalInput(species, statusId, input)`

File: `packages/core/calc/validation/business-input/species.ts:91`

```ts
export function validateAnimalInput(
  species: string,
  statusId: string,
  input: Record<string, unknown>
): ValidationResult<ValidatedAnimalInput>;
```

**Behavior by species:**

| Species class                                                     | Result                            | Code                              |
| ----------------------------------------------------------------- | --------------------------------- | --------------------------------- |
| Unknown species (not in any known catalog)                        | `valid: false`                    | `SPECIES_UNKNOWN`                 |
| Known species, rules not implemented (rabbit, goat, sheep, dairy) | `valid: false`                    | `SPECIES_KNOWN_BUT_UNIMPLEMENTED` |
| Known species, no selectable statuses (beef, poultry)             | `valid: false`                    | `SPECIES_NO_SELECTABLE_STATUSES`  |
| Horse (implemented)                                               | Delegates to `validateHorseInput` | —                                 |

Never returns `valid: true` for an unsupported species. Never silently skips validation.

### Horse validator: `validateHorseInput(species, statusId, input)`

File: `packages/core/calc/validation/business-input/horse/validator.ts:440`

```ts
export function validateHorseInput(
  species: string,
  statusId: string,
  input: Record<string, unknown>
): ValidationResult<ValidatedAnimalInput>;
```

Validates:

1. `species === "horse"` (else `HORSE_INVALID_SPECIES`)
2. `statusId` exists in `HORSE_STATUS_IDS` (else `HORSE_UNKNOWN_STATUS_ID`)
3. `statusId` is a canonical ID, not a display label (else `HORSE_DISPLAY_NAME_NOT_ACCEPTED`)
4. `ageInMonths` present, finite, >= 0 (else `HORSE_MISSING_REQUIRED_PARAMETER` / `HORSE_INVALID_PARAMETER_TYPE` / `HORSE_NON_FINITE_NUMBER` / `HORSE_NUMERIC_OUT_OF_BOUNDS`)
5. `ageInMonths >= 4` (else `HORSE_AGE_BELOW_FORMULATION_MINIMUM`)
6. All provided fields match `HorseParameterSchema` types
7. Numeric bounds: `pregnantMonth`/`pregnancyMonth` 1-11, `lactatingMonth`/`lactationMonth` 1-6
8. Conditional requirements per status category (worker → workIntensity; maintained → maintenanceLevel; breeder-male → isBreeding; breeder-female → pregnancyMonth XOR lactationMonth; growing 13-23 → workIntensity)
9. Cross-field constraints from resolver (adult-only fields forbidden for growing; field conflicts per productionCategory; gelding cannot be breeder; cannot be both pregnant and lactating; male cannot be pregnant/lactating)

Does NOT:

- Throw for ordinary invalid input
- Coerce, default, or mutate input
- Reject unrelated optional fields
- Impose arbitrary limits not in source

### Status requirements exposure: `getStatusInputRequirements(species, statusId)`

File: `packages/core/calc/validation/business-input/species.ts:134`

Returns `{ exists, requirements }` or `null` when the status does not exist. Requirements include:

- `required` — fields that must be present
- `optional` — fields that may be present
- `conditional` — field requirements that depend on conditions
- `types` — expected type descriptions
- `units` — expected units
- `bounds` — source-supported numeric bounds
- `unsupported` — rules not yet implemented

### Result type: `ValidationResult<T>`

File: `packages/core/calc/validation/business-input/types.ts`

```ts
type ValidationResult<T> =
  | { valid: true; value: T; issues: readonly ValidationIssue[] }
  | { valid: false; value: never; issues: readonly ValidationIssue[] };
```

`ValidationIssue` has `code`, `path` (readonly array of string/number), `message`, `severity`.

## Actual Horse Status Coverage

All 38 Horse status IDs from `HORSE_STATUS_IDS` (`data/horse/requirements.json`) are recognized:

| Category                 | Status IDs                                                                                                                  | Required beyond ageInMonths                                               |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Growing                  | growing_4m, growing_6m, growing_12m                                                                                         | none                                                                      |
| Growing (work intensity) | growing_18m_light, growing_18m_moderate, growing_24m_light, growing_24m_moderate, growing_24m_heavy, growing_24m_very_heavy | workIntensity                                                             |
| Growing (age 24)         | growing_24m                                                                                                                 | none (workIntensity forbidden)                                            |
| Adult Worker             | working_light, working_moderate, working_heavy, working_very_heavy                                                          | productionCategory=worker, workIntensity                                  |
| Adult Maintained         | adult_minimum, adult_average, adult_high                                                                                    | productionCategory=maintained, maintenanceLevel                           |
| Adult Breeder Male       | stallions_nonbreeding, stallions_breeding                                                                                   | productionCategory=breeder, sex=male, isBreeding                          |
| Adult Breeder Female     | pregnant_1m..11m, lactating_1m..6m                                                                                          | productionCategory=breeder, sex=female, pregnancyMonth XOR lactationMonth |

Statuses `growing_18m` (base, no workIntensity) and `growing_24moderate` (data typo) exist in definitions but are not produced by the resolver; validation accepts them with only `ageInMonths` required and marks conditional requirements as unsupported.

## Required Parameter Discovery

Required parameters are derived from:

- `HORSE_REQUIRED_PARAMETERS = ["ageInMonths"]` (from `packages/core/calc/animal-status/horse/schema.ts`)
- `HORSE_OPTIONAL_PARAMETERS` (same file)
- Per-status categories derived by pattern matching on status ID prefix (`growing_`, `working_`, `adult_`, `stallions_`, `pregnant_`, `lactating_`)
- Conditional requirements from resolver logic in `packages/core/calc/animal-status/horse/resolver.ts` (`validateCrossFieldConstraints`, `resolveHorseStatus`)

No duplicate status lists are maintained. The status ID list comes from `HORSE_STATUS_IDS`, which is loaded from `@vetwo/feed-data-horse/requirements.json`.

## Error Codes and Examples

### Valid result example

Input:

```ts
{ species: "horse", statusId: "working_light", input: { ageInMonths: 60, productionCategory: "worker", workIntensity: "light" } }
```

Result:

```ts
{ valid: true, value: { species: "horse", statusId: "working_light", parameters: { ageInMonths: 60, productionCategory: "worker", workIntensity: "light" } }, issues: [] }
```

### Invalid result example — missing required field

Input:

```ts
{ species: "horse", statusId: "working_light", input: { ageInMonths: 60 } }
```

Result:

```ts
{
  valid: false,
  issues: [
    { code: "HORSE_CONDITIONAL_REQUIRED", path: ["productionCategory"], message: "productionCategory is required when status requires worker category.", severity: "error" },
    { code: "HORSE_CONDITIONAL_REQUIRED", path: ["workIntensity"], message: "workIntensity is required when productionCategory is 'worker'.", severity: "error" },
  ]
}
```

### Invalid result example — display name not accepted

Input:

```ts
{ species: "horse", statusId: "Growing (4 Months)", input: { ageInMonths: 4 } }
```

Result:

```ts
{
  valid: false,
  issues: [
    { code: "HORSE_DISPLAY_NAME_NOT_ACCEPTED", path: ["statusId"], message: "\"Growing (4 Months)\" is a display label, not a canonical status ID. Use the canonical ID (e.g. \"growing_4m\").", severity: "error" },
  ]
}
```

### Invalid result example — unsupported species

Input:

```ts
{ species: "rabbit", statusId: "anything", input: { ageInMonths: 12 } }
```

Result:

```ts
{
  valid: false,
  issues: [
    { code: "SPECIES_KNOWN_BUT_UNIMPLEMENTED", path: ["species"], message: "Species \"rabbit\" is known but validation rules are not implemented.", severity: "error" },
  ]
}
```

## Supported vs. Unsupported Species

| Species   | Status                  | Reason                                                            |
| --------- | ----------------------- | ----------------------------------------------------------------- |
| horse     | Implemented             | Built-in resolver, full parameter schema, cross-field constraints |
| rabbit    | Known but unimplemented | Has status catalog but no built-in resolver                       |
| goat      | Known but unimplemented | Has status catalog but no built-in resolver                       |
| sheep     | Known but unimplemented | Has status catalog but no built-in resolver                       |
| dairy     | Known but unimplemented | Has status catalog but no built-in resolver                       |
| beef      | No selectable statuses  | No explicit status IDs (group-based requirements)                 |
| poultry   | No selectable statuses  | Empty requirements                                                |
| Any other | Unknown                 | Not in any known catalog                                          |

## Source-of-Truth Ownership

| Asset                               | Owner              | Location                                                                     |
| ----------------------------------- | ------------------ | ---------------------------------------------------------------------------- |
| Horse status IDs                    | Canonical          | `packages/core/calc/animal-status/horse/definitions.ts` (`HORSE_STATUS_IDS`) |
| Horse parameter types/bounds        | Canonical          | `packages/core/calc/animal-status/horse/schema.ts`                           |
| Horse conditional/cross-field rules | Canonical          | `packages/core/calc/animal-status/horse/resolver.ts`                         |
| Horse display names                 | Generated metadata | `data/horse/display-names.json` → `@vetwo/feed-data-horse`                   |
| Diet proportions                    | Canonical          | `data/horse/diet-proportion.json`                                            |

## Integration Points for Future Feed Eligibility Validation

The validation layer is positioned before the requirements/DFI/solver workflow:

1. `validateAnimalInput()` → validated `statusId`
2. `nutrientRequirement(species, statusId, weightKg)` — future: validate statusId before lookup
3. `resolveConsumptionRange(species, statusId)` — future: validate statusId before lookup
4. `calculateDailyFeedIntake(range, weightKg)` — future: no status dependency
5. GuidedFeed — future: validate feed eligibility using `diet-proportion.json` conc/hay groups
6. LP solver — future: validate formulation input before solving

The `getStatusInputRequirements()` function provides the metadata needed by UI forms to render field-level validation. Future feed eligibility validation will use the same `ValidationIssue`/`ValidationResult` pattern.

## File Locations

| File                                                              | Purpose                                  |
| ----------------------------------------------------------------- | ---------------------------------------- |
| `packages/core/calc/validation/business-input/types.ts`           | Core validation result types             |
| `packages/core/calc/validation/business-input/codes.ts`           | Stable error codes                       |
| `packages/core/calc/validation/business-input/result.ts`          | Result builders (ok/fail/unsupported)    |
| `packages/core/calc/validation/business-input/species.ts`         | Species dispatch + requirements exposure |
| `packages/core/calc/validation/business-input/index.ts`           | Public barrel export                     |
| `packages/core/calc/validation/business-input/horse/index.ts`     | Horse barrel export                      |
| `packages/core/calc/validation/business-input/horse/validator.ts` | Horse parameter validation               |
| `packages/core/calc/validation/business-input/horse/rules.ts`     | Horse business rule definitions          |
| `packages/core/test/business-input-validation.test.ts`            | Tests (76 test cases)                    |
