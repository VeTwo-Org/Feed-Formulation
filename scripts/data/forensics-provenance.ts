import type { JsonDiff } from "./forensics-duplicates";
import { diffJson } from "./forensics-duplicates";

export type ProvenanceStatus =
  | "identical"
  | "diverged"
  | "restructured"
  | "source-unreadable"
  | "no-counterpart";

export interface ProvenanceEntry {
  /** e.g. `_source/horseFeed.json`. */
  source: string;
  /** Live counterpart path(s), e.g. `horse/feeds.json`. */
  counterpart: string;
  status: ProvenanceStatus;
  /** Field-level differences (empty when identical). */
  diffs: JsonDiff[];
  /** Structural notes (wrapper dropped, entries removed, merged, …). */
  notes: string[];
}

interface CounterpartRule {
  source: string;
  counterpart: string;
  /** Compare the whole file, or a subtree of either side. */
  sourceSubtree?: string[];
  liveSubtree?: string[];
  notes: string[];
}

/**
 * Documented mapping from legacy snapshots to live files, encoding the
 * previous migration as reviewable evidence. The mapping itself is fixed
 * and transparent; the diffs it produces are objective findings.
 */
const COUNTERPART_RULES: CounterpartRule[] = [
  {
    source: "_source/horseFeed.json",
    counterpart: "horse/feeds.json",
    notes: [],
  },
  {
    source: "_source/horse.json",
    counterpart: "horse/requirements.json",
    notes: [],
  },
  {
    source: "_source/dairy.json",
    counterpart: "dairy/requirements.json",
    notes: [],
  },
  {
    source: "_source/goat.json",
    counterpart: "goat/requirements.json",
    notes: [],
  },
  {
    source: "_source/sheep.json",
    counterpart: "sheep/requirements.json",
    notes: [],
  },
  {
    source: "_source/rabbit.json",
    counterpart: "rabbit/requirements.json",
    notes: [],
  },
  {
    source: "_source/generalFeed.json",
    counterpart: "_shared/general-feeds.json",
    notes: [],
  },
  {
    source: "_source/mineralLimits.json",
    counterpart: "horse/minerals.json",
    sourceSubtree: ["horse"],
    notes: [
      "live file holds only the horse subtree — the `cow` entry has no live counterpart",
      "envelope key renamed: `tolerance` → `tolerancePercent`; `unit` added per limit",
    ],
  },
  {
    source: "_source/heifer.json",
    counterpart: "beef/requirements.json",
    liveSubtree: ["heifer"],
    notes: ["merged with steer.json under beef/requirements.json"],
  },
  {
    source: "_source/steer.json",
    counterpart: "beef/requirements.json",
    liveSubtree: ["steer"],
    notes: ["merged with heifer.json under beef/requirements.json"],
  },
  {
    source: "_source/poultry.json",
    counterpart: "poultry/feeds.json",
    notes: [
      "legacy snapshot is zero-byte; live placeholder is an explicit `{}`",
    ],
  },
];

function subtreeOf(value: unknown, path: string[]): unknown {
  let node = value;
  for (const key of path) {
    if (node === null || typeof node !== "object") return undefined;
    node = (node as Record<string, unknown>)[key];
  }
  return node;
}

/**
 * Compares every legacy snapshot against its live counterpart.
 * Read-only; works on already-parsed values.
 */
export function compareProvenance(
  parsed: Map<string, unknown>,
): ProvenanceEntry[] {
  const out: ProvenanceEntry[] = [];
  for (const rule of COUNTERPART_RULES) {
    const sourceValue = parsed.get(rule.source);
    const liveValue = parsed.get(rule.counterpart);
    if (sourceValue === undefined) {
      out.push({
        source: rule.source,
        counterpart: rule.counterpart,
        status: "source-unreadable",
        diffs: [],
        notes: [...rule.notes, "legacy snapshot is missing or not valid JSON"],
      });
      continue;
    }
    if (liveValue === undefined) {
      out.push({
        source: rule.source,
        counterpart: rule.counterpart,
        status: "no-counterpart",
        diffs: [],
        notes: [...rule.notes, "no live counterpart found"],
      });
      continue;
    }
    const oldView =
      rule.sourceSubtree !== undefined
        ? subtreeOf(sourceValue, rule.sourceSubtree)
        : sourceValue;
    const newView =
      rule.liveSubtree !== undefined
        ? subtreeOf(liveValue, rule.liveSubtree)
        : liveValue;
    const diffs = diffJson(oldView, newView);
    const restructured =
      rule.sourceSubtree !== undefined ||
      rule.liveSubtree !== undefined ||
      rule.notes.length > 0;
    out.push({
      source: rule.source,
      counterpart: rule.counterpart,
      status:
        diffs.length === 0
          ? restructured
            ? "restructured"
            : "identical"
          : "diverged",
      diffs,
      notes: [...rule.notes],
    });
  }
  return out.sort((a, b) => (a.source < b.source ? -1 : 1));
}

/** Live dataset files with no legacy snapshot counterpart (provenance gap). */
export function findProvenanceGaps(
  liveFiles: string[],
  parsed: Map<string, unknown>,
): string[] {
  const covered = new Set(
    COUNTERPART_RULES.map((r) => r.counterpart).filter((c) => parsed.has(c)),
  );
  return liveFiles
    .filter(
      (f) =>
        f.endsWith(".json") &&
        !f.startsWith("_source/") &&
        !f.endsWith("/meta.json") &&
        !covered.has(f),
    )
    .sort();
}
