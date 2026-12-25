//==========================================================================================//
//  Formulation Domain — Feed Classification Types (Phase 02)                               //
//  Contracts only: no calculation, no solver, no UI. Reads and classifies feed catalog     //
//  records; preserves identity, provenance, units, and measurement bases.                  //
//==========================================================================================//

// -----------------------------------------------------------------------------
// Classification statuses — structured type field states.
// -----------------------------------------------------------------------------

/** Recognized classification taxonomy values for horse feeds. */
export type FeedClassification =
  "roughage" | "energy" | "protein" | "mineral_calcium" | "mineral_phosphorus";

/** Set of recognized feed classification values (source: structured `type` field). */
export const RECOGNIZED_CLASSIFICATIONS: ReadonlySet<FeedClassification> =
  new Set([
    "roughage",
    "energy",
    "protein",
    "mineral_calcium",
    "mineral_phosphorus",
  ]);

/** Classification status discriminated union. */
export type ClassificationStatus =
  "known" | "unknown" | "missing" | "conflicting";

/** Source record classification field value — may be a single value or an array. */
export interface ClassificationSourceValue {
  readonly raw: string | ReadonlyArray<string>;
  readonly fieldPath: string;
  readonly source: string;
}

/** Classification outcome with diagnostics preserved explicitly. */
export interface FeedClassificationResult {
  readonly status: ClassificationStatus;
  readonly classification?: FeedClassification;
  readonly conflictingValues?: ReadonlyArray<string>;
  readonly diagnostics: ReadonlyArray<{
    readonly code: string;
    readonly message: string;
    readonly severity: "info" | "warning" | "error";
  }>;
}

// -----------------------------------------------------------------------------
// Nutrient source statuses — CP/DE/DM mapping states.
// -----------------------------------------------------------------------------

/** Nutrient source status discriminated union. */
export type NutrientSourceStatus =
  "present" | "missing" | "invalid" | "ambiguous";

/** Descriptor of a single nutrient source value read from a feed record. */
export interface NutrientSourceDescriptor {
  readonly status: NutrientSourceStatus;
  /** Raw numeric value as read from source (when present and valid). */
  readonly value?: number;
  /** Original unit symbol as declared by source (e.g. "%", "Mcal/kg"). */
  readonly unit?: string;
  /** Measurement basis of the value (e.g. "asFed"). Undefined when source does not declare a basis. */
  readonly basis?: "asFed" | "DM";
  /** Source field path within the record (e.g. "cp", "de", "dm"). */
  readonly fieldPath: string;
  /** Source dataset or package. */
  readonly source: string;
  /** Diagnostic reason when status is not "present". */
  readonly diagnostic?: {
    readonly code: string;
    readonly message: string;
    readonly severity: "info" | "warning" | "error";
  };
}

// -----------------------------------------------------------------------------
// Classified feed record — identity + provenance preserved.
// -----------------------------------------------------------------------------

/** Identity and provenance of a feed record read from source data. */
export interface FeedRecordIdentity {
  /** Stable, canonical feed identifier (lowercase snake_case). */
  readonly feedId: string;
  /** Human-readable display name (informational only, never a lookup key). */
  readonly displayName?: string;
  /** Species/catalog scope where applicable (e.g. "horse", "shared"). */
  readonly speciesScope: string;
  /** Source dataset or package. */
  readonly sourceDataset: string;
  /** Source record reference or file path. */
  readonly sourceRef?: string;
}

/** A classified feed record with nutrient source descriptors. */
export interface ClassifiedFeedRecord {
  readonly identity: FeedRecordIdentity;
  readonly classification: FeedClassificationResult;
  /** Crude protein source descriptor. */
  readonly cp: NutrientSourceDescriptor;
  /** Digestible energy source descriptor. */
  readonly de: NutrientSourceDescriptor;
  /** Dry matter source descriptor. */
  readonly dryMatter: NutrientSourceDescriptor;
  /** Whether the input record was mutated during classification (must be false). */
  readonly inputUnmutated: boolean;
}

// -----------------------------------------------------------------------------
// Catalog classification result.
// -----------------------------------------------------------------------------

/** Result of classifying an entire feed catalog. */
export interface ClassifiedFeedCatalogResult {
  readonly classified: ReadonlyArray<ClassifiedFeedRecord>;
  readonly diagnostics: ReadonlyArray<{
    readonly feedId: string;
    readonly code: string;
    readonly message: string;
    readonly severity: "info" | "warning" | "error";
  }>;
  /** Every input feed accounted for exactly once. */
  readonly inputCount: number;
  readonly classifiedCount: number;
}

// -----------------------------------------------------------------------------
// Source feed record shape (matches @vetwo/feed-data-horse feeds export).
// -----------------------------------------------------------------------------

/** Source feed record as published by @vetwo/feed-data-horse. */
export interface SourceFeedRecord {
  readonly feedId: string;
  readonly cp: number;
  readonly de: number;
  readonly dm: number;
  readonly displayName: string;
  readonly type: string | ReadonlyArray<string>;
  readonly [key: string]: unknown;
}

// -----------------------------------------------------------------------------
// Type guard for FeedClassification (runtime narrow).
// -----------------------------------------------------------------------------

export function isFeedClassification(
  value: unknown,
): value is FeedClassification {
  return (
    typeof value === "string" &&
    RECOGNIZED_CLASSIFICATIONS.has(value as FeedClassification)
  );
}
