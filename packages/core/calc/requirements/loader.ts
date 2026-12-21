//==========================================================================================//
//  Requirements — Loaders                                                                  //
//  JSON and TypeScript data source loaders with normalization to the canonical contract.   //
//==========================================================================================//

import type {
  NutrientValue,
  RawSpeciesRequirements,
  RequirementsRecord,
  SpeciesId,
  recordKey,
} from "./types";
import {
  InvalidRequirementsDataError,
  MissingRequirementsUnitsError,
  UndeclaredUnitError,
  assertDeclaredUnit,
  assertFiniteNumber,
} from "./errors";

// -----------------------------------------------------------------------------
// Type guards
// -----------------------------------------------------------------------------

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

// -----------------------------------------------------------------------------
// Unit resolution
// -----------------------------------------------------------------------------

/** Build a unit-declaration map from shared/units.json requirements section. */
export function buildUnitMap(
  requirementsUnits: Record<string, string>,
): Record<string, string> {
  return { ...requirementsUnits };
}

/** Resolve the unit symbol for a nutrient key, throwing if undeclared. */
function resolveUnit(
  nutrientKey: string,
  species: string,
  unitMap: Record<string, string>,
): string {
  if (!(nutrientKey in unitMap)) {
    throw new UndeclaredUnitError(species, nutrientKey, Object.keys(unitMap));
  }
  return unitMap[nutrientKey]!;
}

// -----------------------------------------------------------------------------
// Nutrient value normalization
// -----------------------------------------------------------------------------

function normalizeNutrientValues(
  species: string,
  nutrients: Record<string, unknown>,
  unitMap: Record<string, string>,
): ReadonlyMap<string, NutrientValue> {
  const result = new Map<string, NutrientValue>();
  for (const [key, rawValue] of Object.entries(nutrients)) {
    assertFiniteNumber(rawValue, species, key);
    const unit = resolveUnit(key, species, unitMap);
    result.set(key, {
      key,
      value: rawValue,
      unit,
    });
  }
  return Object.freeze(result);
}

// -----------------------------------------------------------------------------
// Species normalizers
// -----------------------------------------------------------------------------

/** Horse: { weight: { statusId: { nutrient: value } } } */
function normalizeHorse(
  species: string,
  data: Record<string, unknown>,
  unitMap: Record<string, string>,
  dataVersion?: string,
): RequirementsRecord[] {
  const records: RequirementsRecord[] = [];
  for (const [weightStr, statuses] of Object.entries(data)) {
    if (!isPlainObject(statuses)) {
      throw new InvalidRequirementsDataError(
        species,
        `$.${weightStr}`,
        "expected an object of statuses",
        statuses,
      );
    }
    const weightKg = Number(weightStr);
    if (!isNumber(weightKg)) {
      throw new InvalidRequirementsDataError(
        species,
        `$.${weightStr}`,
        `invalid weight key "${weightStr}"`,
        weightStr,
      );
    }
    for (const [statusId, nutrients] of Object.entries(statuses)) {
      if (!isPlainObject(nutrients)) {
        throw new InvalidRequirementsDataError(
          species,
          `$.${weightStr}.${statusId}`,
          "expected an object of nutrients",
          nutrients,
        );
      }
      records.push({
        species,
        weightKg,
        statusId,
        nutrients: normalizeNutrientValues(species, nutrients, unitMap),
        source: { file: `${species}/requirements.json`, dataVersion },
      });
    }
  }
  return records;
}

/** Dairy: { statusId: { weight: { nutrient: value } } */
function normalizeDairy(
  species: string,
  data: Record<string, unknown>,
  unitMap: Record<string, string>,
  dataVersion?: string,
): RequirementsRecord[] {
  const records: RequirementsRecord[] = [];
  for (const [statusId, weights] of Object.entries(data)) {
    if (!isPlainObject(weights)) {
      throw new InvalidRequirementsDataError(
        species,
        `$.${statusId}`,
        "expected an object of weights",
        weights,
      );
    }
    for (const [weightStr, nutrients] of Object.entries(weights)) {
      if (!isPlainObject(nutrients)) {
        throw new InvalidRequirementsDataError(
          species,
          `$.${statusId}.${weightStr}`,
          "expected an object of nutrients",
          nutrients,
        );
      }
      const weightKg = Number(weightStr);
      if (!isNumber(weightKg)) {
        throw new InvalidRequirementsDataError(
          species,
          `$.${statusId}.${weightStr}`,
          `invalid weight key "${weightStr}"`,
          weightStr,
        );
      }
      records.push({
        species,
        weightKg,
        statusId,
        nutrients: normalizeNutrientValues(species, nutrients, unitMap),
        source: { file: `${species}/requirements.json`, dataVersion },
      });
    }
  }
  return records;
}

