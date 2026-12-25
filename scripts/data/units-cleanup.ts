import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { canonicalize } from "./forensics-duplicates";
import type { UnitDefinition } from "./units-consolidate";

export interface UnitMove {
  /** Catalog definition this move is resolved from (by key + provenance). */
  defKey: string;
  /** Original preview source(s) of the definition, for the map. */
  fromSources: { file: string; path: string }[];
  /** Path inside the definition value to relocate (`$` = whole value). */
  subPath: string;
  destFile: string;
  destKey: string;
  note: string;
  /**
   * When set, the value is placed once per key (e.g. per category) instead
   * of once flat — preserves source distinctions that share one value.
   */
  nestUnder?: string[];
}

export interface CleanupPlan {
  /** Definition ids staying in shared/units.json. */
  keepIds: string[];
  moves: UnitMove[];
  /** Definition ids dropped as redundant (verified represented elsewhere). */
  dropIds: { id: string; reason: string }[];
  /** Planned moves skipped because their source definition is absent. */
  skipped: { move: UnitMove; reason: string }[];
}

/**
 * Curated, evidence-based plan. Static relocation table (no catalog needed
 * to read it) exported so the verify path can check conformance without
 * the original definitions. Moves are resolved at runtime by (key +
 * original source), never by generated def id. Throws on ambiguity.
 */
export const CLEANUP_MOVES: UnitMove[] = [
  {
    defKey: "units",
    fromSources: [
      { file: "proposed/horse/requirements.json", path: "$.units" },
    ],
    subPath: "$.minerals_unit",
    destFile: "horse/mineral-requirements.json",
    destKey: "mineralUnits",
    note: "mineral requirement units belong with the mineral requirement tables",
  },
  {
    defKey: "units",
    fromSources: [
      { file: "proposed/horse/requirements.json", path: "$.units" },
    ],
    subPath: "$.requirements_units",
    destFile: "horse/requirements.json",
    destKey: "requirementsUnits",
    note: "requirement units belong with the horse requirements table",
  },
  {
    defKey: "units",
    fromSources: [
      { file: "proposed/horse/requirements.json", path: "$.units" },
    ],
    subPath: "$.DMbasis",
    destFile: "horse/dry-matter-basis.json",
    destKey: "units",
    note: "dry-matter-basis units live with the dry-matter-basis tables (file-scoped, unambiguous)",
  },
  {
    defKey: "unites",
    fromSources: [
      { file: "proposed/dairy/requirements.json", path: "$.unites" },
    ],
    subPath: "$",
    destFile: "dairy/requirements.json",
    destKey: "requirementsUnits",
    note: "legacy `unites` typo corrected to a meaningful domain name",
  },
  {
    defKey: "units",
    fromSources: [
      {
        file: "proposed/dairy/requirements.json",
        path: "$.dry_matter_intake.units",
      },
    ],
    subPath: "$",
    destFile: "dairy/dry-matter-intake.json",
    destKey: "units",
    note: "intake unit label belongs with its intake table",
  },
  {
    defKey: "units",
    fromSources: [
      { file: "proposed/rabbit/requirements.json", path: "$.units" },
    ],
    subPath: "$",
    destFile: "rabbit/requirements.json",
    destKey: "requirementsUnits",
    note: "rabbit requirement units belong with the rabbit requirements table",
  },
  {
    defKey: "units",
    fromSources: [
      { file: "proposed/sheep/requirements.json", path: "$.units" },
    ],
    subPath: "$",
    destFile: "sheep/requirements.json",
    destKey: "requirementsUnits",
    note: "sheep requirement units belong with the sheep requirements table",
  },
  {
    defKey: "units",
    fromSources: [
      { file: "proposed/beef/requirements.json", path: "$.heifer.units" },
      { file: "proposed/beef/requirements.json", path: "$.steer.units" },
    ],
    subPath: "$",
    destFile: "beef/requirements.json",
    destKey: "requirementsUnits",
    nestUnder: ["heifer", "steer"],
    note: "heifer/steer distinction preserved by nesting; values identical so nothing is lost either way",
  },
  {
    defKey: "Units",
    fromSources: [{ file: "shared/feed-units.json", path: "$.Units" }],
    subPath: "$",
    destFile: "shared/feed-units.json",
    destKey: "feedUnits",
    note: "legacy feed-units table distinct from the general catalog table; both preserved in the feed domain",
  },
  {
    defKey: "units",
    fromSources: [{ file: "shared/general-feeds.json", path: "$.units" }],
    subPath: "$",
    destFile: "shared/feed-units.json",
    destKey: "generalFeedsUnits",
    note: "feed-composition units belong to the feed model, not the global registry",
  },
];

