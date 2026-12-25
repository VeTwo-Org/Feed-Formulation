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
