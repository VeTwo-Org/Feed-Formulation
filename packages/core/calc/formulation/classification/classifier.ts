//==========================================================================================//
//  Formulation Domain — Feed Classification (Phase 02)                                     //
//  Pure functions: classify individual feed records and entire catalogs.                   //
//  No input mutation, no calculation, no solver, no UI.                                    //
//==========================================================================================//

import type {
  ClassifiedFeedCatalogResult,
  ClassifiedFeedRecord,
  FeedClassification,
  FeedClassificationResult,
  FeedRecordIdentity,
  NutrientSourceDescriptor,
  NutrientSourceStatus,
  SourceFeedRecord,
} from "./types";

// -----------------------------------------------------------------------------
// Source unit declarations (verified against data/shared/units.json feed.asFed).
// -----------------------------------------------------------------------------

const CP_UNIT = "%";
const CP_BASIS: "asFed" | "DM" = "asFed";
const DE_UNIT = "Mcal/kg";
const DE_BASIS: "asFed" | "DM" = "asFed";
const DM_UNIT = "%";
const DM_BASIS: "asFed" | "DM" = "asFed";

const SOURCE_DATASET = "data/horse/feeds.json";
const SOURCE_REF = "data/horse/feeds.json";
const SPECIES_SCOPE = "horse";

// -----------------------------------------------------------------------------
// Nutrient source descriptor builders.
// -----------------------------------------------------------------------------

function buildNutrientDescriptor(
  value: unknown,
  fieldPath: string,
  unit: string,
  basis: "asFed" | "DM",
): NutrientSourceDescriptor {
  if (value === undefined || value === null) {
    return {
      status: "missing",
      fieldPath,
      unit,
      basis,
      source: SOURCE_DATASET,
      diagnostic: {
        code: "MISSING_NUTRIENT_VALUE",
        message: `Nutrient field "${fieldPath}" is missing from feed record`,
        severity: "warning",
      },
    };
  }

  if (typeof value !== "number" || !Number.isFinite(value)) {
    return {
      status: "invalid",
      fieldPath,
      unit,
      basis,
      source: SOURCE_DATASET,
      diagnostic: {
        code: "INVALID_NUTRIENT_VALUE",
        message: `Nutrient field "${fieldPath}" is not a finite number: ${JSON.stringify(value)}`,
        severity: "error",
      },
    };
  }

  if (value < 0) {
    return {
      status: "invalid",
      fieldPath,
      unit,
      basis,
      source: SOURCE_DATASET,
      diagnostic: {
        code: "NEGATIVE_NUTRIENT_VALUE",
        message: `Nutrient field "${fieldPath}" is negative: ${value}`,
        severity: "error",
      },
    };
  }

  return {
    status: "present",
    value,
    unit,
    basis,
    fieldPath,
    source: SOURCE_DATASET,
  };
}

function buildCpDescriptor(value: unknown): NutrientSourceDescriptor {
  return buildNutrientDescriptor(value, "cp", CP_UNIT, CP_BASIS);
}

function buildDeDescriptor(value: unknown): NutrientSourceDescriptor {
  return buildNutrientDescriptor(value, "de", DE_UNIT, DE_BASIS);
}

function buildDryMatterDescriptor(value: unknown): NutrientSourceDescriptor {
  return buildNutrientDescriptor(value, "dm", DM_UNIT, DM_BASIS);
}

// -----------------------------------------------------------------------------
// Classification logic.
// -----------------------------------------------------------------------------

function normalizeTypeValues(
  type: string | ReadonlyArray<string>,
): ReadonlyArray<string> {
  if (Array.isArray(type)) {
    return type.slice();
  }
  return [type as string];
}

