import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { canonicalize } from "./forensics-duplicates";

/**
 * Normalized constraint entry. `limits.*` wraps raw limit fields as
 * `{value}` WITHOUT assigning units — the source never establishes unit
 * semantics, so any unit would be an invention. `solver`,
 * `warningMessage` and `recommendation` pass through top-level; every other
 * source field is preserved under `limits` (forward-compatible).
 */
export interface NormalizedConstraints {
  limits?: Record<string, { value: unknown }>;
  [field: string]: unknown;
}

const PASSTHROUGH_FIELDS = new Set([
  "solver",
  "warningMessage",
  "recommendation",
]);

/** Lossless extraction: every source field survives, none reinterpreted. */
export function normalizeConstraints(
  constraints: Record<string, unknown>,
): NormalizedConstraints {
  const out: NormalizedConstraints = {};
  const limits: Record<string, { value: unknown }> = {};
  for (const [field, value] of Object.entries(constraints)) {
    if (PASSTHROUGH_FIELDS.has(field)) {
      out[field] = value;
    } else {
      limits[field] = { value };
    }
  }
  if (Object.keys(limits).length > 0) out.limits = limits;
  return out;
}

/** Inverse of normalizeConstraints — used to prove lossless recovery. */
export function denormalizeConstraints(
  normalized: NormalizedConstraints,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [field, value] of Object.entries(normalized)) {
    if (field === "limits" && value !== null && typeof value === "object") {
      for (const [limitField, wrapped] of Object.entries(
        value as Record<string, unknown>,
      )) {
        out[limitField] =
          wrapped !== null &&
          typeof wrapped === "object" &&
          Object.keys(wrapped).length === 1 &&
          Object.prototype.hasOwnProperty.call(wrapped, "value")
            ? (wrapped as Record<string, unknown>)["value"]
            : wrapped;
      }
    } else {
      out[field] = value;
    }
  }
  return out;
}

export function isPlainObject(
  value: unknown,
): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

async function readJson(abs: string): Promise<unknown> {
  return JSON.parse(await readFile(abs, "utf-8"));
}

