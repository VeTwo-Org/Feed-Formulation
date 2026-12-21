# Animal Status — Exhaustive Test Report

## Implementation Coverage Summary

| Metric                                | Value |
| ------------------------------------- | ----- |
| Total discovered status identifiers   | 38    |
| Statuses successfully tested (PASS)   | 4     |
| Statuses blocked — missing input      | 33    |
| Statuses blocked — data typo          | 1     |
| Total test cases (six-field contract) | 54    |
| Total test cases (all suites)         | 394   |
| Tests passing                         | 394   |
| Tests failing                         | 0     |
| TypeScript typecheck                  | Clean |

## Shared Minimum-Age Rule (< 4 months)

All registered species reject supplied ages `0 <= ageInMonths < 4` with
`AGE_BELOW_FORMULATION_MINIMUM` before any species-specific resolver hook
(`loadDefinitions` or `resolveStatusId`) runs. Rejected inputs never receive a
status; exactly 4 months is accepted and ages above 4 continue through normal
resolution. Fractional ages are compared and reported exactly (never rounded).

## Successfully Tested Statuses (PASS)

All 4 derivable statuses tested through `resolveAnimalStatus()` with only six input fields:

| Status ID     | Species | Age Range         | Derivation Path                                    | Test Cases                                                           |
| ------------- | ------- | ----------------- | -------------------------------------------------- | -------------------------------------------------------------------- |
| `growing_4m`  | horse   | exactly 4 months  | Age = 4, no extra params                           | age 4; sex male/female; working true/false; season summer/winter     |
| `growing_6m`  | horse   | 5–6 months        | Age 5–6, no extra params                           | age 5, 6; sex male/female; working true/false; season summer/winter  |
| `growing_12m` | horse   | 7–12 months       | Age 7–12, no extra params                          | age 7, 12; sex male/female; working true/false; season summer/winter |
| `growing_24m` | horse   | exactly 24 months | Age = 24, no extra params (workIntensity rejected) | age 24; sex male/female; working true/false; season summer/winter    |

## Blocked Statuses — Missing Input Information

The following 33 status identifiers cannot be reached using only the six input fields. Each has a test verifying that `resolveAnimalStatus()` returns `INSUFFICIENT_INFORMATION` with a descriptive error message:

### Growing — Work Intensity Required (6 statuses)

| Status ID                | Age Range    | Missing Parameter | Test Verified                             |
| ------------------------ | ------------ | ----------------- | ----------------------------------------- |
| `growing_18m_light`      | 13–18 months | `workIntensity`   | PASS — returns `INSUFFICIENT_INFORMATION` |
| `growing_18m_moderate`   | 13–18 months | `workIntensity`   | PASS — returns `INSUFFICIENT_INFORMATION` |
| `growing_24m_light`      | 19–23 months | `workIntensity`   | PASS — returns `INSUFFICIENT_INFORMATION` |
| `growing_24m_moderate`   | 19–23 months | `workIntensity`   | PASS — returns `INSUFFICIENT_INFORMATION` |
| `growing_24m_heavy`      | 19–23 months | `workIntensity`   | PASS — returns `INSUFFICIENT_INFORMATION` |
| `growing_24m_very_heavy` | 19–23 months | `workIntensity`   | PASS — returns `INSUFFICIENT_INFORMATION` |

### Adult Worker — Work Intensity Required (4 statuses)

| Status ID            | Missing Parameter | Test Verified                             |
| -------------------- | ----------------- | ----------------------------------------- |
| `working_light`      | `workIntensity`   | PASS — returns `INSUFFICIENT_INFORMATION` |
| `working_moderate`   | `workIntensity`   | PASS — returns `INSUFFICIENT_INFORMATION` |
| `working_heavy`      | `workIntensity`   | PASS — returns `INSUFFICIENT_INFORMATION` |
| `working_very_heavy` | `workIntensity`   | PASS — returns `INSUFFICIENT_INFORMATION` |

### Adult Maintained — Maintenance Level Required (3 statuses)

| Status ID       | Missing Parameter  | Test Verified                             |
| --------------- | ------------------ | ----------------------------------------- |
| `adult_minimum` | `maintenanceLevel` | PASS — returns `INSUFFICIENT_INFORMATION` |
| `adult_average` | `maintenanceLevel` | PASS — returns `INSUFFICIENT_INFORMATION` |
| `adult_high`    | `maintenanceLevel` | PASS — returns `INSUFFICIENT_INFORMATION` |

### Adult Breeder — Reproduction Required (13 statuses)

