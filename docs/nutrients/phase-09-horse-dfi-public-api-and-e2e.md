# Phase 09 — Horse DFI Public API & End-to-End Integration

Horse Daily Feed Intake (DFI) feature. Tasks 5 and 6: the public
`dailyFeedIntake()` function and complete end-to-end integration, building on
the Consumption Data Provider (Phase 07), Consumption Range Resolver and DFI
Calculator (Phase 08), and the Animal Status Resolver.

## Task 5 — Public `dailyFeedIntake()` Function

### Implementation location

- `packages/core/calc/consumption/workflow.ts` — `dailyFeedIntake()`
- `packages/core/calc/consumption/types.ts` — `DailyFeedIntakeInput`,
  `DailyFeedIntakeResult`
- `packages/core/calc/consumption/index.ts` — Public API barrel export

### Exact signature

```ts
export function dailyFeedIntake(input: DailyFeedIntakeInput): DailyFeedIntakeResult;
```

### Input contract

```ts
interface DailyFeedIntakeInput {
  readonly species: string; // "horse" only
  readonly status: string; // resolved status id from resolveAnimalStatus()
  readonly weightKg: number; // actual weight in kg
}
```

The function receives an **already-resolved** status id. It does **not**
call `resolveAnimalStatus()` internally.

### Output contract

```ts
interface DailyFeedIntakeResult {
  readonly species: string;
  readonly statusId: string;
  readonly weightKg: number;
  readonly consumptionRange: {
    readonly lowEnd: number; // percentage points
    readonly highEnd: number; // percentage points
    readonly unit: '%';
  };
  readonly dailyFeedIntake: {
    readonly lowEnd: number; // kg/day
    readonly highEnd: number; // kg/day
    readonly unit: 'kg/day';
  };
}
```

Both ends of the range are preserved. Original percentage values are included
in the result. No averaging, no single estimated value.

### Execution flow

1. Validate species (Horse only).
2. `resolveConsumptionRange({ species, status })` → `ConsumptionRange` (%).
3. `calculateDailyFeedIntake({ range, weightKg })` → `DailyFeedIntakeCalculation`
   (kg/day).
4. Return `DailyFeedIntakeResult`.

Errors propagate from the resolver and calculator with their original codes:

- `UNSUPPORTED_SPECIES` → species validation
- `HORSE_STATUS_NOT_FOUND` → `resolveConsumptionRange`
- `INVALID_CONSUMPTION_WEIGHT` → `calculateDailyFeedIntake`
- `INVALID_CONSUMPTION_RANGE` → `calculateDailyFeedIntake`

The function does not directly read JSON files or calculate DFI inline.

### Export and package integration

- `packages/core/calc/consumption/index.ts` — exports `dailyFeedIntake`,
  `DailyFeedIntakeInput`, `DailyFeedIntakeResult`
- `packages/core/tsup.config.ts` — `calc/consumption/index.ts` is already a
  build entry point (added Phase 07)
- `packages/core/package.json` — `./consumption` export path already present
  (added Phase 07)
- Bazel globs cover `calc/**/*.ts`; no BUILD changes required
- ESM + declaration build verified (`dist/consumption/index.js`,
  `dist/consumption/index.d.ts`)

## Task 6 — Complete End-to-End Integration

### Integration objective

Verified the complete production workflow:

`Horse Input → resolveAnimalStatus() → dailyFeedIntake() → DFI Range`

E2E tests call the real `resolveAnimalStatus()` first, then pass its resolved
status into the public `dailyFeedIntake()` function. `dailyFeedIntake()`
itself does not resolve the status again.

### E2E scenarios executed (15 scenarios)

| #   | Scenario                    | Resolved Status       | Weight | Consumption Range | DFI Range             |
| --- | --------------------------- | --------------------- | ------ | ----------------- | --------------------- |
| 1   | Adult maintenance — average | adult_average         | 500 kg | [1.5, 2]%         | [7.5, 10] kg/day      |
| 2   | Adult high maintenance      | adult_high            | 500 kg | [1.75, 2.25]%     | [8.75, 11.25] kg/day  |
| 3   | Adult minimum maintenance   | adult_minimum         | 500 kg | [1.5, 1.75]%      | [7.5, 8.75] kg/day    |
| 4   | Light work                  | working_light         | 500 kg | [1.5, 2.5]%       | [7.5, 12.5] kg/day    |
| 5   | Moderate work               | working_moderate      | 500 kg | [1.75, 2.5]%      | [8.75, 12.5] kg/day   |
| 6   | Heavy work                  | working_heavy         | 500 kg | [2, 3]%           | [10, 15] kg/day       |
| 7   | Very heavy work             | working_very_heavy    | 500 kg | [2.25, 3.25]%     | [11.25, 16.25] kg/day |
| 8   | Stallion breeding           | stallions_breeding    | 500 kg | [1.75, 2.5]%      | [8.75, 12.5] kg/day   |
| 9   | Stallion nonbreeding        | stallions_nonbreeding | 500 kg | [1.5, 2]%         | [7.5, 10] kg/day      |
| 10  | Pregnant month 1            | pregnant_1m           | 500 kg | [1.5, 2]%         | [7.5, 10] kg/day      |
| 11  | Pregnant month 8            | pregnant_8m           | 500 kg | [1.75, 2.25]%     | [8.75, 11.25] kg/day  |
| 12  | Lactating month 1           | lactating_1m          | 500 kg | [2, 3.25]%        | [10, 16.25] kg/day    |
| 13  | Lactating month 6           | lactating_6m          | 500 kg | [1.5, 2.25]%      | [7.5, 11.25] kg/day   |
| 14  | Growing 4m                  | growing_4m            | 300 kg | [2.5, 3.5]%       | [7.5, 10.5] kg/day    |
| 15  | Growing 12m                 | growing_12m           | 350 kg | [2, 3]%           | [7, 10.5] kg/day      |

