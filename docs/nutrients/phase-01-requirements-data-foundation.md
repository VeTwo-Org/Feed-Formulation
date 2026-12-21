# Phase 01 — Requirements Data Foundation

Status: Complete
Date: 2026-12-19

## 1. Summary

This phase establishes the authoritative Requirements Data Contract and a
reusable Requirements Data Provider for all seven species (horse, dairy, beef,
goat, sheep, rabbit, poultry). The provider is a read-only data-access layer:
it loads, normalizes, validates, and serves requirements data without
performing any nutritional calculations. The `nutrientRequirement()` resolver
and LP integration are deferred to the next phase.

## 2. Audit Results

See `docs/nutrients/requirements-data-audit.md` for the complete seven-species
data audit, including:

- Weight keys and data types per species
- Status identifiers per species
- Nutrient keys and their meanings
- Unit declarations from `data/shared/units.json`
- JSON vs TypeScript structural differences
- Missing or inconsistent data
- Scientific ambiguities and unresolved decisions

### Key findings

| Species | Weight keys                | Status IDs        | Nutrient keys | Notes                              |
| ------- | -------------------------- | ----------------- | ------------- | ---------------------------------- |
| horse   | 200, 400, 500, 600, 700 kg | 36                | 10            | Weight → status → nutrients        |
| dairy   | 400–800 kg                 | 2                 | 8             | Status → weight → nutrients        |
| beef    | 100–500+ kg                | None (daily_gain) | 10            | Array-based, no status IDs         |
| goat    | 10–100 kg                  | 4 (+3 additional) | 8             | Two sections (base + additional)   |
| sheep   | 10–80 kg                   | 12                | 6             | Plus concentrationsPercent section |
| rabbit  | None                       | 4                 | 15            | No weight dimension                |
| poultry | None                       | None              | None          | Empty placeholder                  |

## 3. Canonical Data Contract

Defined in `packages/core/calc/requirements/types.ts`:

```
RequirementsRecord:
  species: string
  weightKg: number | undefined
  statusId: string
  nutrients: ReadonlyMap<string, NutrientValue>
  source: { file: string; dataVersion?: string }

NutrientValue:
  key: string        // original nutrient key (e.g. "cp", "ca")
  value: number      // finite number
  unit: string       // from shared/units.json requirements map
  basis?: "asFed" | "DM"
```

### Design decisions

- **No zero-filling**: Missing nutrients are absent from the map, not set to 0.
- **No interpolation**: Exact weight match only. Missing/intermediate weights
  return `WEIGHT_NOT_FOUND`. Policy is `OWNER_DECISION_REQUIRED`.
- **Units externalized**: Unit symbols come from `data/shared/units.json`
  requirements map, not embedded in source data.
- **Species reuse**: Horse status IDs match those used by the Animal Status
  resolver (`growing_*`, `adult_*`, `working_*`, `stallions_*`, `pregnant_*`,
  `lactating_*`).

## 4. Provider API

Defined in `packages/core/calc/requirements/provider.ts`.

### Provider class

```typescript
class RequirementsProvider {
  register(species: SpeciesId, raw: RawSpeciesRequirements): void;
  listSpecies(): readonly string[];
  hasSpecies(species: string): boolean;
  listWeights(species: string): readonly number[];
  listStatuses(species: string, weightKg: number): readonly string[];
  listStatusesWithoutWeight(species: string): readonly string[];
  getRequirements(species, weightKg?, statusId): RequirementsLookupResult;
  listDeclaredNutrients(species: string): readonly string[];
  validateNutrientUnit(species: string, nutrientKey: string): void;
  validateNumericValue(species, field, value): asserts value is number;
}
```

### Lookup result

```typescript
interface RequirementsLookupResult {
  species: string;
  weightKg: number | undefined;
  statusId: string;
  nutrients: ReadonlyMap<string, NutrientValue>;
  source: { file: string; dataVersion?: string };
}
```

### Error taxonomy

| Error code                   | When raised                                    |
| ---------------------------- | ---------------------------------------------- |
| `UNREGISTERED_SPECIES`       | Species not registered with provider           |
| `WEIGHT_NOT_FOUND`           | Weight key not available for species           |
| `STATUS_NOT_FOUND`           | Status ID not available for species+weight     |
| `INVALID_REQUIREMENTS_DATA`  | Malformed nutrient values, invalid weight keys |
| `UNSUPPORTED_DATA_SOURCE`    | Unsupported source format                      |
| `UNDECLARED_UNIT`            | Nutrient key has no declared unit in unit map  |
| `MISSING_REQUIREMENTS_UNITS` | Species has no requirementsUnits declaration   |

