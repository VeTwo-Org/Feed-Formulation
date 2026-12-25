import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { canonicalize } from "./generator/canonical.js";
import { buildDataModel } from "./generator/model.js";
import { ALL_SPECIES } from "./generator/species.js";
import { effectiveDatasets } from "./generator/merge.js";
import { planAllPackages, writePlannedPackages } from "./generator/generate.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, "..", "..");
const MOCK_SOURCE = join(REPO_ROOT, "scripts", "data", "fixtures", "mock-data");
const DATA_SOURCE = join(REPO_ROOT, "data");

async function mockModel(mode: "mock" | "production" = "mock") {
  return buildDataModel(MOCK_SOURCE, ALL_SPECIES, {
    generatorVersion: "1.0.0",
    sourceRootDisplay: "scripts/data/fixtures/mock-data",
    mode,
  });
}

/** Copy the mock fixture tree to a scratch dir for corruption tests. */
async function mutableMock(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "gen-fixtures-"));
  await cp(MOCK_SOURCE, root, { recursive: true });
  return root;
}

describe("mock fixtures", () => {
  it("builds and validates every species in mock mode", async () => {
    const model = await mockModel();
    assert.deepStrictEqual([...model.metadata.speciesIds].sort(), [
      "beef",
      "dairy",
      "goat",
      "horse",
      "poultry",
      "rabbit",
      "sheep",
    ]);
    for (const id of model.metadata.speciesIds) {
      const { datasets } = effectiveDatasets(model, id);
      // The mock tree mirrors the canonical JSON contracts (no dynamic
      // JSON-only dataset is declared today).
      assert.ok(datasets.length > 0, `${id} publishes datasets`);
      assert.ok(
        !datasets.some((d) => d.jsonOnly),
        `${id} declares no JSON-only dataset`,
      );
    }
  });

  it("flags every mock source so synthetic data is unmistakable", async () => {
    for (const id of [
      "horse",
      "dairy",
      "beef",
      "goat",
      "sheep",
      "rabbit",
      "poultry",
    ]) {
      const meta = JSON.parse(
        await readFile(join(MOCK_SOURCE, id, "meta.json"), "utf-8"),
      ) as { mock?: boolean };
      assert.strictEqual(meta.mock, true, `${id} mock meta must be flagged`);
    }
  });

  it("is deterministic across builds", async () => {
    const a = await mockModel();
    const b = await mockModel();
    for (const id of a.metadata.speciesIds) {
      assert.strictEqual(
        canonicalize(effectiveDatasets(b, id).datasets),
        canonicalize(effectiveDatasets(a, id).datasets),
      );
    }
  });

  it("keeps the same JSON contracts as the canonical source", async () => {
    const mock = await mockModel();
    const production = await buildDataModel(DATA_SOURCE, ALL_SPECIES, {
      generatorVersion: "1.0.0",
      sourceRootDisplay: "data",
    });
    for (const id of mock.metadata.speciesIds) {
      const mockExports = effectiveDatasets(mock, id)
        .datasets.map((d) => d.exportName)
        .sort();
      const productionExports = effectiveDatasets(production, id)
        .datasets.map((d) => d.exportName)
        .sort();
      assert.deepStrictEqual(mockExports, productionExports, `${id} exports`);
    }
  });
});

describe("mock/production isolation", () => {
  it("production rejects mock data", async () => {
    await assert.rejects(
      mockModel("production"),
      /mock/i,
      "production generation must reject mock fixtures",
    );
  });

  it("mock mode rejects production data (missing mock flag)", async () => {
    await assert.rejects(
      buildDataModel(DATA_SOURCE, ALL_SPECIES, {
        generatorVersion: "1.0.0",
        sourceRootDisplay: "data",
        mode: "mock",
      }),
      /mock/i,
      "mock mode must require the mock flag",
    );
  });

  it("refuses to write mock output into packages/", async () => {
    const { planned } = await planAllPackages({
      repoRoot: REPO_ROOT,
      sourceRoot: MOCK_SOURCE,
      outRoot: join(REPO_ROOT, "packages"),
      definitions: ALL_SPECIES,
      mode: "mock",
    });
    await assert.rejects(
      writePlannedPackages(
        {
          repoRoot: REPO_ROOT,
          sourceRoot: MOCK_SOURCE,
          outRoot: join(REPO_ROOT, "packages"),
          definitions: ALL_SPECIES,
          mode: "mock",
        },
        planned,
      ),
      /generated\/mock\/packages/,
      "mock runs may not write into packages/",
    );
  });

  it("refuses to write production output into generated/mock/", async () => {
    const { planned } = await planAllPackages({
      repoRoot: REPO_ROOT,
      sourceRoot: DATA_SOURCE,
      outRoot: join(REPO_ROOT, "generated", "mock", "packages"),
      definitions: ALL_SPECIES,
      mode: "production",
    });
    await assert.rejects(
      writePlannedPackages(
        {
          repoRoot: REPO_ROOT,
          sourceRoot: DATA_SOURCE,
          outRoot: join(REPO_ROOT, "generated", "mock", "packages"),
          definitions: ALL_SPECIES,
          mode: "production",
        },
        planned,
      ),
      /packages/,
      "production runs may not write into generated/mock/",
    );
  });
});

describe("invalid fixtures", () => {
  it("rejects a missing required meta.json", async () => {
    const root = await mutableMock();
    try {
      await rm(join(root, "horse", "meta.json"));
      await assert.rejects(
        buildDataModel(root, ALL_SPECIES, {
          generatorVersion: "1.0.0",
          sourceRootDisplay: "t",
          mode: "mock",
        }),
      );
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("rejects a blanked shared catalog (dangling constraint references)", async () => {
    const root = await mutableMock();
    try {
      await writeFile(join(root, "shared", "feeds.json"), "{}\n");
      await assert.rejects(
        buildDataModel(root, ALL_SPECIES, {
          generatorVersion: "1.0.0",
          sourceRootDisplay: "t",
          mode: "mock",
        }),
      );
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("rejects an unflagged source in mock mode", async () => {
    const root = await mutableMock();
    try {
      const path = join(root, "horse", "meta.json");
      const meta = JSON.parse(await readFile(path, "utf-8")) as Record<
        string,
        unknown
      >;
      delete meta["mock"];
      await writeFile(path, `${JSON.stringify(meta, null, 2)}\n`);
      await assert.rejects(
        buildDataModel(root, ALL_SPECIES, {
          generatorVersion: "1.0.0",
          sourceRootDisplay: "t",
          mode: "mock",
        }),
        /mock/,
      );
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("rejects a case-insensitive duplicate feed id", async () => {
    const root = await mutableMock();
    try {
      const path = join(root, "horse", "feeds.json");
      const feeds = JSON.parse(await readFile(path, "utf-8")) as Record<
        string,
        unknown
      >;
      feeds["ALFALFA_HAY"] = { dm: 1, cp: 1, type: "roughage" };
      await writeFile(path, `${JSON.stringify(feeds, null, 2)}\n`);
      await assert.rejects(
        buildDataModel(root, ALL_SPECIES, {
          generatorVersion: "1.0.0",
          sourceRootDisplay: "t",
          mode: "mock",
        }),
        /duplicate/,
      );
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
