import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { auditRequirements, collectLeaves } from "./requirements-audit";

const META = { id: "x", name: "X", schemaVersion: 1, dataVersion: "1.0.0" };

const BASE_FILES: Record<string, unknown> = {
  "horse/meta.json": { ...META, id: "horse", name: "Horse" },
  "horse/requirements.json": { 200: { adult_minimum: { cp: 100 } } },
  "horse/mineral-requirements.json": { adult_minimum: { na: 1 } },
  "horse/minerals-limits.json": {
    calcium: { unit: "g/day", min: 1, max: 2 },
    phosphorus: { unit: "g/day", min: 1, max: 2 },
  },
  "dairy/meta.json": { ...META, id: "dairy", name: "Dairy" },
  "dairy/requirements.json": { maintenance: { cp: 200 } },
  "dairy/milk-production.json": { "3.0_fat": { cp: 70 } },
  "dairy/lactation.json": { weight_gain: { cp: 5 } },
  "dairy/dry-matter-intake.json": { data: { "10": 1 } },
  "beef/meta.json": { ...META, id: "beef", name: "Beef" },
  "beef/requirements.json": {
    heifer: { requirements: { cp: 10 } },
    steer: { requirements: { cp: 20 } },
  },
  "goat/meta.json": { ...META, id: "goat", name: "Goat" },
  "goat/requirements.json": { goat_requirements: { cp: 30 } },
  "sheep/meta.json": { ...META, id: "sheep", name: "Sheep" },
  "sheep/requirements.json": {
    requirements: { maintenance: { cp: 40 } },
    concentrationsPercent: { ewes: { cp: 9 } },
  },
  "rabbit/meta.json": { ...META, id: "rabbit", name: "Rabbit" },
  "rabbit/requirements.json": { growth: { cp: 50 } },
  "poultry/meta.json": { ...META, id: "poultry", name: "Poultry" },
  "poultry/requirements.json": {},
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

async function makePreview(
  overrides: Record<string, unknown> = {},
  omit: string[] = [],
): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "req-audit-"));
  const files: Record<string, unknown> = { ...BASE_FILES, ...overrides };
  for (const [rel, value] of Object.entries(files)) {
    if (omit.includes(rel)) continue;
    const abs = join(root, rel);
    await mkdir(abs.slice(0, abs.lastIndexOf("/")), { recursive: true });
    await writeFile(
      abs,
      typeof value === "string" ? value : `${JSON.stringify(value, null, 2)}\n`,
    );
  }
  return root;
}