/** Beef: { group: { requirements: [ { daily_gain, weight, ...nutrients }, ... ] } } */
function normalizeBeef(
  species: string,
  data: Record<string, unknown>,
  unitMap: Record<string, string>,
  dataVersion?: string,
): RequirementsRecord[] {
  const records: RequirementsRecord[] = [];
  for (const [group, groupData] of Object.entries(data)) {
    if (!isPlainObject(groupData)) {
      throw new InvalidRequirementsDataError(
        species,
        `$.${group}`,
        "expected an object with requirements array",
        groupData,
      );
    }
    const requirements = (groupData as Record<string, unknown>)["requirements"];
    if (!Array.isArray(requirements)) {
      throw new InvalidRequirementsDataError(
        species,
        `$.${group}.requirements`,
        "expected an array of requirement entries",
        requirements,
      );
    }
    for (const entry of requirements) {
      if (!isPlainObject(entry)) {
        throw new InvalidRequirementsDataError(
          species,
          `$.${group}.requirements[?]`,
          "expected an object entry",
          entry,
        );
      }
      const rawWeight = (entry as Record<string, unknown>)["weight"];
      const weightKg = isNumber(rawWeight) ? rawWeight : undefined;
      const statusId = `${group}_${String(rawWeight)}`;
      const nutrientKeys = Object.keys(entry).filter(
        (k) => k !== "weight" && k !== "daily_gain",
      );
      const nutrients: Record<string, unknown> = {};
      for (const k of nutrientKeys) {
        nutrients[k] = (entry as Record<string, unknown>)[k];
      }
      records.push({
        species,
        weightKg,
        statusId,
        nutrients: normalizeNutrientValues(species, nutrients, unitMap),
        source: { file: `${species}/requirements.json`, dataVersion },
      });
    }
  }
  return records;
}

/** Goat: { goat_requirements: { statusId: { weight_kg: { nutrient: value } } }, additional_requirements: { ... } } */
function normalizeGoat(
  species: string,
  data: Record<string, unknown>,
  unitMap: Record<string, string>,
  dataVersion?: string,
): RequirementsRecord[] {
  const records: RequirementsRecord[] = [];
  const goatReq = (data as Record<string, unknown>)["goat_requirements"];
  if (isPlainObject(goatReq)) {
    for (const [statusId, weights] of Object.entries(goatReq)) {
      if (!isPlainObject(weights)) {
        throw new InvalidRequirementsDataError(
          species,
          `$.goat_requirements.${statusId}`,
          "expected an object of weights",
          weights,
        );
      }
      for (const [weightStr, nutrients] of Object.entries(weights)) {
        if (!isPlainObject(nutrients)) {
          throw new InvalidRequirementsDataError(
            species,
            `$.goat_requirements.${statusId}.${weightStr}`,
            "expected an object of nutrients",
            nutrients,
          );
        }
        const weightKg = Number(weightStr);
        if (!isNumber(weightKg)) {
          throw new InvalidRequirementsDataError(
            species,
            `$.goat_requirements.${statusId}.${weightStr}`,
            `invalid weight key "${weightStr}"`,
            weightStr,
          );
        }
        records.push({
          species,
          weightKg,
          statusId,
          nutrients: normalizeNutrientValues(species, nutrients, unitMap),
          source: { file: `${species}/requirements.json`, dataVersion },
        });
      }
    }
  }
  const additional = (data as Record<string, unknown>)[
    "additional_requirements"
  ];
  if (isPlainObject(additional)) {
    for (const [sectionName, sectionData] of Object.entries(additional)) {
      if (!isPlainObject(sectionData)) continue;
      for (const [weightStr, nutrients] of Object.entries(sectionData)) {
        if (!isPlainObject(nutrients)) continue;
        const weightKg = Number(weightStr);
        if (!isNumber(weightKg)) continue;
        records.push({
          species,
          weightKg,
          statusId: `${sectionName}`,
          nutrients: normalizeNutrientValues(species, nutrients, unitMap),
          source: { file: `${species}/requirements.json`, dataVersion },
        });
      }
    }
  }
  return records;
}

