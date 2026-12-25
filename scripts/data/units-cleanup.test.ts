import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { cleanupUnits, planCleanup } from "./units-cleanup";
import { canonicalize } from "./forensics-duplicates";
import type { UnitDefinition } from "./units-consolidate";

const def = (
  id: string,
  key: string,
  value: unknown,
  sources: [string, string][],
): UnitDefinition => ({
  id,
  key,
  value,
  sources: sources.map(([file, path]) => ({ file, path })),
});

/** Fixture preview mirroring the real shapes at small scale. */
async function makePreview(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "units-cleanup-"));
  const files: Record<string, unknown> = {
    "shared/units.json": {
      definitions: [
        def("def-001", "animal", { weight: "kg" }, [
          ["shared/units.json", "$.animal"],
        ]),
        def(
          "def-002",
          "units",
          {
            minerals_unit: { na: "%" },
            requirements_units: { cp: "g" },
            DMbasis: { de: "Mcal" },
          },
          [["proposed/horse/requirements.json", "$.units"]],
        ),
        def("def-003", "Units", { dm: "%" }, [
          ["shared/feed-units.json", "$.Units"],
        ]),
        def("def-004", "units", { cp: "%" }, [
          ["shared/general-feeds.json", "$.units"],
        ]),
        def("def-005", "unit", "g/day", [
          ["proposed/horse/minerals.json", "$.calcium.unit"],
          ["proposed/horse/minerals.json", "$.phosphorus.unit"],
        ]),
        def("def-006", "units", { dm: "Kg" }, [
          ["proposed/beef/requirements.json", "$.heifer.units"],
          ["proposed/beef/requirements.json", "$.steer.units"],
        ]),
      ],
    },
    "horse/requirements.json": { adult: { cp: 100 } },
    "horse/minerals-limits.json": {
      calcium: { unit: "g/day", min: 1 },
      phosphorus: { unit: "g/day", min: 2 },
    },
    "beef/requirements.json": {
      heifer: { requirements: { w: 100 } },
      steer: { requirements: { w: 200 } },
    },
    "beef/meta.json": {
      id: "beef",
      name: "Beef",
      schemaVersion: 1,
      dataVersion: "1.0.0",
    },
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
    "report.json": { recordOverlaps: [], cleanup: [] },
    "report.json": { recordOverlaps: [], cleanup: [] },
  };
  for (const [rel, value] of Object.entries(files)) {
    const abs = join(root, rel);
    await mkdir(abs.slice(0, abs.lastIndexOf("/")), { recursive: true });
    await writeFile(abs, `${JSON.stringify(value, null, 2)}\n`);
  }
  return root;
}

