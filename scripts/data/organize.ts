import {
  copyFile,
  mkdir,
  readdir,
  readFile,
  rename,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { canonicalize } from "./forensics-duplicates";
import { isUnitKey } from "./units-consolidate";

export type OrgType =
  | "moved"
  | "split"
  | "consolidated"
  | "preserved"
  | "removed";

export interface OrgTransformation {
  sourceFile: string;
  /** JSON path within the source (`$` = whole file). */
  sourcePath: string;
  destFile: string;
  /** JSON path within the destination (`$` = whole file). */
  destPath: string;
  type: OrgType;
  detail: string;
  /** Catalog definition id when a units table is covered by shared/units.json. */
  coveringDef?: string;
}

export interface OrgReview {
  topic: string;
  sources: string[];
  decision: string;
  reason: string;
}

export interface OrgMap {
  version: 1;
  scope: string;
  generatedBy: string;
  transformations: OrgTransformation[];
  review: OrgReview[];
}

interface AssemblePart {
  sourceFile: string;
  sourcePath: string;
  /** Key under which the subtree lands; null = whole file is the subtree. */
  destKey: string | null;
  /** Coverage-stripped value, resolved at plan time. */
  resolvedValue?: unknown;
}

interface DestPlan {
  kind: "copy" | "assemble";
  from?: string;
  parts?: AssemblePart[];
}

/** Curated split rules: source file → destination files. Paths are preview-relative. */
interface SplitRule {
  source: string;
  /** dest file → list of [sourcePath, destKey|null]. */
  dests: Record<string, { sourcePath: string; destKey: string | null }[]>;
  note: string;
}

const SPLIT_RULES: SplitRule[] = [
  {
    source: "proposed/horse/requirements.json",
    dests: {
      "horse/requirements.json": [
        { sourcePath: "$.requirements", destKey: null },
      ],
      "horse/mineral-requirements.json": [
        { sourcePath: "$.minerals", destKey: null },
      ],
      "horse/consumption.json": [
        { sourcePath: "$.consumptionRange", destKey: null },
      ],
      "horse/dry-matter-basis.json": [
        { sourcePath: "$.DMbasis100", destKey: "DMbasis100" },
        { sourcePath: "$.DMbasis90", destKey: "DMbasis90" },
      ],
    },
    note: "requirement tables, mineral requirement tables, intake ranges and DM-basis tables are independent concepts; units covered by the shared catalog",
  },
  {
    source: "proposed/dairy/requirements.json",
    dests: {
      "dairy/requirements.json": [
        { sourcePath: "$.requirements", destKey: null },
      ],
      "dairy/milk-production.json": [
        { sourcePath: "$.milk_production_by_fat_percentage", destKey: null },
      ],
      "dairy/lactation.json": [
        { sourcePath: "$.live_weight_change_during_lactation", destKey: null },
      ],
      "dairy/dry-matter-intake.json": [
        { sourcePath: "$.dry_matter_intake", destKey: null },
      ],
    },
    note: "requirements, milk-production, lactation weight change and intake tables are independent concepts; units covered by the shared catalog",
  },
  {
    source: "proposed/sheep/requirements.json",
    dests: {
      "sheep/requirements.json": [
        { sourcePath: "$.requirements", destKey: "requirements" },
        {
          sourcePath: "$.concentrationsPercent",
          destKey: "concentrationsPercent",
        },
      ],
    },
    note: "concentrations are requirement data and stay with requirements; units covered by the shared catalog",
  },
  {
    source: "proposed/rabbit/requirements.json",
    dests: {
      "rabbit/requirements.json": [
        { sourcePath: "$.rabbit_requirements", destKey: null },
      ],
    },
    note: "single requirements concept, unwrapped; units covered by the shared catalog",
  },
  {
    source: "proposed/beef/requirements.json",
    dests: {
      "beef/requirements.json": [
        { sourcePath: "$.heifer", destKey: "heifer" },
        { sourcePath: "$.steer", destKey: "steer" },
      ],
    },
    note: "heifer/steer categories kept namespaced in one file (no evidence splitting helps); catalog-covered unit tables stripped, relying on the shared catalog",
  },
  {
    source: "proposed/goat/requirements.json",
    dests: {
      "goat/requirements.json": [
        { sourcePath: "$.goat_requirements", destKey: "goat_requirements" },
        {
          sourcePath: "$.additional_requirements",
          destKey: "additional_requirements",
        },
      ],
    },
    note: "maintenance and adjustment requirements are one requirements concept; kept together",
  },
  {
    source: "shared/general-feeds.json",
    dests: {
      "shared/feeds.json": [{ sourcePath: "$.feedStuff", destKey: null }],
    },
    note: "catalog table separated from its units table; units covered by the shared catalog",
  },
];

/** Whole files moved byte-identically (preview-relative paths). */
const MOVED_FILES = [
  "proposed/horse/meta.json",
  "proposed/horse/feeds.json",
  "proposed/horse/minerals.json",
  "proposed/dairy/meta.json",
  "proposed/goat/meta.json",
  "proposed/sheep/meta.json",
  "proposed/beef/meta.json",
  "proposed/poultry/meta.json",
  "proposed/poultry/feeds.json",
  "proposed/rabbit/meta.json",
];

function movedDest(source: string): string {
  if (source.startsWith("proposed/")) return source.slice("proposed/".length);
  return source;
}

export interface OrgInputs {
  /** preview-relative path → parsed JSON (datasets only). */
  files: Map<string, unknown>;
  catalog: { definitions: { id: string; key: string; value: unknown }[] };
}

function getPath(
  node: unknown,
  path: string,
): { found: boolean; value: unknown } {
  if (path === "$") return { found: true, value: node };
  const parts = path.slice(2).split(".");
  let cur = node;
  for (const part of parts) {
    if (cur === null || typeof cur !== "object" || Array.isArray(cur)) {
      return { found: false, value: undefined };
    }
    if (!Object.prototype.hasOwnProperty.call(cur, part)) {
      return { found: false, value: undefined };
    }
    cur = (cur as Record<string, unknown>)[part];
  }
  return { found: true, value: cur };
}

function findCoveringDef(
  catalog: OrgInputs["catalog"],
  key: string,
  value: unknown,
): string | null {
  const want = canonicalize(value);
  for (const d of catalog.definitions) {
    if (d.key === key && canonicalize(d.value) === want) return d.id;
  }
  return null;
}

export interface StrippedUnit {
  /** Path relative to the stripped root (`$` = root). */
  subPath: string;
  key: string;
  defId: string;
}

/**
 * Removes catalog-covered unit tables at any depth, recording each removal.
 * Uncovered unit tables are kept in place (reported for review, never dropped).
 */
export function stripCoveredUnits(
  node: unknown,
  catalog: OrgInputs["catalog"],
): { cleaned: unknown; removed: StrippedUnit[]; kept: string[] } {
  const removed: StrippedUnit[] = [];
  const kept: string[] = [];
  const walk = (current: unknown, path: string): unknown => {
    if (current === null || typeof current !== "object") return current;
    if (Array.isArray(current)) {
      return current.map((item, i) => walk(item, `${path}[${i}]`));
    }
    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(current)) {
      const child = path === "$" ? `$.${key}` : `${path}.${key}`;
      if (isUnitKey(key)) {
        const defId = findCoveringDef(catalog, key, value);
        if (defId !== null) {
          removed.push({ subPath: child, key, defId });
          continue;
        }
        kept.push(child);
        out[key] = value;
        continue;
      }
      out[key] = walk(value, child);
    }
    return out;
  };
  return { cleaned: walk(node, "$"), removed, kept };
}

