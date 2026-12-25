import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import { canonicalize } from "./forensics-duplicates";

export interface UnitSource {
  /** Path relative to data/, e.g. `proposed/horse/minerals.json`. */
  file: string;
  /** JSON path inside the file, e.g. `$.calcium.unit`. */
  path: string;
}

export interface UnitOccurrence {
  /** Original key name, exactly as found (`unit`, `units`, `Units`, …). */
  key: string;
  /** Original value, preserved exactly. */
  value: unknown;
  source: UnitSource;
}

export interface UnitDefinition {
  /** Stable deterministic id (`def-001`, …) assigned after sorting. */
  id: string;
  key: string;
  value: unknown;
  sources: UnitSource[];
}

export interface UnitsCatalog {
  definitions: UnitDefinition[];
}

export interface DiscoveryResult {
  filesScanned: number;
  occurrences: UnitOccurrence[];
  /** Files that could not be parsed — reported, never silently skipped. */
  warnings: string[];
}

/**
 * Unit-key rule, derived from the actual preview contents:
 * exact `unit` / `units` / `unites` (any casing) plus `*_unit` / `*_units`
 * suffixed contexts (`minerals_unit`, `requirements_units`).
 */
export function isUnitKey(key: string): boolean {
  const lower = key.toLowerCase();
  return (
    lower === "unit" ||
    lower === "units" ||
    lower === "unites" ||
    lower.endsWith("_unit") ||
    lower.endsWith("_units")
  );
}

function jsonPath(parent: string, key: string): string {
  return parent === "$" ? `$.${key}` : `${parent}.${key}`;
}

function collectFromValue(
  node: unknown,
  path: string,
  file: string,
  out: UnitOccurrence[],
): void {
  if (node === null || typeof node !== "object") return;
  if (Array.isArray(node)) {
    node.forEach((item, i) =>
      collectFromValue(item, `${path}[${i}]`, file, out),
    );
    return;
  }
  for (const [key, value] of Object.entries(node)) {
    if (isUnitKey(key)) {
      out.push({ key, value, source: { file, path: jsonPath(path, key) } });
      // Do not descend into a recorded subtree: the whole value belongs
      // to this occurrence (nested definitions travel with it, intact).
      continue;
    }
    collectFromValue(value, jsonPath(path, key), file, out);
  }
}

/**
 * Recursively discovers unit occurrences in every JSON file under
 * `previewDir`, except `excludeRel` (the catalog output itself, which is
 * handled separately to avoid self-ingestion). Sorted output — traversal
 * order never leaks into results.
 */
export async function discoverUnitOccurrences(
  previewDir: string,
  excludeRel = "shared/units.json",
): Promise<DiscoveryResult> {
  const root = resolve(previewDir);
  const occurrences: UnitOccurrence[] = [];
  const warnings: string[] = [];
  let filesScanned = 0;

  async function walk(dir: string): Promise<void> {
    const entries = await readdir(dir, { withFileTypes: true });
    entries.sort((a, b) => (a.name < b.name ? -1 : 1));
    for (const entry of entries) {
      const abs = join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(abs);
        continue;
      }
      if (!entry.isFile() || !entry.name.endsWith(".json")) continue;
      const rel = relative(root, abs).replace(/\\/g, "/");
      if (rel === excludeRel) continue;
      filesScanned += 1;
      let parsed: unknown;
      try {
        parsed = JSON.parse(await readFile(abs, "utf-8"));
      } catch (err) {
        warnings.push(
          `${rel}: unparseable JSON (${
            (err as Error).message.split("\n")[0] ?? "parse error"
          }) — excluded from the catalog, inspect manually`,
        );
        continue;
      }
      const found: UnitOccurrence[] = [];
      collectFromValue(parsed, "$", rel, found);
      found.sort((a, b) =>
        `${a.source.path}${a.key}` < `${b.source.path}${b.key}` ? -1 : 1,
      );
      occurrences.push(...found);
    }
  }

  await walk(root);
  occurrences.sort((a, b) =>
    `${a.source.file}${a.source.path}${a.key}` <
    `${b.source.file}${b.source.path}${b.key}`
      ? -1
      : 1,
  );
  return { filesScanned, occurrences, warnings };
}

/** True when a parsed document is a catalog produced by this tool. */
export function isCatalogForm(value: unknown): value is UnitsCatalog {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }
  const defs = (value as Record<string, unknown>)["definitions"];
  if (!Array.isArray(defs)) return false;
  return defs.every(
    (d) =>
      d !== null &&
      typeof d === "object" &&
      "value" in (d as object) &&
      Array.isArray((d as Record<string, unknown>)["sources"]),
  );
}

/**
 * Loads the pre-existing catalog output, if any:
 * - catalog form → its definitions are carried over verbatim (ids reassigned
 *   deterministically at the end);
 * - any other valid JSON → each top-level key becomes one occurrence, so the
 *   mirror content (e.g. `{feed: {...}, animal: {...}}`) survives intact;
 * - missing file → no carryover.
 */
export async function loadExistingCatalog(
  previewDir: string,
  outputRel = "shared/units.json",
): Promise<{ carried: UnitDefinition[]; rawParsed: unknown; exists: boolean }> {
  const abs = join(resolve(previewDir), outputRel);
  let raw: string;
  try {
    raw = await readFile(abs, "utf-8");
  } catch {
    return { carried: [], rawParsed: undefined, exists: false };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new Error(
      `existing ${outputRel} is not valid JSON (${
        (err as Error).message.split("\n")[0] ?? "parse error"
      }) — refusing to overwrite it`,
    );
  }
  if (isCatalogForm(parsed)) {
    return {
      carried: parsed.definitions.map((d) => ({
        id: "",
        key: d.key,
        value: d.value,
        sources: d.sources.map((s) => ({ ...s })),
      })),
      rawParsed: parsed,
      exists: true,
    };
  }
  return { carried: [], rawParsed: parsed, exists: true };
}

