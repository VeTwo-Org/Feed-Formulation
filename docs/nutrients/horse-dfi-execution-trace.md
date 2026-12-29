# Horse DFI — Execution Trace Report

Actual execution traces from the Horse Daily Feed Intake feature test suite
(Tasks 1–6). All traces record real operations against real data sources — no
mocked values in production-path traces.

**Status: Complete — Horse only.**

## 1. Test Execution Summary

| Test File                                           | Tests   | Passed  | Failed |
| --------------------------------------------------- | ------- | ------- | ------ |
| `packages/core/test/consumption-provider.test.ts`   | 31      | 31      | 0      |
| `packages/core/test/consumption-resolver.test.ts`   | 9       | 9       | 0      |
| `packages/core/test/consumption-calculator.test.ts` | 31      | 31      | 0      |
| `packages/core/test/consumption-dfi.test.ts`        | 33      | 33      | 0      |
| **Total**                                           | **104** | **104** | **0**  |
| Full Core suite                                     | 720     | 720     | 0      |

## 2. Execution Trace — Task 2: Consumption Data Provider Load

**Operation:** `HorseConsumptionProvider.fromCanonical()`

| Field             | Value                                           |
| ----------------- | ----------------------------------------------- |
| Data source       | `@vetwo/feed-data-horse` canonical export       |
| Canonical origin  | `data/horse/consumption.json`                   |
| Status count      | 37                                              |
| Validation result | Pass — all ranges valid                         |
| Status verified   | `adult_average` → `{ lowEnd: 1.5, highEnd: 2 }` |
| Execution status  | Success                                         |

**Trace detail:**

1. `loadCanonicalHorseConsumption()` imports `consumption` from `@vetwo/feed-data-horse`
2. `validateHorseConsumptionData()` validates root is a non-empty object (37 keys)
3. Each entry validated: `forage`, `concentrate`, `total` ranges — all two finite non-negative numbers, low ≤ high
4. `HorseConsumptionProvider` constructed with validated `ReadonlyMap`
5. `getTotalConsumption("adult_average")` returns `{ lowEnd: 1.5, highEnd: 2 }`

## 3. Execution Trace — Task 3: Consumption Range Resolver

**Operation:** `resolveConsumptionRange({ species: "horse", status: "adult_average" })`

| Field                   | Value                                    |
| ----------------------- | ---------------------------------------- |
| Input species           | `"horse"`                                |
| Input status            | `"adult_average"`                        |
| Supported species check | Pass (`"horse"` in `["horse"]`)          |
| Provider lookup key     | `"adult_average"`                        |
| Lookup result           | `{ lowEnd: 1.5, highEnd: 2 }`            |
| Output                  | `{ lowEnd: 1.5, highEnd: 2, unit: "%" }` |
| Execution status        | Success                                  |

### Error trace — unsupported species

**Operation:** `resolveConsumptionRange({ species: "dairy", status: "adult_average" })`

| Field                   | Value                                |
| ----------------------- | ------------------------------------ |
| Input species           | `"dairy"`                            |
| Supported species check | Fail (`"dairy" not in ["horse"]`)    |
| Error thrown            | `UnsupportedConsumptionSpeciesError` |
| Error code              | `UNSUPPORTED_SPECIES`                |
| Execution status        | Failed at species validation         |

### Error trace — unknown status

**Operation:** `resolveConsumptionRange({ species: "horse", status: "no_such_status" })`

| Field                     | Value                                 |
| ------------------------- | ------------------------------------- |
| Input species             | `"horse"`                             |
| Supported species check   | Pass                                  |
| Provider lookup key       | `"no_such_status"`                    |
| Lookup result             | Not found → `UnknownHorseStatusError` |
| Error code                | `HORSE_STATUS_NOT_FOUND`              |
| Available statuses listed | 37 statuses                           |
| Execution status          | Failed at lookup                      |

## 4. Execution Trace — Task 4: DFI Calculator

**Operation:** `calculateDailyFeedIntake({ range: { lowEnd: 1.5, highEnd: 2, unit: "%" }, weightKg: 400 })`

| Field             | Value                                          |
| ----------------- | ---------------------------------------------- |
| Input range       | `{ lowEnd: 1.5, highEnd: 2, unit: "%" }`       |
| Input weight      | `400 kg`                                       |
| Weight validation | Pass (finite, > 0)                             |
| Range validation  | Pass (finite, non-negative, ordered, unit "%") |
| Low fraction      | `Quantity.of(1.5, "%").toBase().value = 0.015` |
| High fraction     | `Quantity.of(2, "%").toBase().value = 0.02`    |
| DFI low           | `0.015 × 400 = 6` kg/day                       |
| DFI high          | `0.02 × 400 = 8` kg/day                        |
| Output            | `{ lowEnd: 6, highEnd: 8, unit: "kg/day" }`    |
| Execution status  | Success                                        |

### Error trace — invalid weight (NaN)

**Operation:** `calculateDailyFeedIntake({ range: {...}, weightKg: NaN })`

