import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDataModel } from "./generator/model.js";
import { ALL_SPECIES } from "./generator/species.js";
import { effectiveDatasets } from "./generator/merge.js";
import { buildRelationalModel } from "./generator/relational.js";
import { generateCsvArtifacts } from "./generator/targets/csv.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, "..", "..");
const SOURCE_ROOT = join(REPO_ROOT, "data");
const PACKAGES_ROOT = join(REPO_ROOT, "packages");
const CSV_ROOT = join(REPO_ROOT, "generated", "csv");

const SPECIES = [
  "horse",
  "dairy",
  "beef",
  "goat",
  "sheep",
  "rabbit",
  "poultry",
];

/** Feed-catalog sizes that must not change: 41 horse + 66 shared, poultry none. */
const CATALOG_SIZES: Record<string, number> = {
  horse: 41,
  dairy: 66,
  beef: 66,
  goat: 66,
  sheep: 66,
  rabbit: 66,
  poultry: 0,
};

async function realModel() {
  return buildDataModel(SOURCE_ROOT, ALL_SPECIES, {
    generatorVersion: "1.0.0",
    sourceRootDisplay: "data",
  });
}

/**
 * Pricing removal regression suite.
 *
 * The raw-material pricing feature is gone. These tests pin the removal:
 * no price artifacts may reappear in the public package APIs, the
 * generated catalogs, the database outputs or the canonical sources —
 * while every non-pricing guarantee (catalogs, ids, scientific values,
 * mock support) stays exactly as it was.
 */
describe("pricing removal: canonical sources", () => {
  it("the canonical price book no longer exists", async () => {
    assert.ok(
      !existsSync(join(SOURCE_ROOT, "shared", "raw-material-prices.json")),
      "data/shared/raw-material-prices.json must be gone",
    );
    const shared = await readdir(join(SOURCE_ROOT, "shared"));
    assert.ok(
      !shared.some((f) => /pric/i.test(f)),
      `data/shared must not contain pricing files: ${shared.join(", ")}`,
    );
  });

  it("no generator module exposes a pricing API", async () => {
    const index = await readFile(
      join(REPO_ROOT, "scripts", "data", "generator", "index.ts"),
      "utf-8",
    );
    assert.ok(
      !/price/i.test(index),
      "the generator barrel must not export pricing helpers",
    );
    for (const file of [
      "merge.ts",
      "validate.ts",
      "model.ts",
      "species.ts",
      "relational.ts",
    ]) {
      const text = await readFile(
        join(REPO_ROOT, "scripts", "data", "generator", file),
        "utf-8",
      );
      assert.ok(
        !/price/i.test(text),
        `generator/${file} must not mention pricing`,
      );
    }
  });
});

describe("pricing removal: public package APIs", () => {
  it("no species package exports or publishes prices", async () => {
    const dirs = (await readdir(PACKAGES_ROOT)).filter((d) =>
      d.startsWith("feed-data-"),
    );
    assert.strictEqual(
      dirs.length,
      7,
      `expected 7 species packages, got ${dirs.length}`,
    );
    for (const dir of dirs.sort()) {
      const src = join(PACKAGES_ROOT, dir, "src");
      const files = (await readdir(src)).filter((f) => f.endsWith(".ts"));
      assert.ok(
        !files.includes("prices.ts"),
        `${dir} must not contain src/prices.ts`,
      );
      const index = await readFile(join(src, "index.ts"), "utf-8");
      assert.ok(!/price/i.test(index), `${dir} index must not mention prices`);
      const rootFiles = await readdir(join(PACKAGES_ROOT, dir));
      assert.ok(
        !rootFiles.includes("prices.json"),
        `${dir} must not publish prices.json`,
      );
      const pkgJson = JSON.parse(
        await readFile(join(PACKAGES_ROOT, dir, "package.json"), "utf-8"),
      ) as { exports?: Record<string, unknown> };
      const exportNames = Object.keys(pkgJson.exports ?? {});
      assert.ok(
        !exportNames.some((e) => /price/i.test(e)),
        `${dir} must not export pricing subpaths: ${exportNames.join(", ")}`,
      );
      const manifest = JSON.parse(
        await readFile(join(PACKAGES_ROOT, dir, "manifest.json"), "utf-8"),
      ) as { datasets: { name: string }[]; embeddedShared: string[] };
      assert.ok(
        !manifest.datasets.some((d) => /price/i.test(d.name)),
        `${dir} manifest must not list a prices dataset`,
      );
      assert.ok(
        !manifest.embeddedShared.some((f) => /pric/i.test(f)),
        `${dir} manifest must not embed the price book`,
      );
    }
  });

  it("no pricing package remains in the workspace", async () => {
    assert.ok(
      !existsSync(join(PACKAGES_ROOT, "feed-pricing")),
      "the @vetwo/feed-pricing package must be removed",
    );
  });
});

