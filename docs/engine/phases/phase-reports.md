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
`validate.ts`, `validation/index.ts`; 7 new error codes in `errors.ts`
(`INVALID_REQUEST_STRUCTURE`, `INCONSISTENT_REQUEST_COMPLETENESS`,
`INCONSISTENT_HORSE_REFERENCE`, `INCONSISTENT_REQUIREMENT_OBSERVATION`,
`FEED_INPUT_MUTATED`, `INVALID_FEED_DM_VALUE`,
`MISSING_REQUIREMENT_OBSERVATIONS`); barrel export from `calc/formulation/index.ts`
and the existing `"./formulation"` subpath. 91 new tests across 7 files in
`packages/core/test/formulation/validation/` (API, request structure/identity,
horse, feeds, units, diagnostics, real data). Full formulation suite at the
Phase 05/06 commit: 559/559 (37 files); current full suite: 731/731 (51 files).
Standalone report: `phase-05-request-validation.md`.

**Behavior contracts:** `ok === true` only when computed completeness is
"complete" and there are no blocking diagnostics; a partial request is never
ready. Missing values are never zero-filled; missing units/bases are never
invented. Units are validated via `@vetwo/units` (`parseUnit`/`unitsCompatible`);
bases via `@vetwo/nutrition-units` (`defaultBasisRegistry`); no parallel unit
registry. Missing/invalid/ambiguous DM is warning-only for as-fed and blocking
for DM basis; `MISSING_FEED_DM_ANALYSIS` is removed from `BLOCKING_CODES`.
`objectivePolicy` remains metadata only; no Q7 objective/constraint construction.
Q7 remains a product decision required before Phase 07+.

**Verification:** core `check-types` PASS (formulation validation clean),
`test:types` PASS (formulation validation clean), formulation suite at the
Phase 05/06 commit 559/559 (37 files), current full suite 731/731 (51 files),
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

**Status:** COMPLETE (implementation + tests + documentation).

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
`packages/core/test/formulation/normalization/` (8 files, 76 tests: API, as-fed
conversion, basis/DM, feed units, real-data 9×3 matrix, immutability,
diagnostics). Standalone report: `phase-06-as-fed-normalization.md`.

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

**Next phase:** Phase 07–09 are implemented (coefficient generation, decision
variables, and DFI constraint construction); Phase 10 is complete; Phase 11
remains BLOCKED on Q7 (objective policy: feasibility vs cost).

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

**Next phase:** Phase 11 — structural model assembly is implemented and tested,
but the phase is BLOCKED on Q7 for an executable objective. Phase 12 pre-solve
validation and Phase 13 adapter/contract/real-backend integration are COMPLETE
for their scopes. Stop after Phase 13; no Phase 14/15. Complete Phase 11 only
after an explicit feasibility approval or approved cost contract/source.

### Phases 05–09 documentation backfilled

Phase reports now exist for all five implementation phases:

- `phase-05-request-validation.md` — COMPLETE; 91 targeted tests; read-only
  validation of the canonical Phase 04 request; 7 new error codes; Phase 05 is
  the single readiness gate; partial requests never ready.
- `phase-06-as-fed-normalization.md` — COMPLETE; 76 targeted tests; canonical
  `kgAsFedPerDay` normalization; 4 new error codes; Phase 05 gate never bypassed;
  no DM conversion/rounding/clamping.
- `phase-07-nutrient-coefficient-generation.md` — COMPLETE; 14 targeted tests;
  per-feed CP/DE coefficients on the `kgAsFedPerDay` / `asFed` basis; explicit
  zeros preserved; no new error codes.
- `phase-08-decision-variables.md` — COMPLETE; 15 targeted tests; one continuous
  `feedQty:<selectedItemId>` variable per selected feed with lower `0` / upper
  `null` (explicitly unbounded); no DFI bound copying; no solver metadata.
- `phase-09-dfi-constraint.md` — COMPLETE; 21 targeted tests; one aggregate
  `dfi-total` / `daily-feed-intake` constraint with coefficient-1 terms; DFI
  bounds copied exactly; variable bounds unchanged.