All 15 scenarios verified: resolver succeeds, expected status resolved,
`dailyFeedIntake()` accepts the resolved status, correct `total` range
retrieved, percentage interpreted correctly, DFI uses actual weight, result
has expected kg/day range.

### Real Horse statuses successfully reached

All 15 scenario statuses above are reachable through valid production inputs
via the real `resolveAnimalStatus()`. No status was unreachable in the tested
set.

### Mathematical validation

Calculator-level regression tests (4 cases):

| Weight | Consumption range | Expected DFI      | Result |
| ------ | ----------------- | ----------------- | ------ |
| 400 kg | 1.5–2%            | 6–8 kg/day        | Pass   |
| 200 kg | 1–1.5%            | 2–3 kg/day        | Pass   |
| 500 kg | 2–2.5%            | 10–12.5 kg/day    | Pass   |
| 333 kg | 1.5–2%            | 4.995–6.66 kg/day | Pass   |

Percentage divided by 100 exactly once via `@vetwo/units` `%` unit
(`toBaseFactor 0.01`). No rounding, no precision loss.

### Error handling tests

- Unsupported species → `UnsupportedConsumptionSpeciesError`
- Unknown Horse status → `UnknownHorseStatusError`
- Empty status id → `UnknownHorseStatusError`
- Zero weight → `InvalidConsumptionWeightError`
- Negative weight → `InvalidConsumptionWeightError`
- NaN weight → `InvalidConsumptionWeightError`
- Infinity weight → `InvalidConsumptionWeightError`

### Tests

`packages/core/test/consumption-dfi.test.ts` — 33 tests:

- Public API: 8 tests (complete result, preserved percentages, weight-based
  calculation, no averaging, single /100 division, fractional weight, frozen
  result, contract typing)
- E2E integration: 15 tests (all scenarios above)
- Error handling: 7 tests (unsupported species, unknown status, empty status,
  zero/negative/NaN/Infinity weight, no re-resolution)
- Public export: 1 test

### Real vs mock

- Real Horse Consumption data: yes (all 37 statuses via @vetwo/feed-data-horse)
- Real Provider: yes (resolver uses HorseConsumptionProvider.fromCanonical())
- Real Resolver: yes (resolveConsumptionRange)
- Real Calculator: yes (calculateDailyFeedIntake)
- Real public dailyFeedIntake(): yes
- Real Animal Status Resolver: yes (resolveAnimalStatus in E2E tests)
- Mocks: none in production-path E2E tests

### Regression validation

- `resolveAnimalStatus()`: unaffected
- Horse status IDs: unaffected
- Consumption Provider: unaffected
- Nutrient Requirements Provider: unaffected
- `nutrientRequirement()`: unaffected
- `resolveNutrientRequirements()` workflow: unaffected
- Existing public exports: unaffected
- 720 Core tests pass (687 pre-existing + 33 new)

### Known limitations

- Horse only; no other species consumption data.
- `dailyFeedIntake()` does not resolve animal status — the caller must
  resolve it first via `resolveAnimalStatus()`.
- No additional species will be supported until their consumption data
  contracts are audited and implemented.

### Files created or modified

Created:

- `packages/core/calc/consumption/workflow.ts` — `dailyFeedIntake()` +
  `DailyFeedIntakeInput`, `DailyFeedIntakeResult`
- `packages/core/test/consumption-dfi.test.ts` — 33 tests
- `docs/nutrients/phase-09-horse-dfi-public-api-and-e2e.md` — this report

Modified:

- `packages/core/calc/consumption/index.ts` — exports `dailyFeedIntake`,
  `DailyFeedIntakeInput`, `DailyFeedIntakeResult`
- `packages/core/calc/consumption/types.ts` — (already had
  `DailyFeedIntakeCalculation` from Phase 08)
- `docs/nutrients/phase-08-horse-consumption-range-and-dfi-calculator.md` —
  (already written in Phase 08)
- `AGENTS.md` — docs/nutrients list updated
- `ROADMAP.md` — Tasks 5 and 6 marked complete; backlog updated
