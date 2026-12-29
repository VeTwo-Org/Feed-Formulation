# 05 New Architecture Capabilities (Current, Verified)

This document distinguishes **implemented and tested** capabilities from
**planned/blocked** ones. Nothing below is aspirational unless explicitly marked.

## 1. `@vetwo/optimization-core`

Location: `packages/optimization-core/src/`.

- Canonical model types: `Variable` (`id`, `type: continuous|integer|binary`,
  optional bounds), `Objective` (`sense: min|max`, linear `terms`, optional
  `constant`), `Constraint` (`terms`, optional lower/upper bounds),
  `OptimizationModel`.
- `validateModel`: rejects duplicate IDs, inverted bounds, unknown variable
  references, and non-finite coefficients.
- `SolverAdapter` contract: `id`, `version`, `capabilities`
  (`lp`/`mip`/`qp`), `init()`, `solve()`, `createSession()`, `dispose()`.
- `SolveResult`: normalized status (`SolveStatus`), objective value, variable
  values; `SolveOptions` includes `timeLimit`.
- Dependency boundary: only `zod`; no feed, domain, or solver dependencies.
- Tests: 1 passing.

**Limitation:** no feed formulation model translator yet; not referenced by
`packages/core/calc/main.ts`.

## 2. `@vetwo/optimization-highs`

Location: `packages/optimization-highs/src/`.

- `HighsAdapter` implements `SolverAdapter`: `id = "highs"`, reported version
  `1.16.1`, capabilities LP/MIP true, QP false.
- Protocol translation `toLp`; singleton WASM initialization with a solve mutex
  to serialize access; `timeLimit` support; session disposal guard.
