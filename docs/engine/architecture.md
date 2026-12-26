# Formulation Engine — Architecture

## Logical layers

| Layer                                            | Owns                                                                                                                                                                                                                                                                                                                                                                             | Must NOT depend on                                                      | Lives in                                                                                                                        |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Source domain**                                | Animal status, scientific nutrient requirements, daily feed intake, feed catalog data, feed analysis/classifications, existing unit definitions                                                                                                                                                                                                                                  | Duplicate/reimplement scientific calculations                           | `calc/animal-status`, `calc/requirements`, `calc/consumption`, `data/`, `@vetwo/units`, `@vetwo/nutrition-units`                |
| **Source domain**                                | Animal status, scientific nutrient requirements, daily feed intake, feed catalog data, feed analysis/classifications, existing unit definitions                                                                                                                                                                                                                                  | Duplicate/reimplement scientific calculations                           | `calc/animal-status`, `calc/requirements`, `calc/consumption`, `data/`, `@vetwo/units`, `@vetwo/nutrition-units`                |
| **Formulation domain (NEW — Phase 01+02+03+04)** | Request assembly (Phase 04), input validation, normalization to consistent basis, feed decision variables, intake constraints, nutrient constraints, objective selection & model assembly, solver-result mapping, verification; feed catalog classification & nutrient source mapping (Phase 02); horse requirements/DFI adapter producing `HorseRequirementSnapshot` (Phase 03) | A particular solver, UI framework, or legacy formulation code           | `calc/formulation/` (Phase 01 contracts; Phase 02 classification; Phase 03 requirements/DFI adapter; Phase 04 request assembly) |
| **Optimization model**                           | Solver-independent math representation (variables, bounds, linear constraints, objective, stable IDs, provenance)                                                                                                                                                                                                                                                                | Horse physiology, feed names, React components, presentation formatting | `calc/types/Solver.types.ts` (reused)                                                                                           |
| **Solver adapter**                               | Translate model → solver input; call solver; translate status/values → typed result; report diagnostics                                                                                                                                                                                                                                                                          | Calculate animal requirements, classify feeds, invent constraints       | `calc/solver/` + `highs` (referenced, not invoked in Phase 01)                                                                  |
| **Presentation model**                           | Table rows, labels, display units, formatted quantities, totals, constraint status, warnings                                                                                                                                                                                                                                                                                     | Independently recompute nutrients or silently change the solution       | Future phase                                                                                                                    |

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
      SA1[Model → solver input<br/>Solver result → typed result<br/>calc/solver/ + highs]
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
  `SolverResultHandoff`, `FormulationResult`, `PresentationModel`, …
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
- Phase 04 — Request assembly: `FormulationRequestIdentity`,
  `FormulationSelectedFeed`, `FormulationRequest`,
  `FormulationRequestCompleteness`, `FormulationRequestAssemblyInput`,
  `FormulationRequestAssemblyResult`, `FORMULATION_REQUEST_SCHEMA_VERSION`,
  `assembleFormulationRequest()`, `getScopedFeedIdentity()`.
- Phase 03 — Horse requirements/DFI adapter: `HorseRequirementSnapshot`
  (with optional `state`/`diagnostics`/`observations`), `RequirementObservation`,
  `DfiObservation`, `HorseRequirementsObservations`,
  `HorseRequirementsAdapterComplete/Partial/Failed/Result`,
  `RequirementsAdapterState`, `adaptHorseRequirements()`,
  `adaptHorseRequirementsFromStatusInput()`, `adaptRequirements()`,
  `adaptRequirementEntry()`, `adaptDfi()`, `selectRequirement()`,
  `classifyRequirement()`, `validateDfiBounds()`.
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

## Phase 10 constraint layer

`calc/formulation/nutrientConstraints/` is a pure, read-only constraint builder.
It consumes the Phase 06 `NormalizedFormulationInput`, Phase 07 coefficient result,
and Phase 08 variable result; cross-checks counts/ID sets; associates by
`selectedItemId` (not array position); maps minimum/maximum requirements to
nullable bounds; emits dense terms in deterministic variable order; and returns an
atomic CP/DE set. It never mutates inputs, builds an objective, calls a solver, or
alters the Phase 09 DFI or variable bounds.

## Legacy isolation

The legacy formulation path is excluded entirely. No legacy code is executed,
imported, wrapped, or copied. See `docs/legacy-core-migration/` for the
forensic rationale.
