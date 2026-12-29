# Formulation Table Web Integration — Task 02 Report

**Status:** COMPLETE (implementation, tests, build, and runtime verification).

## Scope

Implemented the server-side, feasibility-only Horse formulation adapter for `/Horse/formulation/start` without changing engine science:

- Client form sends canonical feed IDs only, validated Horse parameters, body weight, and season.
- Server action validates transport and calls the orchestrator with an explicit feasibility approval.
- Orchestrator chains the verified Phase 03–16 stages: status adapter/requirements → catalog classification/feed mapping → request assembly/validation → normalization → coefficients → decision variables → DFI/CP/DE constraints → model assembly with approval → HiGHS solve → reconstruction → presentation.
- Results use the shared `FormulationPresentation`; success shows totals/DFI/constraints/verification/feed rows, failure is table-free.

## Decisions Applied

- Objective: feasibility-only for this first executable integration; least-cost deferred. Approval source: `User decision 2026-12-27: feasibility-only for the first executable Horse formulation integration; least-cost deferred.` No cost/price/currency.
- Status: existing dropdown retained for field requirements/UX; server derives the authoritative status from parameters and compares it to the selection. Mismatch is a structured failure before solving. Follow-up: make derived status read-only once the form is stable.
- Feeds: IDs only; solver quantities are outputs; duplicate IDs rejected client-side and handled deterministically server-side.
- Rollout: switched the existing form to the engine action; clear failures, no silent validation-only success.
- Orchestrator: exported from the existing `@vetwo/feed-core/formulation` entry via `runFormulationPipeline`; the client never imports it. The orchestrator imports `generateNutrientCoefficients` from the internal phase barrel, correcting the Task 01 inventory (the main barrel does not re-export it).

## Implemented

- `packages/core/calc/formulation/formulationPipeline.ts`: `runFormulationPipeline`, `FormulationPipelineInput/Result/Stage`, `PRODUCTION_NUMERICAL_POLICY` (`1e-9`), `DEFAULT_SOLVER_TIME_LIMIT_SECONDS = 30`, and `ensureHorseResolverRegistration()`. The pipeline imports `../animal-status/horse` and `../animal-status/registry` explicitly and registers the Horse resolver once if absent, fixing the built-entry tree-shaking issue.
- `packages/core/calc/formulation/index.ts`: exports pipeline types/constants/function through the existing `./formulation` subpath.
- `app/actions/formulation.ts`: `"use server"` `formulateHorse`; species/weight/season/feed-ID validation; request UUID; feasibility approval; generic unexpected error; no stack traces/secrets.
- `components/ValidatedFormulationBuilder.tsx`: feed IDs only, duplicate rejection, weight/season/required parameters, expected status, feasibility-only submit label, result panel.
- `components/SpeciesFormulationStartPage.tsx`: builds feed options from canonical display names and passes them to the builder.
- `components/FormulationResultPanel.tsx`: success/failure rendering with totals, DFI, objective/cost (not applicable), ingredients, constraints, verification, warnings/diagnostics; no tables on failure.
- `next.config.ts`: `serverExternalPackages` for `highs` and `@vetwo/feed-core/formulation` so the Node runtime loads the HiGHS native addon instead of bundling it.
- `packages/core/dist/formulation/`: rebuilt with the registration fix (generated output; the temporary build config was removed).

## Verification

**Core**

- `pnpm --dir packages/core run check-types` — clean.
- `pnpm --dir packages/core run test:types` — clean.
- `pnpm --dir packages/core exec vitest run test/formulation` — 75 files / 880 tests PASS (includes `pipeline/web-pipeline.test.ts` and the E2E legacy isolation).
- Targeted formulation build — succeeds: ESM 686.49 KB / DTS 117.32 KB (temporary config; removed after build).
- `workflow:audit` — PASS (0/0/0); `data:check`/`data:validate` — PASS.
- Pre-existing out-of-scope: full core build exits 1 only at missing legacy modules; root `tsc` has pre-existing errors; 33 pre-existing `format:check` files.

**Web/build/runtime**

- `pnpm web:build` — PASS (`next build` exit 0).
- `pnpm web:lint` — 0 errors (25 pre-existing warnings; the earlier `availableFeeds` dependency warning was fixed).
- Prettier clean on changed implementation files.
- Playwright dev (`localhost:3000`) and production (`localhost:3003`) after rebuilding `dist/formulation` and restarting the dev server:
  - 500 kg `adult_average`, summer, age 36, maintained/average, alfalfa + oats → `Feasibility-only formulation`, `VERIFIED OPTIMAL`, DFI `7.5 kg/day`, CP `738.6521739130434 g/day`, DE `16.7 Mcal/day`, DFI `7.5–10 kg/day`, constraints verified, no cost.
  - Oystershell-only → `MODEL_INFEASIBLE_PROVEN`, no reconstruction.
  - Duplicate feed → `This feed is already selected.`, draft remains 1.
  - Missing weight → `Enter a body weight greater than zero.`; missing season → `Select a season.`
  - Contradictory worker/maintenance input → clean `UPSTREAM_STATUS_FAILURE` (the UI resolver rejects it before the mismatch gate; the core pipeline test covers the status/parameter mismatch path).
- Initial runtime failure (`UNREGISTERED_SPECIES`) was fixed by explicit pipeline registration plus rebuild; production/dev runtime then passed.

## Notes / Limitations

- Least-cost/cost/price/currency remains deferred and unapproved; no cost objective is executable. A cost objective would require an approved contract and a separate decision/plan.
- No DM conversion; missing DM remains explicit/inconclusive, not defaulted; explicit DM basis remains rejected.
- No non-Horse wiring; solver remains server-side/Node-only.
- Full `packages/core` build remains blocked by pre-existing missing legacy modules; targeted formulation build succeeds. Root typecheck has pre-existing errors; 33 pre-existing `format:check` files remain.
- No commit/stage/push/merge/reset/stash; the pre-existing dirty tree was preserved. Build output `packages/core/dist/formulation/` is untracked generated output.
- The core pipeline and engine science are unchanged; only the server adapter/orchestrator and web wiring were added.
