import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  cp,
  mkdtemp,
  mkdir,
  readFile,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { generateAll, cleanGenerated } from "./generate";
import { planAllPackages } from "./generator/generate";
import { ALL_SPECIES } from "./generator/species";
import { checkGenerated } from "./check";
import { DATA_DIR, REPO_ROOT } from "./paths";

async function makeTree(): Promise<{ root: string; out: string }> {
  const root = await mkdtemp(join(tmpdir(), "data-sync-"));
  const dataRoot = join(root, "data");
  await cp(DATA_DIR, dataRoot, { recursive: true });
  const out = await mkdtemp(join(tmpdir(), "data-sync-out-"));
  return { root: dataRoot, out };
}

/** Writes the production packages into a temp dir (no repo confinement). */
async function buildProductionTree(dataRoot: string): Promise<string> {
  const out = await mkdtemp(join(tmpdir(), "data-sync-pkgs-"));
  const { planned } = await planAllPackages({
    repoRoot: REPO_ROOT,
    sourceRoot: dataRoot,
    outRoot: out,
    definitions: ALL_SPECIES,
    mode: "production",
  });
  const license = await readFile(
    join(REPO_ROOT, "packages", "core", "LICENSE"),
    "utf-8",
  );
  for (const pkg of planned) {
    const pkgDir = join(out, pkg.definition.packageDir);
    for (const file of pkg.files) {
      const abs = join(pkgDir, file.path);
      await mkdir(dirname(abs), { recursive: true });
      await writeFile(abs, file.path === "LICENSE" ? license : file.bytes);
    }
  }
  return out;
}

describe("deterministic generation", () => {
  it("two builds of unchanged sources produce identical bytes", async () => {
    const { root, out } = await makeTree();
    await generateAll(root, out);
    const before = await readFile(join(out, "horse", "manifest.json"), "utf-8");
    await generateAll(root, out);
    const after = await readFile(join(out, "horse", "manifest.json"), "utf-8");
    assert.equal(before, after);
  });
});

describe("planAllPackages", () => {
  it("plans all seven production species packages", async () => {
    const { root } = await makeTree();
    const { planned } = await planAllPackages({
      repoRoot: REPO_ROOT,
      sourceRoot: root,
      outRoot: join(REPO_ROOT, "packages"),
      definitions: ALL_SPECIES,
      mode: "production",
    });
    assert.equal(planned.length, 7);
    assert.deepEqual(planned.map((p) => p.definition.packageDir).sort(), [
      "feed-data-beef",
      "feed-data-dairy",
      "feed-data-goat",
      "feed-data-horse",
      "feed-data-poultry",
      "feed-data-rabbit",
      "feed-data-sheep",
    ]);
  });
});

describe("checkGenerated (production package sync)", () => {
  it("reports in-sync after a fresh production build", async () => {
    const { root } = await makeTree();
    const pkgOut = await buildProductionTree(root);
    const { inSync, diffs } = await checkGenerated(root, pkgOut);
    assert.equal(inSync, true);
    assert.deepEqual(diffs, []);
  });

  it("detects stale output when a generated file differs", async () => {
    const { root } = await makeTree();
    const pkgOut = await buildProductionTree(root);
    const manifest = join(pkgOut, "feed-data-horse", "manifest.json");
    await writeFile(manifest, `${await readFile(manifest, "utf-8")}\n\n`);
    const { inSync, diffs } = await checkGenerated(root, pkgOut);
    assert.equal(inSync, false);
    assert.ok(
      diffs.some(
        (d) =>
          d.kind === "changed" &&
          d.file.endsWith("feed-data-horse/manifest.json"),
      ),
    );
  });

  it("detects stale output after a source change", async () => {
    const { root } = await makeTree();
    const pkgOut = await buildProductionTree(root);
    const metaFile = join(root, "horse", "meta.json");
    const meta = JSON.parse(await readFile(metaFile, "utf-8"));
    meta.dataVersion = `${meta.dataVersion}-changed`;
    await writeFile(metaFile, `${JSON.stringify(meta, null, 2)}\n`);
    const { inSync, diffs } = await checkGenerated(root, pkgOut);
    assert.equal(inSync, false);
    assert.ok(diffs.some((d) => d.kind === "changed"));
  });

  it("detects missing generated output", async () => {
    const { root, out } = await makeTree();
    const { inSync, diffs } = await checkGenerated(root, join(out, "absent"));
    assert.equal(inSync, false);
    assert.ok(diffs.some((d) => d.kind === "missing"));
  });

  it("detects a missing species package", async () => {
    const { root } = await makeTree();
    const pkgOut = await buildProductionTree(root);
    await rm(join(pkgOut, "feed-data-sheep"), { recursive: true, force: true });
    const { inSync, diffs } = await checkGenerated(root, pkgOut);
    assert.equal(inSync, false);
    assert.ok(
      diffs.some(
        (d) => d.kind === "missing" && d.file.includes("feed-data-sheep/"),
      ),
    );
  });

  it("detects unexpected extra generated files and packages", async () => {
    const { root } = await makeTree();
    const pkgOut = await buildProductionTree(root);
    await writeFile(join(pkgOut, "feed-data-horse", "stray.json"), "{}\n");
    await mkdir(join(pkgOut, "feed-data-ghost"), { recursive: true });
    const { inSync, diffs } = await checkGenerated(root, pkgOut);
    assert.equal(inSync, false);
    assert.ok(
      diffs.some(
        (d) =>
          d.kind === "extra" && d.file.endsWith("feed-data-horse/stray.json"),
      ),
    );
    assert.ok(
      diffs.some(
        (d) => d.kind === "extra" && d.file.endsWith("feed-data-ghost"),
      ),
    );
  });

  it("ignores legitimate build artifacts", async () => {
    const { root } = await makeTree();
    const pkgOut = await buildProductionTree(root);
    await mkdir(join(pkgOut, "feed-data-horse", "dist"), { recursive: true });
    await writeFile(join(pkgOut, "feed-data-horse", "dist", "index.js"), "");
    await writeFile(join(pkgOut, "feed-data-horse", "BUILD.bazel"), "");
    const { inSync, diffs } = await checkGenerated(root, pkgOut);
    assert.equal(inSync, true);
    assert.deepEqual(diffs, []);
  });
});

describe("cleanGenerated", () => {
  it("removes generated datasets without touching source data", async () => {
    const { root, out } = await makeTree();
    await generateAll(root, out);
    await cleanGenerated(out);
    await assert.rejects(stat(join(out, "horse", "feeds.json")));
    // membership stub survives so workspace commands keep working
    await stat(join(out, "horse", "package.json"));
    // source intact
    const feeds = JSON.parse(
      await readFile(join(root, "horse", "feeds.json"), "utf-8"),
    );
    assert.ok(Object.keys(feeds).length > 0);
  });
});
