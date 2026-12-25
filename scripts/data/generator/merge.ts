import { canonicalize } from "./canonical.js";
import type { DataModel } from "./model.js";
import type { LoadedDataset } from "./types.js";

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function recordCount(value: unknown): number {
  if (Array.isArray(value)) return value.length;
  if (isRecord(value)) return Object.keys(value).length;
  return 0;
}

export interface EffectiveDataset {
  readonly exportName: string;
  /** Source file the value predominantly comes from (for manifests). */
  readonly file: string;
  readonly data: unknown;
  readonly records: number;
  /** Shared source files merged into this dataset. */
  readonly embeddedShared: readonly string[];
  /** Publish as raw JSON only (no TypeScript module, no index export). */
  readonly jsonOnly?: boolean;
}

/**
 * Effective `units` view: shared global sections overlaid with the
 * species' own tables; the species wins key collisions. A collision with
 * different values fails loudly — shared and species tables must not
 * silently override each other.
 */
export function mergeUnits(
  speciesId: string,
  sharedUnits: unknown,
  speciesUnits: unknown,
): Record<string, unknown> {
  if (!isRecord(sharedUnits)) {
    throw new Error(
      `shared units must be a JSON object (species ${speciesId})`,
    );
  }
  if (speciesUnits === undefined) {
    return { ...sharedUnits };
  }
  if (!isRecord(speciesUnits)) {
    throw new Error(`species units for ${speciesId} must be a JSON object`);
  }
  const merged: Record<string, unknown> = { ...sharedUnits };
  for (const [key, value] of Object.entries(speciesUnits)) {
    if (
      Object.prototype.hasOwnProperty.call(merged, key) &&
      canonicalize(merged[key]) !== canonicalize(value)
    ) {
      throw new Error(
        `units conflict for ${speciesId}: shared and species tables disagree on ${JSON.stringify(key)} — resolve manually`,
      );
    }
    merged[key] = value;
  }
  return merged;
}

/**
 * Effective feed ids for one species: own keys when the species declares
 * feeds, shared catalog keys otherwise (poultry's explicit `{}` yields
 * none). Single helper behind the catalog derivation.
 */
export function effectiveFeedIds(
  model: DataModel,
  speciesId: string,
): string[] {
  const entry = model.species.get(speciesId);
  if (!entry) throw new Error(`unknown species in model: ${speciesId}`);
  const declared = entry.definition.datasets.some(
    (d) => d.exportName === "feeds",
  );
  if (!declared) {
    const sharedFeeds = model.shared.files.get("feeds.json");
    return isRecord(sharedFeeds)
      ? Object.keys(sharedFeeds as Record<string, unknown>)
      : [];
  }
  const own = entry.datasets.get("feeds");
  return own && isRecord(own.data)
    ? Object.keys(own.data as Record<string, unknown>)
    : [];
}

export interface FeedCatalogFeed {
  readonly id: string;
  /** Human-readable display name from the canonical source record. */
  readonly name: string;
  /** Human-readable display name; falls back to the canonical id when absent. */
  readonly displayName: string;
}

export interface FeedCatalog {
  readonly species: string;
  readonly feeds: readonly FeedCatalogFeed[];
}

/**
 * Builds a feed-id → displayName lookup from the shared and horse catalog
 * tables present in the model. Horse-only feeds live in `horse/feeds.json`;
 * shared feeds live in `shared/feeds.json`. The two catalogs are disjoint
 * by feed id, so a single flat map is safe.
 */
function buildDisplayNameLookup(model: DataModel): Map<string, string> {
  const lookup = new Map<string, string>();
  const sharedFeeds = model.shared.files.get("feeds.json");
  if (sharedFeeds && typeof sharedFeeds === "object" && !Array.isArray(sharedFeeds)) {
    for (const [id, value] of Object.entries(sharedFeeds as Record<string, unknown>)) {
      const rec = value as Record<string, unknown>;
      if (typeof rec.displayName === "string" && rec.displayName.trim().length > 0) {
        lookup.set(id, rec.displayName);
      } else {
        lookup.set(id, id);
      }
    }
  }
  const horseEntry = model.species.get("horse");
  const horseFeeds = horseEntry?.datasets.get("feeds")?.data;
  if (horseFeeds && typeof horseFeeds === "object" && !Array.isArray(horseFeeds)) {
    for (const [id, value] of Object.entries(horseFeeds as Record<string, unknown>)) {
      const rec = value as Record<string, unknown>;
      if (typeof rec.displayName === "string" && rec.displayName.trim().length > 0) {
        lookup.set(id, rec.displayName);
      } else {
        lookup.set(id, id);
      }
    }
  }
  return lookup;
}

/**
 * Explicit per-species feed catalog: every effective feed id, static only.
 * Derived — never stored in source.
 */
export function effectiveFeedCatalog(
  model: DataModel,
  speciesId: string,
): FeedCatalog {
  const displayName = buildDisplayNameLookup(model);
  const feeds = effectiveFeedIds(model, speciesId)
    .sort()
    .map((id) => ({ id, name: id, displayName: displayName.get(id) ?? id }));
  return { species: speciesId, feeds };
}

