import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  buildFeedConstraints,
  denormalizeConstraints,
  discoverPreviewSpecies,
  normalizeConstraints,
} from "./feed-constraints";
import { canonicalize } from "./forensics-duplicates";

const META = { id: "x", name: "X", schemaVersion: 1, dataVersion: "1.0.0" };

async function makePreview(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "feed-constraints-"));
  const files: Record<string, unknown> = {
    "horse/meta.json": { ...META, id: "horse", name: "Horse" },
    "horse/feeds.json": {
      Barley_straw: {
        cp: 3.2,
        dm: 88,
        type: "roughage",
        constraints: {
          maxFraction: 0.3,
          minKg: 0.1,
          maxKg: 2,
          solver: "warning",
          warningMessage: "Too much straw.",
          recommendation: "Use less.",
        },
      },
      Corn_grain: { cp: 9.1, dm: 88, type: "energy" },
    },
    "dairy/meta.json": { ...META, id: "dairy", name: "Dairy" },
    "dairy/feeds.json": {
      Barley_straw: {
        cp: 3.0,
        constraints: { maxFraction: 0.5, solver: "hard" },
      },
      Corn_grain: { cp: 9.0 },
    },
    "shared/feeds.json": {
      Oats: { cp: 12.0, type: "energy" },
      barley: { cp: 11.0, type: "roughage" },
    },
    "shared/units.json": { definitions: [] },
  };
  for (const [rel, value] of Object.entries(files)) {
    const abs = join(root, rel);
    await mkdir(abs.slice(0, abs.lastIndexOf("/")), { recursive: true });
    await writeFile(abs, `${JSON.stringify(value, null, 2)}\n`);
  }
  return root;
}

async function runTwice(): Promise<{
  root: string;
  first: Map<string, string>;
  second: Map<string, string>;
}> {
  const root = await makePreview();
  const { readdir } = await import("node:fs/promises");
  async function snapshot(): Promise<Map<string, string>> {
    const out = new Map<string, string>();
    async function walk(dir: string, prefix: string): Promise<void> {
      for (const e of await readdir(dir, { withFileTypes: true })) {
        const abs = join(dir, e.name);
        const rel = prefix ? `${prefix}/${e.name}` : e.name;
        if (e.isDirectory()) await walk(abs, rel);
        else out.set(rel, await readFile(abs, "utf-8"));
      }
    }
    await walk(root, "");
    return out;
  }
  await buildFeedConstraints(root);
  const first = await snapshot();
  await buildFeedConstraints(root);
  const second = await snapshot();
  return { root, first, second };
}

