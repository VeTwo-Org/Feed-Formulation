# Formulation Engine — Phase 16 End-to-End Verification

**Status:** COMPLETE — GO for verification-only.

Production default cost execution remains BLOCKED on Q7/D6. A scoped
feasibility-only Horse web integration is executable (Task 02, 2026-12-27); it
does not complete Phase 11 for a cost objective. No production cost
price/currency contract, formula, data, public API, or scientific calculation
was changed. This phase adds end-to-end verification tests and documentation
only.

## Verdict

- Verification suite: **PASS**.
- Real 500 kg horse scenario: **PASS** with real HiGHS and real horse data.
- Presentation consistency, DM/as-fed behavior, negative/infeasible handling,
  corrupted-result handling, and legacy isolation: **PASS**.
- Mandatory verification gates: **PASS**.
- Production default execution: **BLOCKED** on Q7/D6 / an approved production
  objective. Phase 11 is not made complete by this phase.
- No commit, stage, merge, push, reset, or stash was performed.

## Scope and change safety

Phase 16 is verification and targeted integration only. It does not redesign the
engine, add a production objective, introduce new tolerances, change formulas,
change data, or alter public APIs. It chains the existing real stage functions
and uses fake/adapter-level backends only where a genuine failure mode cannot be
reproduced reliably.

The working tree contains many pre-existing modifications, deletions, and
untracked files unrelated to the formulation engine. They were preserved and
were not staged or committed.

## Pipeline entry points exercised

| Stage                         | Real entry point                                                                                                                                                                                                                                                     |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Feed selection/classification | `loadFeeds()`, `getFeedById()`, `classifyFeedRecord()`, `classifyFeedCatalog()` in `calc/formulation/classification/`                                                                                                                                                |
| Horse status/requirements/DFI | `resolveAnimalStatus()` in `calc/animal-status/engine.ts`; `nutrientRequirement()` in `calc/requirements/resolver.ts`; `dailyFeedIntake()`/`calculateDailyFeedIntake()` in `calc/consumption`; `adaptHorseRequirements()` in `calc/formulation/horseRequirements.ts` |
| Request assembly              | `assembleFormulationRequest()` in `calc/formulation/requestAssembly.ts`; `getScopedFeedIdentity()`                                                                                                                                                                   |
| Validation                    | `validateFormulationRequest()` in `calc/formulation/validation/validate.ts`                                                                                                                                                                                          |
| Normalization                 | `normalizeFormulationRequest()` in `calc/formulation/normalization/normalizer.ts`; unit helpers in `normalization/units.ts`                                                                                                                                          |
| Coefficients                  | `generateNutrientCoefficients()` in `calc/formulation/coefficients/generator.ts`                                                                                                                                                                                     |
| Decision variables            | `generateDecisionVariables()` in `calc/formulation/decisionVariables/generator.ts`                                                                                                                                                                                   |
| DFI constraint                | `buildDailyFeedIntakeConstraint()` in `calc/formulation/dfiConstraint/builder.ts`                                                                                                                                                                                    |
| CP/DE constraints             | `buildHorseNutrientConstraints()` in `calc/formulation/nutrientConstraints/builder.ts`                                                                                                                                                                               |
| Objective/model               | `resolveObjective()` in `calc/formulation/model/objective.ts`; `assembleFormulationModel()` in `calc/formulation/model/assembly.ts`                                                                                                                                  |
| Pre-solve                     | `validateFormulationModel()` in `calc/formulation/model/validation/validate.ts`                                                                                                                                                                                      |
| Solve                         | `solveFormulationModel()` in `calc/formulation/solver/solve.ts`, default `highsBackend`, injectable `SolverBackend`                                                                                                                                                  |
| Reconstruction                | `computeModelFingerprint()` and `reconstructSolverResult()` in `calc/formulation/resultReconstruction/`                                                                                                                                                              |
| Presentation                  | `buildFormulationPresentation()` in `calc/formulation/presentation/presentation.ts`                                                                                                                                                                                  |

No single public `runFormulation` orchestrator exists. The helper
`packages/core/test/formulation/e2e/e2e-helpers.ts` chains these real functions
explicitly. It uses real request assembly, validation, normalization,
coefficients, variables, constraints, model assembly, solving, reconstruction,
and presentation; it does not replace those stages with mocks.

## Fixtures and hand calculations

All synthetic fixtures are clearly test-only. They are not production data and
not a production objective.

### Unique optimum

Feeds:

- A: CP `10%` as-fed (`100 g/kg`), DE `2 Mcal/kg`.
- B: CP `20%` as-fed (`200 g/kg`), DE `3 Mcal/kg`.
- DFI: `10–10 kg/day` as-fed.
- Requirements: CP `1400 g/day`, DE `24 Mcal/day`.
- Test-only cost: A `1`/kg, B `2`/kg as-fed.

