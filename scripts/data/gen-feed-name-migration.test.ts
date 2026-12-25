import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, "..", "..");

const FEED_NAME_MAPPING: Record<string, string> = {
  Alfalfa_Fresh_Full_Bloom: "alfalfa_fresh_full_bloom",
  Alfalfa_Fresh_Late_Vegetation: "alfalfa_fresh_late_vegetation",
  Alfalfa_Hay: "alfalfa_hay",
  Alfalfa_Hay_Early_Bloom: "alfalfa_hay_early_bloom",
  Alfalfa_Hay_Full_Bloom: "alfalfa_hay_full_bloom",
  Alfalfa_Hay_Midbloom: "alfalfa_hay_midbloom",
  Animal_Tallow_Commercial: "animal_tallow_commercial",
  Barley: "barley",
  Barley_Grain: "barley_grain",
  Barley_Hay: "barley_hay",
  Barley_Straw: "barley_straw",
  Barley_Straw_Horse: "barley_straw_horse",
  Barseem_Green: "barseem_green",
  Barseem_Hay: "barseem_hay",
  Beet: "beet",
  Berseem_Green: "berseem_green",
  Berseem_Hay: "berseem_hay",
  Berseem_Straw: "berseem_straw",
  Blood_Meal_Spray_Dried: "blood_meal_spray_dried",
  Bone_Meal: "bone_meal",
  Bone_Meal_Horse: "bone_meal_horse",
  Brewers_Yeast: "brewers_yeast",
  Broad_Bean_Hulls: "broad_bean_hulls",
  Broad_Bean_Straw: "broad_bean_straw",
  Calcium_Arbonate: "calcium_arbonate",
  Calcium_Phosphate_Dibasic: "calcium_phosphate_dibasic",
  Calcium_Phosphate_Dibasic_Local: "calcium_phosphate_dibasic_local",
  Corn: "corn",
  Corn_Ears: "corn_ears",
  Corn_Gluten_Feed20: "corn_gluten_feed20",
  Corn_Gluten_Meal40: "corn_gluten_meal40",
  Corn_Gluten_Meal60: "corn_gluten_meal60",
  Corn_Grain: "corn_grain",
  Corn_Oil_Refined: "corn_oil_refined",
  Corn_Silage: "corn_silage",
  Corn_Silage_Horse: "corn_silage_horse",
  Corn_Stove: "corn_stove",
  Cotton_Seed: "cotton_seed",
  Cotton_Seed_Meal_Decorticated_Solvent:
    "cotton_seed_meal_decorticated_solvent",
  Cotton_Seed_Meal_Undecorticated_Mechanical:
    "cotton_seed_meal_undecorticated_mechanical",
  Cotton_Seed_Meal_Undecorticated_Solvent:
    "cotton_seed_meal_undecorticated_solvent",
  Cotton_Seed_Oil: "cotton_seed_oil",
  Cotton_Seeds: "cotton_seeds",
  Dicalcium_Phosphate: "dicalcium_phosphate",
  Dl_Methionine99: "dl_methionine99",
  Dl_Methionine_Analog86_Ca: "dl_methionine_analog86_ca",
  Fats_Animal: "fats_animal",
  Fats_Oil_Vegetable: "fats_oil_vegetable",
  Fish_Meal45: "fish_meal45",
  Fish_Meal70: "fish_meal70",
  Fish_Meal_Herring: "fish_meal_herring",
  Fish_Meal_Low_Fat65: "fish_meal_low_fat65",
  Fish_Menhaden: "fish_menhaden",
  Horse_Beans: "horse_beans",
  L_Lysine_Hcl98: "l_lysine_hcl98",
  Lime_Stone: "lime_stone",
  Limestone: "limestone",
  Linseed_Flaxseed: "linseed_flaxseed",
  Linseed_Meal: "linseed_meal",
  Linseed_Meal_Undecorticated_Mechanical:
    "linseed_meal_undecorticated_mechanical",
  Meat_And_Bone_Meal45_Low_Fat: "meat_and_bone_meal45_low_fat",
  Meat_And_Bone_Meal50: "meat_and_bone_meal50",
  Meat_And_Bone_Meal55: "meat_and_bone_meal55",
  Meat_Meal50_Low_Fat: "meat_meal50_low_fat",
  Meat_Meal55_Low_Fat: "meat_meal55_low_fat",
  Meat_Meal60_Low_Fat: "meat_meal60_low_fat",
  Millet: "millet",
  Millet_Horse: "millet_horse",
  Molasses: "molasses",
  Oats_Grain: "oats_grain",
  Oats_Hay: "oats_hay",
  Oats_Straw: "oats_straw",
  Oyster_Shell_Ground: "oyster_shell_ground",
  Oystershell: "oystershell",
  Peanut: "peanut",
  Peanut_Kernel_Meal_Solvent: "peanut_kernel_meal_solvent",
  Peanut_Oil_Meal: "peanut_oil_meal",
  Poultry_By_Product_Meal: "poultry_by_product_meal",
  Poultry_Fat: "poultry_fat",
  Rice_Bran: "rice_bran",
  Rice_Bran_Horse: "rice_bran_horse",
  Rice_Grain: "rice_grain",
  Rice_Husks: "rice_husks",
  Rice_Straw: "rice_straw",
  Safflower_Seed: "safflower_seed",
  Skimmed_Milk_Powder: "skimmed_milk_powder",
  Sodium_Phosphate: "sodium_phosphate",
  Sodium_Phosphate_Dibasic: "sodium_phosphate_dibasic",
  Sorghum_Grain: "sorghum_grain",
  Soybean_Oil_Meal: "soybean_oil_meal",
  Soybean_Oil_Refined: "soybean_oil_refined",
  Soybean_Seed: "soybean_seed",
  Soybean_Solvent_Extracted44: "soybean_solvent_extracted44",
  Soybean_Solvent_Extracted48: "soybean_solvent_extracted48",
  Sugar_Cane_Molasses: "sugar_cane_molasses",
  Sunflower_Oil_Meal: "sunflower_oil_meal",
  Sunflower_Oil_Refined: "sunflower_oil_refined",
  Sunflower_Seed_Meal_Undecorticated_Solvent:
    "sunflower_seed_meal_undecorticated_solvent",
  Urea: "urea",
  Wheat_Bran: "wheat_bran",
  Wheat_Bran_Horse: "wheat_bran_horse",
  Wheat_Grain: "wheat_grain",
  Wheat_Straw: "wheat_straw",
  Wheat_Straw_Horse: "wheat_straw_horse",
  Whey_Powder: "whey_powder",
  White_Corn: "white_corn",
  Yellow_Corn: "yellow_corn",
};

