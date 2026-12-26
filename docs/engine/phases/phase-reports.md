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

**Status:** COMPLETE (implementation + tests).

**Scope completed:**

- Classification types (`classification/types.ts`): discriminated unions
  `ClassificationStatus` (`known`/`unknown`/`missing`/`conflicting`),
  `NutrientSourceStatus` (`present`/`missing`/`invalid`/`ambiguous`),
  `ClassifiedFeedRecord`, `NutrientSourceDescriptor`,
  `FeedClassificationResult`, `SourceFeedRecord`.
- Classifier (`classification/classifier.ts`): pure functions
  `classifyFeedRecord()`, `classifyFeedCatalog()`; no input mutation.
- Feed data adapter (`classification/feedDataAdapter.ts`): thin adapter over
  `@vetwo/feed-data-horse` (`loadFeeds()`, `loadFeedUnits()`,
  `getFeedCatalog()`, `getFeedById()`, `FEED_UNITS`).
- Barrel export (`classification/index.ts`) + re-export from formulation
  `index.ts`.
- Tests: 72 tests across 4 files, all passing; typecheck clean.
- Documentation: `feed-classification.md`, `feed-source-mapping.md`,
  `phase-02-feed-classification.md`.

**Real-data verification:** All 41 horse feed records from
`@vetwo/feed-data-horse` loaded and classified. `dicalcium_phosphate`
classified as `conflicting` (`["mineral_phosphorus", "mineral_calcium"]`).
All records preserve identity with `inputUnmutated: true`.

**Blockers carried forward:** Q7 (units-and-bases.md) — product decision on
objective policy (feasibility vs cost) — blocks Phase 02 constraint construction.
Q1–Q6 are resolved against source data.

**Next phase:** Phase 03 — Horse requirements and daily feed intake:
`nutrientRequirement()` and `dailyFeedIntake()` APIs producing
`HorseRequirementSnapshot`.

## Phase 03 — Horse requirements and daily feed intake

**Status:** COMPLETE (implementation + tests + documentation).

**Scope completed:**

- Adapter (`horseRequirements.ts`): `adaptHorseRequirements()` (pre-resolved
  status + weight, default path does not re-resolve status) and
  `adaptHorseRequirementsFromStatusInput()` (resolves status once, delegates),
  plus pure helpers `adaptRequirements`, `adaptRequirementEntry`, `adaptDfi`,
  `selectRequirement`, `classifyRequirement`, `validateDfiBounds`.
- Types (`types.ts`): extended `HorseRequirementSnapshot` with optional
  `state`/`diagnostics`/`observations`; CP/DE/DFI bounds are
  `Requirement<number> | Missing`; added
  `RequirementsAdapterState`, `RequirementObservation`, `DfiObservation`,
  `HorseRequirementsObservations`, and discriminated
  `HorseRequirementsAdapterComplete/Partial/Failed/Result`.
- Errors (`errors.ts`): added ambiguous selection, non-canonical key, unknown
  semantics, invalid requirement value, unsupported horse scenario, unresolved
  measurement basis, upstream domain/status failure, and missing DFI upper codes.
- Barrel/tsup/package export: Phase 03 types/functions via
  `calc/formulation/index.ts`, tsup entry, and `"./formulation"` subpath.
- Tests: 133 new tests across 6 files in
  `packages/core/test/formulation/horse-requirements/`, all passing; full
  formulation suite 293/293 (15 files); full core suite 1521/1521 (46 files);
  source/test typecheck clean.
- Documentation: `horse-requirements.md`,
  `horse-requirements-source-mapping.md`, this phase report; updated README,
  architecture, pipeline, contracts, units-and-bases, horse-capabilities,
  validation-and-errors, testing-strategy, decisions, phase-reports, root
  `AGENTS.md`, and `ROADMAP.md`.

