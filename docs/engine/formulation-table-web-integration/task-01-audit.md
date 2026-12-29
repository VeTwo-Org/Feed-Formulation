# Formulation Table Web Integration — Task 01 Audit

Status: COMPLETE (audit only; no implementation).

## 1. Route and Component Inventory

Route:

- `/Horse/formulation/start`
- File: `app/Horse/formulation/start/page.tsx`
- Renders `SpeciesFormulationStartPage` with `horse` from `lib/species.ts`.

Components:

- `components/SpeciesFormulationStartPage.tsx`
  - loads feed IDs from `getFormulationData(species.route)` in `lib/formulation.ts`
  - renders `ValidatedFormulationBuilder` for Horse
  - renders `MockFormulationBuilder` for all other species
- `components/ValidatedFormulationBuilder.tsx`
  - collects Horse status, parameters, selected feed IDs, and draft amounts
  - calls `serverValidateBusinessInput`, `serverGetStatusOptions`, `serverGetStatusRequirements`, and `serverEvaluateFeeds`
  - stops after validation and reports eligible/disabled feed counts
  - does not call the formulation engine, solver, reconstruction, or presentation layer
- `components/MockFormulationBuilder.tsx`
  - demo-only path; no nutrient balancing or recommendations
- `components/FormulationTable.tsx`
  - feed catalog table only; not an engine result table

## 2. Server Action Inventory

File: `app/actions/validation.ts`

- `serverValidateBusinessInput(input)`
  - delegates to `validateBusinessInput` from `@vetwo/feed-core/validation`
- `serverGetStatusOptions()`
  - returns `getStatusOptions("horse")` from `@vetwo/feed-core/animal-status`
- `serverGetStatusRequirements(statusId)`
  - returns `getStatusInputRequirements("horse", statusId)`
- `serverEvaluateFeeds(statusId, feedIds)`
  - returns `evaluateCandidateFeeds("horse", statusId, feedIds)`
- `serverClassifySpecies(species)`
  - delegates to `classifySpecies(species)`

No server action currently invokes any formulation engine stage.

## 3. Core Public API Inventory

Public package subpaths relevant to the future adapter:

- `@vetwo/feed-core/validation`
- `@vetwo/feed-core/animal-status`
- `@vetwo/feed-core/formulation`
- `@vetwo/feed-core/requirements`
- `@vetwo/feed-core/consumption`

Business input validation:

- `validateBusinessInput`
- `getStatusInputRequirements`
- `classifySpecies`
- `evaluateCandidateFeeds`
- `validateFeedEligibility`

Animal status:

- `resolveAnimalStatus`
- `getStatusOptions`
- `getStatusLabel`
- `hasStatusOptions`
- `getSupportedSpecies`
- `assertCanonicalStatusId`

Formulation engine:

- `adaptHorseRequirements`
- `adaptHorseRequirementsFromStatusInput`
- `assembleFormulationRequest`
- `validateFormulationRequest`
- `normalizeFormulationRequest`
- `generateNutrientCoefficients`
- `generateDecisionVariables`
- `buildDailyFeedIntakeConstraint`
- `buildHorseNutrientConstraints`
- `assembleFormulationModel`
- `validateFormulationModel`
- `solveFormulationModel`
- `reconstructSolverResult`
- `buildFormulationPresentation`

> Inventory correction (Task 02): `generateNutrientCoefficients` is **not**
> re-exported by the main `./formulation` barrel. The server orchestrator imports
> it from the internal `./coefficients` barrel. The Task 01 list names the
> implementation, not a public main-barrel export.

Requirements and consumption:

- `nutrientRequirement`
- `inputFromAnimalStatus`
- `dailyFeedIntake`
- `calculateDailyFeedIntake`

## 4. Horse Status Input Contract

- Horse is the only species with a built-in status resolver.
- Status IDs are canonical lowercase keys. Display labels are presentation-only.
- The web currently submits `statusId` and a parameter record to `validateBusinessInput`.
- `resolveAnimalStatus` accepts species, season, weight, and Horse-specific parameters.
- Minimum formulation age is 4 months. Ages below 4 months are rejected before species-specific resolution.
- Beef and Poultry have no selectable status options and must remain explicitly unavailable in any future UI.

## 5. Feed and Ingredient Source Contract

Web catalog:

- `lib/formulation.ts` imports static species JSON from `packages/feed-data-*/feeds.json`.
- Feed IDs are the keys of those JSON objects.
- The web uses feed IDs for selection and eligibility.

Core classification:

- `packages/core/calc/formulation/classification/feedDataAdapter.ts` loads feeds from `@vetwo/feed-data-horse`.
- Classification uses the structured `type` field only.
- Nutrient source statuses are `present`, `missing`, `invalid`, or `ambiguous`.
- CP is `%` as-fed, DE is `Mcal/kg` as-fed, and DM is `%` as-fed.
- Zero values are `present`, not defaults.

Canonical data:

- `data/horse/feeds.json`
- `data/shared/units.json`
- generated package `packages/feed-data-horse`

## 6. Engine Readiness Matrix

