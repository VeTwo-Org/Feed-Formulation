# 03 Calc Deep Dive — Legacy `formulate()` Forensic Analysis

All statements below are derived from reading the actual legacy source files
listed in `02-legacy-core-inventory.md`. No formulas were invented and no
legacy source was modified.

## 1. End-to-End Legacy Pipeline

Public entry: `formulate()` in `packages/core/calc/main.ts`.

Observed execution order:

```text
validateDietInput
  → prepareContext
  → buildObjective
  → buildLPModel
  → solveModel
  → extractSolution
  → buildWarnings
  → buildResult
```

Each stage is a synchronous function; only `solveModel` touches the HiGHS WASM
singleton.

### 1.1 `validateDietInput`

Structural validation of `DietFormulationInput` via Zod schemas under
`validation/schema/`. Schemas enforce positive ranges and required fields but
carry **no scientific defaults and no embedded datasets**. Business-rule
validation runs later inside `prepareContext` through
`validateBusinessRules` (`BusnissLogic`), whose observed check order is:

1. feed database
2. animal
3. feed selections
4. ratios
5. limits
6. impossible cases (`detectImpossibleCases`)

`validateFeedSelections` enforces feed-group type mapping and duplicate feed
detection. `detectImpossibleCases` performs pre-solve feasibility screening
including empty DB/no feeds, feed type mismatch, constraint contradictions,
intake vs bounds, ratio lock sum/conflicts, roughage/concentrate ratio
reachability, forage override conflicts, and nutrient feasibility via a
fractional-knapsack `computeNutrientBounds` check.

### 1.2 `prepareContext`

Observed responsibilities:

- Defaults `cpTolerancePct = 2` when the caller omits it.
- Resolves a range `Intake` input to its `.max` endpoint before building
  variables/limits.
- Auto-includes minerals by feed `type` prefix.
- Executes `validateBusinessRules`; on success logs
  `Business Validation Passed`.
- Builds `VarEntry` columns consumed by objective and LP construction.
- Emits debug `console.log` output for `limits` and `vars`
  (side effect in production path — recorded as legacy maintenance quirk).

### 1.3 `buildObjective`

- Forced objective: `cp_dev_pos + cp_dev_neg` (deviation variables around the
  CP target equality).
- Soft objective: adds `0.000001` to each feed variable's objective
  coefficient (`epsilon` tie-breaker/diversity nudge).

### 1.4 `buildLPModel` — exact construction rules

From `packages/core/calc/solver/buildLPModel.ts`:

- Numbers are serialized with
  `trimNumber = parseFloat(n.toFixed(8)).toString()`.
- Terms with `|coef| <= 1e-9` are dropped.
- **CP constraint**: equality
  `Σ (cp_i / 100) * f_i - cp_dev_pos + cp_dev_neg = reqCP_kg`.
  Only feeds actually present contribute. `cpTolerancePct` is **not** used in
  this equality in the observed LP construction.
- **DE constraint**: lower bound `Σ de_i * f_i >= reqDE_mcal`, where `de_i` is
  the feed's DE per kg DM.
- **Ca / P constraints** (per-feed g terms `caTerms = (ca/100)*1000`,
  `pTerms = (p/100)*1000`; DE terms are `deTerms = de`):
  target interval is
  `[max(req - req*tol%, limit.min), min(req + req*tol%, limit.max)]`.
- **Ratio locks**: equality `anchor.ratio * v - v.ratio * anchor = 0` for each
  requested relative feed ratio.
- **Roughage / concentrate ratio**: default tolerance ±2.5% creates min/max
  constraints **only when both groups are non-empty**.
- **`forageFractionOverride`**: fixes the roughage sum to
  `override * intake.min`.
- **Variable bounds**: lower bound `minKg ?? 0`;
  upper bound `min(intake.max, maxKg, hard maxKg, hard maxFraction * intake.max)`.
  If `lower > upper`, construction throws.

### 1.5 `solveModel`

