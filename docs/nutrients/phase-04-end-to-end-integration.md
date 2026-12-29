# Phase 04 — End-to-End Nutrient Requirement Integration

Status: Complete
Date: 2026-12-19

## 1. Workflow Architecture

The end-to-end Nutrient Requirements workflow connects two existing components:

```
Animal Input → Animal Status Resolver → Nutrient Requirement Resolver → Result
```

### Stage 1: Animal Status Resolution

Input: `AnimalStatusInput` (species, season, weightKg, plus species-specific parameters)

The `resolveAnimalStatus()` function from `packages/core/calc/animal-status/`:

1. Validates generic input (species, season, weightKg > 0)
2. Validates six-field contract (age, sex, working) when provided
3. Looks up the species resolver in the registry
4. Enforces minimum formulation age (4 months)
5. Validates species-specific parameters
6. Delegates to the species resolver for status ID calculation
7. Verifies the status ID exists in authoritative definitions
8. Returns `AnimalStatusResultSuccess` or `AnimalStatusResultError`

Only the Horse resolver is registered by default (via `registerHorseResolver()` in the package index).

### Stage 2: Nutrient Requirements Resolution

Input: `{ species, status, weightKg }` derived from the Animal Status success result

The `nutrientRequirement()` function from `packages/core/calc/requirements/`:

1. Looks up the species in the RequirementsProvider
2. Finds the weight key matching the animal's weight
3. Finds the status ID within that weight key
4. Returns all available nutrients with their values and units
5. Each nutrient entry is wrapped in a `@vetwo/units` `Quantity`
6. Nutritional identity is resolved via `@vetwo/nutrition-units` `NutrientKey` matching

### Stage 3: Combined Result

The `resolveNutrientRequirements()` function orchestrates both stages and returns a
discriminated union result that identifies which stage produced each outcome.

## 2. Input Contract

```typescript
interface AnimalStatusInput {
  readonly species: string; // "horse", "dairy", "beef", "goat", "sheep", "rabbit", "poultry"
  readonly season: 'summer' | 'winter';
  readonly weightKg: number; // > 0, in kilograms
  // Species-specific parameters (e.g. ageInMonths, productionCategory for horse)
  readonly [key: string]: unknown;
}
```

The workflow accepts `AnimalStatusInput` directly. Species-specific parameters
are passed through to the Animal Status Resolver's species schema.

## 3. Animal Status Resolution Stage

Calls `resolveAnimalStatus(input)` from `@vetwo/feed-core` animal-status module.

### Possible error codes from this stage:

| Code                            | Meaning                                                               |
| ------------------------------- | --------------------------------------------------------------------- |
| `INVALID_PARAMETERS`            | Generic input validation failed (species empty, weight invalid, etc.) |
| `MISSING_REQUIRED_PARAMETER`    | Species-required parameter missing (e.g. ageInMonths for horse)       |
| `UNREGISTERED_SPECIES`          | No resolver registered for the species                                |
| `AGE_BELOW_FORMULATION_MINIMUM` | Age < 4 months                                                        |
| `INSUFFICIENT_INFORMATION`      | Not enough info to resolve status                                     |
| `INVALID_STATUS_RESULT`         | Resolver produced an invalid status                                   |
| `MISSING_DEFINITIONS`           | Species definitions could not be loaded                               |
| `MALFORMED_DEFINITIONS`         | Species definitions are empty/malformed                               |
| `RESOLVER_ERROR`                | Species resolver threw an unexpected error                            |

When any of these occur, the nutrient requirements stage is **not** called.

## 4. Nutrient Requirements Resolution Stage

Calls `nutrientRequirement({ species, status, weightKg })` from the requirements module.

### Possible error codes from this stage:

