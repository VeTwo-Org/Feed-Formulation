# Feed identifier normalization (`Word_Word`)

Every feed/material identifier in `data/` follows one convention:

```text
^[A-Z][a-z0-9]*(?:_[A-Z][a-z0-9]*)*$
```

Each word starts uppercase, remaining letters lowercase, words separated
by `_` — e.g. `corn`, `Corn Grain`, `corn-grain`, `Corn_Grain` all resolve
to `Corn_Grain`. Enforced by
`scripts/data/gen-feednames.test.ts` against the live canonical model
(shared catalog + every species' feeds and constraint keys).

## Rules applied

- Split camelCase boundaries, spaces and hyphens; capitalize each word;
  digits stay inline (`Corn_Gluten_Feed20`, `Dl_Methionine99`,
  `L_Lysine_Hcl98`).
- No nutritional values were changed; no feeds invented or removed.
- 107 raw ids → 107 canonical ids (no silent merges anywhere).

## Same name, different records: the `_Horse` rule

Seven horse records normalize onto _different_ shared records (verified
different analyses: equine vs general/ruminant metrics, e.g. shared
millet `cp 11.6` vs horse millet `cp 2.1`). Merging them would destroy
data, so the horse side carries a `_Horse` suffix:

| Shared (general) | Horse (equine, distinct) |
| ---------------- | ------------------------ |
| `Millet`         | `Millet_Horse`           |
| `Wheat_Bran`     | `Wheat_Bran_Horse`       |
| `Rice_Bran`      | `Rice_Bran_Horse`        |
| `Wheat_Straw`    | `Wheat_Straw_Horse`      |
| `Barley_Straw`   | `Barley_Straw_Horse`     |
| `Corn_Silage`    | `Corn_Silage_Horse`      |
| `Bone_Meal`      | `Bone_Meal_Horse`        |

## Intentionally distinct near-misses

These look related but are different records with different values and
stay separate (same-material merging applies only to provably identical
records — none exist across catalogs today):

- `Barley` (shared) vs `Barley_Grain` (horse)
- `Lime_Stone` (shared) vs `Limestone` (horse)
- `Cotton_Seed` (shared) vs `Cotton_Seeds` (horse)
- `Berseem_Green`/`Berseem_Hay` (shared) vs `Barseem_Green`/`Barseem_Hay`
  (horse transliteration variant)
- `Oyster_Shell_Ground` vs `Oystershell`, `Sodium_Phosphate_Dibasic` vs
  `Sodium_Phosphate`, `Calcium_Phosphate_Dibasic` vs `Dicalcium_Phosphate`
- `Calcium_Arbonate` keeps its source spelling (faithful to source; a
  typo fix would be a data correction, not normalization).

Consequence for the union `feeds` table: still 107 disjoint rows, so
`catalog_source` stays `'shared' | 'horse'` with `feed_id` as the sole
primary key.