- Obtains the singleton HiGHS WASM solver via `getHighs()` (`solver/high.ts`).
- Passes LP text directly.
- Treats solution as solved iff solver status matches `/optimal/i`.

### 1.6 `extractSolution`

- Maps solution columns back to feed/mineral variables.
- Zeroes values with `abs(primal) < 1e-6`.

### 1.7 `sumNutrients` (used by result building)

For each used feed amount `kg` (kg DM):

| Nutrient          | Formula                           | Output unit |
| ----------------- | --------------------------------- | ----------- |
| Crude protein     | `CP_kg = kg * (cp_% / 100)`       | kg          |
| Digestible energy | `DE = kg * de_per_kg`             | Mcal        |
| Calcium           | `Ca_g = kg * (ca_% / 100) * 1000` | g           |
| Phosphorus        | `P_g = kg * (p_% / 100) * 1000`   | g           |
| Dry matter        | `dm_kg = Σ kg` over feeds         | kg          |

Note `kg * % * 10` is arithmetically identical to
`kg * (%/100) * 1000`, i.e. percentage-of-DM converted to grams.

### 1.8 `buildRows` and `buildResult`

- Result rows include the NR (nutrient requirements) row, one row per used
  feed, and a `Total Achieved` row.
- Mineral rows are reported in **grams**.
- Used minerals are converted from solver amounts (kg) to grams in `buildResult`
  (`kg → g`).
- Meta fractions divide each component by `totals.dm_kg` to express contribution
  shares of total dry matter.

### 1.9 `buildWarnings`

Warnings are emitted when:

- Any constraint marked `warning` or `hard` is exceeded relative to
  `warningKg` or `warningFraction` thresholds, and/or
- Achieved DE falls below `reqDE_mcal * 0.98` (a 2% shortfall threshold).

## 2. Mathematical Transparency Register (legacy)

### 2.1 Feed bounds

```text
lower_i = minKg_i ?? 0
upper_i = min(intake.max, maxKg_i, hardMaxKg_i, hardMaxFraction_i * intake.max)
```

- Symbols: `lower_i`, `upper_i` kg DM; `minKg_i`/`maxKg_i` caller feed constraints;
  `hardMaxKg_i` hard cap; `hardMaxFraction_i` fraction of resolved intake.
- Failure: throws when `lower_i > upper_i`.

### 2.2 CP balance equality

```text
Σ_i (cp_i / 100) * f_i - cp_dev_pos + cp_dev_neg = reqCP_kg
f_i, cp_dev_pos, cp_dev_neg, reqCP_kg in kg
cp_i in % of DM
```

`cp_dev_pos`/`cp_dev_neg` are nonnegative deviation variables minimized by the
force objective. `reqCP_kg` is the animal's total CP requirement in kg.

### 2.3 DE requirement floor

```text
Σ_i de_i * f_i >= reqDE_mcal
de_i in Mcal/kg DM, f_i in kg DM, reqDE_mcal in Mcal
```

### 2.4 Calcium and phosphorus interval

```text
Ca terms: Σ_i (ca_i / 100) * 1000 * f_i
         ∈ [max(reqCa_g - reqCa_g * tol%, limitMinCa),
            min(reqCa_g + reqCa_g * tol%, limitMaxCa)]

P terms:  Σ_i (p_i / 100) * 1000 * f_i
         ∈ [max(reqP_g - reqP_g * tol%, limitMinP),
            min(reqP_g + reqP_g * tol%, limitMaxP)]
```

Units: feed `ca_i`, `p_i` in % DM; coefficients converted to g per kg DM;
`reqCa_g`, `reqP_g`, and limits in g.

### 2.5 Ratio lock

```text
anchor.ratio * v - v.ratio * anchor = 0
```

Feeds `anchor` and `v` in kg DM; `ratio` dimensionless relative proportion.

### 2.6 Roughage/concentrate ratio

Default tolerance `±2.5%` around the target ratio, encoded as min/max
constraints only when both the roughage and concentrate groups contain at least
one feed.

### 2.7 Forage fraction override

```text
Σ_{roughage} f_i = override * intake.min
```

