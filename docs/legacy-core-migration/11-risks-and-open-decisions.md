# 11 Risks & Open Decisions

## 1. Scientific & Numerical Risks

| Risk                                                                                                                                                               | Severity                  | Evidence                                                 | Mitigation                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `cpTolerancePct` default `2` documented but unused in CP LP equality                                                                                               | High (behavior vs intent) | `buildLPModel.ts` CP equality uses `cp_dev_pos/neg` only | Freeze current behavior in Phase 02 characterization; obtain explicit domain decision before introducing tolerance |
| Mixed intake endpoints: range resolved to `.max`, but `forageFractionOverride` multiplies `intake.min`                                                             | Medium                    | `prepareContext.ts` / `buildLPModel.ts`                  | Characterization fixtures for both range and scalar inputs; decision required for any change                       |
| LP coefficient serialization (`toFixed(8)`, drop `<=1e-9`) and zeroing (`<1e-6`) are observable                                                                    | Medium                    | `buildLPModel.ts`, `extractSolution.ts`                  | Boundary tests; preserve exact rules or approve explicit change                                                    |
| Non-unique LP optima                                                                                                                                               | Medium                    | Legacy HiGHS solves may return alternate feed vectors    | Parity compares feasibility/objective/nutrients; do not assert identical assignments                               |
| Warning threshold DE `< reqDE_mcal * 0.98` and limit warning units                                                                                                 | Low–Medium                | `buildWarning.ts`                                        | Explicit boundary tests; preserve threshold unless approved                                                        |
| Legacy Horse helpers hardcode feed IDs and fixed formulas (`dicalcium_phosphate`, `limestone`, `barseem_hay`, `wheat_straw_horse`, addons, DFI 2-decimal rounding) | Medium                    | `horse/funcs/func.ts`, `horse/horse.ts`                  | Decide per helper: parity port, species rule/data migration, or retire after parity                                |
| No implicit moisture/as-fed convention                                                                                                                             | Medium                    | Legacy formulas operate on DM as given                   | Do not introduce defaults; require explicit converted inputs                                                       |

## 2. Data & Species Capability Risks

| Risk                                                                                                                                           | Severity | Evidence                                                                                                                     | Mitigation                                                                                                          |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Horse-only mineral limits registry blocks generic species formulation                                                                          | High     | `mineralLimitation.ts` only Horse                                                                                            | Keep non-horse mineral formulation unsupported/explicit until canonical limits exist; domain/data decision required |
| Missing consumption/mineral datasets for non-horse species                                                                                     | High     | `data/{species}/meta.json` requiredDatasets; only Horse has consumption/mineral-requirements/minerals-limits/diet-proportion | Do not invent datasets; requirements/consumption layers must return structured unsupported/missing errors           |
| Poultry feeds and requirements empty                                                                                                           | High     | `data/poultry/feeds.json = {}` / generated 0 feeds; requirements `{}`                                                        | Explicit empty/unavailable UI and API state; no fabricated values or cross-species formulas                         |
| Non-uniform requirement shapes/units: Sheep `dm_percent` `"% Body Weight"` unsupported; Rabbit DE basis ambiguous; Beef/Goat missing `cp`/`de` | High     | Existing requirements provider gaps documented in `docs/nutrients/`                                                          | Resolve source data/unit semantics per species before full lookup; surface errors otherwise                         |
| Only Horse status resolver registered; only Horse business-input validation/rules implemented; Beef/Poultry no selectable status IDs           | High     | `animal-status/engine.ts` + registry; `validation/business-input/`                                                           | Mock fixtures only for tests; real non-horse flows remain explicit unavailable until resolvers/specs are added      |
| Display-name review flags (Goat `milk_production_per_kg`, Dairy maintenance+gestation) have safe fallbacks                                     | Low      | `docs/data/animal-status-display-names/`                                                                                     | Domain confirmation; keep canonical IDs unchanged                                                                   |

