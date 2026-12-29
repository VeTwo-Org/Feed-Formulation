# Task 02 — Feed Display Name Implementation Report

**Phase:** Feed Display Name Standardization
**Status:** SUCCESS
**Date:** 2026-12-24

## Summary

Implemented `displayName` propagation through the generator, rebuilt all 7 feed-data packages, and verified all tests pass. Display names are present in generated JSON, SQLite, CSV, and SQL outputs.

## Implementation

### Generator Changes (`scripts/data/generator/`)

**`merge.ts`**:

- `FeedCatalogFeed` interface extended with `readonly displayName: string`
- `buildDisplayNameLookup(model)` builds a Map from feed ID → displayName
- `effectiveFeedCatalog()` returns feeds with `{ id, name, displayName }`

**`validate.ts`**:

- `displayName` validated only when `exportName === "feeds"`
- Rules: non-empty string, no leading/trailing whitespace
- Constraint entries not validated for `displayName` (scoped to feeds)

### Build Pipeline

```
data/shared/feeds.json + data/horse/feeds.json
        ↓
pnpm data:generate:all
        ↓
scripts/data/generator/generate.ts
        ↓
packages/feed-data-{species}/feeds.json (with displayName)
packages/feed-data-{species}/feedCatalog.json (with displayName)
generated/sqlite/*.sqlite (displayName column)
generated/sql/*.sql (displayName in INSERTs)
generated/csv/*/feeds.csv (displayName column)
        ↓
pnpm --dir packages/feed-data-{species} run build
        ↓
packages/feed-data-{species}/dist/index.js + index.d.ts
```

## Verification

| Check                                      | Result                                                |
| ------------------------------------------ | ----------------------------------------------------- |
| `pnpm data:generate:all`                   | 7 packages, 169 files, 25 CSVs, 8 SQL scripts, SQLite |
| `pnpm data:validate`                       | PASS (7 species)                                      |
| `pnpm data:check`                          | PASS (packages synchronized)                          |
| `pnpm data:test`                           | 317/317 pass                                          |
| `pnpm --dir packages/core run check-types` | PASS                                                  |
| `pnpm --dir packages/core run test`        | 1038/1038 pass                                        |
| `pnpm --dir packages/core workflow:audit`  | PASS (0/0/0)                                          |

## Test Coverage (`gen-display-names.test.ts`)

12 tests covering:

1. All 107 feeds have non-empty displayName
2. Shared feeds (66) all have displayName
3. Horse feeds (41) all have displayName
4. Generated feeds.json includes displayName
5. feedCatalog entries have displayName
6. SQLite feeds table has displayName column
7. SQLite insert statements include displayName
8. Generated feeds.json includes displayName alongside existing fields
9. feedCatalog entries have displayName
10. Scientific values preserved (no nutrient/constraint changes)
11. Deterministic generation (byte-identical)
12. Lookalike separation (shared vs horse suffixed feeds)

## Data Integrity

- 107 feed IDs preserved (lowercase `snake_case`)
- 437 constraint keys migrated to lowercase (case-only change)
- 371 species feed junction records intact
- No nutrient values, units, or constraint logic altered
- No source typos corrected (`calcium_arbonate`, `lime_stone` preserved; flagged for display-name review)

## Generated Format Verification

- **JSON**: `packages/feed-data-{species}/feeds.json` — feeds have `displayName`
- **Catalog**: `packages/feed-data-{species}/feedCatalog.json` — entries have `{ id, name, displayName }`
- **SQLite**: `generated/sqlite/*.sqlite` — `feeds` table has `displayName` column
- **SQL**: `generated/sql/*.sql` — INSERT statements include `displayName`
- **CSV**: `generated/csv/*/feeds.csv` — `displayName` column present

## Blocking Issues Resolved

1. **Constraint key case mismatch**: Constraints referenced old Capitalized IDs; migrated all 437 to lowercase
2. **Mock fixtures missing displayName**: Added to shared (4) and horse (2) mock feeds
3. **Test expectations**: Updated 5 test files to expect `displayName` in feed catalogs
4. **Core feed ID references**: Updated 3 core files (horse.ts, func.ts, Engine.test.ts) to lowercase IDs

## Next Steps

1. Domain-expert review of 18 Needs-review display names
2. Update `AGENTS.md` / `ROADMAP.md` with phase status
3. Optional: add display-name examples to documentation
