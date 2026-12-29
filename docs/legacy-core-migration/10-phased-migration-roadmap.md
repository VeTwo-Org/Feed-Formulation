# 10 Phased Migration Roadmap

Phase 01 is a forensic/docs phase and is complete. Subsequent phases are
planned; each must follow the migration protocol in `README.md`, respect matrix
statuses in doc `06`, and update its own report and `AGENTS.md`/`ROADMAP.md`.

## Phase Summary

| Phase | Title                                                 | Scope                                                                                                                                                                                                      | Exit criteria                                                                                     | Status       |
| ----- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------ |
| 01    | Forensic audit & migration roadmap                    | Inventory, deep dive, flows, matrix, target architecture, compatibility, test strategy, roadmap, risks                                                                                                     | Docs `01`–`12` complete; no production changes; baseline checks recorded                          | **COMPLETE** |
| 02    | Legacy characterization & baseline tests              | Build frozen legacy fixtures and characterization tests for `formulate()`/soft/validation; capture error taxonomy and known quirks                                                                         | Characterization suite green against current code; no behavior change                             | Planned      |
| 03    | Extract pure calculations & compatibility boundaries  | Isolate nutrient sum, unit helpers, result shaping, warning logic behind testable pure functions; preserve exact formulas/rounding                                                                         | Parity tests pass; legacy entry still behaves identically                                         | Planned      |
| 04    | Integrate animal status, requirements, consumption    | Wire verified new layers into internal orchestration for supported species (Horse first); register/provide resolver seams; surface unsupported species explicitly                                          | Horse pipeline parity; non-horse explicit capability errors; no invented data                     | Planned      |
| 05    | Feed data validation & nutrition units                | Replace legacy `nutritionUnits.ts` and hardcoded `speciesData.ts`/mineral registry access with canonical providers/unit layers; resolve validation seams                                                   | Unit conversion parity; data/provider tests; mineral-limit gap explicit/blocked until data exists | Planned      |
| 06    | Replace legacy LP construction with optimization core | Implement formulation domain translator → `OptimizationModel`; move solver calls behind `SolverAdapter`; preserve bounds, coefficients, ratios, objective, `toFixed(8)`/drop/zeroing semantics as required | Differential model/coefficient/solution parity; adapter round-trip tests                          | Planned      |
| 07    | Solver adapters & normalized results                  | Complete result mapping, warnings, mineral conversions, meta fractions over `SolveResult`; evaluate solver backend selection/capabilities                                                                  | Result/warning parity; adapter tests incl. disposal/time limit                                    | Planned      |
| 08    | Refactor calc orchestration & compatibility wrappers  | Recompose `formulate()`/soft/force over new layers; preserve public exports/types; remove debug logs/dead draft code where approved                                                                        | Public API tests pass; full core suite green; old path wrapper-only                               | Planned      |
| 09    | Migrate CLI/Web/other consumers                       | Update CLI example, server actions/pages, any direct legacy imports; implement pending per-species formulation-table subpage using canonical data and monochrome tokens                                    | All consumers build/lint/test; no direct legacy internals                                         | Planned      |
| 10    | Remove obsolete code after parity                     | Delete `REMOVE_AFTER_PARITY` items (`general_Functions.ts`, `forceDynamicFormulation.ts` draft, superseded helpers, legacy LP strings) after confirmed no imports                                          | Grep/tests confirm removal; docs updated                                                          | Planned      |
| 11    | Final integration, performance, packaging, docs audit | Full gates, package build/declaration health, performance checks, docs/education/workflow audit sync                                                                                                       | Integrated gates documented; remaining pre-existing issues classified                             | Planned      |

## Dependencies & Sequencing Notes

- **Phase 02 precedes any refactor**: current `packages/core` tests are broad
  but no legacy-vs-new parity harness exists yet.
- **Phase 06 depends on Phase 04/05** decisions on validated inputs, units, and
  feed/requirement data formats.
- **Phase 10 only after Phase 06–08 parity**. Do not remove legacy functions
  while web/CLI still imports them.
- **Toolchain pre-existing issues** (core `tsup --dts` sourcemap error, stale
  `@vetwo/feed-core/workflow` declarations blocking workflow-learning
  `verify`, root tsc and prettier debt) are outside migration scope but must be
  tracked/classified; do not mask regressions behind them.
- **Data blockers** (Poultry empty, non-horse minerals/consumption/status
  resolvers, Sheep/Rabbit/Beef/Goat requirement gaps) are constraints for
  Phases 04–06 and 09. They require domain/data decisions, not invented
  migration logic. If a phase requires them, mark that phase **BLOCKED** for the
  affected species scope rather than weakening rules.
- **Pending feature**: per-species formulation-table subpage for all species is
  scheduled outside Phase 01 (aligned with Phase 09 UI consumer migration); must
  retain monochrome tokens and canonical data with explicit empty states.
- **Change safety**: no scientific formula, unit, canonical data, or API changes
  in migration phases without explicit decision + parity characterization.

## Phase Gate Checklist (applies to Phases 02–11)

1. Previous phase report read and inconsistencies resolved.
2. Matrix entries addressed identified.
3. Characterization fixtures updated if behavior touched.
4. Implementation tests, differential parity tests, and relevant package gates
   run; results recorded with exact commands/exit codes.
5. No unrelated working-tree changes overwritten or committed.
6. Report written with completed / blocked / deferred items and actual status.
7. `AGENTS.md` / `ROADMAP.md` status updated to actual outcome.
8. Generated docs/diagrams/PDF/web artifacts updated if workflow definitions or
   educational metadata change (via generators, never manual edits).
