# 02 Legacy Core Inventory

Inventory of `packages/core/calc/` and its immediate legacy dependencies, as
verified from source during Phase 01. Statuses reference the migration matrix
in `06-legacy-to-new-migration-matrix.md`.

## 1. Directory Map

| Path                                            | Role                                                                                                                           | Classification             |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------- |
| `packages/core/calc/main.ts`                    | Public `formulate()` orchestration                                                                                             | Legacy core                |
| `packages/core/calc/softDynamicFormulation.ts`  | Alternate soft-objective entry wrapper                                                                                         | Legacy core                |
| `packages/core/calc/forceDynamicFormulation.ts` | Draft/partial forced-formulation variant with dead non-exported `prepareContext(input)` that throws "Function not implemented" | Legacy draft               |
| `packages/core/calc/engine/`                    | Validation/context/objective/solve/extract/result/warning stages                                                               | Legacy core                |
| `packages/core/calc/solver/`                    | Direct HiGHS singleton (`high.ts`), LP text builder (`buildLPModel.ts`), variables (`vars.ts`), nutrient summation (`sum.ts`)  | Legacy core                |
| `packages/core/calc/types/`                     | `Solver.types.ts`, `horse.types.ts`, `global.types.ts`                                                                         | Legacy public/domain types |
| `packages/core/calc/speciesData.ts`             | Hardcoded horse feeds/minerals + sheep requirements import                                                                     | Legacy stub/data glue      |
| `packages/core/calc/mineralLimitation.ts`       | Mineral limit registry — **horse only**                                                                                        | Legacy data adapter        |
| `packages/core/calc/nutritionUnits.ts`          | Legacy nutrition unit helpers/formulas                                                                                         | Legacy core                |
| `packages/core/calc/horse/`                     | Horse-specific heuristics: `horse.ts`, `funcs/func.ts`                                                                         | Legacy domain logic        |
| `packages/core/calc/global/`                    | `filterFeed.ts` helper; `general_Functions.ts` entirely commented-out old Pearson-LP code                                      | Legacy utils / dead code   |
| `packages/core/calc/validation/`                | Zod input schemas + `BusnissLogic` business validation + error classes                                                         | Legacy validation          |
| `packages/core/calc/validation/business-input/` | Newer staged input validation (animal/feed/pipeline), Horse implemented only                                                   | New architecture (in core) |
| `packages/core/calc/requirements/`              | New requirements provider/resolver/workflow (7 species data)                                                                   | New architecture           |
| `packages/core/calc/consumption/`               | New Horse DFI consumption provider/calculator/workflow                                                                         | New architecture           |
| `packages/core/calc/animal-status/`             | New species-agnostic status engine + Horse resolver + display-name adapter                                                     | New architecture           |
| `packages/core/calc/animal-condition/`          | New manual/automatic condition resolution                                                                                      | New architecture           |
| `packages/core/calc/guided-feed/`               | New guided diet proportion → kg feeding helper (Horse only data)                                                               | New architecture           |
| `packages/core/calc/workflow/`                  | Workflow definitions/trace/validation (being migrated to `@vetwo/feed-workflow-learning`)                                      | Shared infrastructure      |
| `packages/core/cli/runTest.ts`                  | CLI example harness invoking legacy calculator                                                                                 | Legacy consumer            |

## 2. Symbol-Level Inventory

### 2.1 Orchestration (`main.ts`)

| Symbol        | Signature / shape (observed)                                                                                                      | Purpose                                |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| `formulate`   | takes `DietFormulationInput`, returns `DietFormulationResult`                                                                     | Legacy end-to-end formulation pipeline |
| Internal flow | `validateDietInput → prepareContext → buildObjective → buildLPModel → solveModel → extractSolution → buildWarnings → buildResult` | Fixed stage order                      |

Observed behaviors:

- Objective selection: forced objective uses `cp_dev_pos + cp_dev_neg`;
  soft objective adds `0.000001` per feed variable.
- `prepareContext` defaults `cpTolerancePct = 2` when omitted; resolves range
  intake to the `.max` value; auto-includes minerals by type prefix; runs
  business validation and logs `Business Validation Passed`.

### 2.2 Engine stage files