Expected optimum: A `6`, B `4`.

Independent arithmetic:

- DFI: `6 + 4 = 10`.
- CP: `6 × 100 + 4 × 200 = 600 + 800 = 1400 g/day`.
- DE: `6 × 2 + 4 × 3 = 12 + 12 = 24 Mcal/day`.
- Cost: `6 × 1 + 4 × 2 = 6 + 8 = 14`.

The test asserts the unique `6/4` split, objective `14`, DFI `10`, CP `1400`,
DE `24`, zero CP/DE lower residuals, and all constraints verified.

### CP-limited

Same feeds/DFI, DE requirement `20 Mcal/day`. Expected `6/4`.

- CP: `6 × 100 + 4 × 200 = 1400 g/day` (binding).
- DE: `6 × 2 + 4 × 3 = 24 Mcal/day` (slack `4` above the `20` requirement).
- The test asserts CP residual `≈ 0`, DE residual `> 1`, and totals
  `10 / 1400 / 24 / 10`.

### DE-limited

Same feeds/DFI, CP requirement `1200 g/day`, DE requirement `24 Mcal/day`.
Expected `6/4`.

- DE: `6 × 2 + 4 × 3 = 24 Mcal/day` (binding).
- CP: `6 × 100 + 4 × 200 = 1400 g/day` (slack `200` above the `1200`
  requirement).
- The test asserts DE residual `≈ 0`, CP residual `> 1`, and the same totals.

### Ambiguous multiple optima

Same feeds/DFI and requirements with equal costs A=`1`, B=`1`. The test does
not assert a solver-specific split. It asserts feasibility, total `10`,
CP `≥ 1400`, DE `≥ 24`, reconstructed objective `≈ 10`, and non-negative
quantities bounded by `10`.

### DFI boundaries

Lower-bound fixture: `feed_a` CP `300 g/kg`, DE `6 Mcal/kg`;
`feed_b` CP `10 g/kg`, DE `1 Mcal/kg`; CP `1200 g/day`, DE `24 Mcal/day`;
DFI `4–10 kg/day`; minimize with test-only costs A `1`, B `10`.

Expected: A `4`, B `0`; DFI `4`; CP `4 × 300 = 1200 g/day`;
DE `4 × 6 = 24 Mcal/day`. The lower DFI residual is `≈ 0`.

Upper-bound fixture: same feeds and requirements; maximize with test-only
costs A `1`, B `0.0001`.

Expected: A `10`, B `0`; DFI `10`; CP `10 × 300 = 3000 g/day`;
DE `10 × 6 = 60 Mcal/day`. The upper DFI residual is `≈ 0`.

The tests assert these fixture totals through `expectTotals` and the DFI
residuals independently; the fixture feed analyses are the source for the
CP/DE contributions.

### Non-binding / zero rows

A synthetic solved point `[8, 0]` preserves the zero-quantity B row by default
and can hide it with `showZeroQuantityRows: false`; totals remain quantity
`8`, CP `960`, DE `24`. This verifies presentation behavior without changing
the underlying reconstruction.

### DM/moisture and bases

- Missing feed DM on an as-fed request still solves; `dmQuantity` is explicit
  `Missing`/null and is not defaulted.
- Explicit `kgDMPerDay` is rejected with
  `UNSUPPORTED_QUANTITY_BASIS` and returns a null normalized input.
- A DM-basis CP feed is rejected with
  `NORMALIZATION_BASIS_CONFLICT` and returns a null normalized input.
- An explicit manual `80% DM` as-fed arithmetic equivalence check confirms
  `6 + 4 kg DM` corresponds to `7.5 + 5 kg as-fed`, with CP/DE as-fed values
  `0.8 ×` the DM values; this is a fixture arithmetic check, not a claim that
  the engine implements DM conversion.
- Out-of-range as-fed DM is not blocking; missing DM before conversion is not
  silently converted.

### Negative/infeasible and corrupted results

The negative suite covers:

- Proven infeasibility before backend execution (`MODEL_INFEASIBLE_PROVEN`).
- A controlled infeasible backend outcome mapped to a table-free failure.
- Corrupted accepted results: negative outside tolerance, NaN, Infinity,
  missing variable, constraint violation, and objective mismatch.
- Timeout/iteration-limit and unbounded outcomes mapped without claiming
  feasibility.
- Duplicate selected item IDs, missing CP requirement observations, failed
  horse adapter, malformed model structures, empty selection, unresolved feed
  classification, unsupported units, unsupported species, and invalid animal
  status (`UPSTREAM_STATUS_FAILURE` for age `1`).