function topEntries(value: unknown): [string, unknown][] {
  if (value === null || typeof value !== "object" || Array.isArray(value))
    return [];
  return Object.entries(value);
}

/**
 * Builds the full organization plan. Strict: any top-level key of a split
 * source that is neither routed nor catalog-covered aborts with an error
 * (fail safe instead of guessing).
 */
export function buildOrgPlan(inputs: OrgInputs): {
  dests: Map<string, DestPlan>;
  transformations: OrgTransformation[];
  review: OrgReview[];
} {
  const dests = new Map<string, DestPlan>();
  const transformations: OrgTransformation[] = [];
  const review: OrgReview[] = [];

  const routedSources = new Set(SPLIT_RULES.map((r) => r.source));

  for (const rule of SPLIT_RULES) {
    const sourceValue = inputs.files.get(rule.source);
    if (sourceValue === undefined) {
      // A split rule without its source is skipped, never fatal: nothing
      // can be dropped from a file that is not there.
      review.push({
        topic: `split rule skipped, source absent: ${rule.source}`,
        sources: [],
        decision: "rule not applied",
        reason:
          "source file absent from preview inputs — nothing to split, nothing lost",
      });
      continue;
    }
    const routed = new Set<string>();
    for (const [destFile, parts] of Object.entries(rule.dests)) {
      const assembled: AssemblePart[] = [];
      for (const part of parts) {
        const { found, value } = getPath(sourceValue, part.sourcePath);
        if (!found) {
          throw new Error(
            `split path ${part.sourcePath} not found in ${rule.source}`,
          );
        }
        const topKey =
          part.sourcePath === "$"
            ? ""
            : part.sourcePath.slice(2).split(".")[0]!;
        routed.add(topKey);
        const stripped = stripCoveredUnits(value, inputs.catalog);
        for (const r of stripped.removed) {
          transformations.push({
            sourceFile: rule.source,
            sourcePath:
              part.sourcePath === "$"
                ? r.subPath
                : part.sourcePath + r.subPath.slice(1),
            destFile: "shared/units.json",
            destPath: `$.definitions[${r.defId}]`,
            type: "consolidated",
            detail: `nested unit table already preserved in the shared catalog as ${r.defId}; species file relies on the catalog`,
            coveringDef: r.defId,
          });
        }
        for (const keptPath of stripped.kept) {
          review.push({
            topic: `unit table kept in place: ${rule.source} → ${keptPath}`,
            sources: [`${rule.source} (${keptPath})`],
            decision:
              "kept in the species file — no covering definition in shared/units.json",
            reason: "not provably generic; removing it would lose information",
          });
        }
        assembled.push({
          sourceFile: rule.source,
          sourcePath: part.sourcePath,
          destKey: part.destKey,
          resolvedValue: stripped.cleaned,
        });
        transformations.push({
          sourceFile: rule.source,
          sourcePath: part.sourcePath,
          destFile,
          destPath: part.destKey === null ? "$" : `$.${part.destKey}`,
          type: "split",
          detail: rule.note,
        });
      }
      dests.set(destFile, { kind: "assemble", parts: assembled });
    }
    // Remainder: only catalog-covered unit tables may be left behind.
    for (const [key, value] of topEntries(sourceValue)) {
      if (routed.has(key)) continue;
      if (isUnitKey(key)) {
        const defId = findCoveringDef(inputs.catalog, key, value);
        if (defId === null) {
          throw new Error(
            `units table $.${key} in ${rule.source} has no covering definition in shared/units.json — refusing to drop it`,
          );
        }
        transformations.push({
          sourceFile: rule.source,
          sourcePath: `$.${key}`,
          destFile: "shared/units.json",
          destPath: `$.definitions[${defId}]`,
          type: "consolidated",
          detail: `generic unit labels already preserved in the shared catalog as ${defId}; species file relies on the catalog`,
          coveringDef: defId,
        });
        continue;
      }
      throw new Error(
        `unrouted top-level key $.${key} in ${rule.source} — no split rule covers it, refusing to guess`,
      );
    }
  }

  for (const source of MOVED_FILES) {
    if (!inputs.files.has(source)) {
      review.push({
        topic: `move source absent: ${source}`,
        sources: [],
        decision: "nothing moved",
        reason:
          "source file absent from preview inputs — nothing to move, nothing lost",
      });
      continue;
    }
    dests.set(movedDest(source), { kind: "copy", from: source });
    transformations.push({
      sourceFile: source,
      sourcePath: "$",
      destFile: movedDest(source),
      destPath: "$",
      type: "moved",
      detail: "byte-identical move into the source-model layout",
    });
  }

  // Leftover proposed files: only superseded uniform fills may go.
  // Anything else is preserved byte-identically and flagged for review —
  // never deleted on suspicion.
  const accounted = new Set<string>([...routedSources, ...MOVED_FILES]);
  const sharedFeeds = inputs.files.get("shared/general-feeds.json");
  const sharedFeedStuff =
    sharedFeeds !== null &&
    typeof sharedFeeds === "object" &&
    !Array.isArray(sharedFeeds)
      ? (sharedFeeds as Record<string, unknown>)["feedStuff"]
      : undefined;
  for (const [rel, value] of inputs.files) {
    if (!rel.startsWith("proposed/")) continue;
    if (accounted.has(rel)) continue;
    if (rel.endsWith("/meta.json")) continue;
    const isEmpty =
      value !== null &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      Object.keys(value).length === 0;
    const isSharedCopy =
      sharedFeedStuff !== undefined &&
      canonicalize(value) === canonicalize(sharedFeedStuff);
    if (!isEmpty && !isSharedCopy) {
      const species = rel.split("/")[1] ?? "?";
      const base = rel.split("/").pop() ?? rel;
      dests.set(`${species}/${base}`, { kind: "copy", from: rel });
      transformations.push({
        sourceFile: rel,
        sourcePath: "$",
        destFile: `${species}/${base}`,
        destPath: "$",
        type: "moved",
        detail:
          "unclassified file — preserved byte-identically, needs ownership review",
      });
      review.push({
        topic: `unclassified file preserved: ${rel}`,
        sources: [rel],
        decision: "kept as-is pending classification",
        reason:
          "not covered by any split rule and not a recognized uniform fill",
      });
      continue;
    }
    transformations.push({
      sourceFile: rel,
      sourcePath: "$",
      destFile: rel,
      destPath: "$",
      type: "removed",
      detail: isEmpty
        ? "empty placeholder with no scientific content — superseded uniform fill; real source untouched"
        : "superseded uniform fill (shared-catalog copy) — content retained authoritatively in shared/feeds.json; not duplicated into species",
    });
  }

  // Raw mirror superseded by the consolidated catalog: every top-level
  // section must resolve to a catalog definition or planning aborts.
  const feedUnits = inputs.files.get("shared/feed-units.json");
  if (feedUnits !== undefined) {
    for (const [key, value] of topEntries(feedUnits)) {
      const defId = findCoveringDef(inputs.catalog, key, value);
      if (defId === null) {
        throw new Error(
          `shared/feed-units.json section $.${key} has no covering catalog definition — refusing to remove it`,
        );
      }
      transformations.push({
        sourceFile: "shared/feed-units.json",
        sourcePath: `$.${key}`,
        destFile: "shared/units.json",
        destPath: `$.definitions[${defId}]`,
        type: "consolidated",
        detail: `already preserved in the shared catalog as ${defId}; single registry, no duplication`,
        coveringDef: defId,
      });
    }
  }

  review.push(
    {
      topic: "beef heifer/steer namespacing kept in one file",
      sources: ["proposed/beef/requirements.json"],
      decision: "kept namespaced under beef/requirements.json",
      reason:
        "both categories share structure and authorship; no evidence splitting improves the model",
    },
    {
      topic: "goat maintenance + adjustment requirements kept together",
      sources: ["proposed/goat/requirements.json"],
      decision: "kept in one goat/requirements.json",
      reason:
        "one requirements concept; adjustment tables belong with the base tables",
    },
    {
      topic: "poultry empty feeds placeholder preserved as mirror",
      sources: ["proposed/poultry/feeds.json"],
      decision: "moved byte-identically to poultry/feeds.json",
      reason:
        "genuine mirror of real source data (explicit {}), not a preview artifact — kept, still empty, still awaiting real poultry data",
    },
  );

  const byDest = (a: OrgTransformation, b: OrgTransformation) =>
    `${a.destFile}${a.destPath}` < `${b.destFile}${b.destPath}` ? -1 : 1;
  transformations.sort(byDest);
  return { dests, transformations, review };
}

