# Phase Reports — Formulation Engine

## Phase 01 — Contracts, Boundaries, Units, and Test Foundations

**Status:** COMPLETE (implementation + tests).

**Scope completed:**
- Contract types (`types.ts`): presence model, dry matter, feed reference,
  feed analysis, requirement semantics, horse requirement snapshot,
  raw/validated/normalized input, optimization model/solver result handoffs,
  formulation result, presentation model.
- Error taxonomy (`errors.ts`): `FormulationErrorCode`, `FormulationError`,
  `ValidationOutcome`, `fatalError`/`warningError` helpers.
- Guards (`guards.ts`): `assertPresent`, `assertFiniteNumber`,
  `assertNonNegative`, `assertValidDryMatterFraction`, `assertUnitSupported`,
  `assertBasisSupported`, `assertDfiBounds`; `SUPPORTED_UNITS`,
  `SUPPORTED_BASES`.
- Barrel export (`index.ts`).
- Tests: 107 tests across 5 files, all passing; typecheck clean.

**Blockers carried forward:** Q7 (units-and-bases.md) — product decision on
objective policy (feasibility vs cost) — blocks Phase 02 constraint construction.
Q1–Q6 are resolved against source data.

**Next phase:** Phase 02 — Feed catalog identification and classification
(dependent on Q7 resolution for objective policy).

## Phase 02 — Feed catalog identification and classification

**Status:** PLANNED (not started).

**Planned scope:**
- Resolve selected feeds to stable catalog references.
- Attach classification metadata from source data.
- `EMPTY_FEED_LIST`, `UNKNOWN_FEED_ID`, `DUPLICATE_FEED_ID`,
  `MISSING_CLASSIFICATION` errors.
- Dependent on Q7 resolution (objective policy) for constraint construction.
