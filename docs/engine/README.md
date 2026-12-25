# Formulation Engine — Documentation

## Purpose

The Formulation Engine is a NEW, independent formulation domain inside the
Feed-Formulation repository (`@vetwo/feed-core`). It assembles validated,
normalized formulation inputs for horse feeding and hands them off to a
solver-independent optimization model.

## Current implementation status

Phase 01/16 — Contracts, Boundaries, Units, and Test Foundations.

This phase establishes:

- Architectural layers and dependency boundaries (source domain → formulation
  domain → optimization model → solver adapter → presentation model).
- Pipeline contracts for every step (feed reference, feed analysis, horse
  requirement snapshot, raw/validated/normalized input, model/solver result
  handoffs, formulation result, presentation model).
- Unit and measurement-basis specification (verified facts, proposed
  normalized representation, unresolved questions).
- Horse-only capability profile (CP + DE + DFI).
- Structured error and validation taxonomy.
- Minimal contract types and guards (no calculation, no solver, no UI).
- Contract-level tests and deterministic synthetic fixtures.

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
- `validation-and-errors.md` — error taxonomy, validation strategy.
- `testing-strategy.md` — test inventory, fixture categories, future examples.
- `decisions/` — recorded phase decisions (D1–D4).
- `phases/` — phase reports and reusable phase-report template.

## Current phase and next phase

- Current: Phase 01 — Contracts, Boundaries, Units, and Test Foundations.
- Next: Phase 02 — Feed catalog identification and classification.

## Known blockers

Unit/requirement questions Q3–Q7 (see `units-and-bases.md`) must be resolved
or explicitly recorded before constraint construction (Phase 02) can proceed
safely. Contract definitions proceed regardless.

## License

MIT