export interface OrgInputsLoaded {
  files: Map<string, unknown>;
  catalog: { definitions: { id: string; key: string; value: unknown }[] };
}

/** Renders a destination file from its plan. Deterministic key order. */
export function renderDest(
  plan: DestPlan,
  files: Map<string, unknown>,
): string {
  if (plan.kind === "copy") {
    throw new Error("copy destinations are byte-copied, not rendered");
  }
  const out: Record<string, unknown> = {};
  for (const part of plan.parts ?? []) {
    let value: unknown;
    if (part.resolvedValue !== undefined) {
      value = part.resolvedValue;
    } else {
      const sourceValue = files.get(part.sourceFile);
      const resolved = getPath(sourceValue, part.sourcePath);
      if (!resolved.found)
        throw new Error(`missing ${part.sourcePath} in ${part.sourceFile}`);
      value = resolved.value;
    }
    if (part.destKey === null) {
      return `${JSON.stringify(value, null, 2)}\n`;
    }
    out[part.destKey] = value;
  }
  return `${JSON.stringify(out, null, 2)}\n`;
}

function relPosix(root: string, abs: string): string {
  return relative(root, abs).replace(/\\/g, "/");
}

export interface OrganizeResult {
  destFiles: string[];
  removedInputs: string[];
  map: {
    version: 1;
    scope: string;
    generatedBy: string;
    transformations: OrgTransformation[];
    review: OrgReview[];
  };
  species: string[];
  shared: string[];
  speciesFiles: number;
  splitSources: number;
  tree: string;
}

