---
name: vetwo-nutrition-units
description: >
  Domain nutrition and feed-formulation calculation rules on top of unit-safe
  math. Use when working with @vetwo/nutrition-units in this repo
  (nutritionMath, coefficientResolver, BasisConverter, TargetUnitRegistry,
  FeedSchemaLoader), computing nutrient contributions or diet costs from feed
  intake, converting values between as-fed and dry-matter basis, building LP
  solver coefficients or constraint bounds, or overriding nutrient reporting
  units.
---

# @vetwo/nutrition-units

Version installed in this repo: **0.0.1** (`node_modules/@vetwo/nutrition-units`).
License MIT. Author VeTwo.dev. TypeScript ^5.x, Node >= 18.

## Purpose and architectural boundaries

The package contains **all nutrition domain knowledge** (nutrient reporting
units, as-fed / dry-matter basis conversion, solver coefficient extraction)
and **zero generic unit-conversion logic**. That generic logic lives in
`@vetwo/units` (see "Dependency note" below).

Boundaries to respect when writing code:

- **One public facade for math.** Application code calls `NutritionMath` and
  `CoefficientResolver` only. Do not hand-write `/100`, `*1000` unit math, and
  do not reach into `nutrition-rules.ts` or the shared `CalculationRuleRegistry`
  except in advanced cases.
- **Hard boundary at the solver.** `CoefficientResolver` is the only place a
  `Quantity` becomes a `number`. Nothing downstream of it (the LP solver, e.g.
  HiGHS) may import `@vetwo/units` or `@vetwo/nutrition-units`; it only sees
  `number`s.
- **Configuration over code.** Reporting units are data
  (`TargetUnitRegistry`), never `if/else` branches.
- The package registers two calculation rules into `@vetwo/units`'s shared
  registry as an import side effect plus exposes other building blocks.

## Correct installation and import

The root `package.json` of this repo already declares
`"@vetwo/nutrition-units": "^0.0.1"` in `dependencies`, and it is resolved with
the project package manager (pnpm, isolated `node_modules`). Do not need to
install it again; editable files live under `node_modules/@vetwo/nutrition-units/`.

```ts
import {
  nutritionMath,
  coefficientResolver,
  BasisConverter,
  defaultTargetUnitRegistry,
  FeedSchemaLoader,
  NUTRIENT_CONTRIBUTION_RULE,
  DIET_COST_RULE,
} from '@vetwo/nutrition-units';
```

### Dependency note about @vetwo/units — read before relying on `Quantity`

`@vetwo/units` is a **required peer dependency** (its published package.json
declares it as a regular dependency, so pnpm installs it transitively —
`0.0.1` is present under `node_modules/.pnpm/@vetwo+units@0.0.1/`). Because
this repo uses pnpm's isolated layout:

- Code **inside** `@vetwo/nutrition-units` resolves `@vetwo/units` fine.
- Application code that wants to write `import { Quantity } from "@vetwo/units"`
  to build quantities must declare `@vetwo/units` in **its own** package.json;
  importing it from code whose package does not list it fails with
  `ERR_MODULE_NOT_FOUND` (pnpm does not hoist transitive deps).
- A way to stay strictly inside `@vetwo/nutrition-units`'s public API is to
  build every `Quantity` through `FeedSchemaLoader` (see below) — it returns
  ready-made `Quantity` instances and requires no direct `@vetwo/units` import.

## Verified public API

All examples below have been executed against the installed package from this
repo and reproduced the exact values shown.

### `nutritionMath: NutritionMath` — the main facade

```ts
class NutritionMath {
  constructor(
    rules?: CalculationRuleRegistry,
    targetUnits?: TargetUnitRegistry,
  );
  calculate(
    feedIntake: Quantity,
    nutrientConcentration: Quantity,
    nutrientKey: NutrientKey,
  ): Quantity;
  calculateCost(feedIntake: Quantity, pricePerKg: Quantity): Quantity;
  sum(contributions: Quantity[]): Quantity;
}
```