| File                        | Exported symbol(s)  | Responsibility                                                                 |
| --------------------------- | ------------------- | ------------------------------------------------------------------------------ |
| `engine/validateInput.ts`   | `validateDietInput` | Structural/schema validation of `DietFormulationInput`                         |
| `engine/prepareContext.ts`  | `prepareContext`    | Normalizes input, builds feed/mineral variables (`VarEntry`), applies defaults |
| `engine/buildObjective.ts`  | `buildObjective`    | Builds objective coefficient specification (soft vs forced)                    |
| `engine/solveModel.ts`      | `solveModel`        | Calls `getHighs()` singleton with LP text; checks `/optimal/i` status          |
| `engine/extractSolution.ts` | `extractSolution`   | Maps HiGHS primal columns back to feed amounts; zeroes `abs(primal) < 1e-6`    |
| `engine/buildResult.ts`     | `buildResult`       | Aggregates totals, feed rows, mineral rows, meta fractions                     |
| `engine/buildWarning.ts`    | `buildWarnings`     | Constraint-limit and DE shortfall warnings                                     |

### 2.3 Solver layer

| File                     | Exported symbol(s)         | Responsibility                                                                                        |
| ------------------------ | -------------------------- | ----------------------------------------------------------------------------------------------------- |
| `solver/high.ts`         | `getHighs`                 | Lazily creates **singleton** HiGHS WASM instance                                                      |
| `solver/buildLPModel.ts` | `buildLPModel`             | Builds complete LP text string; nutrient terms, bounds, ratio locks, roughage/concentrate constraints |
| `solver/vars.ts`         | variable helpers           | Variable naming/order helpers for LP columns                                                          |
| `solver/sum.ts`          | nutrient summation helpers | `sumNutrients`: CP kg `kg*cp/100`, DE `kg*de`, Ca/P g `kg*%*10`, `dm_kg` sum                          |

### 2.4 Legacy public types (`types/`)

- `Solver.types.ts`: `FeedData`, `FeedDatabase`, `Intake`, `AnimalRequirements`,
  `DietFormulationInput`, `DietFormulationResult`, `VarEntry`,
  `FeedConstraints`, and nested result/row/mineral/warning shapes.
- `horse.types.ts`: horse-specific parameter/result shapes used by legacy horse
  helpers.
- `global.types.ts`: shared legacy helper types.

These types define the current public contract of `formulate()` and must not be
broken during migration (`KEEP` until compatibility wrappers retire).

### 2.5 Legacy domain helpers

| File                          | Exported symbol(s)                                                     | Contents / quirks                                                                                                                                                                     |
| ----------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `horse/funcs/func.ts`         | `getHorseCondition`, `calcMinerals`, `calcAddons`, `DFI` (and related) | `getHorseCondition` covers 37 status IDs; `calcMinerals` hardcodes `dicalcium_phosphate`/`limestone`; `calcAddons` uses fixed salt/premix/buffer formulas; `DFI` rounds to 2 decimals |
| `horse/horse.ts`              | `calculateSingelSource`                                                | Hardcodes `barseem_hay` and `wheat_straw_horse`; comments mention winter/summer replacements but no actual replacement logic exists                                                   |
| `mineralLimitation.ts`        | mineral limit lookup                                                   | Registry contains registered limits for **horse only**; non-horse species cannot be validated/formulated with minerals via legacy path                                                |
| `speciesData.ts`              | data exports                                                           | Imports Horse feeds/minerals and Sheep requirements; not a generic 7-species provider                                                                                                 |
| `nutritionUnits.ts`           | legacy unit helpers                                                    | Legacy conversion logic to be superseded by `@vetwo/units` + `@vetwo/nutrition-units`                                                                                                 |
| `global/filterFeed.ts`        | `filterFeeds(database, predicate)`                                     | Object-entry filter helper (`Record<string, FeedItem>`)                                                                                                                               |
| `global/general_Functions.ts` | none active                                                            | Entirely commented-out old Pearson-LP implementation (dead code)                                                                                                                      |

### 2.6 Validation — legacy