- Confirmed codes include `EMPTY_FEED_LIST`, `UNRESOLVED_CP_REQUIREMENT`,
  `INVALID_MODEL_BOUNDS`, `NON_FINITE_NUMERIC_VALUE`, `DUPLICATE_MODEL_ID`,
  `UNSUPPORTED_SPECIES`, and `UPSTREAM_STATUS_FAILURE`.

All failure presentations are table-free and never zero-fill.

## Real 500 kg horse scenario

Inputs: 500 kg `adult_average`; selected feeds `alfalfa_hay_early_bloom`,
`oats_grain`, `limestone`; CP `630 g/day`; DE `16.7 Mcal/day`; DFI
`7.5–10 kg/day` as-fed.

Result with real HiGHS and real horse data:

| Check                 | Result                                                                    |
| --------------------- | ------------------------------------------------------------------------- |
| Solve status          | `ok: true`, outcome `optimal`, accepted                                   |
| Model size            | 3 variables, 3 constraints                                                |
| DFI                   | within `[7.5, 10]` kg/day as-fed                                          |
| CP                    | `≥ 630 g/day`                                                             |
| DE                    | `≥ 16.7 Mcal/day`                                                         |
| As-fed quantity       | finite and equal to `kg/day` within `1e-10`                               |
| Objective             | `feasibility-only`; summary contains `not a least-cost result`            |
| Cost / `dmQuantity`   | explicitly missing, not defaulted                                         |
| Constraints           | all `verified`                                                            |
| Independent recompute | CP/DE recomputed from source feed coefficients match totals within `1e-9` |

The feasibility-only solution may have alternate optima, so the test does not
assert a unique feed split. It verifies the model, bounds, totals, independent
recomputation, and presentation consistency.

## Presentation verification

`presentation-consistency.test.ts` independently recomputes:

- `Q_total = Σ q_i`
- `CP_total = Σ q_i × CP_i`
- `DE_total = Σ q_i × DE_i`
- cost contributions and objective value
- DFI/CP/DE actuals, bounds, statuses, and residuals from presentation rows

and compares them with reconstructed totals, presentation ingredients, summary,
objective, and constraint rows. It also verifies:

- display rounding is separate from raw values (`10` / `"10"`,
  `1400` / `"1,400"`, etc.);
- zero-quantity rows are preserved by default and can be hidden without changing
  totals.

## Legacy isolation

`legacy-isolation.test.ts` includes:

- runtime `vi.mock` guards for legacy `calc/engine`, `calc/solver`,
  `calc/speciesData`, `forceDynamicFormulation`, `softDynamicFormulation`, and
  `validation/business-input`;
- a transitive TypeScript dependency-graph BFS from `calc/formulation/**`
  with forbidden legacy
  patterns;
- a smoke solve through the new engine.

The graph check passes, and the smoke solve succeeds through the new pipeline.

## Verification commands and results

| Command                                                                                                  | Result                                                                                                                                                                                                                                                                                                           |
| -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm --dir packages/core exec vitest run test/formulation/e2e`                                          | **7 files / 27 tests passed**                                                                                                                                                                                                                                                                                    |
| `pnpm --dir packages/core exec vitest run test/formulation`                                              | **74 files / 873 tests passed**                                                                                                                                                                                                                                                                                  |
| `pnpm --dir packages/core exec vitest run`                                                               | **100/105 files passed; 1937/1937 tests passed**; 5 pre-existing legacy missing-module suites failed (`Engine.test.ts`, `business-input-validation-feed.test.ts`, `business-input-validation-pipeline.test.ts`, `business-input-validation.test.ts`, `speciesData.test.ts`)                                      |
| `bazel build //packages/core:vitest`                                                                     | **PASS**                                                                                                                                                                                                                                                                                                         |
| `bazel test //packages/core:vitest`                                                                      | **100/105 files passed; 1937/1937 tests passed**; the same 5 pre-existing legacy missing-module suites fail; the Phase 16 legacy isolation test passes                                                                                                                                                           |
| targeted `tsup calc/formulation/index.ts --format esm,cjs --dts --out-dir /tmp/kilo/phase16-formulation` | **PASS**; ESM `604.07 KB`, CJS `608.71 KB`, DTS `114.98 KB` (plus `.d.cts`)                                                                                                                                                                                                                                      |
| `pnpm --dir packages/core workflow:audit`                                                                | **PASS 0/0/0**                                                                                                                                                                                                                                                                                                   |
| `pnpm data:check`                                                                                        | PASS: generated feed-data packages synchronized with `data/`                                                                                                                                                                                                                                                     |
| `pnpm data:validate`                                                                                     | PASS: 7 species validated                                                                                                                                                                                                                                                                                        |
| `pnpm exec prettier --check` on the eight E2E files                                                      | PASS after formatting `negative-infeasible.test.ts`                                                                                                                                                                                                                                                              |
| `pnpm --dir packages/core check-types`                                                                   | Exit 2 with **14 pre-existing legacy missing-module errors**; no new formulation/e2e errors                                                                                                                                                                                                                      |
| `pnpm --dir packages/core test:types`                                                                    | Exit 2 with the same 14 pre-existing legacy missing-module errors                                                                                                                                                                                                                                                |
| `pnpm --dir packages/core build`                                                                         | Exit 1 with pre-existing unresolved legacy modules: ESM `./engine/buildObjective`, `./engine/buildResult`, `./engine/buildWarning`, `./engine/extractSolution`, `./engine/prepareContext`, `./engine/solveModel`, `./engine/validateInput`, `./solver/buildLPModel`, `./speciesData`; DTS `./types/Solver.types` |
| `git diff --check`                                                                                       | Fails only at pre-existing `styles/globals.css:864` blank line at EOF, unrelated to Phase 16                                                                                                                                                                                                                     |

