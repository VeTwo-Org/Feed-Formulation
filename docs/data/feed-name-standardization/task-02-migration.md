# Task 02 — Canonical Feed Data Renaming to Lowercase Snake Case

**Status: SUCCESS (migration executed, regenerated, and verified).**

This task executed the approved Task 01 audit mapping. No audit was repeated and
no alternative mapping was invented. Canonical feed records, constraint values,
classifications, and scientific data were preserved; only feed/constraint
identifiers and their dependent references changed.

## 1. Approved mapping applied

The Task 01 audit is authoritative: 107 canonical feed keys, 107 unique proposed
lowercase snake_case names, zero normalized-name collisions, 66 shared keys, and
41 Horse-specific keys. The mapping was applied exactly as approved.

- `data/shared/feeds.json` — 66 keys renamed (shared across Beef, Dairy, Goat,
  Rabbit, and Sheep).
- `data/horse/feeds.json` — 41 keys renamed (Horse-only).
- `data/poultry/feeds.json` — remains empty; its 66 constraint keys were renamed
  to the shared identifiers, preserving the existing Poultry asymmetry.
- Constraint files — 437 keys renamed: 66 in each of Beef, Dairy, Goat, Poultry,
  Rabbit, and Sheep (6 × 66 = 396) and 41 in Horse (396 + 41 = 437).
- Mock fixtures — shared (4 keys), Horse feeds/constraints (2 + 2), and the five
  shared-species constraint fixtures (4 keys each) updated; Poultry has 0
  constraint-free feed records and its empty fixture catalog was preserved.
- New migration-specific test — `scripts/data/gen-feed-name-migration.test.ts`
  (5 tests): full mapping, 107/437 counts, reference closure, generated-package
  agreement, fixture updates, and lookalike separation.

### Complete applied mapping

