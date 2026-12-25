import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { DATA_DIR, GENERATED_DIR, IGNORED_DATA_DIRS, REPO_ROOT } from "./paths";
import type { DataIssue } from "./errors";
import { SpeciesMetadataSchema } from "./schema";
import type { SpeciesMetadata } from "./schema";

/** One discovered species source directory with its parsed metadata. */
export interface SpeciesEntry {
  /** Stable species id (from meta.json, verified to match the directory). */
  id: string;
  /** Absolute path of `data/<id>/`. */
  dir: string;
  /** Validated metadata. */
  meta: SpeciesMetadata;
}

/**
 * Discovers species source directories under `data/`.
 *
 * - Ignores `shared`/`_shared` and `schema` (never species; shared is
 *   validated separately against the generator contract).
 * - Requires every other directory to carry a valid `meta.json`.
 * - Returns entries sorted by species id for deterministic builds.
 *
 * Structural problems are returned as issues (not thrown) so validation
 * can report every problem in one pass.
 */
export async function discoverSpecies(
  dataDir: string = DATA_DIR,
): Promise<{ entries: SpeciesEntry[]; issues: DataIssue[] }> {
  const issues: DataIssue[] = [];
  const entries: SpeciesEntry[] = [];

  let names: string[];
  try {
    names = (await readdir(dataDir, { withFileTypes: true }))
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .sort();
  } catch (err) {
    issues.push({
      species: "_repo",
      file: relative(REPO_ROOT, dataDir),
      path: "",
      reason: `cannot read data directory: ${(err as Error).message}`,
    });
    return { entries, issues };
  }

  for (const name of names) {
    if (IGNORED_DATA_DIRS.has(name)) continue;
    const dir = join(dataDir, name);
    const metaFile = join(dir, "meta.json");
    const relFile = relative(REPO_ROOT, metaFile);

    let raw: string;
    try {
      raw = await readFile(metaFile, "utf-8");
    } catch {
      issues.push({
        species: name,
        file: relFile,
        path: "",
        reason: "missing meta.json (every species directory needs one)",
      });
      continue;
    }
    if (raw.trim().length === 0) {
      issues.push({
        species: name,
        file: relFile,
        path: "",
        reason: "meta.json is empty (zero-byte files are never valid)",
      });
      continue;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      issues.push({
        species: name,
        file: relFile,
        path: "",
        reason: `invalid JSON: ${(err as Error).message}`,
      });
      continue;
    }

    const result = SpeciesMetadataSchema.safeParse(parsed);
    if (!result.success) {
      for (const zIssue of result.error.issues) {
        issues.push({
          species: name,
          file: relFile,
          path: zIssue.path.join("."),
          reason: zIssue.message,
        });
      }
      continue;
    }
    if (result.data.id !== name) {
      issues.push({
        species: name,
        file: relFile,
        path: "id",
        reason: `meta id \`${result.data.id}\` does not match directory name \`${name}\``,
      });
      continue;
    }
    entries.push({ id: result.data.id, dir, meta: result.data });
  }

  return { entries, issues };
}

export { DATA_DIR, GENERATED_DIR, REPO_ROOT };
