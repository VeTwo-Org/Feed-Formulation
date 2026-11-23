import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  buildNamingReport,
  buildOrgPlan,
  organizePreview,
  renderDest,
} from "./organize";
const META = { id: "x", name: "X", schemaVersion: 1, dataVersion: "1.0.0" };

/** Minimal preview fixture exercising moves, splits, strips and fills. */
async function makePreview(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "organize-"));
  const files: Record<string, unknown> = {
    "proposed/horse/meta.json": { ...META, id: "horse", name: "Horse" },
    "proposed/horse/feeds.json": {
      Corn_grain: { type: "energy", cp: 9 },
      cornSilage: { type: "roughage", cp: 3 },
    },
    "proposed/horse/requirements.json": {
      requirements: { adult: { cp: 100 } },
      minerals: { adult: { na: 1 } },
      consumptionRange: { adult: { total: [1, 2] } },
      DMbasis100: { adult: { cp: 10 } },
      DMbasis90: { adult: { cp: 9 } },
      units: { cp: "g" },
    },
    "proposed/horse/minerals.json": {
      calcium: { unit: "g/day", min: 1, max: 2 },
    },
    "proposed/dairy/meta.json": { ...META, id: "dairy", name: "Dairy" },
    "proposed/dairy/requirements.json": {
      requirements: { cow: { cp: 200 } },
      milk_production_by_fat_percentage: { f30: { cp: 70 } },
      live_weight_change_during_lactation: { up: { cp: 5 } },
      dry_matter_intake: { units: "%", tables: { a: 1 } },
      unites: { cp: "g" },
    },
    "proposed/sheep/meta.json": { ...META, id: "sheep", name: "Sheep" },
    "proposed/sheep/requirements.json": {
      requirements: { ewe: { cp: 50 } },
      concentrationsPercent: { ewe: { cp: 9 } },
      units: { cp: "g" },
    },
    "shared/units.json": {
      definitions: [
        { id: "def-001", key: "units", value: { cp: "g" }, sources: [] },
        {
          id: "def-002",
          key: "unites",
          value: { cp: "g" },
          sources: [],
        },
        {
          id: "def-003",
          key: "units",
          value: { units: "%", tables: { a: 1 } },
          sources: [],
        },
        { id: "def-004", key: "units", value: "%", sources: [] },
      ],
    },
    "shared/general-feeds.json": {
      feedStuff: { Oats: { type: "energy" } },
      units: { cp: "%" },
    },
    "shared/feed-units.json": { Units: { dm: "%" } },
    "report.json": {
      recordOverlaps: [
        {
          fileA: "a",
          keyA: "Corn_grain",
          fileB: "b",
          keyB: "cornSilage",
          verdict: "related records",
          evidence: "same stem",
        },
      ],
      cleanup: [],
    },
  };
  for (const [rel, value] of Object.entries(files)) {
    const abs = join(root, rel);
    await mkdir(abs.slice(0, abs.lastIndexOf("/")), { recursive: true });
    await writeFile(abs, `${JSON.stringify(value, null, 2)}\n`);
  }
  // Catalog must cover every removed table: extend with general-feeds units
  // and feed-units Units definitions.
  const catalogPath = join(root, "shared", "units.json");
  const catalog = JSON.parse(await readFile(catalogPath, "utf-8"));
  catalog.definitions.push(
    { id: "def-004", key: "units", value: { cp: "%" }, sources: [] },
    { id: "def-005", key: "Units", value: { dm: "%" }, sources: [] },
  );
  await writeFile(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`);
  return root;
}

async function listJson(dir: string, base = ""): Promise<string[]> {
  const { readdir } = await import("node:fs/promises");
  const out: string[] = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.name.startsWith("_staging")) continue;
    const rel = base ? `${base}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...(await listJson(join(dir, e.name), rel)));
    else if (e.name.endsWith(".json")) out.push(rel);
  }
  return out.sort();
}

