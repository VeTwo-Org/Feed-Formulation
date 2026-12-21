# Animal Status — Domain Model

## Overview

This document describes the complete domain model for the Animal Status Resolver, including the input parameter model, decision workflow, status inventory, and all additional parameters required to reach every supported Horse status.

## Input Parameter Model

### Core Parameters (always required)

| Parameter     | Type                   | Description        | Constraints                                                                    |
| ------------- | ---------------------- | ------------------ | ------------------------------------------------------------------------------ |
| `species`     | string                 | Species identifier | Must be registered in species resolver registry                                |
| `season`      | `'summer' \| 'winter'` | Season             | Exactly one of the two values                                                  |
| `weightKg`    | number                 | Body weight in kg  | Finite, > 0                                                                    |
| `ageInMonths` | number                 | Age in months      | Finite, >= 0; must be >= 4 for formulation eligibility (strict, never rounded) |

### Pathway-Specific Parameters

#### Growing Pathway (age <= 24 months)

| Parameter       | Type                                               | Required When | Description                              |
| --------------- | -------------------------------------------------- | ------------- | ---------------------------------------- |
| `workIntensity` | `'light' \| 'moderate'`                            | Ages 13–18    | Work intensity for young growing animals |
| `workIntensity` | `'light' \| 'moderate' \| 'heavy' \| 'very_heavy'` | Ages 19–23    | Work intensity for older growing animals |

Age exactly 24 months: no additional parameters required (`growing_24m`).
Age 4–12 months: no additional parameters required. Animals younger than 4 months are rejected before pathway resolution.

#### Adult Pathway (age > 24 months)

| Parameter            | Type                                               | Required When                                  | Description                             |
| -------------------- | -------------------------------------------------- | ---------------------------------------------- | --------------------------------------- |
| `productionCategory` | `'worker' \| 'maintained' \| 'breeder'`            | All adults                                     | Production category classification      |
| `workIntensity`      | `'light' \| 'moderate' \| 'heavy' \| 'very_heavy'` | `productionCategory='worker'`                  | Work intensity for working adults       |
| `maintenanceLevel`   | `'minimum' \| 'average' \| 'high'`                 | `productionCategory='maintained'`              | Maintenance level for maintained adults |
| `sex`                | `'male' \| 'female'`                               | `productionCategory='breeder'`                 | Animal sex for breeder classification   |
| `isBreeding`         | boolean                                            | `productionCategory='breeder'`, `sex='male'`   | Whether male is breeding                |
| `pregnancyMonth`     | integer 1–11                                       | `productionCategory='breeder'`, `sex='female'` | Pregnancy month for pregnant females    |
| `lactationMonth`     | integer 1–6                                        | `productionCategory='breeder'`, `sex='female'` | Lactation month for lactating females   |

## Decision Workflow

```
1. Validate generic inputs (species, season, weightKg)
2. Validate six-field contract fields when present (age, sex, working)
3. Look up species resolver in registry
4. Normalize age to ageInMonths
5. Enforce shared minimum formulation age: reject 0 <= ageInMonths < 4
   with AGE_BELOW_FORMULATION_MINIMUM before any species resolver hook runs
6. Load authoritative status definitions
7. Validate species-specific parameters against schema
8. Run cross-field validation (no contradictory combinations)
9. Classify by age: growing (<=24) vs adult (>24)
10. Dispatch to pathway-specific resolver
11. Verify calculated statusId exists in definitions
12. Return standardized result
```

### Growing Pathway (age <= 24)

| Age Range         | Required Params                                      | Status ID                                    |
| ----------------- | ---------------------------------------------------- | -------------------------------------------- |
| Exactly 4 months  | none                                                 | `growing_4m`                                 |
| 5–6 months        | none                                                 | `growing_6m`                                 |
| 7–12 months       | none                                                 | `growing_12m`                                |
| 13–18 months      | `workIntensity` (light\|moderate)                    | `growing_18m_light` / `growing_18m_moderate` |
| 19–23 months      | `workIntensity` (light\|moderate\|heavy\|very_heavy) | `growing_24m_*`                              |
| Exactly 24 months | none (workIntensity rejected)                        | `growing_24m`                                |

