# Formulation Engine — Horse Capabilities

## Species scope

Horse only for Phase 01–04. Future species (dairy, beef, goat, sheep, rabbit,
poultry) require explicit per-species resolver support and must not share horse
assumptions.

## Nutrients

| Nutrient          | `NutrientKey` | Unit (daily total) | Unit (concentration)    | Basis  |
| ----------------- | ------------- | ------------------ | ----------------------- | ------ |
| Crude protein     | `cp`          | `g/day`            | `g/kg`, `g/kg DM`       | mass   |
| Digestible energy | `de`          | `Mcal/day`         | `Mcal/kg`, `Mcal/kg DM` | energy |

## Intake constraints

| Constraint      | Symbol     | Unit                                        | Semantics |
| --------------- | ---------- | ------------------------------------------- | --------- |
| DFI lower bound | `dfiLower` | source-dependent (`%` then `kg/day` as-fed) | minimum   |
| DFI upper bound | `dfiUpper` | source-dependent (`%` then `kg/day` as-fed) | maximum   |

The Phase 03 adapter preserves the original `%` body-weight consumption range
and the `kg/day` as-fed bounds; it does not relabel as DM or convert
independently. Equal bounds are allowed; zero is structurally allowed by the
calculator but is not physiologically validated without evidence.

## Horse requirements/DFI adapter (Phase 03)

- CP/DE are daily totals with minimum semantics (Q2); normalized reported units
  (`kg`, `Mcal/kg`) are preserved separately from original source values/units
  (`g`, `Mcal/day`).
- `HorseRequirementSnapshot` CP/DE/DFI bounds are `Requirement<number>` when
  available and explicit `Missing` otherwise; missing data is never zero-filled.
- Adapter result states: `complete`, `partial` (some data + blocking diagnostic;
  not usable), `failed` (no usable data; no snapshot).
- `target`/`range`/`maximum` are supported only by explicit synthetic overrides,
  never inferred for real data.
- No duplicate status resolution in the default path; the raw wrapper resolves
  once and delegates.
- Phase 04 request assembly consumes the snapshot and Phase 02 classified feeds
  as immutable input; it adds only caller identity/explicit settings and
  structural completeness checks, with no objective interpretation or unit
  conversion.

## Capability profile

- CP: supported (shared nutrient).
- DE: supported (horse energy system).
- ME/NE: not supported in Phase 01; future species may select their energy
  system explicitly.
- Minerals, vitamins, amino acids: not supported in Phase 01.
- Cost objective: undecided (executable objective / Phase 11); Phase 04 preserves
  it only as non-executable settings metadata. Phases 07–09 construct coefficients,
  variables, and the structural DFI constraint without choosing an objective.
- Solver adapter: Phase 13 adapter/result contract and real HiGHS integration are
  COMPLETE for validated/test-only models; production default execution remains
  blocked on Q7/D6.
- Multi-objective / blending constraints: not supported in Phase 01.

## Objective policy decision

Policy is **undecided** (not implemented for production). Options:

- `feasibility`: find any mix meeting requirements within DFI bounds.
- `cost`: minimize cost subject to requirements/DFI.

No silent zero-cost objective. The decision must be explicit before the
executable production objective / Phase 11 model assembly; Phases 07–09 do not
choose an objective. Phase 04 preserves `objectivePolicy` as metadata only and
never interprets or executes it. Phase 13 implements a solver adapter/result
contract and real HiGHS integration for validated/test-only models, but it does
not choose or default a production objective, resolve Q7/D6, or execute a
production default.

## Deferred features

- Future species support.
- Alternative energy systems (ME, NE).
- Minerals, vitamins, amino acids.
- Cost-based objective.
- Multi-objective blending.
- UI rendering, PDF/SVG, educational documents.
- Production default solver execution: Phase 13 adapter/contract and real HiGHS
  integration are complete for validated/test-only models; production default
  execution remains blocked on Q7/D6 (feasibility approval or approved cost
  contract/source). Legacy solver invocation remains not reused/executed.

## Legacy exclusion

Legacy horse formulation code (`calc/horse/`, `calc/engine/`,
`calc/solver/`, `calc/forceDynamicFormulation.ts`,
`calc/softDynamicFormulation.ts`, `calc/mineralLimitation.ts`) is not reused,
imported, wrapped, or executed.
