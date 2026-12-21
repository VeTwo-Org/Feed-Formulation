# Requirements Data Audit

Date: 2026-12-19
Scope: All seven species (horse, dairy, beef, goat, sheep, rabbit, poultry)
Source: `data/` canonical source + `packages/feed-data-*` generated exports

---

## 1. Seven-Species Data Inventory

### 1.1 Horse

**Source file:** `data/horse/requirements.json`
**Generated package:** `@vetwo/feed-data-horse` (`src/requirements.ts`)
**Weight keys:** `"200"`, `"400"`, `"500"`, `"600"`, `"700"` (kg)
**Status IDs per weight:** 36 distinct status IDs (some repeated across weights):

- `adult_minimum`, `adult_average`, `adult_high`
- `growing_4m`, `growing_6m`, `growing_12m`, `growing_18m`, `growing_18m_light`, `growing_18m_moderate`, `growing_24m`, `growing_24m_light`, `growing_24m_moderate`, `growing_24m_heavy`, `growing_24m_very_heavy`
- `stallions_breeding`, `stallions_nonbreeding`
- `working_light`, `working_moderate`, `working_heavy`, `working_very_heavy`
- `pregnant_1m` ... `pregnant_11m`
- `lactating_1m` ... `lactating_6m`
  **Nutrient keys:** `ca`, `cl`, `cp`, `de`, `k`, `lys`, `mg`, `na`, `p`, `s` (10 nutrients)
  **Structure:** `{ weight: { statusId: { nutrientKey: value, ... }, ... }, ... }`
  **Values:** Per-day amounts; units resolved via `data/shared/units.json` `requirements` map.
  **Data type:** All nutrient values are `number`.

### 1.2 Dairy

**Source file:** `data/dairy/requirements.json`
**Generated package:** `@vetwo/feed-data-dairy` (`src/requirements.ts`)
**Weight keys:** Status-specific ranges (e.g. `"400"`–`"800"` for `maintenance_mature_lactating_cows`)
**Status IDs:** `maintenance_mature_lactating_cows`, `maintenance_plus_last_2_months_gestation`
**Nutrient keys:** `ne_l`, `me`, `tdn`, `cp`, `ca`, `p`, `vit_a`, `vit_d` (8 nutrients)
**Structure:** `{ statusId: { weight: { nutrientKey: value } } }` — weight key is inside status, reversed from horse.
**Values:** Per-day amounts.

### 1.3 Beef

**Source file:** `data/beef/requirements.json`
**Generated package:** `@vetwo/feed-data-beef` (`src/requirements.ts`)
**Weight keys:** Nested under group → requirements → weight entries
**Groups:** `heifer`, `steer`
**Structure:** `{ group: { requirements: [ { daily_gain: number, weight: [...], ...nutrients }, ... ] } }`
**Weight representation:** Array of weight-bound objects, not a flat weight-keyed map.
**Status IDs:** None explicit — differentiation by `daily_gain` values within each weight entry.
**Nutrient keys:** `daily_gain`, `dm`, `roughage`, `total_protein`, `digestible_protein`, `nem`, `neg`, `tdn`, `ca`, `p` (10 fields)
**Note:** Beef uses array-based structure rather than object-keyed weights. No explicit `statusId` field; weight lookup must scan arrays.

### 1.4 Goat

**Source file:** `data/goat/requirements.json`
**Generated package:** `@vetwo/feed-data-goat` (`src/requirements.ts`)
**Weight keys:** `"10"`–`"100"` under `goat_requirements` → status → weight
**Structure:** `{ goat_requirements: { statusId: { weight_kg: { nutrientKey: value } } }, additional_requirements: { ... } }`
**Status IDs (goat_requirements):** `maintenance_only`, `maintenance_plus_low_activity`, `maintenance_plus_medium_activity`, `maintenance_plus_high_activity`
**Additional sections:** `late_pregnancy` (weight → values), `growth_weight_gain` (weight → values), `milk_production_per_kg` (weight → values)
**Nutrient keys:** `tdn`, `tp`, `ca`, `p`, `dm_2_0_total`, `dm_2_0_bw`, `dm_2_4_total`, `dm_2_4_bw` (8 nutrients)
**Additional nutrient keys:** `tdn`, `ca`, `p`, `dm` (late_pregnancy), `weight_gain`, `tdn`, `ca`, `p`, `dm` (growth), `milk_production_kg`, `tdn`, `ca`, `p`, `dm` (milk)

### 1.5 Sheep

**Source file:** `data/sheep/requirements.json`
**Generated package:** `@vetwo/feed-data-sheep` (`src/requirements.ts`)
**Weight keys:** `"10"`–`"80"` under status entries
**Structure:** `{ requirements: { statusId: { weight: { nutrientKey: value } } }, concentrationsPercent: { ewes: { nutrientKey: value } } }`
**Status IDs:** `maintenance`, `flushing`, `gestation_early`, `gestation_late_singles`, `gestation_late_multiples`, `lactation_early_singles`, `lactation_early_multiples`, `lactation_mid`, `lactation_late`, `growth_lambs`, `growth_weaners`, `wool_production`
**Nutrient keys:** `dm`, `dm_percent`, `tdn`, `cp`, `ca`, `p` (6 nutrients)
**Additional structure:** `concentrationsPercent` section with nutrient concentrations (not amounts).

