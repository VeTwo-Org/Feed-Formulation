# Horse DFI — Mathematical Transparency

Mathematical formulas, variable definitions, input substitutions, intermediate
calculations, and results for the Horse Daily Feed Intake feature (Tasks 1–6).

**Status: Complete — Horse only.**

## 1. Percentage Representation

### Source Contract

Consumption values in `data/horse/consumption.json` are stored as percentage
points of body weight:

- `1.5` means `1.5%` of body weight
- `2.0` means `2.0%` of body weight

**Evidence:** The legacy DFI implementation in
`packages/core/calc/horse/funcs/func.ts` computes `(range / 100) * BW`
directly from `consumptionRange.total` values, confirming that source values
are percentage points, not fractions.

### Unit Conversion

The `@vetwo/units` `%` atomic unit is defined with:

- Symbol: `%`
- Dimension: Dimensionless (ratio)
- `toBaseFactor`: `0.01` (multiply a value in `%` by 0.01 to get the base-unit fraction)

Conversion formula:

```
fraction = percentage_points × 0.01
```

Example: `1.5%` → `1.5 × 0.01 = 0.015` (fraction of body weight)

## 2. DFI Calculation Formula

### Original Formula

For a consumption range `[lowEnd, highEnd]` in percentage points and an animal
weight `W` in kilograms:

```
DFI_low  = (Consumption_low / 100) × Weight
DFI_high = (Consumption_high / 100) × Weight
```

Equivalent using `@vetwo/units`:

```
fraction_low  = Quantity.of(Consumption_low, "%").toBase().value  // = Consumption_low × 0.01
fraction_high = Quantity.of(Consumption_high, "%").toBase().value // = Consumption_high × 0.01
DFI_low  = fraction_low  × Weight
DFI_high = fraction_high × Weight
```

### Variable Definitions

| Variable           | Symbol | Unit                    | Source                                     | Meaning                           |
| ------------------ | ------ | ----------------------- | ------------------------------------------ | --------------------------------- |
| `Consumption_low`  | `CL`   | `%` (percentage points) | `data/horse/consumption.json` via provider | Lower end of `total` range        |
| `Consumption_high` | `CH`   | `%` (percentage points) | `data/horse/consumption.json` via provider | Upper end of `total` range        |
| `Weight`           | `W`    | `kg`                    | Caller-supplied `weightKg`                 | Actual animal weight in kilograms |
| `DFI_low`          | `DL`   | `kg/day`                | Calculated                                 | Lower daily feed intake bound     |
| `DFI_high`         | `DH`   | `kg/day`                | Calculated                                 | Upper daily feed intake bound     |

### Implementation Location

`packages/core/calc/consumption/calculator.ts`, function `calculateDailyFeedIntake()`:

```ts
const lowFraction = Quantity.of(range.lowEnd, '%').toBase().value;
const highFraction = Quantity.of(range.highEnd, '%').toBase().value;
return {
  lowEnd: lowFraction * weightKg,
  highEnd: highFraction * weightKg,
  unit: 'kg/day',
};
```

## 3. Formula Substitutions — Calculator-Level Examples

### Example 1: Adult maintenance, 400 kg

**Source data:** `adult_average` → `total = [1.5, 2]` (%)

```
CL = 1.5
CH = 2.0
W  = 400 kg

fraction_low  = 1.5 × 0.01 = 0.015
fraction_high = 2.0 × 0.01 = 0.020

DFI_low  = 0.015 × 400 = 6.0 kg/day
DFI_high = 0.020 × 400 = 8.0 kg/day
```

**Result:** `{ lowEnd: 6, highEnd: 8, unit: "kg/day" }`

### Example 2: Light work, 200 kg

**Source data:** `working_light` → `total = [1.5, 2.5]` (%)

```
CL = 1.5
CH = 2.5
W  = 200 kg

fraction_low  = 1.5 × 0.01 = 0.015
fraction_high = 2.5 × 0.01 = 0.025

DFI_low  = 0.015 × 200 = 3.0 kg/day
DFI_high = 0.025 × 200 = 5.0 kg/day
```

**Result:** `{ lowEnd: 3, highEnd: 5, unit: "kg/day" }`

### Example 3: Very heavy work, 500 kg

**Source data:** `working_very_heavy` → `total = [2.25, 3.25]` (%)

```
CL = 2.25
CH = 3.25
W  = 500 kg

fraction_low  = 2.25 × 0.01 = 0.0225
fraction_high = 3.25 × 0.01 = 0.0325

DFI_low  = 0.0225 × 500 = 11.25 kg/day
DFI_high = 0.0325 × 500 = 16.25 kg/day
```

**Result:** `{ lowEnd: 11.25, highEnd: 16.25, unit: "kg/day" }`

### Example 4: Fractional weight precision — 333 kg

**Source data:** `adult_average` → `total = [1.5, 2]` (%)

