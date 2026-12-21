//==========================================================================================//
//  Requirements — Structured Errors                                                        //
//  Error taxonomy consistent with Feed Core conventions.                                   //
//==========================================================================================//

import type { NutrientValue, SpeciesId } from "./types";
import { parseUnit } from "@vetwo/units";

export class RequirementsError extends Error {
  readonly code: string;
  readonly details: Record<string, unknown>;

  constructor(
    code: string,
    message: string,
    details: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = "RequirementsError";
    this.code = code;
    this.details = details;
  }

  toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      details: this.details,
    };
  }
}

/** Species identifier is not registered with the provider. */
export class UnregisteredSpeciesError extends RequirementsError {
  constructor(species: unknown, registered: readonly string[]) {
    super(
      "UNREGISTERED_SPECIES",
      `Species "${String(species)}" is not registered. Registered species: ${registered.join(", ")}`,
      { species, registered },
    );
  }
}

/** Weight key not found for the given species. */
export class WeightNotFoundError extends RequirementsError {
  constructor(
    species: string,
    weightKg: number,
    availableWeights: readonly number[],
  ) {
    super(
      "WEIGHT_NOT_FOUND",
      `Weight ${weightKg} kg not found for species "${species}". Available weights: ${availableWeights.join(", ")}`,
      { species, weightKg, availableWeights },
    );
  }
}

/** Status ID not found for the given species and weight. */
export class StatusNotFoundError extends RequirementsError {
  constructor(
    species: string,
    weightKg: number | undefined,
    statusId: string,
    availableStatuses: readonly string[],
  ) {
    const w = weightKg === undefined ? "n/a" : `${weightKg} kg`;
    super(
      "STATUS_NOT_FOUND",
      `Status "${statusId}" not found for species "${species}" at weight ${w}. Available statuses: ${availableStatuses.join(", ")}`,
      { species, weightKg, statusId, availableStatuses },
    );
  }
}

/** Requirements data is malformed or inconsistent. */
export class InvalidRequirementsDataError extends RequirementsError {
  constructor(species: string, field: string, reason: string, value: unknown) {
    super(
      "INVALID_REQUIREMENTS_DATA",
      `Invalid requirements data for species "${species}" at field "${field}": ${reason}`,
      { species, field, reason, value },
    );
  }
}

/** Data source format is not supported. */
export class UnsupportedDataSourceError extends RequirementsError {
  constructor(source: string, supported: readonly string[]) {
    super(
      "UNSUPPORTED_DATA_SOURCE",
      `Unsupported data source "${stringOrUnknown(source)}". Supported: ${supported.join(", ")}`,
      { source, supported },
    );
  }
}

/** Nutrient has no declared unit in the shared requirements unit map. */
export class UndeclaredUnitError extends RequirementsError {
  constructor(
    species: string,
    nutrientKey: string,
    declaredUnits: readonly string[],
  ) {
    super(
      "UNDECLARED_UNIT",
      `Nutrient "${nutrientKey}" for species "${species}" has no declared unit in the shared requirements unit map. Declared units: ${declaredUnits.join(", ")}`,
      { species, nutrientKey, declaredUnits },
    );
  }
}

/** Missing requirementsUnits declaration for a species. */
export class MissingRequirementsUnitsError extends RequirementsError {
  constructor(species: string, file: string) {
    super(
      "MISSING_REQUIREMENTS_UNITS",
      `Species "${species}" in "${file}" has no requirementsUnits declaration in shared/units.json`,
      { species, file },
    );
  }
}

/** Resolver input parameters are invalid. */
export class InvalidParametersError extends RequirementsError {
  constructor(field: string, reason: string, value: unknown) {
    super("INVALID_PARAMETERS", `Invalid parameter "${field}": ${reason}`, {
      field,
      reason,
      value,
    });
  }
}

/** Unit symbol is not supported by @vetwo/units dimensional engine. */
export class UnsupportedUnitError extends RequirementsError {
  constructor(species: string, unitSymbol: string, reason?: string) {
    super(
      "UNSUPPORTED_UNIT",
      `Unit "${unitSymbol}" for species "${species}" is not supported by the unit engine${reason ? `: ${reason}` : ""}`,
      { species, unitSymbol, reason },
    );
  }
}

