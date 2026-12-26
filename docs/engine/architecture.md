# Formulation Engine — Architecture

## Logical layers

| Layer                                                  | Owns                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Must NOT depend on                                                                                          | Lives in                                                                                                                                                                        |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Source domain**                                      | Animal status, scientific nutrient requirements, daily feed intake, feed catalog data, feed analysis/classifications, existing unit definitions                                                                                                                                                                                                                                                                                                                                                               | Duplicate/reimplement scientific calculations                                                               | `calc/animal-status`, `calc/requirements`, `calc/consumption`, `data/`, `@vetwo/units`, `@vetwo/nutrition-units`                                                                |
| **Source domain**                                      | Animal status, scientific nutrient requirements, daily feed intake, feed catalog data, feed analysis/classifications, existing unit definitions                                                                                                                                                                                                                                                                                                                                                               | Duplicate/reimplement scientific calculations                                                               | `calc/animal-status`, `calc/requirements`, `calc/consumption`, `data/`, `@vetwo/units`, `@vetwo/nutrition-units`                                                                |
| **Formulation domain (NEW — Phase 01+02+03+04+13+15)** | Request assembly (Phase 04), input validation, normalization to consistent basis, feed decision variables, intake constraints, nutrient constraints, objective selection & model assembly, Phase 12 pre-solve validation, Phase 13 solver adapter/result contract and solution verification; feed catalog classification & nutrient source mapping (Phase 02); horse requirements/DFI adapter producing `HorseRequirementSnapshot` (Phase 03); Phase 15 shared presentation model and consumer demonstrations | A particular solver, UI framework, or legacy formulation code                                               | `calc/formulation/` (Phase 01 contracts; Phase 02 classification; Phase 03 requirements/DFI adapter; Phase 04 request assembly; Phase 13 solver adapter; Phase 15 presentation) |
| **Optimization model**                                 | Solver-independent math representation (variables, bounds, linear constraints, objective, stable IDs, provenance)                                                                                                                                                                                                                                                                                                                                                                                             | Horse physiology, feed names, React components, presentation formatting                                     | `calc/types/Solver.types.ts` (reused)                                                                                                                                           |
| **Solver adapter**                                     | Phase 13: validate with Phase 12; translate model → neutral input/HiGHS `ModelData`; execute HiGHS persistent lifecycle; map statuses; extract/verify primal; separate candidate/accepted; return diagnostic result. Legacy `calc/solver/` path is not reused/executed.                                                                                                                                                                                                                                       | Calculate animal requirements, classify feeds, invent constraints, choose/default a production objective    | `calc/formulation/solver/` + existing `highs` (`^1.16.1`)                                                                                                                       |
| **Presentation model (Phase 15)**                      | One deterministic `FormulationPresentation` union built from Phase 14 reconstruction outcomes: raw/display values, stable identities, totals/DFI/cost, constraint review, objective semantics, diagnostics/warnings, and table-free failure outcomes; pure/deterministic and renderer-independent                                                                                                                                                                                                             | Rerun the solver, recalculate nutrients, invent tables/values, default missing data, or choose an objective | `calc/formulation/presentation/` + lightweight test adapters                                                                                                                    |

## Dependency direction (Mermaid)

