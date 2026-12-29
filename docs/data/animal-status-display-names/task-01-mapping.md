# Task 01 — Animal Status Display Names: Mapping

**Phase:** Animal Status Display Names
**Task:** 01 — Audit and Naming Specification
**Status:** COMPLETE (audit-only; no production data or runtime behavior modified)
**Date:** 2026-12-24

## Scope and Method

This is an **audit-only** mapping. Canonical status IDs are read from the authoritative
generated `requirements.json` files under `packages/feed-data-{species}/`. No feed
material names or their pending reviews were touched. No generation was run. No
production data, schemas, formulas, units, constraints, or APIs were modified.

The canonical ID remains the lookup/selection/validation/calculation key. `displayName`
is a proposed human-readable label, independent of the ID. The UI should eventually
render the label and submit the canonical ID.

## Totals

| Species   | Scope                                                                   | Explicit status IDs mapped | Notes                                                                                          |
| --------- | ----------------------------------------------------------------------- | -------------------------- | ---------------------------------------------------------------------------------------------- |
| Horse     | Resolver + `requirements.json`                                          | 37                         | Full calculation rules; IDs agree between legacy `animal-condition` types and definitions      |
| Rabbit    | `requirements.json` (`.gestation/.growth/.lactation/.maintenance`)      | 4                          | Top-level categories; each maps to a nutrient map                                              |
| Goat      | `requirements.json` (`.goat_requirements` + `.additional_requirements`) | 7                          | 4 maintenance + 3 additional                                                                   |
| Sheep     | `requirements.json` (`.requirements`)                                   | 17                         | `.concentrationsPercent` is a duplicate view of 6 IDs (not additional)                         |
| Dairy     | `requirements.json` (top-level)                                         | 2                          | Weight-keyed 400–800 kg                                                                        |
| Beef      | `requirements.json` (`.heifer/.steer`)                                  | 0                          | No explicit status IDs; numeric class indices are array entries differentiated by `daily_gain` |
| Poultry   | `requirements.json`                                                     | 0                          | Empty `{}`                                                                                     |
| **Total** |                                                                         | **67**                     | 5 species contribute statuses                                                                  |

Review status: **65 Ready**, **2 Needs review** (both listed below with rationale).

## Naming Format Used

- Base concept first, qualifiers after.
- Single qualifier in parentheses: `Base (Qualifier)`.
- Multiple qualifiers comma-separated after a parenthesized group: `Base (Group, Qualifier)`.
- No mandatory prefix; natural English Title Case; no units/ranges added beyond what the ID/source encodes (the month/`m` and `2 months` concepts are present in the source).

---

## Horse — 37 statuses

Source: `packages/feed-data-horse/requirements.json` (flattened via
`packages/core/calc/animal-status/horse/definitions.ts`); IDs also defined in
`packages/core/calc/animal-condition/types.ts` and `packages/core/calc/animal-status/horse/resolver.ts`.

### Growing (11)

