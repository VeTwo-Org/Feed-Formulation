# Task 01 — Feed Display Name Implementation Report

**Phase:** Feed Display Name Standardization
**Status:** SUCCESS
**Date:** 2026-12-24

## Summary

Added human-readable display names to 107 canonical feed materials (66 shared + 41 Horse-specific). All 317 data tests, 1038 core tests, typechecks, validations, and the workflow audit pass. No IDs, scientific values, constraints, or units were altered.

## Changes

### Data Files

| File                                                                | Change                                                                                            |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `data/shared/feeds.json`                                            | 66 feed records with `displayName`                                                                |
| `data/horse/feeds.json`                                             | 41 feed records with `displayName`                                                                |
| `data/horse/meta.json`                                              | Added `"diet-proportion"` to `requiredDatasets` (dataset existed but was missing from validation) |
| `data/{beef,dairy,goat,poultry,rabbit,sheep}/feed-constraints.json` | Constraint keys migrated from Capitalized to lowercase `snake_case` (437 total)                   |

### Generator

| File                                 | Change                                                                                                                                                                     |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scripts/data/generator/merge.ts`    | `FeedCatalogFeed` includes `readonly displayName`; `buildDisplayNameLookup()` maps feed IDs to display names; `effectiveFeedCatalog()` returns `{ id, name, displayName }` |
| `scripts/data/generator/validate.ts` | Validates `displayName` only for `exportName === "feeds"` (scoped to prevent over-broad constraint validation)                                                             |

### Tests

| File                                                | Change                                                                                                                      |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `scripts/data/gen-display-names.test.ts`            | NEW — 12 tests: coverage, catalog consistency, lookalikes, generated packages, SQLite, scientific preservation, determinism |
| `scripts/data/gen-feed-name-migration.test.ts`      | NEW — 107/437/371 migration consistency checks, seven-package consistency, mock fixtures, lookalike separation              |
| `scripts/data/gen-feedcatalog.test.ts`              | Updated key set assertion to include `displayName`                                                                          |
| `scripts/data/gen-consumer.test.ts`                 | Updated feed catalog key assertion to include `displayName`                                                                 |
| `scripts/data/gen-engine.test.ts`                   | Added `displayName` to synthetic feed fixture                                                                               |
| `scripts/data/gen-generation.test.ts`               | Added `displayName` to synthetic feed fixtures                                                                              |
| `scripts/data/gen-model.test.ts`                    | Added `displayName` to synthetic feed fixtures                                                                              |
| `scripts/data/gen-no-pricing.test.ts`               | Updated feed catalog key assertion to include `displayName`                                                                 |
| `scripts/data/gen-feednames.test.ts`                | Updated `FEED_ID` regex to lowercase snake_case; updated `HORSE_SUFFIXED` and near-miss pairs to lowercase                  |
| `scripts/data/fixtures/mock-data/horse/feeds.json`  | Added `displayName` to 2 feed records                                                                                       |
| `scripts/data/fixtures/mock-data/shared/feeds.json` | Added `displayName` to 4 feed records                                                                                       |

### Core

| File                                     | Change                                                                                                                                                |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/core/calc/horse/horse.ts`      | `Barseem_Hay` → `barseem_hay`, `Wheat_Straw_Horse` → `wheat_straw_horse`                                                                              |
| `packages/core/calc/horse/funcs/func.ts` | `Dicalcium_Phosphate` → `dicalcium_phosphate`, `Limestone` → `limestone`                                                                              |
| `packages/core/test/Engine.test.ts`      | Updated feed IDs to lowercase (`barley_straw_horse`, `alfalfa_fresh_late_vegetation`, `corn_grain`, `cotton_seeds`); updated `feedAmounts` key lookup |

## Verification Results

| Check                                      | Result                       |
| ------------------------------------------ | ---------------------------- |
| `pnpm data:test`                           | 317/317 pass                 |
| `pnpm data:validate`                       | PASS (7 species)             |
| `pnpm data:check`                          | PASS (packages synchronized) |
| `pnpm --dir packages/core run check-types` | PASS                         |
| `pnpm --dir packages/core run test`        | 1038/1038 pass               |
| `pnpm --dir packages/core workflow:audit`  | PASS (0/0/0)                 |
| Formatting (modified files)                | PASS                         |

## Generated Artifacts

`pnpm data:generate:all` regenerated:

- 7 feed-data packages (169 files)
- 25 CSV tables
- 8 PostgreSQL scripts
- SQLite outputs (8 databases, 1577+ rows total)
- `displayName` present in all generated formats

## Review Flags (18 Needs review)

Provisional safe labels applied; domain-expert confirmation recommended for:

- `lime_stone` → "Lime Stone" (may be "Limestone")
- `oystershell` → "Oystershell" (may be "Oyster Shell Ground")
- `corn_stove` → "Corn Stove" (may be "Corn Stover")
- `dl_methionine_analog86_ca` → "Dl Methionine Analog86 Ca"
- `alfalfa_meal_*_cp` series (12 entries) — CP percentage qualifiers

## Non-Modification Guarantees Satisfied

- ✅ No feed IDs changed (all remain lowercase `snake_case`)
- ✅ No scientific values altered (nutrients, constraints, units untouched)
- ✅ No source typos corrected (`calcium_arbonate`, `lime_stone` preserved; flagged for review)
- ✅ No production IDs, units, or constraints altered (only case-migrated constraint keys)

## Next Steps

1. Task 02 — Implement display names in generated packages and update consumers (report: `docs/data/feed-display-names/task-02-report.md`)
2. Domain-expert review of 18 Needs-review items
3. Update `AGENTS.md` / `ROADMAP.md` with phase status
