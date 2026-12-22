# Horse Daily Feed Intake (DFI) — Workflow Definition

Workflow for the complete Horse DFI pipeline, covering Tasks 1 through 6:

- Task 1: Horse Consumption Data Audit
- Task 2: Consumption Data Provider
- Task 3: Consumption Range Resolver
- Task 4: DFI Calculator
- Task 5: Public `dailyFeedIntake()` API
- Task 6: End-to-End Integration

**Status: Complete — Horse only.**

## Stable Workflow Identifiers

| Workflow ID | Step ID  | Step Name                 | Responsible Operation                      |
| ----------- | -------- | ------------------------- | ------------------------------------------ |
| `DFI`       | `DFI-01` | Data Audit                | Audit of `data/horse/consumption.json`     |
| `DFI`       | `DFI-02` | Data Load & Validate      | `HorseConsumptionProvider.fromCanonical()` |
| `DFI`       | `DFI-03` | Status Resolution         | `resolveAnimalStatus()` (existing)         |
| `DFI`       | `DFI-04` | Consumption Range Resolve | `resolveConsumptionRange()`                |
| `DFI`       | `DFI-05` | DFI Calculation           | `calculateDailyFeedIntake()`               |
| `DFI`       | `DFI-06` | Public API Orchestration  | `dailyFeedIntake()`                        |

## Mermaid Flowchart

```mermaid
flowchart TD
    %% Entry points
    A[/Horse Input:<br/>species, status, weightKg/] --> B

    %% DFI-06: Public API orchestration
    B{Validate species<br/>species === "horse"?}
    B -->|No| B1[/Error: UNSUPPORTED_SPECIES/<br/>stage: species-validation/]
    B -->|Yes| C

    %% DFI-04: Consumption Range Resolve
    C[resolveConsumptionRange({species, status})<br/>→ provider.getTotalConsumption(status)]
    C -->|Unknown status| C1[/Error: HORSE_STATUS_NOT_FOUND/<br/>stage: resolveConsumptionRange/]
    C -->|Valid| D

    %% DFI-05: DFI Calculation
    D[calculateDailyFeedIntake({range, weightKg})]
    D -->|Invalid weight| D1[/Error: INVALID_CONSUMPTION_WEIGHT/<br/>stage: calculateDailyFeedIntake/]
    D -->|Invalid range| D2[/Error: INVALID_CONSUMPTION_RANGE/<br/>stage: calculateDailyFeedIntake/]
    D -->|Valid| E

    %% DFI-06: Return result
    E[/Success: DailyFeedIntakeResult/<br/>species, statusId, weightKg,<br/>consumptionRange %,<br/>dailyFeedIntake kg/day/]

    %% E2E: resolveAnimalStatus feeds into DFI
    F[/resolveAnimalStatus(input)/]
    F -->|Error| F1[/Animal Status Error/<br/>codes: INVALID_PARAMETERS,<br/>AGE_BELOW_FORMULATION_MINIMUM,<br/>UNREGISTERED_SPECIES, etc./]
    F -->|Success| G[statusId from result]
    G --> C

    %% Styling
    classDef error fill:#ffcccc,stroke:#ff0000,stroke-width:2px
    classDef success fill:#ccffcc,stroke:#00aa00,stroke-width:2px
    classDef process fill:#ccccff,stroke:#0000ff,stroke-width:1px
    classDef decision fill:#ffffcc,stroke:#ffaa00,stroke-width:1px

    class B1,C1,D1,D2,F1 error
    class E success
    class B,C,D,F,G decision
    class A,C,D,E,F,G process
```

## Step Definitions

### DFI-01 — Horse Consumption Data Audit

- **Operation:** Audit of `data/horse/consumption.json`.
- **Input:** Canonical JSON dataset under `data/horse/consumption.json`.
- **Data providers:** None — direct data inspection.
- **Lookup keys:** 37 Horse status IDs (e.g. `adult_average`, `working_heavy`).
- **Retrieved values:** `forage`, `concentrate`, `total` ranges per status.
- **Intermediate output:** Audit report at `docs/nutrients/horse-consumption-data-audit.md`.
- **Final output:** Readiness assessment `READY`.
- **Validation rules:** Each `total` range must contain exactly two finite, non-negative numbers with low ≤ high. No reversed ranges. No missing `total` values.
- **Failure path:** `BLOCKED` if any range is invalid; none found → `READY`.
- **Units:** Consumption values are percentage points of body weight (e.g. `1.5` = `1.5%`). Evidence: legacy DFI computes `(range / 100) * BW`.
- **Mathematical formula:** None — data audit only.