**Real-data verification:** 500 kg `adult_average` → CP 630 g/day (reported
0.63 kg, source 630 g), DE 16.7 Mcal/day (reported 0.0334 Mcal/kg, source
16.7 Mcal/day), DFI 1.5–2 % → 7.5–10 kg/day as-fed; complete. A 9-status x
3-weight matrix (27 cases) matches direct upstream outputs exactly, including
floating-point artifacts, with no rounding/clamping/DM conversion. Missing/
ambiguous/incompatible/negative/non-finite/no-source cases produce specific
diagnostics and partial/failed results with no zero fill.

**Build note:** ESM build includes `dist/formulation/index.js`; targeted
formulation DTS build succeeds (57.33 KB declarations). Repo-wide `pnpm build`
still exits 1 at the pre-existing `calc/workflow/validator.ts:59` DTS error
(unrelated; documented in AGENTS.md).

**Blockers carried forward:** Q7 (objective policy: feasibility vs cost) —
product decision required before Phase 04 constraint construction. No Phase 03
blockers.

**Next phase:** Phase 04 — formulation request assembly / constraint handoff,
consuming Phase 02 classified feeds and Phase 03 snapshot, declaring quantity
basis and minimum/target/range/maximum encoding, carrying diagnostics, and
treating partial/failed as not usable. Q7 remains required before constraint
construction.

## Phase 04 — Formulation request assembly

**Status:** COMPLETE (implementation + tests + documentation).

Adds a deterministic, immutable formulation request assembly layer inside the
existing `packages/core/calc/formulation/` domain (no new package, no solver).
It consumes the Phase 02 classified feeds and Phase 03 horse adapter result,
performs only structural request identity/selection/source-identity/settings
checks, and produces a frozen `FormulationRequest` or a fully diagnostic
`ok: false` result. It never calls upstream APIs, reclassifies/filters feeds,
normalizes units, calculates requirements/DFI, builds an LP model, or solves.

**Implemented:**

- New `requestAssembly.ts` (`assembleFormulationRequest()`,
  `getScopedFeedIdentity()`, and the `FormulationRequest`/selected-feed/settings/
  completeness/result types). Scoped source identity = dataset + species scope +
  feed id (NUL separator); the original feed id is never slugified or indexed.
  Unique selected item ids; repeated source selection with distinct item ids is
  an explicit warning, same-id duplicates and conflicting scoped identities are
  fatal.
- Caller-supplied request identity (`id`, `schemaVersion: "1.0"`, optional
  `correlationId`) with no generated ids/timestamps/randomness; explicit-only
  settings (`quantityBasis`, `objectivePolicy`; no defaults, unknown keys dropped,
  invalid known values fatal, objective metadata never interpreted/executable);
  immutable clone/freeze with cycle safety and no input mutation/freeze; preserved
  order/items/feeds/classification/descriptors/provenance/horse
  observations/diagnostics; unresolved upstream data stays unresolved with
  warning diagnostics and `completeness: "partial"`; fatal failures return all
  collected diagnostics.
- Added Phase 04 error codes for identity/schema, selected and source ids,
  duplicates/conflicts/shared ids, unresolved feed classification/nutrients/
  units/bases, horse snapshot missing/incomplete/unresolved requirements/DFI,
  and unsupported settings. Barrel export through
  `calc/formulation/index.ts` and the existing `"./formulation"` subpath.
- 98 new tests across 7 files in
  `packages/core/test/formulation/request-assembly/` (including a real 9 statuses
  x 3 weights integration matrix and partial/conflicting real cases); full
  formulation suite 392/392 (22 files); full core suite 1620/1620 (53 files);
  source/test typecheck clean.

**Documentation:** `request-contract.md`, `request-assembly.md`,
`request-assembly-source-mapping.md`,
`docs/engine/phases/phase-04-request-assembly.md`; updated
`docs/engine/README.md`, `architecture.md`, `pipeline.md`, `contracts.md`,
`units-and-bases.md`, `validation-and-errors.md`, `testing-strategy.md`,
`decisions/decisions.md` (D13–D18), `phases/phase-reports.md`, root `AGENTS.md`,
and `ROADMAP.md`.

