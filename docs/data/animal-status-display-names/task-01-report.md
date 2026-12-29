# Task 01 — Animal Status Display Names: Report

**Phase:** Animal Status Display Names
**Task:** 01 — Audit and Naming Specification
**Status:** SUCCESS (audit-only; no production data or runtime behavior modified)
**Date:** 2026-12-24

## Result

Audit complete. **67 explicit canonical status IDs** across five species are mapped
exactly once within their actual scope, with proposed display names. Beef (0) and
Poultry (0) contribute no explicit status IDs and are documented explicitly. 65
entries are `Ready`; 2 are `Needs review` (listed with rationale). No canonical data,
status IDs, scientific values, formulas, units, constraints, generated packages,
application code, or public APIs were modified. No generation was run. No feed
material names or their pending reviews were touched.

## Verified Counts and Mapping Coverage by Species

Source of truth: generated `packages/feed-data-{species}/requirements.json`.

| Species   | Scope                                                     | Explicit status IDs | Mapped | Ready  | Needs review | Notes                                                                     |
| --------- | --------------------------------------------------------- | ------------------- | ------ | ------ | ------------ | ------------------------------------------------------------------------- |
| Horse     | resolver + requirements.json                              | 37                  | 37     | 37     | 0            | IDs agree with legacy `animal-condition/types.ts` and `horse/resolver.ts` |
| Rabbit    | `.gestation/.growth/.lactation/.maintenance`              | 4                   | 4      | 4      | 0            | top-level categories                                                      |
| Goat      | `.goat_requirements` (4) + `.additional_requirements` (3) | 7                   | 7      | 6      | 1            | `milk_production_per_kg` Needs review                                     |
| Sheep     | `.requirements`                                           | 17                  | 17     | 17     | 0            | `.concentrationsPercent` repeats 6 as a view (not additional)             |
| Dairy     | top-level                                                 | 2                   | 2      | 1      | 1            | `maintenance_plus_last_2_months_gestation` Needs review                   |
| Beef      | `.heifer/.steer`                                          | 0                   | 0      | 0      | 0            | no explicit IDs; numeric class indices are array entries by `daily_gain`  |
| Poultry   | requirements.json                                         | 0                   | 0      | 0      | 0            | empty `{}`                                                                |
| **Total** |                                                           | **67**              | **67** | **65** | **2**        | 5 species contribute                                                      |

Coverage check: every selectable canonical status appears exactly once in
`task-01-mapping.md` within its scope. Internal-only keys (Goat modifiers/buckets,
Sheep `concentrationsPercent`, Beef categories/weights/class indices) are excluded
with reasons in the mapping file.

## Canonical Storage Recommendation

- Add `displayName` as **additive metadata** on each authoritative status record in
  species source data (or a parallel metadata map keyed by `statusId` if records must
  stay byte-identical). The canonical `statusId` remains the key.
- Propagate through the official generator (Task 02), scoped to status exports
  (analogous to feed `displayName` scoping to `exportName === "feeds"`); never
  hand-edit generated files.
- Keep all calculation-key IDs untouched; `displayName` is presentation metadata only.
- A generic `unknown` definition currently permits carrying `displayName` without a
  result-contract change; explicit typing is recommended in Task 02.

## Duplicate or Ambiguous Labels and Review Decisions Needed

- Within a species selection scope: no two proposed `displayName` values are
  byte-identical (verified by construction).
- Cross-species identical labels are allowed without merging (e.g., "Maintenance" for
  Rabbit and Sheep are separate per-species records).
- Sheep `.concentrationsPercent` repeats 6 IDs as a view — map once under
  `.requirements`, note the duplicate view.
- **Needs review (2):**
  1. Goat `milk_production_per_kg` → "Milk Production (per kg)" — `_per_kg` unit scope
     ambiguous (per kg body weight vs per kg milk). Domain-expert confirmation needed.
  2. Dairy `maintenance_plus_last_2_months_gestation` → "Maintenance (Last 2 Months of
     Gestation)" — confirm the 2-month window interpretation (inclusive/exclusive;
     whether "plus" implies an added supplement).

All other 65 entries are `Ready`.

## Read-Only Verification Methods and Results

- Enumerated IDs via `jq` over each `requirements.json`.
- Horse count (37) cross-checked against legacy `animal-condition/types.ts` unions and
  `horse/resolver.ts` — consistent.
- Rabbit = 4; Goat = 4 + 3 = 7; Sheep = 17 (with 6-view duplicate);
  Dairy = 2; Beef = 0 explicit (categories + numeric entries); Poultry = 0 (empty).
- Confirmed no existing `displayName`/`name` fields in status data.
- Confirmed all IDs are lowercase `snake_case` (no casing violations).
- Confirmed only Horse has a resolver; other species are definitions-only.
- Confirmed no files modified and no generation run.

## Task 02 Prerequisites and Affected Files

**Prerequisites:** Domain-expert confirmation of the 2 `Needs review` labels; decision
on storage shape (additive field vs parallel map); decision on Beef/Poultry UI scope
(no statuses).

**Affected files (not modified in Task 01):**

- `packages/core/calc/animal-status/**` — types/schemas if additive field adopted;
  `horse/definitions.ts`, `horse/index.ts`.
- `scripts/data/generator/merge.ts`, `validate.ts` — scoped to statuses.
- Generated packages/outputs — regenerated via `pnpm data:generate:all`.
- UI/GuidedFeed selection surfaces — none currently read status display names (verify).

**Do not (Task 02 guardrails):** rename calculation keys; alter scientific values,
units, or constraints; change feed material names or resolve their pending reviews;
commit/merge/push.

## Confirmation

- Production data and calculation behavior remain unchanged (audit-only).
- All names requiring review are listed above (2).
- Mapping covers all verified selectable statuses (67/67).
