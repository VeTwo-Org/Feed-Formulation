import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { canonicalize } from "./forensics-duplicates";

export interface SpeciesMove {
  sourceFile: string;
  sourceKey: string;
  destFile: string;
  destKey: string;
  /**
   * When set, the moved value is wrapped: dest[destKey] = {[wrapKey]: value}.
   * Used for scalar unit labels (e.g. dry-matter-intake "% BW").
   */
  wrapKey?: string;
  note: string;
}

/**
 * Curated relocation plan: species-owned unit tables move out of domain
 * files into per-species `<species>-unit.json` files. Static and
 * reviewable; resolved against live files at runtime, never by assumption.
 */
export const SPECIES_MOVES: SpeciesMove[] = [
  {
    sourceFile: "horse/mineral-requirements.json",
    sourceKey: "mineralUnits",
    destFile: "horse/horse-unit.json",
    destKey: "mineralUnits",
    note: "mineral requirement units belong to the horse unit ownership file",
  },
  {
    sourceFile: "horse/requirements.json",
    sourceKey: "requirementsUnits",
    destFile: "horse/horse-unit.json",
    destKey: "requirementsUnits",
    note: "horse requirement units belong to the horse unit ownership file",
  },
  {
    sourceFile: "horse/dry-matter-basis.json",
    sourceKey: "units",
    destFile: "horse/horse-unit.json",
    destKey: "dryMatterBasis",
    note: "renamed from generic `units` to the precise semantic name: these are dry-matter-basis units",
  },
  {
    sourceFile: "dairy/requirements.json",
    sourceKey: "requirementsUnits",
    destFile: "dairy/dairy-unit.json",
    destKey: "requirementsUnits",
    note: "dairy requirement units belong to the dairy unit ownership file",
  },
  {
    sourceFile: "dairy/dry-matter-intake.json",
    sourceKey: "units",
    destFile: "dairy/dairy-unit.json",
    destKey: "dryMatterIntake",
    wrapKey: "units",
    note: "intake unit label nests under its domain key, value preserved exactly",
  },
  {
    sourceFile: "rabbit/requirements.json",
    sourceKey: "requirementsUnits",
    destFile: "rabbit/rabbit-unit.json",
    destKey: "requirementsUnits",
    note: "rabbit requirement units belong to the rabbit unit ownership file",
  },
  {
    sourceFile: "sheep/requirements.json",
    sourceKey: "requirementsUnits",
    destFile: "sheep/sheep-unit.json",
    destKey: "requirementsUnits",
    note: "sheep requirement units belong to the sheep unit ownership file",
  },
  {
    sourceFile: "beef/requirements.json",
    sourceKey: "requirementsUnits",
    destFile: "beef/beef-unit.json",
    destKey: "requirementsUnits",
    note: "beef requirementsUnits (nested heifer/steer) belong to the beef unit ownership file",
  },
];

/** Sections that must remain the entire shared registry — nothing else. */
export const GLOBAL_SECTIONS = [
  "animal",
  "economics",
  "feed",
  "feedConstraints",
  "mineralsLimits",
  "requirements",
  "solver",
];

export interface SplitResult {
  species: string[];
  moved: { destFile: string; destKey: string }[];
  emptySpecies: string[];
  renamed: string[];
}

async function readJson(abs: string): Promise<unknown> {
  return JSON.parse(await readFile(abs, "utf-8"));
}

/** New filename for a species unit file. */
export function unitFilename(species: string): string {
  return `${species}/${species}-unit.json`;
}

/**
 * One-time rename migration for tool versions predating per-species
 * filenames. Moves bytes identically, removes the old file, returns the
 * new relative paths. Throws on conflicting duplicates.
 */
export async function migrateUnitFilenames(
  root: string,
  species: string[],
): Promise<string[]> {
  const renamed: string[] = [];
  for (const s of species) {
    const oldRel = `${s}/units.json`;
    const newRel = unitFilename(s);
    let oldContent: string | null = null;
    try {
      oldContent = await readFile(join(root, oldRel), "utf-8");
    } catch {
      oldContent = null;
    }
    if (oldContent === null) continue;
    let newContent: string | null = null;
    try {
      newContent = await readFile(join(root, newRel), "utf-8");
    } catch {
      newContent = null;
    }
    if (newContent === null) {
      await writeFile(join(root, newRel), oldContent);
      await rm(join(root, oldRel));
      renamed.push(newRel);
    } else if (newContent === oldContent) {
      await rm(join(root, oldRel));
      renamed.push(newRel);
    } else {
      throw new Error(
        `${oldRel} and ${newRel} both exist with different content — refusing to guess which wins`,
      );
    }
  }
  return renamed;
}

