# Phase 03 Report — Business Input Validation (Feed Eligibility, Horse)

## Summary

Implemented a reusable, deterministic feed eligibility validator for Horse. Before a selected feed reaches the solver, it verifies that the feed exists in the species catalog, has a supported classification, and is allowed by the selected animal status's canonical diet proportions. The architecture supports future species-specific policies without implementing them now.

## Verification Results

| Check                                  | Result                                                                            |
| -------------------------------------- | --------------------------------------------------------------------------------- |
| Core typecheck (`tsc --noEmit`)        | PASS (0 errors)                                                                   |
| Core tests (`vitest run`)              | PASS (1185 tests across 30 files, including 42 new feed eligibility tests)        |
| Prettier format check                  | PASS (all new files clean)                                                        |
| Data validation (`pnpm data:validate`) | PASS (7 species)                                                                  |
| Workflow audit (`pnpm workflow:audit`) | PASS (0/0/0)                                                                      |
| Core build (tsup)                      | Pre-existing workspace conflicts (packages/ vs generated/) — unrelated to changes |

## Implemented Validation APIs

### `validateFeedEligibility(species, statusId, feedId)`

- File: `packages/core/calc/validation/business-input/feed/validator.ts:85`
- Pure, deterministic feed eligibility validation
- Validates: species, status identity, diet proportions, feed existence, classification, group enablement
- Never throws for ordinary invalid input; never coerces, defaults, or mutates input
- Distinguishes invalid user input from missing canonical configuration
- Never returns `enabled: true` when eligibility cannot be established

### `evaluateCandidateFeeds(species, statusId, feedIds)`

- File: `packages/core/calc/validation/business-input/feed/validator.ts:287`
- Evaluates multiple candidate feeds independently, preserving input order
- Does not filter out disabled candidates (caller decides UI behavior)

## Error Codes

| Code                              | Meaning                                                    |
| --------------------------------- | ---------------------------------------------------------- |
| `SPECIES_UNKNOWN`                 | Species not in any known catalog                           |
| `SPECIES_KNOWN_BUT_UNIMPLEMENTED` | Species known but no eligibility rules                     |
| `SPECIES_NO_SELECTABLE_STATUSES`  | Species has no status IDs                                  |
| `FEED_UNKNOWN_STATUS_ID`          | Status ID not valid for species                            |
| `FEED_DISPLAY_NAME_NOT_ACCEPTED`  | Display label passed as canonical ID                       |
| `FEED_UNKNOWN_FEED_ID`            | Feed ID not in species catalog                             |
| `FEED_MISSING_CLASSIFICATION`     | Feed entry has no `type` field                             |
| `FEED_UNSUPPORTED_CLASSIFICATION` | Feed type not in {roughage, energy, protein}               |
| `FEED_CONFIG_MISSING`             | Diet proportions missing for status (canonical config gap) |
| `FEED_CONFIG_INVALID`             | Diet proportions invalid (non-finite, negative, sum ≠ 100) |
| `FEED_GROUP_NOT_ALLOWED`          | Group proportion is zero → feed rejected                   |

## Horse Status Coverage

| Category                 | Status IDs                                | Conc  | Hay   | Energy/Protein | Roughage       |
| ------------------------ | ----------------------------------------- | ----- | ----- | -------------- | -------------- |
| Adult Minimum            | adult_minimum                             | 0     | 100   | Rejected       | Allowed        |
| Adult Average            | adult_average                             | 0     | 100   | Rejected       | Allowed        |
| Adult High               | adult_high                                | 10    | 90    | Allowed        | Allowed        |
| Pregnant 1-3m            | pregnant_1m, 2m, 3m                       | 0     | 100   | Rejected       | Allowed        |
| Pregnant 4-6m            | pregnant_4m, 5m, 6m                       | 5     | 95    | Allowed        | Allowed        |
| Pregnant 7-11m           | pregnant_7m..11m                          | 10-30 | 90-70 | Allowed        | Allowed        |
| Lactating 1-6m           | lactating_1m..6m                          | 10-50 | 90-50 | Allowed        | Allowed        |
| Growing 4-24m            | growing_4m..24m (+ variants)              | 35-70 | 30-65 | Allowed        | Allowed        |
| Working light-very_heavy | working_light..very_heavy                 | 35-70 | 65-30 | Allowed        | Allowed        |
| Stallions (non)breeding  | stallions_breeding, stallions_nonbreeding | —     | —     | CONFIG_MISSING | CONFIG_MISSING |

**Critical data inconsistency:** `dietProportion` uses singular `stallion_breeding`/`stallion_nonbreeding`, while `HORSE_STATUS_IDS` uses plural `stallions_breeding`/`stallions_nonbreeding`. These statuses produce `FEED_CONFIG_MISSING` (canonical config gap), never silently skipped.

## Test Coverage (42 test cases)

1. Every dietProportion status key resolves to {conc, hay} summing to 100 ✅
2. Zero conc (adult_minimum, adult_average, pregnant_1m-3m) rejects energy + protein ✅
3. Zero hay — no canonical Horse status has hay=0; zero conc rejection verified ✅
4. Positive proportions allow corresponding group when all checks pass ✅
5. Adult and pregnancy status outcomes match source values ✅
6. Unknown species → SPECIES_UNKNOWN ✅
7. Rabbit/goat/sheep/dairy → SPECIES_KNOWN_BUT_UNIMPLEMENTED ✅
8. Beef/poultry → SPECIES_NO_SELECTABLE_STATUSES ✅
9. Unknown status ID → FEED_UNKNOWN_STATUS_ID ✅
10. Display label as status ID → FEED_DISPLAY_NAME_NOT_ACCEPTED ✅
11. Unknown feed ID → FEED_UNKNOWN_FEED_ID ✅
12. Display label as feed ID → FEED_DISPLAY_NAME_NOT_ACCEPTED ✅
13. Mineral feeds (limestone, dicalcium_phosphate) → FEED_UNSUPPORTED_CLASSIFICATION ✅
14. Stallion statuses (stallions_breeding, stallions_nonbreeding) → FEED_CONFIG_MISSING ✅
15. Single-feed and candidate-list decisions agree ✅
16. Candidate list preserves input order, does not filter disabled ✅
17. Input not mutated; repeated calls deterministic ✅
18. Every status in HORSE_STATUS_IDS produces structured result (never throws) ✅
19. Every feed in catalog has a type field ✅

## Unresolved Rules / Limitations

- Feed eligibility enforcement is not yet wired into the solver (Task 04)
- Other species (rabbit, goat, sheep, dairy) have no implemented eligibility rules
- Beef and Poultry have no selectable status IDs
- No new biological thresholds inferred; all rules grounded in existing source
- Stallion/stallions diet-proportion mismatch is a pre-existing canonical data gap reported as CONFIG_MISSING

## Source-of-Truth Ownership

All validation rules are derived from existing canonical source:

- Feed `type` classifications: `data/horse/feeds.json` → `@vetwo/feed-data-horse` `feeds`
- Diet proportions: `data/horse/diet-proportion.json` → `@vetwo/feed-data-horse` `dietProportion`
- Horse status IDs: `packages/core/calc/animal-status/horse/definitions.ts` (`HORSE_STATUS_IDS`)
- Classification-to-group mapping: `packages/core/calc/validation/business-input/feed/rules.ts`

## Recommended Next Task

Task 04: Compose animal-parameter validation (`validateAnimalInput`) and feed eligibility (`validateFeedEligibility`) into a single business-input pipeline before calculations and solver execution.
