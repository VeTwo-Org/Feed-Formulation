import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  GLOBAL_SECTIONS,
  SPECIES_MOVES,
  migrateUnitFilenames,
  rewriteMapUnitPaths,
  splitSpeciesUnits,
  unitFilename,
} from "./units-split";
import { canonicalize } from "./forensics-duplicates";

const META = { id: "x", name: "X", schemaVersion: 1, dataVersion: "1.0.0" };

/** Fixture preview mirroring real shapes at small scale. */
async function makePreview(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "units-split-"));
  const files: Record<string, unknown> = {
    "shared/units.json": {
      animal: { weight: "kg" },
      economics: { cost: "c" },
      feed: { asFed: "kg" },
      feedConstraints: { fraction: "%" },
      mineralsLimits: { min: "g" },
      requirements: { cp: "g/day", de: "Mcal/day" },
      solver: { x: "y" },
    },
    "shared/feed-units.json": {
      feedUnits: { dm: "%" },
      generalFeedsUnits: { cp: "%" },
    },
    "horse/meta.json": { ...META, id: "horse", name: "Horse" },
    "horse/mineral-requirements.json": {
      adult: { na: 1 },
      mineralUnits: { na: "%" },
    },
    "horse/requirements.json": {
      adult: { cp: 100 },
      requirementsUnits: { cp: "g" },
    },
    "horse/dry-matter-basis.json": {
      DMbasis100: { cp: 10 },
      units: { de: "Mcal" },
    },
    "dairy/meta.json": { ...META, id: "dairy", name: "Dairy" },
    "dairy/requirements.json": {
      cow: { cp: 200 },
      requirementsUnits: { cp: "g" },
    },
    "dairy/dry-matter-intake.json": {
      data: { a: 1 },
      units: "% BW",
    },
    "beef/meta.json": { ...META, id: "beef", name: "Beef" },
    "beef/requirements.json": {
      heifer: { requirements: { w: 1 } },
      steer: { requirements: { w: 2 } },
      requirementsUnits: { heifer: { dm: "Kg" }, steer: { dm: "Kg" } },
    },
    "goat/meta.json": { ...META, id: "goat", name: "Goat" },
    "goat/requirements.json": { goat: { cp: 50 } },
    "sheep/meta.json": { ...META, id: "sheep", name: "Sheep" },
    "sheep/requirements.json": {
      ewe: { cp: 60 },
      requirementsUnits: { cp: "g" },
    },
    "rabbit/meta.json": { ...META, id: "rabbit", name: "Rabbit" },
    "rabbit/requirements.json": {
      growth: { cp: 70 },
      requirementsUnits: { cp: "g" },
    },
    "poultry/meta.json": { ...META, id: "poultry", name: "Poultry" },
    "poultry/feeds.json": {},
    "transformation-map.json": {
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
    },
  };
  for (const [rel, value] of Object.entries(files)) {
    const abs = join(root, rel);
    await mkdir(abs.slice(0, abs.lastIndexOf("/")), { recursive: true });
    await writeFile(abs, `${JSON.stringify(value, null, 2)}\n`);
  }
  return root;
}

async function listJson(dir: string, base = ""): Promise<string[]> {
  const { readdir } = await import("node:fs/promises");
  const out: string[] = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...(await listJson(join(dir, e.name), rel)));
    else if (e.name.endsWith(".json")) out.push(rel);
  }
  return out.sort();
}

