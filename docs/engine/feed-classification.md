# Formulation Engine — Feed Classification (Phase 02)

## Purpose

Reads authoritative horse feed data, preserves feed identity/provenance, and maps CP/DE/DM source fields, units, and measurement bases. No nutrient normalization, requirement calculation, LP coefficient construction, or solver behavior is introduced.

## Scope

**In scope:**

- Read horse feed records from `@vetwo/feed-data-horse` public exports (feeds record keyed by canonical snake_case feedId).
- Classify each feed using its structured `type` field only — never from feed names.
- Map CP (`cp`), DE (`de`), and DM (`dm`) source fields with original units and measurement bases preserved.
- Explicitly represent missing/unknown/conflicting/missing classifications as discriminated states — never replaced with zero or defaults.
- Guarantee input immutability; every input feed accounted for exactly once.

**Non-goals (explicitly excluded from Phase 02):**

- No unit conversion or DM-basis normalization.
- No nutrient requirement calculation.
- No LP coefficient construction or solver invocation.
- No objective policy (feasibility vs cost — Q7, product decision).
- No legacy formulation code reuse.

## Data flow

```
Source: @vetwo/feed-data-horse (feeds record)
  │
  ▼
loadFeeds() → SourceFeedRecord[]
  │
  ▼
classifyFeedRecord(record) → ClassifiedFeedRecord
  ├── identity (feedId, displayName, speciesScope, sourceDataset, sourceRef)
  ├── classification (status, classification?, conflictingValues?, diagnostics)
  ├── cp (status, value?, unit, basis, fieldPath, source, diagnostic?)
  ├── de (status, value?, unit, basis, fieldPath, source, diagnostic?)
  └── dryMatter (status, value?, unit, basis, fieldPath, source, diagnostic?)
  │
  ▼
classifyFeedCatalog(records) → ClassifiedFeedCatalogResult
  ├── classified: ClassifiedFeedRecord[]
  ├── diagnostics: { feedId, code, message, severity }[]
  ├── inputCount
  └── classifiedCount
```

## Classification states

| Status        | Meaning                                                     | Example feed                                                      |
| ------------- | ----------------------------------------------------------- | ----------------------------------------------------------------- |
| `known`       | `type` field present and value recognized                   | alfalfa_hay_early_bloom → `"roughage"`                            |
| `unknown`     | `type` field present but value not recognized               | synthetic `"byproduct"`                                           |
| `missing`     | No `type` field on record                                   | synthetic record without `type`                                   |
| `conflicting` | `type` is an array with multiple distinct recognized values | dicalcium_phosphate → `["mineral_phosphorus", "mineral_calcium"]` |

## Nutrient source statuses

| Status      | Meaning                                                           |
| ----------- | ----------------------------------------------------------------- |
| `present`   | Value is a finite, non-negative number                            |
| `missing`   | Field absent from record                                          |
| `invalid`   | Value non-numeric, non-finite, or negative                        |
| `ambiguous` | Reserved for future multi-source selection (not used in Phase 02) |

Zero values (e.g. `cp: 0`, `de: 0`, `dm: 0` for mineral feeds) are **present**, not missing or invalid.

## CP/DE/DM source mapping (verified)

| Nutrient | Source field | Unit      | Basis  | Source                                 |
| -------- | ------------ | --------- | ------ | -------------------------------------- |
| CP       | `cp`         | `%`       | as-fed | `data/shared/units.json` feed.asFed.cp |
| DE       | `de`         | `Mcal/kg` | as-fed | `data/shared/units.json` feed.asFed.de |
| DM       | `dm`         | `%`       | as-fed | `data/shared/units.json` feed.asFed.dm |

All values read from `data/horse/feeds.json` via `@vetwo/feed-data-horse` exports.

## Public API

```
classifyFeedRecord(record: SourceFeedRecord): ClassifiedFeedRecord
classifyFeedCatalog(records: ReadonlyArray<SourceFeedRecord>): ClassifiedFeedCatalogResult
loadFeeds(): ReadonlyArray<SourceFeedRecord>
loadFeedUnits(): { cp: string; de: string; dm: string }
getFeedCatalog(): { feedId: string; displayName: string }[]
getFeedById(feedId: string): SourceFeedRecord | undefined
FEED_UNITS: { cp: "%"; de: "Mcal/kg"; dm: "%" }
```

Exported from `@vetwo/feed-core` via `packages/core/calc/formulation/index.ts` (Phase 02 addition) and `packages/core/calc/formulation/classification/index.ts`.

## Preservation guarantees

- Feed identity (feedId, displayName, speciesScope) preserved from source.
- Source dataset (`data/horse/feeds.json`) and source ref attached to every record.
- Original `type` value preserved in classification diagnostics.
- CP/DE/DM original units and bases attached to every descriptor.
- Input records never mutated (`inputUnmutated: true` guaranteed).
- Every input feed accounted for exactly once (`inputCount === classifiedCount`).

## Files

- `packages/core/calc/formulation/classification/types.ts` — discriminated unions, descriptors, result types
- `packages/core/calc/formulation/classification/classifier.ts` — pure classifier functions
- `packages/core/calc/formulation/classification/feedDataAdapter.ts` — thin adapter over `@vetwo/feed-data-horse`
- `packages/core/calc/formulation/classification/index.ts` — barrel export
- `packages/core/calc/formulation/index.ts` — re-exports classification module (Phase 02)

## Tests

- `packages/core/test/formulation/classification/classifier.test.ts` — identity/classification states
- `packages/core/test/formulation/classification/nutrient-mapping.test.ts` — CP/DE/DM mapping
- `packages/core/test/formulation/classification/integration.test.ts` — real-data against `@vetwo/feed-data-horse`
- `packages/core/test/formulation/classification/immutability.test.ts` — no-input-mutation guarantees

## Non-goals confirmed

No nutrient conversion, no DM-basis normalization, no LP coefficients, no solver calls, no requirement calculations, no objective policy. Q7 (objective policy) remains a product decision for Phase 04+.
