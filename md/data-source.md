# Canonical data source (`data/`)

`data/` is the single canonical source of all feed data. It is hand-edited
JSON, read-only for every generator. No generator ever writes here
(hash-verified in tests).

## Layout

```text
data/
  horse/                  ← the only species with its own feed catalog
    meta.json             ← { id, name, dataVersion }
    feeds.json            ← 41 feeds, flat nutrient records
    feed-constraints.json ← solver constraints + messages + numeric limits
    requirements.json     ← requirements by body weight → condition
    mineral-requirements.json
    minerals-limits.json
    horse-unit.json       ← species unit tables
    consumption.json
    dry-matter-basis.json
  dairy/
    meta.json, requirements.json, milk-production.json, lactation.json,
    dry-matter-intake.json, feed-constraints.json, dairy-unit.json
  beef/
    meta.json, requirements.json (heifer + steer, never flattened),
    feed-constraints.json, beef-unit.json
  goat/ | sheep/ | rabbit/
    meta.json, requirements.json, feed-constraints.json, <species>-unit.json
  poultry/
    meta.json, feeds.json (explicit {}), feed-constraints.json,
    requirements.json (explicit {}), poultry-unit.json (explicit {})
  shared/
    feeds.json            ← general catalog, 66 feeds
    units.json            ← 7 global unit sections
    feed-units.json       ← feed composition units (2 groups)
  README.md               ← source-model notes (read first when editing data)
  UNITS-OWNERSHIP.md      ← unit ownership model
  transformation-map.json ← provenance log of curation steps
```

## Test fixtures (not canonical data)

`scripts/data/fixtures/mock-data/` mirrors this tree with synthetic,
shape-conformant values for exercising the whole pipeline. It is never
canonical data and never read by a production run; every species meta
file carries `"mock": true` and `mode: production` rejects flagged
sources outright. See `scripts/data/fixtures/README.md`. `data/` itself
must never contain mock markers.

## `meta.json` contract

Every species directory has one: `{ "id", "name", "dataVersion" }`.
`dataVersion` stamps every generated manifest. Shared data has no meta
file; it uses the documented starting revision `SHARED_DATA_VERSION`
(`scripts/data/generator/species.ts`, bump when shared sources change).

## Conventions (load-bearing, do not "fix" these)

- **Feed ids are `Word_Word`.** Full rules, collision table and the
  `_Horse` suffix live in `md/feed-names.md`.
- **Empty `{}` is data, not missing data.** Poultry `requirements.json`
  and `feeds.json` are explicitly `{}` — preserved as present-but-empty
  exports, never fabricated, never back-filled from other species.
- **Beef stays nested.** `requirements.json` has exactly `heifer` + `steer`
  subtrees; flattening them would destroy the subtype distinction every
  downstream target preserves (columns, CSV `subtype`, SQL `subtype`).
- **Empty constraint entries are data.** Non-horse `feed-constraints.json`
  files map feed ids to `{}` — meaning "no constraint declared". Only
  horse declares solver/limit content.
- **`[min, max]` arrays are ranges.** Iodine `[0.1, 0.6]`, forage
  `[1.5, 1.75]` — every target splits or joins them the same way
  (SQL `_min`/`_max` columns, CSV `;`-join).
- **Filenames are contractual.** Per-species unit files are
  `<species>-unit.json`; requirements split into `requirements.json`,
  `mineral-requirements.json` vs `minerals-limits.json`,
  `feed-constraints.json`; shared `feed-units.json` is distinct from
  `units.json`. The adapters address these names directly.
- **Feed-id overlap policy.** A shared/species feed-id overlap with
  _different_ values fails generation naming both locations; identical
  values are fine. (Currently the catalogs are disjoint: 66 shared + 41
  horse, zero overlap.)

## Editing data

1. Edit the JSON under `data/<species>/` or `data/shared/`.
2. Bump the species `dataVersion` in its `meta.json`
   (or `SHARED_DATA_VERSION` for shared files).
3. Run `pnpm data:generate:all`, then `pnpm data:test`.
4. If units move sections, update `data/UNITS-OWNERSHIP.md`.
