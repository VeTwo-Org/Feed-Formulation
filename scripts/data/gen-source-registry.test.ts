import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { access, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ALL_DEFINITIONS } from "./generator/species.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, "..", "..");
const SOURCE_ROOT = join(REPO_ROOT, "data");

/**
 * Files that live under `data/` but are not part of the generator registry:
 * they are tooling inputs / documentation rather than source datasets.
 */
const ALLOWLIST = new Set(["transformation-map.json"]);

/** Every JSON file under a directory, as `dir/relative/path` with `/`. */
async function walkJson(root: string, prefix = ""): Promise<string[]> {
  const out: string[] = [];
  for (const entry of await readdir(join(root, prefix), {
    withFileTypes: true,
  })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      out.push(...(await walkJson(root, rel)));
    } else if (entry.name.endsWith(".json")) {
      out.push(rel);
    }
  }
  return out.sort();
}

/** Registry-declared relative paths (excluding derived, no-source datasets). */
function declaredPaths(): Set<string> {
  const declared = new Set<string>();
  for (const def of ALL_DEFINITIONS) {
    if (def.id !== "shared") {
      declared.add(`${def.sourceDirectory}/meta.json`);
    }
    for (const dataset of def.datasets) {
      if (dataset.file.startsWith("derived:")) continue;
      declared.add(`${def.sourceDirectory}/${dataset.file}`);
    }
  }
  return declared;
}

describe("source registry", () => {
  it("declares every JSON file under data/ (nothing undeclared)", async () => {
    const declared = declaredPaths();
    for (const rel of await walkJson(SOURCE_ROOT)) {
      if (ALLOWLIST.has(rel)) continue;
      assert.ok(
        declared.has(rel),
        `data/${rel} is not declared in the generator registry`,
      );
    }
  });

  it("every declared source file exists (nothing dangling)", async () => {
    const declared = declaredPaths();
    for (const rel of declared) {
      await assert.doesNotReject(
        access(join(SOURCE_ROOT, rel)),
        `registry declares data/${rel} but it is missing`,
      );
    }
  });

  it("only declared datasets are marked JSON-only", () => {
    for (const def of ALL_DEFINITIONS) {
      for (const dataset of def.datasets) {
        if (!dataset.jsonOnly) continue;
        // A JSON-only dataset publishes no TypeScript module; it is never a
        // required source file (a missing file would silently drop it).
        assert.ok(
          !dataset.required,
          `${def.id}/${dataset.exportName} is JSON-only but required`,
        );
      }
    }
  });
});
