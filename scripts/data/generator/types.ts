/**
 * Species adapter contract. Thin configuration over the generic engine:
 * identity, source location, package identity and the datasets that exist
 * for this species. No generation logic lives here.
 */
export interface DatasetDefinition {
  /** Export name in the generated package, e.g. `feedConstraints`. */
  readonly exportName: string;
  /** Source file inside the species directory, e.g. `feed-constraints.json`. */
  readonly file: string;
  /** Fail generation when this file is absent. */
  readonly required: boolean;
  /**
   * Publish this dataset as raw JSON only — no TypeScript module and no
   * index export. Used for values that must never enter the static
   * scientific surface while still riding package/manifest/JSON-twin flow
   * (subpath `./<exportName>.json`).
   */
  readonly jsonOnly?: boolean;
}

/**
 * Legacy JSON alias: an additional `<alias>.json` twin for a dataset,
 * kept for consumers written against the previous generation era
 * (notably `@vetwo/feed-core`, which imports `./minerals.json`).
 * The alias carries byte-identical content; the TS export stays primary.
 */
export interface JsonAlias {
  readonly exportName: string;
  /** Alias filename without extension, e.g. `minerals`. */
  readonly alias: string;
}

export interface SpeciesDataDefinition {
  /** Stable id, also the source directory name, e.g. `horse`. */
  readonly id: string;
  /** Human-readable name from meta.json, e.g. `Horse`. */
  readonly displayName: string;
  /** Source directory relative to the source root, e.g. `horse`. */
  readonly sourceDirectory: string;
  /** Full package name, e.g. `@vetwo/feed-data-horse`. */
  readonly packageName: string;
  /** Package directory name under packages/, e.g. `feed-data-horse`. */
  readonly packageDir: string;
  /** Datasets comprising this species package. */
  readonly datasets: readonly DatasetDefinition[];
  /** Legacy JSON aliases (additional raw-JSON twins). Default: none. */
  readonly jsonAliases?: readonly JsonAlias[];
}

export interface LoadedDataset {
  readonly definition: DatasetDefinition;
  /** Parsed, validated source value. */
  readonly data: unknown;
  /** Top-level record count for objects, length for arrays. */
  readonly records: number;
}

export interface SpeciesContext {
  readonly definition: SpeciesDataDefinition;
  readonly meta: Record<string, unknown>;
  readonly datasets: LoadedDataset[];
}

export interface ManifestDataset {
  readonly name: string;
  readonly file: string;
  readonly records: number;
  /**
   * True when the dataset is published as raw JSON only (no TypeScript
   * export). Consumers read it from the package subpath `./<name>.json`,
   * never the static index.
   */
  readonly jsonOnly?: boolean;
}

export interface SpeciesManifest {
  readonly speciesId: string;
  readonly packageName: string;
  readonly displayName: string;
  /** Source directory relative to the repository root. */
  readonly sourceDir: string;
  readonly datasets: readonly ManifestDataset[];
  readonly dataVersion: string;
  readonly generatorVersion: string;
  readonly generator: string;
  /**
   * Shared source files merged into this package at compile time
   * (e.g. `shared/units.json`). Empty when the package is fully
   * species-owned. Intentional generated duplication, never accidental.
   */
  readonly embeddedShared: readonly string[];
}

export interface ValidationIssue {
  readonly species: string;
  readonly file: string;
  readonly reason: string;
}

export interface GenerationReport {
  readonly species: readonly {
    readonly packageName: string;
    readonly packageDir: string;
    readonly datasets: readonly string[];
    readonly filesWritten: number;
    readonly notes: readonly string[];
  }[];
  readonly packagesWritten: number;
  readonly filesWritten: number;
}
