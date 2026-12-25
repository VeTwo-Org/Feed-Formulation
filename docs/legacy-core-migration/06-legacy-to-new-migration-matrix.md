# 06 Legacy-to-New Migration Matrix (Symbol Level)

Statuses follow the migration protocol vocabulary:

- `KEEP` — retain as-is; no migration change required yet.
- `REUSE_NEW` — replace legacy usage with an existing verified new implementation.
- `ADAPT` — reuse with an explicit compatibility/translation layer.
- `SPLIT` — divide mixed responsibilities across new components.
- `REIMPLEMENT` — rebuild behavior on the new architecture with parity tests.
- `DEFER` — intentionally postponed; tracked with trigger.
- `REMOVE_AFTER_PARITY` — delete only after differential parity evidence.
- `BLOCKED` — cannot proceed without resolving data/domain decision.

Missing replacements are marked **none yet** with impact notes.

## 1. Orchestration & Public API

| Legacy symbol / file | Responsibility | Destination | Status | Replacement status / notes |
|----------------------|----------------|-------------|--------|----------------------------|
| `formulate()` — `calc/main.ts` | Full pipeline | New orchestration in core (Phase 08) | `SPLIT` | Compose validation → status/requirements/intake → optimization-core → result mapping; keep public wrapper `KEEP` until Phase 10 |
| `softDynamicFormulation.ts` | Soft objective wrapper | Objective builder in new orchestration | `ADAPT` | Legacy soft `+0.000001` per feed must be preserved or explicitly changed by decision; no new builder yet |
| `forceDynamicFormulation.ts` | Partial/draft forced variant | Retire after parity | `REMOVE_AFTER_PARITY` | Dead `prepareContext` throws; stale feed IDs; not a safe base |
| `DietFormulationInput` / `DietFormulationResult` types — `types/Solver.types.ts` | Public contract | Keep public types; add internal new types | `KEEP` | Public API compatibility required during transition; do not break shape |
| `horse.types.ts`, `global.types.ts` | Legacy helper types | Type cleanup after helpers migrate | `DEFER` | Preserve until consumers migrate |
| CLI `packages/core/cli/runTest.ts` | Example harness | Update CLI consumer | `ADAPT` | Migrate in Phase 09 |

## 2. Engine Stages

| Legacy symbol / file | Responsibility | Destination | Status | Replacement status / notes |
|----------------------|----------------|-------------|--------|----------------------------|
| `validateDietInput` — `engine/validateInput.ts` | Schema validation | Legacy validation + business-input pipeline | `ADAPT` | Keep legacy schema checks until new pipeline reaches parity |
| `prepareContext` — `engine/prepareContext.ts` | Defaults, range resolution, mineral inclusion, business validation | New orchestration input normalization | `SPLIT` | Range-to-`.max` and `cpTolerancePct=2` semantics need explicit decisions; mineral auto-include depends on species data availability (`BLOCKED` for non-horse) |
| `buildObjective` — `engine/buildObjective.ts` | Objective coefficients | Formulation model builder over `optimization-core` | `REIMPLEMENT` | No formulation translator yet (`none yet`); preserve forced/soft semantics + epsilon |
| `solveModel` — `engine/solveModel.ts` | Direct HiGHS call | `@vetwo/optimization-highs` through `optimization-core` adapter contract | `REUSE_NEW` | Adapter exists (mutex, version 1.16.1); not wired; legacy core still on `highs ^1.14.2` |
| `extractSolution` — `engine/extractSolution.ts` | Map solvers columns → feed kg | Result mapping over `SolveResult` | `ADAPT` | Must preserve `abs < 1e-6 → 0`; numerical threshold parity test required |
| `buildResult` — `engine/buildResult.ts` | Rows, minerals g, meta fractions | Result normalization layer | `ADAPT` | Formula parity required (`sumNutrients`, meta `dm_kg` denominator); no new implementation yet |
| `buildWarnings` — `engine/buildWarning.ts` | Limit + DE shortfall warnings | Validation/warning layer in new pipeline | `ADAPT` | Preserve `warningKg` / `warningFraction` and `0.98 * reqDE` threshold; tests required |

## 3. Solver & LP Layer