| Field             | Value                           |
| ----------------- | ------------------------------- |
| Input weight      | `NaN`                           |
| Weight validation | Fail (`!Number.isFinite(NaN)`)  |
| Error thrown      | `InvalidConsumptionWeightError` |
| Error code        | `INVALID_CONSUMPTION_WEIGHT`    |
| Error field       | `"weightKg"`                    |
| Execution status  | Failed at weight validation     |

### Error trace — reversed range

**Operation:** `calculateDailyFeedIntake({ range: { lowEnd: 2, highEnd: 1.5, unit: "%" }, weightKg: 400 })`

| Field            | Value                          |
| ---------------- | ------------------------------ |
| Range lowEnd     | `2`                            |
| Range highEnd    | `1.5`                          |
| Range validation | Fail (`2 > 1.5`)               |
| Error thrown     | `InvalidConsumptionRangeError` |
| Error code       | `INVALID_CONSUMPTION_RANGE`    |
| Execution status | Failed at range validation     |

## 5. Execution Trace — Task 5: Public `dailyFeedIntake()` API

**Operation:** `dailyFeedIntake({ species: "horse", status: "adult_average", weightKg: 400 })`

| Stage               | Operation                                                                | Result                                                                                                            |
| ------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Species validation  | `species === "horse"`                                                    | Pass                                                                                                              |
| DFI-04              | `resolveConsumptionRange({ species: "horse", status: "adult_average" })` | `{ lowEnd: 1.5, highEnd: 2, unit: "%" }`                                                                          |
| DFI-05              | `calculateDailyFeedIntake({ range: {...}, weightKg: 400 })`              | `{ lowEnd: 6, highEnd: 8, unit: "kg/day" }`                                                                       |
| Result construction | `DailyFeedIntakeResult`                                                  | `{ species: "horse", statusId: "adult_average", weightKg: 400, consumptionRange: {...}, dailyFeedIntake: {...} }` |
| Execution status    | Success                                                                  |

## 6. Execution Trace — Task 6: End-to-End Integration

### Trace E2E-1: Adult maintenance → adult_average, 500 kg

**Step A — Animal Status Resolution:**

| Field         | Value                                                                                                                                   |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Input         | `{ species: "horse", season: "summer", weightKg: 500, ageInMonths: 60, productionCategory: "maintained", maintenanceLevel: "average" }` |
| Resolver      | `resolveAnimalStatus()`                                                                                                                 |
| Engine step 1 | Generic validation pass                                                                                                                 |
| Engine step 2 | Horse resolver found in registry                                                                                                        |
| Engine step 4 | Horse parameter schema validation pass                                                                                                  |
| Engine step 5 | Adult pathway (age 60 > 24)                                                                                                             |
| Engine step 6 | `resolveAdultMaintained()` → `maintenanceLevel: "average"` → `statusId: "adult_average"`                                                |
| Engine step 7 | `"adult_average"` in definitions → pass                                                                                                 |
| Result        | `{ success: true, species: "horse", statusId: "adult_average", ... }`                                                                   |

**Step B — DFI Calculation:**

| Field                        | Value                                                                                                                                                                                     |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Input to `dailyFeedIntake()` | `{ species: "horse", status: "adult_average", weightKg: 500 }`                                                                                                                            |
| Species validation           | Pass                                                                                                                                                                                      |
| `resolveConsumptionRange()`  | `{ lowEnd: 1.5, highEnd: 2, unit: "%" }`                                                                                                                                                  |
| `calculateDailyFeedIntake()` | `{ lowEnd: 7.5, highEnd: 10, unit: "kg/day" }`                                                                                                                                            |
| Final result                 | `{ species: "horse", statusId: "adult_average", weightKg: 500, consumptionRange: { lowEnd: 1.5, highEnd: 2, unit: "%" }, dailyFeedIntake: { lowEnd: 7.5, highEnd: 10, unit: "kg/day" } }` |
| Execution status             | Success                                                                                                                                                                                   |

### Trace E2E-4: Light work → working_light, 500 kg

**Step A — Animal Status Resolution:**

| Field           | Value                                                                                                                          |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Input           | `{ species: "horse", season: "summer", weightKg: 500, ageInMonths: 60, productionCategory: "worker", workIntensity: "light" }` |
| Resolved status | `working_light`                                                                                                                |

**Step B — DFI Calculation:**

| Field                                                | Value                                            |
| ---------------------------------------------------- | ------------------------------------------------ |
| `resolveConsumptionRange("working_light")`           | `{ lowEnd: 1.5, highEnd: 2.5, unit: "%" }`       |
| `calculateDailyFeedIntake({ range, weightKg: 500 })` | `{ lowEnd: 7.5, highEnd: 12.5, unit: "kg/day" }` |
| Execution status                                     | Success                                          |

### Trace E2E-13: Growing 4m → growing_4m, 300 kg