### 1.6 Rabbit

**Source file:** `data/rabbit/requirements.json`
**Generated package:** `@vetwo/feed-data-rabbit` (`src/requirements.ts`)
**Weight keys:** None — no weight dimension
**Structure:** `{ statusId: { nutrientKey: value } }` (flat per status)
**Status IDs:** `growth`, `maintenance`, `gestation`, `lactation`
**Nutrient keys:** `de`, `tdn`, `fiber`, `fat`, `protein`, `ca`, `p`, `na`, `cl`, `cu`, `i`, `vit_a`, `carotene`, `lysine`, `methionine` (15 nutrients)
**Note:** Rabbit has no weight-based lookup — requirements are fixed per status regardless of weight.

### 1.7 Poultry

**Source file:** `data/poultry/requirements.json`
**Generated package:** `@vetwo/feed-data-poultry` (`src/requirements.ts`)
**Content:** Empty object `{}`
**Status:** Placeholder — no requirement data exists yet.

---

## 2. Canonical Data Structure

```
RequirementsRecord:
  species: string                      // species identifier (e.g. "horse")
  weightKg: number                     // body weight in kilograms
  statusId: string                     // animal status identifier
  nutrients: Record<string, NutrientValue>
    nutrientKey: string                // original nutrient key from source
    value: number                      // requirement amount
    unit: string                       // unit symbol (from shared/units.json requirements map)
    basis?: "asFed" | "DM"             // optional reporting basis metadata
  source: { file: string; dataVersion?: string }
```

**Key design decisions:**

- Species identity is explicit (not inferred from data).
- Weight is in kilograms (`number`), matching `WeightKg` from `animal-condition/types.ts`.
- Status IDs are preserved verbatim from source data.
- Nutrient keys are preserved verbatim (e.g. `cp`, `ca`, `tdn`, `ne_l`).
- Units come from `data/shared/units.json` `requirements` key, not hardcoded.
- Missing nutrients are **absent**, not zero-filled.
- No interpolation or nearest-weight selection (see section 8).

### Species-specific structural notes for the provider:

| Species | Weight location                          | Status location                    | Nutrient value location            |
| ------- | ---------------------------------------- | ---------------------------------- | ---------------------------------- |
| horse   | Top-level key (`"200"`)                  | Under weight (`statusId`)          | Under status (`{nutrient: value}`) |
| dairy   | Under status (`"400"`–`"800"`)           | Top-level key                      | Under weight (`{nutrient: value}`) |
| beef    | Array entries under group → requirements | None (daily_gain differentiates)   | Array entry fields                 |
| goat    | Under status → `weight_kg` key           | Under `goat_requirements` → status | Under weight                       |
| sheep   | Under status → `weight` key              | Under `requirements` → status      | Under weight                       |
| rabbit  | None (no weight)                         | Top-level key                      | Directly under status              |
| poultry | None (empty)                             | None                               | None                               |

---

## 3. Status and Weight Coverage

### 3.1 Weight keys by species

| Species | Weight keys                | Min    | Max     |
| ------- | -------------------------- | ------ | ------- |
| horse   | 200, 400, 500, 600, 700    | 200 kg | 700 kg  |
| dairy   | 400–800 (status-dependent) | 400 kg | 800 kg  |
| beef    | 100–500+ (array entries)   | 100 kg | 500+ kg |
| goat    | 10–100 kg                  | 10 kg  | 100 kg  |
| sheep   | 10–80 kg                   | 10 kg  | 80 kg   |
| rabbit  | None                       | N/A    | N/A     |
| poultry | None                       | N/A    | N/A     |

### 3.2 Missing weight behavior

For exact weight matches, the provider returns the record at that weight key.

For weights not exactly matching any available key:

- Below smallest key: `WEIGHT_NOT_FOUND`
- Above largest key: `WEIGHT_NOT_FOUND`
- Fractional weights (e.g. 250 kg when only 200/400 exist): `WEIGHT_NOT_FOUND`
- Nearest-weight selection and interpolation: **not implemented** (see section 8)

### 3.3 Status coverage by species

Horse has the most complete coverage with 36 statuses across 5 weight tiers. Dairy has 2 statuses. Beef uses daily_gain differentiation instead of status IDs. Goat has 4 maintenance statuses plus 3 additional requirement sections. Sheep has 12 statuses. Rabbit has 4 statuses with no weight dimension. Poultry has none.

---

## 4. Nutrient and Unit Inventory

### 4.1 Nutrient keys by species