| Path                                                                                               | Symbols / behavior                                                                                                                                                                                                                                                                                                                                                                                         |
| -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `validation/schema/feed.schema.ts`, `animal.schema.ts`, `dietInput.schema.ts`, `mineral.schema.ts` | Zod schemas with positive-range rules; no data defaults or embedded datasets                                                                                                                                                                                                                                                                                                                               |
| `validation/BusnissLogic/validateBusinessRules.ts`                                                 | Runs in order: feed database → animal → feed selections → ratios → limits → impossible cases                                                                                                                                                                                                                                                                                                               |
| `validation/BusnissLogic/validateFeedSelections`                                                   | Enforces feed-group type mapping and duplicate feed detection                                                                                                                                                                                                                                                                                                                                              |
| `validation/BusnissLogic/detectImpossibleCases.ts`                                                 | Detects empty DB/no feeds, feed type mismatch, constraint contradictions, intake vs bounds, ratio locks sum/conflicts, roughage/concentrate ratio reachability, forage override conflicts, nutrient feasibility via fractional-knapsack `computeNutrientBounds`                                                                                                                                            |
| `validation/errors/Business.error.ts`                                                              | Error classes/codes: `FEED_NOT_FOUND`, `WRONG_FEED_GROUP`, `DUPLICATE_FEED`, `INVALID_*`, `EMPTY_DATABASE`, `NO_FEEDS_SELECTED`, `FEED_TYPE_MISMATCH`, `CONSTRAINT_CONTRADICTION`, `INTAKE_BELOW_MANDATORY_MINIMUMS`, `INTAKE_EXCEEDS_ACHIEVABLE_MAXIMUM`, `RATIO_LOCK_*`, `ROUGHAGE_RATIO_*`, `CP_REQUIREMENT_*`, `DE_REQUIREMENT_UNREACHABLE`, `CA_REQUIREMENT_UNREACHABLE`, `P_REQUIREMENT_UNREACHABLE` |
| `validation/index.ts`                                                                              | Legacy validation barrel                                                                                                                                                                                                                                                                                                                                                                                   |

Observed dead/buggy code:

- `forceDynamicFormulation.ts` defines a non-exported `prepareContext(input)`
  that throws `Function not implemented`.
- Its direct-run example uses stale Capitalized feed IDs (`Barley_Straw_Horse`,
  `Alfalfa_Fresh_Late_Vegetation`, `Corn_Grain`, `Cotton_Seeds`) that no longer
  match canonical lowercase snake_case feed IDs.

### 2.7 New architecture already inside `packages/core/calc/`

| Path                         | Key exports / contract                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `requirements/`              | `nutrientRequirement`, `resolveNutrientRequirements`, `inputFromAnimalStatus`, `RequirementsProvider`, `createRequirementsProvider`, `fromGeneratedPackage`, `normalizeSpeciesRequirements`, `buildUnitMap`, structured error classes, `RequirementsError` taxonomy; workflow stages `animalStatus` / `nutrientRequirements` / `complete`                                                                                                                                                                                                               |
| `consumption/`               | `HorseConsumptionProvider`, `loadCanonicalHorseConsumption`, `resolveConsumptionRange`, `calculateDailyFeedIntake`, `dailyFeedIntake`; validates finite nonnegative ranges (low ≤ high); converts `%` of body weight to `kg/day` via `Quantity.of(value,"%").toBase().value * weightKg`; workflow validates species horse; errors include `INVALID_CONSUMPTION_DATA`, `UNKNOWN_HORSE_STATUS`, `MISSING_TOTAL_CONSUMPTION`, `INVALID_CONSUMPTION_RANGE`, `CONSUMPTION_DATA_LOAD_FAILED`, `UNSUPPORTED_CONSUMPTION_SPECIES`, `INVALID_CONSUMPTION_WEIGHT` |
| `animal-status/`             | `resolveAnimalStatus`, `getStatusOptions`/`getStatusLabel`/`hasStatusOptions`/`getSupportedSpecies`/`assertCanonicalStatusId`, `registerHorseResolver` (called by public barrel; duplicate registration throws); validates shared input, finite age ≥0, sex enum, working boolean, minimum formulation age 4 months (`AGE_BELOW_FORMULATION_MINIMUM`); 37 Horse status IDs                                                                                                                                                                              |
| `animal-condition/`          | `resolveAnimalCondition` manual/automatic modes; ages ≤24 months treated as growing; `UNRESOLVED_24MONTH_BOUNDARY`                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `guided-feed/`               | `GuidedFeed` (horse-only data source `dietProportion.json`); requires concentrate + hay = 100%; computes `concKg=(conc/100)*lowEndDFI`, `hayKg=(hay/100)*lowEndDFI`                                                                                                                                                                                                                                                                                                                                                                                     |
| `validation/business-input/` | `validateBusinessInput`, `getStatusInputRequirements`, `classifySpecies`, `evaluateCandidateFeeds`, guarded pipeline `validateAndCalculateDailyFeedIntake` / `validateAndFormulate`; species support: horse/rabbit/goat/sheep/dairy classify; beef/poultry have no selectable statuses; only Horse implemented. Feed eligibility maps roughage→hay, energy/protein→concentrate; minerals unsupported; stallion singular/plural mismatch yields `FEED_CONFIG_MISSING`                                                                                    |
| `workflow/`                  | Canonical workflow schema/validation + educational metadata/trace (extraction workstream; see `05-new-architecture-capabilities.md`)                                                                                                                                                                                                                                                                                                                                                                                                                    |