describe("feed catalog + species constraints", () => {
  it("Test 1 — horse constraints use exactly the horse feed identifiers", async () => {
    const root = await makePreview();
    const { catalogKeys } = await buildFeedConstraints(root);
    assert.deepEqual(catalogKeys, ["Barley_straw", "Corn_grain"]);
    const horse = JSON.parse(
      await readFile(join(root, "horse", "feed-constraints.json"), "utf-8"),
    );
    const feeds = JSON.parse(
      await readFile(join(root, "horse", "feeds.json"), "utf-8"),
    );
    // Identifiers come straight from horse/feeds.json: no missing, no extras, no renames.
    assert.deepEqual(Object.keys(horse), Object.keys(feeds));
    assert.deepEqual(Object.keys(horse), ["Barley_straw", "Corn_grain"]);
  });

  it("stale feed-catalog.json is removed with its provenance", async () => {
    const root = await makePreview();
    const catalogAbs = join(root, "shared", "feed-catalog.json");
    await writeFile(catalogAbs, JSON.stringify({ Barley_straw: {} }));
    const mapAbs = join(root, "transformation-map.json");
    await writeFile(
      mapAbs,
      JSON.stringify({
        version: 1,
        scope: "data/",
        generatedBy: "earlier",
        transformations: [
          {
            sourceFile: "horse/feeds.json",
            sourcePath: "$",
            destFile: "shared/feed-catalog.json",
            destPath: "$",
            type: "derived",
            detail: "stale catalog entry",
          },
        ],
        review: [],
      }),
    );
    await buildFeedConstraints(root);
    let gone = false;
    try {
      await readFile(catalogAbs, "utf-8");
    } catch {
      gone = true;
    }
    assert.equal(gone, true);
    const map = JSON.parse(await readFile(mapAbs, "utf-8"));
    assert.ok(
      !map.transformations.some(
        (t: { destFile: string }) => t.destFile === "shared/feed-catalog.json",
      ),
    );
  });

  it("Test 2 — every preview species gets a constraints file", async () => {
    const root = await makePreview();
    const { species } = await buildFeedConstraints(root);
    assert.deepEqual(species, ["dairy", "horse"]);
    for (const s of species) {
      JSON.parse(
        await readFile(join(root, s, "feed-constraints.json"), "utf-8"),
      );
    }
  });

  it("Test 3 — horse uses catalog keys; others use shared keys plus own extras", async () => {
    const root = await makePreview();
    const { catalogKeys } = await buildFeedConstraints(root);
    const horse = JSON.parse(
      await readFile(join(root, "horse", "feed-constraints.json"), "utf-8"),
    );
    assert.deepEqual(Object.keys(horse), catalogKeys);
    const dairy = JSON.parse(
      await readFile(join(root, "dairy", "feed-constraints.json"), "utf-8"),
    );
    // Shared identifiers first, then dairy-only keys; no horse ids imported.
    assert.deepEqual(Object.keys(dairy), [
      "Oats",
      "barley",
      "Barley_straw",
      "Corn_grain",
    ]);
  });

  it("Test 4 — extraction identity: all fields, exact values", async () => {
    const cases: Record<string, unknown>[] = [
      { maxFraction: 0.3, warningFraction: 0.25 },
      {
        minKg: 0.1,
        maxKg: 2,
        solver: "warning",
        warningMessage: "m",
        recommendation: "r",
      },
      { solver: "none" },
      {},
    ];
    for (const original of cases) {
      const norm = normalizeConstraints(original);
      assert.equal(
        canonicalize(denormalizeConstraints(norm)),
        canonicalize(original),
      );
    }
    const root = await makePreview();
    await buildFeedConstraints(root);
    const horse = JSON.parse(
      await readFile(join(root, "horse", "feed-constraints.json"), "utf-8"),
    );
    assert.equal(
      canonicalize(denormalizeConstraints(horse.Barley_straw)),
      canonicalize({
        maxFraction: 0.3,
        minKg: 0.1,
        maxKg: 2,
        solver: "warning",
        warningMessage: "Too much straw.",
        recommendation: "Use less.",
      }),
    );
    // No invented units: limits carry raw values only.
    assert.deepEqual(horse.Barley_straw.limits.maxFraction, { value: 0.3 });
  });

  it("Test 5 — species isolation: no copied constraints", async () => {
    const root = await makePreview();
    await buildFeedConstraints(root);
    const dairy = JSON.parse(
      await readFile(join(root, "dairy", "feed-constraints.json"), "utf-8"),
    );
    // Dairy keeps its OWN values…
    assert.equal(
      canonicalize(denormalizeConstraints(dairy.Barley_straw)),
      canonicalize({ maxFraction: 0.5, solver: "hard" }),
    );
    // …shared identifiers stay empty (no horse values leak in)…
    assert.deepEqual(dairy.Oats, {});
    assert.deepEqual(dairy.barley, {});
    // …and feeds dairy never constrained stay empty too.
    assert.deepEqual(dairy.Corn_grain, {});
  });

  it("Test 6 — no nutritional composition in constraint files", async () => {
    const root = await makePreview();
    await buildFeedConstraints(root);
    const horse = JSON.parse(
      await readFile(join(root, "horse", "feed-constraints.json"), "utf-8"),
    );
    const flat = JSON.stringify(horse.Barley_straw);
    for (const field of [
      "cp",
      "protein",
      "energy",
      "dm",
      "ndf",
      "adf",
      "ash",
      "fat",
      "fiber",
      "type",
    ]) {
      assert.ok(!new RegExp(`"${field}"\\s*:`).test(flat), `${field} leaked`);
    }
    // …unless the field lived inside the original constraints object.
    const tricky = normalizeConstraints({ cp: 5, maxFraction: 0.2 } as Record<
      string,
      unknown
    >);
    assert.equal(
      canonicalize(denormalizeConstraints(tricky)),
      canonicalize({ cp: 5, maxFraction: 0.2 }),
    );
  });

  it("Test 7 — empty constraints stay empty, no fabricated defaults", async () => {
    const root = await makePreview();
    await buildFeedConstraints(root);
    const dairy = JSON.parse(
      await readFile(join(root, "dairy", "feed-constraints.json"), "utf-8"),
    );
    assert.deepEqual(dairy.Oats, {});
    assert.deepEqual(dairy.Corn_grain, {});
    assert.ok(!("maxFraction" in dairy.Oats));
    assert.ok(!("solver" in dairy.Oats));
  });

  it("Test 8 — cleanup removes only the extracted field", async () => {
    const root = await makePreview();
    await buildFeedConstraints(root);
    const feeds = JSON.parse(
      await readFile(join(root, "horse", "feeds.json"), "utf-8"),
    );
    assert.deepEqual(feeds.Barley_straw, { cp: 3.2, dm: 88, type: "roughage" });
    assert.deepEqual(feeds.Corn_grain, { cp: 9.1, dm: 88, type: "energy" });
  });

  it("Test 9 — provenance recorded, old entries preserved", async () => {
    const root = await makePreview();
    const mapAbs = join(root, "transformation-map.json");
    await writeFile(
      mapAbs,
      JSON.stringify({
        version: 1,
        scope: "data/",
        generatedBy: "earlier",
        transformations: [
          {
            sourceFile: "a.json",
            sourcePath: "$",
            destFile: "b.json",
            destPath: "$",
            type: "moved",
            detail: "older entry",
          },
        ],
        review: [],
      }),
    );
    await buildFeedConstraints(root);
    const map = JSON.parse(await readFile(mapAbs, "utf-8"));
    assert.ok(
      map.transformations.some((t: { type: string }) => t.type === "moved"),
      "older entries preserved",
    );
    const catalogEntry = map.transformations.find(
      (t: { type: string; destFile: string }) =>
        t.type === "derived" && t.destFile === "shared/feed-catalog.json",
    );
    assert.equal(
      catalogEntry,
      undefined,
      "retired catalog leaves no provenance",
    );
    const horseEntry = map.transformations.find(
      (t: { type: string; destFile: string }) =>
        t.type === "extracted" && t.destFile === "horse/feed-constraints.json",
    );
    assert.ok(horseEntry, "horse extraction recorded");
    assert.ok(
      (horseEntry.sourceFile as string).endsWith("horse/feeds.json"),
      "horse entry traces to horse feeds as source",
    );
    assert.ok(
      map.transformations.some(
        (t: { type: string; destFile: string }) =>
          t.type === "extracted" &&
          t.destFile === "horse/feed-constraints.json",
      ),
    );
    const dairyEntry = map.transformations.find(
      (t: { type: string; destFile: string }) =>
        t.type === "extracted" && t.destFile === "dairy/feed-constraints.json",
    );
    assert.ok(dairyEntry, "dairy entry recorded");
    assert.ok(
      (dairyEntry.sourceFile as string).endsWith("dairy/feeds.json"),
      "non-horse entry traces to its own species feeds",
    );
  });

  it("Test 10 — determinism: second run is byte-identical, no map growth", async () => {
    const { first, second } = await runTwice();
    assert.deepEqual([...second.keys()].sort(), [...first.keys()].sort());
    for (const [rel, content] of first) {
      assert.equal(second.get(rel), content, rel);
    }
  });

  it("re-runs preserve extracted data instead of clobbering with empties", async () => {
    const { root } = await runTwice();
    const horse = JSON.parse(
      await readFile(join(root, "horse", "feed-constraints.json"), "utf-8"),
    );
    assert.ok(Object.keys(horse.Barley_straw).length > 0);
    const dairy = JSON.parse(
      await readFile(join(root, "dairy", "feed-constraints.json"), "utf-8"),
    );
    assert.ok(Object.keys(dairy.Barley_straw).length > 0);
    const map = JSON.parse(
      await readFile(join(root, "transformation-map.json"), "utf-8"),
    );
    const extracted = map.transformations.filter(
      (t: { type: string }) => t.type === "extracted",
    );
    // One entry per species file — re-runs must not duplicate map entries.
    const dests = extracted.map((t: { destFile: string }) => t.destFile);
    assert.deepEqual([...new Set(dests)].sort(), dests.sort());
    // History preserved: dairy still records its extraction, not an "empty" claim.
    const dairyEntry = extracted.find(
      (t: { destFile: string }) => t.destFile === "dairy/feed-constraints.json",
    );
    assert.ok(dairyEntry.detail.includes("extracted losslessly"));
  });

  it("discoverPreviewSpecies finds meta-bearing dirs, sorted", async () => {
    const root = await makePreview();
    assert.deepEqual(await discoverPreviewSpecies(root), ["dairy", "horse"]);
  });
});
