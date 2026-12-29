# Formulation Table Web Integration — Task 01B Report

Verdict: **DECIDED — FEASIBILITY-ONLY FOR THE FIRST EXECUTABLE INTEGRATION; LEAST-COST DEFERRED.**

## Decision Evidence

User decision 2026-12-27:

> Use feasibility-only for the first executable Horse formulation integration; least-cost is deferred.

The implementation uses an explicit zero-term minimize approval with the source:

`User decision 2026-12-27: feasibility-only for the first executable Horse formulation integration; least-cost deferred.`

It does not implement cost/price/currency.

Q7 is recorded in `docs/engine/units-and-bases.md` as:

> What objective policy (feasibility vs cost) applies to the executable objective/Phase 11 model?

D6 is recorded in `docs/engine/decisions/decisions.md` as scoped to the first executable web integration: feasibility-only is approved; least-cost remains deferred and unapproved.

The engine implements a fail-closed objective gate:

- missing objective policy blocks model assembly with `MISSING_OBJECTIVE_POLICY`
- `undecided` blocks with `OBJECTIVE_POLICY_UNRESOLVED`
- feasibility requires explicit `approved: true` and a non-empty `approvalSource`
- cost requires an approved cost objective contract with currency, basis, direction, and one finite price term per variable

The approval above is a production approval for this scoped integration; test-only approvals and synthetic cost contracts are not production approvals.

## Real Horse Execution

Executed through the web integration on dev (`localhost:3000`) and production (`localhost:3003`) builds:

- 500 kg `adult_average`, summer, age 36, maintained/average, alfalfa + oats: verified optimal, DFI `7.5 kg/day`, CP `738.6521739130434 g/day`, DE `16.7 Mcal/day`, constraints verified, no cost.
- Oystershell-only: `MODEL_INFEASIBLE_PROVEN`, no reconstruction.
- Duplicate feed, missing weight, and missing season: clear client failures; no execution.
- Contradictory worker/maintenance input: clean upstream status failure.

## Changed Files

- `docs/engine/formulation-table-web-integration/task-01b-report.md` (updated)
- `AGENTS.md` and `ROADMAP.md` (status notes)
- `packages/core/calc/formulation/formulationPipeline.ts` (orchestrator + resolver registration)
- `packages/core/calc/formulation/index.ts` (pipeline exports)
- `packages/core/test/formulation/pipeline/web-pipeline.test.ts` (integration tests)
- `app/actions/formulation.ts`, `lib/formulation-web.ts`
- `components/ValidatedFormulationBuilder.tsx`, `components/SpeciesFormulationStartPage.tsx`, `components/FormulationResultPanel.tsx`
- `next.config.ts` (server-external `highs` and `@vetwo/feed-core/formulation`)
- `packages/core/dist/formulation/` (rebuilt with registration; generated output)

No production source formula, scientific data, nutrient/DFI formula, tolerance policy, dependency, or generated dataset was changed. The engine core is unchanged; the pipeline reuses the verified Phase 03–16 stages.

## Remaining Blocker

Least-cost/cost/price/currency remains deferred and unapproved; no cost objective is executable. The feasibility-only web integration is complete. Production execution of a cost objective would require an approved cost/price/currency contract and a separate decision/plan.