```text
`Alfalfa_Fresh_Full_Bloom` → `alfalfa_fresh_full_bloom`
`Alfalfa_Fresh_Late_Vegetation` → `alfalfa_fresh_late_vegetation`
`Alfalfa_Hay` → `alfalfa_hay`
`Alfalfa_Hay_Early_Bloom` → `alfalfa_hay_early_bloom`
`Alfalfa_Hay_Full_Bloom` → `alfalfa_hay_full_bloom`
`Alfalfa_Hay_Midbloom` → `alfalfa_hay_midbloom`
`Animal_Tallow_Commercial` → `animal_tallow_commercial`
`Barley` → `barley`
`Barley_Grain` → `barley_grain`
`Barley_Hay` → `barley_hay`
`Barley_Straw` → `barley_straw`
`Barley_Straw_Horse` → `barley_straw_horse`
`Barseem_Green` → `barseem_green`
`Barseem_Hay` → `barseem_hay`
`Beet` → `beet`
`Berseem_Green` → `berseem_green`
`Berseem_Hay` → `berseem_hay`
`Berseem_Straw` → `berseem_straw`
`Blood_Meal_Spray_Dried` → `blood_meal_spray_dried`
`Bone_Meal` → `bone_meal`
`Bone_Meal_Horse` → `bone_meal_horse`
`Brewers_Yeast` → `brewers_yeast`
`Broad_Bean_Hulls` → `broad_bean_hulls`
`Broad_Bean_Straw` → `broad_bean_straw`
`Calcium_Arbonate` → `calcium_arbonate`
`Calcium_Phosphate_Dibasic` → `calcium_phosphate_dibasic`
`Calcium_Phosphate_Dibasic_Local` → `calcium_phosphate_dibasic_local`
`Corn` → `corn`
`Corn_Ears` → `corn_ears`
`Corn_Gluten_Feed20` → `corn_gluten_feed20`
`Corn_Gluten_Meal40` → `corn_gluten_meal40`
`Corn_Gluten_Meal60` → `corn_gluten_meal60`
`Corn_Grain` → `corn_grain`
`Corn_Oil_Refined` → `corn_oil_refined`
`Corn_Silage` → `corn_silage`
`Corn_Silage_Horse` → `corn_silage_horse`
`Corn_Stove` → `corn_stove`
`Cotton_Seed` → `cotton_seed`
`Cotton_Seed_Meal_Decorticated_Solvent` → `cotton_seed_meal_decorticated_solvent`
`Cotton_Seed_Meal_Undecorticated_Mechanical` → `cotton_seed_meal_undecorticated_mechanical`
`Cotton_Seed_Meal_Undecorticated_Solvent` → `cotton_seed_meal_undecorticated_solvent`
`Cotton_Seed_Oil` → `cotton_seed_oil`
`Cotton_Seeds` → `cotton_seeds`
`Dicalcium_Phosphate` → `dicalcium_phosphate`
`Dl_Methionine99` → `dl_methionine99`
`Dl_Methionine_Analog86_Ca` → `dl_methionine_analog86_ca`
`Fats_Animal` → `fats_animal`
`Fats_Oil_Vegetable` → `fats_oil_vegetable`
`Fish_Meal45` → `fish_meal45`
`Fish_Meal70` → `fish_meal70`
`Fish_Meal_Herring` → `fish_meal_herring`
`Fish_Meal_Low_Fat65` → `fish_meal_low_fat65`
`Fish_Menhaden` → `fish_menhaden`
`Horse_Beans` → `horse_beans`
`L_Lysine_Hcl98` → `l_lysine_hcl98`
`Lime_Stone` → `lime_stone`
`Limestone` → `limestone`
`Linseed_Flaxseed` → `linseed_flaxseed`
`Linseed_Meal` → `linseed_meal`
`Linseed_Meal_Undecorticated_Mechanical` → `linseed_meal_undecorticated_mechanical`
`Meat_And_Bone_Meal45_Low_Fat` → `meat_and_bone_meal45_low_fat`
`Meat_And_Bone_Meal50` → `meat_and_bone_meal50`
`Meat_And_Bone_Meal55` → `meat_and_bone_meal55`
`Meat_Meal50_Low_Fat` → `meat_meal50_low_fat`
`Meat_Meal55_Low_Fat` → `meat_meal55_low_fat`
`Meat_Meal60_Low_Fat` → `meat_meal60_low_fat`
`Millet` → `millet`
`Millet_Horse` → `millet_horse`
`Molasses` → `molasses`
`Oats_Grain` → `oats_grain`
`Oats_Hay` → `oats_hay`
`Oats_Straw` → `oats_straw`
`Oyster_Shell_Ground` → `oyster_shell_ground`
`Oystershell` → `oystershell`
`Peanut` → `peanut`
`Peanut_Kernel_Meal_Solvent` → `peanut_kernel_meal_solvent`
`Peanut_Oil_Meal` → `peanut_oil_meal`
`Poultry_By_Product_Meal` → `poultry_by_product_meal`
`Poultry_Fat` → `poultry_fat`
`Rice_Bran` → `rice_bran`
`Rice_Bran_Horse` → `rice_bran_horse`
`Rice_Grain` → `rice_grain`
`Rice_Husks` → `rice_husks`
`Rice_Straw` → `rice_straw`
`Safflower_Seed` → `safflower_seed`
`Skimmed_Milk_Powder` → `skimmed_milk_powder`
`Sodium_Phosphate` → `sodium_phosphate`
`Sodium_Phosphate_Dibasic` → `sodium_phosphate_dibasic`
`Sorghum_Grain` → `sorghum_grain`
`Soybean_Oil_Meal` → `soybean_oil_meal`
`Soybean_Oil_Refined` → `soybean_oil_refined`
`Soybean_Seed` → `soybean_seed`
`Soybean_Solvent_Extracted44` → `soybean_solvent_extracted44`
`Soybean_Solvent_Extracted48` → `soybean_solvent_extracted48`
`Sugar_Cane_Molasses` → `sugar_cane_molasses`
`Sunflower_Oil_Meal` → `sunflower_oil_meal`
`Sunflower_Oil_Refined` → `sunflower_oil_refined`
`Sunflower_Seed_Meal_Undecorticated_Solvent` → `sunflower_seed_meal_undecorticated_solvent`
`Urea` → `urea`
`Wheat_Bran` → `wheat_bran`
`Wheat_Bran_Horse` → `wheat_bran_horse`
`Wheat_Grain` → `wheat_grain`
`Wheat_Straw` → `wheat_straw`
`Wheat_Straw_Horse` → `wheat_straw_horse`
`Whey_Powder` → `whey_powder`
`White_Corn` → `white_corn`
`Yellow_Corn` → `yellow_corn`
```

## 2. Canonical data changes

- All 107 original records remain present, one-to-one with the approved
  standardized keys. No records were merged, split, or deleted.
- Every original record value is deep-equal to the corresponding migrated value
  (verified programmatically against the pre-migration `HEAD` copies, ignoring
  only the object key).
- Nutrient values, units, feed metadata, classifications, compositions, and
  scientific descriptions are unchanged.
