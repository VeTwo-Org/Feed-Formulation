# Formulation Engine — Documentation

## Purpose

The Formulation Engine is a NEW, independent formulation domain inside the
Feed-Formulation repository (`@vetwo/feed-core`). It assembles validated,
normalized formulation inputs for horse feeding and hands them off to a
solver-independent optimization model.

## Current implementation status

Phases 01–10, Phase 12, Phase 13, and Phase 14 are complete for their scopes;
Phase 11 is implemented and tested but BLOCKED on Q7 (objective policy). Phase
13 adds the HiGHS adapter/result contract and real-backend integration; Phase 14
adds solver-independent result reconstruction/verification and explicit as-fed/
DM output. Production default execution remains blocked on Q7/D6.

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
- Phase 04: deterministic, immutable formulation request assembly over explicit
  Phase 02 classified feed selections and Phase 03 adapter results, with
  caller-supplied identity, explicit-only settings, stable scoped source
  identities, duplicate/conflict policies, `complete`/`partial` completeness, and
  fully diagnostic `ok: false` results. No upstream calls, reclassification,
  normalization, calculations, LP model, or solver.
- Phase 05: deterministic, read-only validation of the canonical Phase 04 request
  (structure/identity, horse snapshot/observations, feeds/descriptors, units,
  bases, settings, completeness), with merged/deduped diagnostics and no input
  mutation.
- Phase 06: deterministic, immutable as-fed unit/basis normalization to the
  canonical `kgAsFedPerDay` basis (`g/kg`, `Mcal/kg`, `kg/day`) with
  traceability; no DM conversion, rounding, or clamping; Phase 05 is the single
  readiness gate.
- Phase 07: per-feed CP/DE coefficient generation (`g/kg` / `Mcal/kg` as-fed)
  with source-value preservation, explicit zeros, deterministic metadata, and
  atomic failures; no new error codes.
- Phase 08: one continuous, non-negative `feedQty:<selectedItemId>` variable per
  selected feed (`kg/day` as-fed), lower `0` / upper explicitly unbounded (`null`),
  no DFI bound copying and no solver metadata.
- Phase 09: one aggregate `dfi-total` / `daily-feed-intake` constraint with
  coefficient-1 terms for every variable, exact DFI bounds, and unchanged
  variable bounds; no solver metadata.
- Phase 10: solver-independent CP (`g/day`) and DE (`Mcal/day`) daily-total
  nutrient constraints with `minimum`/`maximum` only, dense explicit zeros,
  `selectedItemId` association, atomic aggregate, and no solver metadata.
- Phase 11: fail-closed objective gate and atomic solver-independent model
  assembly (`[DFI, CP, DE]` order, terms in variable order, deep clone/freeze);
  structural assembly implemented and tested, BLOCKED on Q7.
- Phase 12: solver-independent pre-solve validation (`validateFormulationModel`)
  with exact rational bound tightening, infeasibility-only proofs, objective
  boundedness analysis, and non-blocking `OBJECTIVE_UNBOUNDED`; no solver or
  solution values.
- Phase 13: HiGHS solver adapter and explicit solver result contract — Phase 12
  gate enforcement, neutral/HiGHS translation, persistent execution, status
  mapping, candidate/accepted separation, solution verification, snapshot/
  immutability, real HiGHS and 500 kg integration; no objective-policy decision
  or production default execution.
- Phase 14: solver-independent result reconstruction/verification — explicit
  as-fed/DM output, model-derived CP/DE contributions, feasibility/cost
  objective reconstruction, canonical content fingerprints, independent bounds/
  constraint/objective/total/DM verification, atomic frozen results, and
  corruption/missing-data rejection; no solver rerun or objective-policy decision.
