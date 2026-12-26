//==========================================================================================//
//  Formulation Domain — Phase 05 Unit & Basis Validation                                   //
//  Validates feed nutrient source units and measurement bases using @vetwo/units and       //
//  @vetwo/nutrition-units. No conversion, no calculation, no parallel unit registry.       //
//==========================================================================================//

import {
  defaultUnitRegistry,
  parseUnit,
  type Unit,
  unitsCompatible,
} from "@vetwo/units";
import { defaultBasisRegistry } from "@vetwo/nutrition-units";
import type { FormulationErrorEntry } from "../errors";
import { fatalError } from "../errors";
import type { NutrientSourceDescriptor } from "../classification";
import { FEED_UNITS } from "../classification";

// -----------------------------------------------------------------------------
// Canonical source units declared by the horse feed catalog
// (data/shared/units.json feed.asFed). Single source of truth: FEED_UNITS.
// -----------------------------------------------------------------------------

export type FeedNutrient = "cp" | "de" | "dm";

export const EXPECTED_SOURCE_UNIT: ReadonlyMap<FeedNutrient, string> = new Map([
  ["cp", FEED_UNITS.cp],
  ["de", FEED_UNITS.de],
  ["dm", FEED_UNITS.dm],
]);

// Parse canonical expected units once. These are contract constants; if a
// canonical unit cannot be parsed the feed-data contract itself is broken,
// so surface it as an incompatibility blocker rather than inventing a unit.
function parseCanonical(unit: string): Unit | null {
  try {
    return parseUnit(unit, defaultUnitRegistry);
  } catch {
    return null;
  }
}

const PARSED_EXPECTED: ReadonlyMap<FeedNutrient, Unit | null> = new Map(
  Array.from(EXPECTED_SOURCE_UNIT.entries()).map(([nutrient, unit]) => [
    nutrient,
    parseCanonical(unit),
  ]),
);

// -----------------------------------------------------------------------------
// Numeric value validation. Zero is allowed; negative / non-finite is not.
// DM is a percentage (0..100). Missing values are handled by the descriptor
// status checks in checks.ts; this only validates present numeric values.
// -----------------------------------------------------------------------------

export function validateFeedNumericValue(
  descriptor: NutrientSourceDescriptor,
  nutrient: FeedNutrient,
  options: {
    readonly feedId: string;
    readonly fieldPath: string;
  },
): FormulationErrorEntry | undefined {
  const { value } = descriptor;
  if (typeof value !== "number" || !Number.isFinite(value)) {
    const code =
      nutrient === "dm"
        ? "INVALID_FEED_DM_VALUE"
        : "INVALID_FEED_NUTRIENT_ANALYSIS";
    return fatalError(
      code,
      `${nutrient.toUpperCase()} analysis value must be a finite number, received ${JSON.stringify(value)}.`,
      {
        feedId: options.feedId,
        fieldPath: options.fieldPath,
        source: { field: options.fieldPath, value },
      },
    );
  }
  if (value < 0) {
    const code =
      nutrient === "dm"
        ? "INVALID_FEED_DM_VALUE"
        : "NEGATIVE_QUANTITY_OR_ANALYSIS";
    return fatalError(
      code,
      `${nutrient.toUpperCase()} analysis value must be non-negative, received ${value}.`,
      {
        feedId: options.feedId,
        fieldPath: options.fieldPath,
        source: { field: options.fieldPath, value },
      },
    );
  }
  if (nutrient === "dm" && value > 100) {
    return fatalError(
      "INVALID_FEED_DM_VALUE",
      `Dry matter value must be 0..100 percent, received ${value}.`,
      {
        feedId: options.feedId,
        fieldPath: options.fieldPath,
        source: { field: options.fieldPath, value },
      },
    );
  }
  return undefined;
}

// -----------------------------------------------------------------------------
// Unit validation: the declared unit must parse and be dimensionally
// compatible with the canonical source unit for the nutrient. Phase 05 does
// not convert; Phase 06 normalization handles basis/unit conversion.
// -----------------------------------------------------------------------------

export function validateFeedUnit(
  descriptor: NutrientSourceDescriptor,
  nutrient: FeedNutrient,
  options: {
    readonly feedId: string;
    readonly fieldPath: string;
  },
): FormulationErrorEntry | undefined {
  const unit = descriptor.unit;
  if (typeof unit !== "string" || unit.trim() === "") {
    return fatalError(
      "UNKNOWN_FEED_NUTRIENT_UNIT",
      `${nutrient.toUpperCase()} analysis unit is missing or empty.`,
      {
        feedId: options.feedId,
        fieldPath: options.fieldPath,
        source: { field: options.fieldPath, value: unit },
      },
    );
  }
  const parsed = parseCanonical(unit);
  if (parsed === null) {
    return fatalError(
      "UNKNOWN_FEED_NUTRIENT_UNIT",
      `${nutrient.toUpperCase()} analysis unit "${unit}" could not be parsed.`,
      {
        feedId: options.feedId,
        fieldPath: options.fieldPath,
        source: { field: options.fieldPath, value: unit },
      },
    );
  }
  const expected = PARSED_EXPECTED.get(nutrient);
  if (expected === null || expected === undefined) {
    return fatalError(
      "INCOMPATIBLE_UNIT_CONVERSION",
      `Canonical source unit for ${nutrient.toUpperCase()} is not parseable; cannot validate "${unit}".`,
      {
        feedId: options.feedId,
        fieldPath: options.fieldPath,
        source: { field: options.fieldPath, value: unit },
      },
    );
  }
  if (!unitsCompatible(parsed, expected)) {
    return fatalError(
      "INCOMPATIBLE_UNIT_CONVERSION",
      `${nutrient.toUpperCase()} analysis unit "${unit}" is not compatible with the canonical source unit "${EXPECTED_SOURCE_UNIT.get(nutrient)}".`,
      {
        feedId: options.feedId,
        fieldPath: options.fieldPath,
        source: { field: options.fieldPath, value: unit },
      },
    );
  }
  return undefined;
}

// -----------------------------------------------------------------------------
// Measurement basis validation against @vetwo/nutrition-units default basis
// registry. Missing or unknown basis is a blocker.
// -----------------------------------------------------------------------------

export function validateFeedBasis(
  descriptor: NutrientSourceDescriptor,
  nutrient: FeedNutrient,
  options: {
    readonly feedId: string;
    readonly fieldPath: string;
  },
): FormulationErrorEntry | undefined {
  const basis = descriptor.basis;
  if (basis === undefined || !defaultBasisRegistry.has(basis)) {
    return fatalError(
      "UNSUPPORTED_FEED_MEASUREMENT_BASIS",
      `${nutrient.toUpperCase()} analysis measurement basis is missing or unsupported: ${JSON.stringify(basis)}.`,
      {
        feedId: options.feedId,
        fieldPath: options.fieldPath,
        source: { field: options.fieldPath, value: basis },
      },
    );
  }
  return undefined;
}
