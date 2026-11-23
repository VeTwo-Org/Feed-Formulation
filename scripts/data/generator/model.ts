import { loadShared, loadSpecies } from "./loader.js";
import { SHARED_DATA_VERSION, shared as sharedAdapter } from "./species.js";
import {
  checkSharedConflict,
  throwIfIssues,
  validateConstraintReferences,
  validateSourceMode,
  validateSpecies,
} from "./validate.js";
import type {
  LoadedDataset,
  SpeciesContext,
  SpeciesDataDefinition,
  ValidationIssue,
} from "./types.js";

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/** One species' slice of the canonical model (raw, unmerged). */
export interface SpeciesModelData {
  readonly definition: SpeciesDataDefinition;
  readonly meta: Record<string, unknown>;
  /** Datasets keyed by export name, in adapter order. */
  readonly datasets: ReadonlyMap<string, LoadedDataset>;
}

/** Shared tables of the canonical model (raw, unmerged). */
export interface SharedModelData {
  /** File name → parsed value, e.g. `units.json` → global sections. */
  readonly files: ReadonlyMap<string, unknown>;
}

/**
 * Canonical intermediate model: the single validated representation every
 * output target consumes. Built once per generation run; targets never
 * re-read sources and never re-validate.
 */
export interface DataModel {
  readonly shared: SharedModelData;
  readonly species: ReadonlyMap<string, SpeciesModelData>;
  readonly metadata: {
    readonly generatorVersion: string;
    /** Source root relative to the repository root (e.g. `data`). */
    readonly sourceRoot: string;
    readonly speciesIds: readonly string[];
    readonly dataVersions: Readonly<Record<string, string>>;
  };
}

export interface BuildModelOptions {
  readonly only?: readonly string[];
  readonly generatorVersion: string;
  readonly sourceRootDisplay: string;
  /**
   * Generation mode. Production (default) rejects sources flagged as mock
   * fixtures; mock requires that flag. Every other behaviour is identical,
   * so there is one engine.
   */
  readonly mode?: "production" | "mock";
}

function feedKeysOf(datasets: ReadonlyMap<string, LoadedDataset>): Set<string> {
  const ids = new Set<string>();
  const feeds = datasets.get("feeds");
  if (feeds && isRecord(feeds.data)) {
    for (const key of Object.keys(feeds.data)) ids.add(key);
  }
  return ids;
}

/**
 * Loads and validates everything exactly once: shared tables, every
 * selected species (meta + datasets), constraint references and
 * shared/species feed conflicts. Throws aggregated issues; never writes.
 */
export async function buildDataModel(
  sourceRoot: string,
  definitions: readonly SpeciesDataDefinition[],
  options: BuildModelOptions,
): Promise<DataModel> {
  const wanted = new Set(options.only ?? definitions.map((d) => d.id));
  const selected = definitions.filter((d) => wanted.has(d.id));
  const unknown = [...wanted].filter(
    (id) => !definitions.some((d) => d.id === id),
  );
  if (unknown.length > 0) {
    throw new Error(`unknown species: ${unknown.join(", ")}`);
  }

  // Shared tables are required: they anchor constraint checks, merges and
  // the shared CSV output. The file list comes from the shared adapter so
  // there is exactly one place declaring the shared contract.
  const sharedFiles = sharedAdapter.datasets.map((d) => d.file);
  const sharedLoaded = await loadShared(sourceRoot, "shared", sharedFiles);
  const sharedData = new Map<string, unknown>();
  for (const file of sharedFiles) {
    const value = sharedLoaded.data.get(file);
    if (!isRecord(value)) {
      throw new Error(
        `shared/${file} must be a JSON object for the canonical model`,
      );
    }
    sharedData.set(file, value);
  }
  const sharedCatalogIds = new Set(
    Object.keys(sharedData.get("feeds.json") as Record<string, unknown>),
  );

  const species = new Map<string, SpeciesModelData>();
  const dataVersions: Record<string, string> = {};
  const issues: ValidationIssue[] = [];
  const loadedSources: { speciesId: string; meta: Record<string, unknown> }[] =
    [];
  for (const def of selected) {
    const context: SpeciesContext = await loadSpecies(sourceRoot, def);
    issues.push(...validateSpecies(context));
    loadedSources.push({ speciesId: def.id, meta: context.meta });
    const datasets = new Map<string, LoadedDataset>();
    for (const dataset of context.datasets) {
      datasets.set(dataset.definition.exportName, dataset);
    }
    // Constraint references resolve against the shared catalog plus the
    // species' own feeds (generic rule — no species special-casing).
    const constraints = datasets.get("feedConstraints");
    if (constraints) {
      const known = new Set([...sharedCatalogIds, ...feedKeysOf(datasets)]);
      issues.push(
        ...validateConstraintReferences(def.id, constraints.data, known),
      );
    }
    // Shared/species feed overlap policy.
    const feeds = datasets.get("feeds");
    if (feeds && isRecord(feeds.data)) {
      for (const [feedId, value] of Object.entries(feeds.data)) {
        const sharedValue = (
          sharedData.get("feeds.json") as Record<string, unknown>
        )[feedId];
        if (sharedValue !== undefined) {
          const conflict = checkSharedConflict(
            def.id,
            feedId,
            value,
            sharedValue,
          );
          if (conflict) issues.push(conflict);
        }
      }
    }
    const version = context.meta["dataVersion"];
    if (typeof version !== "string" || version.length === 0) {
      issues.push({
        species: def.id,
        file: "meta.json",
        reason: "meta.dataVersion must be a non-empty string",
      });
    } else {
      dataVersions[def.id] = version;
    }
    species.set(def.id, { definition: def, meta: context.meta, datasets });
  }
  // Synthetic fixtures must never reach production outputs, and production
  // data must never be treated as a fixture.
  issues.push(
    ...validateSourceMode(options.mode ?? "production", loadedSources),
  );
  throwIfIssues(issues);

  return {
    shared: { files: sharedData },
    species,
    metadata: {
      generatorVersion: options.generatorVersion,
      sourceRoot: options.sourceRootDisplay,
      speciesIds: [...species.keys()].sort(),
      dataVersions: { ...dataVersions, shared: SHARED_DATA_VERSION },
    },
  };
}
