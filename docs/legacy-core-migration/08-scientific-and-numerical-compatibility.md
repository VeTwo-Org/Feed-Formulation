# 08 Scientific & Numerical Compatibility Register

Purpose: make every legacy numerical convention explicit so migration preserves
behavior or records an approved, tested change. No values are invented.

## 1. Four-Way Data Provenance Classification

| Category      | Meaning                                                   | Examples in this repository                                                                                                                    |
| ------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **Canonical** | Authoritative source data; never edited by migration/docs | `data/{species}/*.json` (feeds, requirements, feed-constraints, consumption, diet-proportion, mineral limits, units), `data/shared/feeds.json` |
| **Generated** | Derived outputs; never hand-edited                        | `packages/feed-data-*/` generated JS/JSON packages; `generated/` formats                                                                       |
| **Runtime**   | Values observed during actual execution                   | Test results, solver outputs, E2E traces (only when actually captured)                                                                         |
| **Derived**   | Computed/transformed values                               | Unit conversions, normalized requirement outputs, DFI kg/day, LP coefficients, nutrient totals, meta fractions                                 |

Migration artifacts must label values with these categories and never fabricate
runtime traces or scientific values.

## 2. Units & Basis Conventions

| Quantity                                       | Legacy representation                         | New-layer convention                                                                                             | Compatibility requirement                                                                  |
| ---------------------------------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Feed composition (`cp`, `ca`, `p`, `dm`, etc.) | `%` of DM                                     | Feed-data JSON validated with declared units in `units` metadata                                                 | Preserve numeric precision; conversions only via `@vetwo/units` + `@vetwo/nutrition-units` |
| Feed DE                                        | `Mcal/kg DM`                                  | Requirement DE reported for Horse as `Mcal/kg` derived from `Mcal/day` using actual animal weight                | Formula must be identical to documented conversion; check rounding/precision               |
| Feed amount / decision variable                | kg DM                                         | kg DM (model variable)                                                                                           | Same basis; no implicit as-fed/moisture conversion                                         |
| Nutrient requirements                          | `reqCP_kg`, `reqDE_mcal`, `reqCa_g`, `reqP_g` | Requirements normalization outputs supported CP in `kg`; Horse DE in `Mcal/kg` with source values/units attached | Preserve source values/units; explicit conversions only                                    |
| Minerals in result                             | Solver kg → report grams                      | Same target unit after migration                                                                                 | Convert `kg → g ×1000` exactly once                                                        |
| Consumption                                    | `%` of body weight range in canonical data    | `Quantity.of(value,"%").toBase().value * weightKg` → `kg/day`                                                    | No rounding introduced; `%` preserved until calculator                                     |
| Ca/P LP terms                                  | `(ca/100)*1000` g/kg DM                       | Same linear coefficients                                                                                         | Preserve conversion factor 1000                                                            |
| Dry matter                                     | `dm_kg = Σ f_i`                               | Same                                                                                                             | No implicit default (e.g., no 0.9)                                                         |

## 3. Legacy Formula Compatibility Requirements

Every formula below must be reproduced identically (or changed only via an
approved decision with updated tests):

