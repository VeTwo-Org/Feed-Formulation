# Master Workflow Audit — Feed-Formulation

Date: 2026-12-25

## Executive Summary

This repository contains a mature legacy formulation engine (`packages/core/calc`, HiGHS LP) plus a substantial new architecture (requirements, consumption/DFI, animal-status, business-input validation, optimization-core/highs/glpk, feed-data packages, workflow-learning) that is largely implemented but **not yet wired into `formulate()`**. The legacy migration is documented as Phase 01 complete; phases 02–11 are planned only. No scientific calculations or data were changed by this audit.

## Current Production Workflow (legacy)

1. `formulate(input)` (`calc/main.ts`) → validateInput (Zod) → prepareContext (`engine/prepareContext.ts`) → buildObjective → buildLPModel (`solver/buildLPModel.ts`, CPLEX text) → solveModel (HiGHS WASM singleton) → extractSolution → sumNutrients → buildResult.
2. Horse-only: mineral limits (`calc/mineralLimitation.ts`), species data (`calc/speciesData.ts`: horse feeds/minerals + sheep requirements), guided feed, consumption/DFI (`calc/consumption/*`), animal-status (Horse resolver).
3. Requirements API (`calc/requirements/*`) normalizes CP→kg, DE→Mcal/kg (reporting contract), weightless Rabbit, errors for missing/unsupported units. **Hazard:** solver `reqDE_mcal` is total Mcal/day; requirements API DE is Mcal/kg — no verified bridge conversion.
4. Moisture: not implemented; DM-basis only. As-fed↔DM conversion exists in `@vetwo/nutrition-units` (used in tests) but not in formulation pipeline.
5. Debug `console.log` leftovers in `buildLPModel`, `forceDynamicFormulation`, `prepareContext`, `detectImpossibleCases`.

## Implemented but Disconnected

- `@vetwo/optimization-core`, `optimization-highs`, `optimization-glpk`, `optimization-bench` — standalone, not wired to formulation; version drift highs ^1.14.2 (legacy) vs ^1.16.1.
- Requirements/consumption/animal-status/business-input — core modules with tests, not consumed by `formulate()`.
- `@vetwo/feed-workflow-learning` — extracted package; core does not depend on it (correct direction).
- Feed-data packages — consumed by requirements resolver; not by legacy LP directly.

## Missing

- Formulation domain translator (domain→LP model, result interpretation) using optimization-core.
- Non-horse formulation (mineral registry, status resolvers, feed data wiring, Poultry empty-state).
- Moisture/as-fed conversion in pipeline.
- DE bridge conversion (Mcal/kg requirement → total Mcal/day).
- Removal of debug logging/dead code (`general_Functions.ts`, dead `prepareContext`).

## Confirmed Findings (selected)

- BUG-001: DE contract mismatch requirements API (Mcal/kg) vs solver reqDE_mcal (total Mcal/day) — HIGH.
- BUG-002: debug console.log in production calc paths — MEDIUM.
- GAP-001: no moisture/as-fed conversion in formulation — HIGH (scientific).
- GAP-002: optimization packages unwired — HIGH.
- RISK-001: highs version drift — MEDIUM.
- RISK-002: workflow-learning verify blocked by core tsup dts sourcemap error (pre-existing) — MEDIUM.
- DATA-001: Poultry empty requirements/feeds — documented, needs explicit unavailable state.

## Migration Matrix

See `docs/legacy-core-migration/06-legacy-to-new-migration-matrix.md` (canonical). This audit adds no new competing matrix; rows tracked there.

## Prioritized Roadmap

1. Characterization tests for legacy `formulate()` (parity fixtures) — prerequisite.
2. DE bridge + units integration into domain translator.
3. LP model construction via optimization-core + HiGHS adapter.
4. Solver execution + normalized result integration.
5. calc orchestration refactor + compatibility wrappers.
6. CLI/web/educational consumer migration.
7. Legacy cleanup, packaging, final verification.

## Total Remaining Prompts

Estimated 7 implementation phases (conditional: non-horse species phases gated on data availability; GLPK integration optional). Conditional prompts: +2 (species expansion, GLPK) if approved.

## Exact Next Prompt Scope

Phase 02: Characterization tests and independent correctness fixtures for legacy `formulate()` — no source changes, test-only + fixtures.

## Verification Results

- No commands executed that modify source/data/lockfiles. Test execution attempted but blocked by pre-existing pnpm workspace name conflict (packages/feed-data-* vs generated/*). Documented baseline verification: core 1038/1038 (Bazel), 1067/1067 (per AGENTS.md), workflow audit PASS, data:check PASS/with drift (inconsistent across docs).

## Decisions Requiring User Approval

- Scientific: DE bridge conversion formula and moisture handling assumptions.
- Licensing: GLPK (GPL-3.0) adoption.
- Species expansion scope and empty-state UX.
- Whether to remove legacy debug logging now or in cleanup phase.