| Canonical ID             | Proposed displayName                 | Source record                                 | Existing label | Qualifier rationale                             | Review |
| ------------------------ | ------------------------------------ | --------------------------------------------- | -------------- | ----------------------------------------------- | ------ |
| `growing_4m`             | Growing (4 Months)                   | requirements.json → any weight → `growing_4m` | none           | Age ≤ 4 months (shared minimum formulation age) | Ready  |
| `growing_6m`             | Growing (6 Months)                   | requirements.json → `growing_6m`              | none           | Age ≤ 6 months                                  | Ready  |
| `growing_12m`            | Growing (12 Months)                  | requirements.json → `growing_12m`             | none           | Age ≤ 12 months                                 | Ready  |
| `growing_18m`            | Growing (18 Months)                  | requirements.json → `growing_18m`             | none           | Age 13–18 months, no work-intensity qualifier   | Ready  |
| `growing_18m_light`      | Growing (18 Months, Light Work)      | requirements.json → `growing_18m_light`       | none           | Age 13–18 months + light work                   | Ready  |
| `growing_18m_moderate`   | Growing (18 Months, Moderate Work)   | requirements.json → `growing_18m_moderate`    | none           | Age 13–18 months + moderate work                | Ready  |
| `growing_24m`            | Growing (24 Months)                  | requirements.json → `growing_24m`             | none           | Age exactly 24 months, no work qualifier        | Ready  |
| `growing_24m_light`      | Growing (24 Months, Light Work)      | requirements.json → `growing_24m_light`       | none           | Age 19–24 months + light work                   | Ready  |
| `growing_24m_moderate`   | Growing (24 Months, Moderate Work)   | requirements.json → `growing_24m_moderate`    | none           | Age 19–24 months + moderate work                | Ready  |
| `growing_24m_heavy`      | Growing (24 Months, Heavy Work)      | requirements.json → `growing_24m_heavy`       | none           | Age 19–24 months + heavy work                   | Ready  |
| `growing_24m_very_heavy` | Growing (24 Months, Very Heavy Work) | requirements.json → `growing_24m_very_heavy`  | none           | Age 19–24 months + very heavy work              | Ready  |

### Working (4)

| Canonical ID         | Proposed displayName | Source record                            | Existing label | Qualifier rationale                     | Review |
| -------------------- | -------------------- | ---------------------------------------- | -------------- | --------------------------------------- | ------ |
| `working_light`      | Working (Light)      | requirements.json → `working_light`      | none           | Adult worker, light work intensity      | Ready  |
| `working_moderate`   | Working (Moderate)   | requirements.json → `working_moderate`   | none           | Adult worker, moderate work intensity   | Ready  |
| `working_heavy`      | Working (Heavy)      | requirements.json → `working_heavy`      | none           | Adult worker, heavy work intensity      | Ready  |
| `working_very_heavy` | Working (Very Heavy) | requirements.json → `working_very_heavy` | none           | Adult worker, very heavy work intensity | Ready  |

### Maintained (3)

| Canonical ID    | Proposed displayName        | Source record                       | Existing label | Qualifier rationale              | Review |
| --------------- | --------------------------- | ----------------------------------- | -------------- | -------------------------------- | ------ |
| `adult_minimum` | Adult (Minimum Maintenance) | requirements.json → `adult_minimum` | none           | Adult, minimum maintenance level | Ready  |
| `adult_average` | Adult (Average Maintenance) | requirements.json → `adult_average` | none           | Adult, average maintenance level | Ready  |
| `adult_high`    | Adult (High Maintenance)    | requirements.json → `adult_high`    | none           | Adult, high maintenance level    | Ready  |

### Stallions (2)

| Canonical ID            | Proposed displayName    | Source record                               | Existing label | Qualifier rationale      | Review |
| ----------------------- | ----------------------- | ------------------------------------------- | -------------- | ------------------------ | ------ |
| `stallions_nonbreeding` | Stallion (Non-Breeding) | requirements.json → `stallions_nonbreeding` | none           | Adult male, non-breeding | Ready  |
| `stallions_breeding`    | Stallion (Breeding)     | requirements.json → `stallions_breeding`    | none           | Adult male, breeding     | Ready  |

### Pregnant (11)