```
CL = 1.5
CH = 2.0
W  = 333 kg

fraction_low  = 1.5 × 0.01 = 0.015
fraction_high = 2.0 × 0.01 = 0.020

DFI_low  = 0.015 × 333 = 4.995 kg/day
DFI_high = 0.020 × 333 = 6.66 kg/day
```

**Result:** `{ lowEnd: 4.995, highEnd: 6.66, unit: "kg/day" }`

**Precision note:** No rounding applied. Full floating-point precision
preserved (`4.995`, not `5.00`).

### Example 5: Equal endpoints — 100 kg

**Source data:** Hypothetical range `[2, 2]` (%)

```
CL = 2.0
CH = 2.0
W  = 100 kg

fraction_low  = 2.0 × 0.01 = 0.02
fraction_high = 2.0 × 0.01 = 0.02

DFI_low  = 0.02 × 100 = 2.0 kg/day
DFI_high = 0.02 × 100 = 2.0 kg/day
```

**Result:** `{ lowEnd: 2, highEnd: 2, unit: "kg/day" }`

### Example 6: Zero lower endpoint — 100 kg

**Source data:** Hypothetical range `[0, 2]` (%)

```
CL = 0.0
CH = 2.0
W  = 100 kg

fraction_low  = 0.0 × 0.01 = 0.0
fraction_high = 2.0 × 0.01 = 0.02

DFI_low  = 0.0 × 100 = 0 kg/day
DFI_high = 0.02 × 100 = 2 kg/day
```

**Result:** `{ lowEnd: 0, highEnd: 2, unit: "kg/day" }`

## 4. Formula Substitutions — E2E Examples (Real Data)

All E2E examples use `weightKg = 500` unless noted.

### E2E-1: Adult average

**Resolver:** `adult_average` → `total = [1.5, 2]`

```
CL = 1.5, CH = 2.0, W = 500 kg
fraction_low  = 0.015
fraction_high = 0.020
DFI_low  = 0.015 × 500 = 7.5 kg/day
DFI_high = 0.020 × 500 = 10.0 kg/day
```

**Result:** `{ lowEnd: 7.5, highEnd: 10, unit: "kg/day" }`

### E2E-2: Adult high maintenance

**Resolver:** `adult_high` → `total = [1.75, 2.25]`

```
CL = 1.75, CH = 2.25, W = 500 kg
fraction_low  = 0.0175
fraction_high = 0.0225
DFI_low  = 0.0175 × 500 = 8.75 kg/day
DFI_high = 0.0225 × 500 = 11.25 kg/day
```

### E2E-3: Adult minimum maintenance

**Resolver:** `adult_minimum` → `total = [1.5, 1.75]`

```
CL = 1.5, CH = 1.75, W = 500 kg
fraction_low  = 0.015
fraction_high = 0.0175
DFI_low  = 0.015 × 500 = 7.5 kg/day
DFI_high = 0.0175 × 500 = 8.75 kg/day
```

### E2E-4: Light work

**Resolver:** `working_light` → `total = [1.5, 2.5]`

```
CL = 1.5, CH = 2.5, W = 500 kg
fraction_low  = 0.015
fraction_high = 0.025
DFI_low  = 0.015 × 500 = 7.5 kg/day
DFI_high = 0.025 × 500 = 12.5 kg/day
```

### E2E-5: Moderate work

**Resolver:** `working_moderate` → `total = [1.75, 2.5]`

```
CL = 1.75, CH = 2.5, W = 500 kg
fraction_low  = 0.0175
fraction_high = 0.025
DFI_low  = 0.0175 × 500 = 8.75 kg/day
DFI_high = 0.025 × 500 = 12.5 kg/day
```

### E2E-6: Heavy work

**Resolver:** `working_heavy` → `total = [2, 3]`

```
CL = 2.0, CH = 3.0, W = 500 kg
fraction_low  = 0.02
fraction_high = 0.03
DFI_low  = 0.02 × 500 = 10 kg/day
DFI_high = 0.03 × 500 = 15 kg/day
```

### E2E-7: Very heavy work

**Resolver:** `working_very_heavy` → `total = [2.25, 3.25]`

```
CL = 2.25, CH = 3.25, W = 500 kg
fraction_low  = 0.0225
fraction_high = 0.0325
DFI_low  = 0.0225 × 500 = 11.25 kg/day
DFI_high = 0.0325 × 500 = 16.25 kg/day
```

### E2E-8: Stallion breeding

**Resolver:** `stallions_breeding` → `total = [1.75, 2.5]`

```
CL = 1.75, CH = 2.5, W = 500 kg
DFI_low  = 0.0175 × 500 = 8.75 kg/day
DFI_high = 0.025 × 500 = 12.5 kg/day
```

### E2E-9: Stallion nonbreeding

**Resolver:** `stallions_nonbreeding` → `total = [1.5, 2]`

```
CL = 1.5, CH = 2.0, W = 500 kg
DFI_low  = 0.015 × 500 = 7.5 kg/day
DFI_high = 0.02 × 500 = 10 kg/day
```

### E2E-10: Pregnant month 8