```mermaid
flowchart LR
    subgraph SD ["Source domain (scientific data & APIs)"]
      AS[Animal status<br/>resolveAnimalStatus()]
      NR[Nutrient requirements<br/>nutrientRequirement()]
      DFI[Daily feed intake<br/>dailyFeedIntake()]
      FC[Feed catalog & analysis<br/>data/*/feeds.json]
      UN[Unit definitions<br/>@vetwo/units, @vetwo/nutrition-units]
    end

    subgraph FD ["Formulation domain (NEW — Phase 01+02+03+04)"]
      RA[Request assembly<br/>Phase 04 FormulationRequest]
      VA[Validation<br/>guards + error taxonomy]
      NO[Normalization<br/>NormalizedFormulationInput]
      VC[Variables & constraints<br/>contract handoffs]
      FC[Feed classification &<br/>nutrient source mapping<br/>Phase 02]
      AD[Horse requirements/DFI adapter<br/>Phase 03<br/>HorseRequirementSnapshot]
    end

    subgraph OM ["Optimization model (solver-independent)"]
      OM1[Variables, bounds,<br/>linear constraints, objective<br/>Solver.types.ts]
    end

    subgraph SA ["Solver adapter"]
      SA1[Phase 12 gate → translation<br/>HiGHS execution → status/values<br/>verification → typed result<br/>calc/formulation/solver/ + highs]
    end

    subgraph PR ["Presentation model"]
      PR1[Table rows, labels,<br/>display units, warnings<br/>future phase]
    end

    SD --> AD
    AD --> RA
    RA --> VA
    VA --> NO
    NO --> VC
    VC --> OM1
    OM1 --> SA1
    SA1 --> PR1
```

## Ownership boundaries

- The formulation domain **consumes** source-domain outputs. It does not
  duplicate or reimplement animal status, nutrient requirements, or DFI
  calculations.
- The optimization model must not require knowledge of horse physiology,
  feed names, React components, or presentation formatting.
- The solver adapter must not calculate animal requirements, classify feeds,
  or invent nutritional constraints.
- Feed classification reads structured `type` fields only — never infers
  classification from feed names.
- Phase 04 request assembly consumes Phase 02 classified feeds and the Phase 03
  adapter result; it never calls upstream APIs, reclassifies feeds, normalizes
  units/bases, or builds/solves a model.
- Phase 13 consumes a Phase 12-validated model; it never calls upstream APIs,
  reclassifies feeds, normalizes units/DM, builds new constraints, chooses a
  production objective, or accepts an unverified solution.
- Presentation must consume verified formulation results. It must not
  independently reimplement nutrient calculations.

## Dependency rules

- No new imports from legacy formulation code.
- No solver-specific imports in domain contracts.
- No UI, CLI, PDF, SVG, or educational workflow imports in the domain.
- No circular dependencies.
- Phase 04 request assembly must not call upstream APIs, generate ids/timestamps/randomness,
  or add hidden defaults; settings are explicit-only and objective metadata is non-executable.
- Orchestration to call a solver is kept separate from pure domain
  transformations.

## Contract surface

`packages/core/calc/formulation/` exposes:

- Types: `FeedReference`, `FeedAnalysis`, `HorseRequirementSnapshot`,
  `RawFormulationRequest`, `ValidatedFormulationInput`,
  `NormalizedFormulationInput`, `OptimizationModelHandoff`,
  `SolverResultHandoff`, `ReconstructionResult`, `FormulationPresentation`,
  `PresentationIngredient`, `PresentationTotals`, `PresentationObjective`,
  `PresentationConstraint`, `PresentationFailure`, …
- Errors: `FormulationError`, `FormulationErrorCode`, `fatalError`,
  `warningError`, `ValidationOutcome`.
- Guards: `assertPresent`, `assertFiniteNumber`, `assertNonNegative`,
  `assertValidDryMatterFraction`, `assertUnitSupported`, `assertBasisSupported`,
  `assertDfiBounds`, `SUPPORTED_UNITS`, `SUPPORTED_BASES`.
- Phase 02 — Feed classification: `ClassifiedFeedRecord`,
  `ClassifiedFeedCatalogResult`, `NutrientSourceDescriptor`,
  `FeedClassificationResult`, `classifyFeedRecord()`,
  `classifyFeedCatalog()`, `loadFeeds()`, `loadFeedUnits()`,
  `getFeedCatalog()`, `getFeedById()`, `FEED_UNITS`.