| Species | Nutrient keys                                                                           |
| ------- | --------------------------------------------------------------------------------------- |
| horse   | ca, cl, cp, de, k, lys, mg, na, p, s                                                    |
| dairy   | ne_l, me, tdn, cp, ca, p, vit_a, vit_d                                                  |
| beef    | daily_gain, dm, roughage, total_protein, digestible_protein, nem, neg, tdn, ca, p       |
| goat    | tdn, tp, ca, p, dm_2_0_total, dm_2_0_bw, dm_2_4_total, dm_2_4_bw                        |
| sheep   | dm, dm_percent, tdn, cp, ca, p                                                          |
| rabbit  | de, tdn, fiber, fat, protein, ca, p, na, cl, cu, i, vit_a, carotene, lysine, methionine |
| poultry | (none — empty)                                                                          |

### 4.2 Unit declarations

Units are declared in `data/shared/units.json` under the `requirements` key. The requirements JSON data does **not** contain per-nutrient unit declarations — units are resolved externally via the shared unit map. This means:

- The provider must load units from `shared/units.json` requirements section.
- No per-record unit field exists in source data.
- Missing `requirementsUnits` declaration → `INVALID_REQUIREMENTS_DATA` error.

### 4.3 Basis tags

No source data explicitly tags nutrient values as "asFed" or "DM" basis. Basis tags are metadata-only and optional in the canonical contract. When not present in source, basis is `undefined`.

---

## 5. JSON and TypeScript Differences

### JSON (source of truth)

- Located under `data/<species>/requirements.json`
- Structurally varied per species (see table in section 2)
- Parsed at runtime by `JSON.parse`
- Authoritative for all species except poultry (empty placeholder)

### TypeScript (generated)

- Located under `packages/feed-data-*/src/requirements.ts`
- Auto-generated by `scripts/data/generator/generate.ts` from JSON source
- Exports `requirements` as a TypeScript constant
- Structurally identical to JSON (same nesting, same keys)
- Consumed via static import: `import { requirements } from "@vetwo/feed-data-horse/requirements.json"` or `import { requirements } from "@vetwo/feed-data-horse"`

### Differences found

None structurally — TypeScript output is a direct transformation of JSON. The `@vetwo/feed-data-horse/requirements.json` export path is used by `horse/definitions.ts` in animal-status, confirming static JSON imports work.

---

## 6. Missing or Inconsistent Data

| Issue                              | Species | Detail                                                          |
| ---------------------------------- | ------- | --------------------------------------------------------------- |
| Empty requirements                 | poultry | `requirements.json` is `{}` — placeholder only                  |
| No weight dimension                | rabbit  | Requirements are fixed per status; weight-independent           |
| No status IDs                      | beef    | Differentiation by `daily_gain`, not status strings             |
| Array-based structure              | beef    | Requires array scanning rather than key lookup                  |
| No unit field per record           | all     | Units resolved externally from `shared/units.json`              |
| Additional sections mixed in       | goat    | `additional_requirements` coexists with `goat_requirements`     |
| Concentration section              | sheep   | `concentrationsPercent` is a separate top-level section         |
| No nutrient/unit consistency check | all     | Source data has no built-in validation of nutrient→unit mapping |

---

## 7. Scientific Ambiguities

1. **Beef weight lookup:** Beef uses array entries with weight ranges, not discrete weight keys. The provider cannot perform exact weight lookup without an owner-approved policy for which weight entry to select when an animal's weight falls between array entries.

2. **Goat additional requirements:** The `additional_requirements` section (late_pregnancy, growth_weight_gain, milk_production_per_kg) has its own weight-keyed structure separate from `goat_requirements`. How these combine with base requirements is undefined.

3. **Rabbit weight independence:** Rabbit requirements do not vary by weight. Calling `getRequirements("rabbit", 2.5, "growth")` and `getRequirements("rabbit", 5.0, "growth")` return identical values. This is by design in the source but may be scientifically questionable.

4. **No per-nutrient unit in source:** Units are external to the requirements data. If `shared/units.json` changes, all requirements interpretation changes without any change to the requirements files themselves.

---

## 8. Weight Lookup Policy

**Decision: OWNER_DECISION_REQUIRED**

For weights that do not exactly match an available weight key:

- Below smallest available key → `WEIGHT_NOT_FOUND`
- Above largest available key → `WEIGHT_NOT_FOUND`
- Fractional/intermediate weights → `WEIGHT_NOT_FOUND`

**Nearest-weight selection and interpolation are NOT implemented.**

Rationale:

- No approved scientific rule exists in the repository for interpolating nutrient requirements between weight points.
- Animal Status resolver (upstream dependency) does not perform interpolation.
- Silently interpolating could produce scientifically invalid requirements.

If the repository later establishes an interpolation policy, the provider's `getRequirements` method can be extended without changing its public API.

---

## 9. Unresolved Decisions

| Decision                                      | Owner         | Status                     |
| --------------------------------------------- | ------------- | -------------------------- |
| Weight interpolation policy                   | Product/Owner | PENDING                    |
| Beef array-entry weight selection rule        | Product/Owner | PENDING                    |
| Goat additional-requirements combination rule | Product/Owner | PENDING                    |
| Poultry requirements data source              | Product/Owner | PENDING (placeholder only) |
| Basis tag derivation rule (asFed vs DM)       | Product/Owner | PENDING                    |