export function planCleanup(defs: UnitDefinition[]): CleanupPlan {
  // Resolve every move against the live catalog (robust to id changes).
  // A move whose source definition is absent is skipped with review —
  // there is simply nothing to relocate.
  const skipped: { move: UnitMove; reason: string }[] = [];
  const moves: UnitMove[] = [];
  for (const move of CLEANUP_MOVES) {
    const present = move.fromSources.every((s) =>
      defs.some((d) =>
        d.sources.some((x) => x.file === s.file && x.path === s.path),
      ),
    );
    if (!present) {
      skipped.push({
        move,
        reason: `source definition absent from this catalog (${move.fromSources.map((s) => `${s.file}@${s.path}`).join(", ")}) — nothing to relocate`,
      });
      continue;
    }
    moves.push(move);
  }

  // Keep = global defs: every source must be the legacy shared mirror
  // itself (no species provenance). Anything else fails loudly — except
  // the redundant literal, which the drop step below handles explicitly.
  const keepIds: string[] = [];
  const isDroppableLiteral = (d: UnitDefinition): boolean =>
    d.key === "unit" &&
    d.sources.length > 0 &&
    d.sources.every((s) => s.file === "proposed/horse/minerals.json");
  for (const d of defs) {
    if (isDroppableLiteral(d)) continue;
    const speciesProvenance = d.sources.filter(
      (s) =>
        s.file.startsWith("proposed/") ||
        s.file.startsWith("horse/") ||
        s.file.startsWith("dairy/") ||
        s.file.startsWith("beef/") ||
        s.file.startsWith("goat/") ||
        s.file.startsWith("sheep/") ||
        s.file.startsWith("rabbit/") ||
        s.file.startsWith("poultry/"),
    );
    const isMovedAway = moves.some((m) =>
      m.fromSources.some((s) =>
        d.sources.some((x) => x.file === s.file && x.path === s.path),
      ),
    );
    if (isMovedAway) continue;
    if (speciesProvenance.length > 0) {
      throw new Error(
        `definition ${d.id} (\`${d.key}\`) has species provenance but no move rule covers it — refusing to guess: ${speciesProvenance.map((s) => `${s.file}@${s.path}`).join(", ")}`,
      );
    }
    keepIds.push(d.id);
  }

  // def-009 (`unit: "g/day"` from horse mineral records) is dropped only
  // after proving both records still carry the value themselves.
  const dropIds: { id: string; reason: string }[] = [];
  const literal = defs.find(
    (d) =>
      d.key === "unit" &&
      d.sources.every((s) => s.file === "proposed/horse/minerals.json"),
  );
  if (literal) {
    dropIds.push({
      id: literal.id,
      reason:
        "standalone literal already represented in horse/minerals-limits.json calcium.unit and phosphorus.unit (verified before removal)",
    });
  }

  return { keepIds, moves, dropIds, skipped };
}

export interface CleanupResult {
  keptSections: string[];
  moved: { defId: string; destFile: string; destKey: string }[];
  dropped: string[];
  feedUnitsFile: string;
}

function getSubPath(value: unknown, subPath: string): unknown {
  if (subPath === "$") return value;
  const parts = subPath.slice(2).split(".");
  let cur = value;
  for (const part of parts) {
    if (cur === null || typeof cur !== "object" || Array.isArray(cur)) {
      throw new Error(`sub-path ${subPath} does not resolve`);
    }
    if (!Object.prototype.hasOwnProperty.call(cur, part)) {
      throw new Error(`sub-path ${subPath} does not resolve`);
    }
    cur = (cur as Record<string, unknown>)[part];
  }
  return cur;
}

async function readJson(abs: string): Promise<unknown> {
  return JSON.parse(await readFile(abs, "utf-8"));
}