Phases 05–09 are implemented and documented; Phase 10 (690/690 at the time) and
Phase 11 (BLOCKED on Q7) build on them. The full formulation suite is 731/731
(51 files) after later phases. The previous documentation gap is closed.

## Formulation Engine — Phase 11 (2026-12-26)

**Status: BLOCKED on the objective policy (Q7).** Structural solver-independent
model assembly is implemented and tested; the phase is not COMPLETE because no
executable objective policy has been approved and no cost/price/currency contract
exists.

**Implemented:** `calc/formulation/model/{types,objective,assembly,index}.ts`;
exports from `calc/formulation/index.ts` (no new public subpath); 19 new blocking
error codes in `errors.ts`/`validation/diagnostics.ts`; tests in
`test/formulation/model/` (4 files, 41 tests). The assembler accepts successful
Phase 08–10 components, validates identities/bounds/units/bases/dense coverage,
resolves a fail-closed objective (missing/undecided blocked; explicit
feasibility-only zero objective allowed; cost requires a contract), and returns a
deep-cloned, deeply frozen model with fixed `[DFI, CP, DE]` order and objective
terms in variable order — or `model: null` with all diagnostics. No solver,
solver matrices, or solution values. Phase 12 pre-solve validation is implemented
(infeasibility-only proofs and objective boundedness analysis, no solver); it does
not claim feasibility or optimality.

**Real-data evidence:** the 500 kg `adult_average` pipeline reaches complete
through Phase 10 (DFI `7.5–10 kg/day`, CP `630 g/day`, DE `16.7 Mcal/day`). With
no objective, assembly blocks with `MISSING_OBJECTIVE_POLICY` and no model. With a
test-only explicit feasibility approval, it assembles a 3-variable/3-constraint
model with preserved bounds/units/expressions. A test-only cost contract
(`1/2/3` per TEST/kg) evaluates to `6` at `(1,1,1)`. The 10/10 as-fed fixture
(`4 + 6 kg/day`, CP `120/80 g/kg`, DE `3/2 Mcal/kg`) evaluates to DFI `10`,
CP `960 g/day`, DE `24 Mcal/day`; a test-only `2/3` currency/kg cost evaluates to
`26`. These are test fixtures, not recommendations.

**Verification:** targeted 41/41; full formulation 731/731 (51 files); full core
1795 passed with 5 pre-existing legacy test-file failures from pre-existing
working-tree deletions; typecheck clean for formulation/Phase 11 (only pre-existing
legacy missing-module errors); targeted formulation build succeeds (424.44 KB ESM /
90.14 KB declarations); Prettier clean; `git diff --check` clean; workflow audit
PASS (0/0/0); `data:check`/`data:validate` PASS.

**Limitations:** Q7/D6 undecided; no production cost/price/currency contract;
`MISSING_PRICE_CONVERSION`/`UNSUPPORTED_OBJECTIVE_TYPE` are registered but not
emitted by the current fail-closed path; no solver, solution values, or
optimality claim. Phase 12 pre-solve validation is COMPLETE (infeasibility-only
proofs and objective boundedness analysis, no solver).

**Next phase:** Phase 12 pre-solve validation and Phase 13 adapter/contract/
real-backend integration are COMPLETE. Stop after Phase 13; no Phase 14/15.
Phase 11 remains BLOCKED on Q7/D6 for an executable production objective; complete
it only after an explicit objective decision, passing gates, and documentation
synchronization. The Phases 05–09 documentation gap is closed by the five new
reports.

## Formulation Engine — Phase 12 (2026-12-26)

**Status:** COMPLETE (implementation + tests + documentation).