## 3. Technical / Toolchain Risks

| Risk                                                                                                                                       | Severity                  | Evidence                          | Mitigation                                                                                               |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------- | --------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Legacy HiGHS WASM singleton concurrency/init state                                                                                         | Medium                    | `solver/high.ts`                  | `optimization-highs` adds solve mutex; test concurrent solves/session disposal                           |
| Highs version drift: core `highs ^1.14.2` vs optimization-highs `highs ^1.16.1`                                                            | Medium                    | manifests                         | Realign intentionally with parity tests; don't silently change during forensic phases                    |
| GLPK license GPL-3.0 (`glpk.js`)                                                                                                           | Medium                    | `optimization-glpk/package.json`  | Legal/architecture review before making GLPK a production/UI-exposed backend                             |
| Workflow-learning `verify` fails `check-types` due to missing `@vetwo/feed-core/workflow` declarations                                     | Medium (gate reliability) | Doc `01` baseline                 | Fix declaration build (pre-existing core tsup dts issue) before treating package verify as required gate |
| Core `tsup --dts` sourcemap error (`workflow/validator.ts:59`)                                                                             | Medium                    | Repo records + stale declarations | Separate toolchain fix; track as pre-existing, don't mask with silenced errors                           |
| Root `tsc --noEmit` 142 errors (reui grids, data scripts, etc.) and core Prettier 33 pre-existing files                                    | Low–Medium                | Doc `01`                          | Avoid touching unrelated files; scoped checks per package; document pre-existing status                  |
| Bazel symlink/wildcard limitations                                                                                                         | Low–Medium                | Repo records                      | Use targeted targets; validate per phase                                                                 |
| Legacy debug `console.log(limits/vars)` and dead/throwing code (`forceDynamicFormulation.ts`, commented Pearson-LP `general_Functions.ts`) | Low                       | Source                            | Remove only after parity/no-import confirmation; avoid introducing new logs                              |
| Large dirty working tree (453 status entries before Phase 01 docs)                                                                         | Medium                    | `git status`                      | Never reset/stash/commit without authorization; touch only phase-owned files; check diffs                |

## 4. Open Decisions (require owner/domain input)

1. **CP tolerance semantics**: keep legacy unused-`cpTolerancePct` behavior or
   intentionally apply `±cpTolerancePct%` in a future phase? If changing, define
   exact constraint form and parity expectations.
2. **Intake range endpoint**: keep collapsing to `.max` and `forageFractionOverride`
   using `.min`, or define consistent endpoint semantics?
3. **`force` / `soft` variants**: preserve both public subpaths long-term or
   deprecate after compatibility window? Keep soft epsilon `0.000001`?
4. **Pre-solve impossible-case logic**: reimplement `detectImpossibleCases` in
   the new validation/model layer, or retire in favor of optimization-core model
   validation + solver infeasible status? Which error codes must remain stable?
5. **Non-horse species rollout**: which species get status resolvers, mineral
   limits, consumption datasets, and requirement normalization first? Requires
   authoritative data/specs — none may be fabricated.
6. **Poultry path**: data owners must supply feeds/requirements; until then API
   and UI show explicit empty/unavailable state.
7. **Solver backend policy**: HiGHS only initially? Is GLPK acceptable given
   GPL-3.0? License and packaging implications need approval.
8. **Highs version alignment**: upgrade legacy/core dependency when switching to
   `optimization-highs` (with parity tests) or pin temporarily?
9. **Legacy horse helpers** (`DFI` rounding, hardcoded feeds/addons/single-source):
   migrate as-is, move to species rules/data, or retire?
10. **Toolchain debt**: schedule separate fix for core tsup dts error / workflow
    declarations / root typecheck/prettier so migration gates are trustworthy.
11. **Pending UI feature**: confirm phase and per-species parameter mapping for
    the formulation-table subpage; must reuse canonical data + monochrome tokens
    and show explicit empty states.
