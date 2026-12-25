import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { canonicalize, hashTree, sortKeysDeep } from "./generator/canonical.js";
import {
  assertValidExportName,
  assertValidPackageName,
  discoverSpecies,
  resolvePackageDir,
} from "./generator/discover.js";
import { loadSpecies } from "./generator/loader.js";
import {
  checkSharedConflict,
  validateConstraintReferences,
  validateSpecies,
} from "./generator/validate.js";
import type { SpeciesContext } from "./generator/types.js";

async function makeSource(
  layout: Record<string, Record<string, unknown>>,
): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "gen-src-"));
  for (const [dir, files] of Object.entries(layout)) {
    for (const [file, value] of Object.entries(files)) {
      const abs = join(root, dir, file);
      await mkdir(abs.slice(0, abs.lastIndexOf("/")), { recursive: true });
      await writeFile(
        abs,
        typeof value === "string" ? value : JSON.stringify(value),
      );
    }
  }
  return root;
}

const META = { id: "horse", name: "Horse", dataVersion: "1.0.0" };

describe("discovery", () => {
  it("finds species dirs with meta.json, ignores the rest, sorts output", async () => {
    const root = await makeSource({
      sheep: { "meta.json": { ...META, id: "sheep" } },
      horse: { "meta.json": META },
      shared: { "units.json": {} },
      _source: { "old.json": {} },
      "notes.txt": {},
    } as unknown as Record<string, Record<string, unknown>>);
    // notes.txt is a file, not a dir — write it raw instead
    await writeFile(join(root, "notes.txt"), "hi");
    const ids = await discoverSpecies(root);
    assert.deepStrictEqual(ids, ["horse", "sheep"]);
    await rm(root, { recursive: true, force: true });
  });

  it("rejects output paths outside packages/", () => {
    const def = {
      id: "x",
      displayName: "X",
      sourceDirectory: "x",
      packageName: "@vetwo/feed-data-x",
      packageDir: "../escape",
      datasets: [],
    } as const;
    assert.throws(() => resolvePackageDir("/repo", def), /outside packages/);
  });

  it("rejects package names outside the convention", () => {
    assert.throws(
      () => assertValidPackageName("@vetwo/horse-data"),
      /convention/,
    );
    assert.doesNotThrow(() => assertValidPackageName("@vetwo/feed-data-horse"));
  });

  it("rejects invalid export names", () => {
    assert.doesNotThrow(() => assertValidExportName("s", "f", "okName"));
    assert.throws(
      () => assertValidExportName("s", "f", "not ok"),
      /identifier/,
    );
  });
});

describe("loader", () => {
  it("loads declared datasets, skips absent optional ones", async () => {
    const root = await makeSource({
      horse: {
        "meta.json": META,
        "feeds.json": { corn: { cp: 9 } },
      },
    });
    const ctx = await loadSpecies(root, {
      id: "horse",
      displayName: "Horse",
      sourceDirectory: "horse",
      packageName: "@vetwo/feed-data-horse",
      packageDir: "feed-data-horse",
      datasets: [
        { exportName: "feeds", file: "feeds.json", required: true },
        { exportName: "units", file: "horse-unit.json", required: false },
      ],
    });
    assert.deepStrictEqual(
      ctx.datasets.map((d) => d.definition.exportName),
      ["feeds"],
    );
    assert.strictEqual(ctx.datasets[0]?.records, 1);
    await rm(root, { recursive: true, force: true });
  });

  it("fails loudly on missing required files and malformed JSON", async () => {
    const root = await makeSource({
      horse: { "meta.json": META, "bad.json": "{oops" },
    });
    await assert.rejects(
      loadSpecies(root, {
        id: "horse",
        displayName: "Horse",
        sourceDirectory: "horse",
        packageName: "@vetwo/feed-data-horse",
        packageDir: "feed-data-horse",
        datasets: [{ exportName: "req", file: "missing.json", required: true }],
      }),
      /missing\.json/,
    );
    await assert.rejects(
      loadSpecies(root, {
        id: "horse",
        displayName: "Horse",
        sourceDirectory: "horse",
        packageName: "@vetwo/feed-data-horse",
        packageDir: "feed-data-horse",
        datasets: [{ exportName: "bad", file: "bad.json", required: true }],
      }),
      /malformed JSON in .*bad\.json/,
    );
    await rm(root, { recursive: true, force: true });
  });
});

