# Animal Condition & Status

## Overview

The Animal Condition & Status module (`@vetwo/feed-core`) provides deterministic
resolution of an animal's physiological and production status for feed
formulation. It supports two input modes — **manual** and **automatic** — and
resolves status strings from the canonical data source
(`packages/feed-data-horse/requirements.json`) into a type-safe discriminated
union.

> **Formulation eligibility note:** The unified species-agnostic resolver
> (`resolveAnimalStatus` in `calc/animal-status/`) enforces a strict minimum age
> of 4 months for all registered species. Animals younger than 4 months are
> rejected with `AGE_BELOW_FORMULATION_MINIMUM` and receive no status. This
> legacy `animal-condition` module is preserved unchanged for backward
> compatibility. See `docs/workflows/animal-status-architecture.md`.

## Location

```
packages/core/calc/animal-condition/
  types.ts        — Type definitions, discriminated unions, error classes
  schema.ts       — Zod validation schemas (shape + type checks)
  resolver.ts     — Deterministic resolution pipeline
  index.ts        — Public API exports
```

## Input Modes

### Manual Mode

The caller supplies a complete status string directly. No age or production
category is required. The status string is validated against the known set of
condition strings from `requirements.json`.

```typescript
resolveAnimalCondition({
  mode: "manual",
  season: "summer",
  status: "pregnant_8m",
  weightKg: 550,
});
```

### Automatic Mode

The caller supplies `ageInMonths` and optional production hints. The resolver
deterministically derives the status string — the caller must **not** manually
construct or guess the final status identifier.

Classification priority (exact decision order):

1. **Validate base input** — species, ageMonths, sex, weightKg, season
2. **Validate age** — age <= 24 months → growing; age > 24 → adult
3. **Growing** (age <= 24) — resolve growing status
4. **Adult** (age > 24) — validate sex, then production category
   - **worker** → requires `workIntensity`
   - **maintained** → requires `maintenanceLevel`
   - **breeder** → requires `sex`, then `breedingStatus` or legacy fields

| Age (months) | Classification                                                              |
| ------------ | --------------------------------------------------------------------------- |
| 0–4          | `growing_4m`                                                                |
| 5–6          | `growing_6m`                                                                |
| 7–12         | `growing_12m`                                                               |
| 13–18        | `growing_18m[_light\|_moderate]` (needs workIntensity)                      |
| 19–23        | `growing_24m[_light\|_moderate\|_heavy\|_very_heavy]` (needs workIntensity) |
| 24           | `growing_24m`                                                               |
| > 24         | Adult (worker / maintained / breeder)                                       |

Age exactly 24 months **is** classified as growing. Only ages strictly greater
than 24 proceed to adult classification.

## Automatic Input Contract

```typescript
interface AutomaticConditionInput {
  mode: "automatic";
  season: "summer" | "winter";
  weightKg: number; // kg, finite, positive
  species: "horse";
  ageInMonths: number; // >= 0

  // Adult-only (age > 24)
  productionCategory?: "worker" | "maintained" | "breeder";

  // worker
  workIntensity?: "light" | "moderate" | "heavy" | "very_heavy";

  // maintained
  maintenanceLevel?: "minimum" | "average" | "high";

  // breeder
  sex?: "male" | "female" | "gelding";

  // Legacy fields
  isBreeding?: boolean; // male breeder only
  pregnantMonth?: number; // 1-11, female breeder only
  lactatingMonth?: number; // 1-6, female breeder only

  // Unified breeding status (spec extension)
  breedingStatus?: "breeding" | "nonbreeding" | "pregnant" | "lactating";
  pregnancyMonth?: number; // 1-11, female breeder only (alias)
  lactationMonth?: number; // 1-6, female breeder only (alias)
}
```

### Breeder classification (horse-specific only)

**Male horse** — `breedingStatus` maps to stallion status:

| `breedingStatus` | Final status            |
| ---------------- | ----------------------- |
| `nonbreeding`    | `stallions_nonbreeding` |
| `breeding`       | `stallions_breeding`    |

Rejects: `pregnant`, `lactating`, any pregnancy month, any lactation month.

**Female horse** — `breedingStatus` maps to reproductive status:

| `breedingStatus` | Required field          | Final status   |
| ---------------- | ----------------------- | -------------- |
| `pregnant`       | `pregnancyMonth` (1–11) | `pregnant_Nm`  |
| `lactating`      | `lactationMonth` (1–6)  | `lactating_Nm` |

Rejects: `breeding`, `nonbreeding`, any stallion status.

## Worker Classification (adult > 24 months)

| `workIntensity` | Final status         |
| --------------- | -------------------- |
| `light`         | `working_light`      |
| `moderate`      | `working_moderate`   |
| `heavy`         | `working_heavy`      |
| `very_heavy`    | `working_very_heavy` |

Rejects: missing intensity, breeding fields, maintenance fields.

## Maintained Classification (adult > 24 months)

| `maintenanceLevel` | Final status    |
| ------------------ | --------------- |
| `minimum`          | `adult_minimum` |
| `average`          | `adult_average` |
| `high`             | `adult_high`    |

Rejects: missing level, work intensity, breeding information.

## Output Contract

`resolveAnimalCondition` returns `{ ok: true, output }` or `{ ok: false, error }`.

The output includes:

- `species`: always `"horse"`
- `inputMode`: `"manual"` or `"automatic"`
- `season`: `"summer"` or `"winter"`
- `weightKg`: body weight in kg (preserved as-is)
- `ageInMonths`: present only for automatic mode
- `condition`: a discriminated union — one of `GrowingCondition`,
  `WorkingCondition`, `MaintainedCondition`, `StallionCondition`,
  `BreedingStallionCondition`, `PregnantCondition`, `LactatingCondition`

## Error Handling

All validation failures return `AnimalConditionError` with structured `issues`
(`{ field, code, message }`). Errors are never thrown from the public API;
they are returned as `ok: false` results.

Common error codes:

| Code                                                                                      | Meaning                                         |
| ----------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `MISSING_WORK_INTENSITY`                                                                  | growing 13–23m or worker without workIntensity  |
| `MISSING_MAINTENANCE_LEVEL`                                                               | maintained without maintenanceLevel             |
| `MISSING_IS_BREEDING`                                                                     | male breeder without isBreeding                 |
| `MISSING_REPRODUCTIVE_STATE`                                                              | female breeder without pregnant/lactating month |
| `MISSING_PRODUCTION_CATEGORY`                                                             | adult (>24m) without productionCategory         |
| `INVALID_REPRODUCTIVE_STATUS_FOR_SEX`                                                     | sex/status contradiction (e.g. pregnant male)   |
| `INVALID_FIELD_FOR_GROWING_ANIMAL`                                                        | adult-only field set for age <= 24m             |
| `INVALID_FIELD_FOR_WORKER` / `INVALID_FIELD_FOR_MAINTAINED` / `INVALID_FIELD_FOR_BREEDER` | contradictory fields                            |
| `INVALID_FIELD_FOR_MALE` / `INVALID_FIELD_FOR_FEMALE`                                     | sex-incompatible fields                         |
| `INVALID_SEX_FOR_BREEDER`                                                                 | gelding as breeder                              |
| `CONFLICTING_BREEDING_STATUS`                                                             | breedingStatus conflicts with legacy fields     |
| `CONFLICTING_REPRODUCTIVE_STATE`                                                          | both pregnant and lactating                     |
| `UNRESOLVED_CLASSIFICATION`                                                               | growing age stage without required intensity    |

## Validation Architecture

- **Schema layer** (`schema.ts`): Zod validates shape, types, and ranges.
- **Resolver layer** (`resolver.ts`): Validates cross-field business rules
  (e.g. male cannot have `pregnantMonth`, age <= 24 cannot have
  `productionCategory`, gelding cannot be breeder).
- **Type layer** (`types.ts`): Discriminated unions make contradictory states
  unrepresentable at the type level.

## Species Restrictions

Reproductive classification (stallion/pregnant/lactating) is horse-specific.
Non-horse species in automatic mode are rejected.

## Tests

Run from `packages/core/`:

```
npx vitest run
```

Tests cover season, weight, age boundaries (0, 4, 6, 12, 18, 24, 24.01, 25),
growing, worker, maintained, breeder, breedingStatus, manual input, output
contract, conflict policy, and base validation.