- `calculate(...)` — contribution = intake × concentration, normalized to the
  nutrient's registered reporting unit. Handles `%`, `mg/kg`, `Mcal/kg`,
  `IU/kg`, ... via generic dimensional analysis, not per-nutrient formulas.

```ts
const intake = Quantity.of(10, 'kg/day');
nutritionMath.calculate(intake, Quantity.of(12, '%'), 'cp'); // 1200 g/day
nutritionMath.calculate(intake, Quantity.of(0.9, '%'), 'ca'); // 90 g/day
nutritionMath.calculate(intake, Quantity.of(80, 'mg/kg'), 'fe'); // 800 mg/day
nutritionMath.calculate(intake, Quantity.of(3.2, 'Mcal/kg'), 'de'); // 32 Mcal/day
nutritionMath.calculate(intake, Quantity.of(5000, 'IU/kg'), 'vitA'); // 50000 IU/day
```

- `calculateCost(intake, pricePerKg)` — diet-cost contribution.

```ts
nutritionMath.calculateCost(intake, Quantity.of(0.35, 'cur/kg')); // 3.5 cur/day
```

- `sum(contributions)` — sums same-nutrient contributions across feeds.
  Throws on empty array; throws `UnitMismatchError` (from `@vetwo/units`) on
  dimensionally incompatible quantities.

```ts
nutritionMath.sum([
  nutritionMath.calculate(cornIntake, cornCp, 'cp'),
  nutritionMath.calculate(soyIntake, soyCp, 'cp'),
]);
```

### `coefficientResolver: CoefficientResolver` — LP solver boundary

```ts
class CoefficientResolver {
  constructor(math?: NutritionMath);
  getCoefficient(
    feedUnitIntake: Quantity,
    nutrientConcentration: Quantity,
    nutrientKey: NutrientKey,
  ): number;
  getCostCoefficient(feedUnitIntake: Quantity, pricePerKg: Quantity): number;
  getBound(quantity: Quantity, targetUnit: string): number;
}
```

```ts
coefficientResolver.getCoefficient(
  Quantity.of(1, 'kg/day'),
  Quantity.of(12, '%'),
  'cp',
); // 120
coefficientResolver.getCostCoefficient(
  Quantity.of(1, 'kg/day'),
  Quantity.of(0.35, 'cur/kg'),
); // 0.35
coefficientResolver.getBound(Quantity.of(500, 'g/day'), 'kg/day'); // 0.5
```

