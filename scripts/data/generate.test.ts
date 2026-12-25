import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cp, mkdtemp, mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  generateAll,
  generateSpeciesPackage,
  packageNameFor,
  verifyGenerated,
} from "./generate";
import { discoverSpecies } from "./discover";
import { DATA_DIR } from "./paths";

const EXPECTED_SPECIES = [
  "beef",
  "dairy",
  "goat",
  "horse",
  "poultry",
  "rabbit",
  "sheep",
];

const meta = (id: string, extra: Record<string, unknown> = {}) =>
  JSON.stringify({
    id,
    name: id,
    schemaVersion: 1,
    dataVersion: "2.3.4",
    ...extra,
  });

const feeds = JSON.stringify({
  Corn_grain: { type: "energy", dm: 88, cp: 9.1 },
});

async function makeRoot(
  layout: Record<string, Record<string, string>>,
): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "data-generate-"));
  for (const [dir, files] of Object.entries(layout)) {
    await mkdir(join(root, dir), { recursive: true });
    for (const [file, content] of Object.entries(files)) {
      await writeFile(join(root, dir, file), content);
    }
  }
  return root;
}

async function makeRealRoot(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "data-generate-real-"));
  const dataRoot = join(root, "data");
  await cp(DATA_DIR, dataRoot, { recursive: true });
  return dataRoot;
}

describe("generateSpeciesPackage", () => {
  it("derives the package name from meta.id and exports only existing datasets", async () => {
    const root = await makeRoot({
      "test-beast": {
        "meta.json": meta("test-beast"),
        "feeds.json": feeds,
      },
    });
    const out = await mkdtemp(join(tmpdir(), "data-gen-out-"));
    const { entries } = await discoverSpecies(root);
    assert.equal(entries.length, 1);
    const info = await generateSpeciesPackage(entries[0]!, out);

    assert.equal(info.packageName, "@vetwo/feed-data-test-beast");
    assert.equal(packageNameFor("test-beast"), "@vetwo/feed-data-test-beast");

    const pkg = JSON.parse(
      await readFile(join(out, "test-beast", "package.json"), "utf-8"),
    );
    assert.equal(pkg.name, "@vetwo/feed-data-test-beast");
    assert.equal(pkg.version, "2.3.4");

    const manifest = JSON.parse(
      await readFile(join(out, "test-beast", "manifest.json"), "utf-8"),
    );
    assert.equal(manifest.species, "test-beast");
    assert.equal(manifest.package, "@vetwo/feed-data-test-beast");
    assert.deepEqual(manifest.datasets, ["feeds"]);
    assert.match(manifest.sourceHash, /^[0-9a-f]{64}$/);

    // requirements.json does not exist in source → must not be generated
    // and must not be exported.
    const indexJs = await readFile(
      join(out, "test-beast", "index.js"),
      "utf-8",
    );
    assert.ok(indexJs.includes("feeds"));
    assert.ok(!indexJs.includes("requirements"));
    await assert.rejects(
      readFile(join(out, "test-beast", "requirements.json")),
    );
  });

  it("copies dataset bytes verbatim", async () => {
    const root = await makeRoot({
      horse: { "meta.json": meta("horse"), "feeds.json": feeds },
    });
    const out = await mkdtemp(join(tmpdir(), "data-gen-out-"));
    const { entries } = await discoverSpecies(root);
    await generateSpeciesPackage(entries[0]!, out);
    const generated = await readFile(join(out, "horse", "feeds.json"), "utf-8");
    assert.equal(generated, feeds);
  });
});

describe("generateAll", () => {
  it("generates one package per species and verifies output", async () => {
    const root = await makeRealRoot();
    const out = await mkdtemp(join(tmpdir(), "data-gen-out-"));
    const report = await generateAll(root, out);
    assert.deepEqual(report.species, EXPECTED_SPECIES);
    assert.equal(report.packages.length, EXPECTED_SPECIES.length);
    assert.ok(report.filesWritten > 0);

    const { entries } = await discoverSpecies(root);
    assert.deepEqual(await verifyGenerated(out, entries), []);
  });

  it("writes nothing when source data is invalid", async () => {
    const root = await makeRealRoot();
    await writeFile(join(root, "horse/feeds.json"), "{broken");
    const out = await mkdtemp(join(tmpdir(), "data-gen-out-"));
    await assert.rejects(generateAll(root, out), /validation failed/);
  });
});