/** Species = subdirectories of the preview carrying meta.json. Sorted. */
export async function discoverPreviewSpecies(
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

export interface ConstraintsBuild {
  catalogKeys: string[];
  /** Feed identifiers from the shared general catalog (non-horse species). */
  sharedKeys: string[];
  species: string[];
  /** Species → feeds with non-empty extracted constraints. */
  extractedCounts: Record<string, number>;
  /** Species whose existing dest was preserved (source carries no constraints). */
  skippedClean: string[];
  cleanedFeeds: string[];
}

interface OrgMapEntry {
  sourceFile: string;
  sourcePath: string;
  destFile: string;
  destPath: string;
  type: string;
  detail: string;
}

/**
 * Builds shared/feed-catalog.json from horse/feeds.json plus one
 * feed-constraints.json per species, then strips verified constraints
 * out of the source feeds files. Preview-local only; never resolves data/.
 */
export async function buildFeedConstraints(
  previewDir: string,
): Promise<ConstraintsBuild> {
  const root = resolve(previewDir);
  const species = await discoverPreviewSpecies(root);
  if (!species.includes("horse")) {
    throw new Error("canonical source missing: horse/ has no meta.json");
  }

  const horseFeeds = (await readJson(
    join(root, "horse", "feeds.json"),
  )) as Record<string, unknown>;
  const catalogKeys = Object.keys(horseFeeds);
  if (catalogKeys.length === 0) {
    throw new Error("canonical source empty: horse/feeds.json has no feeds");
  }

  // Shared general catalog: the identifier set for every non-horse species.
  // Horse keeps its own canonical list; all other species reference shared
  // identities so horse-specific ids never leak across species.
  const sharedFeeds = (await readJson(
    join(root, "shared", "feeds.json"),
  )) as Record<string, unknown>;
  const sharedKeys = Object.keys(sharedFeeds);
  if (sharedKeys.length === 0) {
    throw new Error("shared source empty: shared/feeds.json has no feeds");
  }

  // 1. Canonical identifiers come straight from horse/feeds.json.
  // (No shared/feed-catalog.json is written — it duplicated the horse key
  // set without adding information; any stale copy is removed below.)

  // 2. Per-species constraints from each species' OWN feeds only.
  const extractedCounts: Record<string, number> = {};
  const skippedClean: string[] = [];
  const cleanedFeeds: string[] = [];
  const pendingClean: {
    species: string;
    feeds: Record<string, unknown>;
    keys: string[];
  }[] = [];

  for (const s of species) {
    let ownFeeds: Record<string, unknown> = {};
    try {
      const parsed = await readJson(join(root, s, "feeds.json"));
      if (isPlainObject(parsed)) ownFeeds = parsed;
    } catch {
      ownFeeds = {};
    }
    // Key set: horse uses its canonical list; every other species uses the
    // shared catalog list plus any own-only keys (so no source key is lost).
    const isHorse = s === "horse";
    const destKeys = isHorse
      ? catalogKeys
      : [
          ...sharedKeys,
          ...Object.keys(ownFeeds).filter((k) => !sharedKeys.includes(k)),
        ];
    const dest: Record<string, NormalizedConstraints | Record<string, never>> =
      {};
    let extracted = 0;
    let sourceHadConstraints = false;
    for (const key of destKeys) {
      const feed = ownFeeds[key];
      const raw =
        isPlainObject(feed) && "constraints" in feed
          ? feed["constraints"]
          : undefined;
      if (raw === undefined) {
        dest[key] = {};
        continue;
      }
      sourceHadConstraints = true;
      if (!isPlainObject(raw)) {
        throw new Error(
          `unexpected non-object constraints for ${key} in ${s}/feeds.json — refusing to guess its shape`,
        );
      }
      const normalized = normalizeConstraints(raw);
      if (Object.keys(normalized).length > 0) extracted += 1;
      dest[key] = normalized;
    }
    extractedCounts[s] = extracted;

    const destAbs = join(root, s, "feed-constraints.json");
    const fresh = `${JSON.stringify(dest, null, 2)}\n`;
    let existing: string | null = null;
    try {
      existing = await readFile(destAbs, "utf-8");
    } catch {
      existing = null;
    }
    if (existing === null) {
      await writeFile(destAbs, fresh);
    } else if (existing === fresh) {
      // No-op re-run.
    } else if (sourceHadConstraints) {
      await writeFile(destAbs, fresh); // source is authority on content change
    } else {
      // Fresh computation carries no constraints: only overwrite when it
      // cannot drop real data (e.g. identifier-set rule changes producing
      // empty entries); otherwise preserve the existing file.
      let existingParsed: Record<string, unknown> = {};
      try {
        const p = JSON.parse(existing);
        if (isPlainObject(p)) existingParsed = p;
      } catch {
        existingParsed = {};
      }
      const freshMap = dest as Record<string, unknown>;
      const dropsRealData = Object.entries(existingParsed).some(
        ([key, value]) =>
          isPlainObject(value) &&
          Object.keys(value).length > 0 &&
          canonicalize(freshMap[key] ?? {}) !== canonicalize(value),
      );
      if (dropsRealData) {
        skippedClean.push(s);
      } else {
        await writeFile(destAbs, fresh);
      }
    }

    if (sourceHadConstraints && !skippedClean.includes(s)) {
      pendingClean.push({ species: s, feeds: ownFeeds, keys: destKeys });
    }
  }

  // 3. Strip verified constraints out of source feeds files.
  for (const { species: s, feeds, keys } of pendingClean) {
    const dest = JSON.parse(
      await readFile(join(root, s, "feed-constraints.json"), "utf-8"),
    ) as Record<string, NormalizedConstraints>;
    for (const key of keys) {
      const original = (feeds[key] as Record<string, unknown>)?.["constraints"];
      if (original === undefined) continue;
      const recovered = denormalizeConstraints(dest[key] ?? {});
      if (canonicalize(recovered) !== canonicalize(original)) {
        throw new Error(
          `lossless check failed for ${key} in ${s}/feeds.json — original constraints left untouched`,
        );
      }
    }
    const cleaned: Record<string, unknown> = {};
    for (const [key, feed] of Object.entries(feeds)) {
      if (!isPlainObject(feed)) {
        cleaned[key] = feed;
        continue;
      }
      const { constraints: _dropped, ...rest } = feed;
      void _dropped;
      cleaned[key] = rest;
    }
    await mkdir(join(root, s), { recursive: true });
    await writeFile(
      join(root, s, "feeds.json"),
      `${JSON.stringify(cleaned, null, 2)}\n`,
    );
    cleanedFeeds.push(s);
  }

  // 4. Drop the useless catalog file and its provenance (identifiers live
  // in horse/feeds.json; the copy added nothing). Tolerates absence.
  await rm(join(root, "shared", "feed-catalog.json"), { force: true });

  // 5. Provenance: append to the existing map without touching old entries.
  const mapAbs = join(root, "transformation-map.json");
  let map: { transformations: OrgMapEntry[]; [k: string]: unknown };
  try {
    map = JSON.parse(await readFile(mapAbs, "utf-8"));
  } catch {
    map = {
      version: 1,
      scope: "data/",
      generatedBy: "data:organize",
      transformations: [],
      review: [],
    } as typeof map;
  }
  if (!Array.isArray(map.transformations)) map.transformations = [];
  // The retired catalog file takes its provenance entry with it.
  map.transformations = map.transformations.filter(
    (t) => t.destFile !== "shared/feed-catalog.json",
  );
  const upsert = (e: OrgMapEntry) => {
    const idx = map.transformations.findIndex(
      (t) => t.type === e.type && t.destFile === e.destFile,
    );
    if (idx === -1) {
      map.transformations.push(e);
      return;
    }
    const current = map.transformations[idx]!;
    // Re-run after cleanup: the dest still holds previously extracted data
    // while the (now clean) source yields nothing — keep the history entry
    // instead of downgrading it to an "empty" claim.
    if (
      current.detail.includes("extracted losslessly") &&
      e.detail.startsWith("empty entries")
    ) {
      return;
    }
    if (canonicalize(current) !== canonicalize(e)) {
      // Rule change (e.g. identifier set retargeted): replace stale entry.
      map.transformations[idx] = e;
    }
  };
  const append = upsert;
  for (const s of species) {
    let hasOwnFeedsFile = false;
    try {
      await readFile(join(root, s, "feeds.json"), "utf-8");
      hasOwnFeedsFile = true;
    } catch {
      hasOwnFeedsFile = false;
    }
    const withConstraints = extractedCounts[s] ?? 0;
    const keySet =
      s === "horse"
        ? `all ${catalogKeys.length} canonical (horse) feeds`
        : `all ${sharedKeys.length} shared-catalog feeds` +
          (hasOwnFeedsFile ? " plus own-only keys" : "");
    append({
      sourceFile: hasOwnFeedsFile ? `${s}/feeds.json` : "shared/feeds.json",
      sourcePath: "$",
      destFile: `${s}/feed-constraints.json`,
      destPath: "$",
      type: "extracted",
      detail:
        withConstraints > 0
          ? `constraints extracted losslessly from ${s}/feeds.json (${withConstraints} feeds); nutrition untouched; values unconverted`
          : `empty entries for ${keySet} — no source constraints for ${s}; nothing inferred, no horse values copied`,
    });
  }
  map.transformations.sort((a: OrgMapEntry, b: OrgMapEntry) =>
    `${a.destFile}${a.destPath}` < `${b.destFile}${b.destPath}` ? -1 : 1,
  );
  await writeFile(mapAbs, `${JSON.stringify(map, null, 2)}\n`);

  return {
    catalogKeys,
    sharedKeys,
    species,
    extractedCounts,
    skippedClean,
    cleanedFeeds,
  };
}