describe("validate", () => {
  function ctx(overrides: Partial<SpeciesContext> = {}): SpeciesContext {
    return {
      definition: {
        id: "horse",
        displayName: "Horse",
        sourceDirectory: "horse",
        packageName: "@vetwo/feed-data-horse",
        packageDir: "feed-data-horse",
        datasets: [],
      },
      meta: { ...META },
      datasets: [],
      ...overrides,
    };
  }

  it("accepts a well-formed context", () => {
    assert.deepStrictEqual(
      validateSpecies(
        ctx({
          datasets: [
            {
              definition: {
                exportName: "feeds",
                file: "feeds.json",
                required: true,
              },
              data: { corn: { cp: 9, displayName: "Corn" } },
              records: 1,
            },
          ],
        }),
      ),
      [],
    );
  });

  it("rejects bad meta, duplicate exports and non-object datasets", () => {
    const issues = validateSpecies(
      ctx({
        definition: {
          id: "sheep",
          displayName: "Sheep",
          sourceDirectory: "sheep",
          packageName: "@vetwo/feed-data-sheep",
          packageDir: "feed-data-sheep",
          datasets: [],
        },
        meta: { id: "WRONG", name: "", dataVersion: "" },
        datasets: [
          {
            definition: { exportName: "dup", file: "a.json", required: true },
            data: {},
            records: 0,
          },
          {
            definition: { exportName: "dup", file: "b.json", required: true },
            data: {},
            records: 0,
          },
          {
            definition: {
              exportName: "scalar",
              file: "c.json",
              required: true,
            },
            data: 42,
            records: 0,
          },
        ],
      }),
    );
    assert.ok(issues.length >= 4);
  });

  it("rejects case-insensitive duplicate feed ids", () => {
    const issues = validateSpecies(
      ctx({
        datasets: [
          {
            definition: {
              exportName: "feeds",
              file: "feeds.json",
              required: true,
            },
            data: { corn: { cp: 9 }, Corn: { cp: 8 } },
            records: 2,
          },
        ],
      }),
    );
    assert.ok(issues.some((i) => /duplicate feed id/i.test(i.reason)));
  });

  it("checks constraint references against known feeds", () => {
    const known = new Set(["corn"]);
    assert.deepStrictEqual(
      validateConstraintReferences("s", { corn: {} }, known),
      [],
    );
    const bad = validateConstraintReferences("s", { Mystery: {} }, known);
    assert.strictEqual(bad.length, 1);
    assert.match(bad[0]?.reason ?? "", /Mystery/);
  });

  it("applies the shared-conflict policy explicitly", () => {
    assert.strictEqual(
      checkSharedConflict("s", "corn", { cp: 9 }, { cp: 9 }),
      null,
    );
    const conflict = checkSharedConflict("s", "corn", { cp: 9 }, { cp: 10 });
    assert.notStrictEqual(conflict, null);
    assert.match(conflict?.reason ?? "", /will not choose/);
  });
});

describe("canonical serialization", () => {
  it("sorts keys recursively and preserves array order", () => {
    assert.strictEqual(
      canonicalize({ b: 1, a: { d: [3, 2], c: 1 } }),
      '{"a":{"c":1,"d":[3,2]},"b":1}',
    );
    assert.deepStrictEqual(sortKeysDeep([3, 2]), [3, 2]);
  });

  it("hashTree is order-independent and deterministic", () => {
    const a = hashTree([
      { path: "b", bytes: "2" },
      { path: "a", bytes: "1" },
    ]);
    const b = hashTree([
      { path: "a", bytes: "1" },
      { path: "b", bytes: "2" },
    ]);
    assert.strictEqual(a, b);
    assert.match(a, /^[0-9a-f]{64}$/);
  });
});
