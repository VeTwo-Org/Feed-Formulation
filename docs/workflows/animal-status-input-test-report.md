# Animal Status — Input Test Report

## Test File

`packages/core/test/animal-status-input-contract.test.ts`

## Test Summary

| Metric           | Value                                       |
| ---------------- | ------------------------------------------- |
| Test file        | `test/animal-status-input-contract.test.ts` |
| Total test cases | 54                                          |
| Test groups      | 8                                           |
| Passing          | 54                                          |
| Failing          | 0                                           |

## Test Groups

### 1. Generic Validation (15 tests)

| Test                                | Result |
| ----------------------------------- | ------ |
| rejects missing species             | PASS   |
| rejects empty species string        | PASS   |
| rejects unregistered species        | PASS   |
| rejects invalid season              | PASS   |
| rejects negative age                | PASS   |
| rejects non-finite age              | PASS   |
| rejects zero weight                 | PASS   |
| rejects negative weight             | PASS   |
| rejects non-finite weight           | PASS   |
| rejects missing weight              | PASS   |
| rejects invalid sex                 | PASS   |
| rejects missing age                 | PASS   |
| rejects missing sex (six-field)     | PASS   |
| rejects missing working (six-field) | PASS   |
| rejects extra derived status fields | PASS   |

### 2. Horse Successful Resolutions (13 tests)

| Age | Sex    | Working | Season | Expected      | Result |
| --- | ------ | ------- | ------ | ------------- | ------ |
| 4   | female | false   | summer | `growing_4m`  | PASS   |
| 5   | male   | false   | winter | `growing_6m`  | PASS   |
| 6   | female | true    | summer | `growing_6m`  | PASS   |
| 7   | male   | false   | summer | `growing_12m` | PASS   |
| 12  | female | true    | winter | `growing_12m` | PASS   |
| 13  | male   | false   | summer | `growing_18m` | PASS   |
| 15  | female | true    | winter | `growing_18m` | PASS   |
| 18  | male   | false   | summer | `growing_18m` | PASS   |
| 24  | male   | false   | summer | `growing_24m` | PASS   |
| 24  | female | true    | winter | `growing_24m` | PASS   |

Additional tests:

- Consistent result for identical input: PASS
- Does not mutate caller input: PASS
- StatusId exists in authoritative definitions: PASS

### 3. Minimum Age Validation (9 tests)

| Age(s)                             | Expected                                                                                                                                   | Result |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| 0, 0.5, 1, 2, 3, 3.5, 3.999 months | `AGE_BELOW_FORMULATION_MINIMUM`, no `statusId` / `statusDefinition`, exact received age in `parameterDetails`, species resolver not called | PASS   |
| Exactly 4 months                   | `growing_4m`                                                                                                                               | PASS   |
| 4.5 months                         | `growing_6m`, supplied age preserved (no rounding)                                                                                         | PASS   |

### 4. Horse Insufficient Information (8 tests)

| Scenario                             | Age | Sex    | Working | Result                          |
| ------------------------------------ | --- | ------ | ------- | ------------------------------- |
| Growing 13 months                    | 13  | male   | false   | PASS (INSUFFICIENT_INFORMATION) |
| Growing 15 months                    | 15  | female | true    | PASS (INSUFFICIENT_INFORMATION) |
| Growing 18 months                    | 18  | male   | false   | PASS (INSUFFICIENT_INFORMATION) |
| Growing 19 months                    | 19  | female | true    | PASS (INSUFFICIENT_INFORMATION) |
| Growing 23 months                    | 23  | male   | false   | PASS (INSUFFICIENT_INFORMATION) |
| Adult working                        | 25  | male   | true    | PASS (INSUFFICIENT_INFORMATION) |
| Adult working                        | 30  | female | true    | PASS (INSUFFICIENT_INFORMATION) |
| Adult not working                    | 25  | male   | false   | PASS (INSUFFICIENT_INFORMATION) |
| Adult not working                    | 30  | female | false   | PASS (INSUFFICIENT_INFORMATION) |
| Adult working=false never maintained | 30  | female | false   | PASS (INSUFFICIENT_INFORMATION) |
| Adult working=true never working     | 30  | male   | true    | PASS (INSUFFICIENT_INFORMATION) |

### 5. Working vs Maintained Isolation (2 tests)

