import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDataModel } from "./generator/model.js";
import { ALL_SPECIES } from "./generator/species.js";
import type { SpeciesDataDefinition } from "./generator/types.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, "..", "..");
const SOURCE_ROOT = join(REPO_ROOT, "data");

async function makeSource(
  layout: Record<string, Record<string, unknown>>,
): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "gen-model-"));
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

const MINI_HORSE: SpeciesDataDefinition = {
  id: "horse",
  displayName: "Horse",
  sourceDirectory: "horse",
  packageName: "@vetwo/feed-data-horse",
  packageDir: "feed-data-horse",
  datasets: [
    { exportName: "feeds", file: "feeds.json", required: true },
    { exportName: "requirements", file: "requirements.json", required: false },
  ],
};

const SHARED_FIXTURE = {
  "units.json": { mass: "kg" },
  "feed-units.json": { dm: "%" },
  "feeds.json": { corn: { cp: 9, displayName: "Corn" } },
};

const HORSE_META = { id: "horse", name: "Horse", dataVersion: "1.0.0" };

describe("canonical model", () => {
  it("loads shared tables plus selected species once", async () => {
    const root = await makeSource({
      shared: SHARED_FIXTURE,
      horse: {
        "meta.json": HORSE_META,
        "feeds.json": { corn: { cp: 9, displayName: "Corn" } },
        "requirements.json": { adult: { cp: 100 } },
      },
    });
    try {
      const model = await buildDataModel(root, [MINI_HORSE], {
        generatorVersion: "1.0.0",
        sourceRootDisplay: "test",
      });
      assert.deepStrictEqual(model.metadata.speciesIds, ["horse"]);
      assert.deepStrictEqual(model.metadata.dataVersions, {
        horse: "1.0.0",
        shared: "1.0.0",
      });
      assert.deepStrictEqual([...model.shared.files.keys()].sort(), [
        "feed-units.json",
        "feeds.json",
        "units.json",
      ]);
      assert.deepStrictEqual(
        [...(model.species.get("horse")?.datasets.keys() ?? [])].sort(),
        ["feeds", "requirements"],
      );
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("loads the real preview: all species, beef nesting intact, poultry empty", async () => {
    const model = await buildDataModel(SOURCE_ROOT, ALL_SPECIES, {
      generatorVersion: "1.0.0",
      sourceRootDisplay: "data",
    });
    assert.deepStrictEqual(model.metadata.speciesIds, [
      "beef",
      "dairy",
      "goat",
      "horse",
      "poultry",
      "rabbit",
      "sheep",
    ]);
    const beef = model.species.get("beef")?.datasets.get("requirements")
      ?.data as Record<string, unknown>;
    assert.deepStrictEqual(Object.keys(beef).sort(), ["heifer", "steer"]);
    const poultryReq = model.species
      .get("poultry")
      ?.datasets.get("requirements")?.data;
    assert.deepStrictEqual(poultryReq, {});
    const horseReq = model.species
      .get("horse")
      ?.datasets.get("requirements")?.data;
    assert.ok(
      typeof horseReq === "object" &&
        horseReq !== null &&
        !("minerals" in horseReq),
    );
  });

  it("aggregates validation issues instead of failing on the first", async () => {
    const root = await makeSource({
      shared: SHARED_FIXTURE,
      horse: {
        "meta.json": { id: "WRONG", name: "", dataVersion: "" },
        "feeds.json": { corn: { cp: 9 } },
      },
    });
    try {
      await assert.rejects(
        buildDataModel(root, [MINI_HORSE], {
          generatorVersion: "1.0.0",
          sourceRootDisplay: "test",
        }),
        /validation failed with [2-9]/,
      );
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("rejects unknown species and unresolvable constraint references", async () => {
    const root = await makeSource({
      shared: SHARED_FIXTURE,
      horse: {
        "meta.json": HORSE_META,
        "feeds.json": { corn: { cp: 9 } },
        "feed-constraints.json": { Mystery: {} },
      },
    });
    const withConstraints: SpeciesDataDefinition = {
      ...MINI_HORSE,
      datasets: [
        ...MINI_HORSE.datasets,
        {
          exportName: "feedConstraints",
          file: "feed-constraints.json",
          required: true,
        },
      ],
    };
    try {
      await assert.rejects(
        buildDataModel(root, [withConstraints], {
          generatorVersion: "1.0.0",
          sourceRootDisplay: "test",
        }),
        /unknown feed id "Mystery"/,
      );
      await assert.rejects(
        buildDataModel(root, [MINI_HORSE], {
          only: ["camel"],
          generatorVersion: "1.0.0",
          sourceRootDisplay: "test",
        }),
        /unknown species/,
      );
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("reads exactly the on-disk bytes (no mutation, no normalization)", async () => {
    const root = await makeSource({
      shared: SHARED_FIXTURE,
      horse: {
        "meta.json": HORSE_META,
        "feeds.json": { corn: { cp: 9, displayName: "Corn" } },
      },
    });
    try {
      const before = await readFile(join(root, "horse", "feeds.json"), "utf-8");
      const model = await buildDataModel(root, [MINI_HORSE], {
        generatorVersion: "1.0.0",
        sourceRootDisplay: "test",
      });
      assert.strictEqual(
        await readFile(join(root, "horse", "feeds.json"), "utf-8"),
        before,
      );
      assert.deepStrictEqual(
        model.species.get("horse")?.datasets.get("feeds")?.data,
        {
          corn: { cp: 9, displayName: "Corn" },
        },
      );
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