/**
 * Executes the organization inside `previewDir`:
 * stage to temp → verify → replace obsolete layout → write map/reports.
 * Only writes inside `previewDir`. Never resolves `data/`.
 */
export async function organizePreview(
  previewDir: string,
): Promise<OrganizeResult> {
  const root = resolve(previewDir);

  // 1. Load inputs: proposed/**/*.json + shared/*.json (datasets only —
  //    reports, map and README are documentation, the catalog is preserved).
  const SKIP = new Set(["report.json", "transformation-map.json", "README.md"]);
  const files = new Map<string, unknown>();
  async function walk(dir: string): Promise<void> {
    const entries = await readdir(dir, { withFileTypes: true });
    entries.sort((a, b) => (a.name < b.name ? -1 : 1));
    for (const entry of entries) {
      const abs = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name.startsWith("_staging")) continue;
        await walk(abs);
        continue;
      }
      if (!entry.isFile() || !entry.name.endsWith(".json")) continue;
      const rel = relPosix(root, abs);
      if (rel === "shared/units.json" || SKIP.has(entry.name)) continue;
      files.set(rel, JSON.parse(await readFile(abs, "utf-8")));
    }
  }
  await walk(root);

  const catalogRaw = JSON.parse(
    await readFile(join(root, "shared", "units.json"), "utf-8"),
  ) as { definitions: { id: string; key: string; value: unknown }[] };
  if (!Array.isArray(catalogRaw.definitions)) {
    throw new Error(
      "shared/units.json is not a consolidated catalog — aborting",
    );
  }

  // 2. Plan + render into a staging dir.
  const { dests, transformations, review } = buildOrgPlan({
    files,
    catalog: catalogRaw,
  });
  const staging = await mkStaging(root);
  try {
    for (const [dest, plan] of [...dests.entries()].sort()) {
      const abs = join(staging, dest);
      await mkdir(abs.slice(0, abs.lastIndexOf("/")), { recursive: true });
      if (plan.kind === "copy") {
        await copyFile(join(root, plan.from!), abs);
      } else {
        await writeFile(abs, renderDest(plan, files));
      }
    }

    // 3. Verify staged tree: JSON validity, no uncovered unit keys in
    //    species outputs, every planned dest present.
    const stagedFiles: string[] = [];
    async function walkStaged(dir: string): Promise<void> {
      const entries = await readdir(dir, { withFileTypes: true });
      for (const entry of entries) {
        const abs = join(dir, entry.name);
        if (entry.isDirectory()) {
          await walkStaged(abs);
        } else {
          stagedFiles.push(relPosix(staging, abs));
          JSON.parse(await readFile(abs, "utf-8"));
        }
      }
    }
    await walkStaged(staging);
    for (const dest of dests.keys()) {
      if (!stagedFiles.includes(dest)) {
        throw new Error(`planned destination missing from staging: ${dest}`);
      }
    }
    for (const rel of stagedFiles) {
      if (!rel.includes("/") || rel.startsWith("shared/")) continue;
      const parsed = JSON.parse(await readFile(join(staging, rel), "utf-8"));
      const leftovers = findUnitTables(parsed, "$");
      if (leftovers.length > 0) {
        throw new Error(
          `staged ${rel} still contains unit tables without catalog coverage: ${leftovers.join(", ")}`,
        );
      }
    }

    // 4. Commit: remove obsolete layout, move staged tree into place.
    await rm(join(root, "proposed"), { recursive: true, force: true });
    for (const rel of stagedFiles) {
      const abs = join(root, rel);
      await mkdir(abs.slice(0, abs.lastIndexOf("/")), { recursive: true });
      await rename(join(staging, rel), abs);
    }
    // Remove superseded shared mirrors (content lives in the catalog).
    await rm(join(root, "shared", "feed-units.json"), { force: true });
    await rm(join(root, "shared", "general-feeds.json"), { force: true });

    const map = {
      version: 1 as const,
      scope: "data/",
      generatedBy: "data:organize",
      transformations,
      review,
    };
    await writeFile(
      join(root, "transformation-map.json"),
      `${JSON.stringify(map, null, 2)}\n`,
    );
    await writeFile(join(root, "README.md"), ORGANIZED_README);

    // Final tree (staging is gone; reports + catalog + new layout remain).
    const treeLines: string[] = [];
    async function walkFinal(dir: string, prefix: string): Promise<void> {
      const entries = await readdir(dir, { withFileTypes: true });
      entries.sort((a, b) => (a.name < b.name ? -1 : 1));
      for (const entry of entries) {
        treeLines.push(`${prefix}${entry.name}`);
        if (entry.isDirectory()) {
          await walkFinal(join(dir, entry.name), `${prefix}${entry.name}/`);
        }
      }
    }
    await walkFinal(root, "");
    const species = [
      ...new Set(
        [...dests.keys()]
          .filter((d) => !d.startsWith("shared/"))
          .map((d) => d.split("/")[0] as string),
      ),
    ].sort();
    const shared = [...dests.keys()]
      .filter((d) => d.startsWith("shared/"))
      .sort();
    if (!shared.includes("shared/units.json")) shared.push("shared/units.json");
    shared.sort();
    return {
      destFiles: [...dests.keys()].sort(),
      removedInputs: transformations
        .filter((t) => t.type === "removed" || t.type === "consolidated")
        .map((t) => t.sourceFile)
        .filter((v, i, a) => a.indexOf(v) === i)
        .sort(),
      map,
      species,
      shared,
      speciesFiles: [...dests.keys()].filter((d) => !d.startsWith("shared/"))
        .length,
      splitSources: new Set(
        transformations
          .filter((t) => t.type === "split")
          .map((t) => t.sourceFile),
      ).size,
      tree: treeLines.join("\n"),
    };
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}