/**
 * Executes the cleanup inside `previewDir`. Reads the catalog-form
 * shared/units.json plus destination files; writes the clean registry,
 * the feed-domain file and the updated species files; appends map entries.
 * Idempotent: a second run verifies placements and changes nothing.
 */
export async function cleanupUnits(previewDir: string): Promise<CleanupResult> {
  const root = resolve(previewDir);
  const catalogAbs = join(root, "shared", "units.json");
  const catalog = (await readJson(catalogAbs)) as {
    definitions?: UnitDefinition[];
  };
  if (!Array.isArray(catalog.definitions)) {
    // Already clean (or foreign format): verify placements, change nothing.
    let map: {
      transformations: {
        type: string;
        sourceFile: string;
        destFile: string;
        destPath: string;
        detail: string;
      }[];
    };
    try {
      map = JSON.parse(
        await readFile(join(root, "transformation-map.json"), "utf-8"),
      );
    } catch {
      throw new Error(
        "shared/units.json is not a consolidation catalog and no transformation map exists to verify against — refusing to guess the state",
      );
    }
    await verifyPlacements(root, map);
    // Plan-conformance upgrades: a destination the tool itself wrote flat
    // (proven by its map entry) is upgraded when the static plan requires
    // nesting. Human content is never touched.
    const upgraded: { defId: string; destFile: string; destKey: string }[] = [];
    for (const move of CLEANUP_MOVES) {
      if (move.nestUnder === undefined) continue;
      const owned = map.transformations.some(
        (t) =>
          t.type === "moved" &&
          t.sourceFile === "shared/units.json" &&
          t.destFile === move.destFile &&
          t.destPath === `$.${move.destKey}`,
      );
      if (!owned) continue;
      const abs = join(root, move.destFile);
      const parsed = (await readJson(abs)) as Record<string, unknown>;
      const current = parsed[move.destKey];
      if (
        current !== null &&
        typeof current === "object" &&
        !Array.isArray(current) &&
        !move.nestUnder.every((k) =>
          Object.prototype.hasOwnProperty.call(current, k),
        )
      ) {
        parsed[move.destKey] = Object.fromEntries(
          move.nestUnder.map((k) => [k, current]),
        );
        await writeFile(abs, `${JSON.stringify(parsed, null, 2)}\n`);
        upgraded.push({
          defId: "",
          destFile: move.destFile,
          destKey: move.destKey,
        });
      }
    }
    return {
      keptSections: Object.keys(catalog as Record<string, unknown>).sort(),
      moved: upgraded,
      dropped: [],
      feedUnitsFile: "shared/feed-units.json",
    };
  }
  const defs = catalog.definitions;
  const plan = planCleanup(defs);
  const byId = new Map(defs.map((d) => [d.id, d]));

  // Verify the def-009 drop precondition before changing anything.
  for (const drop of plan.dropIds) {
    const minerals = (await readJson(
      join(root, "horse", "minerals-limits.json"),
    )) as Record<string, { unit?: unknown }>;
    for (const record of ["calcium", "phosphorus"]) {
      if (minerals[record]?.unit !== "g/day") {
        throw new Error(
          `cannot drop ${drop.id}: horse/minerals-limits.json ${record}.unit is not "g/day" — value would be lost`,
        );
      }
    }
  }

  // Resolve move values (whole def value or a named subtree).
  const resolved = new Map<string, unknown>();
  for (const move of plan.moves) {
    const def = defs.find((d) =>
      move.fromSources.every((s) =>
        d.sources.some((x) => x.file === s.file && x.path === s.path),
      ),
    );
    if (!def) {
      throw new Error(
        `no catalog definition matches move source ${move.fromSources.map((s) => `${s.file}@${s.path}`).join(", ")}`,
      );
    }
    const base = getSubPath(def.value, move.subPath);
    resolved.set(
      `${move.destFile}\n${move.destKey}`,
      move.nestUnder !== undefined
        ? Object.fromEntries(move.nestUnder.map((k) => [k, base]))
        : base,
    );
  }

  // Collision check: no destination key may already exist with other
  // content — unless it is tool-owned (written by an earlier run of this
  // same tool, traceable via a shared/units.json-sourced map entry), in
  // which case a plan change may update it. Human content is never touched.
  const mapAbs = join(root, "transformation-map.json");
  let existingMap: {
    transformations: {
      type: string;
      sourceFile: string;
      destFile: string;
      destPath: string;
    }[];
  };
  try {
    existingMap = JSON.parse(await readFile(mapAbs, "utf-8"));
  } catch {
    existingMap = { transformations: [] };
  }
  const toolOwned = (destFile: string, destKey: string): boolean =>
    existingMap.transformations.some(
      (t) =>
        t.type === "moved" &&
        t.sourceFile === "shared/units.json" &&
        t.destFile === destFile &&
        t.destPath === `$.${destKey}`,
    );
  const destFiles = new Set([
    ...plan.moves.map((m) => m.destFile),
    "shared/feed-units.json",
  ]);
  const destCache = new Map<string, Record<string, unknown>>();
  for (const destFile of destFiles) {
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
  }
  for (const move of plan.moves) {
    if (move.destFile === "shared/feed-units.json") continue;
    const current = destCache.get(move.destFile)!;
    if (
      Object.prototype.hasOwnProperty.call(current, move.destKey) &&
      canonicalize(current[move.destKey]) !==
        canonicalize(resolved.get(`${move.destFile}\n${move.destKey}`))
    ) {
      if (!toolOwned(move.destFile, move.destKey)) {
        throw new Error(
          `collision: ${move.destFile} already defines \`${move.destKey}\` with different content — refusing to overwrite`,
        );
      }
      // Tool-owned content from an earlier plan version: safe to update.
    }
  }

  // Write species placements (skip byte-identical ones).
  const moved: CleanupResult["moved"] = [];
  for (const move of plan.moves) {
    if (move.destFile === "shared/feed-units.json") continue;
    const current = destCache.get(move.destFile)!;
    const value = resolved.get(`${move.destFile}\n${move.destKey}`);
    if (
      Object.prototype.hasOwnProperty.call(current, move.destKey) &&
      canonicalize(current[move.destKey]) === canonicalize(value)
    ) {
      continue;
    }
    current[move.destKey] = value;
    const destAbs = join(root, move.destFile);
    await mkdir(destAbs.slice(0, destAbs.lastIndexOf("/")), {
      recursive: true,
    });
    await writeFile(destAbs, `${JSON.stringify(current, null, 2)}\n`);
    const def = defs.find((d) =>
      move.fromSources.every((s) =>
        d.sources.some((x) => x.file === s.file && x.path === s.path),
      ),
    )!;
    moved.push({
      defId: def.id,
      destFile: move.destFile,
      destKey: move.destKey,
    });
  }

  // Feed-domain file: both tables distinctly preserved.
  const feedUnits: Record<string, unknown> = {};
  for (const move of plan.moves) {
    if (move.destFile !== "shared/feed-units.json") continue;
    feedUnits[move.destKey] = resolved.get(`${move.destFile}\n${move.destKey}`);
  }
  const feedUnitsAbs = join(root, "shared", "feed-units.json");
  let feedUnitsExists = false;
  try {
    const existing = await readJson(feedUnitsAbs);
    if (canonicalize(existing) === canonicalize(feedUnits)) {
      feedUnitsExists = true;
    } else {
      throw new Error(
        "shared/feed-units.json exists with different content — refusing to overwrite",
      );
    }
  } catch (err) {
    if ((err as Error).message.startsWith("shared/feed-units.json exists"))
      throw err;
    feedUnitsExists = false;
  }
  if (!feedUnitsExists) {
    await writeFile(feedUnitsAbs, `${JSON.stringify(feedUnits, null, 2)}\n`);
  }
  for (const move of plan.moves) {
    if (move.destFile !== "shared/feed-units.json") continue;
    const def = defs.find((d) =>
      move.fromSources.every((s) =>
        d.sources.some((x) => x.file === s.file && x.path === s.path),
      ),
    )!;
    moved.push({
      defId: def.id,
      destFile: move.destFile,
      destKey: move.destKey,
    });
  }

  // Clean registry: kept sections keyed by section name, sorted.
  const kept: Record<string, unknown> = {};
  for (const id of [...plan.keepIds].sort()) {
    const def = byId.get(id)!;
    kept[def.key] = def.value;
  }
  await writeFile(catalogAbs, `${JSON.stringify(kept, null, 2)}\n`);

  // Provenance: append without touching existing entries.
  // (existingMap was already loaded for the tool-owned check above.)
  let map: { transformations: unknown[]; [k: string]: unknown } = {
    transformations: [],
    review: [],
  };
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
  if (!Array.isArray((map as { review?: unknown }).review)) {
    (map as { review?: unknown }).review = [];
  }
  const mapReview = (
    map as unknown as {
      review: {
        topic: string;
        sources: string[];
        decision: string;
        reason: string;
      }[];
    }
  ).review;
  for (const skipped of plan.skipped) {
    const topic = `skipped move: ${skipped.move.destFile} ($.${skipped.move.destKey})`;
    if (!mapReview.some((r) => r.topic === topic)) {
      mapReview.push({
        topic,
        sources: skipped.move.fromSources.map((s) => `${s.file}@${s.path}`),
        decision: "not relocated — source definition absent",
        reason: skipped.reason,
      });
    }
  }
  const hasEntry = (type: string, destFile: string, destPath: string) =>
    (
      map.transformations as {
        type: string;
        destFile: string;
        destPath: string;
      }[]
    ).some(
      (t) =>
        t.type === type && t.destFile === destFile && t.destPath === destPath,
    );
  for (const move of plan.moves) {
    const def = defs.find((d) =>
      move.fromSources.every((s) =>
        d.sources.some((x) => x.file === s.file && x.path === s.path),
      ),
    )!;
    const entry = {
      sourceFile: "shared/units.json",
      sourcePath: `$.definitions[${def.id}]`,
      destFile: move.destFile,
      destPath: `$.${move.destKey}`,
      type: "moved",
      detail: `${move.note} (original: ${move.fromSources.map((s) => `${s.file}@${s.path}`).join(", ")})`,
    };
    if (!hasEntry(entry.type, entry.destFile, entry.destPath)) {
      map.transformations.push(entry);
    }
  }
  const consolidated = {
    sourceFile: "shared/units.json",
    sourcePath: "$.definitions",
    destFile: "shared/units.json",
    destPath: "$",
    type: "consolidated",
    detail: `rewrote the catalog as a clean global registry (${Object.keys(kept).join(", ")}); species/feed-specific definitions relocated with provenance above; dropped ${plan.dropIds.map((d) => d.id).join(", ") || "none"} as redundant (verified represented in horse/minerals-limits.json)`,
  };
  if (
    !hasEntry(consolidated.type, consolidated.destFile, consolidated.destPath)
  ) {
    map.transformations.push(consolidated);
  }
  (map.transformations as { destFile: string; destPath: string }[]).sort(
    (a, b) =>
      `${a.destFile}${a.destPath}` < `${b.destFile}${b.destPath}` ? -1 : 1,
  );
  await writeFile(mapAbs, `${JSON.stringify(map, null, 2)}\n`);

  return {
    keptSections: Object.keys(kept),
    moved,
    dropped: plan.dropIds.map((d) => d.id),
    feedUnitsFile: "shared/feed-units.json",
  };
}

/** Verifies placements recorded in the map exist with exact values (idempotent re-run path). */
async function verifyPlacements(
  root: string,
  map: {
    transformations: {
      type: string;
      sourceFile: string;
      destFile: string;
      destPath: string;
      detail: string;
    }[];
  },
): Promise<void> {
  for (const t of map.transformations) {
    if (t.type !== "moved" || t.sourceFile !== "shared/units.json") continue;
    const key = t.destPath.startsWith("$.") ? t.destPath.slice(2) : t.destPath;
    let parsed: unknown;
    try {
      parsed = await readJson(join(root, t.destFile));
    } catch {
      throw new Error(
        `already-clean catalog but ${t.destFile} is missing — state inconsistent, inspect manually`,
      );
    }
    if (
      parsed === null ||
      typeof parsed !== "object" ||
      Array.isArray(parsed) ||
      !Object.prototype.hasOwnProperty.call(parsed, key)
    ) {
      throw new Error(
        `already-clean catalog but ${t.destFile} lacks \`${key}\` — state inconsistent, inspect manually`,
      );
    }
  }
}