/**
 * Raw pre-existing content (non-catalog form, e.g. the mirrored unit
 * tables) decomposed into occurrences so nothing already present is lost.
 * Top-level sections keep their names as keys with full provenance.
 */
export function existingContentAsOccurrences(
  parsed: unknown,
  file: string,
): UnitOccurrence[] {
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    return [{ key: "(file)", value: parsed, source: { file, path: "$" } }];
  }
  return Object.keys(parsed)
    .sort()
    .map((key) => ({
      key,
      value: (parsed as Record<string, unknown>)[key],
      source: { file, path: `$.${key}` },
    }));
}

function sameSource(a: UnitSource, b: UnitSource): boolean {
  return a.file === b.file && a.path === b.path;
}

/**
 * Consolidates occurrences + carried definitions.
 * Identity = (original key, canonical value): exact duplicates share one
 * definition with the union of sources; anything different stays separate.
 * Ids (`def-001`, …) are assigned after deterministic sorting.
 */
export function consolidateUnits(
  occurrences: UnitOccurrence[],
  carried: UnitDefinition[],
): UnitDefinition[] {
  const groups = new Map<string, UnitDefinition>();
  const identityOf = (key: string, value: unknown) =>
    `${key}\n${canonicalize(value)}`;

  for (const c of carried) {
    const id = identityOf(c.key, c.value);
    const existing = groups.get(id);
    if (existing) {
      for (const s of c.sources) {
        if (!existing.sources.some((x) => sameSource(x, s))) {
          existing.sources.push({ ...s });
        }
      }
    } else {
      groups.set(id, {
        id: "",
        key: c.key,
        value: c.value,
        sources: c.sources.map((s) => ({ ...s })),
      });
    }
  }
  for (const o of occurrences) {
    const id = identityOf(o.key, o.value);
    const existing = groups.get(id);
    if (existing) {
      if (!existing.sources.some((x) => sameSource(x, o.source))) {
        existing.sources.push({ ...o.source });
      }
    } else {
      groups.set(id, {
        id: "",
        key: o.key,
        value: o.value,
        sources: [{ ...o.source }],
      });
    }
  }

  const defs = [...groups.values()];
  for (const d of defs) {
    d.sources.sort((a, b) =>
      `${a.file}${a.path}` < `${b.file}${b.path}` ? -1 : 1,
    );
  }
  defs.sort((a, b) => {
    const ka = `${a.key}\n${canonicalize(a.value)}`;
    const kb = `${b.key}\n${canonicalize(b.value)}`;
    return ka < kb ? -1 : 1;
  });
  defs.forEach((d, i) => {
    d.id = `def-${String(i + 1).padStart(3, "0")}`;
  });
  return defs;
}

export function serializeCatalog(defs: UnitDefinition[]): string {
  return `${JSON.stringify({ definitions: defs }, null, 2)}\n`;
}

/**
 * Validates coverage, no-loss, no-accidental-merge and provenance.
 * Returns human-readable errors (empty = valid).
 */
export function verifyCatalog(
  defs: UnitDefinition[],
  occurrences: UnitOccurrence[],
  carried: UnitDefinition[],
): string[] {
  const errors: string[] = [];
  const byIdentity = new Map<string, UnitDefinition>();
  for (const d of defs) {
    const id = `${d.key}\n${canonicalize(d.value)}`;
    if (byIdentity.has(id)) {
      errors.push(
        `accidental merge: two definitions share key \`${d.key}\` with identical values (${d.id})`,
      );
    } else {
      byIdentity.set(id, d);
    }
    if (d.sources.length === 0) {
      errors.push(
        `definition ${d.id} (\`${d.key}\`) has no provenance sources`,
      );
    }
    for (const s of d.sources) {
      if (!s.file || !s.path) {
        errors.push(`definition ${d.id} has a source missing file/path`);
      }
    }
  }
  const findDef = (key: string, value: unknown) =>
    byIdentity.get(`${key}\n${canonicalize(value)}`);
  for (const o of occurrences) {
    const d = findDef(o.key, o.value);
    if (!d) {
      errors.push(
        `lost occurrence: \`${o.key}\` from ${o.source.file} @ ${o.source.path} has no representation`,
      );
    } else if (!d.sources.some((s) => sameSource(s, o.source))) {
      errors.push(
        `lost provenance: ${o.source.file} @ ${o.source.path} missing from ${d.id}`,
      );
    }
  }
  for (const c of carried) {
    const d = findDef(c.key, c.value);
    if (!d) {
      errors.push(
        `lost carried definition: \`${c.key}\` from the previous catalog has no representation`,
      );
    } else {
      for (const s of c.sources) {
        if (!d.sources.some((x) => sameSource(x, s))) {
          errors.push(
            `lost carried provenance: ${s.file} @ ${s.path} missing from ${d.id}`,
          );
        }
      }
    }
  }
  return errors;
}

export async function writeCatalog(
  previewDir: string,
  defs: UnitDefinition[],
  outputRel = "shared/units.json",
): Promise<string> {
  const abs = join(resolve(previewDir), outputRel);
  await writeFile(abs, serializeCatalog(defs));
  return abs;
}
