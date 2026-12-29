# 12 Phase 01 Report — Legacy Core Forensic Audit

## Phase Status

**Status: COMPLETE — READY FOR PHASE 02**

## 1. Objective & Scope

Complete a forensic, read-only audit of the legacy core calculation layer
(`packages/core/calc`), inventory current new-architecture capabilities, and
produce a safe, traceable migration roadmap under `docs/legacy-core-migration/`.

Explicitly out of scope and not performed:

- No production source, scientific formula, unit, canonical data, generated
  package, public API, dependency, version, or lockfile changes.
- No file deletion/moving of legacy code.
- No commit, merge, or push.
- No start of Phase 02 implementation.
- No implementation of the pending per-species formulation-table UI subpage
  (recorded as a pending follow-up feature).

## 2. Deliverables Produced

| Doc                                            | Content                                                                                                                                                                                                     | State    |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `README.md`                                    | Index, status, mandatory future-agent migration protocol                                                                                                                                                    | Updated  |
| `01-repository-baseline.md`                    | Tooling/package baseline, exact read-only commands & exit codes, pre-existing failures                                                                                                                      | Complete |
| `02-legacy-core-inventory.md`                  | File/symbol inventory of `calc/`, engine/solver/validation/horse/data layers, public API boundary, data coverage                                                                                            | Complete |
| `03-calc-deep-dive.md`                         | Verified legacy pipeline, formulas, units, validation/failure paths, quirks/hazards                                                                                                                         | Complete |
| `04-current-calculation-flows.md`              | Current legacy flow, validation failure flow, implemented new-component flows, proposed future flow (Mermaid)                                                                                               | Complete |
| `05-new-architecture-capabilities.md`          | Verified capabilities/limitations of optimization stack, units/nutrition-units, requirements, consumption, status/condition, guided-feed, business-input validation, workflow-learning, species data matrix | Complete |
| `06-legacy-to-new-migration-matrix.md`         | Symbol-level matrix with statuses (`KEEP`, `REUSE_NEW`, `ADAPT`, `SPLIT`, `REIMPLEMENT`, `DEFER`, `REMOVE_AFTER_PARITY`, `BLOCKED`) and missing replacements                                                | Complete |
| `07-target-architecture.md`                    | Target layer boundaries, public API shape, species extensibility rules                                                                                                                                      | Complete |
| `08-scientific-and-numerical-compatibility.md` | Four-way provenance, units/basis, formula parity register, tolerance/determinism, missing-data behavior                                                                                                     | Complete |
| `09-test-and-parity-strategy.md`               | Characterization, oracle, differential, property/edge, integration, API, UI tests and gates                                                                                                                 | Complete |
| `10-phased-migration-roadmap.md`               | Phases 02–11 scope, dependencies, exit criteria, gate checklist                                                                                                                                             | Complete |
| `11-risks-and-open-decisions.md`               | Scientific/data/technical risks and decisions needing domain/toolchain ownership                                                                                                                            | Complete |
| `12-phase-01-report.md`                        | This report                                                                                                                                                                                                 | Complete |

Governance updates: `AGENTS.md` migration protocol/status and `ROADMAP.md`
Phase 01 entry synchronized with actual outcome.

## 3. Baseline Verification Executed (read-only)

| Check                                                  | Exit | Result                                  |
| ------------------------------------------------------ | ---- | --------------------------------------- |
| `pnpm --dir packages/core check-types`                 | 0    | Pass                                    |
| `pnpm --dir packages/core test`                        | 0    | 31 files, 1228/1228 pass                |
| `pnpm data:validate`                                   | 0    | All 7 species valid                     |
| `pnpm data:check`                                      | 0    | Generated packages match canonical data |
| `pnpm --dir packages/core workflow:audit`              | 0    | 3 workflows, 0/0/0, PASS                |
| `pnpm --dir packages/optimization-core test`           | 0    | 1 pass                                  |
| `pnpm --dir packages/optimization-highs test`          | 0    | 6 pass                                  |
| `pnpm --dir packages/optimization-glpk test`           | 0    | 6 pass                                  |
| `pnpm --dir packages/optimization-bench test`          | 0    | 1 pass                                  |
| `pnpm --dir packages/workflow-learning test`           | 0    | 7 files, 73 pass                        |
| `pnpm --dir packages/workflow-learning workflow:audit` | 0    | 3 workflows, 0/0/0, PASS                |
| `git diff --check`                                     | 0    | Clean                                   |

Pre-existing out-of-scope failures recorded in doc `01`:

- `pnpm --dir packages/workflow-learning run verify` exit 2 at `check-types`
  (missing `@vetwo/feed-core/workflow` declarations; implicitly-any fallout).
- `pnpm exec tsc --noEmit` exit 1 (142 root TS errors, unrelated components/data scripts).
- `pnpm --dir packages/core format:check` exit 1 (33 pre-existing unformatted files).
- Core `tsup --dts` sourcemap error at `calc/workflow/validator.ts:59` (from repo records).

## 4. Key Verified Findings

1. **Legacy pipeline is rigid and solver-coupled**: `formulate()` chains
   `validateDietInput → prepareContext → buildObjective → buildLPModel →
solveModel → extractSolution → buildWarnings → buildResult`, using a HiGHS
   WASM singleton and raw LP text strings.
2. **Verified numerical conventions** include CP equality with deviation
   variables, DE floor, Ca/P interval formula with `tol%` and min/max limits,
   ratio-lock equality, roughage/concentrate ±2.5% only when both groups exist,
   `forageFractionOverride * intake.min`, bounds formula, coefficient trimming
   (`toFixed(8)`, drop `|coef| <= 1e-9`), solution zeroing (`<1e-6`), nutrient
   totals, mineral kg→g conversion, meta fractions over `dm_kg`, and warning
   thresholds (including DE `< 98%` requirement).
3. **Legacy quirks needing decisions** include `cpTolerancePct` default 2 being
   unused in CP equality, mixed intake `.max`/`.min` endpoints, hardcoded Horse
   feed IDs/minerals/addons, 2-decimal DFI rounding, debug logging, stale example
   feed IDs, dead throwing `prepareContext`, and fully commented Pearson-LP code.
4. **New architecture is substantially built but unwired**:
   - requirements provider/resolver supports 7-species data with unit validation
     and normalization (with documented data gaps);
   - consumption/DFI is Horse-only with verified `% → kg/day` conversion;
   - animal-status engine enforces 4-month minimum age and registers only the
     Horse resolver; animal-condition and guided-feed exist;
   - business-input validation pipeline exists but implements Horse only; feed
     eligibility maps roughage→hay, energy/protein→concentrate, minerals
     unsupported;
   - optimization-core/highs/glpk/bench are standalone with small test suites and
     no formulation model translator;
   - workflow-learning extraction is present and tests/audit pass, but its
     `verify` command is blocked by stale core declarations.
5. **Species data coverage is uneven**: Horse has the full dataset set (41 feeds,
   41 constraints, consumption 37, mineral limits/requirements, diet proportion,
   etc.); Dairy/Beef/Sheep/Goat/Rabbit have 66 shared feeds and feed constraints
   with varying requirement shapes and no consumption/minerals datasets; Poultry
   has 0 feeds and empty requirements. Display names exist for 6 species counts
   (Horse 37, Dairy 2, Sheep 17, Goat 7, Rabbit 4, Beef 0, Poultry 0).
6. **Non-horse legacy formulation is currently unsafe/blocked** by horse-only
   mineral limits, missing species data/resolvers, and non-uniform requirement
   shapes. Migration must surface explicit unsupported/empty states, not invent
   values or reuse Horse formulas for other species.

## 5. Blocked Items (recorded, not resolved in Phase 01)

- Generic non-horse formulation: blocked by Horse-only mineral-limit registry,
  missing non-horse mineral/consumption/status data & resolvers, requirement
  shape/unit gaps (Sheep `% Body Weight`, Rabbit DE basis ambiguity, Beef/Goat
  missing `cp`/`de`, Poultry empty).
- Full workflow-learning `verify`: blocked by pre-existing core declaration
  build gap (`@vetwo/feed-core/workflow`).
- Formulation-to-`OptimizationModel` translator: does not exist yet (Phase 06).

## 6. Conditions for Phase 02

Before refactoring, Phase 02 must:

1. Preserve all pre-existing working-tree changes; no commits without
   authorization.
2. Build characterization fixtures/tests for current legacy behavior (including
   the verified quirks) before any extraction.
3. Resolve or explicitly decide the open questions in doc `11` that affect
   tested behavior (especially `cpTolerancePct` and intake endpoints).
4. Keep `pnpm data:validate`, `pnpm data:check`, core tests, and audits green;
   do not mask the pre-existing toolchain failures recorded in doc `01`.
5. Respect the one-way dependency boundary (core must not depend on
   workflow-learning) and leave the pending species formulation-table subpage out
   until its scheduled UI phase.

**Final status: COMPLETE — READY FOR PHASE 02**
