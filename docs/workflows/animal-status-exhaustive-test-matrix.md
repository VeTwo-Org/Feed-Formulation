# Animal Status — Exhaustive Test Matrix

## Total Discovered Status Identifiers: 38

Source: `packages/feed-data-horse/requirements.json` (authoritative horse definitions)

| #   | Status ID                | Species | Category         | Derivable from 6 fields? | Coverage              | Reason if blocked                                                                  |
| --- | ------------------------ | ------- | ---------------- | ------------------------ | --------------------- | ---------------------------------------------------------------------------------- |
| 1   | `adult_average`          | horse   | Maintained Adult | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=maintained` + `maintenanceLevel=average`              |
| 2   | `adult_high`             | horse   | Maintained Adult | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=maintained` + `maintenanceLevel=high`                 |
| 3   | `adult_minimum`          | horse   | Maintained Adult | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=maintained` + `maintenanceLevel=minimum`              |
| 4   | `growing_12m`            | horse   | Growing          | Yes                      | PASS                  | Age 7–12 months, no extra params                                                   |
| 5   | `growing_18m`            | horse   | Growing          | No                       | BLOCKED_MISSING_INPUT | Base status without workIntensity not produced by resolver                         |
| 6   | `growing_18m_light`      | horse   | Growing          | No                       | BLOCKED_MISSING_INPUT | Requires `workIntensity=light` (ages 13–18)                                        |
| 7   | `growing_18m_moderate`   | horse   | Growing          | No                       | BLOCKED_MISSING_INPUT | Requires `workIntensity=moderate` (ages 13–18)                                     |
| 8   | `growing_24m`            | horse   | Growing          | Yes                      | PASS                  | Age exactly 24 months, no extra params                                             |
| 9   | `growing_24m_heavy`      | horse   | Growing          | No                       | BLOCKED_MISSING_INPUT | Requires `workIntensity=heavy` (ages 19–23)                                        |
| 10  | `growing_24m_light`      | horse   | Growing          | No                       | BLOCKED_MISSING_INPUT | Requires `workIntensity=light` (ages 19–23)                                        |
| 11  | `growing_24m_moderate`   | horse   | Growing          | No                       | BLOCKED_MISSING_INPUT | Requires `workIntensity=moderate` (ages 19–23)                                     |
| 12  | `growing_24m_very_heavy` | horse   | Growing          | No                       | BLOCKED_MISSING_INPUT | Requires `workIntensity=very_heavy` (ages 19–23)                                   |
| 13  | `growing_24moderate`     | horse   | Growing          | No                       | BLOCKED_MISSING_INPUT | Typo in definitions (missing underscore); resolver produces `growing_24m_moderate` |
| 14  | `growing_4m`             | horse   | Growing          | Yes                      | PASS                  | Age exactly 4 months (ages <4 rejected), no extra params                           |
| 15  | `growing_6m`             | horse   | Growing          | Yes                      | PASS                  | Age 5–6 months, no extra params                                                    |
| 16  | `lactating_1m`           | horse   | Lactation        | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=breeder` + `lactationMonth=1`                         |
| 17  | `lactating_2m`           | horse   | Lactation        | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=breeder` + `lactationMonth=2`                         |
| 18  | `lactating_3m`           | horse   | Lactation        | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=breeder` + `lactationMonth=3`                         |
| 19  | `lactating_4m`           | horse   | Lactation        | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=breeder` + `lactationMonth=4`                         |
| 20  | `lactating_5m`           | horse   | Lactation        | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=breeder` + `lactationMonth=5`                         |
| 21  | `lactating_6m`           | horse   | Lactation        | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=breeder` + `lactationMonth=6`                         |
| 22  | `pregnant_1m`            | horse   | Pregnancy        | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=breeder` + `pregnancyMonth=1`                         |
| 23  | `pregnant_2m`            | horse   | Pregnancy        | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=breeder` + `pregnancyMonth=2`                         |
| 24  | `pregnant_3m`            | horse   | Pregnancy        | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=breeder` + `pregnancyMonth=3`                         |
| 25  | `pregnant_4m`            | horse   | Pregnancy        | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=breeder` + `pregnancyMonth=4`                         |
| 26  | `pregnant_5m`            | horse   | Pregnancy        | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=breeder` + `pregnancyMonth=5`                         |
| 27  | `pregnant_6m`            | horse   | Pregnancy        | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=breeder` + `pregnancyMonth=6`                         |
| 28  | `pregnant_7m`            | horse   | Pregnancy        | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=breeder` + `pregnancyMonth=7`                         |
| 29  | `pregnant_8m`            | horse   | Pregnancy        | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=breeder` + `pregnancyMonth=8`                         |
| 30  | `pregnant_9m`            | horse   | Pregnancy        | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=breeder` + `pregnancyMonth=9`                         |
| 31  | `pregnant_10m`           | horse   | Pregnancy        | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=breeder` + `pregnancyMonth=10`                        |
| 32  | `pregnant_11m`           | horse   | Pregnancy        | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=breeder` + `pregnancyMonth=11`                        |
| 33  | `stallions_breeding`     | horse   | Male Stallion    | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=breeder` + `isBreeding=true`                          |
| 34  | `stallions_nonbreeding`  | horse   | Male Stallion    | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=breeder` + `isBreeding=false`                         |
| 35  | `working_heavy`          | horse   | Working Adult    | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=worker` + `workIntensity=heavy`                       |
| 36  | `working_light`          | horse   | Working Adult    | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=worker` + `workIntensity=light`                       |
| 37  | `working_moderate`       | horse   | Working Adult    | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=worker` + `workIntensity=moderate`                    |
| 38  | `working_very_heavy`     | horse   | Working Adult    | No                       | BLOCKED_MISSING_INPUT | Requires `productionCategory=worker` + `workIntensity=very_heavy`                  |

## Coverage Summary

| Metric                     | Count                    |
| -------------------------- | ------------------------ |
| Total status identifiers   | 38                       |
| Successfully tested (PASS) | 4                        |
| Blocked — missing input    | 33                       |
| Blocked — data typo        | 1 (`growing_24moderate`) |

## Derivable Statuses (PASS)

| Status ID     | Age Range         | Sex         | Working    | Test Cases                                                         |
| ------------- | ----------------- | ----------- | ---------- | ------------------------------------------------------------------ |
| `growing_4m`  | exactly 4 months  | male/female | true/false | age 4 (ages 0–3.999 rejected with `AGE_BELOW_FORMULATION_MINIMUM`) |
| `growing_6m`  | 5–6 months        | male/female | true/false | age 5, 6                                                           |
| `growing_12m` | 7–12 months       | male/female | true/false | age 7, 12                                                          |
| `growing_24m` | exactly 24 months | male/female | true/false | age 24                                                             |

All derivable statuses tested through `resolveAnimalStatus()` with only six input fields:
`{ age, sex, season, weightKg, species, working }`

## Blocked Statuses (BLOCKED_MISSING_INPUT)

### Growing — Work Intensity Required (9 statuses)

| Status ID                | Age          | Missing Param   | Why blocked                             |
| ------------------------ | ------------ | --------------- | --------------------------------------- |
| `growing_18m_light`      | 13–18 months | `workIntensity` | Six inputs don't include work intensity |
| `growing_18m_moderate`   | 13–18 months | `workIntensity` | Six inputs don't include work intensity |
| `growing_24m_light`      | 19–23 months | `workIntensity` | Six inputs don't include work intensity |
| `growing_24m_moderate`   | 19–23 months | `workIntensity` | Six inputs don't include work intensity |
| `growing_24m_heavy`      | 19–23 months | `workIntensity` | Six inputs don't include work intensity |
| `growing_24m_very_heavy` | 19–23 months | `workIntensity` | Six inputs don't include work intensity |

### Adult Worker — Work Intensity Required (4 statuses)

| Status ID            | Missing Param   | Why blocked                                                               |
| -------------------- | --------------- | ------------------------------------------------------------------------- |
| `working_light`      | `workIntensity` | `working=true` → `productionCategory=worker`, but intensity not derivable |
| `working_moderate`   | `workIntensity` | Same as above                                                             |
| `working_heavy`      | `workIntensity` | Same as above                                                             |
| `working_very_heavy` | `workIntensity` | Same as above                                                             |

### Adult Maintained — Maintenance Level Required (3 statuses)

| Status ID       | Missing Param      | Why blocked                                                                |
| --------------- | ------------------ | -------------------------------------------------------------------------- |
| `adult_minimum` | `maintenanceLevel` | `working=false` → `productionCategory=maintained`, but level not derivable |
| `adult_average` | `maintenanceLevel` | Same as above                                                              |
| `adult_high`    | `maintenanceLevel` | Same as above                                                              |

### Adult Breeder — Reproduction Required (13 statuses)

| Status ID                     | Missing Params                                 | Why blocked                               |
| ----------------------------- | ---------------------------------------------- | ----------------------------------------- |
| `stallions_breeding`          | `productionCategory=breeder`, `isBreeding`     | `working` can't determine breeder pathway |
| `stallions_nonbreeding`       | `productionCategory=breeder`, `isBreeding`     | Same as above                             |
| `pregnant_1m`–`pregnant_11m`  | `productionCategory=breeder`, `pregnancyMonth` | Sex alone doesn't infer pregnancy         |
| `lactating_1m`–`lactating_6m` | `productionCategory=breeder`, `lactationMonth` | Sex alone doesn't infer lactation         |

### Data Typo (1 status)

| Status ID            | Issue                                                                                                                                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `growing_24moderate` | Typo in definitions.json (missing underscore between `24m` and `moderate`). Resolver produces `growing_24m_moderate` (with underscore). This ID exists in definitions but is never produced by the resolver. |

## Species Isolation

All 38 status IDs belong to horse only. No other species (cattle, sheep, goat, rabbit, poultry) has registered resolvers or definitions. Requests for unregistered species return `UNREGISTERED_SPECIES` with no fallback to horse definitions.

## Test File Coverage

Tests covering derivable statuses and the shared minimum-age rule: `test/animal-status-input-contract.test.ts` (54 tests, including 7 successful resolution cases and 9 minimum-age tests)

Tests covering blocked statuses: Same file — each blocked scenario verifies `INSUFFICIENT_INFORMATION` error.