**Resolver:** `pregnant_8m` → `total = [1.75, 2.25]`

```
CL = 1.75, CH = 2.25, W = 500 kg
DFI_low  = 0.0175 × 500 = 8.75 kg/day
DFI_high = 0.0225 × 500 = 11.25 kg/day
```

### E2E-11: Lactating month 1

**Resolver:** `lactating_1m` → `total = [2, 3.25]`

```
CL = 2.0, CH = 3.25, W = 500 kg
fraction_low  = 0.02
fraction_high = 0.0325
DFI_low  = 0.02 × 500 = 10 kg/day
DFI_high = 0.0325 × 500 = 16.25 kg/day
```

### E2E-12: Lactating month 6

**Resolver:** `lactating_6m` → `total = [1.5, 2.25]`

```
CL = 1.5, CH = 2.25, W = 500 kg
fraction_low  = 0.015
fraction_high = 0.0225
DFI_low  = 0.015 × 500 = 7.5 kg/day
DFI_high = 0.0225 × 500 = 11.25 kg/day
```

### E2E-13: Growing 4m

**Resolver:** `growing_4m` → `total = [2.5, 3.5]`, `W = 300 kg`

```
CL = 2.5, CH = 3.5, W = 300 kg
fraction_low  = 0.025
fraction_high = 0.035
DFI_low  = 0.025 × 300 = 7.5 kg/day
DFI_high = 0.035 × 300 = 10.5 kg/day
```

### E2E-14: Growing 12m

**Resolver:** `growing_12m` → `total = [2, 3]`, `W = 350 kg`

```
CL = 2.0, CH = 3.0, W = 350 kg
fraction_low  = 0.02
fraction_high = 0.03
DFI_low  = 0.02 × 350 = 7 kg/day
DFI_high = 0.03 × 350 = 10.5 kg/day
```

### E2E-15: Moderate work, 450 kg (different weight)

**Resolver:** `working_moderate` → `total = [1.75, 2.5]`, `W = 450 kg`

```
CL = 1.75, CH = 2.5, W = 450 kg
fraction_low  = 0.0175
fraction_high = 0.025
DFI_low  = 0.0175 × 450 = 7.875 kg/day
DFI_high = 0.025 × 450 = 11.25 kg/day
```

## 5. Numerical Precision Policy

| Policy                      | Implementation                         |
| --------------------------- | -------------------------------------- |
| Rounding                    | None applied                           |
| Intermediate rounding       | None                                   |
| String formatting           | None                                   |
| Integer conversion          | None                                   |
| Floating-point preservation | Full precision (e.g. `4.995`, `7.875`) |
| Presentation rounding       | Deferred to future presentation layer  |

## 6. Operations That Are Not Mathematical

| Operation                 | Type                  | Location                                         |
| ------------------------- | --------------------- | ------------------------------------------------ |
| Data audit                | Lookup/validation     | `docs/nutrients/horse-consumption-data-audit.md` |
| Data load & validate      | Lookup/validation     | `provider.ts`                                    |
| Status resolution         | Lookup/classification | `resolveAnimalStatus()` (existing)               |
| Consumption range resolve | Lookup                | `resolver.ts`                                    |
| Public API orchestration  | Orchestration         | `workflow.ts`                                    |

Only DFI-05 (`calculateDailyFeedIntake`) performs a mathematical calculation.

## 7. Source of Every Input Value

| Input                                 | Source                                                   | File                                                                |
| ------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------- |
| `Consumption_low`, `Consumption_high` | `data/horse/consumption.json` → `@vetwo/feed-data-horse` | `packages/feed-data-horse/consumption.json`                         |
| `Weight`                              | Caller-supplied `weightKg`                               | E2E test input                                                      |
| `%` unit definition                   | `@vetwo/units` atomic units registry                     | `node_modules/@vetwo/units/dist/index.d.ts` (`toBaseFactor = 0.01`) |

## 8. Validation Rules (Non-Mathematical)

| Rule                   | Check                                                 | Error Code                   |
| ---------------------- | ----------------------------------------------------- | ---------------------------- |
| Species supported      | `species === "horse"`                                 | `UNSUPPORTED_SPECIES`        |
| Status exists          | status in provider data                               | `HORSE_STATUS_NOT_FOUND`     |
| Weight finite          | `Number.isFinite(weightKg)`                           | `INVALID_CONSUMPTION_WEIGHT` |
| Weight > 0             | `weightKg > 0`                                        | `INVALID_CONSUMPTION_WEIGHT` |
| Range endpoints finite | `Number.isFinite(lowEnd)`, `Number.isFinite(highEnd)` | `INVALID_CONSUMPTION_RANGE`  |
| Range non-negative     | `lowEnd >= 0`, `highEnd >= 0`                         | `INVALID_CONSUMPTION_RANGE`  |
| Range ordered          | `lowEnd <= highEnd`                                   | `INVALID_CONSUMPTION_RANGE`  |
| Range unit             | `unit === "%"`                                        | `INVALID_CONSUMPTION_RANGE`  |