**Real-data verification:** 500 kg `adult_average` with alfalfa + oats assembles
complete with CP 630 g/day (reported 0.63 kg, source 630 g), DE 16.7 Mcal/day
(reported 0.0334 Mcal/kg, source 16.7 Mcal/day), DFI 7.5–10 kg/day (1.5–2 %,
as-fed, no DM conversion), 9 statuses x 3 weights all matching Phase 03 upstream
outputs, and `inputUnmutated: true`.

**Verification:** core `check-types` PASS, `test:types` PASS, core `test`
1620/1620 pass, formulation suite 392/392, workflow:audit PASS (0/0/0),
data:check/data:validate PASS, targeted formulation DTS build succeeds
(63.61 KB declarations), `git diff --check` clean, Prettier clean on
changed/new files. Repo-wide build still exits 1 at the pre-existing
`calc/workflow/validator.ts:59` DTS error (unrelated). Pre-existing out-of-scope:
12 root tsc zod errors, 33 pre-existing core format:check files, Bazel `//...`
node_modules symlink parse error.

**Blockers carried forward:** Q7 (objective policy: feasibility vs cost) remains
a product decision required before objective/constraint construction (Phase 07+);
Phase 04 assembly does not require it. No Phase 04 blockers. Pre-existing
out-of-scope: repo-wide build DTS error, 12 root tsc zod errors, 33 pre-existing
core `format:check` files, Bazel `//...` node_modules symlink parse error.

**Next phase:** Phase 05 — validation of the assembled request (cross-field
consistency, feasibility/readiness, diagnostic/blocking rules), then Phase 06 —
unit/basis normalization. Q7 remains required before objective/constraint
construction (Phase 07+).

## Formulation Engine — Phase 05 (2026-12-25)

**Status:** COMPLETE (implementation + tests + documentation).

Adds a deterministic, read-only validation layer for the canonical Phase 04
`FormulationRequest` inside `packages/core/calc/formulation/validation/` (no new
package, no solver, no unit conversion, no calculation). Validates request
structure/identity, horse reference/snapshot/observations, selected feeds,
feed descriptors, units, bases, settings, and completeness consistency. Merges
upstream diagnostics with dedupe/escalation/ordering. Does not mutate inputs.

**Implemented:** `validation/types.ts`, `diagnostics.ts`, `units.ts`, `checks.ts`,
`validate.ts`, `validation/index.ts`; 6 new error codes in `errors.ts`
(`INVALID_REQUEST_STRUCTURE`, `INCONSISTENT_REQUEST_COMPLETENESS`,
`INCONSISTENT_HORSE_REFERENCE`, `INCONSISTENT_REQUIREMENT_OBSERVATION`,
`FEED_INPUT_MUTATED`, `INVALID_FEED_DM_VALUE`,
`MISSING_REQUIREMENT_OBSERVATIONS`); barrel export from `calc/formulation/index.ts`
and the existing `"./formulation"` subpath. 89 new tests across 7 files in
`packages/core/test/formulation/validation/` (API, request structure/identity,
horse, feeds, units, diagnostics, real data). Full formulation suite 481/481
(29 files).

**Behavior contracts:** `ok === true` only when computed completeness is
"complete" and there are no blocking diagnostics; a partial request is never
ready. Missing values are never zero-filled; missing units/bases are never
invented. Units are validated via `@vetwo/units` (`parseUnit`/`unitsCompatible`);
bases via `@vetwo/nutrition-units` (`defaultBasisRegistry`); no parallel unit
registry. Missing DM is blocking for readiness despite docs warning (reconciled).
`objectivePolicy` remains metadata only; no Q7 objective/constraint construction.
Q7 remains a product decision required before Phase 07+.

**Verification:** core `check-types` PASS (formulation validation clean),
`test:types` PASS (formulation validation clean), formulation suite 481/481,
workflow:audit PASS (0/0/0), data:check/data:validate PASS,
targeted formulation DTS build succeeds (66.81 KB declarations),
`git diff --check` clean, Prettier clean on changed/new files.
Pre-existing out-of-scope: repo-wide build DTS error at
`calc/workflow/validator.ts:59`, 12 root tsc zod errors, 33 pre-existing core
`format:check` files, Bazel `//...` node_modules symlink parse error, and
legacy test files broken by pre-existing working-tree deletions of
`speciesData.ts`, `nutritionUnits.ts`, etc.