- Lookalike records remain separate: the seven `_Horse` suffixed records and
  their shared lookalikes (`millet`/`millet_horse`, `wheat_bran`/`wheat_bran_horse`,
  `rice_bran`/`rice_bran_horse`, `wheat_straw`/`wheat_straw_horse`,
  `barley_straw`/`barley_straw_horse`, `corn_silage`/`corn_silage_horse`,
  `bone_meal`/`bone_meal_horse`) plus `barley`/`barley_grain`,
  `lime_stone`/`limestone`, and `cotton_seed`/`cotton_seeds`.
- Poultry’s empty feed catalog is preserved; its 66 constraints reference the
  shared renamed identifiers. Cross-species sharing (66 shared keys across five
  species) is preserved.

### Required metadata correction

`data/horse/meta.json` did not declare `diet-proportion` in `requiredDatasets`,
but the dataset exists and the generator contract requires it. This omission
caused canonical validation and generation tests to fail. The minimal metadata
entry `"diet-proportion"` was added. No feed, constraint, requirement, or
scientific value was changed by this correction.

## 3. Dependent references and tests updated

- Core hard-coded identifiers: `packages/core/calc/forceDynamicFormulation.ts`,
  `packages/core/calc/horse/funcs/func.ts`, `packages/core/calc/horse/horse.ts`,
  `packages/core/calc/solver/vars.ts`, `packages/core/calc/types/Solver.types.ts`,
  and `packages/core/calc/global/general_Functions.ts` comments/lookups.
- Core tests/fixtures: `packages/core/test/Engine.test.ts` and the data-fixture
  set under `scripts/data/fixtures/mock-data/`.
- Generator/validator tests: `scripts/data/gen-feednames.test.ts`,
  `gen-engine.test.ts`, `gen-consumer.test.ts` (via rebuilt dist),
  `gen-csv/postgres/sqlite/relational/crossformat` assertions, integration,
  model, generation, feed-catalog, feed-constraints, schema, validate, organize,
  and forensics tests. Obsolete case-variant duplicates were corrected in
  `gen-engine.test.ts` so the case-insensitive duplicate check still exercises
  two distinct keys (`corn` / `Corn`).
- Application paths: `lib/species.ts` contains only display labels
  (“Corn/soy base diets”, “Limestone and calcium sources”), not identifiers, so
  they were intentionally not renamed. No other application hard-coded feed IDs
  were found.
- Documentation identifiers/examples were updated; the Task 01 audit retains the
  historical original→new mapping as its authoritative record.

## 4. Regeneration

Official pipeline only — no generated artifact was hand-edited:

```bash
pnpm data:generate:all
```

Results:

- 7 species packages / 169 generated files.
- 25 CSV tables under `generated/csv` (the six per-species `feed-constraints.csv`
  targets are skipped by the existing generator because they have no data rows;
  this is pre-existing generator behavior, not a migration artifact).
- 8 PostgreSQL scripts under `generated/sql` (`all.sql` + 7 species, 23 tables,
  1577 rows in `all.sql`).
- 8 SQLite databases under `generated/sqlite` (23 tables each; `all.sqlite`
  1577 rows).

Generated package inventory after regeneration:

| Package                    |   Feeds | Constraints |
| -------------------------- | ------: | ----------: |
| `feed-data-beef`           |      66 |          66 |
| `feed-data-dairy`          |      66 |          66 |
| `feed-data-goat`           |      66 |          66 |
| `feed-data-horse`          |      41 |          41 |
| `feed-data-poultry`        |       0 |          66 |
| `feed-data-rabbit`         |      66 |          66 |
| `feed-data-sheep`          |      66 |          66 |
| **Species feed instances** | **371** |           — |

All generated keys match `^[a-z0-9]+(_[a-z0-9]+)*$`; all generated catalogs
(`id === name`) agree with the canonical keys; no obsolete canonical keys remain
in active generated outputs.

## 5. Integrity verification

A programmatic original-versus-migrated comparison (using `git show HEAD:` for
the pre-migration canonical data) confirmed:

- 107/107 feed records present with exactly one standardized key each.
- 107/107 record payloads deep-equal; no values, units, or metadata changed.
- 437/437 constraint keys renamed and resolving to the correct feed catalogs;
  constraint values/limits/associations preserved.
- 371 species feed-record instances (66 × 5 shared + 41 Horse); Poultry contributes
  0 feeds and 66 constraints.
- No obsolete canonical keys in active source, test, fixture, core, or generated
  outputs (only the historical audit mapping and non-feed display text mention
  old names).