- Phase 03 — Horse requirements/DFI adapter: `HorseRequirementSnapshot`
  (with optional `state`/`diagnostics`/`observations`), `RequirementObservation`,
  `DfiObservation`, `HorseRequirementsObservations`,
  `HorseRequirementsAdapterComplete/Partial/Failed/Result`,
  `RequirementsAdapterState`, `adaptHorseRequirements()`,
  `adaptHorseRequirementsFromStatusInput()`, `adaptRequirements()`,
  `adaptRequirementEntry()`, `adaptDfi()`, `selectRequirement()`,
  `classifyRequirement()`, `validateDfiBounds()`.
- Phase 04 — Request assembly: `FormulationRequestIdentity`,
  `FormulationSelectedFeed`, `FormulationRequest`,
  `FormulationRequestCompleteness`, `FormulationRequestAssemblyInput`,
  `FormulationRequestAssemblyResult`, `FORMULATION_REQUEST_SCHEMA_VERSION`,
  `assembleFormulationRequest()`, `getScopedFeedIdentity()`.
- Phase 05 — Request validation: `FormulationValidationMetadata`,
  `FormulationValidationResult`, `FORMULATION_VALIDATOR_VERSION`,
  `validateFormulationRequest()`, `collectDiagnostics()`,
  `mergeDiagnostic()`, `entryKey()`, and `BLOCKING_CODES`; validation checks,
  diagnostics policy, and unit/basis validation live in `validation/`.
- Phase 06 — As-fed normalization: `NormalizationMetadata`,
  `FormulationNormalizationSuccess/Failure/Result`,
  `FORMULATION_NORMALIZER_VERSION`, `normalizeFormulationRequest()`,
  `NORMALIZED_UNITS`, and the `policy.ts` quantity-basis helpers
  (`effectiveQuantityBasis()`, `requiresDmForNormalization()`,
  `dmIsRequiredForNormalization()`, `PHASE_06_QUANTITY_BASIS`).
- Phase 07 — Nutrient coefficient generation: `NutrientCoefficient`,
  `FeedNutrientCoefficients`, `NutrientCoefficientGeneration*`,
  `generateNutrientCoefficients()`.
- Phase 08 — Decision variable generation: `DecisionVariable`,
  `DecisionVariableBound`, `DecisionVariableGeneration*`,
  `generateDecisionVariables()`.
- Phase 09 — Daily Feed Intake constraint: `DailyFeedIntakeConstraint`,
  `DfiConstraintGeneration*`, `DfiConstraintTerm`,
  `buildDailyFeedIntakeConstraint()`.
- Phase 10 — CP/DE nutrient constraints: `NutrientConstraint`,
  `NutrientConstraintBounds`, `NutrientConstraintBuildMetadata`,
  `NutrientConstraintBuildSuccess/Failure/Result`,
  `NutrientConstraintGenerationInput`, `NutrientConstraintSetSuccess/Failure/Result`,
  `NutrientConstraintSetMetadata`, `NutrientConstraintTerm`,
  `NutrientConstraintProvenance`, `NutrientConstraintRequirementProvenance`,
  `NutrientConstraintSemantics`, `NutrientConstraintNutrient`,
  `NutrientConstraintQuantityBasis`, `NutrientCoefficientUnit`,
  `NutrientExpressionUnit`, `BoundMappingResult`; `mapRequirementToBounds()`,
  `buildCrudeProteinConstraint()`, `buildDigestibleEnergyConstraint()`,
  `buildHorseNutrientConstraints()`.
- Phase 11 — solver-independent model assembly: `FormulationModel`,
  `ModelMetadata`, `LinearObjective`, `LinearObjectiveTerm`,
  `FeasibilityObjectiveApproval`, `CostObjectivePolicy`,
  `CostObjectiveContract`, `ObjectiveInput`, `ModelAssemblyInput`,
  `ModelAssemblySuccess/Failure/Result`; `resolveObjective()` and
  `assembleFormulationModel()`.
- Phase 12 — solver-independent pre-solve validation:
  `validateFormulationModel()`, `PreSolveAnalysis`, `PreSolveFeasibility`,
  `PreSolveObjectiveAnalysis`, and the exact rational/analysis internals; no
  solver, solution, or optimality claim.
