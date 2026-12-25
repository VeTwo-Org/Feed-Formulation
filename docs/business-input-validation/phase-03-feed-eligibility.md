# Phase 03 — Feed Material Eligibility Validation (Horse)

## Public Validation Contract

### Entry point: `validateFeedEligibility(species, statusId, feedId)`

File: `packages/core/calc/validation/business-input/feed/validator.ts:85`

```ts
export function validateFeedEligibility(
  species: string,
  statusId: string,
  feedId: string,
): FeedEligibilityResult;
```

**Execution order:**

| Step | Action                                                           | Failure code                                                                           |
| ---- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 1    | Classify species via `classifySpecies()`                         | `SPECIES_UNKNOWN`, `SPECIES_KNOWN_BUT_UNIMPLEMENTED`, `SPECIES_NO_SELECTABLE_STATUSES` |
| 2    | Verify `statusId` is canonical for species (not a display label) | `FEED_UNKNOWN_STATUS_ID`, `FEED_DISPLAY_NAME_NOT_ACCEPTED`                             |
| 3    | Look up diet proportions for `statusId` in `dietProportion`      | `FEED_CONFIG_MISSING` (canonical config gap)                                           |
| 4    | Validate proportions: finite, non-negative, sum === 100          | `FEED_CONFIG_INVALID`                                                                  |
| 5    | Look up `feedId` in species `feeds` catalog                      | `FEED_UNKNOWN_FEED_ID`, `FEED_DISPLAY_NAME_NOT_ACCEPTED`                               |
| 6    | Check feed `type` (classification) exists                        | `FEED_MISSING_CLASSIFICATION`                                                          |
| 7    | Resolve diet group from classification                           | `FEED_UNSUPPORTED_CLASSIFICATION`                                                      |
| 8    | Check group proportion > 0                                       | `FEED_GROUP_NOT_ALLOWED`                                                               |
| 9    | Return success with `enabled: true`                              | —                                                                                      |

Never throws for ordinary invalid input. Never returns `enabled: true` when eligibility cannot be established. Display names are checked only to produce a helpful error message — they are never used for matching.

### Candidate list evaluation: `evaluateCandidateFeeds(species, statusId, feedIds)`

File: `packages/core/calc/validation/business-input/feed/validator.ts:287`

```ts
export function evaluateCandidateFeeds(
  species: string,
  statusId: string,
  feedIds: readonly string[],
): CandidateListResult;
```

Evaluates each feed ID independently using `validateFeedEligibility`, preserving input order. Disabled candidates are NOT filtered out — the caller decides how to present them (e.g. show disabled options with reasons in a UI). Returns `{ species, statusId, results, enabled, disabled }`.

## Eligibility Policy (Horse)

| Feed `type`                                                     | Diet group  | Allowed when |
| --------------------------------------------------------------- | ----------- | ------------ |
| `roughage`                                                      | `hay`       | `hay > 0`    |
| `energy`                                                        | `conc`      | `conc > 0`   |
| `protein`                                                       | `conc`      | `conc > 0`   |
| `mineral_phosphorus`, `mineral_calcium`, array types, any other | unsupported | never        |

Zero proportion disables the entire group:

- Zero `conc` rejects both `energy` and `protein` feeds
- Zero `hay` rejects `roughage` feeds

A zero proportion does NOT mean the feed is invalid per se — it means the group is disabled for that status.

## Result Types

### `ValidatedFeedEligibility`

File: `packages/core/calc/validation/business-input/feed/types.ts`

```ts
export interface ValidatedFeedEligibility {
  readonly species: string;
  readonly statusId: string;
  readonly feedId: string;
  readonly feedType: string; // canonical feed type from catalog
  readonly feedGroup: "hay" | "conc"; // resolved diet group
  readonly enabled: boolean; // true iff all checks pass
  readonly proportion: {
    // canonical diet proportions
    readonly conc: number;
    readonly hay: number;
  };
}
```

### `FeedEligibilityResult`

Reuses `ValidationIssue` from the shared contract (`code`, `path`, `message`, `severity`).

```ts
export type FeedEligibilityResult =
  | {
      valid: true;
      value: ValidatedFeedEligibility;
      issues: readonly ValidationIssue[];
    }
  | { valid: false; value: never; issues: readonly ValidationIssue[] };
```

## Error Codes

| Code                              | Meaning                                                                |
| --------------------------------- | ---------------------------------------------------------------------- |
| `SPECIES_UNKNOWN`                 | Species not in any known catalog                                       |
| `SPECIES_KNOWN_BUT_UNIMPLEMENTED` | Species known but no eligibility rules                                 |
| `SPECIES_NO_SELECTABLE_STATUSES`  | Species has no status IDs (beef, poultry)                              |
| `FEED_UNKNOWN_STATUS_ID`          | Status ID not valid for species                                        |
| `FEED_DISPLAY_NAME_NOT_ACCEPTED`  | Display label passed as canonical ID (status or feed)                  |
| `FEED_UNKNOWN_FEED_ID`            | Feed ID not in species catalog                                         |
| `FEED_MISSING_CLASSIFICATION`     | Feed entry has no `type` field                                         |
| `FEED_UNSUPPORTED_CLASSIFICATION` | Feed type not in {roughage, energy, protein}                           |
| `FEED_CONFIG_MISSING`             | Diet proportions missing for status (canonical config gap)             |
| `FEED_CONFIG_INVALID`             | Diet proportions present but invalid (non-finite, negative, sum ≠ 100) |
| `FEED_GROUP_NOT_ALLOWED`          | Group proportion is zero → feed rejected                               |

