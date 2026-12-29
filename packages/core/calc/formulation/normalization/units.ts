//==========================================================================================//
//  Formulation Domain — Phase 06 Normalization Unit Conversions                            //
//  Converts feed nutrient values to the canonical as-fed output basis using               //
//  @vetwo/units. No parallel source-unit registry, no DM conversion, no solver.           //
//==========================================================================================//

import {
  defaultUnitRegistry,
  parseUnit,
  Quantity,
  type Unit,
  unitsCompatible,
} from "@vetwo/units";
import { FEED_UNITS } from "../classification";
import type { FormulationErrorCode } from "../errors";

/** Target/output unit constants. These are not source-unit declarations. */
export const NORMALIZED_UNITS = {
  cp: "g/kg",
  de: "Mcal/kg",
  dfi: "kg/day",
  cpRequirement: "g/day",
  deRequirement: "Mcal/day",
} as const;

/** Thrown when a source value/unit cannot be represented on the as-fed target. */
export class NormalizationConversionError extends Error {
  readonly code: FormulationErrorCode;

  constructor(code: FormulationErrorCode, message: string) {
    super(message);
    this.name = "NormalizationConversionError";
    this.code = code;
  }
}

function parseUnitSafe(unit: string): Unit | null {
  try {
    return parseUnit(unit, defaultUnitRegistry);
  } catch {
    return null;
  }
}

const PARSED_SOURCE_UNITS: ReadonlyMap<"cp" | "de", Unit | null> = new Map([
  ["cp", parseUnitSafe(FEED_UNITS.cp)],
  ["de", parseUnitSafe(FEED_UNITS.de)],
]);

function expectCompatible(unit: string, nutrient: "cp" | "de"): Unit {
  const parsed = parseUnitSafe(unit);
  const expected = PARSED_SOURCE_UNITS.get(nutrient);
  if (
    parsed === null ||
    expected === undefined ||
    expected === null ||
    !unitsCompatible(parsed, expected)
  ) {
    throw new NormalizationConversionError(
      "INCOMPATIBLE_UNIT_CONVERSION",
      `${nutrient.toUpperCase()} unit "${unit}" is not compatible with the canonical source unit "${FEED_UNITS[nutrient]}".`,
    );
  }
  return parsed;
}

/**
 * Convert CP to g CP per kg as-fed.
 *
 * The implementation multiplies by 1 kg and converts to g, so a percentage is
 * treated as a mass fraction (18% → 180 g/kg) without a hard-coded factor.
 */
export function cpToGPerKgAsFed(value: number, unit: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new NormalizationConversionError(
      "INVALID_FEED_NUTRIENT_ANALYSIS",
      `CP value must be a finite non-negative number, received ${JSON.stringify(value)}.`,
    );
  }
  if (typeof unit !== "string" || unit.trim() === "") {
    throw new NormalizationConversionError(
      "UNKNOWN_FEED_NUTRIENT_UNIT",
      "CP analysis unit is missing or empty.",
    );
  }
  expectCompatible(unit, "cp");
  try {
    return Quantity.of(value, unit).multiply(Quantity.of(1, "kg")).to("g")
      .value;
  } catch {
    throw new NormalizationConversionError(
      "INCOMPATIBLE_UNIT_CONVERSION",
      `CP value ${value} ${unit} could not be converted to g/kg as-fed.`,
    );
  }
}

/**
 * Convert DE to Mcal DE per kg as-fed using @vetwo/units (no hard-coded factor).
 */
export function deToMcalPerKgAsFed(value: number, unit: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new NormalizationConversionError(
      "INVALID_FEED_NUTRIENT_ANALYSIS",
      `DE value must be a finite non-negative number, received ${JSON.stringify(value)}.`,
    );
  }
  if (typeof unit !== "string" || unit.trim() === "") {
    throw new NormalizationConversionError(
      "UNKNOWN_FEED_NUTRIENT_UNIT",
      "DE analysis unit is missing or empty.",
    );
  }
  expectCompatible(unit, "de");
  try {
    return Quantity.of(value, unit).to("Mcal/kg").value;
  } catch {
    throw new NormalizationConversionError(
      "INCOMPATIBLE_UNIT_CONVERSION",
      `DE value ${value} ${unit} could not be converted to Mcal/kg as-fed.`,
    );
  }
}

/** True when a DM percentage can serve as a conversion fraction (0 < x <= 100). */
export function isDmFractionUsable(value: number, unit: string): boolean {
  return (
    unit === "%" &&
    typeof value === "number" &&
    Number.isFinite(value) &&
    value > 0 &&
    value <= 100
  );
}

/**
 * Require a usable dry-matter fraction for a deferred conversion path.
 * Phase 06 does not convert DM; this guard exists for DM-basis descriptors and
 * future conversion support.
 */
export function requireDmFraction(value: number, unit: string): number {
  if (!isDmFractionUsable(value, unit)) {
    throw new NormalizationConversionError(
      "INVALID_DRY_MATTER_FRACTION",
      `Dry matter fraction must be a usable percent value in 0..100 for "%", received ${JSON.stringify(
        {
          value,
          unit,
        },
      )}.`,
    );
  }
  return value / 100;
}