function classifyTypeValues(
  values: ReadonlyArray<string>,
  feedId: string,
): FeedClassificationResult {
  const recognized = values.filter((v) => {
    switch (v) {
      case "roughage":
      case "energy":
      case "protein":
      case "mineral_calcium":
      case "mineral_phosphorus":
        return true;
      default:
        return false;
    }
  });
  const unrecognized = values.filter((v) => !recognized.includes(v));
  const distinctRecognized = [...new Set(recognized)];

  if (values.length === 0) {
    return {
      status: "missing",
      diagnostics: [
        {
          code: "MISSING_CLASSIFICATION",
          message: `Feed "${feedId}" has no classification type field`,
          severity: "error",
        },
      ],
    };
  }

  if (unrecognized.length > 0) {
    return {
      status: "unknown",
      diagnostics: [
        {
          code: "UNKNOWN_CLASSIFICATION",
          message: `Feed "${feedId}" has unrecognized classification value(s): ${unrecognized.join(", ")}`,
          severity: "warning",
        },
      ],
    };
  }

  if (distinctRecognized.length > 1) {
    return {
      status: "conflicting",
      classification: distinctRecognized[0] as FeedClassification,
      conflictingValues: distinctRecognized,
      diagnostics: [
        {
          code: "CONFLICTING_CLASSIFICATION",
          message: `Feed "${feedId}" has multiple distinct classification values: ${distinctRecognized.join(", ")}`,
          severity: "warning",
        },
      ],
    };
  }

  return {
    status: "known",
    classification: distinctRecognized[0] as FeedClassification,
    diagnostics: [],
  };
}

function classifyFeedType(
  type: string | ReadonlyArray<string> | undefined,
  feedId: string,
): FeedClassificationResult {
  if (type === undefined || type === null) {
    return {
      status: "missing",
      diagnostics: [
        {
          code: "MISSING_CLASSIFICATION",
          message: `Feed "${feedId}" has no classification type field`,
          severity: "error",
        },
      ],
    };
  }

  const values = normalizeTypeValues(type);
  return classifyTypeValues(values, feedId);
}

// -----------------------------------------------------------------------------
// Public: classifyFeedRecord.
// -----------------------------------------------------------------------------

/** Classify a single source feed record without mutating the input. */
export function classifyFeedRecord(
  record: SourceFeedRecord,
): ClassifiedFeedRecord {
  const { feedId, displayName, cp, de, dm, type } = record;

  const classification = classifyFeedType(type, feedId);
  const cpDescriptor = buildCpDescriptor(cp);
  const deDescriptor = buildDeDescriptor(de);
  const dryMatterDescriptor = buildDryMatterDescriptor(dm);

  const identity: FeedRecordIdentity = {
    feedId,
    displayName,
    speciesScope: SPECIES_SCOPE,
    sourceDataset: SOURCE_DATASET,
    sourceRef: SOURCE_REF,
  };

  return {
    identity,
    classification,
    cp: cpDescriptor,
    de: deDescriptor,
    dryMatter: dryMatterDescriptor,
    inputUnmutated: true,
  };
}

// -----------------------------------------------------------------------------
// Public: classifyFeedCatalog.
// -----------------------------------------------------------------------------

/** Classify an entire feed catalog. Every input feed is accounted for exactly once. */
export function classifyFeedCatalog(
  records: ReadonlyArray<SourceFeedRecord>,
): ClassifiedFeedCatalogResult {
  const classified: ClassifiedFeedRecord[] = [];
  const diagnostics: Array<{
    readonly feedId: string;
    readonly code: string;
    readonly message: string;
    readonly severity: "info" | "warning" | "error";
  }> = [];

  for (const record of records) {
    const result = classifyFeedRecord(record);
    classified.push(result);

    if (result.classification.status !== "known") {
      for (const d of result.classification.diagnostics) {
        diagnostics.push({
          feedId: record.feedId,
          code: d.code,
          message: d.message,
          severity: d.severity,
        });
      }
    }
  }

  return {
    classified,
    diagnostics,
    inputCount: records.length,
    classifiedCount: classified.length,
  };
}