### DFI-02 — Data Load & Validate

- **Operation:** `HorseConsumptionProvider.fromCanonical()`.
- **Input:** Canonical consumption data from `@vetwo/feed-data-horse` (generated from `data/horse/consumption.json` via `pnpm data:generate`, verified by `pnpm data:check`).
- **Data providers:** `HorseConsumptionProvider` (packages/core/calc/consumption/provider.ts).
- **Lookup keys:** Horse status ID strings.
- **Retrieved values:** `total` range `[lowEnd, highEnd]` per status.
- **Intermediate output:** Validated `HorseConsumptionData` map.
- **Final output:** `HorseConsumptionProvider` instance.
- **Validation rules:** Root must be a non-empty object; status IDs non-empty strings; every entry has `forage`, `concentrate`, `total`; each range exactly two finite non-negative numbers, low ≤ high.
- **Failure path:** `InvalidConsumptionDataError`, `MissingTotalConsumptionError`, `InvalidConsumptionRangeError`.
- **Units:** Percentage points (`%` unit). No conversion in provider.
- **Mathematical formula:** None — lookup only.

### DFI-03 — Status Resolution (existing, prerequisite)

- **Operation:** `resolveAnimalStatus(input)` from `packages/core/calc/animal-status/engine.ts`.
- **Input:** `AnimalStatusInput { species, season, weightKg, ...speciesParams }`.
- **Data providers:** `speciesResolverRegistry` (horse resolver registered).
- **Lookup keys:** Species → resolver; status ID → definition.
- **Retrieved values:** Resolved `statusId` string.
- **Intermediate output:** `AnimalStatusResultSuccess { statusId, ... }` or `AnimalStatusResultError`.
- **Final output:** Resolved status ID passed to DFI-04.
- **Validation rules:** Species must be registered; parameters valid per schema; age ≥ 4 months; status ID exists in definitions.
- **Failure path:** `AnimalStatusError` codes (`INVALID_PARAMETERS`, `AGE_BELOW_FORMULATION_MINIMUM`, `UNREGISTERED_SPECIES`, etc.).
- **Units:** `weightKg` in kilograms.
- **Mathematical formula:** None — status classification only.
- **Note:** `dailyFeedIntake()` does NOT call this. The E2E test calls it separately and passes the result.

### DFI-04 — Consumption Range Resolve

- **Operation:** `resolveConsumptionRange({ species, status })` from `packages/core/calc/consumption/resolver.ts`.
- **Input:** `ConsumptionRangeInput { species: "horse", status: <resolved statusId> }`.
- **Data providers:** `HorseConsumptionProvider` (default canonical).
- **Lookup keys:** Status ID → `total` range.
- **Retrieved values:** `{ lowEnd, highEnd, unit: "%" }`.
- **Intermediate output:** `ConsumptionRange`.
- **Final output:** `ConsumptionRange` passed to DFI-05.
- **Validation rules:** Species must be `"horse"`; status must exist in provider data; range validated by provider.
- **Failure path:** `UnsupportedConsumptionSpeciesError`, `UnknownHorseStatusError`.
- **Units:** Percentage points (`%` unit). No division by 100 here.
- **Mathematical formula:** None — lookup only.
- **Total-only:** Only `total` is used; `forage` and `concentrate` are intentionally ignored.

### DFI-05 — DFI Calculation

- **Operation:** `calculateDailyFeedIntake({ range, weightKg })` from `packages/core/calc/consumption/calculator.ts`.
- **Input:** `DailyFeedIntakeInput { range: ConsumptionRange, weightKg: number }`.
- **Data providers:** None — pure calculation, no data loading.
- **Lookup keys:** None.
- **Retrieved values:** N/A (calculation only).
- **Intermediate output:** Fraction values from `@vetwo/units` `%` unit conversion.
- **Final output:** `DailyFeedIntakeCalculation { lowEnd, highEnd, unit: "kg/day" }`.
- **Validation rules:** Weight must be finite and > 0; range endpoints finite, non-negative, low ≤ high, unit must be `"%"`.
- **Failure path:** `InvalidConsumptionWeightError`, `InvalidConsumptionRangeError`.
- **Units:** Input consumption in percentage points (`%`); output weight in kg; result in kg/day.
- **Mathematical formula:**
  - `DFI_low = (Consumption_low / 100) × Weight`
  - `DFI_high = (Consumption_high / 100) × Weight`
  - The `/ 100` is performed via `@vetwo/units` `%` unit (`toBaseFactor = 0.01`): `Quantity.of(value, "%").toBase().value`.

