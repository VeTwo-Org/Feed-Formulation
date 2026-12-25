import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { canonicalize } from "./generator/canonical.js";
import { buildDataModel } from "./generator/model.js";
import { effectiveDatasets, mergeUnits } from "./generator/merge.js";
import { ALL_SPECIES } from "./generator/species.js";
import { planAllPackages } from "./generator/generate.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, "..", "..");
const SOURCE_ROOT = join(REPO_ROOT, "data");

async function realModel() {
  return buildDataModel(SOURCE_ROOT, ALL_SPECIES, {
    generatorVersion: "1.0.0",
    sourceRootDisplay: "data",
  });
}

function hasOwn(value: unknown, key: string): boolean {
  return typeof value === "object" && value !== null && key in value;
}

describe("mergeUnits", () => {
  it("overlays species tables onto shared globals", () => {
    assert.deepStrictEqual(mergeUnits("s", { a: 1, b: 2 }, { b: 2, c: 3 }), {
      a: 1,
      b: 2,
      c: 3,
    });
  });

  it("species wins identical keys; differing shared/species values fail", () => {
    assert.throws(
      () => mergeUnits("s", { a: 1 }, { a: 2 }),
      /units conflict for s/,
    );
  });

  it("rejects non-object inputs", () => {
    assert.throws(() => mergeUnits("s", [], {}), /must be a JSON object/);
    assert.throws(() => mergeUnits("s", {}, []), /must be a JSON object/);
  });
});

describe("effectiveDatasets", () => {
  it("merges units for every species with provenance", async () => {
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
      const { datasets, embeddedShared } = effectiveDatasets(model, id);
      assert.ok(
        embeddedShared.includes("shared/units.json"),
        `${id} embeds shared units`,
      );
      const units = datasets.find((d) => d.exportName === "units");
      assert.ok(units !== undefined, `${id} has merged units export`);
      const value = units!.data as Record<string, unknown>;
      // Shared globals present…
      for (const section of [
        "animal",
        "economics",
        "feed",
        "feedConstraints",
        "mineralsLimits",
        "requirements",
        "solver",
      ]) {
        assert.ok(hasOwn(value, section), `${id} units include ${section}`);
      }
    }
    // …and species tables win/merge on top.
    const horse = effectiveDatasets(model, "horse").datasets.find(
      (d) => d.exportName === "units",
    )!;
    assert.ok(hasOwn(horse.data, "mineralUnits"));
    assert.deepStrictEqual(horse.embeddedShared, ["shared/units.json"]);
  });

  it("embeds the shared catalog only for species without own feeds", async () => {
    const model = await realModel();
    for (const id of ["dairy", "beef", "goat", "sheep", "rabbit"]) {
      const { datasets, embeddedShared } = effectiveDatasets(model, id);
      const feeds = datasets.find((d) => d.exportName === "feeds")!;
      const sharedFeeds = model.shared.files.get("feeds.json");
      assert.strictEqual(canonicalize(feeds.data), canonicalize(sharedFeeds));
      assert.strictEqual(feeds.file, "shared/feeds.json");
      assert.ok(embeddedShared.includes("shared/feeds.json"));
    }
    const horseFeeds = effectiveDatasets(model, "horse").datasets.find(
      (d) => d.exportName === "feeds",
    )!;
    assert.strictEqual(horseFeeds.file, "feeds.json");
    assert.deepStrictEqual(horseFeeds.embeddedShared, []);
    const poultryFeeds = effectiveDatasets(model, "poultry").datasets.find(
      (d) => d.exportName === "feeds",
    )!;
    assert.deepStrictEqual(poultryFeeds.data, {});
  });

  it("attaches feedUnits exactly when effective feeds are non-empty", async () => {
    const model = await realModel();
    for (const id of ["horse", "dairy", "beef", "goat", "sheep", "rabbit"]) {
      const { datasets, embeddedShared } = effectiveDatasets(model, id);
      const feedUnits = datasets.find((d) => d.exportName === "feedUnits")!;
      assert.strictEqual(feedUnits.file, "shared/feed-units.json");
      assert.ok(embeddedShared.includes("shared/feed-units.json"));
    }
    const poultry = effectiveDatasets(model, "poultry").datasets;
    assert.strictEqual(
      poultry.some((d) => d.exportName === "feedUnits"),
      false,
    );
  });

  it("throws on unknown species", async () => {
    const model = await realModel();
    assert.throws(() => effectiveDatasets(model, "camel"), /unknown species/);
  });

  it("no shared package is ever emitted", async () => {
    const { planned } = await planAllPackages({
      repoRoot: REPO_ROOT,
      sourceRoot: SOURCE_ROOT,
      outRoot: join(REPO_ROOT, "packages"),
      definitions: ALL_SPECIES,
    });
    const names = planned.map((p) => p.definition.packageName);
    assert.ok(!names.includes("@vetwo/feed-data-shared"));
    assert.strictEqual(names.length, 7);
  });
});