| Field                                                | Value                                                                   |
| ---------------------------------------------------- | ----------------------------------------------------------------------- |
| Input                                                | `{ species: "horse", season: "summer", weightKg: 300, ageInMonths: 4 }` |
| Resolved status                                      | `growing_4m`                                                            |
| `resolveConsumptionRange("growing_4m")`              | `{ lowEnd: 2.5, highEnd: 3.5, unit: "%" }`                              |
| `calculateDailyFeedIntake({ range, weightKg: 300 })` | `{ lowEnd: 7.5, highEnd: 10.5, unit: "kg/day" }`                        |
| Execution status                                     | Success                                                                 |

### Trace E2E-15: Moderate work, 450 kg

| Field                                                | Value                                               |
| ---------------------------------------------------- | --------------------------------------------------- |
| Resolved status                                      | `working_moderate`                                  |
| `resolveConsumptionRange("working_moderate")`        | `{ lowEnd: 1.75, highEnd: 2.5, unit: "%" }`         |
| `calculateDailyFeedIntake({ range, weightKg: 450 })` | `{ lowEnd: 7.875, highEnd: 11.25, unit: "kg/day" }` |
| Execution status                                     | Success                                             |

### Error trace — unsupported species in E2E

**Operation:** `dailyFeedIntake({ species: "dairy", status: "adult_average", weightKg: 400 })`

| Field              | Value                                            |
| ------------------ | ------------------------------------------------ |
| Species validation | Fail (`"dairy" !== "horse"`)                     |
| Error thrown       | `UnsupportedConsumptionSpeciesError`             |
| Error code         | `UNSUPPORTED_SPECIES`                            |
| Execution status   | Failed at species validation (before any lookup) |

### Error trace — unknown status in E2E

**Operation:** `dailyFeedIntake({ species: "horse", status: "no_such_status", weightKg: 400 })`

| Field                       | Value                                   |
| --------------------------- | --------------------------------------- |
| Species validation          | Pass                                    |
| `resolveConsumptionRange()` | Fail → `UnknownHorseStatusError`        |
| Error code                  | `HORSE_STATUS_NOT_FOUND`                |
| Execution status            | Failed at resolveConsumptionRange stage |

### Error trace — zero weight in E2E

**Operation:** `dailyFeedIntake({ species: "horse", status: "adult_average", weightKg: 0 })`

| Field                                          | Value                                           |
| ---------------------------------------------- | ----------------------------------------------- |
| Species validation                             | Pass                                            |
| `resolveConsumptionRange()`                    | Pass → `{ lowEnd: 1.5, highEnd: 2, unit: "%" }` |
| `calculateDailyFeedIntake()` weight validation | Fail (`0 <= 0`)                                 |
| Error code                                     | `INVALID_CONSUMPTION_WEIGHT`                    |
| Execution status                               | Failed at calculateDailyFeedIntake stage        |

## 7. Data Lookup Summary

| Status ID             | Source Range (%) | Lookup Key                | Result            |
| --------------------- | ---------------- | ------------------------- | ----------------- |
| adult_average         | [1.5, 2]         | `"adult_average"`         | Found             |
| adult_high            | [1.75, 2.25]     | `"adult_high"`            | Found             |
| adult_minimum         | [1.5, 1.75]      | `"adult_minimum"`         | Found             |
| working_light         | [1.5, 2.5]       | `"working_light"`         | Found             |
| working_moderate      | [1.75, 2.5]      | `"working_moderate"`      | Found             |
| working_heavy         | [2, 3]           | `"working_heavy"`         | Found             |
| working_very_heavy    | [2.25, 3.25]     | `"working_very_heavy"`    | Found             |
| stallions_breeding    | [1.75, 2.5]      | `"stallions_breeding"`    | Found             |
| stallions_nonbreeding | [1.5, 2]         | `"stallions_nonbreeding"` | Found             |
| pregnant_1m           | [1.5, 2]         | `"pregnant_1m"`           | Found             |
| pregnant_8m           | [1.75, 2.25]     | `"pregnant_8m"`           | Found             |
| lactating_1m          | [2, 3.25]        | `"lactating_1m"`          | Found             |
| lactating_6m          | [1.5, 2.25]      | `"lactating_6m"`          | Found             |
| growing_4m            | [2.5, 3.5]       | `"growing_4m"`            | Found             |
| growing_12m           | [2, 3]           | `"growing_12m"`           | Found             |
| no_such_status        | N/A              | `"no_such_status"`        | Not found (error) |

All 14 real statuses used in E2E tests were found in the canonical dataset.
No status was unreachable through valid `resolveAnimalStatus()` inputs.

## 8. Error Stage Summary

| Stage              | Error Code                   | Occurrences in Tests |
| ------------------ | ---------------------------- | -------------------- |
| Species validation | `UNSUPPORTED_SPECIES`        | 1                    |
| Range resolution   | `HORSE_STATUS_NOT_FOUND`     | 2 (resolver + DFI)   |
| Weight validation  | `INVALID_CONSUMPTION_WEIGHT` | 6                    |
| Range validation   | `INVALID_CONSUMPTION_RANGE`  | 10                   |

All errors carry structured `code`, `message`, and `details` fields. No low-level exceptions leak through.
