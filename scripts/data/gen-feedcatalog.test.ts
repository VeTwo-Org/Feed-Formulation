import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { canonicalize } from "./generator/canonical.js";
import { buildDataModel } from "./generator/model.js";
import { ALL_SPECIES } from "./generator/species.js";
import { effectiveDatasets, effectiveFeedCatalog } from "./generator/merge.js";
import {
  buildRelationalModel,
  rowsForSpecies,
} from "./generator/relational.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, "..", "..");
const SOURCE_ROOT = join(REPO_ROOT, "data");

const FEED_ID = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;

async function realModel() {
  return buildDataModel(SOURCE_ROOT, ALL_SPECIES, {
    generatorVersion: "1.0.0",
    sourceRootDisplay: "data",
  });
}

describe("species feed catalogs", () => {
  it("gives every species its complete feed catalog (nothing invented, none dropped)", async () => {
    const model = await realModel();
    const expectedCounts: Record<string, number> = {
      horse: 41,
      dairy: 66,
      beef: 66,
      goat: 66,
      sheep: 66,
      rabbit: 66,
      poultry: 0,
    };
    for (const [id, count] of Object.entries(expectedCounts)) {
      const catalog = effectiveFeedCatalog(model, id);
      assert.strictEqual(catalog.species, id);
      assert.strictEqual(catalog.feeds.length, count, `${id} catalog size`);
      // Completeness: catalog ids equal the effective feed ids exactly.
      const { datasets } = effectiveDatasets(model, id);
      const feeds = datasets.find((d) => d.exportName === "feeds")!;
      const feedIds = Object.keys(feeds.data as Record<string, unknown>).sort();
      assert.deepStrictEqual(
        catalog.feeds.map((f) => f.id),
        feedIds,
        `${id} catalog covers exactly its effective feeds`,
      );
    }
  });

  it("keeps catalogs independent with shared canonical ids", async () => {
    const model = await realModel();
    const horse = effectiveFeedCatalog(model, "horse");
    const dairy = effectiveFeedCatalog(model, "dairy");
    const horseIds = new Set(horse.feeds.map((f) => f.id));
    const dairyIds = new Set(dairy.feeds.map((f) => f.id));
    // Isolation: horse catalog is its own 41; dairy is the shared 66.
    assert.strictEqual(horseIds.size, 41);
    assert.strictEqual(dairyIds.size, 66);
    // Horse's analyses are distinct records (e.g. millet_horse, not millet).
    assert.ok(horseIds.has("millet_horse"));
    assert.ok(!horseIds.has("millet"));
    assert.ok(dairyIds.has("millet"));
    assert.ok(!dairyIds.has("millet_horse"));
    for (const feed of horse.feeds) {
      assert.match(feed.id, FEED_ID);
      assert.strictEqual(feed.name, feed.id);
      assert.match(feed.displayName, /^[^\s].*[^\s]$|^[^\s]$/, `${feed.id} displayName no leading/trailing whitespace`);
      assert.notStrictEqual(feed.displayName, "", `${feed.id} displayName non-empty`);
    }
    // Poultry: present-but-empty catalog, not fabricated.
    assert.deepStrictEqual(effectiveFeedCatalog(model, "poultry"), {
      species: "poultry",
      feeds: [],
    });
  });

  it("carries no market values (static TypeScript boundary)", async () => {
    const model = await realModel();
    for (const id of [
      "horse",
      "dairy",
      "beef",
      "goat",
      "sheep",
      "rabbit",
      "poultry",
    ]) {
      const catalog = effectiveFeedCatalog(model, id);
      for (const feed of catalog.feeds) {
        assert.deepStrictEqual(Object.keys(feed).sort(), ["displayName", "id", "name"]);
      }
    }
  });

  it("rides the normal export flow with feeds provenance only", async () => {
    const model = await realModel();
    for (const id of ["horse", "dairy", "poultry"]) {
      const { datasets, embeddedShared } = effectiveDatasets(model, id);
      const catalog = datasets.find((d) => d.exportName === "feedCatalog")!;
      assert.strictEqual(catalog.file, "derived:feeds");
      // The catalog embeds only the shared feed catalog it was derived from.
      assert.ok(catalog.embeddedShared.every((f) => f === "shared/feeds.json"));
      assert.ok(!embeddedShared.includes("shared/raw-material-prices.json"));
      assert.strictEqual(
        canonicalize(catalog.data),
        canonicalize(effectiveFeedCatalog(model, id)),
      );
    }
    // Dairy embeds the shared catalog, so its provenance shows it.
    const dairy = effectiveDatasets(model, "dairy").datasets.find(
      (d) => d.exportName === "feedCatalog",
    )!;
    assert.deepStrictEqual(dairy.embeddedShared, ["shared/feeds.json"]);
  });

  it("matches the relational species_feeds membership", async () => {
    const model = await realModel();
    const rel = buildRelationalModel(model, { generatorVersion: "1.0.0" });
    for (const id of ["horse", "dairy", "beef", "poultry"]) {
      const rows = rowsForSpecies(rel, id);
      const junction = new Set(
        rows
          .filter((r) => r.table === "species_feeds")
          .map((r) => String(r.values["feed_id"])),
      );
      const catalog = effectiveFeedCatalog(model, id);
      assert.deepStrictEqual(
        catalog.feeds.map((f) => f.id).sort(),
        [...junction].sort(),
        `${id} catalog matches species_feeds`,
      );
    }
  });

  it("builds deterministically", async () => {
    const model = await realModel();
    const first = effectiveFeedCatalog(model, "horse");
    const second = effectiveFeedCatalog(model, "horse");
    assert.strictEqual(canonicalize(second), canonicalize(first));
  });
});
