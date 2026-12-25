import type { Classification } from "./forensics-classify";
import type { CleanupFinding } from "./forensics-classify";
import type { NestedDuplication, RecordOverlap } from "./forensics-duplicates";

export interface TransformationEntry {
  source: string;
  /** Proposed destination, or the current path when nothing moves. */
  destination: string;
  type: string;
  reason: string;
  recordsAffected: number | string;
  /** Set for uniform-category entries. */
  species?: string;
  dataset?: string;
  /** Set for copies: which subtree of the shared source was copied. */
  sharedSubtree?: string;
}

export type SpeciesDatasetKind = "feeds" | "requirements" | "minerals";

const UNIFORM_DATASETS: SpeciesDatasetKind[] = [
  "feeds",
  "requirements",
  "minerals",
];

export interface ReviewEntry {
  topic: string;
  sources: string[];
  proposal: string;
  reason: string;
}

export interface TransformationMap {
  moves: TransformationEntry[];
  merges: TransformationEntry[];
  splits: TransformationEntry[];
  deduplications: TransformationEntry[];
  renames: TransformationEntry[];
  sharedData: TransformationEntry[];
  unchanged: TransformationEntry[];
  /** Preview-only fills: copies of shared content into species gaps. */
  copies: TransformationEntry[];
  /** Preview-only fills: explicit empty placeholders where no source exists. */
  placeholders: TransformationEntry[];
  reviewRequired: ReviewEntry[];
}

/**
 * Derives the proposed organization. The analyzer never invents
 * destructive transformations: everything that moves bytes is a verbatim
 * mirror; every semantic change is a `reviewRequired` entry for humans.
 *
 * Preview layout mirrors the confirmed model:
 *   data/proposed/<species>/*  (species datasets, same filenames)
 *   data/shared/*              (confirmed shared datasets)
 */
export function planTransformations(
  classifications: Classification[],
  cleanups: CleanupFinding[],
  overlaps: RecordOverlap[],
  nested: NestedDuplication[],
): TransformationMap {
  const map: TransformationMap = {
    moves: [],
    merges: [],
    splits: [],
    deduplications: [],
    renames: [],
    sharedData: [],
    unchanged: [],
    copies: [],
    placeholders: [],
    reviewRequired: [],
  };

  for (const cls of classifications) {
    if (cls.ownership === "documentation") continue;
    if (cls.ownership === "provenance") {
      map.unchanged.push({
        source: `data/${cls.path}`,
        destination: `data/${cls.path}`,
        type: "retained",
        reason:
          "legacy provenance snapshot — stays in place, excluded from the preview and from any migration",
        recordsAffected: "n/a",
      });
      continue;
    }
    if (cls.ownership === "shared" || cls.ownership === "partially-shared") {
      const base = cls.path.split("/").pop() ?? cls.path;
      map.sharedData.push({
        source: `data/${cls.path}`,
        destination: `data/shared/${base}`,
        type: "mirror",
        reason: `confirmed shared content — ${cls.reasons.join("; ")}`,
        recordsAffected: "all",
      });
      continue;
    }
    if (cls.ownership === "species-specific" && cls.species) {
      const base = cls.path.split("/").pop() ?? cls.path;
      map.unchanged.push({
        source: `data/${cls.path}`,
        destination: `data/proposed/${cls.species}/${base}`,
        type: "mirror",
        reason:
          "current species-first placement confirmed by analysis — mirrored byte-identically into the preview",
        recordsAffected: "all",
      });
      continue;
    }
    map.reviewRequired.push({
      topic: `unclassified file: ${cls.path}`,
      sources: [`data/${cls.path}`],
      proposal: "decide ownership before migration",
      reason: cls.reasons.join("; "),
    });
  }

  const review = (
    topic: string,
    sources: string[],
    proposal: string,
    reason: string,
  ) => map.reviewRequired.push({ topic, sources, proposal, reason });

  for (const finding of cleanups) {
    if (finding.issue === "mixed concepts in one file") {
      review(
        `split candidate: ${finding.path}`,
        [`data/${finding.path}`],
        "split into one file per concept (e.g. requirements / minerals / ranges / units)",
        finding.detail,
      );
    } else if (
      finding.issue === "possible key typo / inconsistent naming" ||
      finding.issue === "inconsistent key casing"
    ) {
      const parts = finding.detail.split("`");
      const pair =
        parts.length >= 4 ? `\`${parts[1]}\` ↔ \`${parts[3]}\`` : finding.path;
      review(
        `naming: ${pair}`,
        [`data/${finding.path}`],
        "agree on spelling/casing/convention before migration; renames are breaking for id-keyed maps",
        finding.detail,
      );
    } else if (finding.issue === "naming-convention split across catalogs") {
      review(
        "catalog id conventions (camelCase vs Snake_Case)",
        ["data/_shared/general-feeds.json", "data/horse/feeds.json"],
        "adopt one convention for feed ids before any id-based join of the catalogs",
        finding.detail,
      );
    } else if (finding.issue === "explicitly empty object") {
      review(
        `empty placeholder: ${finding.path}`,
        [`data/${finding.path}`],
        "confirm the emptiness is intentional, then keep the explicit `{}` representation",
        finding.detail,
      );
    }
  }

  for (const overlap of overlaps) {
    if (overlap.verdict === "exact duplicate") {
      map.reviewRequired.push({
        topic: `exact record duplicate: ${overlap.keyA}`,
        sources: [`data/${overlap.fileA}`, `data/${overlap.fileB}`],
        proposal: "deduplicate to a single definition with a documented owner",
        reason: overlap.evidence,
      });
    } else {
      map.reviewRequired.push({
        topic: `${overlap.verdict}: ${overlap.keyA} ↔ ${overlap.keyB}`,
        sources: [`data/${overlap.fileA}`, `data/${overlap.fileB}`],
        proposal:
          "human decides: shared definition, species override, or coincidence",
        reason: `${overlap.evidence}; differing fields: ${overlap.differingFields.slice(0, 10).join(", ") || "—"}`,
      });
    }
  }

  for (const n of nested) {
    review(
      `nested scoping: ${n.file} → ${n.keyPath}`,
      [`data/${n.file}`],
      "unwrap the redundant level during migration (values unchanged)",
      n.detail,
    );
  }

  map.reviewRequired.sort((a, b) => (a.topic < b.topic ? -1 : 1));
  map.unchanged.sort((a, b) => (a.source < b.source ? -1 : 1));
  map.sharedData.sort((a, b) => (a.source < b.source ? -1 : 1));
  return map;
}