describe("pricing removal: catalogs and scientific data", () => {
  it("feed catalogs keep their previous contents and species membership", async () => {
    const model = await realModel();
    for (const id of SPECIES) {
      const { datasets } = effectiveDatasets(model, id);
      const catalog = datasets.find((d) => d.exportName === "feedCatalog");
      assert.ok(catalog, `${id} still publishes a feed catalog`);
      const feeds = (catalog.data as { feeds: { id: string; name: string }[] })
        .feeds;
      assert.strictEqual(feeds.length, CATALOG_SIZES[id], `${id} catalog size`);
      for (const feed of feeds) {
        assert.deepStrictEqual(Object.keys(feed).sort(), ["displayName", "id", "name"]);
      }
    }
  });

  it("shared feed identifiers stay consistent across species and outputs", async () => {
    const model = await realModel();
    const sharedFeeds = model.shared.files.get("feeds.json") as Record<
      string,
      unknown
    >;
    const sharedIds = Object.keys(sharedFeeds).sort();
    assert.strictEqual(sharedIds.length, 66, "shared feed catalog size");
    for (const id of ["dairy", "beef", "goat", "sheep", "rabbit"]) {
      const { datasets } = effectiveDatasets(model, id);
      const catalog = datasets.find((d) => d.exportName === "feedCatalog")!;
      const ids = (catalog.data as { feeds: { id: string }[] }).feeds.map(
        (f) => f.id,
      );
      assert.deepStrictEqual(
        ids,
        sharedIds,
        `${id} catalog mirrors the shared catalog`,
      );
    }
    // The horse catalog is its own set of 41 ids, disjoint from shared.
    const horse = effectiveDatasets(model, "horse").datasets.find(
      (d) => d.exportName === "feedCatalog",
    )!;
    const horseIds = (horse.data as { feeds: { id: string }[] }).feeds.map(
      (f) => f.id,
    );
    assert.strictEqual(horseIds.length, 41);
    assert.ok(
      horseIds.every((id) => !sharedIds.includes(id)),
      "horse feeds and shared feeds stay disjoint",
    );
  });

  it("canonical scientific values are unchanged", async () => {
    const model = await realModel();
    const horseFeeds = model.species.get("horse")!.datasets.get("feeds")!
      .data as Record<string, Record<string, number>>;
    assert.strictEqual(horseFeeds["corn_grain"]?.cp, 9.1);
    assert.strictEqual(horseFeeds["alfalfa_fresh_late_vegetation"]?.cp, 5.1);
    const minerals = model.species
      .get("horse")!
      .datasets.get("mineralRequirements")!.data as Record<
      string,
      { i: number[] }
    >;
    assert.deepStrictEqual(minerals["adult_minimum"]?.i, [0.1, 0.6]);
  });
});

describe("pricing removal: output targets", () => {
  it("the relational projection has no prices table", async () => {
    const model = await realModel();
    const rel = buildRelationalModel(model, { generatorVersion: "1.0.0" });
    const names = rel.tables.map((t) => t.name);
    assert.ok(!names.includes("prices"), "no prices table in the projection");
    assert.strictEqual(
      names.length,
      23,
      "table count without the prices table",
    );
    assert.ok(
      !rel.rows.some((r) => r.table === "prices"),
      "no prices rows in the projection",
    );
    for (const table of rel.tables) {
      assert.ok(
        !table.columns.some((c) => /price|amount|currency/i.test(c.name)),
        `${table.name} must not carry pricing columns`,
      );
    }
  });

  it("no CSV output mentions prices", async () => {
    const model = await realModel();
    const csv = generateCsvArtifacts(model, { generatorVersion: "1.0.0" });
    assert.ok(
      !csv.artifacts.some((a) => /price/i.test(a.relPath)),
      "no pricing CSV table",
    );
    for (const artifact of csv.artifacts) {
      assert.ok(
        !artifact.columns.some((c) => /price/i.test(c)),
        `${artifact.relPath} must not carry a price column`,
      );
    }
    if (existsSync(CSV_ROOT)) {
      const shared = await readdir(join(CSV_ROOT, "shared"));
      assert.ok(
        !shared.includes("prices.csv"),
        "generated/csv/shared/prices.csv must be gone",
      );
    }
  });
});
