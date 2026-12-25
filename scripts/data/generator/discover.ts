import { readdir, readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import type { SpeciesDataDefinition } from "./types.js";

/** Names inside the source root that are never treated as species. */
const IGNORED_ENTRIES = new Set([
  "shared",
  "_shared",
  "_source",
  "schema",
  "README.md",
  "UNITS-OWNERSHIP.md",
  "transformation-map.json",
  "report.json",
  "report.md",
]);

/**
 * Discovers species source directories: subdirectories containing a
 * `meta.json` file. Returns ids sorted for deterministic processing.
 */
export async function discoverSpecies(sourceRoot: string): Promise<string[]> {
  const entries = await readdir(sourceRoot, { withFileTypes: true });
  const ids: string[] = [];
  for (const entry of entries) {
    if (!entry.isDirectory() || IGNORED_ENTRIES.has(entry.name)) continue;
    try {
      const st = await stat(join(sourceRoot, entry.name, "meta.json"));
      if (st.isFile()) ids.push(entry.name);
    } catch {
      // No meta.json — not a species directory. Validation reports it
      // only when an adapter claims the id.
    }
  }
  return ids.sort();
}

/** Reads and parses a JSON file, with the file path in every error. */
export async function readJsonFile(
  absPath: string,
  displayPath: string,
): Promise<unknown> {
  let raw: string;
  try {
    raw = await readFile(absPath, "utf-8");
  } catch (err) {
    throw new Error(`cannot read ${displayPath}: ${(err as Error).message}`);
  }
  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(
      `malformed JSON in ${displayPath}: ${(err as Error).message}`,
    );
  }
}

/** Validates an export name (camelCase identifier safe for TS + imports). */
export function assertValidExportName(
  species: string,
  file: string,
  name: string,
): void {
  if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name)) {
    throw new Error(
      `[${species}] ${file}: export name ${JSON.stringify(name)} is not a valid identifier`,
    );
  }
}

/** Validates a package name against the monorepo convention. */
export function assertValidPackageName(name: string): void {
  if (!/^@vetwo\/feed-data(-[a-z0-9]+)?$/.test(name)) {
    throw new Error(
      `package name ${JSON.stringify(name)} violates the @vetwo/feed-data[-<species>] convention`,
    );
  }
}

/**
 * Maps a SpeciesDataDefinition to its on-disk package directory and
 * asserts the output stays inside `<repoRoot>/packages`.
 */
export function resolvePackageDir(
  repoRoot: string,
  definition: SpeciesDataDefinition,
): string {
  const out = join(repoRoot, "packages", definition.packageDir);
  const root = join(repoRoot, "packages");
  if (out !== root && !out.startsWith(root + "/")) {
    throw new Error(
      `refusing to write outside packages/: ${definition.packageDir}`,
    );
  }
  if (definition.packageDir.includes("..")) {
    throw new Error(`invalid package directory: ${definition.packageDir}`);
  }
  return out;
}