function findUnitTables(node: unknown, path: string): string[] {
  if (node === null || typeof node !== "object") return [];
  if (Array.isArray(node)) {
    return node.flatMap((item, i) => findUnitTables(item, `${path}[${i}]`));
  }
  const out: string[] = [];
  for (const [key, value] of Object.entries(node)) {
    const lower = key.toLowerCase();
    const child = path === "$" ? `$.${key}` : `${path}.${key}`;
    if (
      (lower === "unit" ||
        lower === "units" ||
        lower === "unites" ||
        lower.endsWith("_unit") ||
        lower.endsWith("_units")) &&
      value !== null &&
      typeof value === "object"
    ) {
      // Whole unit tables must be catalog-covered (or planning aborts);
      // scalar unit fields (e.g. `"unit": "g/day"`) are integral record
      // metadata and stay in place.
      out.push(child);
      continue;
    }
    out.push(...findUnitTables(value, child));
  }
  return out;
}

/**
 * Naming-inconsistency report. Pure listing — no normalization is performed
 * or proposed here; every entry awaits human review.
 */
export function buildNamingReport(forensic: {
  recordOverlaps?: {
    fileA: string;
    keyA: string;
    fileB: string;
    keyB: string;
    verdict: string;
    evidence: string;
  }[];
  cleanup?: { path: string; issue: string; detail: string }[];
}): string {
  const overlaps = forensic.recordOverlaps ?? [];
  const naming = (forensic.cleanup ?? []).filter(
    (c) =>
      c.issue === "possible key typo / inconsistent naming" ||
      c.issue === "inconsistent key casing" ||
      c.issue.startsWith("naming-convention"),
  );
  const lines: string[] = [
    "# Naming Inconsistencies — Review List",
    "",
    "> Generated by `pnpm data:organize`. Nothing was renamed.",
    "> Each entry needs a human decision before the migration phase.",
    "",
    "## Cross-catalog id overlaps (feed identities)",
    "",
  ];
  if (overlaps.length === 0) {
    lines.push("_none_");
  } else {
    for (const o of overlaps) {
      lines.push(
        `- \`${o.keyA}\` (\`${o.fileA}\`) ↔ \`${o.keyB}\` (\`${o.fileB}\`) — ${o.verdict}: ${o.evidence}`,
      );
    }
  }
  lines.push("", "## Key spelling / casing / convention findings", "");
  if (naming.length === 0) {
    lines.push("_none_");
  } else {
    for (const n of naming) {
      lines.push(`- \`${n.path}\` **${n.issue}**: ${n.detail}`);
    }
  }
  lines.push(
    "",
    "## Known pairs awaiting governance decisions",
    "",
    "- `pTotal` ↔ `total`, `availableP` ↔ `pAvailable`, `dryMatterIntake` ↔ `dry_matter_intake`,",
    "  `vitA` ↔ `vita`, `growing_24m_moderate` ↔ `growing_24moderate`, `Limestone` ↔ `limeStone`,",
    "  `Millet` ↔ `millet`, `Cotton_seeds` ↔ `cottonSeed`, `DMbasis` ↔ `DMbasis90`",
    "",
    "Decide canonical spellings in the migration phase. Do not rename silently.",
    "",
  );
  return lines.join("\n");
}