- Phase 13 — HiGHS solver adapter/result contract: `solveFormulationModel()`,
  `SolverInput`, `SolverBackend`/`SolverBackendResult`, `SolverOutcome`,
  `SolverCandidateSolution`, `SolutionVerification`, `SolverAcceptedSolution`,
  `SolverResult`, and the `translation`/`highsBackend`/`verification`/`solve`
  implementations; no production objective decision.

## Phase 10 constraint layer

`calc/formulation/nutrientConstraints/` is a pure, read-only constraint builder.
It consumes the Phase 06 `NormalizedFormulationInput`, Phase 07 coefficient result,
and Phase 08 variable result; cross-checks counts/ID sets; associates by
`selectedItemId` (not array position); maps minimum/maximum requirements to
nullable bounds; emits dense terms in deterministic variable order; and returns an
atomic CP/DE set. It never mutates inputs, builds an objective, calls a solver, or
alters the Phase 09 DFI or variable bounds.

## Phase 11 model assembly layer

`calc/formulation/model/` is a pure, deterministic, atomic assembler. It consumes
the Phase 08 variable result, Phase 09 DFI result, and Phase 10 CP/DE set, validates
identities/bounds/units/bases/dense coverage, resolves an explicit fail-closed
objective, and returns a deep-cloned, deeply frozen `FormulationModel` or a fully
diagnostic failure with `model: null`. It never invokes a solver, builds
solver-specific matrices, produces solution values, claims feasibility/optimality,
converts to DM, or mutates inputs. Fixed constraint order is
`[dfi-total, cp-daily-total, de-daily-total]`; objective terms follow variable order.
The objective policy remains a product decision (Q7/D6): missing/undecided and
cost-without-contract are blocked, and feasibility-only requires explicit approval.
Phase 11 remains BLOCKED on Q7/D6 for an executable production objective.

## Phase 12 pre-solve validation layer

`calc/formulation/model/validation/` adds `validateFormulationModel()` over an
assembled `FormulationModel`. It validates structure, tightens upper bounds with
exact rational arithmetic, proves infeasibility only from an exact contradiction,
and reports objective boundedness without claiming feasibility or optimality.
Unknown feasibility remains success; `MODEL_INFEASIBLE_PROVEN` is blocking and
`OBJECTIVE_UNBOUNDED` is a non-blocking warning. Validation never mutates or
freezes the input, never invokes a solver, and returns the same model reference
on success. It does not construct a solver matrix or solution. Phase 12 is
COMPLETE and does not require Q7 for structural/feasibility analysis; Phase 11
still requires Q7/D6 for an executable production objective.

## Phase 13 solver adapter layer

`calc/formulation/solver/` implements the Phase 13 adapter/result contract:
`solveFormulationModel()` owns option validation, snapshot/freeze, Phase 12
gate enforcement, neutral translation, HiGHS persistent execution, status
mapping, primal extraction, verification, candidate/accepted separation, and
frozen result construction. `translator.ts` converts the model to neutral
`SolverInput` and sparse CSC HiGHS `ModelData`; `highsBackend.ts` executes the
default persistent backend; `verification.ts` verifies an optimal primal using
the backend's primal tolerance plus a documented objective recompute tolerance;
`solve.ts` orchestrates the gate/backend/result lifecycle and never falls back
to a fake/legacy backend. The adapter does not choose/default an objective,
resolve Q7/D6, reconstruct solutions, or perform presentation. Production
default execution remains blocked on Q7/D6; explicit feasibility approvals or
explicit test-only cost contracts make a validated model executable for
verification/test-only execution. No new public subpath or dependency; the
existing `highs` range is updated to `^1.16.1`. Phase 11 remains BLOCKED on
Q7/D6; Phase 13 is COMPLETE for adapter/contract/real-backend integration.

## Legacy isolation

The legacy formulation path is excluded entirely. No legacy code is executed,
imported, wrapped, or copied. See `docs/legacy-core-migration/` for the
forensic rationale.