/** Quantity value is invalid (not a finite number). */
export class InvalidQuantityError extends RequirementsError {
  constructor(species: string, field: string, value: unknown) {
    super(
      "INVALID_QUANTITY",
      `Invalid quantity value for species "${species}" at field "${field}": expected a finite number, received ${JSON.stringify(value)}`,
      { species, field, value },
    );
  }
}

/** Unit dimension is incompatible with the expected dimension for the nutrient. */
export class IncompatibleDimensionError extends RequirementsError {
  constructor(
    species: string,
    nutrientKey: string,
    unitSymbol: string,
    expectedDimension: string,
    actualDimension: string,
  ) {
    super(
      "INCOMPATIBLE_DIMENSION",
      `Unit "${unitSymbol}" for nutrient "${nutrientKey}" in species "${species}" has incompatible dimension. Expected: ${expectedDimension}, actual: ${actualDimension}`,
      { species, nutrientKey, unitSymbol, expectedDimension, actualDimension },
    );
  }
}

/** Nutritional basis value is invalid (not "asFed" or "DM"). */
export class InvalidNutritionalBasisError extends RequirementsError {
  constructor(species: string, nutrientKey: string, basis: unknown) {
    super(
      "INVALID_NUTRITIONAL_BASIS",
      `Invalid nutritional basis for nutrient "${nutrientKey}" in species "${species}": expected "asFed" or "DM", received ${JSON.stringify(basis)}`,
      { species, nutrientKey, basis },
    );
  }
}

/** Source unit is known but its nutritional basis cannot be normalized safely. */
export class UnsupportedNutritionalBasisError extends RequirementsError {
  constructor(
    species: string,
    nutrientKey: string,
    unit: string,
    reason: string,
  ) {
    super(
      "UNSUPPORTED_NUTRITIONAL_BASIS",
      `Cannot normalize nutrient "${nutrientKey}" for species "${species}" from unit "${unit}": ${reason}`,
      { species, nutrientKey, unit, reason },
    );
  }
}

/** Required metadata is missing for a nutrient entry. */
export class MissingRequiredMetadataError extends RequirementsError {
  constructor(species: string, nutrientKey: string, field: string) {
    super(
      "MISSING_REQUIRED_METADATA",
      `Missing required metadata "${field}" for nutrient "${nutrientKey}" in species "${species}"`,
      { species, nutrientKey, field },
    );
  }
}

function stringOrUnknown(value: unknown): string {
  return value === null || value === undefined ? String(value) : String(value);
}

/** Validate that a value is a finite number. */
export function assertFiniteNumber(
  value: unknown,
  species: string,
  field: string,
): asserts value is number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new InvalidRequirementsDataError(
      species,
      field,
      `expected a finite number, received ${typeof value}: ${JSON.stringify(value)}`,
      value,
    );
  }
}

/** Validate that a unit symbol is declared in the requirements unit map. */
export function assertDeclaredUnit(
  unitSymbol: string,
  species: string,
  declaredUnits: Record<string, string>,
): void {
  if (!(unitSymbol in declaredUnits)) {
    throw new UndeclaredUnitError(
      species,
      unitSymbol,
      Object.keys(declaredUnits),
    );
  }
}

/** Validate that a value is a finite number suitable for a Quantity. */
export function assertValidQuantity(
  value: unknown,
  species: string,
  field: string,
): asserts value is number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new InvalidQuantityError(species, field, value);
  }
}

/** Validate that a unit symbol is supported by @vetwo/units (parseable). */
export function assertSupportedUnit(unitSymbol: string, species: string): void {
  try {
    parseUnit(unitSymbol);
  } catch (error) {
    throw new UnsupportedUnitError(
      species,
      unitSymbol,
      error instanceof Error ? error.message : String(error),
    );
  }
}

/** Validate that a nutritional basis is "asFed" or "DM" or undefined. */
export function assertValidNutritionalBasis(
  basis: unknown,
  species: string,
  nutrientKey: string,
): void {
  if (basis !== undefined && basis !== "asFed" && basis !== "DM") {
    throw new InvalidNutritionalBasisError(species, nutrientKey, basis);
  }
}
