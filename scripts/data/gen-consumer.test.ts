import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, "..", "..");
const DIST = join(REPO_ROOT, "packages", "feed-data-horse", "dist", "index.js");

/** Import a built species package by file URL (no workspace install needed). */
async function importBuilt(
  packageDir: string,
): Promise<Record<string, unknown>> {
  const abs = join(REPO_ROOT, "packages", packageDir, "dist", "index.js");
  return (await import(pathToFileURL(abs).href)) as Record<string, unknown>;
}

async function readBuiltJson(
  packageDir: string,
  file: string,
): Promise<unknown> {
  const raw = await readFile(
    join(REPO_ROOT, "packages", packageDir, file),
    "utf-8",
  );
  return JSON.parse(raw);
}

/**
 * Clean-room consumer: proves a sibling VeTwo project can use a generated
 * species package with no access to root data/ or the generator scripts.
 * Requires built dist (run `pnpm build` or per-package `pnpm verify`
 * first); skips gracefully otherwise.
 */
describe(
  "clean-room consumer (@vetwo/feed-data-horse)",
  { skip: !existsSync(DIST) },
  () => {
    it("imports species, requirements and feeds by package name", async () => {
      const pkg = await importBuilt("feed-data-horse");
      assert.strictEqual(pkg["species"], "horse");
      const requirements = pkg["requirements"] as Record<string, unknown>;
      assert.ok(Object.keys(requirements).length > 0);
      const feeds = pkg["feeds"] as Record<string, unknown>;
      assert.ok(Object.keys(feeds).length > 0);
      const manifest = pkg["manifest"] as { packageName: string };
      assert.strictEqual(manifest.packageName, "@vetwo/feed-data-horse");
      // Static boundary: no market values ride the TypeScript package.
      assert.ok(!("prices" in pkg), "prices must not be a TS export");
      const catalog = pkg["feedCatalog"] as {
        feeds: Record<string, unknown>[];
      };
      for (const feed of catalog.feeds) {
        assert.deepStrictEqual(Object.keys(feed).sort(), ["displayName", "id", "name"]);
      }
    });

    it("resolves legacy JSON subpaths with identical content", async () => {
      const pkg = await importBuilt("feed-data-horse");
      const feedsJson = await readBuiltJson("feed-data-horse", "feeds.json");
      assert.deepStrictEqual(feedsJson, pkg["feeds"]);
      const mineralsJson = await readBuiltJson(
        "feed-data-horse",
        "minerals.json",
      );
      assert.deepStrictEqual(mineralsJson, pkg["mineralsLimits"]);
      const sheepRequirements = await readBuiltJson(
        "feed-data-sheep",
        "requirements.json",
      );
      const sheep = await importBuilt("feed-data-sheep");
      assert.deepStrictEqual(sheepRequirements, sheep["requirements"]);
    });

    it("declares zero runtime dependencies", async () => {
      for (const id of [
        "horse",
        "dairy",
        "beef",
        "goat",
        "sheep",
        "rabbit",
        "poultry",
      ]) {
        const pkgJson = JSON.parse(
          await readFile(
            join(REPO_ROOT, "packages", `feed-data-${id}`, "package.json"),
            "utf-8",
          ),
        ) as { dependencies?: Record<string, string> };
        assert.deepStrictEqual(
          pkgJson.dependencies ?? {},
          {},
          `${id} must be dependency-free`,
        );
      }
    });

    it("built output references neither root data/ nor the generator", async () => {
      const distDir = join(REPO_ROOT, "packages", "feed-data-horse", "dist");
      const entries = await readdir(distDir);
      // A manifest string naming the source directory is provenance metadata,
      // not a dependency — only actual module references count.
      const reference =
        /(?:import|export)[^'"]*['"][^'"]*(?:\/data\/|scripts\/data\/generator|highs)|require\([^)]*(?:\/data\/|scripts\/data\/generator|highs)|import\([^)]*(?:\/data\/|scripts\/data\/generator|highs)/;
      for (const entry of entries) {
        if (!entry.endsWith(".js")) continue;
        const text = await readFile(join(distDir, entry), "utf-8");
        assert.ok(
          !reference.test(text),
          `${entry} references data, generator or highs`,
        );
      }
    });
  },
);