Full core Vitest was run to a clean count: **1937 tests passed**, but 5
pre-existing legacy suites fail to load because those modules are missing from
the working tree. Bazel build PASS; Bazel test reports **100/105 files passed
and 1937/1937 tests passed** with the same 5 pre-existing legacy missing-module
suites; the Phase 16 legacy isolation test passes. Full package build remains
blocked only by those same pre-existing missing legacy modules. A targeted
formulation build succeeds with ESM `604.07 KB` / CJS `608.71 KB` / DTS
`114.98 KB`. The Bazel sandbox initially failed the legacy-isolation test
because it invoked `pnpm`; that test now builds its import graph in-test with
the TypeScript compiler and passes under Bazel. Phase 16 adds tests only.

## Changed files

New verification tests and helper:

- `packages/core/test/formulation/e2e/e2e-helpers.ts`
- `packages/core/test/formulation/e2e/synthetic-optimum.test.ts`
- `packages/core/test/formulation/e2e/dfi-boundaries.test.ts`
- `packages/core/test/formulation/e2e/real-horse.test.ts`
- `packages/core/test/formulation/e2e/units-bases.test.ts`
- `packages/core/test/formulation/e2e/negative-infeasible.test.ts`
- `packages/core/test/formulation/e2e/presentation-consistency.test.ts`
- `packages/core/test/formulation/e2e/legacy-isolation.test.ts`

Documentation:

- `docs/engine/phases/phase-16-end-to-end-verification.md` (this report)
- `AGENTS.md`
- `ROADMAP.md`
- `docs/engine/README.md`
- `docs/engine/pipeline.md`
- `docs/engine/phases/phase-reports.md`

No production source, formula, data, public API, or generated data file was
changed in Phase 16.

## Known limits and blockers

- Q7/D6: a scoped feasibility-only decision exists for the first executable Horse web integration (2026-12-27); least-cost/cost remains deferred and unapproved, with no approved production cost/price/currency contract. Cost production default execution and an executable Phase 11 cost objective remain BLOCKED.
- The real scenario uses explicit `feasibility` approval, not a production cost
  objective. Test-only costs appear only in clearly labeled synthetic
  mathematical fixtures.
- DM conversion is not implemented. Canonical basis is as-fed; explicit DM
  quantity basis or DM-basis feed nutrients fail with documented errors. Missing
  DM is warning-only for as-fed and is never defaulted.
- No production CLI/web/PDF renderer was added. Phase 15 presentation and this
  verification suite establish the consumption contract; rendering integration
  remains a separate phase.
- Full core Vitest has 5 pre-existing legacy missing-module suites; full build
  and typechecks have the same pre-existing errors. These are unrelated to
  Phase 16 and were not "fixed."
- `git diff --check` reports a pre-existing blank line at EOF in
  `styles/globals.css`, unrelated to these changes.

## Recommended next phase

Only after an explicit Q7/D6 decision and an approved production objective/price
contract, proceed to a separate production execution/rendering phase with its
own plan, tests, and documentation. Without that decision, stop at
verification-only completion and do not choose or default a production cost
objective.

## Addendum 2026-12-27 — scoped feasibility-only web integration

A scoped feasibility-only production web integration was implemented and verified
(Task 02). The real 500 kg `adult_average` + alfalfa/oats scenario returns a
verified optimal feasibility-only result: DFI `7.5 kg/day`, CP
`738.6521739130434 g/day`, DE `16.7 Mcal/day`, constraints verified, no cost.
Oystershell-only returns `MODEL_INFEASIBLE_PROVEN` with no reconstruction.

This addendum does not change Phase 16's verification-only scope and does not
complete Phase 11 for a cost objective. The feasibility-only web integration is
executable; least-cost/cost remains deferred/unapproved, and Phase 11 remains
blocked for a cost production objective. See
`docs/engine/formulation-table-web-integration/task-02-implementation-report.md`.