describe("units cleanup", () => {
  it("plan resolves moves by key+provenance, never by generated id", async () => {
    const root = await makePreview();
    const catalog = JSON.parse(
      await readFile(join(root, "shared", "units.json"), "utf-8"),
    );
    // Scramble the ids: the plan must still resolve by content+provenance.
    catalog.definitions.forEach((d: { id: string }, i: number) => {
      d.id = `zzz-${i}`;
    });
    const plan = planCleanup(catalog.definitions);
    assert.ok(plan.keepIds.length === 1);
    assert.ok(plan.moves.some((m) => m.destFile === "horse/requirements.json"));
    assert.equal(plan.dropIds.length, 1);
  });

  it("keeps only provenance-clean global defs, fails on uncovered species defs", async () => {
    const plan = planCleanup([
      def("d1", "animal", { w: 1 }, [["shared/units.json", "$.animal"]]),
      def("d2", "units", { cp: "g" }, [
        ["proposed/horse/requirements.json", "$.units"],
      ]),
      def("d3", "Units", { dm: "%" }, [["shared/feed-units.json", "$.Units"]]),
      def("d4", "unit", "g/day", [
        ["proposed/horse/minerals.json", "$.calcium.unit"],
      ]),
    ]);
    assert.deepEqual(plan.keepIds, ["d1"]);
    assert.throws(
      () =>
        planCleanup([
          def("d9", "units", { x: 1 }, [
            ["proposed/goat/requirements.json", "$.units"],
          ]),
        ]),
      /species provenance but no move rule/,
    );
  });

  it("Test 1+2 — shared registry holds only globals, no orphan unit keys", async () => {
    const root = await makePreview();
    await cleanupUnits(root);
    const cleaned = JSON.parse(
      await readFile(join(root, "shared", "units.json"), "utf-8"),
    );
    assert.deepEqual(Object.keys(cleaned), ["animal"]);
    assert.deepEqual(cleaned, { animal: { weight: "kg" } });
    const flat = JSON.stringify(cleaned);
    for (const orphan of [
      '"units"',
      '"unit"',
      '"unites"',
      '"sources"',
      '"path"',
    ]) {
      assert.ok(!flat.includes(orphan), `${orphan} leaked into registry`);
    }
  });

  it("Test 3 — species values land intact in their domain files", async () => {
    const root = await makePreview();
    await cleanupUnits(root);
    const req = JSON.parse(
      await readFile(join(root, "horse", "requirements.json"), "utf-8"),
    );
    assert.deepEqual(req.requirementsUnits, { cp: "g" });
    assert.deepEqual(req.adult, { cp: 100 });
    const mineralReq = JSON.parse(
      await readFile(join(root, "horse", "mineral-requirements.json"), "utf-8"),
    );
    assert.deepEqual(mineralReq.mineralUnits, { na: "%" });
    const dmBasis = JSON.parse(
      await readFile(join(root, "horse", "dry-matter-basis.json"), "utf-8"),
    );
    assert.deepEqual(dmBasis.units, { de: "Mcal" });
    // Category distinction preserved by nesting, not flattening:
    const beef = JSON.parse(
      await readFile(join(root, "beef", "requirements.json"), "utf-8"),
    );
    assert.deepEqual(beef.requirementsUnits, {
      heifer: { dm: "Kg" },
      steer: { dm: "Kg" },
    });
    assert.deepEqual(beef.heifer.requirements, { w: 100 });
  });

  it("Test 4 — feed tables land distinctly in the feed domain", async () => {
    const root = await makePreview();
    await cleanupUnits(root);
    const feedUnits = JSON.parse(
      await readFile(join(root, "shared", "feed-units.json"), "utf-8"),
    );
    assert.deepEqual(Object.keys(feedUnits).sort(), [
      "feedUnits",
      "generalFeedsUnits",
    ]);
  });

  it("Test 5 — nutritional values untouched (ownership moves only)", async () => {
    const root = await makePreview();
    const before: Record<string, string> = {};
    for (const f of ["horse/requirements.json", "horse/minerals-limits.json"]) {
      before[f] = await readFile(join(root, f), "utf-8");
    }
    await cleanupUnits(root);
    // Non-units content byte-stable apart from added keys.
    const req = JSON.parse(
      await readFile(join(root, "horse", "requirements.json"), "utf-8"),
    );
    assert.deepEqual(req.adult, { cp: 100 });
    const minerals = JSON.parse(
      await readFile(join(root, "horse", "minerals-limits.json"), "utf-8"),
    );
    assert.equal(minerals.calcium.unit, "g/day");
    assert.equal(
      before["horse/minerals-limits.json"],
      await readFile(join(root, "horse/minerals-limits.json"), "utf-8"),
    );
  });

  it("Test 6 — no sources/file/path metadata in the final registry", async () => {
    const root = await makePreview();
    await cleanupUnits(root);
    const flat = await readFile(join(root, "shared", "units.json"), "utf-8");
    assert.ok(!flat.includes('"sources"'));
    assert.ok(!flat.includes('"file"'));
    assert.ok(!flat.includes('"path"'));
    assert.ok(!flat.includes("def-"));
  });

  it("Test 7 — map traces every migration, old entries preserved", async () => {
    const root = await makePreview();
    await cleanupUnits(root);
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
      (t: { type: string }) =>
        t.type === "moved" && t.sourceFile === "shared/units.json",
    );
    assert.ok(moves.length >= 2);
    for (const m of moves) {
      assert.ok(m.sourcePath.startsWith("$.definitions[def-"));
      assert.ok(m.destFile && m.destPath && m.detail);
    }
    assert.ok(
      map.transformations.some(
        (t: { type: string }) => t.type === "consolidated",
      ),
    );
  });

  it("Test 8 — catalog-local duplicates are gone from shared", async () => {
    const root = await makePreview();
    await cleanupUnits(root);
    const cleaned = JSON.parse(
      await readFile(join(root, "shared", "units.json"), "utf-8"),
    );
    // Only one definition family remains; unit tables live in domains now.
    assert.equal(Object.keys(cleaned).length, 1);
  });

  it("Test 9 — before/after conservation per removed definition", async () => {
    const root = await makePreview();
    const beforeCatalog = JSON.parse(
      await readFile(join(root, "shared", "units.json"), "utf-8"),
    );
    await cleanupUnits(root);
    // Every removed def value reappears under its mapped destination.
    const afterReq = JSON.parse(
      await readFile(join(root, "horse", "requirements.json"), "utf-8"),
    );
    const beforeDef = beforeCatalog.definitions.find(
      (d: { id: string }) => d.id === "def-002",
    )!;
    assert.equal(
      canonicalize(afterReq.requirementsUnits),
      canonicalize(
        (beforeDef.value as Record<string, unknown>)["requirements_units"],
      ),
    );
    // Dropped literal still represented where used.
    const minerals = JSON.parse(
      await readFile(join(root, "horse", "minerals-limits.json"), "utf-8"),
    );
    assert.equal(minerals.calcium.unit, "g/day");
    assert.equal(minerals.phosphorus.unit, "g/day");
  });

  it("Test 10 — second run changes nothing (idempotent)", async () => {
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
    await cleanupUnits(root);
    const first = await snapshot();
    const secondResult = await cleanupUnits(root);
    const second = await snapshot();
    assert.deepEqual([...second.keys()].sort(), [...first.keys()].sort());
    for (const [rel, content] of first) {
      assert.equal(second.get(rel), content, rel);
    }
    assert.deepEqual(secondResult.moved, []);
    assert.deepEqual(secondResult.dropped, []);
  });

  it("drop precondition fails safe when mineral records change", async () => {
    const root = await makePreview();
    await writeFile(
      join(root, "horse", "minerals-limits.json"),
      JSON.stringify({
        calcium: { unit: "g/month", min: 1 },
        phosphorus: { unit: "g/day", min: 2 },
      }),
    );
    const catalog = JSON.parse(
      await readFile(join(root, "shared", "units.json"), "utf-8"),
    );
    catalog.definitions = catalog.definitions.filter(
      (d: { key: string }) => !(d.key === "units" || d.key === "Units"),
    );
    catalog.definitions.push({
      id: "def-004",
      key: "unit",
      value: "g/day",
      sources: [
        { file: "proposed/horse/minerals.json", path: "$.calcium.unit" },
      ],
    });
    await writeFile(
      join(root, "shared", "units.json"),
      JSON.stringify(catalog),
    );
    await assert.rejects(cleanupUnits(root), /cannot drop/);
  });

  it("collision in destination aborts instead of overwriting", async () => {
    const root = await makePreview();
    await writeFile(
      join(root, "horse", "requirements.json"),
      JSON.stringify({
        adult: { cp: 100 },
        requirementsUnits: { other: true },
      }),
    );
    await assert.rejects(cleanupUnits(root), /collision/);
  });
});