Adds solver-independent pre-solve validation over the Phase 11
`FormulationModel` in `calc/formulation/model/validation/`. Public API:
`validateFormulationModel(model)` exported through `calc/formulation/index.ts`
and the existing `"./formulation"` subpath; no new public subpath. It validates
structure, tightens upper bounds with exact rational arithmetic, proves
infeasibility only from an exact contradiction, reports objective boundedness as
bounded/unbounded/unknown, and never invokes a solver or produces solutions.
`MODEL_INFEASIBLE_PROVEN` is blocking and added to `BLOCKING_CODES`;
`OBJECTIVE_UNBOUNDED` is a non-blocking warning. Unknown feasibility remains
success; `valid` is structural only and `ok` additionally requires no proven
infeasibility. Input is not mutated/frozen; success returns the same model
reference; failure returns `model: null`. Q7/D6 remain undecided and Phase 11
remains BLOCKED for an executable production objective; Phase 12 does not require
Q7 for structural/feasibility analysis.

**Implemented:** `types.ts`, `rational.ts`, `analysis.ts`, `validate.ts`,
`index.ts` under `model/validation/`; extended `errors.ts` and
`validation/diagnostics.ts` (new IDs/expected/actual/unit/basis fields and
dedupe key); 23 new tests across 3 files in
`test/formulation/model-validation/` (structural, analysis, and real-data
integration).

**Real-data evidence:** the real 500 kg `adult_average` feasibility-only and
cost models validate `ok: true` with `feasibility: "unknown"`, bounded objectives
via the finite DFI upper, and zero blocking entries. A synthetic DFI `0–2` /
CP `500` model proves `MODEL_INFEASIBLE_PROVEN` and returns `model: null`. A
synthetic `0.3` boundary model remains `unknown` and valid, demonstrating exact
rational boundary handling. No solver/solution/matrix fields are exposed.

**Verification:** targeted 23/23; full formulation 754/754 (54 files); full core
1818 passed with 5 pre-existing legacy suite failures from pre-existing
working-tree deletions; typecheck only pre-existing legacy missing-module errors
(no new `calc/formulation` errors); targeted formulation build succeeds
(485.89 KB ESM / 93.33 KB declarations, ESM+CJS+DTS); workflow audit PASS
(0/0/0); `data:check` PASS; Prettier clean; `git diff --check` clean.

**Limitations:** no solver, matrices, solution values, optimality claims, or
feasibility proof (infeasibility only); bound tightening is conservative and
can leave feasibility `unknown`; objective unboundedness is non-blocking; no DM
conversion or zero-filling. Bazel was not rerun for this increment; new files are
covered by existing globs and the full Vitest suite passes, with the same
pre-existing legacy test failures.

**Next phase:** Current cumulative status: Phase 13 is COMPLETE for adapter/contract/real-backend integration; production default execution remains BLOCKED on Q7/D6. Phase 14 is complete for solver-independent reconstruction/verification; Phase 15 is complete for its scope; Phase 16 is complete for verification-only end-to-end verification. Phase 11 remains BLOCKED on Q7/D6; production default execution requires an explicit objective decision and a separate plan.

## Formulation Engine — Phase 13 (2026-12-26)

**Status:** COMPLETE for the adapter, result contract, translation/execution/
verification, real HiGHS integration, and tests/documentation. Production
default execution remains BLOCKED on Q7/D6; Phase 11 remains BLOCKED for an
executable production objective; Phase 14 is complete for
reconstruction/verification; Phase 15 is complete for its scope; Phase 16 is
complete for verification-only end-to-end verification.

Adds `calc/formulation/solver/{types,translator,highsBackend,verification,solve,index}.ts`
and public exports through the existing `"./formulation"` subpath. It owns
Phase 12 gate enforcement, snapshot/freeze, neutral/HiGHS translation, persistent
HiGHS execution, status mapping, primal extraction, candidate/accepted
separation, verification, frozen diagnostic results, and no solver metadata.
Adds 7 solver error codes (`SOLVER_INVALID_OPTIONS`,
`SOLVER_GATE_NOT_READY`, `SOLVER_TRANSLATION_FAILED`,
`SOLVER_BACKEND_UNAVAILABLE`, `SOLVER_RESULT_MALFORMED`,
`SOLVER_VERIFICATION_FAILED`, `SOLVER_STATUS_UNSUPPORTED`); the latter two are
registered/reserved and not emitted by the current path. Updates the existing
`highs` range from `^1.14.2` to `^1.16.1` (no new dependency).

