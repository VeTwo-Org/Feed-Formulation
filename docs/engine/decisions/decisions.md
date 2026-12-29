# Phase Decisions — Formulation Engine

## 2026-12-27 Update — scoped feasibility-only decision

For the first executable Horse formulation web integration, the product decision is:

- Objective policy: **feasibility-only** (zero-term minimize), approved with source `User decision 2026-12-27: feasibility-only for the first executable Horse formulation integration; least-cost deferred.`
- Least-cost/cost/price/currency: **deferred and remains unapproved**; no cost contract exists.

This is scoped to that integration. It does not make a production cost objective executable and does not change the engine's fail-closed cost gate. Historical phase notes below predate this update.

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

**Decision:** Phase 01 did not choose an objective. For the first executable Horse formulation web integration (2026-12-27), the objective policy is **feasibility-only** (zero-term minimize), approved with source `User decision 2026-12-27: feasibility-only for the first executable Horse formulation integration; least-cost deferred.` Least-cost/cost/price/currency remains deferred and unapproved.

**Rationale:** No silent zero-cost objective; the approval is explicit and scoped. `feasibility` vs `cost` was a product decision; cost remains blocked without an approved contract.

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

## D13 — Phase 04 assembly boundary and result states

**Decision:** Phase 04 lives in
`packages/core/calc/formulation/requestAssembly.ts` and exposes
`assembleFormulationRequest()`. It consumes the Phase 02 `ClassifiedFeedRecord`
and Phase 03 `HorseRequirementsAdapterResult` public contracts. It performs only
minimal structural checks (identity/schema/item/source identity/source reference/
empty selection/duplicate/conflict/settings values) and clones inputs into an
immutable request. It never calls upstream domain APIs, classifies/filters feeds,
normalizes units, calculates requirements/DFI, builds an LP model, or solves.

Result: `{ ok: true, request }` or `{ ok: false, diagnostics }`. Structural
failures are fatal and return all collected diagnostics; unresolved upstream data
is assembled with `completeness: "partial"` and warning-only diagnostics. A
`failed` Phase 03 result without a snapshot is an assembly failure; a partial/failed
result with a snapshot is assembled as partial.

**Rationale:** Keeps Phase 04 an assembly/snapshot boundary, prevents late-phase
validation from being duplicated, and makes incomplete upstream data explicit
instead of silently complete.

## D14 — Stable and selected feed identity, duplicate policy

**Decision:** Source feed identity is scoped by `sourceDataset` + `speciesScope` +
`feedId`, exposed via `getScopedFeedIdentity()` with a NUL-separated composite.
The original feed id is never changed, slugified, or replaced by an index.
Selected-item identity (`itemId`) is separate and unique within the request.

- Same source feed selected twice with distinct item ids: valid explicit repeated
  selection, warning `DUPLICATE_SOURCE_FEED_IDENTITY`, both items preserved.
- Same `itemId` twice: fatal `DUPLICATE_SELECTED_ITEM_ID`.
- Same feed id in different source namespaces: distinct scoped identities, warning
  `FEED_ID_SHARED_ACROSS_NAMESPACES`.
- Same display name with different ids: distinct feeds, no diagnostic.
- Same scoped identity with different content: fatal
  `CONFLICTING_SOURCE_FEED_IDENTITY`; no merging.
- Missing/empty feed id, species scope, or dataset: fatal
  `INVALID_SOURCE_FEED_IDENTITY`; missing source reference: fatal
  `MISSING_FEED_SOURCE_REFERENCE`.

**Rationale:** Preserves authoritative source identity, distinguishes selection
from source record, and makes explicit repeated selection distinguishable from
accidental duplicates or conflicting catalog records.

## D15 — Immutability and clone strategy

**Decision:** The assembler recursively clones plain objects/arrays (targeted
structural clone, no JSON serialization) and deep-freezes the cloned request tree.
It does not mutate or freeze caller-owned inputs. Public request types are readonly
and collections are `ReadonlyArray`.

**Rationale:** The Phase 02/03 contracts are plain data; a targeted clone avoids
JSON type loss and a generic deep-clone framework while giving later phases an
independent snapshot. Non-plain values would be referenced, but none occur in the
used contracts. Reassembly is deterministic and does not mutate prior outputs.

## D16 — Explicit settings and non-executable objective metadata