| Formula / rule             | Legacy behavior                                                                                                       | Risk if altered                                                      |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| CP balance                 | `Σ (cp_i/100)*f_i - cp_dev_pos + cp_dev_neg = reqCP_kg`                                                               | Different feasible set / deviations                                  |
| `cpTolerancePct`           | Defaults to `2`; **unused in CP equality**                                                                            | Applying it would change legacy results — explicit decision required |
| DE floor                   | `Σ de_i * f_i >= reqDE_mcal`                                                                                          | Feed/energy feasibility changes                                      |
| Ca target                  | `[max(reqCa - reqCa*tol%, limit.min), min(reqCa + reqCa*tol%, limit.max)]`                                            | Mineral feasibility                                                  |
| P target                   | `[max(reqP - reqP*tol%, limit.min), min(reqP + reqP*tol%, limit.max)]`                                                | Mineral feasibility                                                  |
| Ratio locks                | `anchor.ratio * v - v.ratio * anchor = 0`                                                                             | Relative feed proportions                                            |
| Roughage/concentrate ratio | ±2.5% tolerance band; only when both groups non-empty                                                                 | Group composition                                                    |
| `forageFractionOverride`   | Fix roughage sum to `override * intake.min`                                                                           | Forage inclusion                                                     |
| Intake resolution          | Range input collapsed to `.max`                                                                                       | Available dry matter                                                 |
| Variable bounds            | `lower = minKg ?? 0`; `upper = min(intake.max, maxKg, hardMaxKg, hardMaxFraction*intake.max)`; throw if lower > upper | Solver domain                                                        |
| Coefficient trimming       | `parseFloat(n.toFixed(8)).toString()`; drop `                                                                         | coef                                                                 | <= 1e-9` | LP coefficients / matrix |
| Objective                  | Forced: `cp_dev_pos + cp_dev_neg`; Soft adds `0.000001` per feed variable                                             | Chosen solution among alternatives                                   |
| Solution zeroing           | `abs(primal) < 1e-6 → 0`                                                                                              | Reported feed amounts                                                |
| Nutrient totals            | CP `kg*cp/100`; DE `kg*de`; Ca/P `kg*%*10`; `dm_kg` sum                                                               | Report correctness                                                   |
| Warning thresholds         | Limit warning thresholds (`warningKg`/`warningFraction`); DE warning below `reqDE_mcal * 0.98`                        | User warnings                                                        |
| Meta fractions             | `component / totals.dm_kg`                                                                                            | UI percentages                                                       |
| Legacy horse DFI helper    | `DFI` rounds to 2 decimals (note: distinct from new consumption calculator)                                           | Horse UI displays / parity boundary                                  |

## 4. Numerical Tolerance & Determinism Policy

- Solver tolerances are not loosened during migration; adapter defaults must be
  compared against legacy behavior.
- LP/MIP solution assignments may be non-unique. Parity on optimal solutions
  must compare: feasibility (constraint satisfaction and bounds), nutrient
  totals within an explicit tolerance, reported objective, and result status.
  Identical feed assignments must **not** be required unless uniqueness is
  proven or a deterministic tie-break exists.
- Zeroing thresholds are part of observable behavior (`1e-6`) and must be tested
  at boundaries.
- `trimNumber` (`toFixed(8)`) and coefficient-drop threshold (`1e-9`) are
  observable; tests must cover values just above/below the cutoff.
- Denormalized/tiny solver values should be normalized consistently with legacy
  reporting.

## 5. Rounding & Precision Policy

- Preserve original data precision from canonical JSON.
- Do not introduce new rounding in conversions; use `@vetwo/units` quantities.
- Any rounding observed in legacy (e.g., Horse helper `DFI` to 2 decimals) must
  be preserved where that API is kept, or explicitly replaced with a documented
  decision and parity test.

## 6. Behavior on Missing / Non-Uniform Data

- Do not invent missing scientific values, requirement fields, mineral limits,
  units, or conversions.
- Known gaps must remain explicit errors/unavailable states:
  - Poultry: empty feeds and requirements.
  - Beef/Goat: requirements missing `cp`/`de` in provider paths.
  - Sheep: `dm_percent: "% Body Weight"` unsupported unit blocks full lookup.
  - Rabbit: DE basis ambiguous.
  - Non-horse: no consumption dataset, no mineral-limit dataset, no registered
    status resolver (except display-name metadata).
- Three-state honesty: distinguish "supported and computed", "canonical data
  absent/empty", and "unsupported capability" in API outputs and UI.

## 7. Parity Acceptance Rule

A formula/unit migration step is complete only when:

1. Legacy behavior is captured as characterization fixtures from actual code.
2. New implementation reproduces identical results within declared tolerances.
3. Any intentional difference is documented, approved, and covered by a test that
   asserts the new behavior explicitly.
