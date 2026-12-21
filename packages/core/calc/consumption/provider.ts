//==========================================================================================//
//  Consumption — Provider                                                                  //
//  Read-only data-access layer for Horse daily feed intake consumption ranges.             //
//==========================================================================================//

import { consumption as canonicalConsumption } from "@vetwo/feed-data-horse";
import type {
  HorseConsumptionData,
  HorseConsumptionEntry,
  TotalConsumptionRange,
} from "./types";
import {
  ConsumptionDataLoadError,
  ConsumptionError,
  InvalidConsumptionDataError,
  InvalidConsumptionRangeError,
  MissingTotalConsumptionError,
  UnknownHorseStatusError,
} from "./errors";

const SPECIES = "horse";

// -----------------------------------------------------------------------------
// Type guards
// -----------------------------------------------------------------------------

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

// -----------------------------------------------------------------------------
// Validation
// -----------------------------------------------------------------------------

function validateRange(
  statusId: string,
  field: string,
  range: unknown,
): [number, number] {
  if (!Array.isArray(range)) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `expected an array of two numbers, received ${JSON.stringify(range)}`,
      range,
    );
  }
  if (range.length !== 2) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `expected exactly two values, received ${range.length}`,
      range,
    );
  }
  const [lowEnd, highEnd] = range;
  if (!isFiniteNumber(lowEnd)) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `low-end value must be a finite number, received ${JSON.stringify(lowEnd)}`,
      lowEnd,
    );
  }
  if (!isFiniteNumber(highEnd)) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `high-end value must be a finite number, received ${JSON.stringify(highEnd)}`,
      highEnd,
    );
  }
  if (lowEnd < 0) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `low-end value must be non-negative, received ${lowEnd}`,
      lowEnd,
    );
  }
  if (highEnd < 0) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `high-end value must be non-negative, received ${highEnd}`,
      highEnd,
    );
  }
  if (lowEnd > highEnd) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `low-end ${lowEnd} exceeds high-end ${highEnd} (reversed range)`,
      range,
    );
  }
  return [lowEnd, highEnd];
}

function validateEntry(
  statusId: string,
  entry: unknown,
): HorseConsumptionEntry {
  if (!isPlainObject(entry)) {
    throw new InvalidConsumptionDataError(
      SPECIES,
      `$.${statusId}`,
      "expected an object with forage/concentrate/total ranges",
      entry,
    );
  }

  const raw = entry as Record<string, unknown>;

  if (!("total" in raw)) {
    throw new MissingTotalConsumptionError(statusId);
  }

  const forage = validateRange(statusId, "forage", raw.forage);
  const concentrate = validateRange(statusId, "concentrate", raw.concentrate);
  const [lowEnd, highEnd] = validateRange(statusId, "total", raw.total);
  const total: [number, number] = [lowEnd, highEnd];

  return Object.freeze({
    forage,
    concentrate,
    total,
  });
}

function validateHorseConsumptionData(
  raw: unknown,
): ReadonlyMap<string, HorseConsumptionEntry> {
  if (!isPlainObject(raw)) {
    throw new InvalidConsumptionDataError(
      SPECIES,
      "$",
      "expected an object of Horse statuses",
      raw,
    );
  }

  const data = new Map<string, HorseConsumptionEntry>();
  for (const [statusId, entry] of Object.entries(raw)) {
    if (typeof statusId !== "string" || statusId.length === 0) {
      throw new InvalidConsumptionDataError(
        SPECIES,
        `$["${String(statusId)}"]`,
        "status id must be a non-empty string",
        statusId,
      );
    }
    if (data.has(statusId)) {
      throw new InvalidConsumptionDataError(
        SPECIES,
        `$.${statusId}`,
        "duplicate status entry",
        entry,
      );
    }
    data.set(statusId, validateEntry(statusId, entry));
  }

  if (data.size === 0) {
    throw new InvalidConsumptionDataError(
      SPECIES,
      "$",
      "dataset contains no Horse statuses",
      raw,
    );
  }

  return Object.freeze(data);
}

// -----------------------------------------------------------------------------
// Loader
// -----------------------------------------------------------------------------

/** Load the canonical Horse Consumption dataset from the generated package
 *  (@vetwo/feed-data-horse). The dataset is validated on load. */
export function loadCanonicalHorseConsumption(): HorseConsumptionData {
  try {
    const data = validateHorseConsumptionData(canonicalConsumption);
    const plain: Record<string, HorseConsumptionEntry> = {};
    for (const [key, value] of data) {
      plain[key] = value;
    }
    return Object.freeze(plain);
  } catch (error) {
    if (error instanceof ConsumptionError) {
      throw error;
    }
    throw new ConsumptionDataLoadError(
      `Failed to load canonical Horse Consumption data: ${String(error)}`,
      {},
      error,
    );
  }
}

// -----------------------------------------------------------------------------
// Provider
// -----------------------------------------------------------------------------

/** Read-only lookup of Horse total consumption ranges by status id. */
export class HorseConsumptionProvider {
  private readonly data: ReadonlyMap<string, HorseConsumptionEntry>;

  constructor(raw: unknown) {
    this.data = validateHorseConsumptionData(raw);
  }

  /** Build a provider pre-populated with the canonical Horse Consumption
   *  dataset from @vetwo/feed-data-horse. */
  static fromCanonical(): HorseConsumptionProvider {
    return new HorseConsumptionProvider(loadCanonicalHorseConsumption());
  }

  /** List all supported Horse status identifiers, sorted. */
  listHorseStatuses(): readonly string[] {
    return [...this.data.keys()].sort();
  }

  /** Check whether a Horse status id is supported. */
  hasHorseStatus(statusId: string): boolean {
    return this.data.has(statusId);
  }

  /** Retrieve the total consumption range for a Horse status.
   *
   *  Returns the source values exactly as stored (percent of body weight).
   *  No division by 100 or other conversion is applied; that belongs to the
   *  future DFI calculation layer.
   *
   *  @param statusId — Horse status id (e.g. "adult_average")
   *  @returns { lowEnd, highEnd } consumption percentages of body weight
   *  @throws UnknownHorseStatusError when the status id is not supported
   */
  getTotalConsumption(statusId: string): TotalConsumptionRange {
    if (typeof statusId !== "string" || statusId.length === 0) {
      throw new UnknownHorseStatusError(statusId, this.listHorseStatuses());
    }
    const entry = this.data.get(statusId);
    if (!entry) {
      throw new UnknownHorseStatusError(statusId, this.listHorseStatuses());
    }
    return { lowEnd: entry.total[0], highEnd: entry.total[1] };
  }
}