### Adult Worker Pathway (age > 24, productionCategory='worker')

| workIntensity | Status ID            |
| ------------- | -------------------- |
| `light`       | `working_light`      |
| `moderate`    | `working_moderate`   |
| `heavy`       | `working_heavy`      |
| `very_heavy`  | `working_very_heavy` |

### Adult Maintained Pathway (age > 24, productionCategory='maintained')

| maintenanceLevel | Status ID       |
| ---------------- | --------------- |
| `minimum`        | `adult_minimum` |
| `average`        | `adult_average` |
| `high`           | `adult_high`    |

### Adult Breeder Pathway (age > 24, productionCategory='breeder')

#### Male (`sex='male'`)

| isBreeding | Status ID               |
| ---------- | ----------------------- |
| `true`     | `stallions_breeding`    |
| `false`    | `stallions_nonbreeding` |

#### Female (`sex='female'`)

| Reproductive State | Required Param          | Status ID            |
| ------------------ | ----------------------- | -------------------- |
| Pregnant           | `pregnancyMonth` (1–11) | `pregnant_{month}m`  |
| Lactating          | `lactationMonth` (1–6)  | `lactating_{month}m` |

## Error Model

| Error Code                      | Meaning                                                                      |
| ------------------------------- | ---------------------------------------------------------------------------- |
| `INVALID_PARAMETERS`            | Parameter schema validation failed                                           |
| `MISSING_REQUIRED_PARAMETER`    | Required parameter absent                                                    |
| `INSUFFICIENT_INFORMATION`      | Cannot determine status from available inputs                                |
| `AGE_BELOW_FORMULATION_MINIMUM` | Supplied age is below the 4-month formulation minimum; no status is assigned |
| `INVALID_STATUS_RESULT`         | Calculated status not in definitions or contradictory fields                 |
| `UNREGISTERED_SPECIES`          | No resolver registered for species                                           |
| `MISSING_DEFINITIONS`           | Species has no authoritative definitions                                     |
| `MALFORMED_DEFINITIONS`         | Definitions are empty or malformed                                           |
| `RESOLVER_ERROR`                | Species resolver threw unexpected error                                      |

## Status Inventory (Horse)

Total: 38 status identifiers from `packages/feed-data-horse/requirements.json`

### Reachable (36)

All reachable through valid input parameters via `resolveAnimalStatus()`.

### Unreachable (2)

| Status ID            | Reason                                                                             |
| -------------------- | ---------------------------------------------------------------------------------- |
| `growing_18m`        | No code path produces bare `growing_18m` without workIntensity suffix              |
| `growing_24moderate` | Typo in definitions (missing underscore). Resolver produces `growing_24m_moderate` |

## Species Support

| Species | Definitions             | Resolver Rules | Status               |
| ------- | ----------------------- | -------------- | -------------------- |
| Horse   | Yes (requirements.json) | Yes (complete) | Fully supported      |
| Cattle  | Yes                     | No             | UNREGISTERED_SPECIES |
| Sheep   | Yes                     | No             | UNREGISTERED_SPECIES |
| Goat    | Yes                     | No             | UNREGISTERED_SPECIES |
| Rabbit  | Yes                     | No             | UNREGISTERED_SPECIES |
| Poultry | No (empty)              | No             | UNREGISTERED_SPECIES |

Only horse has both authoritative definitions AND approved calculation rules.

## Files

- `packages/core/calc/animal-status/types.ts` — Shared types, result contract, error codes, `MINIMUM_FORMULATION_AGE_MONTHS`
- `packages/core/calc/animal-status/engine.ts` — Species-agnostic resolution pipeline
- `packages/core/calc/animal-status/registry.ts` — Species resolver registry
- `packages/core/calc/animal-status/index.ts` — Public API exports
- `packages/core/calc/animal-status/horse/schema.ts` — Horse parameter schema
- `packages/core/calc/animal-status/horse/resolver.ts` — Horse status calculation rules
- `packages/core/calc/animal-status/horse/definitions.ts` — Horse authoritative definitions
- `packages/core/scripts/animal-status-e2e-runner.ts` — Exhaustive E2E test runner
- `packages/core/test/animal-status-e2e-runner.test.ts` — E2E runner automated tests
