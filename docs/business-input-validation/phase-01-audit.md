# Phase 01 Audit — Business Input Validation

## 1. Baseline

Read and verified:

- `AGENTS.md`, `ROADMAP.md`
- `packages/core/calc/animal-status/` — engine, types, registry, horse resolver/schema/definitions, displayNames
- `packages/core/calc/requirements/` — resolver, provider, types, loader, errors
- `packages/core/calc/consumption/` — resolver, provider, calculator, types
- `packages/core/calc/validation/` — Zod schemas, business rules, error types
- `packages/core/calc/guided-feed/` — types
- `data/horse/` — feeds, feed-constraints, requirements, diet-proportion, display-names, consumption
- `docs/workflows/animal-status-exhaustive-test-matrix.md`
- `docs/data/animal-status-display-names/task-03-report.md`
- `docs/data/feed-display-names/task-02-report.md`

Git status was inspected before editing. All unrelated changes (feed-name and animal-status metadata migrations) are preserved.

## 2. End-to-End Flow

The canonical formulation workflow is:

1. **Animal input → `resolveAnimalStatus()`** (`packages/core/calc/animal-status/engine.ts`)
   - Validates generic input (species, season, weightKg)
   - Enforces minimum formulation age (4 months)
   - Delegates to registered species resolver (Horse built-in)
   - Returns resolved `statusId` + authoritative definition
2. **statusId + species + weightKg → `nutrientRequirement()`** (`packages/core/calc/requirements/resolver.ts`)
   - Looks up nutrient requirements for species/weight/status
   - Normalizes CP (kg) and Horse DE (Mcal/kg)
3. **species + statusId → `resolveConsumptionRange()`** (`packages/core/calc/consumption/resolver.ts`)
   - Returns total DFI consumption range (% body weight)
4. **range + weightKg → `calculateDailyFeedIntake()`** (`packages/core/calc/consumption/calculator.ts`)
   - Returns DFI in kg/day
5. **GuidedFeed** — uses diet proportions (`diet-proportion.json`) to split DFI into conc/hay quantities
6. **LP solver** — HiGHS integration via `packages/core/calc/main.ts` (`formulate()`)

## 3. Horse Status Parameter Matrix

Source of truth for status IDs: `packages/core/calc/animal-status/horse/definitions.ts` (`HORSE_STATUS_IDS`, loaded from `@vetwo/feed-data-horse/requirements.json`). 38 status IDs total.

Source of truth for parameter types/bounds: `packages/core/calc/animal-status/horse/schema.ts` (`HorseParameterSchema` + `HORSE_REQUIRED_PARAMETERS` / `HORSE_OPTIONAL_PARAMETERS`).

Source of truth for conditional/cross-field rules: `packages/core/calc/animal-status/horse/resolver.ts` (`resolveHorseStatus`, `validateCrossFieldConstraints`).

### Required parameter (all statuses)

| Parameter     | Type                  | Unit   | Notes                                                                                                                                     |
| ------------- | --------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `ageInMonths` | number (finite, >= 0) | months | Only formally required parameter (`HORSE_REQUIRED_PARAMETERS = ["ageInMonths"]`). Enforced minimum formulation age >= 4 by shared engine. |

### Optional parameters (all may be present; validity depends on status pathway)

| Parameter            | Type         | Unit / Enum                                              | Source-supported bounds                                                                                                          |
| -------------------- | ------------ | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `productionCategory` | enum         | "worker" \| "maintained" \| "breeder"                    | Required for adults (age > 24)                                                                                                   |
| `workIntensity`      | enum         | "light" \| "moderate" \| "heavy" \| "very_heavy"         | Required for workers; forbidden for maintained/breeder; forbidden for growing age 24; only light/moderate for ages 13-18 growing |
| `maintenanceLevel`   | enum         | "minimum" \| "average" \| "high"                         | Required for maintained adults; forbidden for worker/breeder/growing                                                             |
| `sex`                | enum         | "male" \| "female" \| "gelding"                          | Required to distinguish breeder pathways                                                                                         |
| `isBreeding`         | boolean      | —                                                        | Required for male breeders; forbidden for female/gelding                                                                         |
| `pregnantMonth`      | number (int) | 1–11                                                     | Required for pregnant female breeders; forbidden for males                                                                       |
| `lactatingMonth`     | number (int) | 1–6                                                      | Required for lactating female breeders; forbidden for males                                                                      |
| `breedingStatus`     | enum         | "breeding" \| "nonbreeding" \| "pregnant" \| "lactating" | Alternative to legacy fields; sex-restricted                                                                                     |
| `pregnancyMonth`     | number (int) | 1–11                                                     | Legacy alias for pregnantMonth; sex-restricted                                                                                   |
| `lactationMonth`     | number (int) | 1–6                                                      | Legacy alias for lactatingMonth; sex-restricted                                                                                  |
| `working`            | boolean      | —                                                        | Six-field contract; derives productionCategory for adults                                                                        |

