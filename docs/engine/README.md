# Formulation Engine — Documentation

## Purpose

The Formulation Engine is a NEW, independent formulation domain inside the
Feed-Formulation repository (`@vetwo/feed-core`). It assembles validated,
normalized formulation inputs for horse feeding and hands them off to a
solver-independent optimization model.

## Current implementation status

Phases 01–03 — Contracts, Boundaries, Units, Feed Classification, and Horse
Requirements/DFI Integration.

- Phase 01: architectural layers and dependency boundaries; pipeline contracts
  for every step; unit/basis specification (Q1–Q6 resolved; Q7 pending product
  decision on objective policy); horse-only capability profile (CP + DE + DFI);
  structured error/validation taxonomy; minimal contract types and guards;
  contract-level tests and deterministic synthetic fixtures.
- Phase 02: feed catalog identification/classification (known/unknown/missing/
  conflicting from structured `type` only), feed nutrient source descriptors
  (CP `%` as-fed, DE `Mcal/kg` as-fed, DM `%` as-fed), real-data integration
  over 41 horse feeds, and immutability guarantees.
- Phase 03: horse requirements/DFI adapter over `resolveAnimalStatus()`,
  `nutrientRequirement()`, and `dailyFeedIntake()`; produces
  `HorseRequirementSnapshot` (CP/DE daily totals, DFI as-fed percent/kg/day
  bounds) with observations, provenance, structured diagnostics, and
  complete/partial/failed result states. Missing data is explicit (never zero);
  real CP/DE are minimum daily totals (Q2); normalized CP (`kg`) and DE
  (`Mcal/kg`) values are preserved separately from their original daily totals.

## Initial scope

- Species: HORSE only.
- Shared nutrient: CP (crude protein).
- Energy nutrient: DE (digestible energy).
- Intake constraint: DFI lower and upper bounds.
- Output contract: daily formulation quantities and nutrient totals.

## Explicit legacy exclusion

The legacy formulation implementation (`calc/engine/`, `calc/solver/`,
`calc/forceDynamicFormulation.ts`, `calc/softDynamicFormulation.ts`,
`calc/mineralLimitation.ts`, `calc/horse/`) is NOT a source of truth. The new
engine does not execute, import, wrap, or copy legacy code. Legacy formulas,
constraints, and result builders are not reused.

## Pipeline overview

```
Source domain
  -> request assembly
  -> validation
  -> normalization
  -> variables and constraints
  -> optimization model
  -> solver adapter
  -> verified result
  -> presentation model
```

See `architecture.md` for the dependency-direction Mermaid diagram and
`pipeline.md` for per-step contracts.

## Requirements covered

- CP: crude protein (shared nutrient across future species).
- DE: digestible energy (horse energy system; future species may select DE,
  ME, or a net-energy system).
- DFI: daily feed intake lower and upper bounds.

## Documentation navigation

- `architecture.md` — layers, boundaries, Mermaid diagram, dependency rules.
- `pipeline.md` — per-step responsibility, input/output, pre/postconditions,
  errors, dependencies, must-not-do, next consumer, test coverage.
- `contracts.md` — each pipeline contract (6.1–6.10) with fields and rationale.
- `units-and-bases.md` — unit compatibility matrix, dimensional rules,
  prohibited assumptions, unresolved questions (Q1–Q7).
- `horse-capabilities.md` — capability profile, deferred features, objective
  policy decision.
- `validation-and-errors.md` — error taxonomy, validation strategy, and Phase 03 adapter diagnostics.
- `testing-strategy.md` — test inventory, fixture categories, future examples.
- `decisions/` — recorded phase decisions (D1–D12).
- `phases/` — phase reports and reusable phase-report template.

## Current phase and next phase

- Current: Phase 03 — Horse requirements and daily feed intake (COMPLETE).
- Next: Phase 04 — Formulation request assembly / constraint handoff
  (dependent on Q7 resolution for objective policy and explicit quantity-basis
  decisions).

## Known blockers

Q7 (`docs/engine/units-and-bases.md`) — product decision on objective policy
(feasibility vs cost) — blocks Phase 04 constraint construction. Q1–Q6 are
resolved against source data. Phase 03 has no new blockers.

## License

MIT
