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

**Status:** PLANNED (not started).

**Planned scope:**

- Resolve CP/DE/DFI requirements via `nutrientRequirement()` and
  `dailyFeedIntake()` APIs.
- Produce `HorseRequirementSnapshot` with CP/DE/dfiLower/dfiUpper.
- Dependent on Phase 02 classified feed catalog for feed reference resolution.
- Q7 (objective policy) remains a product decision for Phase 04+.