describe("data:organize", () => {
  it("Test 1 — exactly one shared units catalog, byte-preserved", async () => {
    const root = await makePreview();
    const before = await readFile(join(root, "shared", "units.json"), "utf-8");
    await organizePreview(root);
    assert.equal(
      await readFile(join(root, "shared", "units.json"), "utf-8"),
      before,
    );
    assert.deepEqual(
      (await listJson(root)).filter((f) => f.endsWith("units.json")),
      ["shared/units.json"],
    );
  });

  it("Test 2 — no uncovered unit tables duplicated into species", async () => {
    const root = await makePreview();
    await organizePreview(root);
    for (const f of await listJson(root)) {
      if (!f.includes("/") || f.startsWith("shared/")) continue;
      const parsed = JSON.parse(await readFile(join(root, f), "utf-8"));
      const tables: string[] = [];
      const walk = (n: unknown, p: string): void => {
        if (n === null || typeof n !== "object") return;
        if (Array.isArray(n)) return n.forEach((x, i) => walk(x, `${p}[${i}]`));
        for (const [k, v] of Object.entries(n)) {
          const l = k.toLowerCase();
          if (
            (l === "units" || l === "unites" || l === "unit") &&
            v !== null &&
            typeof v === "object"
          ) {
            tables.push(`${f}:${p}.${k}`);
          } else walk(v, `${p}.${k}`);
        }
      };
      walk(parsed, "$");
      // Scalar unit fields (mineral records) are allowed; tables are not.
      assert.deepEqual(tables, [], f);
    }
    // Scalar record metadata survives:
    const minerals = JSON.parse(
      await readFile(join(root, "horse", "minerals.json"), "utf-8"),
    );
    assert.equal(minerals.calcium.unit, "g/day");
  });

  it("Test 3 — species datasets stay under their species", async () => {
    const root = await makePreview();
    const result = await organizePreview(root);
    assert.ok(result.species.includes("horse"));
    assert.ok(result.species.includes("dairy"));
    assert.ok(result.species.includes("sheep"));
    assert.ok(
      result.destFiles
        .filter((d) => !d.startsWith("shared/"))
        .every((d) => /^(horse|dairy|sheep)\//.test(d)),
    );
  });

  it("Test 4 — conflicting feed definitions are preserved unmerged", async () => {
    const root = await makePreview();
    await organizePreview(root);
    const horseFeeds = JSON.parse(
      await readFile(join(root, "horse", "feeds.json"), "utf-8"),
    );
    const sharedFeeds = JSON.parse(
      await readFile(join(root, "shared", "feeds.json"), "utf-8"),
    );
    assert.deepEqual(horseFeeds.Corn_grain, { type: "energy", cp: 9 });
    assert.deepEqual(horseFeeds.cornSilage, { type: "roughage", cp: 3 });
    assert.deepEqual(sharedFeeds, { Oats: { type: "energy" } });
  });

  it("Test 5 — splits preserve every concept", async () => {
    const root = await makePreview();
    await organizePreview(root);
    const req = JSON.parse(
      await readFile(join(root, "horse", "requirements.json"), "utf-8"),
    );
    assert.deepEqual(req, { adult: { cp: 100 } });
    assert.deepEqual(
      JSON.parse(
        await readFile(
          join(root, "horse", "mineral-requirements.json"),
          "utf-8",
        ),
      ),
      { adult: { na: 1 } },
    );
    assert.deepEqual(
      JSON.parse(
        await readFile(join(root, "dairy", "milk-production.json"), "utf-8"),
      ),
      { f30: { cp: 70 } },
    );
    // dry-matter-intake.json keeps tables; its catalog-covered units
    // subtree is stripped to shared/units.json (split-assembled files are
    // rebuilt; byte-moved files such as minerals.json keep scalar fields):
    assert.deepEqual(
      JSON.parse(
        await readFile(join(root, "dairy", "dry-matter-intake.json"), "utf-8"),
      ),
      { tables: { a: 1 } },
    );
  });

  it("Test 6 — no invented data; obsolete fills removed", async () => {
    const root = await makePreview();
    // Plant previous-task fills: a shared copy + an empty placeholder.
    await writeFile(
      join(root, "proposed", "sheep", "feeds.json"),
      JSON.stringify({ Oats: { type: "energy" } }),
    );
    await writeFile(join(root, "proposed", "sheep", "minerals.json"), "{}\n");
    const result = await organizePreview(root);
    const files = await listJson(root);
    assert.ok(!files.includes("sheep/feeds.json"));
    assert.ok(!files.includes("sheep/minerals.json"));
    assert.ok(
      result.map.transformations.some(
        (t) =>
          t.type === "removed" && t.sourceFile === "proposed/sheep/feeds.json",
      ),
    );
  });

  it("Test 7 — every move/split is represented in the map", async () => {
    const root = await makePreview();
    const result = await organizePreview(root);
    const map = JSON.parse(
      await readFile(join(root, "transformation-map.json"), "utf-8"),
    );
    assert.ok(map.transformations.length > 0);
    assert.equal(map.version, 1);
    assert.equal(map.scope, "data/");
    assert.ok(map.review.length >= 3, "static keep-decisions recorded");
    for (const t of map.transformations) {
      for (const f of [
        "sourceFile",
        "sourcePath",
        "destFile",
        "destPath",
        "type",
      ]) {
        assert.ok(t[f], `${f} present`);
      }
      assert.ok(
        ["moved", "split", "consolidated", "preserved", "removed"].includes(
          t.type,
        ),
      );
    }
  });

  it("buildOrgPlan aborts on unrouted keys instead of guessing", async () => {
    const files = new Map<string, unknown>([
      [
        "proposed/horse/requirements.json",
        {
          requirements: {},
          minerals: {},
          consumptionRange: {},
          DMbasis100: {},
          DMbasis90: {},
          units: { cp: "g" },
          mystery: { x: 1 },
        },
      ],
    ]);
    assert.throws(
      () =>
        buildOrgPlan({
          files,
          catalog: {
            definitions: [{ id: "def-001", key: "units", value: { cp: "g" } }],
          },
        }),
      /unrouted top-level key/,
    );
  });

  it("Test 8 — no input concept is lost", async () => {
    const root = await makePreview();
    const before: [string, unknown][] = [];
    for (const f of [
      "proposed/horse/requirements.json",
      "proposed/dairy/requirements.json",
    ]) {
      before.push([f, JSON.parse(await readFile(join(root, f), "utf-8"))]);
    }
    const result = await organizePreview(root);
    // Every top-level concept key of split sources lands in some dest file.
    for (const [file, value] of before) {
      for (const key of Object.keys(value as object)) {
        const covered = result.map.transformations.some(
          (t) =>
            t.sourceFile === file &&
            (t.sourcePath === "$" ||
              t.sourcePath === `$.${key}` ||
              t.sourcePath.startsWith(`$.${key}.`) ||
              t.sourcePath.startsWith(`$.${key}[`)),
        );
        assert.ok(covered, `${file} $.${key} accounted in map`);
      }
    }
  });

  it("Test 9 — every resulting JSON file parses", async () => {
    const root = await makePreview();
    await organizePreview(root);
    for (const f of await listJson(root)) {
      JSON.parse(await readFile(join(root, f), "utf-8"));
    }
  });

  it("unknown files are preserved with review, strict aborts stay safe", async () => {
    const root = await makePreview();
    await writeFile(
      join(root, "proposed", "sheep", "notes.json"),
      JSON.stringify({ hello: "world" }),
    );
    const result = await organizePreview(root);
    assert.deepEqual(
      JSON.parse(await readFile(join(root, "sheep", "notes.json"), "utf-8")),
      { hello: "world" },
    );
    assert.ok(
      result.map.review.some((r) =>
        r.topic.includes("proposed/sheep/notes.json"),
      ),
    );
  });

  it("naming report lists overlaps without renaming", async () => {
    const md = buildNamingReport({
      recordOverlaps: [
        {
          fileA: "a",
          keyA: "Corn_grain",
          fileB: "b",
          keyB: "cornSilage",
          verdict: "related records",
          evidence: "same stem",
        },
      ],
      cleanup: [],
    });
    assert.ok(md.includes("Corn_grain"));
    assert.ok(
      md.includes("Do not rename silently") ||
        md.includes("Nothing was renamed"),
    );
  });

  it("renderDest assembles multi-part files deterministically", async () => {
    const files = new Map<string, unknown>([
      ["s.json", { a: { x: 1 }, b: { y: 2 } }],
    ]);
    const out = renderDest(
      {
        kind: "assemble",
        parts: [
          { sourceFile: "s.json", sourcePath: "$.b", destKey: "b" },
          { sourceFile: "s.json", sourcePath: "$.a", destKey: "a" },
        ],
      },
      files,
    );
    assert.equal(
      out,
      `{\n  "b": {\n    "y": 2\n  },\n  "a": {\n    "x": 1\n  }\n}\n`,
    );
  });
});