## 3. Legacy Data Coupling

- `formulate()` consumes data from old hardcoded/imported sources; new layers
  consume generated `@vetwo/feed-data-*` packages.
- Canonical dataset inventory (observed):
  - **Horse**: 41 feeds, 41 feed-constraints, requirements weights
    `200/400/500/600/700/800/900`, 37 status entries in consumption and in
    mineral-requirements, 41 diet-proportion entries, 11 files:
    `consumption.json`, `diet-proportion.json`, `display-names.json`,
    `dry-matter-basis.json`, `feed-constraints.json`, `feeds.json`,
    `horse-unit.json`, `mineral-requirements.json`, `minerals-limits.json`,
    `meta.json`, `requirements.json`.
  - **Dairy**: 66 feeds (via shared catalog), 66 feed-constraints, 2 requirement
    roots; extra files `dairy-unit.json`, `dry-matter-intake.json`,
    `lactation.json`, `milk-production.json`, `display-names.json`.
  - **Beef**: 66 feeds, 66 feed-constraints, 2 requirement roots,
    `beef-unit.json`, `display-names.json` (empty).
  - **Sheep**: 66 feeds, 66 feed-constraints, requirements roots
    `requirements` + `concentrationsPercent`, 17 display names.
  - **Goat**: 66 feeds, 66 feed-constraints, requirement roots
    `goat_requirements` + `additional_requirements`, 7 display names.
  - **Rabbit**: 66 feeds, 66 feed-constraints, 4 requirement roots
    (`growth`, `maintenance`, `gestation`, `lactation`), 4 display names.
  - **Poultry**: **0 feeds**, **empty requirements (`{}`)**, 66 feed-constraints
    keys (effectively empty), 0 display names.
- `data/shared/feeds.json` has 66 shared feeds; Horse's 41 feeds are disjoint
  (`intersection = 0`, union 107). Shared feeds are merged into species
  packages by `scripts/data/generator/merge.ts`; only Horse has a species-local
  feeds dataset declared, while other species consume the shared catalog.
- Gaps to preserve/resolve explicitly: no consumption/minerals-limit datasets
  for non-horse species, noncanonical requirement shapes in sheep/goat/rabbit,
  and empty poultry data.

## 4. Public API Boundary Summary

Migration must preserve (or deliberately version) these public entry points:

| Core subpath                     | Current purpose                   | Migration expectation                                                       |
| -------------------------------- | --------------------------------- | --------------------------------------------------------------------------- |
| `@vetwo/feed-core` (`.`)         | `formulate()` + public types      | Keep compatibility wrapper until Phase 08/10                                |
| `@vetwo/feed-core/force`         | Force objective variant           | Preserve or explicitly retire without breaking consumers                    |
| `@vetwo/feed-core/soft`          | Soft objective variant            | Same                                                                        |
| `@vetwo/feed-core/requirements`  | New requirements API              | Reuse/expand                                                                |
| `@vetwo/feed-core/consumption`   | New consumption/DFI API           | Reuse/expand                                                                |
| `@vetwo/feed-core/workflow`      | Workflow definitions/trace        | Migrating to `@vetwo/feed-workflow-learning`; core keeps type-only contract |
| `@vetwo/feed-core/animal-status` | Status resolution + display names | Reuse/expand species resolvers                                              |
| `@vetwo/feed-core/validation`    | Business-input validation         | Reuse/expand                                                                |

## 5. Immediate Blockers Confirmed by Inventory

1. **Horse-only formulation data/logic**: mineral limit registry, mineral
   calculations, and horse helpers are horse-specific; non-horse legacy
   formulate cannot safely run.
2. **Data gaps**: Poultry feeds/requirements empty; several species lack
   consumption/mineral datasets; requirement shapes not uniform.
3. **Optimization stack unwired**: new optimization packages are standalone;
   `formulate()` still uses direct HiGHS LP strings.
4. **Legacy maintenance hazards**: hardcoded feed IDs, debug `console.log`
   (`limits`, `vars`), stale examples, commented dead code, singleton solver.