| Legacy symbol / file | Responsibility | Destination | Status | Replacement status / notes |
|----------------------|----------------|-------------|--------|----------------------------|
| `getHighs` — `solver/high.ts` | Singleton HiGHS WASM | `HighsAdapter` (`@vetwo/optimization-highs`) | `REUSE_NEW` | Adapter resolves singleton concurreny via mutex; keep legacy until parity |
| `buildLPModel` — `solver/buildLPModel.ts` | LP text construction | `OptimizationModel` + `toLp`/`toGlpk` translators | `REIMPLEMENT` | Missing formulation-to-model builder; preserve exact coefficient rules: `(cp/100)`, `(ca/100)*1000`, `(p/100)*1000`, `de`, trim `toFixed(8)`, drop `|coef| ≤ 1e-9`, bounds formula, ratio locks, ±2.5% roughage/concentrate, `forageFractionOverride` |
| `vars.ts` | Column naming/order | Model variable IDs | `REIMPLEMENT` | Deterministic IDs needed for parity; no replacement yet |
| `sum.ts` | Nutrient totals | Result normalization | `ADAPT` | Formulas verified; must be reused identically |
| `highs` dependency `^1.14.2` (core) | Solver library | `highs ^1.16.1` via `optimization-highs` | `DEFER` | Version realignment decision; do not upgrade during forensic phase |

## 4. Legacy Validation

| Legacy symbol / file | Responsibility | Destination | Status | Replacement status / notes |
|----------------------|----------------|-------------|--------|----------------------------|
| `validation/schema/*` | Zod input schemas | New pipeline structural layer | `ADAPT` | Preserve positive-range rules; no defaults/data |
| `validateBusinessRules` | Rule sequence | `validation/business-input/*` | `SPLIT` | New pipeline covers animal/feed structure; legacy drink/ratio/limit/impossible-case checks need migration in Phase 04–05 |
| `validateFeedSelections` | Group mapping + duplicates | Feed eligibility (`feed/validator.ts`) | `ADAPT` | New feed eligibility is Horse-only and maps roughage→hay, energy/protein→concentrate; minerals unsupported (gap vs legacy minerals) |
| `detectImpossibleCases` | Pre-solve feasibility screening | New validation / solver infeasibility handling | `REIMPLEMENT` | No new equivalent yet; decision needed whether to duplicate pre-solve screen or rely on model validation + solver status |
| `Business.error.ts` codes | Typed legacy errors | New structured error taxonomy | `ADAPT` | New errors exist for status/requirements/consumption/business-input; mapping table required |

## 5. New Architecture Already Implemented

| New component | Purpose | Legacy relationship | Status | Notes |
|---------------|---------|---------------------|--------|-------|
| `requirements/*` (`resolveNutrientRequirements`, `RequirementsProvider`, `nutrientRequirement`) | 7-species requirements provider/resolver + units normalization | Replaces legacy requirement data handling in `speciesData.ts` | `REUSE_NEW` | Data gaps: Sheep unsupported unit, Rabbit DE basis ambiguous, Beef/Goat missing cp/de, Poultry empty; non-horse status resolvers missing |
| `consumption/*` (`dailyFeedIntake`, `calculateDailyFeedIntake`) | DFI calculation | Supplements legacy `horse/funcs/func.ts` DFI | `REUSE_NEW` | Horse only; no datasets for other species |
| `animal-status/*` (`resolveAnimalStatus`, display names) | Species-agnostic status | Replaces scattered status logic | `REUSE_NEW` | Only Horse resolver registered |
| `animal-condition/*` | Condition resolver | Relates to legacy horse condition helpers | `REUSE_NEW` | Manual/automatic modes; no legacy caller wiring yet |
| `guided-feed/*` | Proportion → kg | Replaces ad hoc proportion math | `REUSE_NEW` | Horse-only data |
| `validation/business-input/*` | Staged validation + guarded pipeline | Replaces legacy validation in stages | `REUSE_NEW` / `ADAPT` | Horse implemented; guarded formulation not wired to optimization-core |
| `@vetwo/optimization-core` | Model + solver contract + validation | Replaces direct LP strings | `REUSE_NEW` | No formulation translator yet |
| `@vetwo/optimization-highs` | HiGHS adapter | Replacement for `solver/high.ts` | `REUSE_NEW` | Standalone; version differs from legacy highs |
| `@vetwo/optimization-glpk` | GLPK adapter | Alternative solver backend | `REUSE_NEW` | GPL-3.0; standalone |
| `@vetwo/optimization-bench` | Benchmark smoke | Future perf/parity harness | `DEFER` | Insufficient for full benchmarking |
| `@vetwo/nutrition-units` + `@vetwo/units` | Unit math | Replace `nutritionUnits.ts` | `REUSE_NEW` | Legacy `nutritionUnits.ts` still needs removal after parity |
| `@vetwo/feed-workflow-learning` | Educational/audit publishing | Replaces core workflow/educational code (extracted) | `REUSE_NEW` | Core type-only re-exports remain; verify blocked by declarations |

