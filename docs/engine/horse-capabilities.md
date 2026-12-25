# Formulation Engine — Horse Capabilities

## Species scope

Horse only for Phase 01–02. Future species (dairy, beef, goat, sheep, rabbit,
poultry) require explicit per-species resolver support and must not share horse
assumptions.

## Nutrients

| Nutrient | `NutrientKey` | Unit (daily total) | Unit (concentration) | Basis |
|---|---|---|---|---|
| Crude protein | `cp` | `g/day` | `g/kg`, `g/kg DM` | mass |
| Digestible energy | `de` | `Mcal/day` | `Mcal/kg`, `Mcal/kg DM` | energy |

## Intake constraints

| Constraint | Symbol | Unit | Semantics |
|---|---|---|---|
| DFI lower bound | `dfiLower` | source-dependent | minimum |
| DFI upper bound | `dfiUpper` | source-dependent | maximum |

## Capability profile

- CP: supported (shared nutrient).
- DE: supported (horse energy system).
- ME/NE: not supported in Phase 01; future species may select their energy
  system explicitly.
- Minerals, vitamins, amino acids: not supported in Phase 01.
- Cost objective: undecided (Phase 02 decision).
- Multi-objective / blending constraints: not supported in Phase 01.

## Objective policy decision

Policy is **undecided** (not implemented). Options:
- `feasibility`: find any mix meeting requirements within DFI bounds.
- `cost`: minimize cost subject to requirements/DFI.

No silent zero-cost objective. The decision must be explicit before Phase 02
constraint construction.

## Deferred features

- Future species support.
- Alternative energy systems (ME, NE).
- Minerals, vitamins, amino acids.
- Cost-based objective.
- Multi-objective blending.
- UI rendering, PDF/SVG, educational documents.
- Solver invocation (HiGHS/GLPK referenced, not invoked in Phase 01).

## Legacy exclusion

Legacy horse formulation code (`calc/horse/`, `calc/engine/`,
`calc/solver/`, `calc/forceDynamicFormulation.ts`,
`calc/softDynamicFormulation.ts`, `calc/mineralLimitation.ts`) is not reused,
imported, wrapped, or executed.