const readJson = (relPath: string): Record<string, unknown> =>
  JSON.parse(readFileSync(join(REPO_ROOT, relPath), "utf8"));

const hasOwn = (value: object, key: string): boolean =>
  Object.prototype.hasOwnProperty.call(value, key);

const SNAKE_CASE = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;

const sharedFeeds = readJson("data/shared/feeds.json");
const horseFeeds = readJson("data/horse/feeds.json");
const sharedKeys = Object.keys(sharedFeeds);
const horseKeys = Object.keys(horseFeeds);
const canonicalKeys = new Set([...sharedKeys, ...horseKeys]);
const mappedKeys = new Set(Object.values(FEED_NAME_MAPPING));

const SPECIES = [
  "beef",
  "dairy",
  "goat",
  "poultry",
  "rabbit",
  "sheep",
  "horse",
] as const;

const CATALOG_KEYS: Record<string, string[]> = {
  beef: sharedKeys,
  dairy: sharedKeys,
  goat: sharedKeys,
  poultry: [],
  rabbit: sharedKeys,
  sheep: sharedKeys,
  horse: horseKeys,
};

describe("feed name migration to lowercase snake_case", () => {
  it("contains exactly the 107 approved mappings with no collisions", () => {
    assert.equal(Object.keys(FEED_NAME_MAPPING).length, 107);
    assert.equal(mappedKeys.size, 107);
    assert.equal(sharedKeys.length, 66);
    assert.equal(horseKeys.length, 41);
    assert.equal(canonicalKeys.size, 107);
    assert.deepEqual(new Set(canonicalKeys), mappedKeys);

    for (const key of canonicalKeys) {
      assert.match(key, SNAKE_CASE, `canonical key ${key}`);
    }
    for (const oldKey of Object.keys(FEED_NAME_MAPPING)) {
      assert.equal(
        hasOwn(sharedFeeds, oldKey) || hasOwn(horseFeeds, oldKey),
        false,
        `obsolete canonical key remains: ${oldKey}`,
      );
    }
  });

  it("renames all 437 constraint keys and keeps every reference resolved", () => {
    let total = 0;
    for (const id of SPECIES) {
      const constraints = readJson(`data/${id}/feed-constraints.json`);
      const feedIds = id === "horse" ? horseKeys : sharedKeys;
      assert.deepEqual(
        Object.keys(constraints).sort(),
        [...feedIds].sort(),
        `${id} constraint/feed keys`,
      );
      for (const key of Object.keys(constraints)) {
        assert.match(key, SNAKE_CASE, `${id} constraint key ${key}`);
      }
      total += Object.keys(constraints).length;
    }
    assert.equal(total, 437);
  });

  it("regenerates all seven packages with renamed keys and consistent catalogs", () => {
    let speciesInstances = 0;
    for (const id of SPECIES) {
      const expected = CATALOG_KEYS[id];
      const expectedConstraints = id === "poultry" ? sharedKeys : expected;
      const feeds = readJson(`packages/feed-data-${id}/feeds.json`);
      const constraints = readJson(
        `packages/feed-data-${id}/feedConstraints.json`,
      );
      const catalog = readJson(`packages/feed-data-${id}/feedCatalog.json`);

      assert.deepEqual(
        Object.keys(feeds).sort(),
        [...expected].sort(),
        `${id} feeds`,
      );
      assert.deepEqual(
        Object.keys(constraints).sort(),
        [...expectedConstraints].sort(),
        `${id} constraints`,
      );

      const catalogIds = catalog.feeds.map((feed: { id: string }) => feed.id);
      assert.deepEqual(
        [...catalogIds].sort(),
        [...expected].sort(),
        `${id} catalog`,
      );
      for (const feed of catalog.feeds as Array<{ id: string; name: string }>) {
        assert.equal(feed.id, feed.name, `${id} catalog id/name ${feed.id}`);
        assert.match(feed.id, SNAKE_CASE, `${id} catalog key ${feed.id}`);
        assert.ok(
          mappedKeys.has(feed.id),
          `${id} catalog unknown key ${feed.id}`,
        );
      }

      for (const key of [
        ...Object.keys(feeds),
        ...Object.keys(constraints),
        ...catalogIds,
      ]) {
        assert.match(key, SNAKE_CASE, `${id} generated key ${key}`);
        assert.ok(mappedKeys.has(key), `${id} generated unknown key ${key}`);
      }

      speciesInstances += expected.length;
    }
    assert.equal(speciesInstances, 371);
  });

  it("updates mock fixtures to the same identifier contract", () => {
    const mockShared = readJson(
      "scripts/data/fixtures/mock-data/shared/feeds.json",
    );
    const mockHorseFeeds = readJson(
      "scripts/data/fixtures/mock-data/horse/feeds.json",
    );
    const mockHorseConstraints = readJson(
      "scripts/data/fixtures/mock-data/horse/feed-constraints.json",
    );

    assert.equal(Object.keys(mockShared).length, 4);
    assert.equal(Object.keys(mockHorseFeeds).length, 2);
    assert.equal(Object.keys(mockHorseConstraints).length, 2);

    for (const id of ["beef", "dairy", "goat", "rabbit", "sheep"]) {
      const constraints = readJson(
        `scripts/data/fixtures/mock-data/${id}/feed-constraints.json`,
      );
      assert.equal(
        Object.keys(constraints).length,
        4,
        `${id} mock constraints`,
      );
      for (const key of Object.keys(constraints)) {
        assert.match(key, SNAKE_CASE, `${id} mock constraint ${key}`);
        assert.ok(hasOwn(sharedFeeds, key), `${id} mock unknown feed ${key}`);
      }
    }

    assert.equal(
      Object.keys(
        readJson(
          "scripts/data/fixtures/mock-data/poultry/feed-constraints.json",
        ),
      ).length,
      0,
    );

    for (const key of [
      ...Object.keys(mockShared),
      ...Object.keys(mockHorseFeeds),
      ...Object.keys(mockHorseConstraints),
    ]) {
      assert.match(key, SNAKE_CASE, `mock key ${key}`);
      assert.ok(
        hasOwn(sharedFeeds, key) || hasOwn(horseFeeds, key),
        `mock key not canonical: ${key}`,
      );
    }
  });

  it("keeps lookalike records separate without merging", () => {
    const horseSuffixed = [
      "millet_horse",
      "wheat_bran_horse",
      "rice_bran_horse",
      "wheat_straw_horse",
      "barley_straw_horse",
      "corn_silage_horse",
      "bone_meal_horse",
    ];
    for (const key of horseSuffixed) {
      assert.ok(hasOwn(horseFeeds, key), `missing ${key}`);
      const plain = key.replace(/_horse$/, "");
      assert.ok(hasOwn(sharedFeeds, plain), `missing shared ${plain}`);
      assert.notDeepStrictEqual(
        horseFeeds[key],
        sharedFeeds[plain],
        `${key} must remain distinct from ${plain}`,
      );
    }

    for (const [sharedKey, horseKey] of [
      ["barley", "barley_grain"],
      ["lime_stone", "limestone"],
      ["cotton_seed", "cotton_seeds"],
    ] as const) {
      assert.ok(hasOwn(sharedFeeds, sharedKey), `missing shared ${sharedKey}`);
      assert.ok(hasOwn(horseFeeds, horseKey), `missing horse ${horseKey}`);
      assert.notDeepStrictEqual(
        sharedFeeds[sharedKey],
        horseFeeds[horseKey],
        `${sharedKey} must remain distinct from ${horseKey}`,
      );
    }
  });
});
