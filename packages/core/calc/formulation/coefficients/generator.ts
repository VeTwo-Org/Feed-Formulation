//==========================================================================================//
//  Formulation Domain — Phase 07 Nutrient Coefficient Generation                           //
//  Solver-independent per-feed CP/DE coefficients on the Phase 06 as-fed basis.             //
//==========================================================================================//

import {
  fatalError,
  warningError,
  type FormulationErrorEntry,
} from "../errors";
import { collectDiagnostics } from "../validation/diagnostics";
import type { NormalizedFormulationInput } from "../types";
import {
  CP_COEFFICIENT_UNIT,
  CP_NUTRIENT_ID,
  CP_NUMERATOR_UNIT,
  DE_COEFFICIENT_UNIT,
  DE_NUTRIENT_ID,
  DE_NUMERATOR_UNIT,
  DENOMINATOR_UNIT,
  type FeedNutrientCoefficients,
  type NutrientCoefficient,
  type NutrientCoefficientGenerationFailure,
  type NutrientCoefficientGenerationMetadata,
  type NutrientCoefficientGenerationResult,
  type NutrientCoefficientGenerationSuccess,
} from "./types";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function failure(
  entries: FormulationErrorEntry[],
  quantityBasis: "kgAsFedPerDay" | null,
  metadata: NutrientCoefficientGenerationMetadata | null,
): NutrientCoefficientGenerationFailure {
  const diagnostics = collectDiagnostics(entries);
  const blocking = diagnostics.filter((entry) => entry.blocksProgression);
  const warnings = diagnostics.filter((entry) => !entry.blocksProgression);
  return {
    ok: false,
    quantityBasis,
    feeds: null,
    diagnostics,
    blocking,
    warnings,
    metadata,
  };
}