`getCoefficient(feedUnitIntake, ...)` is meant to be called with a
**one-unit-of-decision-variable** intake (`Quantity.of(1, "kg/day")` when the
solver's variables are kg/day); the intake must carry the `/day` rate
dimension so multiplying by `%` or `mg/kg` yields a per-day contribution
matching `kg/day` decision variables.

### `BasisConverter` (static methods) — as-fed / dry-matter basis

This is domain logic, **not** a plain unit conversion: a bare
`Quantity.to()` deliberately refuses to bridge basis tags.

```ts
static toAsFed(dmQuantity: Quantity, dryMatterPercent: Quantity): Quantity;
static toDryMatterBasis(asFedQuantity: Quantity, dryMatterPercent: Quantity): Quantity;
```

```ts
const cpDmBasis = Quantity.of(15, '% DM');
const dm = Quantity.of(88, '%');
BasisConverter.toAsFed(cpDmBasis, dm); // 13.2 % (basis tag stripped)
BasisConverter.toDryMatterBasis(Quantity.of(13.2, '%'), dm); // 15 "% DM"
```

Constraints:

- `toAsFed` throws `ConversionError` (from `@vetwo/units`) unless
  `dmQuantity.unit.basis === "DM"` and `dryMatterPercent` has exact symbol
  `"%"`.
- `toDryMatterBasis` also throws `ConversionError` if DM% is 0.
- Outcome values are IEEE-754 floats: `toAsFed(15 "% DM", 88 "%")` returns
  `13.200000000000001` — use epsilon comparisons (e.g. `toBeCloseTo`) in tests.

### `defaultTargetUnitRegistry: TargetUnitRegistry` — reporting-unit configuration

```ts
export type NutrientKey =
  | 'cp'
  | 'lys'
  | 'methionine'
  | 'metCys'
  | 'ee'
  | 'cf'
  | 'ndf'
  | 'adf'
  | 'ash'
  | 'starch'
  | 'sugar'
  | 'tdn'
  | 'ca'
  | 'p'
  | 'availableP'
  | 'mg'
  | 'k'
  | 'na'
  | 'cl'
  | 's'
  | 'fe'
  | 'mn'
  | 'cu'
  | 'zn'
  | 'co'
  | 'i'
  | 'se'
  | 'vitA'
  | 'vitD'
  | 'vitE'
  | 'de'
  | 'me'
  | 'nel'
  | 'cost';

class TargetUnitRegistry {
  getTargetUnit(nutrientKey: NutrientKey): string;
  override(nutrientKey: NutrientKey, unitSymbol: string): void;
}
```

Default reporting units (verified against `src/target-unit-registry.ts`):

| Category        | Nutrients                                                                                      | Unit       |
| --------------- | ---------------------------------------------------------------------------------------------- | ---------- |
| Macro nutrients | `cp`, `lys`, `methionine`, `metCys`, `ee`, `cf`, `ndf`, `adf`, `ash`, `starch`, `sugar`, `tdn` | `g/day`    |
| Macro minerals  | `ca`, `p`, `availableP`, `mg`, `k`, `na`, `cl`, `s`                                            | `g/day`    |
| Trace minerals  | `fe`, `mn`, `cu`, `zn`, `co`, `i`, `se`                                                        | `mg/day`   |
| Vitamins        | `vitA`, `vitD`, `vitE`                                                                         | `IU/day`   |
| Energy          | `de`, `nel`                                                                                    | `Mcal/day` |
| Energy          | `me`                                                                                           | `Kcal/day` |
| Economics       | `cost`                                                                                         | `cur/day`  |

`override(nutrientKey, unitSymbol)` changes reporting without forking. The
default `nutritionMath` facade reads the shared `defaultTargetUnitRegistry` at
call time, so overrides affect its results:

```ts
defaultTargetUnitRegistry.getTargetUnit('vitA'); // "IU/day"
defaultTargetUnitRegistry.override('me', 'Mcal/day'); // now "Mcal/day"
```

### `FeedSchemaLoader` — unit-map JSON → Quantity factories

`UnitSchema` mirrors the host application's unit-map JSON; the loader is the
single place that needs to know the schema's shape. It builds `Quantity`
factories; it performs zero calculations.

```ts
interface UnitSchema {
  feed: {
    asFed: Record<string, string>;
    dryMatterBasis: Record<string, string>;
  };
  animal: Record<string, string>;
  requirements: Record<string, string>;
  solver: Record<string, string>;
  feedConstraints: Record<string, string>;
  mineralsLimits: Record<string, string>;
  economics: Record<string, string>;
}

class FeedSchemaLoader {
  constructor(schema: UnitSchema);
  asFed(field, value: number): Quantity;
  dryMatterBasis(field, value: number): Quantity;
  requirement(field, value: number): Quantity;
  animal(field, value: number): Quantity;
  economics(field, value: number): Quantity;
  feedConstraint(field, value: number): Quantity;
}
```

```ts
const loader = new FeedSchemaLoader(schemaJson);
loader.asFed('cp', 12); // Quantity(12, "%")
loader.dryMatterBasis('cp', 13.6); // Quantity(13.6, "% DM")
loader.requirement('cp', 480); // Quantity(480, "g/day")
loader.animal('bodyWeight', 450); // Quantity(450, "kg")
loader.economics('feedPrice', 0.35); // Quantity(0.35, "cur/kg")
loader.feedConstraint('maxKg', 3); // Quantity(3, "kg/day")
```

### Registered calculation rules (advanced)

Both rules are registered as an **import side effect of
`@vetwo/nutrition-units`** into the shared registry:

```ts
import {
  NUTRIENT_CONTRIBUTION_RULE,
  DIET_COST_RULE,
} from '@vetwo/nutrition-units';
// registry keys: "nutrition.nutrientContribution", "nutrition.dietCost"
// both apply: feedIntake.multiply(other) — no hand-written /100 or *1000 anywhere
```

## Types in brief

- `NutrientKey` (union of nutrient keys, above) — parameter of
  `calculate`/`getCoefficient`; passing an unknown key is a **compile-time**
  error.
- `UnitSchema` — see `FeedSchemaLoader` above.
- `Quantity` and the error classes (`UnitMismatchError`, `ConversionError`,
  `DimensionError`, `UnsupportedUnitError`, ...) are **exported by
  `@vetwo/units`**, not by this package. Re-exported types here:
  `NutrientKey`, `UnitSchema`.

## Validation and testing guidance in this repo

- Test runner: Vitest, `packages/core/test/*.test.ts` (see
  `packages/core/vitest.config.ts`, `include: ["calc/**", "cli/**", "test/**"]`).
  The convention is explicit imports: `import { describe, expect, it } from "vitest";`.
- A working smoke test of this package's public API exists at
  `packages/core/test/nutritionUnits.test.ts` — run it with
  `pnpm -C packages/core exec vitest run test/nutritionUnits.test.ts`.
- Reference values to assert against (verified): `calculate(10 "kg/day",
  12 "%", "cp")` → `1200 g/day`; `fe` 80 mg/kg × 10 kg/day → `800 mg/day`;
  `getCoefficient(1 "kg/day", 12 "%", cp)` → `120`;
  `getBound(500 "g/day", "kg/day")` → `0.5`;
  `toAsFed(15 "% DM", 88 "%")` → `13.2` (float ≈ 13.200000000000001).
- Use `toBeCloseTo` (or an epsilon) for float comparisons; compare base-unit
  values via `quantity.toBase().value` rather than raw `value` when units may
  differ.
- Type-check the consuming package with
  `pnpm -C packages/core run check-types` (tsc `--noEmit`, tsconfig excludes
  `test/`) or `pnpm -C packages/core run test:types` (includes `test/`).

## Common mistakes to avoid

1. **Hand-writing unit math** (`cp / 100 * kg`, `mg / 1000`) instead of using
   the facades — this defeats the whole point of the package.
2. **Passing bare numbers** instead of `Quantity` values: `nutritionMath.calculate`
   requires real `Quantity` instances (e.g. via `FeedSchemaLoader` or
   `Quantity.of`), otherwise you get a runtime `TypeError`/`undefined` unit.
3. **Forgetting the per-day rate dimension**: intake must be `"kg/day"`-style;
   `Quantity.of(x, "kg")` times `"%"` yields a mass contribution with no
   `/day`, which will not match per-day requirements or solver bounds.
4. **Trying `Quantity.to()` across basis** (as-fed ↔ DM): plain `to()` refuses
   to bridge basis tags — that conversion needs `BasisConverter` plus the
   feed's DM%.
5. **Feeding `BasisConverter` the wrong shapes**: DM quantity must carry the
   `"DM"` basis tag and DM% must be exactly `"%"`, or it throws.
6. **Letting the solver import this package** — everything past
   `CoefficientResolver` must be plain `number`s.
7. **Assuming `me` is `Mcal/day`** — the default is `Kcal/day` (spec); only an
   explicit `override("me", "Mcal/day")` changes it.
8. **Importing `@vetwo/units` from a package that does not declare it** and
   expecting hoisting — pnpm will not resolve it; see "Dependency note".

## References (preserve — do not modify node_modules)

- Full published docs and API reference:
  `node_modules/@vetwo/nutrition-units/README.md` (443 lines; the primary
  source of truth for this skill).
- Shipped runnable examples:
  `node_modules/@vetwo/nutrition-units/src/examples/lp-builder-example.ts`
  (feed row → HiGHS-ready constraint row),
  `.../validation-example.ts` (dimensional-safe range checks),
  `.../report-generator-example.ts` (report formatting with `formatQuantity`).
- `node_modules/@vetwo/nutrition-units/CHANGELOG.md`.
- Upstream repo: https://github.com/vetwo/nutrition-units#readme
- `packages/core/test/test.ts` in this repo mirrors the README quick start
  (note: it imports `@vetwo/units` directly — see the dependency note above).
