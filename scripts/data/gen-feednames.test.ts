import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { canonicalize } from "./generator/canonical.js";
import { buildDataModel } from "./generator/model.js";
import { ALL_SPECIES } from "./generator/species.js";
import { effectiveDatasets } from "./generator/merge.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, "..", "..");
const SOURCE_ROOT = join(REPO_ROOT, "data");

const FEED_ID = /^[A-Z][a-z0-9]*(?:_[A-Z][a-z0-9]*)*$/;

/** Horse records disambiguated from different shared records (equine analyses). */
const HORSE_SUFFIXED = [
  "Millet_Horse",
  "Wheat_Bran_Horse",
  "Rice_Bran_Horse",
  "Wheat_Straw_Horse",
  "Barley_Straw_Horse",
  "Corn_Silage_Horse",
  "Bone_Meal_Horse",
];

describe("canonical feed identifiers", () => {
  it("every feed/material id matches Word_Word (Capitalized)", async () => {
    const model = await buildDataModel(SOURCE_ROOT, ALL_SPECIES, {
      generatorVersion: "1.0.0",
      sourceRootDisplay: "data",
    });
    const ids = new Set<string>();
    const sharedFeeds = model.shared.files.get("feeds.json") as Record<
      string,
      unknown
    >;
    for (const id of Object.keys(sharedFeeds)) ids.add(id);
    for (const [, entry] of model.species) {
      for (const [name, ds] of entry.datasets) {
        if (name === "feeds" || name === "feedConstraints") {
          const data = ds.data as Record<string, unknown>;
          for (const id of Object.keys(data)) ids.add(id);
        }
      }
    }
    assert.ok(ids.size > 100, `expected the full catalog, got ${ids.size}`);
    for (const id of [...ids].sort()) {
      assert.match(
        id,
        FEED_ID,
        `feed id violates Word_Word: ${JSON.stringify(id)}`,
      );
    }
  });

  it("the same material has the same identifier across all species", async () => {
    const model = await buildDataModel(SOURCE_ROOT, ALL_SPECIES, {
      generatorVersion: "1.0.0",
      sourceRootDisplay: "data",
    });
    const sharedFeeds = model.shared.files.get("feeds.json") as Record<
      string,
      unknown
    >;
    // The five catalog species embed the shared catalog verbatim.
    for (const id of ["dairy", "beef", "goat", "sheep", "rabbit"]) {
      const { datasets } = effectiveDatasets(model, id);
      const feeds = datasets.find((d) => d.exportName === "feeds")!;
      assert.strictEqual(
        canonicalize(feeds.data),
        canonicalize(sharedFeeds),
        `${id} uses the shared feed identifiers`,
      );
    }
    // Union catalog has no accidental duplicates: 66 shared + 41 horse.
    const horseFeeds = model.species.get("horse")?.datasets.get("feeds")
      ?.data as Record<string, unknown>;
    const union = new Set([
      ...Object.keys(sharedFeeds),
      ...Object.keys(horseFeeds),
    ]);
    assert.strictEqual(
      union.size,
      Object.keys(sharedFeeds).length + Object.keys(horseFeeds).length,
    );
    assert.strictEqual(union.size, 107);
  });

  it("no broken references remain (constraints resolve against feeds)", async () => {
    const model = await buildDataModel(SOURCE_ROOT, ALL_SPECIES, {
      generatorVersion: "1.0.0",
      sourceRootDisplay: "data",
    });
    const sharedFeeds = model.shared.files.get("feeds.json") as Record<
      string,
      unknown
    >;
    const horseFeeds = model.species.get("horse")?.datasets.get("feeds")
      ?.data as Record<string, unknown>;
    const union = new Set([
      ...Object.keys(sharedFeeds),
      ...Object.keys(horseFeeds),
    ]);
    for (const [id, entry] of model.species) {
      const constraints = entry.datasets.get("feedConstraints")?.data as Record<
        string,
        unknown
      >;
      for (const feedId of Object.keys(constraints)) {
        assert.ok(
          union.has(feedId),
          `${id} constraint references unknown feed ${JSON.stringify(feedId)}`,
        );
      }
    }
    // Junction-level closure: every species_feeds row resolves.
    const { buildRelationalModel } = await import("./generator/relational.js");
    const rel = buildRelationalModel(model, { generatorVersion: "1.0.0" });
    const feedIds = new Set(
      rel.rows
        .filter((r) => r.table === "feeds")
        .map((r) => String(r.values["feed_id"])),
    );
    for (const row of rel.rows.filter((r) => r.table === "species_feeds")) {
      assert.ok(
        feedIds.has(String(row.values["feed_id"])),
        `junction references unknown feed`,
      );
    }
  });

  it("similar names with different analyses stay distinct (no silent merges)", async () => {
    const model = await buildDataModel(SOURCE_ROOT, ALL_SPECIES, {
      generatorVersion: "1.0.0",
      sourceRootDisplay: "data",
    });
    const sharedFeeds = model.shared.files.get("feeds.json") as Record<
      string,
      unknown
    >;
    const horseFeeds = model.species.get("horse")?.datasets.get("feeds")
      ?.data as Record<string, unknown>;
    // The seven suffixed horse records exist and differ from shared lookalikes.
    for (const suffixed of HORSE_SUFFIXED) {
      assert.ok(
        Object.prototype.hasOwnProperty.call(horseFeeds, suffixed),
        `missing ${suffixed}`,
      );
      const plain = suffixed.replace(/_Horse$/, "");
      assert.ok(
        Object.prototype.hasOwnProperty.call(sharedFeeds, plain),
        `missing shared ${plain}`,
      );
      assert.notStrictEqual(
        canonicalize(horseFeeds[suffixed]),
        canonicalize(sharedFeeds[plain]),
        `${suffixed} must remain a distinct record from ${plain}`,
      );
    }
    // Near-miss pairs are intentionally distinct records, not merge candidates.
    // (First id lives in shared, second in horse.)
    for (const [a, b] of [
      ["Barley", "Barley_Grain"],
      ["Lime_Stone", "Limestone"],
      ["Cotton_Seed", "Cotton_Seeds"],
    ] as const) {
      const inShared = Object.prototype.hasOwnProperty.call(sharedFeeds, a);
      const inHorse = Object.prototype.hasOwnProperty.call(horseFeeds, b);
      assert.ok(
        inShared && inHorse,
        `expected distinct records ${a} (shared) and ${b} (horse)`,
      );
    }
  });
});
