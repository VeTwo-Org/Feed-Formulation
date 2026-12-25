import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDataModel } from "./generator/model.js";
import { ALL_SPECIES } from "./generator/species.js";
import { effectiveFeedCatalog } from "./generator/merge.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, "..", "..");
const SOURCE_ROOT = join(REPO_ROOT, "data");

const SNAKE_CASE = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;
const NON_EMPTY_NO_TRIM = /^[^\s].*[^\s]$|^[^\s]$/;

async function realModel() {
  return buildDataModel(SOURCE_ROOT, ALL_SPECIES, {
    generatorVersion: "1.0.0",
    sourceRootDisplay: "data",
  });
}

function loadSharedFeeds() {
  return JSON.parse(
    readFileSync(join(SOURCE_ROOT, "shared", "feeds.json"), "utf8"),
  );
}
function loadHorseFeeds() {
  return JSON.parse(
    readFileSync(join(SOURCE_ROOT, "horse", "feeds.json"), "utf8"),
  );
}

describe("feed display names", () => {
  it("every shared feed record has a valid displayName", async () => {
    const shared = loadSharedFeeds();
    const ids = Object.keys(shared);
    assert.strictEqual(ids.length, 66, "shared feed count");
    for (const [id, record] of Object.entries(shared)) {
      assert.match(id, SNAKE_CASE, `shared id ${id}`);
      const dn = (record as Record<string, unknown>).displayName;
      assert.strictEqual(
        typeof dn,
        "string",
        `shared ${id} displayName is a string`,
      );
      assert.match(dn, NON_EMPTY_NO_TRIM, `shared ${id} displayName no leading/trailing whitespace`);
      assert.notStrictEqual(dn, "", `shared ${id} displayName non-empty`);
    }
  });

  it("every horse feed record has a valid displayName", async () => {
    const horse = loadHorseFeeds();
    const ids = Object.keys(horse);
    assert.strictEqual(ids.length, 41, "horse feed count");
    for (const [id, record] of Object.entries(horse)) {
      assert.match(id, SNAKE_CASE, `horse id ${id}`);
      const dn = (record as Record<string, unknown>).displayName;
      assert.strictEqual(
        typeof dn,
        "string",
        `horse ${id} displayName is a string`,
      );
      assert.match(dn, NON_EMPTY_NO_TRIM, `horse ${id} displayName no leading/trailing whitespace`);
      assert.notStrictEqual(dn, "", `horse ${id} displayName non-empty`);
    }
  });

  it("all 107 canonical feed IDs are covered exactly once", async () => {
    const shared = loadSharedFeeds();
    const horse = loadHorseFeeds();
    const sharedIds = new Set(Object.keys(shared));
    const horseIds = new Set(Object.keys(horse));
    // Disjoint catalogs.
    for (const id of sharedIds) {
      assert.ok(!horseIds.has(id), `shared id ${id} must not also be in horse`);
    }
    assert.strictEqual(sharedIds.size + horseIds.size, 107, "total canonical materials");
    // All IDs are snake_case.
    for (const id of [...sharedIds, ...horseIds]) {
      assert.match(id, SNAKE_CASE, `canonical id ${id}`);
    }
  });

  it("every generated catalog entry has a matching displayName", async () => {
    const model = await realModel();
    for (const speciesId of [
      "beef",
      "dairy",
      "goat",
      "horse",
      "rabbit",
      "sheep",
      "poultry",
    ]) {
      const catalog = effectiveFeedCatalog(model, speciesId);
      for (const feed of catalog.feeds) {
        assert.match(feed.id, SNAKE_CASE, `${speciesId} catalog id ${feed.id}`);
        assert.strictEqual(
          feed.name,
          feed.id,
          `${speciesId} catalog name equals id (backward compatible)`,
        );
        assert.match(
          feed.displayName,
          NON_EMPTY_NO_TRIM,
          `${speciesId} catalog ${feed.id} displayName valid`,
        );
        assert.notStrictEqual(
          feed.displayName,
          "",
          `${speciesId} catalog ${feed.id} displayName non-empty`,
        );
      }
    }
  });

  it("shared materials expose one displayName across all species", async () => {
    const model = await realModel();
    const shared = loadSharedFeeds();
    const species = ["beef", "dairy", "goat", "rabbit", "sheep"];
    const catalogs = species.map((s) => effectiveFeedCatalog(model, s));
    for (const [feedId, record] of Object.entries(shared)) {
      const expectedDn = (record as Record<string, unknown>).displayName;
      for (const catalog of catalogs) {
        const entry = catalog.feeds.find((f) => f.id === feedId);
        assert.ok(entry, `shared ${feedId} missing from catalog`);
        assert.strictEqual(
          entry!.displayName,
          expectedDn,
          `shared ${feedId} displayName consistent across species`,
        );
      }
    }
  });

  it("horse-specific materials retain their own names", async () => {
    const model = await realModel();
    const horse = loadHorseFeeds();
    const catalog = effectiveFeedCatalog(model, "horse");
    for (const [feedId, record] of Object.entries(horse)) {
      const expectedDn = (record as Record<string, unknown>).displayName;
      const entry = catalog.feeds.find((f) => f.id === feedId);
      assert.ok(entry, `horse ${feedId} missing from catalog`);
      assert.strictEqual(
        entry!.displayName,
        expectedDn,
        `horse ${feedId} displayName matches source`,
      );
    }
  });

  it("lookalike records are not merged — distinct display names", async () => {
    const model = await realModel();
    const pairs = [
      ["barley", "barley_grain"],
      ["lime_stone", "limestone"],
      ["cotton_seed", "cotton_seeds"],
      ["millet", "millet_horse"],
      ["wheat_bran", "wheat_bran_horse"],
      ["rice_bran", "rice_bran_horse"],
      ["wheat_straw", "wheat_straw_horse"],
      ["barley_straw", "barley_straw_horse"],
      ["corn_silage", "corn_silage_horse"],
      ["bone_meal", "bone_meal_horse"],
    ];
    const shared = loadSharedFeeds();
    const horse = loadHorseFeeds();
    for (const [sharedId, horseId] of pairs) {
      const sharedRec = shared[sharedId] as Record<string, unknown>;
      const horseRec = horse[horseId] as Record<string, unknown>;
      assert.notStrictEqual(
        sharedRec.displayName,
        horseRec.displayName,
        `${sharedId} vs ${horseId} display names differ`,
      );
    }
  });

  it("generated feeds.json includes displayName alongside existing fields", async () => {
    const species = ["beef", "dairy", "goat", "horse", "rabbit", "sheep"];
    for (const s of species) {
      const feeds = JSON.parse(
        readFileSync(
          join(REPO_ROOT, "packages", "feed-data-" + s, "feeds.json"),
          "utf8",
        ),
      );
      for (const [id, record] of Object.entries(feeds)) {
        const rec = record as Record<string, unknown>;
        assert.strictEqual(
          typeof rec.displayName,
          "string",
          `generated ${s}/${id} displayName is a string`,
        );
        assert.match(
          rec.displayName,
          NON_EMPTY_NO_TRIM,
          `generated ${s}/${id} displayName valid`,
        );
      }
    }
    // Poultry has no feeds (empty catalog).
    const poultryFeeds = JSON.parse(
      readFileSync(
        join(REPO_ROOT, "packages", "feed-data-poultry", "feeds.json"),
        "utf8",
      ),
    );
    assert.deepStrictEqual(Object.keys(poultryFeeds).length, 0);
  });

  it("feedCatalog entries have displayName", async () => {
    const species = ["beef", "dairy", "goat", "horse", "rabbit", "sheep"];
    for (const s of species) {
      const catalog = JSON.parse(
        readFileSync(
          join(REPO_ROOT, "packages", "feed-data-" + s, "feedCatalog.json"),
          "utf8",
        ),
      );
      for (const entry of catalog.feeds) {
        assert.strictEqual(
          typeof entry.displayName,
          "string",
          `catalog ${s}/${entry.id} displayName is a string`,
        );
        assert.match(
          entry.displayName,
          NON_EMPTY_NO_TRIM,
          `catalog ${s}/${entry.id} displayName valid`,
        );
      }
    }
  });

  it("SQLite feeds table has displayName column", async () => {
    const { buildRelationalModel } = await import("./generator/relational.js");
    const model = await realModel();
    const rel = buildRelationalModel(model, { generatorVersion: "1.0.0" });
    const feedsTable = rel.tables.find((t) => t.name === "feeds");
    assert.ok(feedsTable, "feeds table exists in relational model");
    const displayNameCol = feedsTable.columns.find(
      (c) => c.name === "displayName",
    );
    assert.ok(displayNameCol, "feeds table has displayName column");
    assert.strictEqual(displayNameCol.kind, "text");
  });

  it("existing scientific values are unchanged after adding displayName", async () => {
    const shared = loadSharedFeeds();
    const horse = loadHorseFeeds();
    // Spot-check that nutrient fields are untouched.
    assert.strictEqual(shared.yellow_corn.cp, 7.7);
    assert.strictEqual(shared.yellow_corn.dm, 88);
    assert.strictEqual(shared.alfalfa_hay.cp, 15.5);
    assert.strictEqual(horse.alfalfa_fresh_late_vegetation.cp, 5.1);
    assert.strictEqual(horse.alfalfa_fresh_late_vegetation.dm, 23.2);
    // displayName is additive only.
    assert.strictEqual(shared.yellow_corn.displayName, "Yellow Corn");
    assert.strictEqual(horse.alfalfa_fresh_late_vegetation.displayName, "Alfalfa Fresh, Late Vegetation");
  });

  it("generation is deterministic", async () => {
    const model = await realModel();
    const first = canonicalizeCatalog(effectiveFeedCatalog(model, "horse"));
    const second = canonicalizeCatalog(effectiveFeedCatalog(model, "horse"));
    assert.strictEqual(second, first);
  });
});

function canonicalizeCatalog(cat: { species: string; feeds: readonly { id: string; name: string; displayName: string }[] }): string {
  return JSON.stringify({
    species: cat.species,
    feeds: [...cat.feeds].sort((a, b) => a.id.localeCompare(b.id)),
  });
}