/** Preview destination for a mirrored/copied/placeholder entry, relative to the preview root. */
export function previewDestination(entry: TransformationEntry): string | null {
  if (
    (entry.type === "mirror" ||
      entry.type === "copy" ||
      entry.type === "placeholder") &&
    entry.destination.startsWith("data/")
  ) {
    return entry.destination.slice("data/".length);
  }
  return null;
}

/**
 * Uniform species categories for the preview: every species folder gets
 * meta/feeds/requirements/minerals. Gaps are filled preview-only —
 * source data is never touched:
 * - missing `feeds.json` → verbatim copy of the shared general catalog
 *   (`feedStuff` subtree), when that catalog exists and is non-empty;
 * - anything else missing → explicit `{}` placeholder (no data invented).
 */
export function planUniformCategories(
  classifications: Classification[],
  parsed: Map<string, unknown>,
): { copies: TransformationEntry[]; placeholders: TransformationEntry[] } {
  const existing = new Map<string, Set<string>>();
  for (const c of classifications) {
    if (c.ownership !== "species-specific" || !c.species) continue;
    const base = c.path.split("/").pop() ?? "";
    const m = /^(feeds|requirements|minerals)\.json$/.exec(base);
    if (!m) continue;
    if (!existing.has(c.species)) existing.set(c.species, new Set());
    existing.get(c.species)!.add(m[1]!);
  }

  const general = parsed.get("_shared/general-feeds.json");
  const feedStuff =
    general !== null &&
    typeof general === "object" &&
    !Array.isArray(general) &&
    (general as Record<string, unknown>)["feedStuff"] !== null &&
    typeof (general as Record<string, unknown>)["feedStuff"] === "object" &&
    !Array.isArray((general as Record<string, unknown>)["feedStuff"])
      ? ((general as Record<string, unknown>)["feedStuff"] as Record<
          string,
          unknown
        >)
      : undefined;
  const catalogRecords = feedStuff ? Object.keys(feedStuff).length : 0;

  const copies: TransformationEntry[] = [];
  const placeholders: TransformationEntry[] = [];
  for (const species of [...existing.keys()].sort()) {
    const have = existing.get(species)!;
    for (const dataset of UNIFORM_DATASETS) {
      if (have.has(dataset)) continue;
      const destination = `data/proposed/${species}/${dataset}.json`;
      if (dataset === "feeds" && catalogRecords > 0) {
        copies.push({
          source: "data/_shared/general-feeds.json",
          destination,
          type: "copy",
          reason:
            "species has no feeds dataset — preview fills the uniform category with a verbatim copy of the shared general catalog (feedStuff subtree); confirm or replace with species-approved feeds before migration",
          recordsAffected: catalogRecords,
          species,
          dataset,
          sharedSubtree: "feedStuff",
        });
      } else {
        placeholders.push({
          source: "(none — no data and no shared source)",
          destination,
          type: "placeholder",
          reason:
            "species has no dataset for this uniform category and no shared source exists — explicit empty placeholder, no data invented",
          recordsAffected: 0,
          species,
          dataset,
        });
      }
    }
  }
  const byDest = (a: TransformationEntry, b: TransformationEntry) =>
    a.destination < b.destination ? -1 : 1;
  copies.sort(byDest);
  placeholders.sort(byDest);
  return { copies, placeholders };
}

/** Renders preview file content for a copy/placeholder entry. Deterministic. */
export function materializeUniformEntry(
  entry: TransformationEntry,
  parsed: Map<string, unknown>,
): string {
  if (entry.type === "placeholder") return "{}\n";
  const src = parsed.get(entry.source.slice("data/".length)) as
    | Record<string, unknown>
    | undefined;
  const subtree = src?.[entry.sharedSubtree ?? ""];
  return `${JSON.stringify(subtree ?? {}, null, 2)}\n`;
}