| Code                        | Meaning                                     |
| --------------------------- | ------------------------------------------- |
| `UNREGISTERED_SPECIES`      | Species not in the RequirementsProvider     |
| `WEIGHT_NOT_FOUND`          | No weight key matching the animal's weight  |
| `STATUS_NOT_FOUND`          | No status ID matching within the weight key |
| `INVALID_REQUIREMENTS_DATA` | Malformed requirements data                 |
| `UNSUPPORTED_UNIT`          | Unit symbol not parseable by @vetwo/units   |
| `INVALID_QUANTITY`          | Non-finite quantity value                   |

## 5. Final Output Structure

### Success (`stage: "complete"`)

```typescript
interface NutrientWorkflowSuccess {
  readonly ok: true;
  readonly stage: 'complete';
  readonly species: string;
  readonly status: string;
  readonly weightKg: number | undefined;
  readonly requirements: ReadonlyMap<string, NutrientRequirementEntry>;
  readonly source: RequirementsSource;
  readonly warnings: ReadonlyArray<string>;
  readonly animalStatus: AnimalStatusResultSuccess;
}
```

### `NutrientRequirementEntry`

| Field         | Type                                     | Notes                                               |
| ------------- | ---------------------------------------- | --------------------------------------------------- |
| `key`         | `string`                                 | Original nutrient key (e.g. `"cp"`, `"ca"`)         |
| `value`       | `number`                                 | Original requirement amount, unchanged              |
| `unit`        | `string`                                 | Original unit symbol (e.g. `"g/day"`, `"Mcal/day"`) |
| `quantity`    | `Quantity` (`@vetwo/units`)              | Wraps value+unit, no conversion                     |
| `identity?`   | `NutrientKey` (`@vetwo/nutrition-units`) | Set when key matches known NutrientKey              |
| `basis?`      | `"asFed" \| "DM"`                        | Undefined when source does not specify              |
| `context?`    | `string`                                 | Always undefined (not inferred)                     |
| `targetUnit?` | `string`                                 | Canonical reporting unit from TargetUnitRegistry    |

### Error (`stage: "animalStatus" \| "nutrientRequirements"`)

```typescript
interface NutrientWorkflowError {
  readonly ok: false;
  readonly stage: 'animalStatus' | 'nutrientRequirements';
  readonly code: string;
  readonly message: string;
  readonly details: Record<string, unknown>;
}
```

## 6. Error Propagation

The workflow uses structured results (not exceptions) for all expected failures:

- **Animal Status stage failures**: Returned with `stage: "animalStatus"` and the original Animal Status error code
- **Nutrient Requirements stage failures**: Returned with `stage: "nutrientRequirements"` and the original Requirements error code
- The caller can identify which stage failed by checking `result.stage`
- No errors are silently converted into empty successful results

## 7. Species-Specific Behavior

| Species | Resolver                       | Weight Dimension         | Notes                                           |
| ------- | ------------------------------ | ------------------------ | ----------------------------------------------- |
| Horse   | Built-in (registered)          | Weight keys (200-700 kg) | Full status lifecycle (growing, adult, breeder) |
| Dairy   | Not registered (mock in tests) | Weight keys              | Energy units: ne_l, me; vitamins: vit_a, vit_d  |
| Beef    | Not registered (mock in tests) | Weight + daily_gain      | No status IDs; group-based requirements         |
| Goat    | Not registered (mock in tests) | Weight keys              |                                                 |
| Sheep   | Not registered (mock in tests) | Weight keys              |                                                 |
| Rabbit  | Not registered (mock in tests) | None (weightless)        | `weightKg: undefined` in output                 |
| Poultry | Not registered (mock in tests) | None                     | Empty placeholder                               |

Only Horse has a built-in resolver. Other species require mock resolvers for end-to-end testing.

## 8. Unit and Nutritional Metadata Handling

- **Units**: All nutrient values are wrapped in `@vetwo/units` `Quantity`. Original values and units are preserved unchanged. No implicit conversions occur.
- **Nutritional identity**: Matched against `@vetwo/nutrition-units` `NutrientKey` type at runtime. Unknown keys get `identity: undefined`.
- **Target unit**: Resolved from `TargetUnitRegistry` for known NutrientKeys. Reference only — no conversion.
- **Basis**: Preserved from source (`"asFed" \| "DM"` or `undefined`).
- **Context**: Always `undefined` — not present in source data, not inferred.