| Canonical ID   | Proposed displayName | Source record                      | Existing label | Qualifier rationale    | Review |
| -------------- | -------------------- | ---------------------------------- | -------------- | ---------------------- | ------ |
| `pregnant_1m`  | Pregnant (1 Month)   | requirements.json → `pregnant_1m`  | none           | 1 month of pregnancy   | Ready  |
| `pregnant_2m`  | Pregnant (2 Months)  | requirements.json → `pregnant_2m`  | none           | 2 months of pregnancy  | Ready  |
| `pregnant_3m`  | Pregnant (3 Months)  | requirements.json → `pregnant_3m`  | none           | 3 months of pregnancy  | Ready  |
| `pregnant_4m`  | Pregnant (4 Months)  | requirements.json → `pregnant_4m`  | none           | 4 months of pregnancy  | Ready  |
| `pregnant_5m`  | Pregnant (5 Months)  | requirements.json → `pregnant_5m`  | none           | 5 months of pregnancy  | Ready  |
| `pregnant_6m`  | Pregnant (6 Months)  | requirements.json → `pregnant_6m`  | none           | 6 months of pregnancy  | Ready  |
| `pregnant_7m`  | Pregnant (7 Months)  | requirements.json → `pregnant_7m`  | none           | 7 months of pregnancy  | Ready  |
| `pregnant_8m`  | Pregnant (8 Months)  | requirements.json → `pregnant_8m`  | none           | 8 months of pregnancy  | Ready  |
| `pregnant_9m`  | Pregnant (9 Months)  | requirements.json → `pregnant_9m`  | none           | 9 months of pregnancy  | Ready  |
| `pregnant_10m` | Pregnant (10 Months) | requirements.json → `pregnant_10m` | none           | 10 months of pregnancy | Ready  |
| `pregnant_11m` | Pregnant (11 Months) | requirements.json → `pregnant_11m` | none           | 11 months of pregnancy | Ready  |

### Lactating (6)

| Canonical ID   | Proposed displayName | Source record                      | Existing label | Qualifier rationale   | Review |
| -------------- | -------------------- | ---------------------------------- | -------------- | --------------------- | ------ |
| `lactating_1m` | Lactating (1 Month)  | requirements.json → `lactating_1m` | none           | 1 month of lactation  | Ready  |
| `lactating_2m` | Lactating (2 Months) | requirements.json → `lactating_2m` | none           | 2 months of lactation | Ready  |
| `lactating_3m` | Lactating (3 Months) | requirements.json → `lactating_3m` | none           | 3 months of lactation | Ready  |
| `lactating_4m` | Lactating (4 Months) | requirements.json → `lactating_4m` | none           | 4 months of lactation | Ready  |
| `lactating_5m` | Lactating (5 Months) | requirements.json → `lactating_5m` | none           | 5 months of lactation | Ready  |
| `lactating_6m` | Lactating (6 Months) | requirements.json → `lactating_6m` | none           | 6 months of lactation | Ready  |

---

## Rabbit — 4 statuses

Source: `packages/feed-data-rabbit/requirements.json` (top-level categories
`gestation`, `growth`, `lactation`, `maintenance`, each a nutrient map).

| Canonical ID  | Proposed displayName | Source record                     | Existing label | Qualifier rationale            | Review |
| ------------- | -------------------- | --------------------------------- | -------------- | ------------------------------ | ------ |
| `gestation`   | Gestation            | requirements.json → `gestation`   | none           | Reproductive stage             | Ready  |
| `growth`      | Growth               | requirements.json → `growth`      | none           | Production stage (growth)      | Ready  |
| `lactation`   | Lactation            | requirements.json → `lactation`   | none           | Reproductive stage (lactation) | Ready  |
| `maintenance` | Maintenance          | requirements.json → `maintenance` | none           | Maintenance                    | Ready  |

---

## Goat — 7 statuses

Source: `packages/feed-data-goat/requirements.json`.
Bucket `.goat_requirements` (maintenance by activity) and bucket `.additional_requirements`
(growth, late pregnancy, milk production). Sub-keys (weights, growth rates, fat levels,
`all_sizes`) are modifiers, not statuses.

