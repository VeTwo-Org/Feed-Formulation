# Phase Decisions — Formulation Engine

## D1 — Domain location

**Decision:** Formulation domain lives inside `@vetwo/feed-core` at
`packages/core/calc/formulation/`; no new package created.

**Rationale:** Reuses existing source-domain APIs (`calc/requirements`,
`calc/consumption`, `calc/animal-status`) and existing optimization model types
(`calc/types/Solver.types.ts`) without new package boundaries or lockfile
changes.

**Scope:** HORSE only, Phase 01–02.

## D2 — Presence model

**Decision:** Missing data is explicit (`Missing`/`NotAvailable`), never
silently zero. Numeric zero is distinguishable from missing.

**Rationale:** Feed analyses may genuinely lack CP/DE/DMF values; treating
missing as zero would produce invalid formulations.

## D3 — Error taxonomy

**Decision:** Structured `FormulationError` class with stable error codes,
severity levels (`fatal`/`error`/`warning`), field paths, feed/animal ids,
source provenance, and `blocksProgression` flag. Helpers `fatalError` and
`warningError` build entries.

**Rationale:** Compatible with existing repository error patterns; enables
validation to collect multiple independent errors or stop early on unsafe
conditions.

## D4 — Guard contract

**Decision:** Minimal contract-level guards (`assertPresent`,
`assertFiniteNumber`, `assertNonNegative`, `assertValidDryMatterFraction`,
`assertUnitSupported`, `assertBasisSupported`, `assertDfiBounds`) that throw
`FormulationError` on invalid input. `SUPPORTED_UNITS` and `SUPPORTED_BASES`
sets declare supported symbols/bases.

**Rationale:** Guards are helpers only; no validation implementation beyond
helpers in Phase 01. Validation logic lands in Phase 02+.

## D5 — Quantity basis

**Decision:** Normalized quantity basis is `kg/day` as-fed (CP `g/kg` as-fed,
DE `Mcal/kg` as-fed, DFI bounds `kg/day` as-fed). CP/DE requirements remain
daily totals (`g/day`, `Mcal/day`) with minimum semantics.

**Rationale:** Source data audit confirmed:

- DFI source is `% body weight` → `calculateDailyFeedIntake()` outputs `kg/day`
  as-fed (no DM conversion).
- Feed CP/DE are as-fed basis (`%` for CP, `Mcal/kg` for DE).
- CP/DE requirements are daily totals (`g/day`, `Mcal/day`).
  Using kg/day as-fed avoids DM-basis conversion entirely, eliminating Q3–Q4
  as blockers. DM% remains available as optional metadata.
  Subject to product confirmation before Phase 02 implementation (see units-and-bases.md).

## D6 — Objective policy

**Decision:** Objective policy is `undecided`; not implemented in Phase 01.
Explicit decision required before Phase 02 constraint construction.

**Rationale:** No silent zero-cost objective. `feasibility` vs `cost` is a
product decision.

## D7 — Legacy exclusion

**Decision:** Legacy formulation code is not reused, imported, wrapped, or
executed. New domain is independent.

**Rationale:** Legacy formulas/constraints/result builders are not a source of
truth; forensic audit (see `docs/legacy-core-migration/`) supports clean
separation.
