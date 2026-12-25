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