**Decision:** Only explicit `FormulationSettings` are accepted: optional
`quantityBasis` and optional `objectivePolicy`. There are no defaults; unknown keys
are dropped; invalid known values are fatal
`UNSUPPORTED_FORMULATION_SETTING`. `quantityBasis` is declared basis metadata, not
normalized. `objectivePolicy` is caller metadata only: the assembler never adds it,
never interprets it, and it is not an executable objective. Q7 was pending at
this phase; the 2026-12-27 scoped decision approves feasibility-only for the
first executable Horse web integration, with least-cost deferred.

**Rationale:** Prevents implicit formulation modes or cost minimization and keeps
the request from becoming an options bag.

## D17 — Assembly failure vs partial upstream state

**Decision:** Fatal diagnostics indicate structural/assembly failures and produce
`ok: false` with all collected diagnostics (including warnings). Warnings and
unresolved upstream data produce `ok: true` with `completeness: "partial"` and
warning-only request diagnostics. Missing/invalid feed nutrient descriptors,
unresolved classifications, unknown units/bases, and incomplete horse snapshots are
not silently zeroed, discarded, or promoted to complete. Full scientific validation
is Phase 05.

**Rationale:** Preserves diagnostic visibility and distinguishes an unusable request
from an assembled but incomplete input snapshot.

## D18 — Caller-supplied identity, determinism, and purity

**Decision:** The assembler requires a caller-provided `id` and never generates ids,
timestamps, or random values. It is pure and deterministic: same inputs produce
equivalent output, input order is preserved, no hidden enrichment/lookups/time
access/network/filesystem/randomness, and no scientific calculations.

**Rationale:** Keeps tests and downstream traces reproducible and avoids hidden
identity or timing behavior.

## D19 — Solver-independent Phase 10 constraint scope

**Decision:** Phase 10 builds CP and DE daily-total nutrient constraints only from
approved Phase 06/07/08 artifacts. It does not build an objective, call a solver,
convert to DM, change DFI or variable bounds, or produce solver metadata. The
canonical basis is `kgAsFedPerDay`; variables are `kg/day as-fed`; coefficients are
`g/kg as-fed` or `Mcal/kg as-fed`; expressions are `g/day` or `Mcal/day`.

**Rationale:** Keeps constraint construction auditable and reusable by any
solver-agnostic model handoff, and prevents Phase 10 from assuming an objective or
solver policy (Q7).

## D20 — Minimum/maximum only; no fabricated bound pairs

**Decision:** Support `minimum` → `[value, null]` and `maximum` → `[null, value]`.
Reject `range`, `target`, equality-like semantics, and unknown semantics with
`UNSUPPORTED_REQUIREMENT_SEMANTICS` or `UNKNOWN_REQUIREMENT_SEMANTICS`. The
approved `Requirement<number>` contract has one `value` and no upper/lower pair, so
any pair or target would be fabricated. A target is not automatically a minimum.

**Rationale:** Preserves the upstream contract and avoids silently changing
requirement meaning.

## D21 — As-fed canonical basis and no DM conversion

**Decision:** Phase 10 consumes the Phase 06 as-fed canonical basis. CP is
`g/day`, DE is `Mcal/day`; concentration coefficients are `g/kg` or `Mcal/kg` as-fed.
Non-daily time bases, concentration requirement units, and non-as-fed requirement
bases are rejected. No unit conversion, rounding, clamping, or DM conversion is
performed in Phase 10.

**Rationale:** The actual engine is as-fed; adding a DM pipeline or hard-coded
factors would create a second normalization path and risk dimensional errors.

## D22 — `selectedItemId` association and atomic aggregate

**Decision:** Associate coefficients and variables by `selectedItemId`, never array
position. Cross-check counts and ID sets; reject duplicate IDs, unknown IDs, missing
associations, and mismatched `sourceFeedId`. The aggregate is atomic:
`ok: true` only when both constraints are valid with no blocking diagnostics;
otherwise `constraints: null` and all diagnostics.

**Rationale:** Prevents position-based mapping errors and partial/invalid results
from reaching a solver or model builder.

## D23 — Dense explicit zeros, deterministic order, and no solver metadata

**Decision:** Emit one dense term per variable, including explicit zeros, in the
approved variable order. Missing values are never zero-filled; zero coefficients
or bounds are valid. Do not emit solver/objective metadata or invented ids/timestamps.

**Rationale:** Makes the constraint matrix explicit and deterministic while
preserving the distinction between a valid zero and a missing value.

