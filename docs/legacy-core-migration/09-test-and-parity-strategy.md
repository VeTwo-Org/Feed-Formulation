# 09 Test & Parity Strategy

Goal: prove that moving legacy `calc` logic onto the new architecture preserves
scientific, numerical, validation, and API behavior — or that every difference is
explicitly approved and tested.

## 1. Test Layers

### 1.1 Characterization Tests (Phase 02)

Capture **current legacy behavior** before refactoring:

- Run `formulate()` (and soft variant) on representative small fixtures built
  from canonical data only (Horse is the only currently safe formulation species
  due to mineral registry; non-horse cases must assert current failure mode).
- Record:
  - input JSON (canonical values only),
  - resolved constraints/bounds (including range-to-`.max`, bound min formula,
    drops at `|coef| <= 1e-9`, `toFixed(8)` serialization),
  - solver status and full result (feed amounts after `1e-6` zeroing, nutrient
    rows, totals, minerals in grams, meta fractions, warnings),
  - error codes for invalid inputs (all `Business.error` codes reachable).
- Capture edge cases already identified:
  - `cpTolerancePct` omitted vs provided (document unused in CP equality),
  - `forageFractionOverride` with `intake.min` vs resolved `.max`,
  - `lower > upper` bound throw,
  - DE at `0.98 * reqDE_mcal` boundary for warning,
  - ratio lock and roughage/concentrate ±2.5% cases (both groups empty/non-empty),
  - zeroed solution at `abs = 1e-6` and `|coef| = 1e-9` boundaries.
- Fixtures must be frozen artifacts; no generated expectations from formula
  guesses.

### 1.2 Independent Mathematical / Oracle Tests (Phase 03+)

- Hand-verifiable fixtures for each formula (small feed sets, exact arithmetic).
- Independent LP solve or analytical expected values to avoid circular
  "new implementation equals new implementation".
- Unit conversion tests via `@vetwo/units` / `@vetwo/nutrition-units`: `%` of
  body weight → kg/day, feed `% DM` → g coefficients, kg → g minerals,
  requirement DE `Mcal/day` → `Mcal/kg` for Horse.

### 1.3 Differential Parity Tests (Phase 06–08)

Compare legacy path vs new path on the same canonical fixtures and assert:

- validation outcome and error codes,
- variable bounds and LP/model coefficients (within explicit serialization
  tolerance; account for `toFixed(8)` legacy formatting),
- objective sense/coefficients and deviation-variable setup,
- solver status and objective value,
- nutrient totals (CP kg, DE Mcal, Ca/P g, dm_kg) and mineral reports,
- warnings and warning thresholds,
- meta fractions,
- identifiability of non-unique solutions: for non-unique optima, assert
  **feasibility + objective + nutrients** rather than identical feed vectors;
  where deterministic tie-breaking is introduced, record it as an explicit
  decision.

Tolerance policy: exact for boolean/enums/error codes; small numerical tolerance
(`<= 1e-6` unless justified from legacy `toFixed(8)`/solver precision) for
objective/nutrients; exact threshold behavior for `1e-6` zeroing and warning
boundaries.

### 1.4 Property & Edge Tests

- Invalid inputs: missing fields, wrong types, negative/zero values, NaN/Infinity,
  duplicate feeds, wrong group mapping, unequal intake endpoints (`low > high`),
  conflicting ratio locks, impossible nutrient bounds.
- Missing data/unsupported species: Poultry empty data, missing mineral limits,
  missing consumption, unsupported units (Sheep `% Body Weight`), Rabbit DE basis
  ambiguity, Beef/Goat missing requirement fields.
- Units: dimensional mismatch errors, basis conversions, invalid quantities.
- Solver: infeasible/unbounded/time-limit status mapping, deterministic repeated
  runs with `HighsAdapter` mutex/singleton and `GlpkAdapter`, session disposal
  double-dispose guards.
- Adapters: `SolveCapabilities` reporting (QP unsupported), MIP/integer variables
  if used later.

### 1.5 Integration Tests

- Full new pipeline: raw species inputs → validation (Horse) → status →
  requirements → consumption/DFI where supported → formulation model →
  optimization-core validation → adapter solve → normalized result → warnings.
- Species-agnostic boundary tests: shared engines with mock resolvers for
  non-horse species (as existing requirements tests do); mocks are clearly
  labeled and never promoted to real data.
- Data pipeline guards: `pnpm data:validate`, `pnpm data:check`, `pnpm data:test`
  stay green; generated packages byte-checked against canonical data.

### 1.6 Public API Compatibility Tests

- Lock existing subpath exports and representative type/runtime shapes:
  `.`, `./force`, `./soft`, `./requirements`, `./consumption`, `./workflow`,
  `./animal-status`, `./validation`.
- During transition, compatibility wrappers must return legacy-shaped results.
- Workflow-learning dependency direction test: core must not depend on
  `@vetwo/feed-workflow-learning`.

### 1.7 UI Feature Parity (Pending Species Formulation Tables)

For the deferred per-species formulation-table subpage:

- Render from canonical species data only; preserve monochrome token system
  (`tokens/tokens.css`).
- Explicit empty/unavailable state for Poultry (no feeds/requirements) and other
  unavailable capabilities; never substitute invented values or cross-species
  formulas.
- Snapshot/behavior tests for all species routes and unavailable states.

## 2. Commands & Gates (current baselines)

| Gate                          | Command                                                              | Current baseline                                                                     |
| ----------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Core types                    | `pnpm --dir packages/core check-types`                               | pass                                                                                 |
| Core tests                    | `pnpm --dir packages/core test`                                      | pass (1228)                                                                          |
| Data validation               | `pnpm data:validate`                                                 | pass                                                                                 |
| Data sync                     | `pnpm data:check`                                                    | pass                                                                                 |
| Core workflow audit           | `pnpm --dir packages/core workflow:audit`                            | pass (0/0/0)                                                                         |
| Optimization tests            | per-package `pnpm --dir packages/optimization-* test`                | pass (core 1, highs 6, glpk 6, bench 1)                                              |
| Workflow-learning tests       | `pnpm --dir packages/workflow-learning test`                         | pass (73)                                                                            |
| Workflow-learning audit       | `pnpm --dir packages/workflow-learning workflow:audit`               | pass (0/0/0)                                                                         |
| Whitespace hygiene            | `git diff --check`                                                   | pass                                                                                 |
| **Known non-gates currently** | `workflow-learning verify`, root `tsc --noEmit`, core `format:check` | pre-existing failures documented in doc `01`; must not be treated as new regressions |

## 3. Parity Definition of Done per Matrix Entry

A symbol marked migrated/replaced must have:

1. Characterization fixture (if legacy behavior existed).
2. New-path unit tests.
3. Differential parity test (for calculations/validation/results).
4. Documented intentional deviations (if any) approved by domain decision.
5. Updated matrix status and phase report trace.

## 4. Test Hygiene Rules

- No fabricated runtime traces or scientific values; fixtures come from
  canonical data or are explicitly labeled synthetic test inputs.
- Do not weaken tolerances to make tests pass.
- Do not delete legacy tests before the corresponding `REMOVE_AFTER_PARITY`
  criterion is satisfied.
- Keep `git diff --check` clean and run only scoped safe checks.