| Canonical ID                       | Proposed displayName         | Source record                                                             | Existing label | Qualifier rationale                                                    | Review           |
| ---------------------------------- | ---------------------------- | ------------------------------------------------------------------------- | -------------- | ---------------------------------------------------------------------- | ---------------- |
| `maintenance_only`                 | Maintenance Only             | requirements.json → `.goat_requirements.maintenance_only`                 | none           | Maintenance with no activity supplement                                | Ready            |
| `maintenance_plus_low_activity`    | Maintenance, Low Activity    | requirements.json → `.goat_requirements.maintenance_plus_low_activity`    | none           | Maintenance + low activity supplement                                  | Ready            |
| `maintenance_plus_medium_activity` | Maintenance, Medium Activity | requirements.json → `.goat_requirements.maintenance_plus_medium_activity` | none           | Maintenance + medium activity supplement                               | Ready            |
| `maintenance_plus_high_activity`   | Maintenance, High Activity   | requirements.json → `.goat_requirements.maintenance_plus_high_activity`   | none           | Maintenance + high activity supplement                                 | Ready            |
| `growth_weight_gain`               | Growth (Weight Gain)         | requirements.json → `.additional_requirements.growth_weight_gain`         | none           | Growth/weight-gain stage (sub-keys: 50/100/300 g_per_day)              | Ready            |
| `late_pregnancy`                   | Late Pregnancy               | requirements.json → `.additional_requirements.late_pregnancy`             | none           | Late pregnancy (sub-key: `all_sizes`)                                  | Ready            |
| `milk_production_per_kg`           | Milk Production (per kg)     | requirements.json → `.additional_requirements.milk_production_per_kg`     | none           | Milk production stage (sub-keys: 2.5–5.0 `_fat`); unit scope ambiguous | **Needs review** |

---

## Sheep — 17 statuses

Source: `packages/feed-data-sheep/requirements.json` (`.requirements` top-level keys).
`.concentrationsPercent` is a separate view repeating 6 of these IDs — not additional
statuses; map once under `.requirements`.

| Canonical ID                    | Proposed displayName            | Source record                                                     | Existing label | Qualifier rationale                     | Review |
| ------------------------------- | ------------------------------- | ----------------------------------------------------------------- | -------------- | --------------------------------------- | ------ |
| `first_lambs_gestation_early`   | First Lambs, Gestation, Early   | requirements.json → `.requirements.first_lambs_gestation_early`   | none           | First-lamb ewes, early gestation        | Ready  |
| `first_lambs_gestation_late`    | First Lambs, Gestation, Late    | requirements.json → `.requirements.first_lambs_gestation_late`    | none           | First-lamb ewes, late gestation         | Ready  |
| `first_lambs_lactation_singles` | First Lambs, Lactation, Singles | requirements.json → `.requirements.first_lambs_lactation_singles` | none           | First-lamb ewes, lactation, single lamb | Ready  |
| `first_lambs_lactation_twins`   | First Lambs, Lactation, Twins   | requirements.json → `.requirements.first_lambs_lactation_twins`   | none           | First-lamb ewes, lactation, twin lambs  | Ready  |
| `flushing`                      | Flushing                        | requirements.json → `.requirements.flushing`                      | none           | Flushing management stage               | Ready  |
| `gestation_early`               | Gestation, Early                | requirements.json → `.requirements.gestation_early`               | none           | Early gestation                         | Ready  |
| `gestation_late_singles`        | Gestation, Late, Singles        | requirements.json → `.requirements.gestation_late_singles`        | none           | Late gestation, single lamb             | Ready  |
| `lactation_early_singles`       | Lactation, Early, Singles       | requirements.json → `.requirements.lactation_early_singles`       | none           | Early lactation, single lamb            | Ready  |
| `lactation_early_twins`         | Lactation, Early, Twins         | requirements.json → `.requirements.lactation_early_twins`         | none           | Early lactation, twin lambs             | Ready  |
| `lactation_late_singles`        | Lactation, Late, Singles        | requirements.json → `.requirements.lactation_late_singles`        | none           | Late lactation, single lamb             | Ready  |
| `lactation_late_twins`          | Lactation, Late, Twins          | requirements.json → `.requirements.lactation_late_twins`          | none           | Late lactation, twin lambs              | Ready  |
| `lambs_early_weaned_moderate`   | Lambs, Early Weaned, Moderate   | requirements.json → `.requirements.lambs_early_weaned_moderate`   | none           | Early-weaned lambs, moderate nutrition  | Ready  |
| `lambs_early_weaned_rapid`      | Lambs, Early Weaned, Rapid      | requirements.json → `.requirements.lambs_early_weaned_rapid`      | none           | Early-weaned lambs, rapid growth        | Ready  |
| `lambs_finishing`               | Lambs, Finishing                | requirements.json → `.requirements.lambs_finishing`               | none           | Finishing stage                         | Ready  |
| `maintenance`                   | Maintenance                     | requirements.json → `.requirements.maintenance`                   | none           | Maintenance                             | Ready  |
| `replacement_ewe_lambs`         | Replacement Ewe Lambs           | requirements.json → `.requirements.replacement_ewe_lambs`         | none           | Replacement ewe lambs                   | Ready  |
| `replacement_ram_lambs`         | Replacement Ram Lambs           | requirements.json → `.requirements.replacement_ram_lambs`         | none           | Replacement ram lambs                   | Ready  |