All codes are exported as `FeedValidationErrorCode` from `codes.ts`.

## Canonical Data Sources

| Asset                 | Source                                                                               | Key details                                                                                                                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Feed catalog          | `data/horse/feeds.json` → `@vetwo/feed-data-horse` export `feeds`                    | 41 feeds, each with `type` field: "roughage", "energy", "protein", "mineral_phosphorus", "mineral_calcium"; `dicalcium_phosphate` has array type `["mineral_phosphorus","mineral_calcium"]` |
| Diet proportions      | `data/horse/diet-proportion.json` → `@vetwo/feed-data-horse` export `dietProportion` | 41 entries keyed by status ID; each `{conc: number, hay: number}` summing to 100                                                                                                            |
| Horse status IDs      | `packages/core/calc/animal-status/horse/definitions.ts` → `HORSE_STATUS_IDS`         | 37 IDs loaded from `requirements.json`                                                                                                                                                      |
| Display names adapter | `packages/core/calc/animal-status/displayNames.ts`                                   | `getStatusOptions(species)` returns `{value, label}`; IDs remain calc keys                                                                                                                  |

## Critical Data Inconsistency (handled as CONFIG_MISSING)

`dietProportion` keys use **singular** `stallion_breeding` / `stallion_nonbreeding`. `HORSE_STATUS_IDS` uses **plural** `stallions_breeding` / `stallions_nonbreeding`. These statuses are valid Horse status IDs but have **no matching entry** in `dietProportion`. Task 03 treats this as a **configuration error** (`FEED_CONFIG_MISSING`), not silently skipped or defaulted.

Also, `dietProportion` has 4 keys not in `HORSE_STATUS_IDS`: `growing_18m_not_training`, `growing_18m_training`, `growing_24m_not_training`, `growing_24m_training`. These are diet-proportion-only statuses; feed eligibility for them is out of scope since they are not selectable statuses.

## Source-of-Truth Ownership

| Asset                           | Owner              | Location                                                                      |
| ------------------------------- | ------------------ | ----------------------------------------------------------------------------- |
| Feed `type` classifications     | Canonical          | `data/horse/feeds.json` → `@vetwo/feed-data-horse` `feeds`                    |
| Diet proportions                | Canonical          | `data/horse/diet-proportion.json` → `@vetwo/feed-data-horse` `dietProportion` |
| Horse status IDs                | Canonical          | `packages/core/calc/animal-status/horse/definitions.ts` (`HORSE_STATUS_IDS`)  |
| Feed display names              | Generated metadata | `data/horse/display-names.json` → `@vetwo/feed-data-horse`                    |
| Classification-to-group mapping | Implementation     | `packages/core/calc/validation/business-input/feed/rules.ts`                  |

## Unsupported Species

| Species   | Status                  | Reason                                                      |
| --------- | ----------------------- | ----------------------------------------------------------- |
| horse     | Implemented             | Full feed eligibility with diet-proportion-based enablement |
| rabbit    | Known but unimplemented | Has feed catalog but no eligibility rules                   |
| goat      | Known but unimplemented | Has feed catalog but no eligibility rules                   |
| sheep     | Known but unimplemented | Has feed catalog but no eligibility rules                   |
| dairy     | Known but unimplemented | Has feed catalog but no eligibility rules                   |
| beef      | No selectable statuses  | No status IDs; feed eligibility not applicable              |
| poultry   | No selectable statuses  | No status IDs; feed eligibility not applicable              |
| Any other | Unknown                 | Not in any known catalog                                    |

## Integration Point for Task 04

Task 04 will compose animal-parameter validation (`validateAnimalInput`) and feed eligibility (`validateFeedEligibility`) into a single business-input pipeline before calculations and solving:

```
1. validateAnimalInput(species, statusId, input)     → validated status
2. validateFeedEligibility(species, statusId, feedId) → enabled/disabled feed
3. (if enabled) proceed to nutrient requirements / DFI / solver
```

The validator does NOT wire into the solver or modify UI components. It is a pure, deterministic function ready for composition in Task 04.

## File Locations

| File                                                             | Purpose                                             |
| ---------------------------------------------------------------- | --------------------------------------------------- |
| `packages/core/calc/validation/business-input/codes.ts`          | Feed error codes (`FeedValidationErrorCode`)        |
| `packages/core/calc/validation/business-input/feed/types.ts`     | Feed eligibility result types                       |
| `packages/core/calc/validation/business-input/feed/rules.ts`     | Classification-to-group mapping                     |
| `packages/core/calc/validation/business-input/feed/validator.ts` | `validateFeedEligibility`, `evaluateCandidateFeeds` |
| `packages/core/calc/validation/business-input/feed/index.ts`     | Feed barrel export                                  |
| `packages/core/calc/validation/business-input/index.ts`          | Public barrel (includes feed exports)               |
| `packages/core/test/business-input-validation-feed.test.ts`      | Tests (42 test cases)                               |
