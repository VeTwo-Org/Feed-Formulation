# Animal Status Architecture — Species-Agnostic Status Resolution

## 1. Problem Statement

The existing Animal Condition & Status implementation (`packages/core/calc/animal-condition/`)
is tightly coupled to horses:

- `species: 'horse'` is hardcoded in types, schemas, and resolver.
- Status identifiers (e.g. `growing_4m`, `pregnant_5m`, `stallions_breeding`) are horse-specific.
- Calculation rules (age <= 24 months → growing, worker/maintained/breeder categories) are horse-specific.
- The public function `resolveAnimalCondition` accepts only horse inputs.

There is one public resolution function and no mechanism to add other species without
modifying shared code.

## 2. Design Goals

1. **One unified public function**: `resolveAnimalStatus(input)` — species-agnostic entry point.
2. **Species-agnostic shared engine**: Contains no species-specific status IDs, calculation rules, or biological thresholds.
3. **Extensible resolver registry**: Species register their own resolver, parameter schema, and authoritative status definitions.
4. **Authoritative definitions**: Every resolved status ID is verified against the species' stored definitions (e.g. `requirements.json`).
5. **Standardized result contract**: All species return the same `success`/`error` shape.
6. **No silent defaults**: Missing or invalid parameters produce explicit errors.
7. **Shared minimum formulation age**: Animals younger than 4 months are rejected by the shared engine for every registered species before any species-specific resolver hook runs. The supplied age is never rounded or modified.
8. **Backward compatibility**: Existing `resolveAnimalCondition` exports remain available.

## 3. Shared Status Model (Species-Agnostic)

The shared domain contains only generic concepts. No species-specific identifiers or rules live here.

### 3.1 Core Types

| Concept            | Type                      | Notes                                    |
| ------------------ | ------------------------- | ---------------------------------------- |
| Species identifier | `string`                  | e.g. `"horse"`, `"rabbit"`, `"sheep"`    |
| Season             | `"summer" \| "winter"`    | Shared across all species                |
| Weight             | `number` (kg)             | Finite, positive                         |
| Parameters         | `Record<string, unknown>` | Species-specific key/value bag           |
| Status ID          | `string`                  | Calculated by species resolver           |
| Status definition  | `unknown`                 | Looked up from authoritative stored data |

### 3.2 Standardized Result Contract

**Success:**

```typescript
{
  success: true;
  species: string;
  statusId: string;
  statusDefinition: unknown;   // authoritative definition entry
  parametersUsed: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}
```

**Error:**

```typescript
{
  success: false;
  code: string;                // stable error code
  message: string;             // human-readable
  species?: string;            // when known
  field?: string;              // offending parameter, when applicable
  parameterDetails?: Record<string, unknown>;
}
```

### 3.3 Error Codes

| Code                            | Meaning                                               |
| ------------------------------- | ----------------------------------------------------- |
| `UNSUPPORTED_SPECIES`           | Species identifier is known but not registered        |
| `UNREGISTERED_SPECIES`          | Species has no registry entry at all                  |
| `MISSING_DEFINITIONS`           | Species has resolver but no authoritative definitions |
| `MALFORMED_DEFINITIONS`         | Definitions exist but are not usable                  |
| `INVALID_PARAMETERS`            | Parameter schema validation failed                    |
| `MISSING_REQUIRED_PARAMETER`    | A required parameter is absent                        |
| `INSUFFICIENT_INFORMATION`      | Inputs cannot determine a status                      |
| `AGE_BELOW_FORMULATION_MINIMUM` | Supplied age is below the 4-month formulation minimum |
| `INVALID_STATUS_RESULT`         | Resolver returned a status ID not in definitions      |
| `RESOLVER_ERROR`                | Species resolver threw an unexpected error            |

## 4. Species Resolver Registration Contract

Each species registers a configuration object:

```typescript
interface SpeciesResolverConfig {
  readonly species: string; // e.g. "horse"
  readonly parameterSchema: ZodSchema; // validates species-specific input
  readonly requiredParameters: readonly string[]; // parameter names that must be present
  readonly optionalParameters: readonly string[]; // parameter names that may be absent
  resolveStatusId(parameters: Record<string, unknown>): {
    statusId: string;
    metadata?: Record<string, unknown>;
  };
  loadDefinitions(): Record<string, unknown>; // statusId -> definition
}
```

### Registration Rules

- Explicit registration via `registry.register(config)`.
- Duplicate registration for the same species throws an error.
- No silent replacement of an existing resolver.
- `registry.get(species)` returns `undefined` for unregistered species.
- A species can be registered with definitions only (resolver returns a "not implemented" error) to distinguish "has data, no rules" from "no data at all".

### Built-in Species Registration and Bundling

The built-in horse resolver is registered explicitly, not through a bare
side-effect-only import:

- `packages/core/calc/animal-status/horse/index.ts` exports
  `registerHorseResolver()`, which calls
  `speciesResolverRegistry.register(horseResolverConfig)`.
- `packages/core/calc/animal-status/index.ts` imports and calls
  `registerHorseResolver()` during public API module initialization.
- Scripts and tests import the public Animal Status API rather than relying on
  direct imports of the horse module for registration.

This keeps `sideEffects: false` in `packages/core/package.json` accurate and
safe for tree-shaking while ensuring that importing the public Animal Status API
registers the horse resolver in production bundles. Duplicate registration is
still rejected by the registry.

## 5. Resolution Pipeline (Shared Engine)