describe("units ownership split", () => {
  it("Test 1 — every species has <species>-unit.json, valid JSON", async () => {
    const root = await makePreview();
    await splitSpeciesUnits(root);
    for (const s of [
      "horse",
      "dairy",
      "beef",
      "goat",
      "sheep",
      "rabbit",
      "poultry",
    ]) {
      JSON.parse(await readFile(join(root, s, `${s}-unit.json`), "utf-8"));
    }
  });

  it("Test 2 — shared registry contains only the global sections", async () => {
    const root = await makePreview();
    await splitSpeciesUnits(root);
    const shared = JSON.parse(
      await readFile(join(root, "shared", "units.json"), "utf-8"),
    );
    assert.deepEqual(Object.keys(shared).sort(), [...GLOBAL_SECTIONS].sort());
  });

  it("Test 3 — horse units conserved with semantic names", async () => {
    const root = await makePreview();
    await splitSpeciesUnits(root);
    const units = JSON.parse(
      await readFile(join(root, "horse", "horse-unit.json"), "utf-8"),
    );
    assert.deepEqual(Object.keys(units).sort(), [
      "dryMatterBasis",
      "mineralUnits",
      "requirementsUnits",
    ]);
    assert.deepEqual(units.mineralUnits, { na: "%" });
    assert.deepEqual(units.requirementsUnits, { cp: "g" });
    assert.deepEqual(units.dryMatterBasis, { de: "Mcal" });
    // Sources stripped, siblings intact.
    const req = JSON.parse(
      await readFile(join(root, "horse", "requirements.json"), "utf-8"),
    );
    assert.deepEqual(req, { adult: { cp: 100 } });
  });

  it("Test 4 — dairy units conserved including intake units", async () => {
    const root = await makePreview();
    await splitSpeciesUnits(root);
    const units = JSON.parse(
      await readFile(join(root, "dairy", "dairy-unit.json"), "utf-8"),
    );
    assert.deepEqual(units.requirementsUnits, { cp: "g" });
    assert.deepEqual(units.dryMatterIntake, { units: "% BW" });
    const dmi = JSON.parse(
      await readFile(join(root, "dairy", "dry-matter-intake.json"), "utf-8"),
    );
    assert.deepEqual(dmi, { data: { a: 1 } });
  });

  it("Test 5 — rabbit units conserved", async () => {
    const root = await makePreview();
    await splitSpeciesUnits(root);
    const units = JSON.parse(
      await readFile(join(root, "rabbit", "rabbit-unit.json"), "utf-8"),
    );
    assert.deepEqual(units, { requirementsUnits: { cp: "g" } });
  });

  it("Test 6 — sheep units conserved", async () => {
    const root = await makePreview();
    await splitSpeciesUnits(root);
    const units = JSON.parse(
      await readFile(join(root, "sheep", "sheep-unit.json"), "utf-8"),
    );
    assert.deepEqual(units, { requirementsUnits: { cp: "g" } });
  });

  it("Test 7 — beef heifer/steer stay distinguishable", async () => {
    const root = await makePreview();
    await splitSpeciesUnits(root);
    const units = JSON.parse(
      await readFile(join(root, "beef", "beef-unit.json"), "utf-8"),
    );
    assert.deepEqual(Object.keys(units), ["requirementsUnits"]);
    assert.deepEqual(Object.keys(units.requirementsUnits).sort(), [
      "heifer",
      "steer",
    ]);
    assert.deepEqual(units.requirementsUnits.heifer, { dm: "Kg" });
    const req = JSON.parse(
      await readFile(join(root, "beef", "requirements.json"), "utf-8"),
    );
    assert.ok(!("requirementsUnits" in req));
  });

  it("Test 8 — empty species truly empty, nothing copied in", async () => {
    const root = await makePreview();
    await splitSpeciesUnits(root);
    for (const s of ["goat", "poultry"]) {
      const units = JSON.parse(
        await readFile(join(root, s, `${s}-unit.json`), "utf-8"),
      );
      assert.deepEqual(units, {});
    }
    const flat = JSON.stringify([
      JSON.parse(await readFile(join(root, "goat", "goat-unit.json"), "utf-8")),
      JSON.parse(
        await readFile(join(root, "poultry", "poultry-unit.json"), "utf-8"),
      ),
    ]);
    assert.ok(!flat.includes("requirementsUnits"));
  });

  it("Test 9 — feed units stay feed-owned, never duplicated per species", async () => {
    const root = await makePreview();
    await splitSpeciesUnits(root);
    const feedUnits = JSON.parse(
      await readFile(join(root, "shared", "feed-units.json"), "utf-8"),
    );
    assert.deepEqual(Object.keys(feedUnits).sort(), [
      "feedUnits",
      "generalFeedsUnits",
    ]);
    for (const s of [
      "horse",
      "dairy",
      "beef",
      "goat",
      "sheep",
      "rabbit",
      "poultry",
    ]) {
      const units = JSON.parse(
        await readFile(join(root, s, `${s}-unit.json`), "utf-8"),
      );
      assert.ok(!("feedUnits" in units), `${s} duplicates feedUnits`);
      assert.ok(
        !("generalFeedsUnits" in units),
        `${s} duplicates generalFeedsUnits`,
      );
    }
  });

  it("Test 10 — no species duplicates a shared definition", async () => {
    const root = await makePreview();
    await splitSpeciesUnits(root);
    const shared = JSON.parse(
      await readFile(join(root, "shared", "units.json"), "utf-8"),
    );
    const sharedValues = Object.values(shared).map(canonicalize);
    // Top-level species tables only: nested fragments of a species-owned
    // table are part of that table, not duplicated shared definitions.
    for (const s of ["horse", "dairy", "beef", "sheep", "rabbit"]) {
      const units = JSON.parse(
        await readFile(join(root, s, `${s}-unit.json`), "utf-8"),
      );
      for (const v of Object.values(units)) {
        assert.ok(
          !sharedValues.includes(canonicalize(v)),
          `${s} duplicates a shared section`,
        );
      }
    }
  });

  it("Test 11 — no provenance metadata inside units files", async () => {
    const root = await makePreview();
    await splitSpeciesUnits(root);
    const forbidden = new Set(["sources", "source", "file", "path", "id"]);
    async function keysOf(n: unknown, acc: Set<string>): Promise<void> {
      if (n === null || typeof n !== "object") return;
      if (Array.isArray(n)) {
        for (const x of n) await keysOf(x, acc);
        return;
      }
      for (const [k, v] of Object.entries(n)) {
        acc.add(k);
        await keysOf(v, acc);
      }
    }
    for (const s of [
      "horse",
      "dairy",
      "beef",
      "goat",
      "sheep",
      "rabbit",
      "poultry",
    ]) {
      const found = new Set<string>();
      await keysOf(
        JSON.parse(await readFile(join(root, s, `${s}-unit.json`), "utf-8")),
        found,
      );
      for (const bad of forbidden)
        assert.ok(!found.has(bad), `${s}: ${bad} leaked`);
    }
    const sharedFound = new Set<string>();
    await keysOf(
      JSON.parse(await readFile(join(root, "shared", "units.json"), "utf-8")),
      sharedFound,
    );
    for (const bad of forbidden)
      assert.ok(!sharedFound.has(bad), `shared: ${bad} leaked`);
  });

  it("Test 12 — moved values equal source values exactly", async () => {
    const root = await makePreview();
    const before = JSON.parse(
      await readFile(join(root, "horse", "dry-matter-basis.json"), "utf-8"),
    );
    await splitSpeciesUnits(root);
    const after = JSON.parse(
      await readFile(join(root, "horse", "horse-unit.json"), "utf-8"),
    );
    assert.equal(
      canonicalize(after.dryMatterBasis),
      canonicalize(before.units),
    );
  });

  it("Test 13 — map traces every move, history preserved", async () => {
    const root = await makePreview();
    await splitSpeciesUnits(root);
    const map = JSON.parse(
      await readFile(join(root, "transformation-map.json"), "utf-8"),
    );
    assert.ok(
      map.transformations.some(
        (t: { type: string }) => t.type === "moved" && t.destFile === "b.json",
      ),
      "older entries preserved",
    );
    const moves = map.transformations.filter(
      (t: { type: string; sourceFile: string }) =>
        t.type === "moved" && !["a.json", "b.json"].includes(t.sourceFile),
    );
    assert.equal(moves.length, SPECIES_MOVES.length);
    for (const m of moves) {
      assert.ok(
        m.sourceFile && m.sourcePath && m.destFile && m.destPath && m.detail,
      );
    }
  });

  it("Test 14 — no cross-species contamination", async () => {
    const root = await makePreview();
    await splitSpeciesUnits(root);
    const horse = JSON.parse(
      await readFile(join(root, "horse", "horse-unit.json"), "utf-8"),
    );
    const dairy = JSON.parse(
      await readFile(join(root, "dairy", "dairy-unit.json"), "utf-8"),
    );
    // Horse-exclusive content must not appear in dairy and vice versa.
    assert.ok(!canonicalize(dairy).includes('"mineralUnits"'));
    assert.ok(!canonicalize(horse).includes('"dryMatterIntake"'));
    assert.ok(!canonicalize(horse).includes("% BW"));
  });

  it("Test 15 — deterministic and idempotent", async () => {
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
    await splitSpeciesUnits(root);
    const first = await snapshot();
    await splitSpeciesUnits(root);
    const second = await snapshot();
    assert.deepEqual([...second.keys()].sort(), [...first.keys()].sort());
    for (const [rel, content] of first) {
      assert.equal(second.get(rel), content, rel);
    }
  });

  it("refuses when shared registry is not the global set", async () => {
    const root = await makePreview();
    await writeFile(
      join(root, "shared", "units.json"),
      JSON.stringify({ animal: {}, horseStuff: {} }),
    );
    await assert.rejects(
      splitSpeciesUnits(root),
      /not the expected global registry/,
    );
  });

  it("collision with human content aborts", async () => {
    const root = await makePreview();
    await writeFile(
      join(root, "dairy", "dairy-unit.json"),
      JSON.stringify({ requirementsUnits: { other: true } }),
    );
    await assert.rejects(splitSpeciesUnits(root), /collision/);
  });
});