### DFI-06 — Public API Orchestration

- **Operation:** `dailyFeedIntake(input)` from `packages/core/calc/consumption/workflow.ts`.
- **Input:** `DailyFeedIntakeInput { species, status, weightKg }`.
- **Data providers:** `resolveConsumptionRange` → `HorseConsumptionProvider`; `calculateDailyFeedIntake`.
- **Lookup keys:** Status ID (via resolver).
- **Retrieved values:** Consumption range (%); DFI range (kg/day).
- **Intermediate output:** `ConsumptionRange` from DFI-04; `DailyFeedIntakeCalculation` from DFI-05.
- **Final output:** `DailyFeedIntakeResult { species, statusId, weightKg, consumptionRange, dailyFeedIntake }`.
- **Validation rules:** Species must be `"horse"`.
- **Failure path:** Errors from DFI-04/DFI-05 propagate with original codes.
- **Units:** Same as DFI-04/DFI-05.
- **Mathematical formula:** None — orchestration only; delegates to DFI-04/DFI-05.
- **Status resolution:** Does NOT call `resolveAnimalStatus()`. Status id is received as input.

## Data Provenance

| Dataset                         | Path                                          | Format     | Canonical? | Generated?                     |
| ------------------------------- | --------------------------------------------- | ---------- | ---------- | ------------------------------ |
| Horse Consumption               | `data/horse/consumption.json`                 | JSON       | Yes        | No                             |
| Generated Horse Consumption     | `packages/feed-data-horse/consumption.json`   | JSON       | No         | Yes (via `pnpm data:generate`) |
| Generated Horse Consumption TS  | `packages/feed-data-horse/src/consumption.ts` | TypeScript | No         | Yes                            |
| Generated Horse Consumption CSV | `generated/csv/horse/consumption.csv`         | CSV        | No         | Yes                            |

Synchronization: `pnpm data:generate` builds generated packages from `data/`; `pnpm data:check` verifies they match.

## Units, Dimensions, and Conversions

| Quantity               | Unit     | Dimension             | Conversion                       |
| ---------------------- | -------- | --------------------- | -------------------------------- |
| Consumption percentage | `%`      | Dimensionless (ratio) | `toBaseFactor = 0.01` → fraction |
| Animal weight          | `kg`     | Mass                  | Base unit                        |
| DFI result             | `kg/day` | Mass/Time             | Computed: fraction × kg          |

No conversion is applied in the provider or resolver. The division by 100 occurs exactly once in the calculator via `@vetwo/units`.

## Validation Rules and Failure Paths

| Stage                     | Error Code                                                                             | Condition                                       |
| ------------------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------- |
| DFI-06 species validation | `UNSUPPORTED_SPECIES`                                                                  | `species !== "horse"`                           |
| DFI-04 lookup             | `HORSE_STATUS_NOT_FOUND`                                                               | status not in provider data                     |
| DFI-05 weight             | `INVALID_CONSUMPTION_WEIGHT`                                                           | weight NaN/Infinity/≤0/invalid type             |
| DFI-05 range              | `INVALID_CONSUMPTION_RANGE`                                                            | range missing endpoints, reversed, invalid unit |
| DFI-02 load               | `INVALID_CONSUMPTION_DATA` / `MISSING_TOTAL_CONSUMPTION` / `INVALID_CONSUMPTION_RANGE` | malformed dataset                               |

## Implemented vs Not Implemented

| Component                                                 | Status                                 |
| --------------------------------------------------------- | -------------------------------------- |
| DFI-01 Data Audit                                         | Implemented (`READY`)                  |
| DFI-02 Data Load & Validate                               | Implemented                            |
| DFI-03 Status Resolution                                  | Existing (unchanged)                   |
| DFI-04 Consumption Range Resolve                          | Implemented                            |
| DFI-05 DFI Calculation                                    | Implemented                            |
| DFI-06 Public API Orchestration                           | Implemented                            |
| Other species (dairy, beef, goat, sheep, rabbit, poultry) | Not implemented                        |
| `forage`/`concentrate` in DFI                             | Not used (total only)                  |
| Presentation rounding                                     | Not applied (full precision preserved) |
