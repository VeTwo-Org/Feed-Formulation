# Formulation Engine — Feed Source Mapping (Phase 02)

## Verified source field evidence

### Feed records — `data/horse/feeds.json` (41 records)

Each record keyed by canonical snake_case feedId. Fields:

| Field                | Type                 | Unit      | Basis  | Notes                                    |
| -------------------- | -------------------- | --------- | ------ | ---------------------------------------- |
| `cp`                 | `number`             | `%`       | as-fed | Crude protein per 100 as-fed weight      |
| `de`                 | `number`             | `Mcal/kg` | as-fed | Digestible energy per kg as-fed          |
| `dm`                 | `number`             | `%`       | as-fed | Dry matter as % of as-fed weight         |
| `type`               | `string \| string[]` | —         | —      | Classification field (single or array)   |
| `displayName`        | `string`             | —         | —      | Human-readable, informational only       |
| `ca, cf, ee, lys, p` | `number`             | `%`       | as-fed | Other nutrients (not mapped in Phase 02) |

Source: `data/shared/units.json` `feed.asFed` block declares `cp: "%"`, `de: "Mcal/kg"`, `dm: "%"`.

### Generated package — `@vetwo/feed-data-horse`

| Export            | Type                                           | Contents                                    |
| ----------------- | ---------------------------------------------- | ------------------------------------------- |
| `feeds`           | Record<feedId, FeedRecord>                     | 41 feed records with typed fields           |
| `feedConstraints` | Record<feedId, constraints>                    | Per-feed maxFraction/warningFraction limits |
| `requirements`    | Record<weight, Record<statusId, requirements>> | Body-weight-keyed CP/DE daily totals        |

### Classification taxonomy (from `type` field)

| Value                | Meaning             | Example feeds                                          |
| -------------------- | ------------------- | ------------------------------------------------------ |
| `roughage`           | Forage/fiber source | alfalfa_hay_early_bloom, barley_hay, wheat_straw_horse |
| `energy`             | Energy concentrate  | barley_grain, corn_grain, oats_grain, fats_animal      |
| `protein`            | Protein supplement  | cotton_seeds, fish_menhaden, soybean_oil_meal          |
| `mineral_calcium`    | Calcium mineral     | limestone, calcium_arbonate, oystershell               |
| `mineral_phosphorus` | Phosphorus mineral  | bone_meal_horse, sodium_phosphate                      |

`dicalcium_phosphate` has array type `["mineral_phosphorus", "mineral_calcium"]` — classified as `conflicting` (two distinct recognized values).

## Unit declarations

Canonical units from `data/shared/units.json` `feed.asFed`:

| Nutrient | Unit      | Basis  |
| -------- | --------- | ------ |
| CP       | `%`       | as-fed |
| DE       | `Mcal/kg` | as-fed |
| DM       | `%`       | as-fed |

`@vetwo/feed-data-horse/feedUnits.json` declares `cp: "%"`, `de: "Mcal/Kg"`, `dm: "%"` — note `Mcal/Kg` (capital K) differs from canonical `Mcal/kg`; canonical form from `data/shared/units.json` is used in Phase 02 descriptors.

## Mapping examples (real data)

### alfalfa_hay_early_bloom

- `cp: 18` → CP: present, 18, "%", as-fed
- `de: 2.24` → DE: present, 2.24, "Mcal/kg", as-fed
- `dm: 90.5` → DM: present, 90.5, "%", as-fed
- `type: "roughage"` → classification: known, "roughage"

### limestone

- `cp: 0` → CP: present, 0, "%", as-fed (zero is legitimate)
- `de: 0` → DE: present, 0, "Mcal/kg", as-fed (zero is legitimate)
- `dm: 0` → DM: present, 0, "%", as-fed (zero is legitimate)
- `type: "mineral_calcium"` → classification: known, "mineral_calcium"

### dicalcium_phosphate

- `type: ["mineral_phosphorus", "mineral_calcium"]` → classification: conflicting
- `cp: 0, de: 0, dm: 0` → all present with zero values

## What is NOT mapped in Phase 02

- No CP/DE unit conversion (remains `%` as-fed, `Mcal/kg` as-fed).
- No DM-basis normalization (no `g/kg DM` or `Mcal/kg DM` coefficients).
- No requirement lookups (CP/DE daily totals handled in Phase 03).
- No LP coefficient construction.
- No objective policy.

## Traceability

Every `NutrientSourceDescriptor` carries:

- `fieldPath` — source field name (`cp`, `de`, `dm`)
- `unit` — original unit symbol from source
- `basis` — measurement basis (`asFed`)
- `source` — source dataset (`data/horse/feeds.json`)
- `diagnostic` — reason when status is not `present`

Every `ClassifiedFeedRecord` carries:

- `identity.sourceDataset` — `data/horse/feeds.json`
- `identity.sourceRef` — `data/horse/feeds.json`
- `classification.diagnostics` — classification status reasons