- Phase 15: shared deterministic presentation model — one `FormulationPresentation`
  union for CLI/web/PDF, raw/display separation, stable identities, explicit
  missing/partial states, DFI/CP/DE constraint review, feasibility-only vs
  least-cost semantics, table-free failure outcomes, and lightweight consumer
  demonstrations; no solver rerun, nutrient recalculation, or renderer framework.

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
- `contracts.md` — each pipeline contract (6.1–6.29) with fields and rationale.
- `units-and-bases.md` — unit compatibility matrix, dimensional rules,
  prohibited assumptions, unresolved questions (Q1–Q7).
- `horse-capabilities.md` — capability profile, deferred features, objective
  policy decision.
- `validation-and-errors.md` — error taxonomy, validation strategy, Phase 03/04
  assembly diagnostics, Phase 05 request-validation diagnostics, Phase 06
  normalization diagnostics, Phase 07–09 reused diagnostics, Phase 10
  nutrient-constraint diagnostics, Phase 11 model-assembly diagnostics, and
  Phase 14 result-reconstruction diagnostics.
- `nutrient-constraints.md` — Phase 10 CP/DE constraint contract, semantics,
  units, identity/provenance, and failure behavior.
- `model-assembly.md` — Phase 11 objective contract and solver-independent model
  assembly (BLOCKED on Q7; structural assembly implemented), plus the Phase 12
  pre-solve validation ownership boundary, the Phase 13 solver-adapter handoff,
  and the Phase 14 reconstruction contract.
- `solver-adapter.md` — Phase 13 adapter/result contract, status mapping,
  verification, examples, limitations, and the Phase 14 handoff (now implemented
  in `result-reconstruction.md`).
- `result-reconstruction.md` — Phase 14 public API, behavior contracts, real/
  synthetic evidence, DM/numerical-policy rules, limitations, and handoff.
- `testing-strategy.md` — test inventory, fixture categories, future examples.
- `decisions/` — recorded phase decisions (D1–D29).
- `phases/` — phase reports and reusable phase-report template; includes the
  Phase 05, 06, 07, 08, 09, 10, 11, 12, 13, 15, and 16 reports.

## Current phase and next phase

- Current: Phase 16 — verification-only end-to-end verification is COMPLETE.
  Phase 15 — shared deterministic presentation model is COMPLETE for its scope,
  including lightweight consumer demonstrations and documentation. Phase 14 —
  solver-independent result reconstruction/verification is COMPLETE for its
  scope. Phase 11 — objective contract and solver-independent model assembly
  (BLOCKED on Q7; structural assembly implemented and tested, not COMPLETE).
  Phase 12 — pre-solve validation is COMPLETE. Phase 13 — HiGHS solver
  adapter/result contract is COMPLETE for adapter/contract/real-backend
  integration; production default execution remains blocked on Q7/D6.
- Next: resolve Q7/D6 (explicit feasibility approval or an approved cost
  contract/source) to complete Phase 11 if an executable production objective
  is required. Phase 16 added verification-only E2E coverage; it does not
  choose/default a production objective and does not add production CLI/web/PDF
  rendering. Phases 01–10, 12, 13, 14, 15, and 16 are complete for their
  scopes; Phase 11 remains blocked.

## Known blockers

Q7 (`docs/engine/units-and-bases.md`) — product decision on objective policy
(feasibility vs cost) — remains pending and blocks Phase 11 executable objective
selection and any production default solver execution; Phase 11 structural
assembly is implemented but the phase is not COMPLETE. Phase 12 pre-solve
validation, Phase 13 adapter/contract/real-backend integration, Phase 14
result reconstruction/verification, Phase 15 presentation, and Phase 16
verification-only E2E coverage are complete and do not require Q7 for their
scopes; Phase 13/14/16 do not choose or default a production objective.
Phase 10 constraint construction, Phase 12 pre-solve validation, Phase 14
reconstruction, Phase 15 presentation, and Phase 16 verification do not require
Q7. Q1–Q6 are resolved against source data. Phases 01–10, 12, 13, 14, 15, and
16 are complete for their scopes and documented; Phase 11 has no new blockers
beyond Q7.

## License

MIT
