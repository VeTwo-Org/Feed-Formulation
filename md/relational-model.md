# Relational projection (`relational.ts`)

The shared domain mapping both database adapters consume. Defined once;
PostgreSQL renders it as SQL text, SQLite executes it into a real file.
`all` and per-species outputs share one identical schema and differ only
in row subsets (per-species = own rows + referenced shared feeds + full
shared units/feed-units + global meta, minus other species' data versions).

## Global rules

- Keys are stable domain identifiers as TEXT (lossless: `3.0_fat`, `100`,
  `55` stay strings). The only synthetic key is `option_index`
  (INTEGER, documented source-array position — see beef).
- All nutrition numbers are NUMERIC (exact decimals; `9.1` stays `9.1`).
- `[min, max]` range arrays → `<metric>_min` / `<metric>_max` NUMERIC
  pairs. Other scalar arrays (multi-valued `type` tags, unit pairs) join
  with `;`, exactly like the CSV target.
- Missing metrics are NULL. Non-finite numbers, mixed text/numeric
  columns, and unmapped nesting fail loudly with a location.
- No JSONB: every structure proved relationally mappable. JSONB remains
  the documented escape hatch for a future dataset that resists tables.

## Tables (23, 1577 rows in `all`)

| Table                         | Rows | Primary key                                            | References                             |
| ----------------------------- | ---: | ------------------------------------------------------ | -------------------------------------- |
| `species`                     |    7 | `id`                                                   | —                                      |
| `feeds`                       |  107 | `feed_id`                                              | —                                      |
| `species_feeds`               |  371 | `(species_id, feed_id)`                                | `species`, `feeds`                     |
| `feed_constraints`            |   41 | `(species_id, feed_id)`                                | `species`, `feeds`                     |
| `feed_constraint_limits`      |  104 | `(species_id, feed_id, limit_name)`                    | `species`, `feeds`, `feed_constraints` |
| `horse_requirements`          |  248 | `(species_id, body_weight_kg, condition)`              | `species`                              |
| `horse_mineral_requirements`  |   37 | `(species_id, condition)`                              | `species`                              |
| `horse_mineral_limits`        |    2 | `(species_id, mineral)`                                | `species`                              |
| `horse_consumption`           |   37 | `(species_id, condition)`                              | `species`                              |
| `horse_dry_matter_basis`      |   75 | `(species_id, basis, condition)`                       | `species`                              |
| `dairy_requirements`          |   18 | `(species_id, group_name, body_weight_kg)`             | `species`                              |
| `dairy_milk_production`       |    6 | `(species_id, fat_class)`                              | `species`                              |
| `dairy_lactation`             |    2 | `(species_id, direction)`                              | `species`                              |
| `dairy_dry_matter_intake`     |   55 | `(species_id, fcm_class, body_weight_kg)`              | `species`                              |
| `beef_requirements`           |   93 | `(species_id, subtype, body_weight_kg, option_index)`  | `species`                              |
| `goat_requirements`           |   47 | `(species_id, section_name, activity, body_weight_kg)` | `species`                              |
| `sheep_requirements`          |   56 | `(species_id, stage, body_weight_kg)`                  | `species`                              |
| `sheep_concentration_percent` |   31 | `(species_id, animal_class, stage, body_weight_kg)`    | `species`                              |
| `rabbit_requirements`         |    4 | `(species_id, stage)`                                  | `species`                              |
| `shared_units`                |  121 | `(section, subgroup, key)`                             | —                                      |
| `species_units`               |   79 | `(species_id, section, subgroup, key)`                 | `species`                              |
| `shared_feed_units`           |   23 | `(group_name, key)`                                    | —                                      |
| `meta`                        |   13 | `key`                                                  | —                                      |

Secondary indexes exist only on FK lookup columns:
`species_feeds(feed_id)`, `feed_constraints(feed_id)`,
`feed_constraint_limits(feed_id)`. (PK-leading `species_id` needs none.)

## Per-dataset mapping notes

- **`feeds`**: union of the shared catalog (66, `catalog_source='shared'`)
  and the horse catalog (41, `'horse'`) — verified disjoint at projection
  time; any value conflict on overlap would fail. `type` stays TEXT
  (`;`-joined when multi-valued). `species_feeds` = each species'
  effective merged feed list (5×66 shared + 41 horse; poultry: none).
- **`feed_constraints` / `feed_constraint_limits`**: horse only (others
  declare `{}` and produce no rows). Entry row holds solver + messages;
  one limit row per named limit (`maxFraction 0.5`, …). The single
  limit-less entry keeps its entry row.
- **`horse_mineral_limits`**: `mineral, unit, min, max, tolerancePercent`
  (calcium `g/day 20–120`, phosphorus `12–80`).
- **`beef_requirements`**: `subtype` ∈ {heifer, steer} is a real column;
  per-weight ration-option arrays flatten with `option_index`.
- **`dairy_dry_matter_intake`**: the `{fcm: {weight: value}}` matrix is
  unpivoted to `(fcm_class, body_weight_kg, intake_kg)`.
- **`sheep_concentration_percent`**: the source mixes 3-level branches
  (ewes/ewe_lambs: stage → weight) with weight-direct lamb classes —
  declared explicitly; direct rows use stage `''` so the PK stays NOT NULL.
- **`units`**: shared sections live once in `shared_units`; only
  species-specific overlay sections go to `species_units`
  (horse 3 sections, dairy 2, beef/sheep/rabbit 1, goat/poultry 0).
  One subgroup level max; `subgroup ''` = section-direct rows.
- **`meta`**: `generator`, `generator_version`,
  `relational_schema_version`, `source_root`, `species_ids`,
  `data_version:<species|shared>` — deterministic, no timestamps.