**Implementation:** 4 new source modules plus types/barrel; 41 new tests across
4 files in `test/formulation/solver/` (translator 9, verification 9, solver 19,
real HiGHS integration 4). Real 500 kg feasibility integration and a test-only
cost optimum (`8` at `(8,0)`, deterministic) are covered; fake backends cover
gate refusal, status mapping, malformed/non-finite results, verification failure
with candidate/no accepted, option validation, backend exceptions, snapshot/freeze,
and no solver metadata.

**Verification:** targeted 41/41; full formulation 795/795 (58 files); full core
1859 passed with the same 5 pre-existing legacy suite failures from pre-existing
working-tree deletions; typecheck/test:types only pre-existing legacy
missing-module errors; targeted formulation build succeeds (515.53 KB ESM /
519.84 KB CJS / 98.61 KB declarations, ESM+CJS+DTS); circular check PASS
(116 files, 12 pre-existing warnings); workflow audit PASS (0/0/0);
`data:check` PASS; Prettier clean; `git diff --check` clean. Bazel build PASS;
Bazel test runs the full suite with 1859 passes and only the same 5 pre-existing
legacy suite failures; new files are covered by existing globs.

**Limitations:** Phase 13 itself performs no solution reconstruction/feed
quantities/nutrient totals/presentation; Phase 14 separately implements
reconstruction/verification for its scope, Phase 15 adds the shared presentation
model, and Phase 16 adds verification-only end-to-end coverage. No Phase 14/15/16
behavior is part of Phase 13 itself; no
production default objective/execution until
Q7/D6; alternate optima not asserted by quantity; no DM conversion/rounding/
clamping/zero-filling; no solver metadata in the model; no feasibility/optimality
proof beyond the verified optimal result and Phase 12 infeasibility-only analysis.

**Next phase:** Current cumulative status: Phase 14 is complete for solver-independent
reconstruction/verification; Phase 15 is complete for its scope; Phase 16 is complete
for verification-only end-to-end verification. Phase 11 remains
BLOCKED on Q7/D6; production default execution requires an explicit objective
decision plus a separate plan. The Phase 12 report's "stop after Phase 12" is
superseded by this Phase 13 entry for Phase 13's scope; Phase 12 behavior is unchanged.

## Formulation Engine — Phase 14 (2026-12-26)

**Status:** COMPLETE for the solver-independent reconstruction scope (implementation, tests, documentation, and targeted/full verification below). Phase 11 remains BLOCKED on Q7/D6; production default execution remains blocked. Phase 14 is complete; Phase 15 is complete for its scope; Phase 16 is complete for verification-only end-to-end verification.

**Implementation:** `calc/formulation/resultReconstruction/{types,canonical,mapping,quantities,objective,verification,reconstruct,index}.ts`; public exports through the existing `"./formulation"` subpath. Adds `computeModelFingerprint` and `reconstructSolverResult`, a required explicit numerical verification policy, as-fed/DM output, model-derived CP/DE contributions, feasibility/cost objective reconstruction, independent constraint/objective/total/DM verification, canonical content fingerprints, atomic frozen results, and 7 new fatal/error codes registered in `BLOCKING_CODES`. No new dependency, solver rerun, objective decision, DM-basis solver model, presentation, or Phase 11/12/13 contract change.

**Real/synthetic evidence:** real 500 kg `adult_average` feasibility values `[6,2,1]` reconstruct to DFI `9`, CP `1316 g/day`, DE `19.14 Mcal/day`, as-fed total `9 kg/day` (test-selected feasible point, not uniqueness); missing DM is explicit `Missing` for as-fed output and inconclusive for DM output; a real alfalfa/oats two-feed DM fixture reconstructs successfully; test-only cost `8` at `(8,0)` reconstructs exactly; corrupted primals/objectives, wrong fingerprints/models, duplicate/incomplete structures, and missing policies are rejected/inconclusive without partial totals. Source limestone DM `0` makes real 500 kg DM output inconclusive rather than defaulted.