- Dependency: `highs ^1.16.1` (separate from legacy core's `highs ^1.14.2`).
- Tests: 2 files, 6 passing.

**Limitation:** standalone; legacy `formulate()` still uses direct HiGHS LP text
via `solver/high.ts`.

## 3. `@vetwo/optimization-glpk`

Location: `packages/optimization-glpk/src/`.

- `GlpkAdapter`: `id = "glpk"`, version `5.0.0`, `glpk.js/node`, `toGlpk`,
  status mapping, `timeLimit`, disposed-session guard.
- License note: GLPK is GPL-3.0; `glpk.js ^5.0.0`.
- Tests: 2 files, 6 passing.

**Limitation:** standalone; not wired to formulation or selected by UI/API.

## 4. `@vetwo/optimization-bench`

- Minimal benchmark/smoke harness (`x → min x, x=2` adapter smoke).
- Tests: 1 file, 1 passing.
- Does not constitute a full benchmark suite.

## 5. `@vetwo/nutrition-units` & `@vetwo/units`

- `@vetwo/nutrition-units ^1.0.0`: nutrition math, basis conversion, LP
  coefficients, unit schema. Project-local AI skill `.opencode/skills/vetwo-nutrition-units/`
  was **not available** in the repo; fallback documentation read from
  `node_modules/@vetwo/nutrition-units/` (`README.md` and
  `nutrition-units.agent.md`).
- `@vetwo/units ^1.0.0`: `Quantity`, error classes. Installed `README.md` is
  empty (0 bytes); API was verified from installed type declarations.

## 6. Requirements Data Layer (`packages/core/calc/requirements/`)

- Loads and normalizes canonical requirement data for all seven species from
  `@vetwo/feed-data-*`.
- Public API: `resolveNutrientRequirements()`, `nutrientRequirement()`,
  `inputFromAnimalStatus()`, `RequirementsProvider`,
  `createRequirementsProvider()`, `fromGeneratedPackage()`,
  `normalizeSpeciesRequirements()`, `buildUnitMap()`.
- Validation: finite numbers, declared units, quantity checks via
  `@vetwo/units` + `@vetwo/nutrition-units`; structured error taxonomy
  (`UnregisteredSpeciesError`, `WeightNotFoundError`, `StatusNotFoundError`,
  `InvalidRequirementsDataError`, `UnsupportedDataSourceError`,
  `UndeclaredUnitError`, `MissingRequirementsUnitsError`,
  `InvalidParametersError`, `UnsupportedUnitError`, `InvalidQuantityError`,
  `IncompatibleDimensionError`, `InvalidNutritionalBasisError`,
  `UnsupportedNutritionalBasisError`, `MissingRequiredMetadataError`).
- Workflow stages: `animalStatus`, `nutrientRequirements`, `complete`.
- Output normalization (Phase 06 documented): supported CP reported in `kg`;
  Horse DE in `Mcal/kg` derived from `Mcal/day` using actual animal weight;
  original source values/units remain attached to entries.
- Data gaps documented in repo: Rabbit DE basis ambiguous, Sheep
  `dm_percent: "% Body Weight"` unsupported unit blocks full sheep lookups,
  Beef/Goat lack `cp`/`de`, Poultry requirements are empty.

**Limitation:** production species resolvers: only Horse is registered by the
public animal-status barrel; non-horse production flows cannot complete the
animalStatus stage without additional resolvers (tests use mocks).

## 7. Consumption / DFI (`packages/core/calc/consumption/`)

- `HorseConsumptionProvider`, `loadCanonicalHorseConsumption()`,
  `resolveConsumptionRange()`, `calculateDailyFeedIntake()`, `dailyFeedIntake`.
- Data source: `@vetwo/feed-data-horse` consumption dataset (37 status entries).
- Validation: finite/nonnegative numbers; range `low ≤ high`.
- Conversion: `Quantity.of(value, "%").toBase().value * weightKg` yields
  `kg/day`; `%` preserved until calculator stage.
- Workflow `{species, status, weightKg}` rejects non-horse species with
  `UNSUPPORTED_CONSUMPTION_SPECIES`.
- Structured errors: `INVALID_CONSUMPTION_DATA`, `UNKNOWN_HORSE_STATUS`,
  `MISSING_TOTAL_CONSUMPTION`, `INVALID_CONSUMPTION_RANGE`,
  `CONSUMPTION_DATA_LOAD_FAILED`, `UNSUPPORTED_CONSUMPTION_SPECIES`,
  `INVALID_CONSUMPTION_WEIGHT`.

**Limitation:** Horse only; other species have no consumption datasets.

## 8. Animal Status & Condition (`packages/core/calc/animal-status/`, `animal-condition/`)

- Species-agnostic engine (`engine.ts`) with species resolver registry.
- Enforces minimum formulation age of 4 months across species **before** any
  resolver hook, with error `AGE_BELOW_FORMULATION_MINIMUM`; age exactly 4 is
  accepted; no rounding.
- Shared input validation: required six-field contract, finite age ≥ 0, sex
  `male|female` (Horse schema adds `gelding`), `working` boolean required when
  age present.
- Built-in Horse resolver registered explicitly by the public API barrel so
  registration works under `sideEffects: false`; duplicate species registration
  throws. Horse resolver covers 37 status IDs.
- `resolveAnimalCondition`: manual and automatic modes; ages ≤ 24 months are
  growing; boundary error `UNRESOLVED_24MONTH_BOUNDARY`.
- Display-name adapter: `getStatusOptions` (value = canonical lowercase
  `snake_case` ID, label = display name), `getStatusLabel`,
  `hasStatusOptions`, `getSupportedSpecies`, `assertCanonicalStatusId`;
  per-species metadata from generated `displayNames` (Horse 37, Dairy 2,
  Sheep 17, Goat 7, Rabbit 4, Beef 0, Poultry 0).

**Limitation:** only Horse resolver ships; other species are definitions/display
only.

## 9. Business-Input Validation (`packages/core/calc/validation/business-input/`)

- `validateBusinessInput` stages: structure → animal → feed eligibility;
  output `{species, statusId, parameters, eligibleFeeds, disabledFeeds,
feedResults}`.
- `validateAnimalInput` never throws for ordinary invalid input; returns typed
  result.
- `getStatusInputRequirements` returns `null` outside supported species.
- Horse rules derive required/optional/conditional/forbidden fields from status
  family; bounds pregnancy months 1–11, lactation 1–6, age ≥ 0.
- Feed eligibility: roughage → hay; energy/protein → concentrate; minerals
  unsupported; zero proportion disables group; stallion singular/plural mismatch
  produces `FEED_CONFIG_MISSING`.
- `classifySpecies` supports horse/rabbit/goat/sheep/dairy; beef/poultry have
  no selectable statuses; only Horse is fully implemented.
- Guarded pipeline: `validateAndCalculateDailyFeedIntake`,
  `validateAndFormulate`.

**Limitation:** only Horse implemented end-to-end; guarded formulation not
migrated to optimization-core.

## 10. Guided Feed (`packages/core/calc/guided-feed/`)

- `GuidedFeed` reads Horse `diet-proportion.json`.
- Requires concentrate + hay = 100%; computes
  `concKg = (conc/100) * lowEndDFI`,
  `hayKg = (hay/100) * lowEndDFI`.

**Limitation:** Horse data only; no other species proportion datasets exist.

## 11. `@vetwo/feed-workflow-learning`

Location: `packages/workflow-learning/`.

- Extracted educational/audit package with subpath exports: `.`, `./svg`,
  `./pdf`, `./educational-docs`, `./definitions`, `./validation`, `./trace`,
  `./publishing`, `./audit`.
- One-way dependency on `@vetwo/feed-core` (core must not depend on it).
- Bundled assets: canonical workflow definitions (3 workflows:
  `ANIMAL_STATUS`, `NUTRIENT_REQUIREMENTS`, `HORSE_DFI`), educational metadata,
  publishing model, SVG diagram generator, deterministic PDF generator with
  embedded Noto Sans, educational doc generator, runtime trace adapter, audit
  CLI (`workflow:audit` / `workflow:audit:update`).
- Tests pass (7 files, 73 tests) and audit passes (3 workflows, 0/0/0).
- Package `verify` fails at `check-types` due to missing core `workflow`
  declarations (pre-existing toolchain issue — see doc `01`).

## 12. Canonical Data & Generated Packages (current state)

| Species | Feeds resolved | Feed constraints            | Requirements                                         | Display names | Consumption | Minerals limits      | Other                                                             |
| ------- | -------------- | --------------------------- | ---------------------------------------------------- | ------------- | ----------- | -------------------- | ----------------------------------------------------------------- |
| Horse   | 41 local       | 41                          | weights 200–900 (7 roots), 37 status entries at 500  | 37            | 37 entries  | present (2 minerals) | diet-proportion 41, dry-matter-basis, horse-unit                  |
| Dairy   | 66 shared      | 66                          | 2 roots                                              | 2             | —           | —                    | dry-matter-intake, lactation (2), milk-production (6), dairy-unit |
| Beef    | 66 shared      | 66                          | 2 roots                                              | 0             | —           | —                    | beef-unit                                                         |
| Sheep   | 66 shared      | 66                          | roots `requirements`, `concentrationsPercent`        | 17            | —           | —                    | sheep-unit                                                        |
| Goat    | 66 shared      | 66                          | roots `goat_requirements`, `additional_requirements` | 7             | —           | —                    | goat-unit                                                         |
| Rabbit  | 66 shared      | 66                          | 4 roots                                              | 4             | —           | —                    | rabbit-unit                                                       |
| Poultry | **0**          | 66 keys (effectively empty) | **empty `{}`**                                       | 0             | —           | —                    | units only                                                        |

- `pnpm data:validate`, `pnpm data:check` pass; data is canonical and must not be
  edited by migration phases.

## 13. Capability Gaps (Explicit)

- No feed-formulation translator from domain inputs to `OptimizationModel`.
- No non-horse species resolver registration.
- No non-horse consumption/mineral datasets or logic.
- Poultry feeds and requirements empty; requirement shapes vary by species
  (non-uniform keys).
- Legacy `formulate()` not wired to any new layer except shared utilities.
- Workflow-learning `verify` blocked by stale core declarations.
- No species parameterized formulation-table subpage implemented for all
  species yet (pending feature; canonical empty states required for Poultry).