### Per-status required parameters (conditional)

Derived from resolver logic and exhaustive test matrix:

**Growing (age <= 24):**

- `growing_4m` (age exactly 4): `ageInMonths` only
- `growing_6m` (age 5-6): `ageInMonths` only
- `growing_12m` (age 7-12): `ageInMonths` only
- `growing_18m_light` (age 13-18): `ageInMonths` + `workIntensity=light`
- `growing_18m_moderate` (age 13-18): `ageInMonths` + `workIntensity=moderate`
- `growing_24m` (age exactly 24): `ageInMonths` only; `workIntensity` forbidden
- `growing_24m_light` (age 19-23): `ageInMonths` + `workIntensity=light`
- `growing_24m_moderate` (age 19-23): `ageInMonths` + `workIntensity=moderate`
- `growing_24m_heavy` (age 19-23): `ageInMonths` + `workIntensity=heavy`
- `growing_24m_very_heavy` (age 19-23): `ageInMonths` + `workIntensity=very_heavy`
- `growing_18m`, `growing_24moderate`: data artifacts (base/typo) — not produced by resolver; validation should not require them as selectable outputs

**Adult Worker (age > 24, productionCategory=worker):**

- `working_light`, `working_moderate`, `working_heavy`, `working_very_heavy`: `ageInMonths` + `productionCategory=worker` + `workIntensity=<intensity>`

**Adult Maintained (age > 24, productionCategory=maintained):**

- `adult_minimum`: `ageInMonths` + `productionCategory=maintained` + `maintenanceLevel=minimum`
- `adult_average`: `ageInMonths` + `productionCategory=maintained` + `maintenanceLevel=average`
- `adult_high`: `ageInMonths` + `productionCategory=maintained` + `maintenanceLevel=high`

**Adult Breeder Male (age > 24, productionCategory=breeder, sex=male):**

- `stallions_nonbreeding`: `ageInMonths` + `productionCategory=breeder` + `sex=male` + `isBreeding=false`
- `stallions_breeding`: `ageInMonths` + `productionCategory=breeder` + `sex=male` + `isBreeding=true`

**Adult Breeder Female (age > 24, productionCategory=breeder, sex=female):**

- `pregnant_1m`..`pregnant_11m`: `ageInMonths` + `productionCategory=breeder` + `sex=female` + `pregnancyMonth=<1..11>`
- `lactating_1m`..`lactating_6m`: `ageInMonths` + `productionCategory=breeder` + `sex=female` + `lactationMonth=<1..6>`

### Cross-field constraints (from `validateCrossFieldConstraints`)

- Age <= 24 (growing): `productionCategory`, `maintenanceLevel`, `isBreeding`, `pregnantMonth`, `lactatingMonth`, `breedingStatus`, `pregnancyMonth`, `lactationMonth` all forbidden; `workIntensity` forbidden at exactly 24
- `productionCategory=worker`: `maintenanceLevel`, `isBreeding`, `pregnantMonth`, `lactatingMonth`, `breedingStatus`, `pregnancyMonth`, `lactationMonth`, `workIntensity` forbidden
- `productionCategory=maintained`: `workIntensity`, `isBreeding`, `pregnantMonth`, `lactatingMonth`, `breedingStatus`, `pregnancyMonth`, `lactationMonth` forbidden
- `productionCategory=breeder`, sex=male: `pregnantMonth`, `lactatingMonth`, `pregnancyMonth`, `lactationMonth`, `breedingStatus`(pregnant/lactating), `workIntensity`, `maintenanceLevel` forbidden; `isBreeding` required
- `productionCategory=breeder`, sex=female: `isBreeding`, `breedingStatus`(breeding/nonbreeding), `workIntensity`, `maintenanceLevel` forbidden; pregnantMonth XOR lactationMonth required
- `productionCategory=breeder`, sex=gelding: invalid (geldings cannot be breeders)
- Cannot be both pregnant and lactating simultaneously