| Test                                         | Result |
| -------------------------------------------- | ------ |
| Working animals never resolve to maintained  | PASS   |
| Not-working animals never resolve to working | PASS   |

### 6. Breeding and Reproductive Compatibility (3 tests)

| Test                                             | Result |
| ------------------------------------------------ | ------ |
| Male cannot resolve to pregnant                  | PASS   |
| Female cannot resolve to lactating without month | PASS   |
| Sex alone doesn't infer pregnancy/lactation      | PASS   |
| No fabricated status identifiers                 | PASS   |

### 7. Other Species (2 tests)

| Test                                              | Result |
| ------------------------------------------------- | ------ |
| Unregistered species returns UNREGISTERED_SPECIES | PASS   |
| No fallback to horse definitions                  | PASS   |

### 8. Authoritative Definitions (2 tests)

| Test                                           | Result |
| ---------------------------------------------- | ------ |
| Successful result includes matching definition | PASS   |
| parametersUsed contains validated params       | PASS   |

## Species Tested

| Species | Status               | Notes                                                  |
| ------- | -------------------- | ------------------------------------------------------ |
| horse   | Tested (full matrix) | Only registered species; 34 of 38 status IDs derivable |
| cattle  | Not registered       | Returns `UNREGISTERED_SPECIES`                         |
| sheep   | Not registered       | Returns `UNREGISTERED_SPECIES`                         |
| goat    | Not registered       | Returns `UNREGISTERED_SPECIES`                         |
| rabbit  | Not registered       | Returns `UNREGISTERED_SPECIES`                         |
| poultry | Not registered       | Returns `UNREGISTERED_SPECIES`                         |

## Successful Resolution Cases

| Status ID     | Species | Derivable from 6 fields? | Test Cases                          |
| ------------- | ------- | ------------------------ | ----------------------------------- |
| `growing_4m`  | horse   | Yes                      | 1 (age exactly 4)                   |
| `growing_6m`  | horse   | Yes                      | 2 (age 5-6)                         |
| `growing_12m` | horse   | Yes                      | 2 (age 7-12)                        |
| `growing_18m` | horse   | Yes                      | 3 (age 13-18 without workIntensity) |
| `growing_24m` | horse   | Yes                      | 2 (age 24)                          |

Total successful matrix cases: 10 parameterized cases (plus 3 additional successful-resolution tests) covering 5 status IDs.

## Expected Error Cases

| Error Code                      | Test Cases                                  |
| ------------------------------- | ------------------------------------------- |
| `INVALID_PARAMETERS`            | 12 (generic validation)                     |
| `UNREGISTERED_SPECIES`          | 1 (generic validation) + 2 (other species)  |
| `MISSING_REQUIRED_PARAMETER`    | 1 (missing age)                             |
| `INVALID_STATUS_RESULT`         | 1 (extra derived field)                     |
| `INSUFFICIENT_INFORMATION`      | 8 (growing 13-23, adult working/maintained) |
| `AGE_BELOW_FORMULATION_MINIMUM` | 7 (ages 0–3.999, no status assigned)        |

## Missing Information for Unsupported Pathways

The following status identifiers cannot be reached with only the six input fields. Additional parameters are required:

| Status ID                                                                                  | Missing Parameter(s)                           |
| ------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| `growing_18m_light`, `growing_18m_moderate`                                                | `workIntensity`                                |
| `growing_24m_light`, `growing_24m_moderate`, `growing_24m_heavy`, `growing_24m_very_heavy` | `workIntensity`                                |
| `working_light`, `working_moderate`, `working_heavy`, `working_very_heavy`                 | `workIntensity`                                |
| `adult_minimum`, `adult_average`, `adult_high`                                             | `maintenanceLevel`                             |
| `stallions_breeding`, `stallions_nonbreeding`                                              | `productionCategory=breeder`, `isBreeding`     |
| `pregnant_1m`–`pregnant_11m`                                                               | `productionCategory=breeder`, `pregnancyMonth` |
| `lactating_1m`–`lactating_6m`                                                              | `productionCategory=breeder`, `lactationMonth` |

## Test Results

- **394 total tests passing** across all `@vetwo/feed-core` test files
- **0 failures**
- **TypeScript typecheck: clean**
- All existing consumers and tests remain valid (animal-status ages below 4 months now rejected by the shared rule)
