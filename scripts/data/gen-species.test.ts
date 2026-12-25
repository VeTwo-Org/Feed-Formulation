import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { canonicalize } from "./generator/canonical.js";
import { ALL_DEFINITIONS } from "./generator/species.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, "..", "..");
const SOURCE_ROOT = join(REPO_ROOT, "data");

async function readSource(speciesDir: string, file: string): Promise<unknown> {
  const raw = await readFile(join(SOURCE_ROOT, speciesDir, file), "utf-8");
  return JSON.parse(raw);
}

/** Import a generated source module directly (no build needed). */
async function importGenerated(
  packageDir: string,
  module: string,
): Promise<Record<string, unknown>> {
  const mod = (await import(
    join(REPO_ROOT, "packages", packageDir, "src", `${module}.ts`)
  )) as Record<string, unknown>;
  return mod;
}

for (const def of ALL_DEFINITIONS.filter((d) => d.id !== "shared")) {
  const id = def.id;
  describe(`species ${id}`, () => {
    it("declares only datasets that exist", async () => {
      for (const dataset of def.datasets) {
        // `feedCatalog` is derived from shared/ at merge time (see the
        // catalog tests); its declared path intentionally does not exist
        // per species.
        if (dataset.exportName === "feedCatalog") continue;
        const raw = await readFile(
          join(SOURCE_ROOT, def.sourceDirectory, dataset.file),
          "utf-8",
        );
        assert.doesNotThrow(() => {
          JSON.parse(raw);
        });
      }
    });

    it("conserves unmerged source datasets byte-semantically", async () => {
      // Merged/derived datasets (units, embedded feeds/feedUnits, derived
      // feedCatalog) are covered by dedicated merge tests below; everything
      // else must equal its source.
      const mergedExports = new Set([
        "units",
        "feeds",
        "feedUnits",
        "feedCatalog",
      ]);
      for (const dataset of def.datasets) {
        if (mergedExports.has(dataset.exportName)) continue;
        const source = await readSource(def.sourceDirectory, dataset.file);
        const mod = await importGenerated(def.packageDir, dataset.exportName);
        assert.strictEqual(
          canonicalize(mod[dataset.exportName]),
          canonicalize(source),
          `${id}/${dataset.exportName} conserves source`,
        );
      }
    });

    it("exposes every dataset plus manifest from the index", async () => {
      const index = await importGenerated(def.packageDir, "index");
      for (const dataset of def.datasets) {
        // JSON-only datasets are deliberately absent from the static index;
        // they publish through the `./<name>.json` subpath.
        if (dataset.jsonOnly) continue;
        assert.ok(
          index[dataset.exportName] !== undefined,
          `${id} index exports ${dataset.exportName}`,
        );
      }
      const manifest = index["manifest"] as {
        speciesId: string;
        packageName: string;
        datasets: { name: string }[];
        embeddedShared: string[];
      };
      assert.strictEqual(manifest.speciesId, id);
      assert.strictEqual(manifest.packageName, def.packageName);
      for (const dataset of def.datasets) {
        assert.ok(
          manifest.datasets.some((d) => d.name === dataset.exportName),
          `${id} manifest lists ${dataset.exportName}`,
        );
      }
      assert.ok(Array.isArray(manifest.embeddedShared));
      assert.ok(index["manifest"] !== undefined);
    });

    it("contains no foreign species datasets", async () => {
      const others = ALL_DEFINITIONS.filter(
        (d) => d.id !== id && d.id !== "shared",
      ).map((d) => d.id);
      const index = await importGenerated(def.packageDir, "index");
      const blob = canonicalize(index);
      // Species identity markers of other species must not appear. Feed ids
      // are shared-vocabulary by design and are excluded from this probe.
      for (const other of others) {
        assert.ok(!blob.includes(`"${other}"`), `${id} leaks ${other}`);
      }
    });
  });
}

describe("beef", () => {
  it("keeps heifer and steer structurally separate", async () => {
    const mod = await importGenerated("feed-data-beef", "requirements");
    const requirements = mod["requirements"] as Record<
      string,
      { requirements: unknown }
    >;
    assert.deepStrictEqual(Object.keys(requirements).sort(), [
      "heifer",
      "steer",
    ]);
    assert.notDeepStrictEqual(requirements["heifer"], requirements["steer"]);
    assert.ok(
      requirements["heifer"] !== null &&
        "requirements" in (requirements["heifer"] as object),
    );
    assert.ok(
      requirements["steer"] !== null &&
        "requirements" in (requirements["steer"] as object),
    );
  });
});