### Parameter categories

| Category                            | Parameters                                                                                                                                                                                                                                                                                  |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Required to identify/resolve status | `ageInMonths` (always); `productionCategory` (adults); `workIntensity` (workers/growing 13-23); `maintenanceLevel` (maintained); `sex` (breeders); `isBreeding` (male breeders); `pregnancyMonth`/`pregnantMonth` (pregnant females); `lactationMonth`/`lactatingMonth` (lactating females) |
| Required by nutrient requirements   | `statusId` + `weightKg` + `species` (from `nutrientRequirement()` input)                                                                                                                                                                                                                    |
| Required by DFI                     | `species` + `statusId` (from `resolveConsumptionRange()`)                                                                                                                                                                                                                                   |
| Required only by later workflows    | feed selection, diet proportions (GuidedFeed), LP solver inputs                                                                                                                                                                                                                             |

## 4. Other Species Audit

| Species | Status representation                                   | Input parameters                      | Resolver availability        | Notes                               |
| ------- | ------------------------------------------------------- | ------------------------------------- | ---------------------------- | ----------------------------------- |
| Horse   | 38 explicit status IDs in requirements.json             | ageInMonths + category-specific       | Built-in resolver registered | Only species with built-in resolver |
| Rabbit  | status IDs in requirements.json (weightless)            | Unknown (mock resolver in E2E runner) | Mock only in E2E runner      | No built-in resolver                |
| Goat    | status IDs in requirements.json                         | Unknown                               | Mock only in E2E runner      | No built-in resolver                |
| Sheep   | status IDs in requirements.json                         | Unknown                               | Mock only in E2E runner      | No built-in resolver                |
| Dairy   | status IDs in requirements.json                         | Unknown                               | Mock only in E2E runner      | No built-in resolver                |
| Beef    | 0 explicit status IDs (group-based: `{group}_{weight}`) | Unknown                               | Mock only in E2E runner      | No status catalog                   |
| Poultry | 0 explicit status IDs (empty requirements)              | Unknown                               | Mock only in E2E runner      | Empty requirements                  |

All non-horse species lack built-in resolvers and explicit status catalogs in core. The common validation contract must support:

- Unknown species → explicit error
- Known species, implemented validation (Horse)
- Known species, not implemented (all others) → structured unsupported result
- Species with no selectable status IDs (Beef, Poultry) → explicit result

## 5. Feed Eligibility Dependencies (audit only, not implemented)

Canonical sources:

- Feed material IDs: `data/{species}/feeds.json` keys (e.g. `alfalfa_hay_early_bloom`, `oats_grain`)
- Species-specific availability: each species has its own `feeds.json`
- Feed classification types: `type` field on each feed entry (e.g. "roughage")
- `diet-proportion.json`: per-status `{conc, hay}` percentages

Existing mappings:

- `roughage` → hay group
- `energy`, `protein` → conc group

Intended future rule:

- `roughage` belongs to the `hay` group
- `energy` and `protein` belong to the `conc` group
- A group with canonical proportion of zero is disabled
- A positive proportion permits that group, subject to material existence

Missing/ambiguous classifications identified:

- Some feeds may lack a `type` field or have ambiguous types
- `diet-proportion.json` only exists for Horse; other species may lack it
- Never interpret missing proportions as zero; never invent proportions

## 6. Unresolved Rules

- No biological thresholds or scientific constraints beyond those explicitly in source
- Sheep `dm_percent: "% Body Weight"` unit blocks full sheep lookups (requirements audit)
- Rabbit DE basis ambiguous (requirements audit)
- Beef/Goat `cp`/`de` absent (requirements audit)
- Poultry requirements empty (requirements audit)
