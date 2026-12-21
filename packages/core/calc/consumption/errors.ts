//==========================================================================================//
//  Consumption — Structured Errors                                                         //
//  Error taxonomy consistent with Feed Core conventions (mirrors the Requirements errors).//
//==========================================================================================//

export class ConsumptionError extends Error {
  readonly code: string;
  readonly details: Record<string, unknown>;

  constructor(
    code: string,
    message: string,
    details: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = "ConsumptionError";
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

/** The loaded Consumption dataset is malformed or inconsistent. */
export class InvalidConsumptionDataError extends ConsumptionError {
  constructor(species: string, field: string, reason: string, value: unknown) {
    super(
      "INVALID_CONSUMPTION_DATA",
      `Invalid consumption data for species "${species}" at field "${field}": ${reason}`,
      { species, field, reason, value },
    );
  }
}

/** The requested Horse status id is not present in the Consumption data. */
export class UnknownHorseStatusError extends ConsumptionError {
  constructor(statusId: string, availableStatuses: readonly string[]) {
    super(
      "HORSE_STATUS_NOT_FOUND",
      `Horse status "${statusId}" is not supported. Available statuses: ${availableStatuses.join(", ")}`,
      { statusId, availableStatuses },
    );
  }
}

/** A supported Horse status has no "total" consumption range. */
export class MissingTotalConsumptionError extends ConsumptionError {
  constructor(statusId: string) {
    super(
      "MISSING_TOTAL_CONSUMPTION",
      `Missing "total" consumption range for horse status "${statusId}"`,
      { statusId },
    );
  }
}

/** A "total" consumption range is present but invalid. */
export class InvalidConsumptionRangeError extends ConsumptionError {
  constructor(statusId: string, field: string, reason: string, value: unknown) {
    super(
      "INVALID_CONSUMPTION_RANGE",
      `Invalid consumption range for horse status "${statusId}" at field "${field}": ${reason}`,
      { statusId, field, reason, value },
    );
  }
}

/** The canonical Consumption data source could not be loaded. */
export class ConsumptionDataLoadError extends ConsumptionError {
  constructor(
    message: string,
    details: Record<string, unknown> = {},
    cause?: unknown,
  ) {
    super("CONSUMPTION_DATA_LOAD_ERROR", message, { ...details, cause });
  }
}

/** The species is not supported by the Horse Consumption feature. */
export class UnsupportedConsumptionSpeciesError extends ConsumptionError {
  constructor(species: string, supported: readonly string[]) {
    super(
      "UNSUPPORTED_SPECIES",
      `Species "${species}" is not supported for consumption. Supported species: ${supported.join(", ")}`,
      { species, supported },
    );
  }
}

/** The supplied animal weight is invalid for DFI calculation. */
export class InvalidConsumptionWeightError extends ConsumptionError {
  constructor(field: string, reason: string, value: unknown) {
    super(
      "INVALID_CONSUMPTION_WEIGHT",
      `Invalid weight at field "${field}": ${reason}`,
      { field, reason, value },
    );
  }
}