## D24 — Phase 11 structural assembly and fail-closed objective gate

**Decision:** Phase 11 assembles Phase 08 variables, Phase 09 DFI, and Phase 10
CP/DE constraints with an explicit objective into one atomic, deterministic,
deeply frozen `FormulationModel` (fixed constraint order `[DFI, CP, DE]`,
objective terms in variable order). It validates identities, bounds, units/bases,
dense coverage, and objective references; returns `model: null` with all diagnostics
on any blocking issue; and never invokes a solver, builds solver matrices, or
produces solution values. Feasibility-only requires explicit approval
(`approved: true` + non-empty `approvalSource`) and produces a zero-term
`minimize` objective with `expressionUnit: "none"`. Cost requires an explicit
contract; missing/undecided objectives are blocked. Q7/D6: feasibility-only is
approved for the first executable Horse web integration (2026-12-27);
least-cost remains deferred and unapproved.

**Rationale:** Keeps Phase 11 structurally useful while preventing an implicit
zero-cost objective or an unapproved cost model from reaching a solver.

## D25 — No production cost contract; no solver execution without authorization

**Decision:** There is no production cost/price/currency/conversion/missing-price
contract in the engine or `data/horse`. A cost objective without an explicit
contract is blocked with `MISSING_COST_CONTRACT`; no default price, exchange rate,
universal moisture assumption, or missing-price policy is invented. Solver
execution, solver-specific matrices, solution values, and any
feasibility/optimality claim remain unauthorized and not implemented. Q7/D6:
feasibility-only is approved for the first executable Horse web integration
(2026-12-27); least-cost remains deferred and unapproved.

**Rationale:** Avoids fabricating economics or feasibility/optimality claims and
keeps Phase 11 structural and auditable.

## D26 — Phase 12 solver-independent pre-solve validation

**Decision:** Phase 12 implements `validateFormulationModel()` over an assembled
`FormulationModel`: structural validation, exact rational bound tightening,
infeasibility-only proofs, and objective boundedness analysis. It never invokes a
solver, builds solver matrices, extracts solutions, or claims feasibility or
optimality. Unknown feasibility remains success; `MODEL_INFEASIBLE_PROVEN` is
blocking and `OBJECTIVE_UNBOUNDED` is a warning. Phase 12 does not require Q7 for
structural/feasibility analysis, but it does not supply or interpret a production
objective policy.

**Rationale:** Makes infeasibility detectable before any solver invocation while
preserving the no-claim/no-fabrication boundaries and keeping Phase 11 blocked on
Q7/D6 for cost production objectives; the feasibility-only web integration is
executable.

## D27 — Phase 13 HiGHS solver adapter and result contract

**Decision:** Phase 13 implements `solveFormulationModel(model, options?, backend?)`
over the Phase 12-validated `FormulationModel` with a real HiGHS persistent
backend. It snapshots/clones/freezes the input, enforces Phase 12 gate readiness
before any backend call, translates to neutral `SolverInput` and sparse CSC HiGHS
`ModelData`, executes with explicit optional time limits, maps statuses, extracts
and verifies a primal, separates `candidate` from `accepted`, and returns a deeply
frozen diagnostic result. `ok` is true only for an accepted optimal solution.
Gate/proven infeasibility, translation/backend/malformed-result/verification
failures return no accepted solution; proven infeasibility returns `infeasible`
without a backend call. The adapter is LP/continuous-only, adds no public
subpath/new dependency (the existing `highs` range is updated to `^1.16.1`), and
does not choose/default an objective, resolve Q7/D6, reconstruct solutions, or
reuse/execute legacy solver/engine code. `SOLVER_GATE_NOT_READY` and
`SOLVER_STATUS_UNSUPPORTED` are registered/reserved but not emitted.

**Rationale:** Provides a production-shaped, auditable solver boundary and an
explicit result contract while preserving the Phase 12 gate, the no-claim/no-
fabrication boundaries, and the Q7/D6 blocker on production cost/default
execution; the feasibility-only web integration is executable.
Verified optimal results are distinct from unverified candidates and from
infeasibility/limit/malformed outcomes.

**Consequences:** Phase 13 is COMPLETE for adapter/contract/real-backend
integration; Phase 11 remains BLOCKED for a cost production objective; the
feasibility-only web integration is executable; Phase 14 is complete and Phase
15/16 are not implemented; later presentation/DM-basis work requires the objective
decision plus a separate plan. No solver metadata,
generated IDs, timestamps, solution values in the model, zero-filling, relaxation,
or legacy-code reuse are permitted.