/** Rewrites map entries pointing at pre-rename species paths. Returns true if anything changed. */
export function rewriteMapUnitPaths(
  map: { transformations: unknown[] },
  species: string[],
): boolean {
  let changed = false;
  for (const t of map.transformations as {
    type: string;
    destFile: string;
    destPath: string;
  }[]) {
    const m = /^([a-z]+)\/units\.json$/.exec(t.destFile);
    if (m && species.includes(m[1]!)) {
      t.destFile = `${m[1]}/${m[1]}-unit.json`;
      changed = true;
    }
  }
  return changed;
}

/** Species = subdirectories carrying meta.json. Sorted, deterministic. */
export async function discoverSpeciesDirs(
  previewDir: string,
): Promise<string[]> {
  const root = resolve(previewDir);
  const entries = await readdir(root, { withFileTypes: true });
  const species: string[] = [];
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name === "shared") continue;
    try {
      await readFile(join(root, entry.name, "meta.json"), "utf-8");
      species.push(entry.name);
    } catch {
      continue;
    }
  }
  return species.sort();
}

/**
 * Splits species-owned unit tables out of domain files into per-species
 * `<species>-unit.json` files. Preview-local only; never resolves data/.
 *
 * State machine per move (idempotent, fail-safe):
 * - source has key + dest missing key → relocate (write, verify, strip)
 * - source has key + dest equal → strip source only (heal partial run)
 * - source missing + dest equal → skip (verified)
 * - source missing + dest missing → throw (data loss somewhere)
 * - dest different → throw (collision; human content wins)
 */