`resolveAnimalStatus(input)` performs these steps in order:

1. **Validate generic input** — `species`, `season`, `weightKg` must be present and valid.
   1b. **Validate six-field contract fields** — when `age` is supplied, validate `age` (non-negative finite), `sex`, and `working`.
2. **Lookup species registration** — reject unregistered/unsupported species.
   2b. **Normalize parameters and enforce minimum age** — map `age` → `ageInMonths`, then reject any registered species with `0 <= ageInMonths < 4` using `AGE_BELOW_FORMULATION_MINIMUM`. This runs before `loadDefinitions()` and `resolveStatusId()`, so rejected inputs never reach species-specific resolver hooks and never receive a status. Ages are compared exactly (no rounding).
3. **Lookup authoritative definitions** — reject missing or malformed definitions.
4. **Validate species-specific parameters** — use the species' Zod schema.
5. **Delegate to species resolver** — `resolveStatusId(parameters)` returns a candidate `statusId`.
6. **Verify result against definitions** — reject if `statusId` is not in the species' definitions.
7. **Return standardized result** — success or error contract.

The engine never knows horse-specific, sheep-specific, or any other species-specific rules. The only shared biological threshold is the formulation eligibility minimum age of 4 months, applied uniformly to all registered species.

## 6. Authoritative Status Definition Storage

Status definitions live in the existing generated data packages:

| Species      | Package                    | Definitions File    | Structure                                  |
| ------------ | -------------------------- | ------------------- | ------------------------------------------ |
| Horse        | `@vetwo/feed-data-horse`   | `requirements.json` | Weight → statusId → nutrients              |
| Rabbit       | `@vetwo/feed-data-rabbit`  | `requirements.json` | statusId → nutrients                       |
| Goat         | `@vetwo/feed-data-goat`    | `requirements.json` | Category → subcategory → nutrients         |
| Sheep        | `@vetwo/feed-data-sheep`   | `requirements.json` | Category → stage → weight → nutrients      |
| Dairy cattle | `@vetwo/feed-data-dairy`   | `requirements.json` | Category → weight → nutrients              |
| Beef cattle  | `@vetwo/feed-data-beef`    | `requirements.json` | Category → requirements → weight → entries |
| Poultry      | `@vetwo/feed-data-poultry` | `requirements.json` | Empty `{}` — no definitions                |

Definitions are loaded from the actual JSON files, never hardcoded in the engine.

## 7. Species Readiness Matrix

| Species      | Definitions             | Resolver Rules | Required Parameters                                                                                                    | Status                     |
| ------------ | ----------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| Horse        | Yes (requirements.json) | Yes (migrated) | species, season, weightKg, ageInMonths, (+ productionType, workIntensity, maintenanceLevel, sex, breedingStatus, etc.) | **Implemented**            |
| Rabbit       | Yes (requirements.json) | No             | —                                                                                                                      | Pending (definitions only) |
| Goat         | Yes (requirements.json) | No             | —                                                                                                                      | Pending (definitions only) |
| Sheep        | Yes (requirements.json) | No             | —                                                                                                                      | Pending (definitions only) |
| Dairy cattle | Yes (requirements.json) | No             | —                                                                                                                      | Pending (definitions only) |
| Beef cattle  | Yes (requirements.json) | No             | —                                                                                                                      | Pending (definitions only) |
| Poultry      | No (empty `{}`)         | No             | —                                                                                                                      | Pending (no definitions)   |

Only horse has both authoritative definitions AND approved calculation rules. All other species have definitions (except poultry) but no approved status calculation rules. They must not be registered as fully supported resolvers.

## 8. Migration Strategy

### 8.1 Existing `animal-condition` module

Preserved as a backward-compatibility layer. All existing exports (`resolveAnimalCondition`, type guards, schemas, error class) continue to work unchanged. Existing tests continue to pass.

### 8.2 New `animal-status` module

The species-agnostic replacement. Exposes `resolveAnimalStatus(input)` as the single public function.

### 8.3 Consumer migration

- `scripts/animal-condition-tui.ts` — migrated to use `resolveAnimalStatus` for the horse species.
- `packages/core/test/animal-condition.test.ts` — kept unchanged (tests old API).
- `packages/core/test/animal-status.test.ts` — new tests for the generic engine.

### 8.4 Breaking changes

None to the public API of `@vetwo/feed-core`. The old `resolveAnimalCondition` remains exported. The new `resolveAnimalStatus` is additive.

## 9. Extensibility

To add a new species:

1. Create `packages/core/calc/animal-status/<species>/resolver.ts` implementing `SpeciesResolver`.
2. Create `packages/core/calc/animal-status/<species>/schema.ts` with a Zod parameter schema.
3. Create `packages/core/calc/animal-status/<species>/definitions.ts` loading from the species' `requirements.json`.
4. Register in the registry via `registry.register(config)`.
5. If it is a built-in species, expose an explicit registration function from the species module and invoke it from the public API entry instead of relying on a bare side-effect-only import.
6. Add tests proving the species resolves through `resolveAnimalStatus`.

The shared engine requires no modification when adding a species.

## 10. Unresolved Domain Decisions

- Non-horse species status calculation rules (age/weight/sex → status ID mappings) are not yet approved. These must come from domain experts.
- The exact mapping from a resolved `statusId` to nutritional requirements (for LP formulation) is handled separately by the existing engine and is not part of this task.
- Poultry has empty `requirements.json` — no definitions exist to register.