describe("units.json → <species>-unit.json rename migration", () => {
  it("unitFilename derives the per-species name", async () => {
    assert.equal(unitFilename("sheep"), "sheep/sheep-unit.json");
    assert.equal(unitFilename("horse"), "horse/horse-unit.json");
  });

  it("moves old files byte-identically and rewrites map entries", async () => {
    const root = await mkdtemp(join(tmpdir(), "units-rename-"));
    const oldContent = `${JSON.stringify({ requirementsUnits: { cp: "g" } }, null, 2)}\n`;
    await mkdir(join(root, "sheep"), { recursive: true });
    await mkdir(join(root, "shared"), { recursive: true });
    await writeFile(
      join(root, "sheep", "meta.json"),
      JSON.stringify({ id: "x" }),
    );
    await writeFile(join(root, "sheep", "units.json"), oldContent);
    const map = {
      version: 1,
      transformations: [
        {
          sourceFile: "shared/units.json",
          sourcePath: "$.definitions[x]",
          destFile: "sheep/units.json",
          destPath: "$.requirementsUnits",
          type: "moved",
          detail: "older entry",
        },
        {
          sourceFile: "a.json",
          sourcePath: "$",
          destFile: "shared/units.json",
          destPath: "$",
          type: "moved",
          detail: "unrelated entry",
        },
      ],
      review: [],
    };
    const renamed = await migrateUnitFilenames(root, ["sheep"]);
    assert.deepEqual(renamed, ["sheep/sheep-unit.json"]);
    assert.equal(
      await readFile(join(root, "sheep", "sheep-unit.json"), "utf-8"),
      oldContent,
    );
    let gone = false;
    try {
      await readFile(join(root, "sheep", "units.json"), "utf-8");
    } catch {
      gone = true;
    }
    assert.equal(gone, true);
    assert.equal(rewriteMapUnitPaths(map, ["sheep"]), true);
    assert.ok(
      map.transformations.some(
        (t: { destFile: string }) => t.destFile === "sheep/sheep-unit.json",
      ),
    );
    assert.ok(
      !map.transformations.some(
        (t: { destFile: string }) => t.destFile === "sheep/units.json",
      ),
    );
    assert.ok(
      map.transformations.some(
        (t: { destFile: string }) => t.destFile === "shared/units.json",
      ),
      "unrelated entries untouched",
    );
  });

  it("identical old+new content cleans up the old file", async () => {
    const root = await mkdtemp(join(tmpdir(), "units-rename-"));
    const content = `${JSON.stringify({ requirementsUnits: { cp: "g" } }, null, 2)}\n`;
    await mkdir(join(root, "sheep"), { recursive: true });
    await writeFile(
      join(root, "sheep", "meta.json"),
      JSON.stringify({ id: "x" }),
    );
    await writeFile(join(root, "sheep", "units.json"), content);
    await writeFile(join(root, "sheep", "sheep-unit.json"), content);
    const renamed = await migrateUnitFilenames(root, ["sheep"]);
    assert.deepEqual(renamed, ["sheep/sheep-unit.json"]);
  });

  it("conflicting duplicates abort instead of guessing", async () => {
    const root = await mkdtemp(join(tmpdir(), "units-rename-"));
    await mkdir(join(root, "sheep"), { recursive: true });
    await writeFile(
      join(root, "sheep", "meta.json"),
      JSON.stringify({ id: "x" }),
    );
    await writeFile(
      join(root, "sheep", "units.json"),
      JSON.stringify({ a: 1 }),
    );
    await writeFile(
      join(root, "sheep", "sheep-unit.json"),
      JSON.stringify({ b: 2 }),
    );
    await assert.rejects(
      migrateUnitFilenames(root, ["sheep"]),
      /refusing to guess/,
    );
  });

  it("rewrite is a no-op when nothing matches", async () => {
    const map = { transformations: [{ destFile: "shared/units.json" }] };
    assert.equal(rewriteMapUnitPaths(map, ["sheep"]), false);
  });
});
