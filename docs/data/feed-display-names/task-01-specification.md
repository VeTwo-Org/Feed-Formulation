# Task 01 — Feed Display Name Specification

**Phase:** Feed Display Name Standardization
**Status:** COMPLETE
**Date:** 2026-12-24

## Purpose

Provide human-readable display names for 107 canonical feed materials while preserving all existing IDs, scientific values, constraints, and units. Display names are presentation-layer metadata only; they do not affect formulation logic, constraint resolution, or data model outputs.

## Data Model

### Feed Record Extension

Each feed entry in `data/shared/feeds.json` and `data/horse/feeds.json` gains a `displayName` field:

```json
{
  "alfalfa_hay": {
    "dm": 88,
    "de": 2.1,
    "cp": 17,
    "displayName": "Alfalfa Hay",
    "type": "roughage"
  }
}
```

- `displayName`: non-empty string, no leading/trailing whitespace
- Existing fields (`dm`, `de`, `cp`, `lys`, `ee`, `cf`, `ca`, `p`, `type`) unchanged
- Feed IDs (object keys) unchanged

### Generated Package Propagation

The generator (`scripts/data/generator/merge.ts`) propagates `displayName` to:

- `packages/feed-data-{species}/feeds.json` — feed records with `displayName`
- `packages/feed-data-{species}/feedCatalog.json` — catalog entries with `{ id, name, displayName }`
- `generated/sqlite/*.sqlite` — `feeds.displayName` column
- `generated/sql/*.sql` — INSERT statements include `displayName`
- `generated/csv/*/feeds.csv` — `displayName` column

### Validation Rules (`scripts/data/generator/validate.ts`)

`displayName` is validated only for `exportName === "feeds"`:

1. Must be a non-empty string
2. Must not have leading or trailing whitespace
3. Constraint entries (`feedConstraints`) are NOT validated for `displayName` (they are not feeds)

This scoping prevents over-broad validation of constraint keys.

## Mapping Rules

1. **Default**: Convert `snake_case` to Title Case (capitalize each word)
2. **Preserve qualifiers**: Keep numbers and specifiers in display name (e.g., `corn_gluten_meal60` → `Corn Gluten Meal 60`)
3. **Flag review items**: Suspected typos, ambiguous compounds, or spec-grade qualifiers get `Needs review` status with safe provisional labels
4. **No fabrication**: Display names derived from IDs; no external data sources

## Review Status Classification

- **Ready**: Direct Title Case conversion, unambiguous
- **Needs review**: Suspected typo, ambiguous term, or domain-expert qualifier

Provisional labels are applied for Needs-review items to satisfy the non-empty string validation requirement.

## Success Criteria

1. All 107 feed entries have non-empty `displayName`
2. `pnpm data:test` passes (317/317)
3. `pnpm data:validate` passes (7 species)
4. `pnpm data:check` passes (packages synchronized)
5. Core typecheck passes
6. Core tests pass (1038/1038)
7. No IDs, values, constraints, or units altered
8. `workflow:audit` passes (0/0/0)

## Change Safety

- No scientific calculations modified
- No data sources fabricated
- No generated files manually edited (regenerated via `pnpm data:generate:all`)
- No tracing side effects introduced
- APIs and public exports preserved