---

## Dairy — 2 statuses

Source: `packages/feed-data-dairy/requirements.json` (top-level keys; each weight-keyed 400–800 kg).

| Canonical ID                               | Proposed displayName                     | Source record                                                  | Existing label | Qualifier rationale                                                                | Review           |
| ------------------------------------------ | ---------------------------------------- | -------------------------------------------------------------- | -------------- | ---------------------------------------------------------------------------------- | ---------------- |
| `maintenance_mature_lactating_cows`        | Maintenance, Mature Lactating Cows       | requirements.json → `maintenance_mature_lactating_cows`        | none           | Mature lactating cows, maintenance                                                 | Ready            |
| `maintenance_plus_last_2_months_gestation` | Maintenance (Last 2 Months of Gestation) | requirements.json → `maintenance_plus_last_2_months_gestation` | none           | Maintenance during last 2 months of gestation; specific time-window interpretation | **Needs review** |

---

## Beef — 0 explicit status IDs

Source: `packages/feed-data-beef/requirements.json` structure:
`heifer` / `steer` → `requirements` → weight keys (`100`–`450`) → numeric class
indices (`0`–`7`). Per `docs/nutrients/requirements-data-audit.md`: _"Status IDs:
None explicit — differentiation by `daily_gain` values within each weight entry."_

- `heifer` and `steer` are **grouping categories**, not selectable statuses.
- Numeric indices (`0`–`7`) are **array entries**, differentiated by `daily_gain`,
  not status IDs.
- **No rows in this mapping.** Any UI for beef must present weight + `daily_gain`
  entries, not statuses. This is a Task 02 scope decision.

| Canonical ID | Proposed displayName | Source record | Existing label | Qualifier rationale                        | Review |
| ------------ | -------------------- | ------------- | -------------- | ------------------------------------------ | ------ |
| _(none)_     | _(none)_             | —             | —              | No explicit status IDs; array entries only | n/a    |

---

## Poultry — 0 statuses

Source: `packages/feed-data-poultry/requirements.json` is empty `{}`.

| Canonical ID | Proposed displayName | Source record | Existing label | Qualifier rationale               | Review |
| ------------ | -------------------- | ------------- | -------------- | --------------------------------- | ------ |
| _(none)_     | _(none)_             | —             | —              | Empty definitions; nothing to map | n/a    |

---

## Internal-Only Keys Excluded from the Mapping (with reasons)

These are keys present in the data but are **not** selectable canonical statuses.
They are excluded so the mapping covers selectable statuses exactly once.

### Goat modifiers (not statuses)

- Weights: `10_kg`, `20_kg`, `30_kg`, `40_kg`, `50_kg`, `60_kg`, `70_kg`, `80_kg`, `90_kg`, `100_kg`
- Growth rates: `50_g_per_day`, `100_g_per_day`, `300_g_per_day`
- Milk fat levels: `2.5_fat`, `3.0_fat`, `3.5_fat`, `4.0_fat`, `4.5_fat`, `5.0_fat`
- `all_sizes`
  Reason: modifiers applied within a status, independent selectable statuses.