**Next phase:** Phase 06 — unit/basis normalization. Q7 remains required before
objective/constraint construction (Phase 07+).

## Formulation Engine — Phase 06 (2026-12-26)

**Status:** COMPLETE (implementation + tests).

Adds deterministic, immutable as-fed unit/basis normalization inside
`packages/core/calc/formulation/normalization/` (no new package, no solver, no
DM conversion, no objective/constraint work). Produces a canonical
`NormalizedFormulationInput` on the `kg/day as-fed` basis from a validated
Phase 04 `FormulationRequest`. Phase 05 validation is the single readiness gate
and is never bypassed.

**Implemented:** `calc/formulation/policy.ts` (quantity-basis policy and DM
readiness decision); `calc/formulation/normalization/types.ts`,
`calc/formulation/normalization/units.ts`,
`calc/formulation/normalization/normalizer.ts`,
`calc/formulation/normalization/index.ts`; new error codes in
`errors.ts` (`QUANTITY_BASIS_NOT_DECLARED`,
`UNSUPPORTED_QUANTITY_BASIS`, `MISSING_DM_FOR_NORMALIZATION`,
`NORMALIZATION_BASIS_CONFLICT`); updated `calc/formulation/types.ts` (as-fed
output types + `NormalizationTraceability`) and
`calc/formulation/index.ts` (Phase 06 exports). New tests in
`packages/core/test/formulation/normalization/` (8 files, API, as-fed
conversion, basis/DM, feed units, real-data 9×3 matrix, immutability,
diagnostics).

**Behavior contracts:** `ok === true` only when Phase 05 passes, completeness
is "complete", `quantityBasis` is not `kgDMPerDay`, and there are no blocking
normalization diagnostics. A partial request is never ready, even with warnings.
Explicit `kgDMPerDay` is rejected with `UNSUPPORTED_QUANTITY_BASIS` because
DM-basis/ration-DM normalization is deferred (Q7 product decision pending).
Omitted `quantityBasis` defaults to as-fed for normalization but emits the
warning `QUANTITY_BASIS_NOT_DECLARED`; settings do not gain defaults. Missing DM
is warning-only for the as-fed basis (not required); it is blocking when the
effective basis consumes DM. Feed CP `%` → `g/kg as-fed` via `@vetwo/units`
(`1 kg` × percent → grams); DE `Mcal/kg` as-fed passes through; compatible
units are converted via `@vetwo/units` (no hard-coded factors). Daily-total CP
(`g/day`) and DE (`Mcal/day`) requirements and DFI bounds (`kg/day`) copy the
snapshot values exactly with no rounding/clamping. Output is deeply frozen,
independent of input nested references, deterministic, and no new ids/timestamps
are generated.

**DM readiness:** Phase 04 and Phase 05 treat missing/invalid/ambiguous DM as a
warning only when the effective basis is as-fed; missing DM blocks the DM basis
(and `kgDMPerDay`). `MISSING_FEED_DM_ANALYSIS` was removed from
`BLOCKING_CODES` so it does not force-block as-fed requests while completeness
still makes DM-basis partial.

**Verification:** core `check-types` clean for `calc/formulation`,
`test:types` clean, formulation suite 559/559 (37 files),
targeted formulation DTS build succeeds (~71 KB declarations),
workflow:audit PASS (0/0/0), data:check/data:validate PASS, Prettier clean on
changed/new files. Pre-existing out-of-scope unchanged: repo-wide build DTS
error at `calc/workflow/validator.ts:59`, 12 root tsc zod errors, 33 pre-existing
core `format:check` files, Bazel `//...` node_modules symlink parse error, and
legacy tests broken by pre-existing working-tree deletions.

**Next phase:** Phase 07+ objective/constraint construction remains blocked on
Q7 product decision (objective policy: feasibility vs cost).

