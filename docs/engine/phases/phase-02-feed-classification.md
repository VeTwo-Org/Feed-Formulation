# Phase 02 — Feed Catalog Classification and Nutrient Source Mapping

## Status: COMPLETE (implementation + tests)

## Summary

Implemented Phase 02 of the Formulation Engine: a deterministic feed catalog classification layer that reads authoritative horse feed data, preserves feed identity/provenance, and maps CP/DE/DM source fields, units, and measurement bases. No calculations, conversions, or LP decisions introduced.

## Files created

### Implementation

| File                                                               | Purpose                                                                                                                                                      |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `packages/core/calc/formulation/classification/types.ts`           | Discriminated unions: ClassificationStatus, NutrientSourceStatus, ClassifiedFeedRecord, NutrientSourceDescriptor, FeedClassificationResult, SourceFeedRecord |
| `packages/core/calc/formulation/classification/classifier.ts`      | Pure functions: classifyFeedRecord(), classifyFeedCatalog()                                                                                                  |
| `packages/core/calc/formulation/classification/feedDataAdapter.ts` | Thin adapter over @vetwo/feed-data-horse: loadFeeds(), loadFeedUnits(), getFeedCatalog(), getFeedById(), FEED_UNITS                                          |
| `packages/core/calc/formulation/classification/index.ts`           | Barrel export for classification module                                                                                                                      |

### Modified

| File                                      | Change                                                           |
| ----------------------------------------- | ---------------------------------------------------------------- |
| `packages/core/calc/formulation/index.ts` | Added Phase 02 type + runtime re-exports from `./classification` |

### Tests (4 files, 72 tests)

| File                                                                     | Coverage                                                                                                       |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `packages/core/test/formulation/classification/classifier.test.ts`       | Classification states (known/unknown/missing/conflicting), identity preservation, nutrient descriptors         |
| `packages/core/test/formulation/classification/nutrient-mapping.test.ts` | CP/DE/DM source mapping, units/bases, zero-value handling, missing/invalid values                              |
| `packages/core/test/formulation/classification/integration.test.ts`      | Real-data integration against @vetwo/feed-data-horse (41 feeds), all statuses, dicalcium_phosphate conflicting |
| `packages/core/test/formulation/classification/immutability.test.ts`     | Input immutability guarantees                                                                                  |

### Documentation

| File                                                 | Purpose                                                                           |
| ---------------------------------------------------- | --------------------------------------------------------------------------------- |
| `docs/engine/feed-classification.md`                 | Responsibilities, data flow, classification states, API, preservation guarantees  |
| `docs/engine/feed-source-mapping.md`                 | Verified source field evidence, unit declarations, mapping examples, traceability |
| `docs/engine/phases/phase-02-feed-classification.md` | This report                                                                       |

## Classification states implemented

| Status        | Trigger                                        | Example                                                                  |
| ------------- | ---------------------------------------------- | ------------------------------------------------------------------------ |
| `known`       | Single recognized type value                   | `roughage`, `energy`, `protein`, `mineral_calcium`, `mineral_phosphorus` |
| `unknown`     | Type value not recognized                      | synthetic `"byproduct"`                                                  |
| `missing`     | No type field                                  | synthetic record without `type`                                          |
| `conflicting` | Array with multiple distinct recognized values | `dicalcium_phosphate`: `["mineral_phosphorus", "mineral_calcium"]`       |

## Nutrient source statuses implemented

| Status    | Trigger                                   |
| --------- | ----------------------------------------- |
| `present` | Finite, non-negative number (including 0) |
| `missing` | Field absent                              |
| `invalid` | Non-numeric, non-finite, or negative      |

## CP/DE/DM source mapping (verified)

| Nutrient | Field | Unit      | Basis  |
| -------- | ----- | --------- | ------ |
| CP       | `cp`  | `%`       | as-fed |
| DE       | `de`  | `Mcal/kg` | as-fed |
| DM       | `dm`  | `%`       | as-fed |

Zero values are **present** (not missing/invalid) — mineral feeds legitimately have cp=0, de=0, dm=0.

## Real-data integration results

- All 41 horse feed records from `@vetwo/feed-data-horse` loaded and classified.
- Every record has feedId, displayName, cp/de/dm as finite numbers, and a type field.
- Classification statuses: all valid (known/unknown/missing/conflicting).
- `dicalcium_phosphate` classified as `conflicting` with `["mineral_phosphorus", "mineral_calcium"]`.
- All classified records preserve identity and have `inputUnmutated: true`.

## Acceptance criteria

- [x] Every feed record accounted for with preserved identity + provenance
- [x] Classification from structured `type` field only — never from feed names
- [x] Missing/unknown/conflicting classifications explicit (discriminated states)
- [x] CP/DE/DM source locations, units, bases verified
- [x] No missing value replaced with zero or invented default
- [x] No nutrient normalization, requirement calculation, or LP behavior introduced
- [x] Tests pass; typecheck clean; prettier clean; git diff --check clean

## Verification gates

- [x] `vitest run test/formulation/classification/` — new tests pass
- [x] `vitest run test/formulation/` — all formulation tests pass (regression)
- [x] `tsc --noEmit` — typecheck clean
- [x] `prettier --check` — clean on new files
- [x] `vitest run` — full core suite regression (no new failures)
- [x] `git diff --check` — clean

## Non-goals confirmed (not implemented)

- No unit conversion or DM-basis normalization
- No nutrient requirement calculation
- No LP coefficient construction or solver invocation
- No objective policy (Q7 — product decision pending)
- No legacy formulation code reuse

## Handoff to Phase 03

Phase 03 — Horse Requirements and Daily Feed Intake: resolve CP/DE/DFI requirements via `nutrientRequirement()` and `dailyFeedIntake()` APIs, producing `HorseRequirementSnapshot`. Depends on Phase 02's classified feed catalog for feed reference resolution. Q7 (objective policy) remains a product decision for Phase 04+ constraint construction.
