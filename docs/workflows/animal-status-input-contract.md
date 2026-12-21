# Animal Status — Input Contract

## Six-Field Base Contract

The minimal user-facing input for status resolution:

| Field         | Type                   | Required | Description                                                            |
| ------------- | ---------------------- | -------- | ---------------------------------------------------------------------- |
| `species`     | string                 | Yes      | Species identifier (must be registered)                                |
| `season`      | `'summer' \| 'winter'` | Yes      | Season                                                                 |
| `weightKg`    | number                 | Yes      | Body weight in kilograms (finite, > 0)                                 |
| `ageInMonths` | number                 | Yes      | Age in months (finite, >= 0; must be >= 4 for formulation eligibility) |

Animals younger than **4 months** are not eligible for feed formulation. The
resolver compares the supplied age exactly (no rounding or modification) and
rejects `ageInMonths < 4` with `AGE_BELOW_FORMULATION_MINIMUM` before any
species-specific resolver is invoked. Exactly 4 months is accepted, and ages
above 4 months continue through normal resolution.

## Extended Pathway Parameters

Additional parameters are required to resolve specific adult pathways. These are NOT part of the six-field base contract but are accepted by the production resolver.

### Growing Pathway (4 <= age <= 24 months)

| Field           | Type                                               | Required When | Description    |
| --------------- | -------------------------------------------------- | ------------- | -------------- |
| `workIntensity` | `'light' \| 'moderate'`                            | Ages 13–18    | Work intensity |
| `workIntensity` | `'light' \| 'moderate' \| 'heavy' \| 'very_heavy'` | Ages 19–23    | Work intensity |

Age exactly 24 months: no additional parameters required (`growing_24m`).
Age 4–12 months: no additional parameters required.
Age below 4 months: rejected with `AGE_BELOW_FORMULATION_MINIMUM` and no status
is assigned.

### Adult Pathway (age > 24 months)

| Field                | Type                                               | Required When                                  | Description              |
| -------------------- | -------------------------------------------------- | ---------------------------------------------- | ------------------------ |
| `productionCategory` | `'worker' \| 'maintained' \| 'breeder'`            | All adults                                     | Production category      |
| `workIntensity`      | `'light' \| 'moderate' \| 'heavy' \| 'very_heavy'` | `productionCategory='worker'`                  | Work intensity           |
| `maintenanceLevel`   | `'minimum' \| 'average' \| 'high'`                 | `productionCategory='maintained'`              | Maintenance level        |
| `sex`                | `'male' \| 'female'`                               | `productionCategory='breeder'`                 | Animal sex               |
| `isBreeding`         | boolean                                            | `productionCategory='breeder'`, `sex='male'`   | Whether male is breeding |
| `pregnancyMonth`     | integer 1–11                                       | `productionCategory='breeder'`, `sex='female'` | Pregnancy month          |
| `lactationMonth`     | integer 1–6                                        | `productionCategory='breeder'`, `sex='female'` | Lactation month          |

## Validation Rules

| Rule                                             | Error Code                      | Message                                                                                                                          |
| ------------------------------------------------ | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `species` must be registered                     | `UNREGISTERED_SPECIES`          | No resolver registered for species                                                                                               |
| `season` must be `summer` or `winter`            | `INVALID_PARAMETERS`            | Season must be "summer" or "winter"                                                                                              |
| `weightKg` must be finite, > 0                   | `INVALID_PARAMETERS`            | Weight must be a finite number greater than zero                                                                                 |
| `ageInMonths` must be finite, >= 0               | `INVALID_PARAMETERS`            | Age must be a non-negative finite number                                                                                         |
| `ageInMonths` must be >= 4 (strict, no rounding) | `AGE_BELOW_FORMULATION_MINIMUM` | Animals younger than 4 months are not eligible for feed formulation; includes received age and minimum age in `parameterDetails` |
| `sex` must be `male` or `female`                 | `INVALID_PARAMETERS`            | Sex must be "male" or "female"                                                                                                   |
| Male + pregnant/lactating                        | `INVALID_STATUS_RESULT`         | A male horse cannot be classified as pregnant or lactating                                                                       |
| Female + stallion breeding                       | `INVALID_STATUS_RESULT`         | A female horse cannot receive a stallion breeding status                                                                         |
| Worker without workIntensity                     | `INSUFFICIENT_INFORMATION`      | workIntensity is required when productionCategory is 'worker'                                                                    |
| Maintained without maintenanceLevel              | `INSUFFICIENT_INFORMATION`      | maintenanceLevel is required when productionCategory is 'maintained'                                                             |
| Breeder without reproductive info                | `INSUFFICIENT_INFORMATION`      | Cannot determine status from available inputs                                                                                    |
| Pregnancy month outside 1–11                     | `INVALID_PARAMETERS`            | Pregnancy month must be between 1 and 11                                                                                         |
| Lactation month outside 1–6                      | `INVALID_PARAMETERS`            | Lactation month must be between 1 and 6                                                                                          |

## Input Model Design

The input model uses flat key-value parameters passed through to the species resolver. Species-specific parameters remain species-specific — horse parameters are not applied to other species.

No discriminated union is used at the public API boundary; instead, the species schema validates which fields are present for each pathway. Cross-field validation rejects contradictory combinations (e.g., male + pregnant, worker + maintenanceLevel).

No silent defaults are applied. Missing required parameters produce structured errors. The minimum-age check is applied in the shared generic layer to every registered species, before any species-specific resolver hook runs; rejected animals never receive a status.