### Goat bucket keys (not statuses)

- `goat_requirements`, `additional_requirements`
  Reason: grouping containers, not selectable statuses.

### Sheep view key (not a status)

- `concentrationsPercent`
  Reason: a concentration view repeating 6 of the 17 `.requirements` IDs; map the IDs once.

### Beef grouping/entry keys (not statuses)

- `heifer`, `steer`
  Reason: grouping categories (not selectable statuses).
- Weight keys `100`–`450`
  Reason: weight lookup entries, not statuses.
- Numeric class indices `0`–`7`
  Reason: array entries differentiated by `daily_gain`, not status IDs.

### Poultry

- Empty `{}` — no keys.

### Calculation keys that must remain untouched

All 67 canonical status IDs above are **calculation/lookup keys** and must not be
renamed. `displayName` is additive metadata only. In particular, the Horse IDs drive
`packages/core/calc/animal-status/horse/resolver.ts` (regexes `^pregnant_(\d+)m$`,
`^lactating_(\d+)m$`) and `packages/core/calc/animal-condition/types.ts` unions.

## Duplicate / Ambiguous Labels Within a Selection Scope

- Within a single species selection scope, no two mapped `displayName` values are
  byte-identical. Verified by construction (each ID maps to a distinct label).
- Cross-species identical labels are allowed and **do not merge records** (e.g.,
  `maintenance` appears for Rabbit and Sheep as separate per-species records).
- `concentrationsPercent` repeats 6 Sheep IDs as a view — map once, note the view.

## Review List (Needs review — 2)

1. **Goat `milk_production_per_kg`** → proposed "Milk Production (per kg)".
   The `_per_kg` unit scope is ambiguous (per kg body weight vs per kg milk). Domain
   expert confirmation needed before Task 02 finalizes the label.
2. **Dairy `maintenance_plus_last_2_months_gestation`** → proposed "Maintenance
   (Last 2 Months of Gestation)". The specific 2-month window interpretation should
   be confirmed (inclusive/exclusive, whether "plus" implies an added supplement).

All other 65 entries are `Ready`.

## Read-Only Verification Methods and Results

- Enumerated IDs via `jq` over each `packages/feed-data-{species}/requirements.json`.
- Confirmed Horse count (37) matches legacy `animal-condition/types.ts` unions and
  `horse/resolver.ts`.
- Confirmed Rabbit = 4 top-level categories; Goat = 4 + 3 = 7; Sheep = 17
  (`.requirements`) with 6-view duplicate in `.concentrationsPercent`; Dairy = 2;
  Beef = 0 explicit IDs (categories + numeric entries); Poultry = 0 (empty).
- Confirmed no existing `displayName`/`name` fields in any status data.
- Confirmed all IDs are lowercase `snake_case` (no casing violations to report).
- Confirmed only Horse has a resolver; other species are definitions-only.
- No files were modified; no generation was run.

## Task 02 Prerequisites and Affected Files

- **Canonical storage recommendation:** add `displayName` as additive metadata to each
  authoritative status record (or a parallel metadata map) in species source data,
  then propagate through the official generator to generated packages — never
  hand-edit generated files. Keep all 67 calculation-key IDs untouched.
- **Affected (Task 02, not modified here):**
  - `packages/core/calc/animal-status/**` (types/schemas if an additive field is
    adopted; `horse/definitions.ts`, `horse/index.ts`).
  - Generator: `scripts/data/generator/merge.ts`, `validate.ts` (scoped to statuses).
  - Generated packages and outputs (regenerated via `pnpm data:generate:all`).
  - UI/GuidedFeed selection surfaces (none currently read status display names —
    confirm in Task 02).
- **Do not:** rename calculation keys, alter scientific values/units/constraints, or
  change feed material names/resolve their pending reviews.