**Verification:** 34 new tests across 7 files; full formulation 846/846 (67 files); full core 1893 passed with the same 5 pre-existing legacy suite failures from pre-existing working-tree deletions; new-file typecheck/test:types clean; targeted formulation build succeeds (ESM 577.72 KB / CJS 582.22 KB / DTS 106.77 KB, ESM+CJS+DTS); workflow audit PASS (0/0/0); `data:check`/`data:validate` PASS; Prettier clean; `git diff --check` clean. Bazel //packages/core:vitest PASS for build and runs 1893/1893 tests across 91 files; the target exits 1 only for the same 5 pre-existing legacy missing-module suites (`calc/speciesData`, legacy `calc/engine`, `calc/solver`, `calc/validation/business-input`, and their feed/pipeline entry points).

**Limitations:** no solver rerun/solver metadata/Phase 16; Phase 15 presentation is separate; no production default objective/execution until Q7/D6; no optimality claim beyond the verified optimal result; canonical model is as-fed-only; DM solver models out of scope; no rounding/clamping/zero-filling/partial totals; source limestone DM `0` blocks real 500 kg DM output rather than being defaulted.

**Next phase:** Phase 15 — shared presentation model (COMPLETE for its scope), then Phase 16 — verification-only end-to-end verification (COMPLETE). Phase 11 remains BLOCKED on Q7/D6; complete it only after an explicit objective decision, passing gates, and documentation synchronization. Phase 14 and Phase 16 do not choose/default a production objective.

## Formulation Engine — Phase 15 (2026-12-26)

**Status:** COMPLETE for the shared deterministic presentation model, lightweight consumer demonstrations, and documentation. Phase 16 is complete for verification-only end-to-end verification. Phase 11 remains BLOCKED on Q7/D6 for an executable production objective; production default execution remains blocked.

**Implementation:** `calc/formulation/presentation/{types,formatting,presentation,index}.ts`; public exports through the existing `"./formulation"` subpath. Adds `buildFormulationPresentation(outcome, options?)` returning a discriminated `FormulationPresentation`: accepted-only formulation with raw/display values, stable identities, totals/DFI/cost, constraint review, verification, diagnostics/warnings, and metadata; or a table-free failure with status, `FailureReason`, summary, solver outcome, optional verification/fingerprint/related constraint IDs, and diagnostics/warnings. Options make locale, rounding, currency display, unavailable text, zero-row/identifier/diagnostic/constraint/objective visibility, verification-status display, and residual display explicit. No new package/subpath/runtime dependency, solver rerun, objective decision, model-field change, scientific calculation, or legacy code reuse.

**Real-data/synthetic evidence:** real 500 kg `adult_average` feasibility `[6,2,1]` presents DFI `9`, CP `1316 g/day`, DE `19.14 Mcal/day`, as-fed total `9 kg/day`, constraints DFI/CP/DE verified, missing DM/cost explicit; least-cost test-only cost `13` presents `6/4/3` cost contributions and total `13`; synthetic two-feed zero-quantity `[8,0]` preserves the zero row and totals `8`; missing DM/cost and all major failure classes have no ingredient/total tables; plain-text/HTML consumers share the same model and keep failure output table-free. Source limestone DM `0`/missing DM remains explicit for as-fed output rather than defaulted.

**Verification:** 17 new presentation tests across 2 files; Phase 14 targeted 34/34; full formulation 846/846 (67 files); workflow audit PASS (0/0/0); `data:check` PASS; Prettier clean on new files; no new presentation typecheck/test:types errors. Full package build remains blocked only by pre-existing missing legacy modules; full core Vitest has the same pre-existing legacy missing-module suites and was not run to a clean full-suite summary in this increment.

**Limitations:** no Phase 16 end-to-end CLI/web/PDF rendering or new design system; no production default objective/execution; no production cost/price/currency contract; constraint metadata without an original model is explicitly partial for CP/DE bounds/policies; no solver metadata/generated IDs/timestamps/solver rerun/nutrient recalculation.