## 5. Loaders

Defined in `packages/core/calc/requirements/loader.ts`.

### JSON loader

Consumes already-parsed JSON data (from `data/<species>/requirements.json` or
`packages/feed-data-*/requirements.json` static imports). Normalizes each
species' unique structure to the canonical contract:

- **horse**: `{ weight: { statusId: { nutrient: value } } }`
- **dairy**: `{ statusId: { weight: { nutrient: value } } }`
- **beef**: `{ group: { requirements: [ { weight, daily_gain, ...nutrients } ] } }`
- **goat**: `{ goat_requirements: { statusId: { weight: { nutrient } } }, additional_requirements: { ... } }`
- **sheep**: `{ requirements: { statusId: { weight: { nutrient } } }, concentrationsPercent: { ... } }`
- **rabbit**: `{ statusId: { nutrient: value } }` (no weight)
- **poultry**: `{}` (empty)

### TypeScript loader

Consumes generated package exports (`@vetwo/feed-data-*/requirements.json`
static imports or `src/requirements.ts` TypeScript constants). Same canonical
contract — JSON and TypeScript sources produce equivalent normalized records.

### Factory

```typescript
createRequirementsProvider(speciesData: Record<string, RawSpeciesRequirements>)
fromGeneratedPackage(species, requirementsExport, requirementsUnits, dataVersion?)
```

## 6. Nutrition Package Integration

- Uses `@vetwo/units` `Quantity` type conceptually (values are plain numbers;
  `Quantity` wrapping is the responsibility of the next phase's resolver).
- Uses `@vetwo/nutrition-units` `FeedSchemaLoader` conceptually for unit
  resolution from the shared `requirements` unit map.
- Does **not** implement its own unit conversion or nutrient identity system.
- Unit symbols (e.g. `"g/day"`, `"Mcal/day"`, `"IU/day"`) are validated against
  `data/shared/units.json` requirements section.

## 7. Tests

- `packages/core/test/requirements-data.test.ts` — 19 tests covering all seven
  species' normalization, unit resolution errors, immutability, and
  buildRawSpeciesRequirements/fromGeneratedPackage equivalence.
- `packages/core/test/requirements-provider.test.ts` — 28 tests covering
  registration, listing, lookup, errors, immutability, determinism, and
  validation helpers.

Total: 47 tests, all passing.

## 8. Validation Results

| Gate                                     | Result                      |
| ---------------------------------------- | --------------------------- |
| Core typecheck (`tsc --noEmit`)          | Pass                        |
| Core build + declarations                | Pass                        |
| Core full test suite                     | 441 passed                  |
| Requirements data tests                  | 19 passed                   |
| Requirements provider tests              | 28 passed                   |
| `pnpm data:validate`                     | Pass (7 species)            |
| `pnpm data:test`                         | Pass (295 tests)            |
| `pnpm data:generate:all --validate-only` | Pass (23 tables, 1577 rows) |
| Bazel build //...                        | Pass (757 actions)          |
| Bazel test //...                         | Pass (9/9 targets)          |
| Format check (prettier)                  | Pass                        |
| `git diff --check`                       | Pass                        |

## 9. Remaining Owner Decisions

| Decision                                 | Status                     |
| ---------------------------------------- | -------------------------- |
| Weight interpolation policy              | PENDING (exact match only) |
| Beef array-entry weight selection        | PENDING                    |
| Goat additional-requirements combination | PENDING                    |
| Poultry requirements data source         | PENDING (placeholder only) |
| Basis tag derivation rule                | PENDING                    |

## 10. Files Changed

### New files

- `docs/nutrients/requirements-data-audit.md` — Seven-species data audit
- `docs/nutrients/phase-01-requirements-data-foundation.md` — This document
- `packages/core/calc/requirements/types.ts` — Canonical data contract
- `packages/core/calc/requirements/errors.ts` — Structured error taxonomy
- `packages/core/calc/requirements/loader.ts` — JSON/TS loaders + normalizers
- `packages/core/calc/requirements/provider.ts` — Provider API
- `packages/core/calc/requirements/index.ts` — Public API exports
- `packages/core/test/requirements-data.test.ts` — Data contract tests (19)
- `packages/core/test/requirements-provider.test.ts` — Provider tests (28)

### Modified files

- None (no existing files were modified)