function toEffective(
  exportName: string,
  file: string,
  data: unknown,
  embeddedShared: readonly string[] = [],
  jsonOnly = false,
): EffectiveDataset {
  return {
    exportName,
    file,
    data,
    records: recordCount(data),
    embeddedShared,
    jsonOnly,
  };
}

/**
 * Effective datasets for one species: adapter-declared datasets with
 * merged `units`, embedded shared `feeds` (when the species declares
 * none) and attached `feedUnits` (when effective feeds are non-empty).
 * Everything else passes through untouched, in adapter order with
 * feeds-then-feedUnits appended for the embedded case.
 */
export function effectiveDatasets(
  model: DataModel,
  speciesId: string,
): { datasets: EffectiveDataset[]; embeddedShared: string[] } {
  const entry = model.species.get(speciesId);
  if (!entry) throw new Error(`unknown species in model: ${speciesId}`);
  const { definition } = entry;
  const byExport = new Map<string, LoadedDataset>();
  for (const [name, ds] of entry.datasets) byExport.set(name, ds);

  const sharedUnits = model.shared.files.get("units.json");
  const sharedFeeds = model.shared.files.get("feeds.json");
  const sharedFeedUnits = model.shared.files.get("feed-units.json");

  const datasets: EffectiveDataset[] = [];
  const embedded = new Set<string>();

  // Effective feed ids: species with own feeds use their keys, species
  // without a feeds declaration use the shared catalog, poultry's
  // explicit {} yields none. Shared by the catalog derivation.

  for (const declared of definition.datasets) {
    const name = declared.exportName;
    if (name === "feedUnits") {
      // Attached by rule below; the adapter never declares it.
      continue;
    }
    if (name === "feedCatalog") {
      // Derived after feeds below; declared for manifest/index flow.
      continue;
    }
    if (name === "units") {
      const own = byExport.get("units");
      // Absent optional units dataset: export stays absent (never fabricated).
      if (!own) continue;
      const merged = mergeUnits(speciesId, sharedUnits, own.data);
      datasets.push({
        exportName: "units",
        file: own.definition.file,
        data: merged,
        records: Object.keys(merged).length,
        embeddedShared: ["shared/units.json"],
      });
      embedded.add("shared/units.json");
      continue;
    }
    if (name === "feeds") {
      const own = byExport.get("feeds");
      // Absent optional feeds dataset: export stays absent. (Embedding the
      // shared catalog only applies to species with no feeds declaration.)
      if (!own) continue;
      datasets.push(toEffective("feeds", own.definition.file, own.data));
      continue;
    }
    if (name === "feedUnits") {
      // Attached by rule below; the adapter never declares it.
      continue;
    }
    if (name === "feedCatalog") {
      // Derived after feeds below; declared for manifest/index flow.
      continue;
    }
    const own = byExport.get(name);
    if (!own) {
      throw new Error(
        `[${speciesId}] expected dataset ${JSON.stringify(name)} missing from model`,
      );
    }
    // A dataset declared JSON-only keeps its raw-JSON twin but never gets a
    // TypeScript module or an index export.
    datasets.push(
      toEffective(
        name,
        own.definition.file,
        own.data,
        [],
        own.definition.jsonOnly === true,
      ),
    );
  }

  // Species without a feeds dataset embed the shared catalog (poultry keeps
  // its explicit {} because it declares feeds).
  if (!definition.datasets.some((d) => d.exportName === "feeds")) {
    datasets.push({
      exportName: "feeds",
      file: "shared/feeds.json",
      data: sharedFeeds,
      records: recordCount(sharedFeeds),
      embeddedShared: ["shared/feeds.json"],
    });
    embedded.add("shared/feeds.json");
  }

  // feedUnits travels with non-empty feeds.
  const feeds = datasets.find((d) => d.exportName === "feeds");
  if (feeds && recordCount(feeds.data) > 0) {
    datasets.push({
      exportName: "feedUnits",
      file: "shared/feed-units.json",
      data: sharedFeedUnits,
      records: recordCount(sharedFeedUnits),
      embeddedShared: ["shared/feed-units.json"],
    });
    embedded.add("shared/feed-units.json");
  }

  // Derived species feed catalog (declared explicitly per adapter):
  // every effective feed id, static only.
  // Built after feeds so embedded catalogs resolve first — independent of
  // adapter declaration order.
  if (definition.datasets.some((d) => d.exportName === "feedCatalog")) {
    const catalog = effectiveFeedCatalog(model, speciesId);
    const catalogShared = [...(feeds?.embeddedShared ?? [])];
    datasets.push({
      exportName: "feedCatalog",
      file: "derived:feeds",
      data: catalog,
      records: catalog.feeds.length,
      embeddedShared: catalogShared,
    });
    for (const f of catalogShared) embedded.add(f);
  }

  return { datasets, embeddedShared: [...embedded].sort() };
}