| Stage                     | Available | Horse-only |                      Production-ready now |
| ------------------------- | --------: | ---------: | ----------------------------------------: |
| Business input validation |       yes |        yes |                                       yes |
| Status resolution         |       yes |        yes |                                       yes |
| Requirements              |       yes |        yes |                                       yes |
| DFI                       |       yes |        yes |                                       yes |
| Request assembly          |       yes |        yes |                                       yes |
| Request validation        |       yes |        yes |                                       yes |
| As-fed normalization      |       yes |        yes |                                       yes |
| Coefficients              |       yes |        yes |                                       yes |
| Decision variables        |       yes |        yes |                                       yes |
| DFI constraint            |       yes |        yes |                                       yes |
| CP/DE constraints         |       yes |        yes |                                       yes |
| Model assembly            |       yes |        yes | blocked on Q7/D6 for executable objective |
| Pre-solve validation      |       yes |        yes |                                       yes |
| Solver                    |       yes |        yes |        yes for validated/test-only models |
| Reconstruction            |       yes |        yes |                                       yes |
| Presentation              |       yes |        yes |                                       yes |

No single orchestrator exists. A future adapter must chain the real stage functions exactly as verified in Phase 16.

## 7. Phase 16 Readiness Assessment

Phase 16 verifies the real engine from request assembly through presentation:

- real 500 kg Horse feasibility path
- synthetic hand-calculated fixtures
- DFI lower/upper boundaries
- as-fed and DM boundary behavior
- negative, infeasible, corrupted, and malformed cases
- presentation consistency
- legacy isolation

Current production-safe objective is feasibility-only through explicit approval. Least-cost execution remains blocked on Q7/D6. The web must not invent cost, price, currency, or objective policy.

## 8. Identified Blockers

1. Q7/D6: feasibility-only is approved for the first executable Horse web integration (2026-12-27); least-cost/cost/price/currency remains deferred and unapproved. No cost objective is executable.
2. Phase 11 remains blocked for a cost production objective; the feasibility-only web integration is executable.
3. A public orchestrator now exists: `runFormulationPipeline` exported from `@vetwo/feed-core/formulation`.
4. The web feed catalog is separate from core classification and must be audited for source identity before integration. Task 02 now loads/classifies feeds server-side from `@vetwo/feed-data-horse`; the client catalog remains UI-only.
5. Draft feed amounts in the web form are not engine inputs; solver quantities are outputs. Task 02 removed draft amounts from the engine payload.
6. A result table/renderer now exists in the web (`FormulationResultPanel`); it renders the shared presentation and is table-free on failure.
7. Non-Horse species are demo-only and must not be wired to the Horse engine.
8. Beef and Poultry have no selectable statuses and no production feed/requirement support.
9. Missing DM must remain explicit and must not be defaulted.
10. Explicit DM basis must remain rejected unless a future verified DM-conversion phase is implemented.

## 9. Recommended Task 02 Scope

Task 02 should implement a server-side adapter only, without changing engine behavior:

- accept validated Horse status, parameters, and selected feed IDs
- resolve requirements and DFI through the existing APIs
- adapt Horse requirements
- assemble, validate, and normalize the request
- generate coefficients, variables, DFI, and nutrient constraints
- assemble and pre-validate the model with feasibility-only approval
- solve, reconstruct, and build presentation
- return diagnostics and failure presentations without partial tables

Task 02 must not:

- introduce cost data
- convert DM to as-fed
- default missing DM
- bypass Phase 05 validation
- duplicate engine calculations in web code
- expose solver internals as public web contract

## 10. Audit Conclusion

The web route and business-input validation are ready for an integration adapter. The Horse engine is verified through presentation. The remaining blocker is not implementation mechanics; it is the absence of an approved production objective and cost contract. Any future web integration must use the verified feasibility-only path until Q7/D6 is resolved.

## 11. Task 02 Addendum (2026-12-27)

Task 02 is complete for the scoped feasibility-only integration.

- Implemented `runFormulationPipeline` and exported it from the existing `@vetwo/feed-core/formulation` entry; server action `formulateHorse`; feed-ID-only/duplicate-safe form; result panel; `next.config.ts` externalization of `highs` and `@vetwo/feed-core/formulation`.
- Rebuilt `packages/core/dist/formulation` with explicit Horse resolver registration, fixing the initial built-entry `UNREGISTERED_SPECIES` runtime failure.
- Verification: core `check-types`/`test:types` clean; full formulation 75 files / 880 tests PASS; targeted formulation build succeeds; `next build` PASS; web lint 0 errors; Prettier clean; workflow audit PASS; data check/validate PASS.
- Playwright dev/prod: 500 kg `adult_average` + alfalfa/oats → verified optimal, DFI `7.5 kg/day`, CP `738.6521739130434 g/day`, DE `16.7 Mcal/day`; Oystershell-only → `MODEL_INFEASIBLE_PROVEN` with no reconstruction; duplicate/missing weight/missing season show clear failures.
- Remaining: least-cost/cost/price/currency deferred/unapproved; no DM conversion/missing-value defaults; no non-Horse wiring; full core build still blocked by pre-existing missing legacy modules; root typecheck pre-existing errors; 33 pre-existing `format:check` files.
- Report: `task-02-implementation-report.md`.
