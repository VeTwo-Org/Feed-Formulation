# Species feed catalogs (`feedCatalog` export)

Every species package exposes an explicit, automatically extracted feed
catalog: its effective feeds as static `{id, name}` records.

```json
{
  "species": "dairy",
  "feeds": [
    { "id": "Yellow_Corn", "name": "Yellow_Corn" },
    { "id": "Urea", "name": "Urea" }
  ]
}
```

The artifact carries membership only — no nutrition, no market values.

## How it is built (nothing manually duplicated)

```text
data/<species>/*  →  species feed extraction (effective feeds)
        ↓  generic generator (merge.ts: effectiveFeedCatalog)
horse-data, dairy-data, beef-data, goat-data,
sheep-data, rabbit-data, poultry-data
```

- `effectiveFeedIds` resolves each species' feed ids (own table, shared
  catalog, or poultry's explicit `{}`).
- `effectiveFeedCatalog` emits `{species, feeds: [{id, name}]}` sorted by
  id. `name` equals the canonical id: the source carries no separate
  display names, so no second naming scheme is invented.
- The export is declared per adapter (`feedCatalog`, `derived:feeds`)
  and rides the normal manifest/index/twin flow: `feedCatalog.json`
  twin, manifest-listed, provenance `derived:feeds` + embedded shared
  feeds where applicable.

## Per-species contents

| Species                          |                         Feeds |
| -------------------------------- | ----------------------------: |
| horse                            |                            41 |
| dairy, beef, goat, sheep, rabbit |                       66 each |
| poultry                          | 0 (present-but-empty catalog) |

Shared materials keep the same canonical id in every catalog
(`Millet` vs horse's distinct `Millet_Horse` record stay separate).

## Other formats (no duplication, mapped — not copied)

- **SQL/SQLite:** the catalog membership is exactly `species_feeds`
  (asserted row-for-row in `gen-feedcatalog.test.ts`).
- **CSV:** per-species feed tables exist where the source has them.
  No extra CSVs.
- **JSON:** the catalog is always a pure `{id, name}` list and a static
  TypeScript export (`feedCatalog`), participating in the normal
  manifest/provenance flow like any other dataset.

## Tests

`scripts/data/gen-feedcatalog.test.ts` (6 tests): exact completeness per
species (catalog ids == effective feed ids), independence, static shape
(`{id, name}` only), manifest/provenance flow,
SQL-membership equivalence, determinism.