**Next phase:** Phase 16 — verification-only end-to-end verification (COMPLETE). Phase 11 remains BLOCKED on Q7/D6; complete Phase 11 only after an explicit objective decision, passing gates, and documentation synchronization. Phase 15 does not choose/default a production objective.

## Formulation Engine — Phase 16 (2026-12-26)

**Status:** COMPLETE — GO for verification-only. The new formulation engine's real pipeline was verified from request assembly through presentation using real stage functions, synthetic hand-calculated fixtures, the real 500 kg horse scenario with real HiGHS, negative/infeasible/corrupted cases, DM/as-fed boundary behavior, presentation consistency, and legacy isolation. Phase 11 remains BLOCKED on Q7/D6 for an executable production objective; production default execution remains blocked. No production source, formula, data, public API, or scientific calculation was changed in Phase 16.

**Implemented:** `packages/core/test/formulation/e2e/` with `e2e-helpers.ts`, `synthetic-optimum.test.ts`, `dfi-boundaries.test.ts`, `real-horse.test.ts`, `units-bases.test.ts`, `negative-infeasible.test.ts`, `presentation-consistency.test.ts`, and `legacy-isolation.test.ts`. The helper chains the real request assembly, validation, normalization, coefficients, decision variables, DFI/CP/DE constraints, model assembly, pre-solve validation, real HiGHS/fake backend solving, reconstruction, and presentation. `docs/engine/phases/phase-16-end-to-end-verification.md` is the standalone report.

**Real/synthetic evidence:** synthetic unique optimum A6/B4 with CP 1400, DE 24, DFI 10, test-only cost 14; CP-limited and DE-limited 6/4 solutions with the expected binding residual and slack; multiple-optima case does not assert a split; DFI lower/upper boundaries at 4/10 with residuals ≈ 0; real 500 kg `adult_average` feasibility solve with 3 variables/3 constraints, DFI 7.5–10, CP ≥ 630, DE ≥ 16.7, all constraints verified, independent CP/DE recomputation, missing cost/DM explicit, feasibility-only objective correctly not least-cost. Missing DM still solves for as-fed; explicit `kgDMPerDay` rejects `UNSUPPORTED_QUANTITY_BASIS`; DM-basis feed rejects `NORMALIZATION_BASIS_CONFLICT`; 80% DM fixture arithmetic is checked without claiming engine DM conversion. Negative cases cover proven infeasibility, controlled infeasible backend, corrupted results (negative/NaN/Inf/missing variable/constraint/objective), timeout/unbounded, duplicate IDs, missing CP observations, failed adapter, malformed models, empty selection, unresolved classification, unsupported units/species, and invalid status (`UPSTREAM_STATUS_FAILURE`). Presentation tests independently reconcile rows/totals/objective/constraints, separate raw/display rounding, and preserve/hide zero rows. Legacy isolation uses runtime mocks and a transitive TypeScript dependency-graph BFS (madge-compatible) with forbidden legacy patterns plus a smoke solve.

**Verification:** `test/formulation/e2e` 7 files / 27 tests PASS; full formulation 74 files / 873 tests PASS; full core `vitest run` 100/105 files and 1937/1937 tests pass with 5 pre-existing legacy missing-module suites failing to load; `workflow:audit` PASS 0/0/0; `data:check`/`data:validate` PASS; Prettier clean on E2E files; targeted formulation build succeeds. Full core typecheck/test:types and full package build still exit with only pre-existing legacy missing-module errors; full build is blocked by the same pre-existing deletions. `git diff --check` has only a pre-existing `styles/globals.css` blank-line-at-EOF issue. Bazel build PASS; Bazel test 100/105 files and 1937/1937 tests pass with the same 5 pre-existing legacy missing-module suites; targeted formulation build ESM `604.07 KB` / CJS `608.71 KB` / DTS `114.98 KB`.

**Limitations:** no production objective/execution; Q7/D6 remains pending; no production CLI/web/PDF renderer; no DM conversion (as-fed canonical, explicit DM basis rejected, missing DM not defaulted); no Phase 11 completion; full core/build clean summaries are blocked by pre-existing legacy missing modules. No commit/stage/push/merge/reset/stash.
