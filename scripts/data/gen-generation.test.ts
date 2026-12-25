import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { hashTree } from "./generator/canonical.js";
import { generateAllPackages, planAllPackages } from "./generator/generate.js";
import { ALL_DEFINITIONS } from "./generator/species.js";
import type { SpeciesDataDefinition } from "./generator/types.js";

const MINI_HORSE: SpeciesDataDefinition = {
  id: "horse",
  displayName: "Horse",
  sourceDirectory: "horse",
  packageName: "@vetwo/feed-data-horse",
  packageDir: "feed-data-horse",
  datasets: [{ exportName: "feeds", file: "feeds.json", required: true }],
};

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, "..", "..");
const SOURCE_ROOT = join(REPO_ROOT, "data");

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

async function hashDir(root: string): Promise<string> {
  const { readdir, stat } = await import("node:fs/promises");
  const files: { path: string; bytes: string }[] = [];
  async function walk(dir: string, prefix: string): Promise<void> {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const abs = join(dir, entry.name);
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        await walk(abs, rel);
      } else if (entry.isFile()) {
        const st = await stat(abs);
        if (st.isFile())
          files.push({ path: rel, bytes: await readFile(abs, "utf-8") });
      }
    }
  }
  await walk(root, "");
  return hashTree(files);
}

const OUT_ROOT = join(REPO_ROOT, "packages");

describe("determinism and idempotency", () => {
  it("planning twice yields byte-identical trees", async () => {
    const first = await planAllPackages({
      repoRoot: REPO_ROOT,
      sourceRoot: SOURCE_ROOT,
      outRoot: OUT_ROOT,
      definitions: ALL_DEFINITIONS,
    });
    const second = await planAllPackages({
      repoRoot: REPO_ROOT,
      sourceRoot: SOURCE_ROOT,
      outRoot: OUT_ROOT,
      definitions: ALL_DEFINITIONS,
    });
    const flat = (
      planned: {
        files: { path: string; bytes: string }[];
        definition: { packageDir: string };
      }[],
    ) =>
      planned.flatMap((p) =>
        p.files.map((f) => ({
          path: `${p.definition.packageDir}/${f.path}`,
          bytes: f.bytes,
        })),
      );
    assert.strictEqual(
      hashTree(flat(second.planned)),
      hashTree(flat(first.planned)),
    );
  });

  it("writing twice yields identical packages (idempotent)", async () => {
    const tmpOut = join(REPO_ROOT, "packages", ".tmp-gen-idem");
    try {
      // Subset planning uses `only` (not subset definitions) so every
      // selected species is still validated against the shared catalog.
      const opts = {
        repoRoot: REPO_ROOT,
        sourceRoot: SOURCE_ROOT,
        outRoot: tmpOut,
        definitions: ALL_DEFINITIONS,
        only: ["sheep"],
      };
      await generateAllPackages(opts);
      const before = await hashDir(join(tmpOut, "feed-data-sheep"));
      await generateAllPackages(opts);
      const after = await hashDir(join(tmpOut, "feed-data-sheep"));
      assert.strictEqual(after, before);
    } finally {
      await rm(tmpOut, { recursive: true, force: true });
    }
  });
});

describe("output safety and source immutability", () => {
  it("refuses output paths outside packages/", async () => {
    await assert.rejects(
      generateAllPackages({
        repoRoot: REPO_ROOT,
        sourceRoot: SOURCE_ROOT,
        outRoot: join(tmpdir(), "escape"),
        definitions: ALL_DEFINITIONS,
        only: ["goat"],
      }),
      /outside packages/,
    );
  });

  it("rejects unknown species ids", async () => {
    await assert.rejects(
      planAllPackages({
        repoRoot: REPO_ROOT,
        sourceRoot: SOURCE_ROOT,
        outRoot: OUT_ROOT,
        definitions: ALL_DEFINITIONS,
        only: ["camel"],
      }),
      /unknown species/,
    );
  });

  it("never modifies sources", async () => {
    const source = await makeSource({
      shared: {
        "units.json": {},
        "feed-units.json": {},
        "feeds.json": { corn: { cp: 9, displayName: "Corn" } },
      },
      horse: {
        "meta.json": { id: "horse", name: "Horse", dataVersion: "1.0.0" },
        "feeds.json": { corn: { cp: 9, displayName: "Corn" } },
      },
    });
    const before = await hashDir(source);
    const tmpOut = join(REPO_ROOT, "packages", ".tmp-gen-immut");
    try {
      await generateAllPackages({
        repoRoot: REPO_ROOT,
        sourceRoot: source,
        outRoot: tmpOut,
        definitions: [MINI_HORSE],
      });
      assert.strictEqual(await hashDir(source), before);
    } finally {
      await rm(source, { recursive: true, force: true });
      await rm(tmpOut, { recursive: true, force: true });
    }
  });

  it("fails on malformed source JSON with file identity", async () => {
    const source = await makeSource({
      shared: {
        "units.json": {},
        "feed-units.json": {},
        "feeds.json": {},
      },
      horse: {
        "meta.json": { id: "horse", name: "Horse", dataVersion: "1.0.0" },
        "feeds.json": "{broken",
      },
    });
    const tmpOut = join(REPO_ROOT, "packages", ".tmp-gen-bad");
    try {
      await assert.rejects(
        generateAllPackages({
          repoRoot: REPO_ROOT,
          sourceRoot: source,
          outRoot: tmpOut,
          definitions: [MINI_HORSE],
        }),
        /malformed JSON in .*feeds\.json/,
      );
    } finally {
      await rm(source, { recursive: true, force: true });
      await rm(tmpOut, { recursive: true, force: true });
    }
  });
});