- All seven regenerated packages agree with `data/` (`pnpm data:check`).
- No merges, deletions, or lookalike collisions.

## 6. Tests and verification

| Gate                                                      | Result                                                                                                                                                                                                                                                                                                                                                                    |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm data:test` (305 tests, incl. 5 new migration tests) | PASS 305/305                                                                                                                                                                                                                                                                                                                                                              |
| `pnpm data:check`                                         | PASS (packages synchronized with `data/`)                                                                                                                                                                                                                                                                                                                                 |
| `pnpm --dir packages/core run check-types`                | PASS                                                                                                                                                                                                                                                                                                                                                                      |
| Core full suite (1038 tests)                              | 1036 PASS across 25 passed files; 2 files report load-related timeouts under parallel execution only: the diagram SVG+PNG test exceeds the 30 s global vitest config when heavy files run concurrently, and the PDF reproducibility test exceeds its own 240 s timeout under load. Both suites pass in isolation: diagram-generator 95/95 PASS; pdf-generator 19/19 PASS. |
| Feed-data package builds (7/7)                            | PASS                                                                                                                                                                                                                                                                                                                                                                      |
| Core build                                                | ESM build PASS; DTS build fails at pre-existing `calc/workflow/validator.ts:59` (documented in `AGENTS.md`, reproduces on TS 5.9.3/tsup 8/9, out of scope)                                                                                                                                                                                                                |
| Prettier check on changed files                           | PASS                                                                                                                                                                                                                                                                                                                                                                      |
| `git diff --check`                                        | PASS (no whitespace errors)                                                                                                                                                                                                                                                                                                                                               |
| Bazel specific targets                                    | 8/9 PASS: core typecheck + 7 feed-data vitest. Core vitest: 1037/1038, with the PDF reproducibility test exceeding its 240 s timeout under the Bazel parallel sandbox; the standalone PDF suite passes 19/19. Reduced-parallelism rerun recorded below.                                                                                                                   |
| Bazel `//...`                                             | Pre-existing nested `node_modules` package error under `packages/workflow-learning/.../@vetwo/feed-data-beef` (unrelated to feed renaming); specific targets are the applicable gate                                                                                                                                                                                      |

No scientific data, formulas, solver behavior, classifications, or
GuidedFeed/diet-proportion logic were changed.

## 7. Compatibility limitations

- Direct public key renaming is breaking: persisted formulations, serialized
  inputs, database rows, and downstream consumers using the old identifiers must
  be updated. No aliases, stable IDs, or compatibility layer were added (the
  approved migration is direct renaming).
- `feedCatalog.id`/`name` are the standardized keys; display labels are separate
  only where the application provides them.
- Poultry has an empty feed catalog but 66 shared constraint keys; this asymmetry
  is preserved intentionally.
- Pre-existing, out-of-scope issues remain: core tsup DTS build failure at
  `calc/workflow/validator.ts:59`; Bazel `//...` nested `node_modules` package
  error under the workflow-learning extraction; the pre-existing `apps/web`
  build blocker (missing `styles/globals.css`) described in `ROADMAP.md`.

## 8. Files changed

Canonical/data: `data/shared/feeds.json`, `data/horse/feeds.json`,
`data/horse/meta.json`, all seven `data/<species>/feed-constraints.json`.

Generators/tests/fixtures: `scripts/data/gen-feed-name-migration.test.ts` (new),
`gen-feednames.test.ts`, `gen-engine.test.ts`, fixture JSON/README, and related
test updates.

Core: `packages/core/calc/forceDynamicFormulation.ts`,
`packages/core/calc/horse/funcs/func.ts`, `packages/core/calc/horse/horse.ts`,
`packages/core/calc/solver/vars.ts`, `packages/core/calc/types/Solver.types.ts`,
`packages/core/calc/global/general_Functions.ts`,
`packages/core/test/Engine.test.ts`.

Generated: seven `packages/feed-data-*` packages (`feeds.json`,
`feedConstraints.json`, `feedCatalog.json`, `src/*`, `dist/*`) and
`generated/csv`, `generated/sql`, `generated/sqlite`.

Docs: `docs/data/feed-name-standardization/task-02-migration.md` (new),
`task-01-audit.md`, `AGENTS.md`, `ROADMAP.md`.

## 9. Final status

**SUCCESS** for the canonical feed-name migration and dependent-reference
updates, with the required metadata correction and all data-integrity invariants
verified. Pre-existing, out-of-scope build issues are listed above and were not
introduced by this task.
