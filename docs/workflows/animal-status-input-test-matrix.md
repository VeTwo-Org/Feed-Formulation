# Animal Status — Input Test Matrix

## Six-Field Input Contract

Every test in this suite provides ONLY the six approved input fields:

| Field      | Type                   | Description                             |
| ---------- | ---------------------- | --------------------------------------- |
| `age`      | number                 | Age in months                           |
| `sex`      | `'male' \| 'female'`   | Animal sex                              |
| `season`   | `'summer' \| 'winter'` | Season                                  |
| `weightKg` | number                 | Weight in kilograms (> 0)               |
| `species`  | string                 | Species identifier (must be registered) |
| `working`  | boolean                | Whether the animal is working           |

The caller must NOT provide:

- `statusId`, `status`, `productionType`
- `maintenanceLevel`, `workIntensity`
- `breedingStatus`, `pregnancyMonth`, `lactationMonth`
- Any other manually derived status field

The resolver derives the appropriate status from the six approved inputs and the species-specific rules.

## Decision Flow

```
1. Validate generic inputs (species, season, weightKg)
2. Validate six-field contract (age, sex, working)
3. Look up registered species resolver
4. Map age → ageInMonths (six-field → internal)
5. Reject ages below 4 months (AGE_BELOW_FORMULATION_MINIMUM, no status;
   shared across all registered species before species resolver hooks)
6. Load authoritative species definitions
7. Derive productionCategory from working (adults only)
8. Apply species-specific age rules
9. Verify calculated statusId exists in definitions
10. Return standardized result
```

## Species Coverage

| Species | Registered | Resolver                    | Definitions                                | Notes                          |
| ------- | ---------- | --------------------------- | ------------------------------------------ | ------------------------------ |
| horse   | Yes        | `calc/animal-status/horse/` | `@vetwo/feed-data-horse/requirements.json` | Only registered species        |
| cattle  | No         | None                        | None                                       | Returns `UNREGISTERED_SPECIES` |
| sheep   | No         | None                        | None                                       | Returns `UNREGISTERED_SPECIES` |
| goat    | No         | None                        | None                                       | Returns `UNREGISTERED_SPECIES` |
| rabbit  | No         | None                        | None                                       | Returns `UNREGISTERED_SPECIES` |
| poultry | No         | None                        | None                                       | Returns `UNREGISTERED_SPECIES` |

Only **horse** is currently registered. All other species return `UNREGISTERED_SPECIES` — no horse rules or definitions are applied to other species.

## Tested Scenarios

### Generic Validation (6-field contract)

| Test Case                   | Input                              | Expected Error Code          |
| --------------------------- | ---------------------------------- | ---------------------------- |
| Missing species             | `species: undefined`               | `INVALID_PARAMETERS`         |
| Empty species string        | `species: ''`                      | `INVALID_PARAMETERS`         |
| Unregistered species        | `species: 'cattle'`                | `UNREGISTERED_SPECIES`       |
| Invalid season              | `season: 'spring'`                 | `INVALID_PARAMETERS`         |
| Negative age                | `age: -1`                          | `INVALID_PARAMETERS`         |
| Non-finite age              | `age: Infinity`                    | `INVALID_PARAMETERS`         |
| Zero weight                 | `weightKg: 0`                      | `INVALID_PARAMETERS`         |
| Negative weight             | `weightKg: -100`                   | `INVALID_PARAMETERS`         |
| Non-finite weight           | `weightKg: Infinity`               | `INVALID_PARAMETERS`         |
| Missing weight              | `weightKg: undefined`              | `INVALID_PARAMETERS`         |
| Invalid sex                 | `sex: 'invalid'`                   | `INVALID_PARAMETERS`         |
| Missing age                 | `age: undefined`                   | `MISSING_REQUIRED_PARAMETER` |
| Missing sex (six-field)     | `sex: undefined`                   | `INVALID_PARAMETERS`         |
| Missing working (six-field) | `working: undefined`               | `INVALID_PARAMETERS`         |
| Extra derived field         | `productionCategory: 'maintained'` | `INVALID_STATUS_RESULT`      |

### Minimum Age Rejection (< 4 months)

| Test Case                  | Input        | Expected Error Code             | Status Assigned |
| -------------------------- | ------------ | ------------------------------- | --------------- |
| Zero age                   | `age: 0`     | `AGE_BELOW_FORMULATION_MINIMUM` | None            |
| Fractional age             | `age: 0.5`   | `AGE_BELOW_FORMULATION_MINIMUM` | None            |
| Young age                  | `age: 1`     | `AGE_BELOW_FORMULATION_MINIMUM` | None            |
| Young age                  | `age: 2`     | `AGE_BELOW_FORMULATION_MINIMUM` | None            |
| Young age                  | `age: 3`     | `AGE_BELOW_FORMULATION_MINIMUM` | None            |
| Fractional age             | `age: 3.5`   | `AGE_BELOW_FORMULATION_MINIMUM` | None            |
| Just below minimum         | `age: 3.999` | `AGE_BELOW_FORMULATION_MINIMUM` | None            |
| Exactly minimum            | `age: 4`     | None (`growing_4m`)             | `growing_4m`    |
| Above minimum (fractional) | `age: 4.5`   | None (`growing_6m`)             | `growing_6m`    |