## 9. E2E Testing Strategy

Test file: `packages/core/test/requirements-workflow.test.ts` (21 tests)

### Test categories:

**A. Successful workflow — Horse (real resolver)** (3 tests)

- End-to-end resolution at 200 kg, adult_average
- Unit-aware Quantity wrapping for every nutrient
- Original values preserved without scaling

**B. Successful workflow — All seven species** (3 tests)

- Dairy with custom provider and mock resolver
- Rabbit weightless species (weightKg undefined)
- Species isolation (each species retrieves its own requirements)

**C. Animal Status failure scenarios** (6 tests)

- Missing required animal information
- Invalid weight
- Age below formulation minimum
- Unregistered species
- Nutrient requirements not called when status fails
- Missing ageInMonths for horse

**D. Nutrient Requirements failure scenarios** (3 tests)

- WEIGHT_NOT_FOUND for unavailable weight
- Correct stage identification (nutrientRequirements)
- UNREGISTERED_SPECIES for species without requirements data

**E. Species isolation** (2 tests)

- Horse reproductive states not exposed to other species
- Each species uses its own registered status resolver

**F. Determinism and repeatability** (2 tests)

- Identical results across repeated calls
- No state leakage between species

**G. Output contract completeness** (2 tests)

- All required fields present on success
- Error result includes stage and code

## 10. Example Usage

```typescript
import { resolveNutrientRequirements } from '@vetwo/feed-core/requirements';

// Example: 200 kg adult horse, maintained, average maintenance level
const result = resolveNutrientRequirements({
  species: 'horse',
  season: 'summer',
  weightKg: 200,
  ageInMonths: 36,
  productionCategory: 'maintained',
  maintenanceLevel: 'average',
});

if (result.ok && result.stage === 'complete') {
  console.log(`Species: ${result.species}`);
  console.log(`Status: ${result.status}`);
  console.log(`Weight: ${result.weightKg} kg`);

  const cp = result.requirements.get('cp');
  if (cp) {
    console.log(`Crude protein: ${cp.value} ${cp.unit}`);
    // Output: Crude protein: 252 g/day
  }

  const de = result.requirements.get('de');
  if (de) {
    console.log(`Digestible energy: ${de.value} ${de.unit}`);
    // Output: Digestible energy: 6.7 Mcal/day
  }

  // Source provenance
  console.log(`Source: ${result.source.file}`);
  console.log(`Data version: ${result.source.dataVersion}`);
} else {
  console.error(`Workflow failed at stage ${result.stage}: ${result.code}`);
  console.error(result.message);
}
```

## 11. Known Limitations and Future Work

1. **Only Horse has a built-in resolver**: Other species require mock resolvers for end-to-end testing. Production use of non-horse species requires resolver registration.
2. **Nutrient key naming mismatches**: Source data uses `"ne_l"`, `"vit_a"`, `"vit_d"` while `NutrientKey` uses `"nel"`, `"vitA"`, `"vitD"`. These do not receive `identity` or `targetUnit`.
3. **`context` field**: Always `undefined`. Ready to receive per-nutrient context if source data provides it.
4. **Package export**: The requirements module is exported via `./requirements` subpath, not the root `.` export.

## 12. Validation Results

| Gate                              | Result                |
| --------------------------------- | --------------------- |
| Core typecheck                    | Pass                  |
| Core build + declarations         | Pass                  |
| Core full test suite              | 524 passed (12 files) |
| E2E workflow tests                | 21 passed             |
| Resolver tests                    | 34 passed             |
| Nutrition-units integration tests | 28 passed             |
| `pnpm data:validate`              | Pass (7 species)      |
| `pnpm data:check`                 | Pass                  |
| Format check (prettier)           | Pass                  |
| Runtime ESM smoke test            | Pass                  |