`override` dimensionless fraction; `intake.min` kg DM.

### 2.8 Objective functions

```text
Forced: minimize (cp_dev_pos + cp_dev_neg)
Soft:   minimize (cp_dev_pos + cp_dev_neg + 0.000001 * Σ_i f_i)
```

### 2.9 Report totals

```text
CP_kg = Σ_i f_i * cp_i / 100
DE    = Σ_i f_i * de_i
Ca_g  = Σ_i f_i * ca_i / 100 * 1000
P_g   = Σ_i f_i * p_i / 100 * 1000
dm_kg = Σ_i f_i
meta share_k = component_k / dm_kg
```

## 3. Units & Descriptions

| Quantity                                    | Source representation                         | Runtime unit             | Notes                                    |
| ------------------------------------------- | --------------------------------------------- | ------------------------ | ---------------------------------------- |
| Feed `cp`, `ca`, `p`, `dm`, other fractions | percent (`%` of DM)                           | % DM                     | Converted in LP/report formulas as shown |
| Feed `de`                                   | `Mcal/kg DM`                                  | Mcal/kg DM               | Multiplied by kg DM                      |
| Feed amount `f_i`                           | decision variable                             | kg DM                    | Zeroed below `1e-6`                      |
| Intake                                      | range or scalar kg DM                         | resolved to `.max` kg DM | Range endpoint choice is legacy behavior |
| Requirements                                | `reqCP_kg`, `reqDE_mcal`, `reqCa_g`, `reqP_g` | kg, Mcal, g, g           | Total daily requirements                 |
| Minerals                                    | solver kg → report g                          | g                        | Conversion in result builder             |

There is **no implicit moisture/as-fed conversion** in the legacy formulas;
amounts are managed on a DM basis as consumed by the LP.

## 4. Validation & Failure Paths (legacy)

- Structural failures come from Zod schema validation in `validateDietInput`.
- Business validation failures throw structured errors from
  `validation/errors/Business.error.ts` with codes listed in doc `02`.
- Pre-solve impossible cases are rejected before calling HiGHS.
- LP build throws if variable bounds are inconsistent (`lower > upper`).
- Solver non-optimal status fails the formulation (no fallback/retry).

## 5. Verified Legacy Quirks & Hazards (do not silently "fix" during migration)

1. `cpTolerancePct` defaults to `2` but is **not** applied to the CP equality
   in `buildLPModel`; it is also unused there when explicitly supplied. Decide
   explicitly whether parity preserves this behavior or a future phase
   introduces a tolerance (requires approval + tests).
2. Range intake is collapsed to `.max`, and `forageFractionOverride` multiplies
   by `intake.min` — mixed endpoint semantics.
3. `forceDynamicFormulation.ts` contains a dead non-exported `prepareContext`
   that throws `Function not implemented`; its example uses obsolete feed IDs.
4. Legacy `formulate()` has only Horse mineral-limit data; non-horse species
   cannot be safely formulated through it.
5. `horse/funcs/func.ts` hardcodes mineral feed IDs (`dicalcium_phosphate`,
   `limestone`), fixed addon formulas, and rounds DFI to 2 decimals;
   `horse/horse.ts` hardcodes `barseem_hay` / `wheat_straw_horse`.
6. `console.log(limits)` and `console.log(vars)` debug output is present in the
   production path.
7. `solveModel` uses a module singleton HiGHS WASM instance (concurrency and
   initialization-state hazards).
8. `global/general_Functions.ts` is entirely commented-out old Pearson-LP code;
   `global/filterFeed.ts` is a simple object-filter utility.

## 6. Non-Mathematical Operations

- Input schema checks, business rule checks, and impossible-case detection are
  validation/feasibility logic, not calculations; they do not alter requirements.
- Feed selection filtering and mineral auto-inclusion are deterministic
  selection/transformation steps.
- Result row assembly, warning generation, and meta-share mapping are
  transformations of computed values; only `sumNutrients` and `meta share`
  perform arithmetic beyond LP coefficient scaling.
