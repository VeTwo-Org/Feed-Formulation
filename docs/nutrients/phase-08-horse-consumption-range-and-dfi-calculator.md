# Phase 08 — Horse Consumption Range Resolver & DFI Calculator

Horse Daily Feed Intake (DFI) feature. Tasks 3 and 4: the Consumption Range
Resolver and the DFI Calculator, building on the Consumption Data Provider
from Phase 07.

This phase does NOT implement the final public `dailyFeedIntake()` orchestration
function (reserved for Prompt 3). Scope is Horse only.

## Task 3 — Consumption Range Resolver

### Responsibilities

- Receive species and resolved animal status (does not determine status itself).
- Verify species is supported (Horse only; other species rejected explicitly).
- Retrieve the `total` consumption range from the Consumption Provider.
- Return low-end and high-end percentages unconverted.

### Location

- `packages/core/calc/consumption/resolver.ts` — `resolveConsumptionRange()`
- `packages/core/calc/consumption/types.ts` — `ConsumptionRangeInput`,
  `ConsumptionRange`

### Input contract

```ts
interface ConsumptionRangeInput {
  readonly species: string; // "horse" supported
  readonly status: string; // resolved status id
}
```

### Output contract

```ts
interface ConsumptionRange {
  readonly lowEnd: number; // consumption percentage
  readonly highEnd: number; // consumption percentage
  readonly unit: '%';
}
```

Values are source percentages of body weight (e.g. `1.5` = `1.5%`), preserved
exactly. No division by 100, no rounding.

### Total-only behavior

Only `total` is used. `forage` and `concentrate` are intentionally ignored
and do not influence the result.

### Horse status coverage

All 37 canonical Horse Consumption statuses resolve (identical to the Animal
Status canonical set). Unknown statuses throw `UnknownHorseStatusError`.

### Error handling

- `UNSUPPORTED_SPECIES` (`UnsupportedConsumptionSpeciesError`) — non-Horse
  species; lists `["horse"]` as supported; no silent fallback.
- `HORSE_STATUS_NOT_FOUND` (`UnknownHorseStatusError`) — unknown/empty status
  id; lists available statuses.

Errors come from the Provider; no redundant classes.

## Task 4 — DFI Calculator

### Responsibilities

Pure calculation of daily feed intake lower and upper bounds from a resolved
range and actual weight. Loads no data, resolves no status, no filesystem
operations.

### Location

- `packages/core/calc/consumption/calculator.ts` — `calculateDailyFeedIntake()`

### Formula

\[
DFI_{low} = (Consumption_{low} / 100) \times Weight
\]
\[
DFI_{high} = (Consumption_{high} / 100) \times Weight
\]

The division by 100 is performed through `@vetwo/units` `%` unit
(`toBaseFactor 0.01`), so no magic number appears. Consumption values are
percentage points; result is kg of feed per day.

### Percentage interpretation

Percentage points (Prompt 1 contract: `1.5 = 1.5%`). The `%` atomic unit
converts to fraction via `Quantity.of(value, "%").toBase().value`.

### Weight validation

- Finite number; strictly greater than zero.
- Rejects `NaN`, `Infinity`, `-Infinity`, zero, negative, missing, invalid type.
- Throws `InvalidConsumptionWeightError` (`INVALID_CONSUMPTION_WEIGHT`).

### Range validation (calculator boundary)

- Range object present; lowEnd/highEnd finite; non-negative; low <= high;
- unit must be `"%"`.
- Throws `InvalidConsumptionRangeError` (`INVALID_CONSUMPTION_RANGE`).

### Output contract

```ts
interface DailyFeedIntakeCalculation {
  readonly lowEnd: number; // kg/day
  readonly highEnd: number; // kg/day
  readonly unit: 'kg/day';
}
```

### Numerical precision

No rounding; floating-point results preserved (e.g. 1.5% × 333 kg = 4.995 kg/day).

## Exports and build

- `packages/core/calc/consumption/index.ts` — exports resolver + calculator types/functions.
- `packages/core/tsup.config.ts` — `calc/consumption/index.ts` already an entry (added Phase 07).
- `packages/core/package.json` — `./consumption` export already present (added Phase 07).
- Bazel globs cover `calc/**/*.ts`; no BUILD changes required.
- ESM + declaration build verified.

## Tests

- `packages/core/test/consumption-resolver.test.ts` — 9 tests: adult_average exact values, all 37 canonical statuses, total-only behavior, no conversion/rounding, unsupported species, unknown status.
- `packages/core/test/consumption-calculator.test.ts` — 31 tests: math contract (4 cases incl. 333 kg → 4.995–6.66), weight validation (zero/negative/NaN/Infinity/-Infinity/missing/type), range validation (missing/non-object/negative/reversed/NaN/Infinity/unit).

## Regression

`resolveAnimalStatus()`, Horse status IDs, Consumption Provider, Nutrient
Requirements Provider, `nutrientRequirement()`, `resolveNutrientRequirements()`,
public exports all unaffected (687 Core tests pass).

## Known limitations

- Horse only; no other species consumption data.
- Final `dailyFeedIntake()` orchestration deferred to Prompt 3.
- Presentation rounding deferred to a future layer.

## Next implementation step

Prompt 3: final public `dailyFeedIntake()` function orchestrating
`resolveAnimalStatus()` → `resolveConsumptionRange()` →
`calculateDailyFeedIntake()`.