export const ORGANIZED_README = `# data — organized source model (READ THIS FIRST)

This directory is a **preview-only reorganization** produced by
\`pnpm data:organize\`. It is NOT production data and NOT generated packages.

- The real source of truth is \`data/\` and was **not modified**.
- \`shared/\` holds the single authoritative copy of truly shared data.
  \`shared/units.json\` is the consolidated units catalog (owned by
  \`pnpm data:units\`); species files rely on it instead of duplicating units.
- Each species directory (\`horse/\`, \`dairy/\`, …) holds only that
  species' data. Asymmetry is intentional: files exist only where the data
  exists — nothing was invented for visual symmetry.
- \`transformation-map.json\` traces every move/split/consolidation/removal
  back to its preview source (types: moved, split, consolidated,
  preserved, removed).
- \`naming-report.md\` lists naming inconsistencies for human review.
  Nothing was renamed.
- Feed identifiers are canonical \`Word_Word\` (Capitalized): every feed id in
  \`feeds.json\`/\`feed-constraints.json\` matches \`^[A-Z][a-z0-9]*(_[A-Z][a-z0-9]*)*$\`.
  The seven horse records whose names collide with *different* shared
  records carry a \`_Horse\` suffix (distinct equine analyses, never merged).
- \`report.json\` / \`report.md\` are the earlier forensic findings and
  remain valid evidence.

## Regenerating / re-organizing

\`pnpm data:organize\`

Rebuilds this layout from the previous preview state. Deterministic.

## WARNING — do not re-run \`pnpm data:analyze\` afterwards

\`data:analyze\` wipes and recreates this directory from \`data/\` in the
*forensic* layout (\`proposed/\` + mirrors). Re-running it destroys the
organized layout above (the consolidated units catalog is the only file
it preserves). Forensics and organization are mutually exclusive states
of this directory.

## Do NOT

- import this preview from application code,
- edit these files by hand (edit the real sources once migration is approved),
- mistake \`review\` entries in \`transformation-map.json\` for decisions.
`;

async function mkStaging(root: string): Promise<string> {
  const { mkdtemp } = await import("node:fs/promises");
  // Inside the preview dir so the final move is a same-filesystem rename.
  // Always removed in the organizer's finally block.
  return mkdtemp(join(root, "_staging-"));
}