async function snapshotFiles(root: string): Promise<Map<string, string>> {
  const { readdir } = await import("node:fs/promises");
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

describe("requirements audit", () => {
  it("A. expected species requirement files exist and parse", async () => {
    const root = await makePreview();
    const result = await auditRequirements(root);
    assert.deepEqual(result.species, [
      "beef",
      "dairy",
      "goat",
      "horse",
      "poultry",
      "rabbit",
      "sheep",
    ]);
    for (const f of result.filesChecked) {
      JSON.parse(await readFile(join(root, f), "utf-8"));
    }
    assert.ok(result.filesChecked.includes("horse/requirements.json"));
    assert.ok(result.filesChecked.includes("poultry/requirements.json"));
  });

  it("B. cross-species contamination fails loudly", async () => {
    const root = await makePreview({
      "dairy/requirements.json": { maintenance: { cp: 1 }, horse: { cp: 2 } },
    });
    await assert.rejects(
      auditRequirements(root),
      /cross-species contamination/,
    );
  });

  it("B2. unexpected species directory fails instead of guessing", async () => {
    const root = await makePreview();
    await mkdir(join(root, "camel"), { recursive: true });
    await writeFile(
      join(root, "camel", "meta.json"),
      JSON.stringify({ id: "camel" }),
    );
    await assert.rejects(
      auditRequirements(root),
      /unexpected species directory/,
    );
  });

  it("B3. generic shared/requirements.json is rejected", async () => {
    const root = await makePreview({ "shared/requirements.json": { cp: 1 } });
    await assert.rejects(
      auditRequirements(root),
      /generic shared requirements/,
    );
  });

  it("C. beef preserves heifer + steer with requirements tables", async () => {
    const root = await makePreview();
    await auditRequirements(root);
    const broken = await makePreview({
      "beef/requirements.json": { heifer: { requirements: { cp: 1 } } },
    });
    await assert.rejects(auditRequirements(broken), /heifer \+ steer/);
  });

  it("D. horse trio separation is enforced", async () => {
    const root = await makePreview({
      "horse/requirements.json": { 200: {}, minerals: { na: 1 } },
    });
    await assert.rejects(auditRequirements(root), /mineral domain mixed/);
    const root2 = await makePreview({
      "horse/mineral-requirements.json": {
        adult_minimum: { na: 1, tolerancePercent: 5 },
      },
    });
    await assert.rejects(auditRequirements(root2), /safety-limit marker/);
    const root3 = await makePreview();
    // minerals-limits.json missing calcium → fails
    await writeFile(
      join(root3, "horse", "minerals-limits.json"),
      JSON.stringify({ phosphorus: { unit: "g/day" } }),
    );
    await assert.rejects(
      auditRequirements(root3),
      /expected mineral record `calcium` missing/,
    );
  });

  it("E. unit registries fail, scalar unit fields pass", async () => {
    const root = await makePreview({
      "sheep/requirements.json": {
        requirements: { maintenance: { cp: 1 } },
        units: { cp: "g/day" },
      },
    });
    await assert.rejects(
      auditRequirements(root),
      /belongs in sheep\/sheep-unit\.json/,
    );
    const root2 = await makePreview({
      "sheep/requirements.json": {
        requirements: { maintenance: { cp: 1, unit: "g/day" } },
      },
    });
    await auditRequirements(root2); // scalar scientific field: allowed
  });

  it("F. poultry placeholder created empty, never copied, never overwritten", async () => {
    const root = await makePreview({}, ["poultry/requirements.json"]);
    const before = await snapshotFiles(root);
    assert.ok(!before.has("poultry/requirements.json"));
    const result = await auditRequirements(root);
    assert.deepEqual(result.created, ["poultry/requirements.json"]);
    assert.equal(
      await readFile(join(root, "poultry", "requirements.json"), "utf-8"),
      "{}\n",
    );
    const map = JSON.parse(
      await readFile(join(root, "transformation-map.json"), "utf-8"),
    );
    assert.ok(
      map.transformations.some(
        (t: { type: string; destFile: string }) =>
          t.type === "placeholder" &&
          t.destFile === "poultry/requirements.json",
      ),
    );
    // Existing poultry data is preserved, not overwritten or filled.
    const root2 = await makePreview({
      "poultry/requirements.json": { layer: { cp: 5 } },
    });
    await auditRequirements(root2);
    assert.deepEqual(
      JSON.parse(
        await readFile(join(root2, "poultry", "requirements.json"), "utf-8"),
      ),
      { layer: { cp: 5 } },
    );
    // Poultry must not receive another species' records: top-level horse key fails.
    const root3 = await makePreview({
      "poultry/requirements.json": { horse: { cp: 1 } },
    });
    await assert.rejects(
      auditRequirements(root3),
      /cross-species contamination/,
    );
  });

  it("G. leaf conservation holds and determinism is byte-exact", async () => {
    const root = await makePreview({}, ["poultry/requirements.json"]);
    const before = await snapshotFiles(root);
    await auditRequirements(root);
    const after = await snapshotFiles(root);
    // Only additions allowed: the placeholder file + map appends.
    for (const [rel, content] of before) {
      if (rel === "transformation-map.json") continue;
      assert.equal(after.get(rel), content, rel);
    }
    assert.equal(after.get("poultry/requirements.json"), "{}\n");
    // Leaf multisets identical apart from the (empty) placeholder + map.
    const leavesOf = (
      snap: Map<string, string>,
      exclude: string[],
    ): string[] => {
      const out: string[] = [];
      for (const [rel, content] of snap) {
        if (rel === exclude[0] || rel === "transformation-map.json") continue;
        collectLeaves(JSON.parse(content), "$", out);
      }
      return out.sort();
    };
    assert.deepEqual(
      leavesOf(after, ["poultry/requirements.json"]),
      leavesOf(before, ["poultry/requirements.json"]),
    );
    // Second run: byte-identical everything (idempotent).
    await auditRequirements(root);
    const third = await snapshotFiles(root);
    assert.deepEqual([...third.keys()].sort(), [...after.keys()].sort());
    for (const [rel, content] of after)
      assert.equal(third.get(rel), content, rel);
  });

  it("H. provenance recorded, history preserved", async () => {
    const root = await makePreview({}, ["poultry/requirements.json"]);
    await auditRequirements(root);
    const map = JSON.parse(
      await readFile(join(root, "transformation-map.json"), "utf-8"),
    );
    const transformations = map.transformations as {
      type: string;
      destFile: string;
      destPath: string;
    }[];
    assert.ok(
      transformations.some(
        (t) => t.type === "moved" && t.destFile === "b.json",
      ),
      "older entries preserved",
    );
    assert.ok(
      transformations.some((t) => t.type === "audit"),
      "audit entry recorded",
    );
    assert.ok(
      transformations.some(
        (t) =>
          t.type === "placeholder" &&
          t.destFile === "poultry/requirements.json",
      ),
      "placeholder entry recorded",
    );
  });

  it("I. invalid JSON fails with file identity", async () => {
    const root = await makePreview({ "goat/requirements.json": "{oops" });
    await assert.rejects(auditRequirements(root), /goat\/requirements\.json/);
  });

  it("J. runs with no data/ anywhere nearby (preview-local independence)", async () => {
    const root = await makePreview();
    const { readdir } = await import("node:fs/promises");
    const siblings = await readdir(join(root, ".."));
    assert.ok(
      !siblings.includes("data"),
      "fixture tmpdir must not contain data/",
    );
    const result = await auditRequirements(root);
    assert.equal(result.species.length, 7);
  });
});