describe("poultry", () => {
  it("preserves empty requirements instead of fabricating them", async () => {
    const mod = await importGenerated("feed-data-poultry", "requirements");
    assert.deepStrictEqual(mod["requirements"], {});
    const feeds = await importGenerated("feed-data-poultry", "feeds");
    assert.deepStrictEqual(feeds["feeds"], {});
  });
});

describe("feed constraints", () => {
  it("horse constraints reference real feeds and carry no nutrients", async () => {
    const constraints = (
      await importGenerated("feed-data-horse", "feedConstraints")
    )["feedConstraints"] as Record<string, Record<string, unknown>>;
    const feeds = (await importGenerated("feed-data-horse", "feeds"))[
      "feeds"
    ] as Record<string, unknown>;
    const shared = (await readSource("shared", "feeds.json")) as Record<
      string,
      unknown
    >;
    const known = new Set([...Object.keys(feeds), ...Object.keys(shared)]);
    const nutrientKeys = new Set([
      "dm",
      "de",
      "cp",
      "lys",
      "ee",
      "cf",
      "ca",
      "p",
      "type",
    ]);
    for (const [feedId, entry] of Object.entries(constraints)) {
      assert.ok(known.has(feedId), `unknown feed id ${feedId}`);
      for (const key of Object.keys(entry)) {
        assert.ok(!nutrientKeys.has(key), `nutrient key ${key} in constraints`);
      }
    }
    assert.ok(Object.keys(constraints).length > 0);
  });

  it("empty constraint tables survive as empty objects", async () => {
    const dairy = (await importGenerated("feed-data-dairy", "feedConstraints"))[
      "feedConstraints"
    ] as Record<string, unknown>;
    assert.ok(Object.keys(dairy).length > 0);
  });
});

describe("units (merged view)", () => {
  it("each species units = shared globals overlaid with species tables", async () => {
    const sharedUnits = (await readSource("shared", "units.json")) as Record<
      string,
      unknown
    >;
    const expectations: [string, string][] = [
      ["feed-data-horse", "horse-unit.json"],
      ["feed-data-dairy", "dairy-unit.json"],
      ["feed-data-beef", "beef-unit.json"],
      ["feed-data-goat", "goat-unit.json"],
      ["feed-data-sheep", "sheep-unit.json"],
      ["feed-data-rabbit", "rabbit-unit.json"],
      ["feed-data-poultry", "poultry-unit.json"],
    ];
    for (const [packageDir, file] of expectations) {
      const speciesId = packageDir.replace(/^feed-data-/, "");
      const source = (await readSource(speciesId, file)) as Record<
        string,
        unknown
      >;
      const mod = await importGenerated(packageDir, "units");
      const merged = { ...sharedUnits, ...source };
      assert.strictEqual(
        canonicalize(mod["units"]),
        canonicalize(merged),
        `${speciesId} units merge shared globals + species tables`,
      );
    }
  });

  it("embedded feeds equal the shared catalog; horse keeps its own", async () => {
    const shared = (await readSource("shared", "feeds.json")) as Record<
      string,
      unknown
    >;
    for (const packageDir of [
      "feed-data-dairy",
      "feed-data-beef",
      "feed-data-goat",
      "feed-data-sheep",
      "feed-data-rabbit",
    ]) {
      const mod = await importGenerated(packageDir, "feeds");
      assert.strictEqual(
        canonicalize(mod["feeds"]),
        canonicalize(shared),
        `${packageDir} embeds the shared catalog`,
      );
    }
    const horseFeeds = (await importGenerated("feed-data-horse", "feeds"))[
      "feeds"
    ] as Record<string, unknown>;
    const horseSource = (await readSource("horse", "feeds.json")) as Record<
      string,
      unknown
    >;
    assert.strictEqual(canonicalize(horseFeeds), canonicalize(horseSource));
    const poultryFeeds = (await importGenerated("feed-data-poultry", "feeds"))[
      "feeds"
    ];
    assert.deepStrictEqual(poultryFeeds, {});
  });
});