## Formulation Engine — Phase 10 (2026-12-26)

**Status:** COMPLETE (implementation + tests + documentation).

Adds solver-independent CP (`g/day`) and DE (`Mcal/day`) daily-total nutrient
constraints inside `calc/formulation/nutrientConstraints/` from the Phase 06
normalized input, Phase 07 coefficients, and Phase 08 variables. No solver,
objective, DFI/variable-bound mutation, DM conversion, or legacy path.

**Implemented:** `types.ts`, `bounds.ts`, `builder.ts`, `index.ts`; exports from
`calc/formulation/index.ts` and the `"./formulation"` subpath; 12 new blocking
error codes in `errors.ts` and `validation/diagnostics.ts`. New tests in
`test/formulation/nutrientConstraints/` (7 files, 81 tests): real 500 kg pipeline,
synthetic math, explicit zeros, maximum bounds, independent bounds, determinism/
purity, individual-vs-aggregate builders, min/max mapping, zero/fractional bounds,
provenance, missing/non-finite/negative values, unsupported range/target/equality,
unknown semantics, unit/basis rejection, association by `selectedItemId` despite
reversed arrays, duplicate/missing IDs, ghost coefficients, mismatched source feed
identities, DM basis, failed upstream sets, NaN/Infinity/negative coefficients,
aggregate atomicity, immutability, public API/boundaries, and full pipeline
through Phase 09 DFI.

**Behavior contracts:** canonical basis is `kgAsFedPerDay`; variables are
`kg/day as-fed`; coefficients are `g/kg` or `Mcal/kg` as-fed; expressions are
`g/day` or `Mcal/day`. `minimum` → `[value, null]`; `maximum` →
`[null, value]`. `range`, `target`, equality-like, and unknown semantics are
rejected because `Requirement<number>` carries one value and no bound pair. CP
must be `g/day`; DE must be `Mcal/day`; concentration units and non-daily time
bases are rejected. Association is by `selectedItemId`, never array position;
counts/ID sets are cross-checked; duplicate/missing IDs, ghost coefficients, and
mismatched `sourceFeedId` are fatal. One dense term per variable, including
explicit zeros, in deterministic order. Missing values are never zero-filled;
zero coefficients/bounds are valid. Aggregate atomicity: `ok: true` only when both
constraints are valid and no blocking diagnostics exist; otherwise
`constraints: null` and all diagnostics. IDs are `cp-daily-total` and
`de-daily-total`; no solver/objective metadata.

**Real-data verification:** 500 kg `adult_average` with alfalfa + oats reaches
complete through validation, normalization, coefficients, variables, Phase 09 DFI
(`7.5–10 kg/day`), and Phase 10 (CP `630 g/day`, DE `16.7 Mcal/day`). A
concentration-unit DE requirement blocks upstream (Phase 03 partial, then Phase 06
`UNRESOLVED_DE_REQUIREMENT`) and is not converted.

**Verification:** targeted 81/81; full formulation 690/690 (47 files); full core
1754 passed with 5 pre-existing legacy suite failures from pre-existing
working-tree deletions; typecheck clean for formulation/Phase 10 (only pre-existing
legacy missing-module errors); targeted formulation build succeeds (256.01 KB ESM /
84.44 KB declarations); full package build exits 1 only at pre-existing missing
legacy modules (`calc/speciesData`, legacy `calc/engine`, `calc/solver`), unrelated
to Phase 10. Prettier clean; `git diff --check` clean; workflow audit PASS
(0/0/0); `data:check`/`data:validate` PASS.

**Next phase:** Stop after Phase 10. Phase 11 requires the Q7 product decision,
any range/equality upstream contract extension, and explicit authorization. Do not
start it in this phase.

### Documentation gap: Phases 07–09

Phases 07–09 have implementation commits but no phase reports in
`docs/engine/phases/`. This Phase 10 report does not restate their contracts. The
07–09 documentation gap remains open and should be backfilled from
implementation/commit evidence before the next phase report; no implementation
changes are made here.