Errors include `receivedAgeInMonths` (exact supplied value, never rounded),
`minimumAgeInMonths: 4`, and a clear reason that animals younger than 4 months
are not eligible for feed formulation. Rejected inputs never reach the
species-specific resolver and never produce a `statusId` or `statusDefinition`.

### Horse — Successful Resolutions (six inputs sufficient)

| Age | Sex    | Working | Season | Expected Status |
| --- | ------ | ------- | ------ | --------------- |
| 4   | female | false   | summer | `growing_4m`    |
| 5   | male   | false   | winter | `growing_6m`    |
| 6   | female | true    | summer | `growing_6m`    |
| 7   | male   | false   | summer | `growing_12m`   |
| 12  | female | true    | winter | `growing_12m`   |
| 24  | male   | false   | summer | `growing_24m`   |
| 24  | female | true    | winter | `growing_24m`   |

**Growing animals aged 4–12 months and exactly 24 months** can be resolved with only the six inputs because no additional derived parameters are required. Sex and working are accepted but unused for these pathways. Animals younger than 4 months are rejected before species-specific resolution.

### Horse — Insufficient Information (six inputs NOT sufficient)

| Scenario             | Age   | Sex         | Working    | Expected Error                                        |
| -------------------- | ----- | ----------- | ---------- | ----------------------------------------------------- |
| Growing 13–18 months | 13–18 | male/female | true/false | `INSUFFICIENT_INFORMATION` (needs `workIntensity`)    |
| Growing 19–23 months | 19–23 | male/female | true/false | `INSUFFICIENT_INFORMATION` (needs `workIntensity`)    |
| Adult working        | 25+   | male/female | true       | `INSUFFICIENT_INFORMATION` (needs `workIntensity`)    |
| Adult not working    | 25+   | male/female | false      | `INSUFFICIENT_INFORMATION` (needs `maintenanceLevel`) |

**Adult animals cannot be resolved** with only the six inputs because `productionCategory` can be derived from `working`, but `workIntensity` (worker) or `maintenanceLevel` (maintained) cannot.

**Breeding pathway** (stallion, pregnant, lactating) cannot be reached because `productionCategory: 'breeder'` cannot be derived from `working` alone.

### Working vs Maintained Isolation

| Scenario          | Age | Working | Result                                                     |
| ----------------- | --- | ------- | ---------------------------------------------------------- |
| Adult working     | 30  | true    | `INSUFFICIENT_INFORMATION` (never resolves to `adult_*`)   |
| Adult not working | 30  | false   | `INSUFFICIENT_INFORMATION` (never resolves to `working_*`) |

### Breeding and Reproductive Compatibility

| Scenario                                 | Age | Sex    | Working | Result                     |
| ---------------------------------------- | --- | ------ | ------- | -------------------------- |
| Male cannot be pregnant                  | 30  | male   | false   | `INSUFFICIENT_INFORMATION` |
| Female cannot be lactating without month | 30  | female | false   | `INSUFFICIENT_INFORMATION` |
| Sex alone doesn't infer reproduction     | 30  | female | false   | `INSUFFICIENT_INFORMATION` |

Sex alone is never used to infer pregnancy or lactation. No fabricated status identifiers are returned.

### Authoritative Definitions

| Test                                       | Result                                                      |
| ------------------------------------------ | ----------------------------------------------------------- |
| Successful result includes definition      | `statusDefinition` matches stored definition for `statusId` |
| `parametersUsed` contains validated params | `ageInMonths` present in `parametersUsed`                   |

## Known Limitations (Six Fields Insufficient)

The following status identifiers **cannot be reached** using only the six input fields:

| Status ID                     | Missing Information                             |
| ----------------------------- | ----------------------------------------------- |
| `growing_18m_light`           | `workIntensity` (ages 13–18)                    |
| `growing_18m_moderate`        | `workIntensity` (ages 13–18)                    |
| `growing_24m_light`           | `workIntensity` (ages 19–23)                    |
| `growing_24m_moderate`        | `workIntensity` (ages 19–23)                    |
| `growing_24m_heavy`           | `workIntensity` (ages 19–23)                    |
| `growing_24m_very_heavy`      | `workIntensity` (ages 19–23)                    |
| `working_light`               | `workIntensity` (adult worker)                  |
| `working_moderate`            | `workIntensity` (adult worker)                  |
| `working_heavy`               | `workIntensity` (adult worker)                  |
| `working_very_heavy`          | `workIntensity` (adult worker)                  |
| `adult_minimum`               | `maintenanceLevel` (adult maintained)           |
| `adult_average`               | `maintenanceLevel` (adult maintained)           |
| `adult_high`                  | `maintenanceLevel` (adult maintained)           |
| `stallions_breeding`          | `productionCategory=breeder` + `isBreeding`     |
| `stallions_nonbreeding`       | `productionCategory=breeder` + `isBreeding`     |
| `pregnant_1m`–`pregnant_11m`  | `productionCategory=breeder` + `pregnancyMonth` |
| `lactating_1m`–`lactating_6m` | `productionCategory=breeder` + `lactationMonth` |

To resolve these, the caller must provide additional species-specific parameters beyond the six-field contract (e.g., `productionCategory`, `workIntensity`, `maintenanceLevel`, `isBreeding`, `pregnancyMonth`, `lactationMonth`).