## 6. Legacy Horse Helpers & Legacy Data Glue

| Legacy symbol / file | Responsibility | Destination | Status | Replacement status / notes |
|----------------------|----------------|-------------|--------|----------------------------|
| `mineralLimitation.ts` | Mineral limit lookup | Species data provider / canonical dataset | `BLOCKED` | **Horse-only registry**; no non-horse mineral-limit datasets exist. Cannot safely formulate non-horse species with minerals until domain decision/data |
| `speciesData.ts` | Horse feeds/minerals + Sheep requirements | Generated feed-data packages | `SPLIT` | Replace with per-species provider; currently mismatched mix |
| `nutritionUnits.ts` | Legacy unit helpers | `@vetwo/units` + `@vetwo/nutrition-units` | `REIMPLEMENT` / `REMOVE_AFTER_PARITY` | Verify conversions parity before removal |
| `horse/funcs/func.ts` (`getHorseCondition`, `calcMinerals`, `calcAddons`, `DFI`) | Horse heuristics | `animal-status` / `animal-condition` / consumption / species rules | `SPLIT` | Some overlap but hardcoded minerals/addons and DFI rounding remain; each subfunction needs parity or explicit retirement decision |
| `horse/horse.ts` (`calculateSingelSource`) | Single-source horse calc | Future horse-specific helper or remove | `DEFER` | Hardcoded `barseem_hay` / `wheat_straw_horse`; no replacement; decision needed |
| `global/filterFeed.ts` | Object filter utility | Inline/shared utility | `KEEP` | Trivial helper; low priority |
| `global/general_Functions.ts` | Old Pearson-LP code | None | `REMOVE_AFTER_PARITY` | Entirely commented out; safe to delete after confirming no imports |
| `forceDynamicFormulation.ts` | Draft variant | None | `REMOVE_AFTER_PARITY` | Contains dead throwing function + stale feed IDs |

## 7. Pending UI/Feature Work (Not Phase 01 Scope)

| Item | Status | Notes |
|------|--------|-------|
| Per-species formulation-table subpage for all species using each species' parameters | Pending (later phase) | Must keep monochrome token system and canonical data; must not invent values/conversions/limits/traces; Poultry feeds/requirements empty → explicit unavailable/empty state |
| Existing UI parity during migration | `KEEP` | Existing SpeciesFormulationPage / FormulationTable continue to consume current APIs until Phase 09 |

## 8. Missing Replacements Summary

| Missing replacement | Blocks | Required next step |
|---------------------|--------|--------------------|
| Formulation domain → `OptimizationModel` translator | Replacing `buildLPModel` / `buildObjective` | Phase 06 implementation + differential tests |
| Non-horse status resolvers | Requirements/consumption/validation for non-horse species | Domain/spec approval per species; do not invent |
| Non-horse mineral limits / consumption / requirements normalization | Generic non-horse formulation | Data sourcing + canonical dataset decisions |
| Result mapping/warnings over `SolveResult` | `extractSolution` / `buildResult` / `buildWarnings` migration | Phase 06–07 with threshold parity tests |
| Pre-solve impossible-case parity | `detectImpossibleCases` retirement | Phase 05 decision: reimplement or replace by solver/model validation |
| Core `workflow` declarations for workflow-learning verify | CI `verify` gate | Build/toolchain fix (pre-existing issue) |
