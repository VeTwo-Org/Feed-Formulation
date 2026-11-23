import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDataModel } from "./generator/model.js";
import { horse } from "./generator/species.js";
import { effectiveDatasets } from "./generator/merge.js";
import { buildPackageFiles } from "./generator/generate.js";
import type { SpeciesDataDefinition } from "./generator/types.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, "..", "..");
const SOURCE_ROOT = join(REPO_ROOT, "data");

/**
 * The JSON-only publishing mode is generic generator infrastructure: a
 * dataset may be published as raw JSON alone (no TypeScript module, no
 * index export) while still riding the package/manifest/JSON-twin flow.
 * No dataset uses it today, so this test exercises it with a synthetic
 * (non-pricing) declaration.
 */
const JSON_ONLY_DEF: SpeciesDataDefinition = {
  ...horse,
  datasets: [
    ...horse.datasets,
    {
      exportName: "economics",
      file: "consumption.json",
      required: true,
      jsonOnly: true,
    },
  ],
};

describe("JSON-only datasets", () => {
  it("keeps the JSON-only flag on the effective dataset", async () => {
    const model = await buildDataModel(SOURCE_ROOT, [JSON_ONLY_DEF], {
      generatorVersion: "1.0.0",
      sourceRootDisplay: "data",
    });
    const { datasets } = effectiveDatasets(model, "horse");
    const economics = datasets.find((d) => d.exportName === "economics");
    assert.ok(economics, "the JSON-only dataset is part of the effective view");
    assert.strictEqual(economics.jsonOnly, true);
    // Its content is the declared source file, unchanged.
    const source = model.species.get("horse")!.datasets.get("economics")!.data;
    assert.deepStrictEqual(economics.data, source);
  });

  it("publishes a JSON twin but no TypeScript module and no index export", async () => {
    const model = await buildDataModel(SOURCE_ROOT, [JSON_ONLY_DEF], {
      generatorVersion: "1.0.0",
      sourceRootDisplay: "data",
    });
    const { datasets, embeddedShared } = effectiveDatasets(model, "horse");
    const built = buildPackageFiles({
      def: JSON_ONLY_DEF,
      datasets: datasets.map((d) => ({
        exportName: d.exportName,
        file: d.file,
        data: d.data,
        records: d.records,
        jsonOnly: d.jsonOnly,
      })),
      dataVersion: "1.0.0",
      generatorVersion: "1.0.0",
      embeddedShared,
      aliases: JSON_ONLY_DEF.jsonAliases ?? [],
      sourceRootDisplay: "data",
    });
    const paths = built.files.map((f) => f.path);
    assert.ok(paths.includes("economics.json"), "the JSON twin is published");
    assert.ok(
      !paths.includes("src/economics.ts"),
      "no TypeScript module is emitted",
    );
    const index = built.files.find((f) => f.path === "src/index.ts")!;
    assert.ok(
      !/economics/.test(index.bytes),
      "the static index does not export it",
    );
    const manifest = built.manifest;
    const entry = manifest.datasets.find((d) => d.name === "economics");
    assert.ok(entry, "the manifest lists the dataset");
    assert.strictEqual(entry.jsonOnly, true);
    const pkgJson = JSON.parse(
      built.files.find((f) => f.path === "package.json")!.bytes,
    ) as { exports?: Record<string, unknown> };
    assert.ok(
      "./economics.json" in (pkgJson.exports ?? {}),
      "the subpath export exists",
    );
  });
});