export async function splitSpeciesUnits(
  previewDir: string,
): Promise<SplitResult> {
  const root = resolve(previewDir);

  // Preconditions: shared registry exactly global; feed domain intact.
  const sharedUnits = (await readJson(
    join(root, "shared", "units.json"),
  )) as Record<string, unknown>;
  const sharedKeys = Object.keys(sharedUnits).sort();
  if (canonicalize(sharedKeys) !== canonicalize([...GLOBAL_SECTIONS].sort())) {
    throw new Error(
      `shared/units.json is not the expected global registry — refusing to run (keys: ${sharedKeys.join(", ")})`,
    );
  }
  const feedUnits = (await readJson(
    join(root, "shared", "feed-units.json"),
  )) as Record<string, unknown>;
  for (const key of ["feedUnits", "generalFeedsUnits"]) {
    if (!Object.prototype.hasOwnProperty.call(feedUnits, key)) {
      throw new Error(
        `shared/feed-units.json lacks \`${key}\` — refusing to run`,
      );
    }
  }

  const species = await discoverSpeciesDirs(root);

  // One-time rename migration: `<species>/units.json` → `<species>/<species>-unit.json`.
  // Map entries pointing at old paths are rewritten below (provenance kept).
  const renamed = await migrateUnitFilenames(root, species);
  const destCache = new Map<string, Record<string, unknown>>();
  async function destOf(destFile: string): Promise<Record<string, unknown>> {
    const hit = destCache.get(destFile);
    if (hit) return hit;
    let current: Record<string, unknown> = {};
    try {
      const parsed = await readJson(join(root, destFile));
      if (
        parsed !== null &&
        typeof parsed === "object" &&
        !Array.isArray(parsed)
      ) {
        current = parsed as Record<string, unknown>;
      }
    } catch {
      current = {};
    }
    destCache.set(destFile, current);
    return current;
  }

  const moved: SplitResult["moved"] = [];
  for (const move of SPECIES_MOVES) {
    let source: Record<string, unknown> = {};
    try {
      const parsed = await readJson(join(root, move.sourceFile));
      if (
        parsed !== null &&
        typeof parsed === "object" &&
        !Array.isArray(parsed)
      ) {
        source = parsed as Record<string, unknown>;
      }
    } catch {
      source = {};
    }
    const srcHas = Object.prototype.hasOwnProperty.call(source, move.sourceKey);
    const value = srcHas ? source[move.sourceKey] : undefined;
    const placed =
      move.wrapKey !== undefined && value !== undefined
        ? { [move.wrapKey]: value }
        : value;
    const current = await destOf(move.destFile);
    const destHas = Object.prototype.hasOwnProperty.call(current, move.destKey);

    if (srcHas && !destHas) {
      current[move.destKey] = placed;
      await mkdir(
        join(root, move.destFile).slice(
          0,
          join(root, move.destFile).lastIndexOf("/"),
        ),
        {
          recursive: true,
        },
      );
      await writeFile(
        join(root, move.destFile),
        `${JSON.stringify(current, null, 2)}\n`,
      );
      // Verify before stripping the source.
      const check = JSON.parse(
        await readFile(join(root, move.destFile), "utf-8"),
      ) as Record<string, unknown>;
      if (canonicalize(check[move.destKey]) !== canonicalize(placed)) {
        throw new Error(
          `verify failed after writing ${move.destFile}#${move.destKey}`,
        );
      }
      const stripped = { ...source };
      delete stripped[move.sourceKey];
      await writeFile(
        join(root, move.sourceFile),
        `${JSON.stringify(stripped, null, 2)}\n`,
      );
      moved.push({ destFile: move.destFile, destKey: move.destKey });
    } else if (srcHas && destHas) {
      if (canonicalize(current[move.destKey]) !== canonicalize(placed)) {
        throw new Error(
          `collision: ${move.destFile} already defines \`${move.destKey}\` with different content — refusing to overwrite`,
        );
      }
      // Heal partial run: dest verified, strip the leftover source key.
      const stripped = { ...source };
      delete stripped[move.sourceKey];
      await writeFile(
        join(root, move.sourceFile),
        `${JSON.stringify(stripped, null, 2)}\n`,
      );
      moved.push({ destFile: move.destFile, destKey: move.destKey });
    } else if (!srcHas && destHas) {
      // Already relocated by an earlier run: dest holds an object placed
      // there by this same plan. Anything else is corruption.
      if (
        current[move.destKey] === null ||
        typeof current[move.destKey] !== "object"
      ) {
        throw new Error(
          `state inconsistent at ${move.destFile}#${move.destKey} — inspect manually`,
        );
      }
    } else {
      throw new Error(
        `lost unit table: ${move.sourceKey} in neither ${move.sourceFile} nor ${move.destFile} — inspect manually`,
      );
    }
  }

  // Empty species files (no owned units): exactly {}.
  const withMoves = new Set(
    species.filter((s) =>
      SPECIES_MOVES.some((m) => m.destFile === `${s}/${s}-unit.json`),
    ),
  );
  const emptySpecies: string[] = [];
  for (const s of species) {
    if (withMoves.has(s)) continue;
    const abs = join(root, s, `${s}-unit.json`);
    let current: unknown = undefined;
    try {
      current = await readJson(abs);
    } catch {
      current = undefined;
    }
    if (current === undefined) {
      await writeFile(abs, "{}\n");
      emptySpecies.push(s);
    } else if (
      current !== null &&
      typeof current === "object" &&
      !Array.isArray(current) &&
      Object.keys(current).length === 0
    ) {
      emptySpecies.push(s);
    } else {
      throw new Error(
        `${s}/${s}-unit.json exists with unexpected content outside this plan — refusing to overwrite`,
      );
    }
  }

  // Provenance: append without touching existing entries.
  // Pre-rename species paths are rewritten first (provenance kept).
  const mapAbs = join(root, "transformation-map.json");
  let map: { transformations: unknown[]; [k: string]: unknown };
  try {
    map = JSON.parse(await readFile(mapAbs, "utf-8"));
  } catch {
    map = {
      version: 1,
      scope: "data/",
      generatedBy: "data:organize",
      transformations: [],
      review: [],
    };
  }
  if (!Array.isArray(map.transformations)) map.transformations = [];
  rewriteMapUnitPaths(map, species);
  const hasEntry = (destFile: string, destPath: string) =>
    (
      map.transformations as {
        type: string;
        destFile: string;
        destPath: string;
      }[]
    ).some(
      (t) =>
        t.type === "moved" &&
        t.destFile === destFile &&
        t.destPath === destPath,
    );
  for (const move of SPECIES_MOVES) {
    const entry = {
      sourceFile: move.sourceFile,
      sourcePath: `$.${move.sourceKey}`,
      destFile: move.destFile,
      destPath: `$.${move.destKey}`,
      type: "moved",
      detail: `${move.note} (ownership split; values preserved exactly, no normalization)`,
    };
    if (!hasEntry(entry.destFile, entry.destPath)) {
      map.transformations.push(entry);
    }
  }
  (map.transformations as { destFile: string; destPath: string }[]).sort(
    (a, b) =>
      `${a.destFile}${a.destPath}` < `${b.destFile}${b.destPath}` ? -1 : 1,
  );
  await writeFile(mapAbs, `${JSON.stringify(map, null, 2)}\n`);

  return { species, moved, emptySpecies, renamed };
}

export const OWNERSHIP_DOC = `# Units ownership model

> Preview data architecture (no runtime resolver is implemented).

\`\`\`
effective units for species
=
shared/units.json        — global schemas only
+
species/<species>-unit.json — units owned exclusively by that species
+
shared/feed-units.json   — feed-domain units (never duplicated per species)
\`\`\`

Rules:

- Species-specific definitions take precedence if a future species
  definition intentionally overrides a shared definition.
- A species file must never duplicate a shared definition merely
  because the species uses it.
- Feed-domain units stay in the feed domain; a feed being consumed by a
  species does not make feed schema units species-specific.
- \`goat/goat-unit.json\` and \`poultry/poultry-unit.json\` are explicitly \`{}\`:
  no units exist for them, and none were invented or copied.
`;