## D28 — Phase 14 Result Reconstruction and Verification

**Decision:** Phase 14 adds `computeModelFingerprint` and
`reconstructSolverResult(result, context)` over the verified Phase 13
`SolverResult`, through the existing `"./formulation"` subpath. It maps stable
model variables to selected feeds, derives CP/DE contributions from model
constraint coefficients, supports explicit as-fed/DM output, reconstructs
feasibility/cost objectives, independently verifies bounds/constraints/totals/
objective/DM, and returns an atomic frozen result or a fully diagnostic failure.
Acceptance requires a validated model/identity, an eligible accepted optimal
result, an explicit numerical policy (or explicit tolerance-reuse opt-in), and
passing all checks. Missing/null/invalid policy is inconclusive; missing/
unusable DM is explicit `Missing` for as-fed output and inconclusive for DM
output; there are no defaults, zero-fill, rounding, clamping, relaxation, or
solver rerun. New fatal/error codes are registered in `BLOCKING_CODES`. The
canonical model remains as-fed-only; no DM-basis solver model is created. Phase
14 is COMPLETE for its scope; Phase 11 remains BLOCKED for a cost production
objective; the feasibility-only web integration is executable; Phase 15/16
are not implemented. Stop after Phase 14; later presentation/DM-basis work
requires separate plans.

**Rationale:** Provides a solver-independent, auditable reconstruction boundary
with explicit numerical acceptance evidence while preserving the no-claim/
no-fabrication boundaries and the Q7/D6 blocker on production default execution.

**Consequences:** Phase 14 is COMPLETE for reconstruction/verification. Phase 11
remains BLOCKED for a cost production objective; the feasibility-only web
integration is executable. Phase 15/16 are not implemented. No solver
metadata, generated IDs, timestamps, solution values in the model, zero-filling,
relaxation, or legacy-code reuse are permitted. DM output is an explicit
conversion/reporting view, not a DM-basis solver model; source limestone DM `0`
makes real 500 kg DM output inconclusive rather than defaulted.

## D29 — Phase 15 Shared Presentation Model

**Decision:** Phase 15 adds `buildFormulationPresentation(outcome, options?)` through the existing `"./formulation"` subpath. It consumes a Phase 14 `ReconstructionResult` and returns one discriminated `FormulationPresentation`: an accepted-only formulation with raw/display values, stable identities, totals/DFI/cost, constraint review, verification, diagnostics/warnings, and metadata; or a table-free failure with status, precise `FailureReason`, summary, solver outcome, optional verification/fingerprint/related constraint IDs, and diagnostics/warnings. Presentation options make locale, rounding, currency display, unavailable text, zero-row/identifier/diagnostic/constraint/objective visibility, verification-status display, and residual display explicit. An optional original model enables complete constraint metadata; without it, DFI/CP/DE are derived and CP/DE bounds/policies are explicitly unavailable. Zero-quantity rows are preserved by default and may be hidden for display without changing totals. Accepted presentations use canonical Phase 14 totals; display rounding never changes raw values. Feasibility-only objectives are not labeled least-cost and do not show a cost total; cost appears only for explicit cost objectives. Missing values remain explicit with no defaults/zero-fill/rounding/clamping. The builder is pure/deterministic, does not mutate the reconstruction outcome, and adds no new package/subpath/runtime dependency or solver/model changes. Lightweight plain-text/HTML consumer tests demonstrate the shared contract; full CLI/web/PDF rendering and Phase 16 remain out of scope.

**Rationale:** Provides one renderer-independent representation for CLI/web/PDF while preserving Phase 14 acceptance evidence and the no-fabrication/no-recalculation boundaries. It avoids a second presentation model and makes missing/partial data and failure reasons explicit without inventing tables.

**Consequences:** Phase 15 is COMPLETE for the shared presentation model, consumer demonstrations, and documentation. Phase 14 remains COMPLETE. Phase 11 remains BLOCKED for a cost production objective; the feasibility-only web integration is executable. Phase 16 remains not implemented. No new error codes, solver metadata, generated IDs/timestamps, or scientific calculations are introduced. Full CLI/web/PDF rendering and Phase 16 end-to-end integration require separate plans.
