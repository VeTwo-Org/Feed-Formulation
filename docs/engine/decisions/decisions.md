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

## D8 — Phase 03 adapter placement and single status resolution

**Decision:** Phase 03 adapter lives in
`packages/core/calc/formulation/horseRequirements.ts` as pure, dependency-injected
code inside the existing formulation domain (no new package). The default input
is a pre-resolved `AnimalStatusResultSuccess` + `weightKg` and never re-resolves
status. The optional raw wrapper (`adaptHorseRequirementsFromStatusInput`)
resolves status once via `resolveAnimalStatus()` and delegates.

**Rationale:** Reuses authoritative APIs, avoids duplicate resolution/status
drift, and keeps the adapter testable via injected functions/provider.

## D9 — CP/DE semantics and source/normalized preservation

**Decision:** Real horse CP/DE are single daily totals with `minimum` semantics
(Q2). The adapter defaults to `minimum` with Q2 evidence. `target`/`range`/
`maximum` are supported only via an explicit test-only
`syntheticSemanticsOverride`; unknown semantics resolve to `unresolved` and are
rejected. The snapshot uses the original daily totals (`g/day`, `Mcal/day`);
observations separately preserve the resolver-reported normalized values (`kg`,
`Mcal/kg`) and source values/units (`g`, `Mcal/day`). Other protein fields are
not mapped to CP.

**Rationale:** Q2 resolved daily totals/minimum; normalized reporting must not
be mistaken for the original daily total; synthetic semantics are explicit and
labeled, never inferred for real data.

## D10 — Snapshot missing model

**Decision:** `HorseRequirementSnapshot` CP/DE/DFI bounds are
`Requirement<number> | Missing`; missing data is explicit and never zero-filled.
The adapter adds optional `state`, `diagnostics`, and `observations` for Phase
03 while keeping Phase 01 fields compatible.

**Rationale:** Distinguishes genuine zero (present) from absent data; prevents
invalid formulations from defaulting missing nutrients/DFI bounds to zero.

## D11 — DFI basis, bounds, and no rounding

**Decision:** DFI is percent body weight → `kg/day` as-fed (Q1); the adapter
preserves the original `%` range and the `kg/day` bounds, labels `basis:
"asFed"` with Q1 evidence, and performs no DM conversion or independent
recomputation. Equal bounds are allowed; zero is preserved (not missing) though
not physiologically validated without evidence. No rounding/clamping; reversed,
negative, or non-finite bounds produce distinct diagnostics and no DFI
observation. Missing bounds (injected/synthetic) map to
`MISSING_DFI_LOWER`/`MISSING_DFI_UPPER`; the real API returns both bounds or
throws.

**Rationale:** Q1 basis; exactness for downstream constraints; explicit
validation; avoids inventing DM conversion or zero-fill.

## D12 — Result states, partial usability, and diagnostics

**Decision:** Adapter results are discriminated `complete`/`partial`/`failed`.
`complete` requires all three valid; `partial` preserves successful observations
but has a blocking diagnostic and is not usable; `failed` has no usable
observations and no snapshot. Results are frozen and deterministic; inputs are
not mutated. New diagnostic codes cover ambiguous selection, non-canonical keys,
unknown semantics, invalid requirement values, unsupported horse scenarios,
unresolved measurement basis, upstream domain/status failures, and missing DFI
upper bounds.

**Rationale:** Makes usability explicit, prevents partial data from being
treated as complete, and keeps failure provenance actionable for Phase 04.