/** Sheep: { requirements: { statusId: { weight: { nutrient: value } } }, concentrationsPercent: { ... } } */
function normalizeSheep(
  species: string,
  data: Record<string, unknown>,
  unitMap: Record<string, string>,
  dataVersion?: string,
): RequirementsRecord[] {
  const records: RequirementsRecord[] = [];
  const requirements = (data as Record<string, unknown>)["requirements"];
  if (isPlainObject(requirements)) {
    for (const [statusId, weights] of Object.entries(requirements)) {
      if (!isPlainObject(weights)) {
        throw new InvalidRequirementsDataError(
          species,
          `$.requirements.${statusId}`,
          "expected an object of weights",
          weights,
        );
      }
      for (const [weightStr, nutrients] of Object.entries(weights)) {
        if (!isPlainObject(nutrients)) {
          throw new InvalidRequirementsDataError(
            species,
            `$.requirements.${statusId}.${weightStr}`,
            "expected an object of nutrients",
            nutrients,
          );
        }
        const weightKg = Number(weightStr);
        if (!isNumber(weightKg)) {
          throw new InvalidRequirementsDataError(
            species,
            `$.requirements.${statusId}.${weightStr}`,
            `invalid weight key "${weightStr}"`,
            weightStr,
          );
        }
        records.push({
          species,
          weightKg,
          statusId,
          nutrients: normalizeNutrientValues(species, nutrients, unitMap),
          source: { file: `${species}/requirements.json`, dataVersion },
        });
      }
    }
  }
  return records;
}

/** Rabbit: { statusId: { nutrient: value } } — no weight dimension */
function normalizeRabbit(
  species: string,
  data: Record<string, unknown>,
  unitMap: Record<string, string>,
  dataVersion?: string,
): RequirementsRecord[] {
  const records: RequirementsRecord[] = [];
  for (const [statusId, nutrients] of Object.entries(data)) {
    if (!isPlainObject(nutrients)) {
      throw new InvalidRequirementsDataError(
        species,
        `$.${statusId}`,
        "expected an object of nutrients",
        nutrients,
      );
    }
    records.push({
      species,
      weightKg: undefined,
      statusId,
      nutrients: normalizeNutrientValues(species, nutrients, unitMap),
      source: { file: `${species}/requirements.json`, dataVersion },
    });
  }
  return records;
}

/** Poultry: {} — empty placeholder */
function normalizePoultry(dataVersion?: string): RequirementsRecord[] {
  return [];
}

// -----------------------------------------------------------------------------
// Normalizer dispatch
// -----------------------------------------------------------------------------

const NORMALIZERS: Record<
  string,
  (
    data: unknown,
    unitMap: Record<string, string>,
    dataVersion?: string,
  ) => RequirementsRecord[]
> = {
  horse: (data, unitMap, dataVersion) =>
    normalizeHorse(
      "horse",
      data as Record<string, unknown>,
      unitMap,
      dataVersion,
    ),
  dairy: (data, unitMap, dataVersion) =>
    normalizeDairy(
      "dairy",
      data as Record<string, unknown>,
      unitMap,
      dataVersion,
    ),
  beef: (data, unitMap, dataVersion) =>
    normalizeBeef(
      "beef",
      data as Record<string, unknown>,
      unitMap,
      dataVersion,
    ),
  goat: (data, unitMap, dataVersion) =>
    normalizeGoat(
      "goat",
      data as Record<string, unknown>,
      unitMap,
      dataVersion,
    ),
  sheep: (data, unitMap, dataVersion) =>
    normalizeSheep(
      "sheep",
      data as Record<string, unknown>,
      unitMap,
      dataVersion,
    ),
  rabbit: (data, unitMap, dataVersion) =>
    normalizeRabbit(
      "rabbit",
      data as Record<string, unknown>,
      unitMap,
      dataVersion,
    ),
  poultry: (data, unitMap, dataVersion) => normalizePoultry(dataVersion),
};

export function normalizeSpeciesRequirements(
  species: SpeciesId,
  data: unknown,
  unitMap: Record<string, string>,
  dataVersion?: string,
): RequirementsRecord[] {
  const normalizer = NORMALIZERS[species];
  if (!normalizer) {
    throw new InvalidRequirementsDataError(
      species,
      "$",
      `no normalizer registered for species "${species}"`,
      species,
    );
  }
  return normalizer(data, unitMap, dataVersion);
}

// -----------------------------------------------------------------------------
// RawSpeciesRequirements builder
// -----------------------------------------------------------------------------

export function buildRawSpeciesRequirements(
  species: SpeciesId,
  data: unknown,
  requirementsUnits: Record<string, string>,
  dataVersion?: string,
): RawSpeciesRequirements {
  return {
    species,
    dataVersion,
    data,
    units: buildUnitMap(requirementsUnits),
  };
}

/** Build a RawSpeciesRequirements from a generated package's requirements export and the shared requirements unit map. */
export function fromGeneratedPackage(
  species: SpeciesId,
  requirementsExport: unknown,
  requirementsUnits: Record<string, string>,
  dataVersion?: string,
): RawSpeciesRequirements {
  return buildRawSpeciesRequirements(
    species,
    requirementsExport,
    requirementsUnits,
    dataVersion,
  );
}