export function generateNutrientCoefficients(
  normalized: NormalizedFormulationInput,
): NutrientCoefficientGenerationResult {
  const entries: FormulationErrorEntry[] = [];

  if (!isPlainObject(normalized)) {
    entries.push(
      fatalError(
        "INVALID_REQUEST_STRUCTURE",
        "Normalized formulation input is missing or not an object.",
        { fieldPath: "normalized" },
      ),
    );
    return failure(entries, null, null);
  }

  if (normalized.quantityBasis !== "kgAsFedPerDay") {
    entries.push(
      fatalError(
        "NORMALIZATION_BASIS_CONFLICT",
        `Coefficient generation requires the canonical as-fed basis "kgAsFedPerDay", received ${JSON.stringify(normalized.quantityBasis)}.`,
        {
          fieldPath: "normalized.quantityBasis",
          source: { value: normalized.quantityBasis },
        },
      ),
    );
    return failure(entries, null, null);
  }

  interface SelectedFeed {
    readonly itemId: string;
    readonly feedId: string;
    readonly displayName?: string;
  }

  const feeds = (
    Array.isArray(normalized.feeds) ? normalized.feeds : []
  ) as SelectedFeed[];
  const cpCoefficients = (
    Array.isArray(normalized.cpCoefficients) ? normalized.cpCoefficients : []
  ) as ReadonlyArray<{
    value: unknown;
    unit: unknown;
    basis: unknown;
    traceability: unknown;
  }>;
  const deCoefficients = (
    Array.isArray(normalized.deCoefficients) ? normalized.deCoefficients : []
  ) as ReadonlyArray<{
    value: unknown;
    unit: unknown;
    basis: unknown;
    traceability: unknown;
  }>;

  if (feeds.length === 0) {
    entries.push(
      fatalError(
        "EMPTY_FEED_LIST",
        "Coefficient generation requires at least one selected feed.",
        {
          fieldPath: "normalized.feeds",
        },
      ),
    );
    return failure(entries, "kgAsFedPerDay", null);
  }

  // Duplicate selected-item identity check.
  const seen = new Set<string>();
  for (const feed of feeds) {
    if (seen.has(feed.itemId)) {
      entries.push(
        fatalError(
          "DUPLICATE_SELECTED_ITEM_ID",
          `Duplicate selected item id "${feed.itemId}" in the normalized request.`,
          { fieldPath: "normalized.feeds", source: { value: feed.itemId } },
        ),
      );
    }
    seen.add(feed.itemId);
  }
  if (entries.length > 0) {
    return failure(entries, "kgAsFedPerDay", null);
  }

  if (
    cpCoefficients.length !== feeds.length ||
    deCoefficients.length !== feeds.length
  ) {
    entries.push(
      fatalError(
        "INCONSISTENT_REQUEST_COMPLETENESS",
        `Coefficient arrays must align with the selected feeds (feeds=${feeds.length}, cp=${cpCoefficients.length}, de=${deCoefficients.length}).`,
        { fieldPath: "normalized.cpCoefficients" },
      ),
    );
    return failure(entries, "kgAsFedPerDay", null);
  }

  const records: FeedNutrientCoefficients[] = [];

  for (let index = 0; index < feeds.length; index += 1) {
    const feed = feeds[index]!;
    const cp = cpCoefficients[index]!;
    const de = deCoefficients[index]!;

    if (
      !isPlainObject(feed) ||
      typeof feed.itemId !== "string" ||
      feed.itemId.trim() === ""
    ) {
      entries.push(
        fatalError(
          "INVALID_SELECTED_ITEM_ID",
          `Selected item id at index ${index} is missing or invalid.`,
          {
            fieldPath: `normalized.feeds[${index}].itemId`,
          },
        ),
      );
      continue;
    }
    if (typeof feed.feedId !== "string" || feed.feedId.trim() === "") {
      entries.push(
        fatalError(
          "INVALID_SOURCE_FEED_IDENTITY",
          `Source feed id at index ${index} is missing or invalid.`,
          {
            fieldPath: `normalized.feeds[${index}].feedId`,
          },
        ),
      );
      continue;
    }

    // CP
    const cpValue = (cp as { value?: unknown }).value;
    const cpUnit = (cp as { unit?: unknown }).unit;
    const cpBasis = (cp as { basis?: unknown }).basis;
    if (
      typeof cpValue !== "number" ||
      !Number.isFinite(cpValue) ||
      cpValue < 0
    ) {
      entries.push(
        fatalError(
          "INVALID_FEED_NUTRIENT_ANALYSIS",
          `CP coefficient at index ${index} must be a finite non-negative number, received ${JSON.stringify(cpValue)}.`,
          { fieldPath: `normalized.cpCoefficients[${index}].value` },
        ),
      );
      continue;
    }
    if (cpUnit !== CP_COEFFICIENT_UNIT) {
      entries.push(
        fatalError(
          "INCOMPATIBLE_UNIT_CONVERSION",
          `CP coefficient unit at index ${index} must be "${CP_COEFFICIENT_UNIT}", received ${JSON.stringify(cpUnit)}.`,
          { fieldPath: `normalized.cpCoefficients[${index}].unit` },
        ),
      );
      continue;
    }
    if (cpBasis !== "asFed") {
      entries.push(
        fatalError(
          "NORMALIZATION_BASIS_CONFLICT",
          `CP coefficient basis at index ${index} must be "asFed", received ${JSON.stringify(cpBasis)}.`,
          { fieldPath: `normalized.cpCoefficients[${index}].basis` },
        ),
      );
      continue;
    }
    if (typeof cp.traceability !== "object" || cp.traceability === null) {
      entries.push(
        fatalError(
          "INVALID_REQUEST_STRUCTURE",
          `CP coefficient at index ${index} is missing traceability.`,
          { fieldPath: `normalized.cpCoefficients[${index}].traceability` },
        ),
      );
      continue;
    }

    const deValue = (de as { value?: unknown }).value;
    const deUnit = (de as { unit?: unknown }).unit;
    const deBasis = (de as { basis?: unknown }).basis;
    if (
      typeof deValue !== "number" ||
      !Number.isFinite(deValue) ||
      deValue < 0
    ) {
      entries.push(
        fatalError(
          "INVALID_FEED_NUTRIENT_ANALYSIS",
          `DE coefficient at index ${index} must be a finite non-negative number, received ${JSON.stringify(deValue)}.`,
          { fieldPath: `normalized.deCoefficients[${index}].value` },
        ),
      );
      continue;
    }
    if (deUnit !== DE_COEFFICIENT_UNIT) {
      entries.push(
        fatalError(
          "INCOMPATIBLE_UNIT_CONVERSION",
          `DE coefficient unit at index ${index} must be "${DE_COEFFICIENT_UNIT}", received ${JSON.stringify(deUnit)}.`,
          { fieldPath: `normalized.deCoefficients[${index}].unit` },
        ),
      );
      continue;
    }
    if (deBasis !== "asFed") {
      entries.push(
        fatalError(
          "NORMALIZATION_BASIS_CONFLICT",
          `DE coefficient basis at index ${index} must be "asFed", received ${JSON.stringify(deBasis)}.`,
          { fieldPath: `normalized.deCoefficients[${index}].basis` },
        ),
      );
      continue;
    }
    if (typeof de.traceability !== "object" || de.traceability === null) {
      entries.push(
        fatalError(
          "INVALID_REQUEST_STRUCTURE",
          `DE coefficient at index ${index} is missing traceability.`,
          { fieldPath: `normalized.deCoefficients[${index}].traceability` },
        ),
      );
      continue;
    }

    const cpCoeff: NutrientCoefficient = {
      nutrientId: CP_NUTRIENT_ID,
      value: cpValue,
      numeratorUnit: CP_NUMERATOR_UNIT,
      denominatorUnit: DENOMINATOR_UNIT,
      coefficientUnit: CP_COEFFICIENT_UNIT,
      basis: "asFed",
      sourceNormalizedValue: cpValue,
      sourceNormalizedUnit: CP_COEFFICIENT_UNIT,
      sourceNormalizedBasis: "asFed",
    };
    const deCoeff: NutrientCoefficient = {
      nutrientId: DE_NUTRIENT_ID,
      value: deValue,
      numeratorUnit: DE_NUMERATOR_UNIT,
      denominatorUnit: DENOMINATOR_UNIT,
      coefficientUnit: DE_COEFFICIENT_UNIT,
      basis: "asFed",
      sourceNormalizedValue: deValue,
      sourceNormalizedUnit: DE_COEFFICIENT_UNIT,
      sourceNormalizedBasis: "asFed",
    };

    records.push({
      selectedItemId: feed.itemId,
      sourceFeedId: feed.feedId,
      displayName: feed.displayName,
      quantityBasis: "kgAsFedPerDay",
      cp: cpCoeff,
      de: deCoeff,
    });
  }

  if (entries.length > 0) {
    return failure(entries, "kgAsFedPerDay", null);
  }

  const metadata: NutrientCoefficientGenerationMetadata = {
    generatorVersion: "1.0",
    quantityBasis: "kgAsFedPerDay",
    feedCount: records.length,
    coefficientCount: records.length * 2,
    cpCoefficientCount: records.length,
    deCoefficientCount: records.length,
    sourceNormalizedFeedCount: feeds.length,
  };

  const diagnostics = collectDiagnostics(entries);
  const blocking = diagnostics.filter((entry) => entry.blocksProgression);
  const warnings = diagnostics.filter((entry) => !entry.blocksProgression);

  return {
    ok: true,
    quantityBasis: "kgAsFedPerDay",
    feeds: records,
    diagnostics,
    blocking,
    warnings,
    metadata,
  };
}