| Status ID                     | Missing Parameters                               | Test Verified                             |
| ----------------------------- | ------------------------------------------------ | ----------------------------------------- |
| `stallions_breeding`          | `productionCategory=breeder`, `isBreeding=true`  | PASS — returns `INSUFFICIENT_INFORMATION` |
| `stallions_nonbreeding`       | `productionCategory=breeder`, `isBreeding=false` | PASS — returns `INSUFFICIENT_INFORMATION` |
| `pregnant_1m`–`pregnant_11m`  | `productionCategory=breeder`, `pregnancyMonth`   | PASS — returns `INSUFFICIENT_INFORMATION` |
| `lactating_1m`–`lactating_6m` | `productionCategory=breeder`, `lactationMonth`   | PASS — returns `INSUFFICIENT_INFORMATION` |

## Blocked Status — Data Typo

| Status ID            | Issue                                                                                                                                          | Resolution                                                                                                                                     |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `growing_24moderate` | Typo in `requirements.json` — missing underscore between `24m` and `moderate`. The resolver produces `growing_24m_moderate` (with underscore). | This ID exists in definitions but is never produced by the resolver. Not a code bug; data issue in `@vetwo/feed-data-horse/requirements.json`. |

## Species Coverage

| Species | Registered | Resolver                    | Definitions                                | Result                            |
| ------- | ---------- | --------------------------- | ------------------------------------------ | --------------------------------- |
| horse   | Yes        | `calc/animal-status/horse/` | `@vetwo/feed-data-horse/requirements.json` | Fully tested (4 PASS, 34 blocked) |
| cattle  | No         | None                        | None                                       | `UNREGISTERED_SPECIES`            |
| sheep   | No         | None                        | None                                       | `UNREGISTERED_SPECIES`            |
| goat    | No         | None                        | None                                       | `UNREGISTERED_SPECIES`            |
| rabbit  | No         | None                        | None                                       | `UNREGISTERED_SPECIES`            |
| poultry | No         | None                        | None                                       | `UNREGISTERED_SPECIES`            |

## Validation of Key Architectural Constraints

| Constraint                              | Verified                                                                    |
| --------------------------------------- | --------------------------------------------------------------------------- |
| Six-field input contract preserved      | Yes — all tests use only `{ age, sex, season, weightKg, species, working }` |
| No fabricated work intensity            | Yes — blocked statuses return `INSUFFICIENT_INFORMATION`                    |
| No fabricated reproductive status       | Yes — male never pregnant/lactating; female never stallion                  |
| No fabricated pregnancy/lactation month | Yes — sex alone never infers reproduction                                   |
| No fabricated maintenance category      | Yes — all three `adult_*` statuses blocked                                  |
| Species isolation                       | Yes — unregistered species return `UNREGISTERED_SPECIES`, no horse fallback |
| Authoritative definition verification   | Yes — successful results include `statusDefinition` from definitions        |
| Deterministic resolution                | Yes — identical input produces identical output                             |

## Missing Information Required for Unresolved Pathways

To resolve the remaining 33 blocked statuses, the caller must provide additional species-specific parameters beyond the six-field contract:

| Pathway                | Additional Parameters Required                                                   |
| ---------------------- | -------------------------------------------------------------------------------- |
| Growing 13–18 months   | `workIntensity` (`light` or `moderate`)                                          |
| Growing 19–23 months   | `workIntensity` (`light`, `moderate`, `heavy`, or `very_heavy`)                  |
| Adult worker           | `workIntensity` (`light`, `moderate`, `heavy`, or `very_heavy`)                  |
| Adult maintained       | `maintenanceLevel` (`minimum`, `average`, or `high`)                             |
| Adult breeder (male)   | `productionCategory=breeder` + `isBreeding` (`true` or `false`)                  |
| Adult breeder (female) | `productionCategory=breeder` + `pregnancyMonth` (1–11) or `lactationMonth` (1–6) |

## Test Results

- **394 tests passing** across all `@vetwo/feed-core` test files
- **0 failures**
- **TypeScript typecheck: clean**
- All existing consumers and tests remain valid

## Remaining Work

To achieve full status-resolution coverage for horse, the following species-specific parameters need to be added to the user-facing input contract or made available through an extended API:

1. `workIntensity` — for growing 13–23 months and adult worker
2. `maintenanceLevel` — for adult maintained
3. `productionCategory` — to explicitly select breeder pathway
4. `isBreeding` — for male stallion classification
5. `pregnancyMonth` — for female pregnant classification
6. `lactationMonth` — for female lactating classification

Alternatively, these could be provided through a separate, extended input format that supplements the six-field contract.
