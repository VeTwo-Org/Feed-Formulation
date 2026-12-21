// calc/requirements/types.ts
function recordKey(weightKg, statusId) {
  const w = weightKg === void 0 ? "n/a" : String(weightKg);
  return `${w}|${statusId}`;
}
function parseRecordKey(key) {
  const pipe = key.indexOf("|");
  const w = key.slice(0, pipe);
  const statusId = key.slice(pipe + 1);
  return {
    weightKg: w === "n/a" ? void 0 : Number(w),
    statusId
  };
}

// calc/requirements/errors.ts
import { parseUnit } from "@vetwo/units";
var RequirementsError = class extends Error {
  code;
  details;
  constructor(code, message, details = {}) {
    super(message);
    this.name = "RequirementsError";
    this.code = code;
    this.details = details;
  }
  toJSON() {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      details: this.details
    };
  }
};
var UnregisteredSpeciesError = class extends RequirementsError {
  constructor(species, registered) {
    super(
      "UNREGISTERED_SPECIES",
      `Species "${String(species)}" is not registered. Registered species: ${registered.join(", ")}`,
      { species, registered }
    );
  }
};
var WeightNotFoundError = class extends RequirementsError {
  constructor(species, weightKg, availableWeights) {
    super(
      "WEIGHT_NOT_FOUND",
      `Weight ${weightKg} kg not found for species "${species}". Available weights: ${availableWeights.join(", ")}`,
      { species, weightKg, availableWeights }
    );
  }
};
var StatusNotFoundError = class extends RequirementsError {
  constructor(species, weightKg, statusId, availableStatuses) {
    const w = weightKg === void 0 ? "n/a" : `${weightKg} kg`;
    super(
      "STATUS_NOT_FOUND",
      `Status "${statusId}" not found for species "${species}" at weight ${w}. Available statuses: ${availableStatuses.join(", ")}`,
      { species, weightKg, statusId, availableStatuses }
    );
  }
};
var InvalidRequirementsDataError = class extends RequirementsError {
  constructor(species, field, reason, value) {
    super(
      "INVALID_REQUIREMENTS_DATA",
      `Invalid requirements data for species "${species}" at field "${field}": ${reason}`,
      { species, field, reason, value }
    );
  }
};
var UnsupportedDataSourceError = class extends RequirementsError {
  constructor(source, supported) {
    super(
      "UNSUPPORTED_DATA_SOURCE",
      `Unsupported data source "${stringOrUnknown(source)}". Supported: ${supported.join(", ")}`,
      { source, supported }
    );
  }
};
var UndeclaredUnitError = class extends RequirementsError {
  constructor(species, nutrientKey, declaredUnits) {
    super(
      "UNDECLARED_UNIT",
      `Nutrient "${nutrientKey}" for species "${species}" has no declared unit in the shared requirements unit map. Declared units: ${declaredUnits.join(", ")}`,
      { species, nutrientKey, declaredUnits }
    );
  }
};
var MissingRequirementsUnitsError = class extends RequirementsError {
  constructor(species, file) {
    super(
      "MISSING_REQUIREMENTS_UNITS",
      `Species "${species}" in "${file}" has no requirementsUnits declaration in shared/units.json`,
      { species, file }
    );
  }
};
var InvalidParametersError = class extends RequirementsError {
  constructor(field, reason, value) {
    super("INVALID_PARAMETERS", `Invalid parameter "${field}": ${reason}`, {
      field,
      reason,
      value
    });
  }
};
var UnsupportedUnitError = class extends RequirementsError {
  constructor(species, unitSymbol, reason) {
    super(
      "UNSUPPORTED_UNIT",
      `Unit "${unitSymbol}" for species "${species}" is not supported by the unit engine${reason ? `: ${reason}` : ""}`,
      { species, unitSymbol, reason }
    );
  }
};
var InvalidQuantityError = class extends RequirementsError {
  constructor(species, field, value) {
    super(
      "INVALID_QUANTITY",
      `Invalid quantity value for species "${species}" at field "${field}": expected a finite number, received ${JSON.stringify(value)}`,
      { species, field, value }
    );
  }
};
var IncompatibleDimensionError = class extends RequirementsError {
  constructor(species, nutrientKey, unitSymbol, expectedDimension, actualDimension) {
    super(
      "INCOMPATIBLE_DIMENSION",
      `Unit "${unitSymbol}" for nutrient "${nutrientKey}" in species "${species}" has incompatible dimension. Expected: ${expectedDimension}, actual: ${actualDimension}`,
      { species, nutrientKey, unitSymbol, expectedDimension, actualDimension }
    );
  }
};
var InvalidNutritionalBasisError = class extends RequirementsError {
  constructor(species, nutrientKey, basis) {
    super(
      "INVALID_NUTRITIONAL_BASIS",
      `Invalid nutritional basis for nutrient "${nutrientKey}" in species "${species}": expected "asFed" or "DM", received ${JSON.stringify(basis)}`,
      { species, nutrientKey, basis }
    );
  }
};
var UnsupportedNutritionalBasisError = class extends RequirementsError {
  constructor(species, nutrientKey, unit, reason) {
    super(
      "UNSUPPORTED_NUTRITIONAL_BASIS",
      `Cannot normalize nutrient "${nutrientKey}" for species "${species}" from unit "${unit}": ${reason}`,
      { species, nutrientKey, unit, reason }
    );
  }
};
var MissingRequiredMetadataError = class extends RequirementsError {
  constructor(species, nutrientKey, field) {
    super(
      "MISSING_REQUIRED_METADATA",
      `Missing required metadata "${field}" for nutrient "${nutrientKey}" in species "${species}"`,
      { species, nutrientKey, field }
    );
  }
};
function stringOrUnknown(value) {
  return value === null || value === void 0 ? String(value) : String(value);
}
function assertFiniteNumber(value, species, field) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new InvalidRequirementsDataError(
      species,
      field,
      `expected a finite number, received ${typeof value}: ${JSON.stringify(value)}`,
      value
    );
  }
}
function assertDeclaredUnit(unitSymbol, species, declaredUnits) {
  if (!(unitSymbol in declaredUnits)) {
    throw new UndeclaredUnitError(
      species,
      unitSymbol,
      Object.keys(declaredUnits)
    );
  }
}
function assertValidQuantity(value, species, field) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new InvalidQuantityError(species, field, value);
  }
}
function assertSupportedUnit(unitSymbol, species) {
  try {
    parseUnit(unitSymbol);
  } catch (error) {
    throw new UnsupportedUnitError(
      species,
      unitSymbol,
      error instanceof Error ? error.message : String(error)
    );
  }
}
function assertValidNutritionalBasis(basis, species, nutrientKey) {
  if (basis !== void 0 && basis !== "asFed" && basis !== "DM") {
    throw new InvalidNutritionalBasisError(species, nutrientKey, basis);
  }
}

// calc/requirements/loader.ts
function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function isNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function buildUnitMap(requirementsUnits) {
  return { ...requirementsUnits };
}
function resolveUnit(nutrientKey, species, unitMap) {
  if (!(nutrientKey in unitMap)) {
    throw new UndeclaredUnitError(species, nutrientKey, Object.keys(unitMap));
  }
  return unitMap[nutrientKey];
}
function normalizeNutrientValues(species, nutrients, unitMap) {
  const result = /* @__PURE__ */ new Map();
  for (const [key, rawValue] of Object.entries(nutrients)) {
    assertFiniteNumber(rawValue, species, key);
    const unit = resolveUnit(key, species, unitMap);
    result.set(key, {
      key,
      value: rawValue,
      unit
    });
  }
  return Object.freeze(result);
}
function normalizeHorse(species, data, unitMap, dataVersion) {
  const records = [];
  for (const [weightStr, statuses] of Object.entries(data)) {
    if (!isPlainObject(statuses)) {
      throw new InvalidRequirementsDataError(
        species,
        `$.${weightStr}`,
        "expected an object of statuses",
        statuses
      );
    }
    const weightKg = Number(weightStr);
    if (!isNumber(weightKg)) {
      throw new InvalidRequirementsDataError(
        species,
        `$.${weightStr}`,
        `invalid weight key "${weightStr}"`,
        weightStr
      );
    }
    for (const [statusId, nutrients] of Object.entries(statuses)) {
      if (!isPlainObject(nutrients)) {
        throw new InvalidRequirementsDataError(
          species,
          `$.${weightStr}.${statusId}`,
          "expected an object of nutrients",
          nutrients
        );
      }
      records.push({
        species,
        weightKg,
        statusId,
        nutrients: normalizeNutrientValues(species, nutrients, unitMap),
        source: { file: `${species}/requirements.json`, dataVersion }
      });
    }
  }
  return records;
}
function normalizeDairy(species, data, unitMap, dataVersion) {
  const records = [];
  for (const [statusId, weights] of Object.entries(data)) {
    if (!isPlainObject(weights)) {
      throw new InvalidRequirementsDataError(
        species,
        `$.${statusId}`,
        "expected an object of weights",
        weights
      );
    }
    for (const [weightStr, nutrients] of Object.entries(weights)) {
      if (!isPlainObject(nutrients)) {
        throw new InvalidRequirementsDataError(
          species,
          `$.${statusId}.${weightStr}`,
          "expected an object of nutrients",
          nutrients
        );
      }
      const weightKg = Number(weightStr);
      if (!isNumber(weightKg)) {
        throw new InvalidRequirementsDataError(
          species,
          `$.${statusId}.${weightStr}`,
          `invalid weight key "${weightStr}"`,
          weightStr
        );
      }
      records.push({
        species,
        weightKg,
        statusId,
        nutrients: normalizeNutrientValues(species, nutrients, unitMap),
        source: { file: `${species}/requirements.json`, dataVersion }
      });
    }
  }
  return records;
}
function normalizeBeef(species, data, unitMap, dataVersion) {
  const records = [];
  for (const [group, groupData] of Object.entries(data)) {
    if (!isPlainObject(groupData)) {
      throw new InvalidRequirementsDataError(
        species,
        `$.${group}`,
        "expected an object with requirements array",
        groupData
      );
    }
    const requirements8 = groupData["requirements"];
    if (!Array.isArray(requirements8)) {
      throw new InvalidRequirementsDataError(
        species,
        `$.${group}.requirements`,
        "expected an array of requirement entries",
        requirements8
      );
    }
    for (const entry of requirements8) {
      if (!isPlainObject(entry)) {
        throw new InvalidRequirementsDataError(
          species,
          `$.${group}.requirements[?]`,
          "expected an object entry",
          entry
        );
      }
      const rawWeight = entry["weight"];
      const weightKg = isNumber(rawWeight) ? rawWeight : void 0;
      const statusId = `${group}_${String(rawWeight)}`;
      const nutrientKeys = Object.keys(entry).filter(
        (k) => k !== "weight" && k !== "daily_gain"
      );
      const nutrients = {};
      for (const k of nutrientKeys) {
        nutrients[k] = entry[k];
      }
      records.push({
        species,
        weightKg,
        statusId,
        nutrients: normalizeNutrientValues(species, nutrients, unitMap),
        source: { file: `${species}/requirements.json`, dataVersion }
      });
    }
  }
  return records;
}
function normalizeGoat(species, data, unitMap, dataVersion) {
  const records = [];
  const goatReq = data["goat_requirements"];
  if (isPlainObject(goatReq)) {
    for (const [statusId, weights] of Object.entries(goatReq)) {
      if (!isPlainObject(weights)) {
        throw new InvalidRequirementsDataError(
          species,
          `$.goat_requirements.${statusId}`,
          "expected an object of weights",
          weights
        );
      }
      for (const [weightStr, nutrients] of Object.entries(weights)) {
        if (!isPlainObject(nutrients)) {
          throw new InvalidRequirementsDataError(
            species,
            `$.goat_requirements.${statusId}.${weightStr}`,
            "expected an object of nutrients",
            nutrients
          );
        }
        const weightKg = Number(weightStr);
        if (!isNumber(weightKg)) {
          throw new InvalidRequirementsDataError(
            species,
            `$.goat_requirements.${statusId}.${weightStr}`,
            `invalid weight key "${weightStr}"`,
            weightStr
          );
        }
        records.push({
          species,
          weightKg,
          statusId,
          nutrients: normalizeNutrientValues(species, nutrients, unitMap),
          source: { file: `${species}/requirements.json`, dataVersion }
        });
      }
    }
  }
  const additional = data["additional_requirements"];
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
          source: { file: `${species}/requirements.json`, dataVersion }
        });
      }
    }
  }
  return records;
}
function normalizeSheep(species, data, unitMap, dataVersion) {
  const records = [];
  const requirements8 = data["requirements"];
  if (isPlainObject(requirements8)) {
    for (const [statusId, weights] of Object.entries(requirements8)) {
      if (!isPlainObject(weights)) {
        throw new InvalidRequirementsDataError(
          species,
          `$.requirements.${statusId}`,
          "expected an object of weights",
          weights
        );
      }
      for (const [weightStr, nutrients] of Object.entries(weights)) {
        if (!isPlainObject(nutrients)) {
          throw new InvalidRequirementsDataError(
            species,
            `$.requirements.${statusId}.${weightStr}`,
            "expected an object of nutrients",
            nutrients
          );
        }
        const weightKg = Number(weightStr);
        if (!isNumber(weightKg)) {
          throw new InvalidRequirementsDataError(
            species,
            `$.requirements.${statusId}.${weightStr}`,
            `invalid weight key "${weightStr}"`,
            weightStr
          );
        }
        records.push({
          species,
          weightKg,
          statusId,
          nutrients: normalizeNutrientValues(species, nutrients, unitMap),
          source: { file: `${species}/requirements.json`, dataVersion }
        });
      }
    }
  }
  return records;
}
function normalizeRabbit(species, data, unitMap, dataVersion) {
  const records = [];
  for (const [statusId, nutrients] of Object.entries(data)) {
    if (!isPlainObject(nutrients)) {
      throw new InvalidRequirementsDataError(
        species,
        `$.${statusId}`,
        "expected an object of nutrients",
        nutrients
      );
    }
    records.push({
      species,
      weightKg: void 0,
      statusId,
      nutrients: normalizeNutrientValues(species, nutrients, unitMap),
      source: { file: `${species}/requirements.json`, dataVersion }
    });
  }
  return records;
}
function normalizePoultry(dataVersion) {
  return [];
}
var NORMALIZERS = {
  horse: (data, unitMap, dataVersion) => normalizeHorse(
    "horse",
    data,
    unitMap,
    dataVersion
  ),
  dairy: (data, unitMap, dataVersion) => normalizeDairy(
    "dairy",
    data,
    unitMap,
    dataVersion
  ),
  beef: (data, unitMap, dataVersion) => normalizeBeef(
    "beef",
    data,
    unitMap,
    dataVersion
  ),
  goat: (data, unitMap, dataVersion) => normalizeGoat(
    "goat",
    data,
    unitMap,
    dataVersion
  ),
  sheep: (data, unitMap, dataVersion) => normalizeSheep(
    "sheep",
    data,
    unitMap,
    dataVersion
  ),
  rabbit: (data, unitMap, dataVersion) => normalizeRabbit(
    "rabbit",
    data,
    unitMap,
    dataVersion
  ),
  poultry: (data, unitMap, dataVersion) => normalizePoultry(dataVersion)
};
function normalizeSpeciesRequirements(species, data, unitMap, dataVersion) {
  const normalizer = NORMALIZERS[species];
  if (!normalizer) {
    throw new InvalidRequirementsDataError(
      species,
      "$",
      `no normalizer registered for species "${species}"`,
      species
    );
  }
  return normalizer(data, unitMap, dataVersion);
}
function buildRawSpeciesRequirements(species, data, requirementsUnits, dataVersion) {
  return {
    species,
    dataVersion,
    data,
    units: buildUnitMap(requirementsUnits)
  };
}
function fromGeneratedPackage(species, requirementsExport, requirementsUnits, dataVersion) {
  return buildRawSpeciesRequirements(
    species,
    requirementsExport,
    requirementsUnits,
    dataVersion
  );
}

// calc/requirements/provider.ts
var RequirementsProvider = class {
  speciesData = /* @__PURE__ */ new Map();
  unitMaps = /* @__PURE__ */ new Map();
  /** Register requirements data for a species. */
  register(species, raw) {
    if (this.speciesData.has(species)) {
      throw new InvalidRequirementsDataError(
        species,
        "register",
        `Species "${species}" is already registered`,
        species
      );
    }
    const records = normalizeSpeciesRequirements(
      species,
      raw.data,
      raw.units,
      raw.dataVersion
    );
    const weights = /* @__PURE__ */ new Set();
    const statusesByWeight = /* @__PURE__ */ new Map();
    const recordMap = /* @__PURE__ */ new Map();
    for (const rec of records) {
      recordMap.set(recordKey(rec.weightKg, rec.statusId), rec);
      if (rec.weightKg !== void 0) {
        weights.add(rec.weightKg);
        let set = statusesByWeight.get(rec.weightKg);
        if (!set) {
          set = /* @__PURE__ */ new Set();
          statusesByWeight.set(rec.weightKg, set);
        }
        set.add(rec.statusId);
      }
    }
    this.speciesData.set(species, {
      records: recordMap,
      weights,
      statusesByWeight,
      source: raw
    });
    this.unitMaps.set(species, raw.units);
  }
  /** List all registered species identifiers. */
  listSpecies() {
    return [...this.speciesData.keys()].sort();
  }
  /** Check whether a species is registered. */
  hasSpecies(species) {
    return this.speciesData.has(species);
  }
  /** List available weights for a species. */
  listWeights(species) {
    const data = this.speciesData.get(species);
    if (!data) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }
    return [...data.weights].sort((a, b) => a - b);
  }
  /** List available statuses for a species and weight. */
  listStatuses(species, weightKg) {
    const data = this.speciesData.get(species);
    if (!data) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }
    const set = data.statusesByWeight.get(weightKg);
    if (!set) {
      throw new WeightNotFoundError(
        species,
        weightKg,
        this.listWeights(species)
      );
    }
    return [...set].sort();
  }
  /** List available statuses for a species with no weight dimension (e.g. rabbit). */
  listStatusesWithoutWeight(species) {
    const data = this.speciesData.get(species);
    if (!data) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }
    const statuses = /* @__PURE__ */ new Set();
    for (const [key, rec] of data.records) {
      if (rec.weightKg === void 0) {
        statuses.add(rec.statusId);
      }
    }
    if (statuses.size === 0) {
      throw new WeightNotFoundError(species, 0, []);
    }
    return [...statuses].sort();
  }
  /** Retrieve the exact requirements record for a species, weight, and status. */
  getRequirements(species, weightKg, statusId) {
    const data = this.speciesData.get(species);
    if (!data) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }
    if (weightKg === void 0) {
      const rec2 = [...data.records.values()].find(
        (r) => r.weightKg === void 0 && r.statusId === statusId
      );
      if (!rec2) {
        const available = [...data.records.values()].filter((r) => r.weightKg === void 0).map((r) => r.statusId);
        throw new StatusNotFoundError(species, void 0, statusId, available);
      }
      return this.toLookupResult(rec2);
    }
    const key = recordKey(weightKg, statusId);
    const rec = data.records.get(key);
    if (!rec) {
      const availableWeights = this.listWeights(species);
      if (!availableWeights.includes(weightKg)) {
        throw new WeightNotFoundError(species, weightKg, availableWeights);
      }
      const availableStatuses = data.statusesByWeight.get(weightKg) ?? /* @__PURE__ */ new Set();
      throw new StatusNotFoundError(species, weightKg, statusId, [
        ...availableStatuses
      ]);
    }
    return this.toLookupResult(rec);
  }
  /** Get all nutrient keys declared for a species (from unit map). */
  listDeclaredNutrients(species) {
    const data = this.speciesData.get(species);
    if (!data) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }
    return Object.keys(data.source.units).sort();
  }
  /** Validate that a nutrient key has a declared unit for the species. */
  validateNutrientUnit(species, nutrientKey) {
    const unitMap = this.unitMaps.get(species);
    if (!unitMap) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }
    assertDeclaredUnit(nutrientKey, species, unitMap);
  }
  /** Validate that a value is a finite number. */
  validateNumericValue(species, field, value) {
    assertFiniteNumber(value, species, field);
  }
  toLookupResult(rec) {
    return {
      species: rec.species,
      weightKg: rec.weightKg,
      statusId: rec.statusId,
      nutrients: rec.nutrients,
      source: rec.source
    };
  }
};
function createRequirementsProvider(speciesData) {
  const provider = new RequirementsProvider();
  for (const [species, raw] of Object.entries(speciesData)) {
    provider.register(species, raw);
  }
  return provider;
}

// calc/animal-status/registry.ts
var SpeciesResolverRegistry = class {
  resolvers = /* @__PURE__ */ new Map();
  /**
   * Register a species resolver.
   * Throws if the species is already registered (no silent replacement).
   */
  register(config) {
    if (this.resolvers.has(config.species)) {
      throw new Error(
        `Species resolver already registered for "${config.species}". Duplicate registration is not permitted.`
      );
    }
    this.resolvers.set(config.species, config);
  }
  /**
   * Retrieve a registered resolver by species.
   * Returns undefined when the species is not registered.
   */
  get(species) {
    return this.resolvers.get(species);
  }
  /**
   * Check whether a species has a registered resolver.
   */
  has(species) {
    return this.resolvers.has(species);
  }
  /**
   * List all registered species identifiers.
   */
  listSpecies() {
    return Array.from(this.resolvers.keys());
  }
};
var speciesResolverRegistry = new SpeciesResolverRegistry();

// calc/animal-status/types.ts
import { z } from "zod";
var MINIMUM_FORMULATION_AGE_MONTHS = 4;
var AnimalStatusErrorCode = {
  UNSUPPORTED_SPECIES: "UNSUPPORTED_SPECIES",
  UNREGISTERED_SPECIES: "UNREGISTERED_SPECIES",
  MISSING_DEFINITIONS: "MISSING_DEFINITIONS",
  MALFORMED_DEFINITIONS: "MALFORMED_DEFINITIONS",
  INVALID_PARAMETERS: "INVALID_PARAMETERS",
  MISSING_REQUIRED_PARAMETER: "MISSING_REQUIRED_PARAMETER",
  INSUFFICIENT_INFORMATION: "INSUFFICIENT_INFORMATION",
  INVALID_STATUS_RESULT: "INVALID_STATUS_RESULT",
  RESOLVER_ERROR: "RESOLVER_ERROR",
  AGE_BELOW_FORMULATION_MINIMUM: "AGE_BELOW_FORMULATION_MINIMUM"
};
var AnimalStatusError = class extends Error {
  code;
  species;
  field;
  parameterDetails;
  constructor({
    code,
    message,
    species,
    field,
    parameterDetails
  }) {
    super(message);
    this.name = "AnimalStatusError";
    this.code = code;
    this.species = species;
    this.field = field;
    this.parameterDetails = parameterDetails;
  }
};
var SharedInputSchema = z.object({
  species: z.string().min(1, "Species is required."),
  season: z.enum(["summer", "winter"]),
  weightKg: z.number().finite("Weight must be a finite number.").gt(0, "Weight must be greater than zero.")
});

// calc/animal-status/horse/schema.ts
import { z as z2 } from "zod";
var HorseAgeMonthsSchema = z2.number().finite("Age must be a finite number.").min(0, "Age cannot be negative.");
var HorseWorkIntensitySchema = z2.enum([
  "light",
  "moderate",
  "heavy",
  "very_heavy"
]);
var HorseMaintenanceLevelSchema = z2.enum([
  "minimum",
  "average",
  "high"
]);
var HorseProductionCategorySchema = z2.enum([
  "worker",
  "maintained",
  "breeder"
]);
var HorseSexSchema = z2.enum(["male", "female", "gelding"]);
var HorsePregnantMonthSchema = z2.number().int("Pregnancy month must be an integer.").min(1, "Pregnancy month must be between 1 and 11.").max(11, "Pregnancy month must be between 1 and 11.");
var HorseLactatingMonthSchema = z2.number().int("Lactation month must be an integer.").min(1, "Lactation month must be between 1 and 6.").max(6, "Lactation month must be between 1 and 6.");
var HorseBreedingStatusSchema = z2.enum([
  "breeding",
  "nonbreeding",
  "pregnant",
  "lactating"
]);
var HorsePregnancyMonthSchema = z2.number().int("Pregnancy month must be an integer.").min(1, "Pregnancy month must be between 1 and 11.").max(11, "Pregnancy month must be between 1 and 11.");
var HorseLactationMonthSchema = z2.number().int("Lactation month must be an integer.").min(1, "Lactation month must be between 1 and 6.").max(6, "Lactation month must be between 1 and 6.");
var HorseParameterSchema = z2.object({
  age: HorseAgeMonthsSchema.optional(),
  ageInMonths: HorseAgeMonthsSchema.optional(),
  working: z2.boolean().optional(),
  productionCategory: HorseProductionCategorySchema.optional(),
  workIntensity: HorseWorkIntensitySchema.optional(),
  maintenanceLevel: HorseMaintenanceLevelSchema.optional(),
  sex: HorseSexSchema.optional(),
  isBreeding: z2.boolean().optional(),
  pregnantMonth: HorsePregnantMonthSchema.optional(),
  lactatingMonth: HorseLactatingMonthSchema.optional(),
  breedingStatus: HorseBreedingStatusSchema.optional(),
  pregnancyMonth: HorsePregnancyMonthSchema.optional(),
  lactationMonth: HorseLactationMonthSchema.optional()
});

// ../feed-data-horse/requirements.json
var requirements_default = {
  "200": {
    adult_average: {
      ca: 8,
      cl: 16,
      cp: 252,
      de: 6.7,
      k: 10,
      lys: 10.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    adult_high: {
      ca: 8,
      cl: 16,
      cp: 288,
      de: 7.3,
      k: 10,
      lys: 12.4,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    adult_minimum: {
      ca: 8,
      cl: 16,
      cp: 216,
      de: 6.1,
      k: 10,
      lys: 9.3,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    growing_12m: {
      ca: 15.1,
      cl: 10.6,
      cp: 338,
      de: 7.5,
      k: 7,
      lys: 14.5,
      mg: 2.2,
      na: 2.8,
      p: 8.4,
      s: 4.8
    },
    growing_18m: {
      ca: 14.8,
      cl: 12.8,
      cp: 320,
      de: 7.7,
      k: 8.1,
      lys: 13.7,
      mg: 2.5,
      na: 3.2,
      p: 8.2,
      s: 5.8
    },
    growing_18m_light: {
      ca: 14.8,
      cl: 14.8,
      cp: 341,
      de: 8.8,
      k: 9.2,
      lys: 14.7,
      mg: 4.6,
      na: 4.4,
      p: 8.2,
      s: 5.8
    },
    growing_18m_moderate: {
      ca: 14.8,
      cl: 16.9,
      cp: 362,
      de: 10,
      k: 10.3,
      lys: 15.6,
      mg: 4.6,
      na: 5.6,
      p: 8.2,
      s: 5.8
    },
    growing_24m: {
      ca: 14.7,
      cl: 14.2,
      cp: 308,
      de: 7.5,
      k: 8.8,
      lys: 13.2,
      mg: 2.7,
      na: 3.5,
      p: 8.1,
      s: 6.4
    },
    growing_24m_heavy: {
      ca: 14.7,
      cl: 23.3,
      cp: 387,
      de: 11.2,
      k: 13.6,
      lys: 16.7,
      mg: 5.2,
      na: 8.8,
      p: 8.1,
      s: 6.4
    },
    growing_24m_light: {
      ca: 14.7,
      cl: 16.4,
      cp: 332,
      de: 8.7,
      k: 10,
      lys: 14.3,
      mg: 5.2,
      na: 4.8,
      p: 8.1,
      s: 6.4
    },
    growing_24m_moderate: {
      ca: 14.7,
      cl: 18.7,
      cp: 355,
      de: 9.9,
      k: 11.2,
      lys: 15.3,
      mg: 5.2,
      na: 6.2,
      p: 8.1,
      s: 6.4
    },
    growing_24m_very_heavy: {
      ca: 14.7,
      cl: 32.4,
      cp: 436,
      de: 13,
      k: 18.4,
      lys: 18.8,
      mg: 5.2,
      na: 14.1,
      p: 8.1,
      s: 6.4
    },
    growing_4m: {
      ca: 15.6,
      cl: 6.3,
      cp: 268,
      de: 5.3,
      k: 4.4,
      lys: 11.5,
      mg: 1.4,
      na: 1.7,
      p: 8.7,
      s: 2.5
    },
    growing_6m: {
      ca: 15.5,
      cl: 8,
      cp: 270,
      de: 6.2,
      k: 5.2,
      lys: 11.6,
      mg: 1.7,
      na: 2,
      p: 8.6,
      s: 3.2
    },
    lactating_1m: {
      ca: 23.6,
      cl: 18.2,
      cp: 614,
      de: 12.7,
      k: 19.1,
      lys: 33.9,
      mg: 4.5,
      na: 5.1,
      p: 15.3,
      s: 7.5
    },
    lactating_2m: {
      ca: 23.6,
      cl: 18.2,
      cp: 612,
      de: 12.7,
      k: 19.1,
      lys: 33.8,
      mg: 4.5,
      na: 5.1,
      p: 15.2,
      s: 7.5
    },
    lactating_3m: {
      ca: 22.4,
      cl: 18.2,
      cp: 587,
      de: 12.2,
      k: 18.4,
      lys: 32.1,
      mg: 4.3,
      na: 5,
      p: 14.4,
      s: 7.5
    },
    lactating_4m: {
      ca: 16.7,
      cl: 18.2,
      cp: 559,
      de: 11.8,
      k: 14.3,
      lys: 30.3,
      mg: 4.2,
      na: 4.8,
      p: 10.5,
      s: 7.5
    },
    lactating_5m: {
      ca: 15.8,
      cl: 18.2,
      cp: 532,
      de: 11.3,
      k: 13.9,
      lys: 28.5,
      mg: 4.1,
      na: 4.7,
      p: 9.9,
      s: 7.5
    },
    lactating_6m: {
      ca: 15,
      cl: 18.2,
      cp: 506,
      de: 10.9,
      k: 13.5,
      lys: 26.8,
      mg: 3.5,
      na: 4.6,
      p: 9.3,
      s: 7.5
    },
    pregnant_10m: {
      ca: 14.4,
      cl: 16.4,
      cp: 336,
      de: 8.1,
      k: 10.3,
      lys: 14.5,
      mg: 3.1,
      na: 4.4,
      p: 10.5,
      s: 6
    },
    pregnant_11m: {
      ca: 14.4,
      cl: 16.4,
      cp: 357,
      de: 8.6,
      k: 10.3,
      lys: 15.4,
      mg: 3.1,
      na: 4.4,
      p: 10.5,
      s: 6
    },
    pregnant_1m: {
      ca: 8,
      cl: 16,
      cp: 252,
      de: 6.7,
      k: 10,
      lys: 10.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_2m: {
      ca: 8,
      cl: 16,
      cp: 252,
      de: 6.7,
      k: 10,
      lys: 10.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_3m: {
      ca: 8,
      cl: 16,
      cp: 252,
      de: 6.7,
      k: 10,
      lys: 10.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_4m: {
      ca: 8,
      cl: 16,
      cp: 252,
      de: 6.7,
      k: 10,
      lys: 10.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_5m: {
      ca: 8,
      cl: 16,
      cp: 274,
      de: 6.8,
      k: 10,
      lys: 11.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_6m: {
      ca: 8,
      cl: 16,
      cp: 282,
      de: 7,
      k: 10,
      lys: 12.1,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_7m: {
      ca: 11.2,
      cl: 16,
      cp: 291,
      de: 7.2,
      k: 10,
      lys: 12.5,
      mg: 3,
      na: 4,
      p: 8,
      s: 6
    },
    pregnant_8m: {
      ca: 11.2,
      cl: 16,
      cp: 304,
      de: 7.4,
      k: 10,
      lys: 13.1,
      mg: 3,
      na: 4,
      p: 8,
      s: 6
    },
    pregnant_9m: {
      ca: 14.4,
      cl: 16.4,
      cp: 319,
      de: 7.7,
      k: 10.3,
      lys: 13.7,
      mg: 3.1,
      na: 4.4,
      p: 10.5,
      s: 6
    },
    stallions_breeding: {
      ca: 12,
      cl: 18.7,
      cp: 316,
      de: 8.7,
      k: 11.4,
      lys: 13.6,
      mg: 3.8,
      na: 5.6,
      p: 7.2,
      s: 6
    },
    stallions_nonbreeding: {
      ca: 8,
      cl: 16,
      cp: 288,
      de: 7.3,
      k: 10,
      lys: 12.4,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    working_heavy: {
      ca: 16,
      cl: 26.6,
      cp: 345,
      de: 10.7,
      k: 15.6,
      lys: 14.8,
      mg: 6,
      na: 10.2,
      p: 11.6,
      s: 7.5
    },
    working_light: {
      ca: 12,
      cl: 18.7,
      cp: 280,
      de: 8,
      k: 11.4,
      lys: 12,
      mg: 3.8,
      na: 5.6,
      p: 7.2,
      s: 6
    },
    working_moderate: {
      ca: 14,
      cl: 21.3,
      cp: 307,
      de: 9.3,
      k: 12.8,
      lys: 13.2,
      mg: 4.6,
      na: 7.1,
      p: 8.4,
      s: 6.8
    },
    working_very_heavy: {
      ca: 16,
      cl: 37.2,
      cp: 402,
      de: 13.8,
      k: 16.4,
      lys: 17.3,
      mg: 6,
      na: 16.4,
      p: 11.6,
      s: 7.5
    }
  },
  "400": {
    adult_average: {
      ca: 16,
      cl: 32,
      cp: 504,
      de: 13.3,
      k: 20,
      lys: 21.7,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    adult_high: {
      ca: 16,
      cl: 32,
      cp: 576,
      de: 14.5,
      k: 20,
      lys: 24.8,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    adult_minimum: {
      ca: 16,
      cl: 32,
      cp: 432,
      de: 12.1,
      k: 20,
      lys: 18.6,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    growing_12m: {
      ca: 30.1,
      cl: 21.2,
      cp: 677,
      de: 15,
      k: 13.9,
      lys: 29.1,
      mg: 4.3,
      na: 5.5,
      p: 16.7,
      s: 9.6
    },
    growing_18m: {
      ca: 29.6,
      cl: 25.6,
      cp: 639,
      de: 15.4,
      k: 16.2,
      lys: 27.5,
      mg: 4.9,
      na: 6.4,
      p: 16.5,
      s: 11.6
    },
    growing_18m_light: {
      ca: 29.6,
      cl: 29.7,
      cp: 682,
      de: 17.7,
      k: 18.4,
      lys: 29.3,
      mg: 9.3,
      na: 8.8,
      p: 16.5,
      s: 11.6
    },
    growing_18m_moderate: {
      ca: 29.6,
      cl: 33.8,
      cp: 725,
      de: 20,
      k: 20.5,
      lys: 31.2,
      mg: 9.3,
      na: 11.2,
      p: 16.5,
      s: 11.6
    },
    growing_24m: {
      ca: 29.3,
      cl: 28.3,
      cp: 616,
      de: 15,
      k: 17.6,
      lys: 26.5,
      mg: 5.3,
      na: 7,
      p: 16.3,
      s: 12.9
    },
    growing_24m_heavy: {
      ca: 29.3,
      cl: 46.5,
      cp: 775,
      de: 22.3,
      k: 27.2,
      lys: 33.3,
      mg: 10.3,
      na: 17.7,
      p: 16.3,
      s: 12.9
    },
    growing_24m_light: {
      ca: 29.3,
      cl: 32.9,
      cp: 663,
      de: 17.4,
      k: 20,
      lys: 28.5,
      mg: 10.3,
      na: 9.7,
      p: 16.3,
      s: 12.9
    },
    growing_24m_moderate: {
      ca: 29.3,
      cl: 37.4,
      cp: 710,
      de: 19.9,
      k: 22.4,
      lys: 30.6,
      mg: 10.3,
      na: 12.3,
      p: 16.3,
      s: 12.9
    },
    growing_24m_very_heavy: {
      ca: 29.3,
      cl: 64.7,
      cp: 873,
      de: 26,
      k: 36.8,
      lys: 37.5,
      mg: 10.3,
      na: 28.3,
      p: 16.3,
      s: 12.9
    },
    growing_4m: {
      ca: 31.3,
      cl: 12.5,
      cp: 535,
      de: 10.6,
      k: 8.8,
      lys: 23,
      mg: 2.9,
      na: 3.4,
      p: 17.4,
      s: 5.1
    },
    growing_6m: {
      ca: 30.9,
      cl: 16.1,
      cp: 541,
      de: 12.4,
      k: 10.4,
      lys: 23.3,
      mg: 3.3,
      na: 4,
      p: 17.2,
      s: 6.5
    },
    lactating_1m: {
      ca: 47.3,
      cl: 36.4,
      cp: 1228,
      de: 25.4,
      k: 38.3,
      lys: 67.8,
      mg: 8.9,
      na: 10.2,
      p: 30.6,
      s: 15
    },
    lactating_2m: {
      ca: 47.1,
      cl: 36.4,
      cp: 1224,
      de: 25.3,
      k: 38.1,
      lys: 67.5,
      mg: 8.9,
      na: 10.2,
      p: 30.5,
      s: 15
    },
    lactating_3m: {
      ca: 44.7,
      cl: 36.4,
      cp: 1174,
      de: 24.5,
      k: 36.7,
      lys: 64.2,
      mg: 8.7,
      na: 10,
      p: 28.8,
      s: 15
    },
    lactating_4m: {
      ca: 33.3,
      cl: 36.4,
      cp: 1118,
      de: 23.6,
      k: 28.7,
      lys: 60.5,
      mg: 8.4,
      na: 9.5,
      p: 20.9,
      s: 15
    },
    lactating_5m: {
      ca: 31.6,
      cl: 36.4,
      cp: 1064,
      de: 22.7,
      k: 27.8,
      lys: 57,
      mg: 8.2,
      na: 9.4,
      p: 19.7,
      s: 15
    },
    lactating_6m: {
      ca: 30,
      cl: 36.4,
      cp: 1012,
      de: 21.8,
      k: 27,
      lys: 53.5,
      mg: 7,
      na: 9.2,
      p: 18.6,
      s: 15
    },
    pregnant_10m: {
      ca: 28.8,
      cl: 32.8,
      cp: 673,
      de: 16.2,
      k: 20.7,
      lys: 28.9,
      mg: 6.1,
      na: 8.8,
      p: 21,
      s: 12
    },
    pregnant_11m: {
      ca: 28.8,
      cl: 32.8,
      cp: 714,
      de: 17.1,
      k: 20.7,
      lys: 30.7,
      mg: 6.1,
      na: 8.8,
      p: 21,
      s: 12
    },
    pregnant_1m: {
      ca: 16,
      cl: 32,
      cp: 504,
      de: 13.3,
      k: 20,
      lys: 21.7,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_2m: {
      ca: 16,
      cl: 32,
      cp: 504,
      de: 13.3,
      k: 20,
      lys: 21.7,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_3m: {
      ca: 16,
      cl: 32,
      cp: 504,
      de: 13.3,
      k: 20,
      lys: 21.7,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_4m: {
      ca: 16,
      cl: 32,
      cp: 504,
      de: 13.3,
      k: 20,
      lys: 21.7,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_5m: {
      ca: 16,
      cl: 32,
      cp: 548,
      de: 13.7,
      k: 20,
      lys: 23.6,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_6m: {
      ca: 16,
      cl: 32,
      cp: 563,
      de: 13.9,
      k: 20,
      lys: 24.2,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_7m: {
      ca: 22.4,
      cl: 32,
      cp: 583,
      de: 14.3,
      k: 20,
      lys: 25.1,
      mg: 6.1,
      na: 8,
      p: 16,
      s: 12
    },
    pregnant_8m: {
      ca: 22.4,
      cl: 32,
      cp: 607,
      de: 14.8,
      k: 20,
      lys: 26.1,
      mg: 6.1,
      na: 8,
      p: 16,
      s: 12
    },
    pregnant_9m: {
      ca: 28.8,
      cl: 32.8,
      cp: 637,
      de: 15.4,
      k: 20.7,
      lys: 27.4,
      mg: 6.1,
      na: 8.8,
      p: 21,
      s: 12
    },
    stallions_breeding: {
      ca: 24,
      cl: 37.3,
      cp: 631,
      de: 17.4,
      k: 22.8,
      lys: 27.1,
      mg: 7.6,
      na: 11.1,
      p: 14.4,
      s: 12
    },
    stallions_nonbreeding: {
      ca: 16,
      cl: 32,
      cp: 576,
      de: 14.5,
      k: 20,
      lys: 24.8,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    working_heavy: {
      ca: 32,
      cl: 53.2,
      cp: 689,
      de: 21.3,
      k: 31.2,
      lys: 29.6,
      mg: 12,
      na: 20.4,
      p: 23.2,
      s: 15
    },
    working_light: {
      ca: 24,
      cl: 37.3,
      cp: 559,
      de: 16,
      k: 22.8,
      lys: 24.1,
      mg: 7.6,
      na: 11.1,
      p: 14.4,
      s: 12
    },
    working_moderate: {
      ca: 28,
      cl: 42.6,
      cp: 614,
      de: 18.6,
      k: 25.6,
      lys: 26.4,
      mg: 9.2,
      na: 14.2,
      p: 16.8,
      s: 13.5
    },
    working_very_heavy: {
      ca: 32,
      cl: 74.4,
      cp: 804,
      de: 27.6,
      k: 42.4,
      lys: 34.6,
      mg: 12,
      na: 32.8,
      p: 23.2,
      s: 15
    }
  },
  "500": {
    adult_average: {
      ca: 20,
      cl: 40,
      cp: 630,
      de: 16.7,
      k: 25,
      lys: 27.1,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    adult_high: {
      ca: 20,
      cl: 40,
      cp: 720,
      de: 18.2,
      k: 25,
      lys: 31,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    adult_minimum: {
      ca: 20,
      cl: 40,
      cp: 540,
      de: 15.2,
      k: 25,
      lys: 23.2,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    growing_12m: {
      ca: 37.7,
      cl: 26.5,
      cp: 846,
      de: 18.8,
      k: 17.4,
      lys: 36.4,
      mg: 5.4,
      na: 6.9,
      p: 20.9,
      s: 12
    },
    growing_18m: {
      ca: 37,
      cl: 32,
      cp: 799,
      de: 19.2,
      k: 20.2,
      lys: 34.4,
      mg: 6.2,
      na: 8,
      p: 20.6,
      s: 14.5
    },
    growing_18m_light: {
      ca: 37,
      cl: 37.1,
      cp: 853,
      de: 22.1,
      k: 22.9,
      lys: 36.7,
      mg: 11.6,
      na: 11,
      p: 20.6,
      s: 14.5
    },
    growing_18m_moderate: {
      ca: 37,
      cl: 42.2,
      cp: 906,
      de: 25,
      k: 25.7,
      lys: 39,
      mg: 11.6,
      na: 14,
      p: 20.6,
      s: 14.5
    },
    growing_24m: {
      ca: 36.7,
      cl: 35.4,
      cp: 770,
      de: 18.7,
      k: 22,
      lys: 33.1,
      mg: 6.7,
      na: 8.8,
      p: 20.4,
      s: 16.1
    },
    growing_24m_heavy: {
      ca: 36.7,
      cl: 58.2,
      cp: 969,
      de: 27.9,
      k: 34,
      lys: 41.7,
      mg: 12.9,
      na: 22.1,
      p: 20.4,
      s: 16.1
    },
    growing_24m_light: {
      ca: 36.7,
      cl: 41.1,
      cp: 829,
      de: 21.8,
      k: 25,
      lys: 35.7,
      mg: 12.9,
      na: 12.1,
      p: 20.4,
      s: 16.1
    },
    growing_24m_moderate: {
      ca: 36.7,
      cl: 46.8,
      cp: 888,
      de: 24.8,
      k: 28,
      lys: 38.2,
      mg: 12.9,
      na: 15.4,
      p: 20.4,
      s: 16.1
    },
    growing_24m_very_heavy: {
      ca: 36.7,
      cl: 80.9,
      cp: 1091,
      de: 32.5,
      k: 46,
      lys: 46.9,
      mg: 12.9,
      na: 35.4,
      p: 20.4,
      s: 16.1
    },
    growing_4m: {
      ca: 39.1,
      cl: 15.7,
      cp: 669,
      de: 13.3,
      k: 10.9,
      lys: 28.8,
      mg: 3.6,
      na: 4.2,
      p: 21.7,
      s: 6.3
    },
    growing_6m: {
      ca: 38.6,
      cl: 20.1,
      cp: 676,
      de: 15.5,
      k: 13,
      lys: 29.1,
      mg: 4.1,
      na: 5,
      p: 21.5,
      s: 8.1
    },
    lactating_1m: {
      ca: 59.1,
      cl: 45.5,
      cp: 1535,
      de: 31.7,
      k: 47.8,
      lys: 84.8,
      mg: 11.2,
      na: 12.8,
      p: 38.3,
      s: 18.8
    },
    lactating_2m: {
      ca: 58.9,
      cl: 45.5,
      cp: 1530,
      de: 31.7,
      k: 47.7,
      lys: 84.4,
      mg: 11.1,
      na: 12.8,
      p: 38.1,
      s: 18.8
    },
    lactating_3m: {
      ca: 55.9,
      cl: 45.5,
      cp: 1468,
      de: 30.6,
      k: 45.9,
      lys: 80.3,
      mg: 10.9,
      na: 12.5,
      p: 36,
      s: 18.8
    },
    lactating_4m: {
      ca: 41.7,
      cl: 45.5,
      cp: 1398,
      de: 29.4,
      k: 35.8,
      lys: 75.7,
      mg: 10.5,
      na: 11.9,
      p: 26.2,
      s: 18.8
    },
    lactating_5m: {
      ca: 39.5,
      cl: 45.5,
      cp: 1330,
      de: 28.3,
      k: 34.8,
      lys: 71.2,
      mg: 10.2,
      na: 11.7,
      p: 24.7,
      s: 18.8
    },
    lactating_6m: {
      ca: 37.4,
      cl: 45.5,
      cp: 1265,
      de: 27.2,
      k: 33.7,
      lys: 66.9,
      mg: 8.7,
      na: 11.5,
      p: 23.2,
      s: 18.8
    },
    pregnant_10m: {
      ca: 36,
      cl: 41,
      cp: 841,
      de: 20.2,
      k: 25.9,
      lys: 36.2,
      mg: 7.7,
      na: 11,
      p: 26.3,
      s: 15
    },
    pregnant_11m: {
      ca: 36,
      cl: 41,
      cp: 893,
      de: 21.4,
      k: 25.9,
      lys: 38.4,
      mg: 7.7,
      na: 11,
      p: 26.3,
      s: 15
    },
    pregnant_1m: {
      ca: 20,
      cl: 40,
      cp: 630,
      de: 16.7,
      k: 25,
      lys: 27.1,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_2m: {
      ca: 20,
      cl: 40,
      cp: 630,
      de: 16.7,
      k: 25,
      lys: 27.1,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_3m: {
      ca: 20,
      cl: 40,
      cp: 630,
      de: 16.7,
      k: 25,
      lys: 27.1,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_4m: {
      ca: 20,
      cl: 40,
      cp: 630,
      de: 16.7,
      k: 25,
      lys: 27.1,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_5m: {
      ca: 20,
      cl: 40,
      cp: 685,
      de: 17.1,
      k: 25,
      lys: 29.5,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_6m: {
      ca: 20,
      cl: 40,
      cp: 704,
      de: 17.4,
      k: 25,
      lys: 30.3,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_7m: {
      ca: 28,
      cl: 40,
      cp: 729,
      de: 17.9,
      k: 25,
      lys: 31.3,
      mg: 7.6,
      na: 10,
      p: 20,
      s: 15
    },
    pregnant_8m: {
      ca: 28,
      cl: 40,
      cp: 759,
      de: 18.5,
      k: 25,
      lys: 32.7,
      mg: 7.6,
      na: 10,
      p: 20,
      s: 15
    },
    pregnant_9m: {
      ca: 36,
      cl: 41,
      cp: 797,
      de: 19.2,
      k: 25.9,
      lys: 34.3,
      mg: 7.7,
      na: 11,
      p: 26.3,
      s: 15
    },
    stallions_breeding: {
      ca: 30,
      cl: 46.6,
      cp: 789,
      de: 21.8,
      k: 28.5,
      lys: 33.9,
      mg: 9.5,
      na: 13.9,
      p: 18,
      s: 15
    },
    stallions_nonbreeding: {
      ca: 20,
      cl: 40,
      cp: 720,
      de: 18.2,
      k: 25,
      lys: 31,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    working_heavy: {
      ca: 40,
      cl: 66.5,
      cp: 862,
      de: 26.6,
      k: 39,
      lys: 37.1,
      mg: 15,
      na: 25.5,
      p: 29,
      s: 18.8
    },
    working_light: {
      ca: 30,
      cl: 46.6,
      cp: 699,
      de: 20,
      k: 28.5,
      lys: 30.1,
      mg: 9.5,
      na: 13.9,
      p: 18,
      s: 15
    },
    working_moderate: {
      ca: 35,
      cl: 53.3,
      cp: 768,
      de: 23.3,
      k: 32,
      lys: 33,
      mg: 11.5,
      na: 17.8,
      p: 21,
      s: 16.9
    },
    working_very_heavy: {
      ca: 40,
      cl: 93,
      cp: 1004,
      de: 34.5,
      k: 53,
      lys: 43.2,
      mg: 15,
      na: 41,
      p: 29,
      s: 18.8
    }
  },
  "600": {
    adult_average: {
      ca: 24,
      cl: 48,
      cp: 756,
      de: 20,
      k: 30,
      lys: 32.5,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    adult_high: {
      ca: 24,
      cl: 48,
      cp: 864,
      de: 21.8,
      k: 30,
      lys: 37.2,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    adult_minimum: {
      ca: 24,
      cl: 48,
      cp: 648,
      de: 18.2,
      k: 30,
      lys: 27.8,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    growing_12m: {
      ca: 45.2,
      cl: 31.8,
      cp: 1015,
      de: 22.6,
      k: 20.9,
      lys: 43.7,
      mg: 6.5,
      na: 8.3,
      p: 25.1,
      s: 14.4
    },
    growing_18m: {
      ca: 44.4,
      cl: 38.4,
      cp: 959,
      de: 23,
      k: 24.2,
      lys: 41.3,
      mg: 7.4,
      na: 9.6,
      p: 24.7,
      s: 17.4
    },
    growing_18m_light: {
      ca: 44.4,
      cl: 44.5,
      cp: 1024,
      de: 26.5,
      k: 27.5,
      lys: 44,
      mg: 13.9,
      na: 13.2,
      p: 24.7,
      s: 17.4
    },
    growing_18m_moderate: {
      ca: 44.4,
      cl: 50.6,
      cp: 1087,
      de: 30,
      k: 30.8,
      lys: 46.8,
      mg: 13.9,
      na: 16.8,
      p: 24.7,
      s: 17.4
    },
    growing_24m: {
      ca: 44,
      cl: 42.5,
      cp: 924,
      de: 22.4,
      k: 26.4,
      lys: 39.7,
      mg: 8,
      na: 10.6,
      p: 24.5,
      s: 19.3
    },
    growing_24m_heavy: {
      ca: 44,
      cl: 69.8,
      cp: 1163,
      de: 33.5,
      k: 40.8,
      lys: 50,
      mg: 15.5,
      na: 26.5,
      p: 24.5,
      s: 19.3
    },
    growing_24m_light: {
      ca: 44,
      cl: 49.3,
      cp: 995,
      de: 26.2,
      k: 30,
      lys: 42.8,
      mg: 15.5,
      na: 14.5,
      p: 24.5,
      s: 19.3
    },
    growing_24m_moderate: {
      ca: 44,
      cl: 56.2,
      cp: 1066,
      de: 29.8,
      k: 33.6,
      lys: 45.8,
      mg: 15.5,
      na: 18.5,
      p: 24.5,
      s: 19.3
    },
    growing_24m_very_heavy: {
      ca: 44,
      cl: 97.1,
      cp: 1309,
      de: 39,
      k: 55.2,
      lys: 56.3,
      mg: 15.5,
      na: 42.5,
      p: 24.5,
      s: 19.3
    },
    growing_4m: {
      ca: 46.9,
      cl: 18.8,
      cp: 803,
      de: 16,
      k: 13.1,
      lys: 34.6,
      mg: 4.3,
      na: 5,
      p: 26,
      s: 7.6
    },
    growing_6m: {
      ca: 46.3,
      cl: 24.1,
      cp: 811,
      de: 18.6,
      k: 15.6,
      lys: 34.9,
      mg: 4.9,
      na: 6,
      p: 25.8,
      s: 9.7
    },
    lactating_1m: {
      ca: 70.9,
      cl: 54.6,
      cp: 1842,
      de: 38,
      k: 57.4,
      lys: 101.8,
      mg: 13.4,
      na: 15.4,
      p: 46,
      s: 22.6
    },
    lactating_2m: {
      ca: 70.7,
      cl: 54.6,
      cp: 1836,
      de: 38,
      k: 57.2,
      lys: 101.3,
      mg: 13.3,
      na: 15.4,
      p: 45.7,
      s: 22.6
    },
    lactating_3m: {
      ca: 67.1,
      cl: 54.6,
      cp: 1762,
      de: 36.7,
      k: 55.1,
      lys: 96.4,
      mg: 13.1,
      na: 15,
      p: 43.2,
      s: 22.6
    },
    lactating_4m: {
      ca: 50,
      cl: 54.6,
      cp: 1678,
      de: 35.3,
      k: 43,
      lys: 90.8,
      mg: 12.6,
      na: 14.3,
      p: 31.4,
      s: 22.6
    },
    lactating_5m: {
      ca: 47.4,
      cl: 54.6,
      cp: 1596,
      de: 34,
      k: 41.8,
      lys: 85.4,
      mg: 12.2,
      na: 14,
      p: 29.6,
      s: 22.6
    },
    lactating_6m: {
      ca: 44.9,
      cl: 54.6,
      cp: 1518,
      de: 32.6,
      k: 40.4,
      lys: 80.3,
      mg: 10.4,
      na: 13.8,
      p: 27.8,
      s: 22.6
    },
    pregnant_10m: {
      ca: 43.2,
      cl: 49.2,
      cp: 1009,
      de: 24.2,
      k: 31.1,
      lys: 43.4,
      mg: 9.2,
      na: 13.2,
      p: 31.6,
      s: 18
    },
    pregnant_11m: {
      ca: 43.2,
      cl: 49.2,
      cp: 1072,
      de: 25.7,
      k: 31.1,
      lys: 46.1,
      mg: 9.2,
      na: 13.2,
      p: 31.6,
      s: 18
    },
    pregnant_1m: {
      ca: 24,
      cl: 48,
      cp: 756,
      de: 20,
      k: 30,
      lys: 32.5,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_2m: {
      ca: 24,
      cl: 48,
      cp: 756,
      de: 20,
      k: 30,
      lys: 32.5,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_3m: {
      ca: 24,
      cl: 48,
      cp: 756,
      de: 20,
      k: 30,
      lys: 32.5,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_4m: {
      ca: 24,
      cl: 48,
      cp: 756,
      de: 20,
      k: 30,
      lys: 32.5,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_5m: {
      ca: 24,
      cl: 48,
      cp: 822,
      de: 20.5,
      k: 30,
      lys: 35.4,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_6m: {
      ca: 24,
      cl: 48,
      cp: 845,
      de: 20.9,
      k: 30,
      lys: 36.4,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_7m: {
      ca: 33.6,
      cl: 48,
      cp: 875,
      de: 21.5,
      k: 30,
      lys: 37.6,
      mg: 9.1,
      na: 12,
      p: 24,
      s: 18
    },
    pregnant_8m: {
      ca: 33.6,
      cl: 48,
      cp: 911,
      de: 22.2,
      k: 30,
      lys: 39.2,
      mg: 9.1,
      na: 12,
      p: 24,
      s: 18
    },
    pregnant_9m: {
      ca: 43.2,
      cl: 49.2,
      cp: 956,
      de: 23,
      k: 31.1,
      lys: 41.2,
      mg: 9.2,
      na: 13.2,
      p: 31.6,
      s: 18
    },
    stallions_breeding: {
      ca: 36,
      cl: 55.9,
      cp: 947,
      de: 26.2,
      k: 34.2,
      lys: 40.7,
      mg: 11.4,
      na: 16.7,
      p: 21.6,
      s: 18
    },
    stallions_nonbreeding: {
      ca: 24,
      cl: 48,
      cp: 864,
      de: 21.8,
      k: 30,
      lys: 37.2,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    working_heavy: {
      ca: 48,
      cl: 79.8,
      cp: 1034,
      de: 31.9,
      k: 46.8,
      lys: 44.5,
      mg: 18,
      na: 30.6,
      p: 34.8,
      s: 22.6
    },
    working_light: {
      ca: 36,
      cl: 55.9,
      cp: 839,
      de: 24,
      k: 34.2,
      lys: 36.1,
      mg: 11.4,
      na: 16.7,
      p: 21.6,
      s: 18
    },
    working_moderate: {
      ca: 42,
      cl: 64,
      cp: 922,
      de: 28,
      k: 38.4,
      lys: 39.6,
      mg: 13.8,
      na: 21.4,
      p: 25.2,
      s: 20.3
    },
    working_very_heavy: {
      ca: 48,
      cl: 111.6,
      cp: 1205,
      de: 41.4,
      k: 63.6,
      lys: 51.8,
      mg: 18,
      na: 49.2,
      p: 34.8,
      s: 22.6
    }
  },
  "700": {
    adult_average: {
      ca: 28,
      cl: 56,
      cp: 882,
      de: 23.4,
      k: 35,
      lys: 37.9,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    adult_high: {
      ca: 28,
      cl: 56,
      cp: 1008,
      de: 25.5,
      k: 35,
      lys: 43.4,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    adult_minimum: {
      ca: 28,
      cl: 56,
      cp: 756,
      de: 21.3,
      k: 35,
      lys: 32.5,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    growing_12m: {
      ca: 52.7,
      cl: 37.1,
      cp: 1185,
      de: 26.3,
      k: 24.3,
      lys: 51,
      mg: 7.5,
      na: 9.6,
      p: 29.2,
      s: 16.8
    },
    growing_18m: {
      ca: 51.8,
      cl: 44.8,
      cp: 1118,
      de: 26.8,
      k: 28.4,
      lys: 48.1,
      mg: 8.6,
      na: 11.2,
      p: 28.9,
      s: 20.3
    },
    growing_18m_light: {
      ca: 51.8,
      cl: 51.9,
      cp: 1194,
      de: 30.9,
      k: 32.2,
      lys: 51.3,
      mg: 16.3,
      na: 15.4,
      p: 28.9,
      s: 20.3
    },
    growing_18m_moderate: {
      ca: 51.8,
      cl: 59.2,
      cp: 1269,
      de: 35,
      k: 35.9,
      lys: 54.6,
      mg: 16.3,
      na: 19.6,
      p: 28.9,
      s: 20.3
    },
    growing_24m: {
      ca: 51.3,
      cl: 49.5,
      cp: 1078,
      de: 26.2,
      k: 30.8,
      lys: 46.4,
      mg: 9.3,
      na: 12.3,
      p: 28.5,
      s: 22.6
    },
    growing_24m_heavy: {
      ca: 51.3,
      cl: 81.4,
      cp: 1356,
      de: 39,
      k: 47.6,
      lys: 58.3,
      mg: 18,
      na: 31,
      p: 28.5,
      s: 22.6
    },
    growing_24m_light: {
      ca: 51.3,
      cl: 57.6,
      cp: 1160,
      de: 30.5,
      k: 35,
      lys: 49.9,
      mg: 18,
      na: 16.9,
      p: 28.5,
      s: 22.6
    },
    growing_24m_moderate: {
      ca: 51.3,
      cl: 65.5,
      cp: 1243,
      de: 34.8,
      k: 39.2,
      lys: 53.6,
      mg: 18,
      na: 21.5,
      p: 28.5,
      s: 22.6
    },
    growing_24m_very_heavy: {
      ca: 51.3,
      cl: 113.2,
      cp: 1528,
      de: 45.5,
      k: 64.4,
      lys: 65.6,
      mg: 18,
      na: 49.5,
      p: 28.5,
      s: 22.6
    },
    growing_4m: {
      ca: 54.8,
      cl: 21.9,
      cp: 936,
      de: 18.6,
      k: 15.4,
      lys: 40.3,
      mg: 5.1,
      na: 6,
      p: 30.5,
      s: 8.9
    },
    growing_6m: {
      ca: 54.1,
      cl: 28.2,
      cp: 947,
      de: 21.7,
      k: 18.2,
      lys: 40.8,
      mg: 5.8,
      na: 7,
      p: 30.1,
      s: 11.4
    },
    lactating_1m: {
      ca: 82.8,
      cl: 63.7,
      cp: 2149,
      de: 44.4,
      k: 67,
      lys: 118.7,
      mg: 15.6,
      na: 17.9,
      p: 53.6,
      s: 26.3
    },
    lactating_2m: {
      ca: 82.4,
      cl: 63.7,
      cp: 2142,
      de: 44.3,
      k: 66.7,
      lys: 118.1,
      mg: 15.6,
      na: 17.9,
      p: 53.4,
      s: 26.3
    },
    lactating_3m: {
      ca: 78.2,
      cl: 63.7,
      cp: 2055,
      de: 42.9,
      k: 64.2,
      lys: 112.4,
      mg: 15.2,
      na: 17.5,
      p: 50.4,
      s: 26.3
    },
    lactating_4m: {
      ca: 58.3,
      cl: 63.7,
      cp: 1957,
      de: 41.3,
      k: 50.2,
      lys: 105.9,
      mg: 14.7,
      na: 16.6,
      p: 36.6,
      s: 26.3
    },
    lactating_5m: {
      ca: 55.3,
      cl: 63.7,
      cp: 1862,
      de: 39.7,
      k: 48.7,
      lys: 99.8,
      mg: 14.4,
      na: 16.5,
      p: 34.5,
      s: 26.3
    },
    lactating_6m: {
      ca: 52.5,
      cl: 63.7,
      cp: 1771,
      de: 38.2,
      k: 47.3,
      lys: 93.6,
      mg: 12.3,
      na: 16.1,
      p: 32.6,
      s: 26.3
    },
    pregnant_10m: {
      ca: 50.4,
      cl: 57.4,
      cp: 1177,
      de: 28.3,
      k: 36.2,
      lys: 50.6,
      mg: 10.7,
      na: 15.4,
      p: 36.8,
      s: 21
    },
    pregnant_11m: {
      ca: 50.4,
      cl: 57.4,
      cp: 1250,
      de: 30,
      k: 36.2,
      lys: 53.8,
      mg: 10.7,
      na: 15.4,
      p: 36.8,
      s: 21
    },
    pregnant_1m: {
      ca: 28,
      cl: 56,
      cp: 882,
      de: 23.4,
      k: 35,
      lys: 37.9,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_2m: {
      ca: 28,
      cl: 56,
      cp: 882,
      de: 23.4,
      k: 35,
      lys: 37.9,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_3m: {
      ca: 28,
      cl: 56,
      cp: 882,
      de: 23.4,
      k: 35,
      lys: 37.9,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_4m: {
      ca: 28,
      cl: 56,
      cp: 882,
      de: 23.4,
      k: 35,
      lys: 37.9,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_5m: {
      ca: 28,
      cl: 56,
      cp: 959,
      de: 23.9,
      k: 35,
      lys: 41.3,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_6m: {
      ca: 28,
      cl: 56,
      cp: 985,
      de: 24.4,
      k: 35,
      lys: 42.4,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_7m: {
      ca: 39.2,
      cl: 56,
      cp: 1021,
      de: 25.1,
      k: 35,
      lys: 43.9,
      mg: 10.7,
      na: 14,
      p: 28,
      s: 21
    },
    pregnant_8m: {
      ca: 39.2,
      cl: 56,
      cp: 1062,
      de: 25.9,
      k: 35,
      lys: 45.7,
      mg: 10.7,
      na: 14,
      p: 28,
      s: 21
    },
    pregnant_9m: {
      ca: 50.4,
      cl: 57.4,
      cp: 1115,
      de: 26.9,
      k: 36.2,
      lys: 48,
      mg: 10.7,
      na: 15.4,
      p: 36.8,
      s: 21
    },
    stallions_breeding: {
      ca: 42,
      cl: 65.2,
      cp: 1104,
      de: 30.5,
      k: 39.9,
      lys: 47.5,
      mg: 13.3,
      na: 19.5,
      p: 25.2,
      s: 21
    },
    stallions_nonbreeding: {
      ca: 28,
      cl: 56,
      cp: 1008,
      de: 25.5,
      k: 35,
      lys: 43.4,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    working_heavy: {
      ca: 56,
      cl: 93.1,
      cp: 1207,
      de: 37.2,
      k: 54.6,
      lys: 51.9,
      mg: 21,
      na: 35.7,
      p: 40.6,
      s: 26.3
    },
    working_light: {
      ca: 42,
      cl: 65.2,
      cp: 979,
      de: 28,
      k: 39.9,
      lys: 42.1,
      mg: 13.3,
      na: 19.5,
      p: 25.2,
      s: 21
    },
    working_moderate: {
      ca: 49,
      cl: 74.6,
      cp: 1075,
      de: 32.6,
      k: 44.8,
      lys: 46.2,
      mg: 16.1,
      na: 24.9,
      p: 29.4,
      s: 23.7
    },
    working_very_heavy: {
      ca: 56,
      cl: 130.2,
      cp: 1406,
      de: 48.3,
      k: 74.2,
      lys: 60.5,
      mg: 21,
      na: 57.4,
      p: 40.6,
      s: 26.3
    }
  },
  "800": {
    adult_average: {
      ca: 32,
      cl: 64,
      cp: 1008,
      de: 26.7,
      k: 40,
      lys: 43.4,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    adult_high: {
      ca: 32,
      cl: 64,
      cp: 1152,
      de: 29.1,
      k: 40,
      lys: 49.6,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    adult_minimum: {
      ca: 32,
      cl: 64,
      cp: 864,
      de: 24.3,
      k: 40,
      lys: 37.1,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    growing_12m: {
      ca: 60.3,
      cl: 42.4,
      cp: 1354,
      de: 30.1,
      k: 27.8,
      lys: 58.2,
      mg: 8.6,
      na: 11,
      p: 33.4,
      s: 19.2
    },
    growing_18m: {
      ca: 59.2,
      cl: 51.2,
      cp: 1278,
      de: 30.7,
      k: 32.3,
      lys: 55,
      mg: 9.9,
      na: 12.8,
      p: 33,
      s: 23.2
    },
    growing_18m_light: {
      ca: 59.2,
      cl: 59.4,
      cp: 1365,
      de: 35.4,
      k: 36.6,
      lys: 58.7,
      mg: 18.6,
      na: 17.6,
      p: 33,
      s: 23.2
    },
    growing_18m_moderate: {
      ca: 59.2,
      cl: 67.5,
      cp: 1450,
      de: 40,
      k: 41.1,
      lys: 62.4,
      mg: 18.6,
      na: 22.4,
      p: 33,
      s: 23.2
    },
    growing_24m: {
      ca: 58.7,
      cl: 56.6,
      cp: 1232,
      de: 29.9,
      k: 35.2,
      lys: 53,
      mg: 10.7,
      na: 14.1,
      p: 32.6,
      s: 25.8
    },
    growing_24m_heavy: {
      ca: 58.7,
      cl: 93,
      cp: 1550,
      de: 44.6,
      k: 54.4,
      lys: 66.7,
      mg: 20.6,
      na: 35.4,
      p: 32.6,
      s: 25.8
    },
    growing_24m_light: {
      ca: 58.7,
      cl: 65.8,
      cp: 1326,
      de: 34.9,
      k: 40,
      lys: 57.1,
      mg: 20.6,
      na: 19.4,
      p: 32.6,
      s: 25.8
    },
    growing_24m_moderate: {
      ca: 58.7,
      cl: 74.9,
      cp: 1421,
      de: 39.7,
      k: 44.8,
      lys: 61.1,
      mg: 20.6,
      na: 24.6,
      p: 32.6,
      s: 25.8
    },
    growing_24m_very_heavy: {
      ca: 58.7,
      cl: 129.4,
      cp: 1746,
      de: 52,
      k: 73.6,
      lys: 75,
      mg: 20.6,
      na: 56.6,
      p: 32.6,
      s: 25.8
    },
    growing_4m: {
      ca: 62.6,
      cl: 25.1,
      cp: 1070,
      de: 21.3,
      k: 17.4,
      lys: 46.1,
      mg: 5.8,
      na: 6.7,
      p: 34.7,
      s: 10.1
    },
    growing_6m: {
      ca: 61.8,
      cl: 32.2,
      cp: 1082,
      de: 24.8,
      k: 20.8,
      lys: 46.6,
      mg: 6.6,
      na: 8,
      p: 34.4,
      s: 13
    },
    lactating_1m: {
      ca: 94.6,
      cl: 72.8,
      cp: 2456,
      de: 50.7,
      k: 76.5,
      lys: 135.7,
      mg: 17.9,
      na: 20.5,
      p: 61.3,
      s: 30.1
    },
    lactating_2m: {
      ca: 94.2,
      cl: 72.8,
      cp: 2448,
      de: 50.7,
      k: 76.3,
      lys: 135,
      mg: 17.8,
      na: 20.5,
      p: 61,
      s: 30.1
    },
    lactating_3m: {
      ca: 89.4,
      cl: 72.8,
      cp: 2349,
      de: 49,
      k: 73.4,
      lys: 128.5,
      mg: 17.4,
      na: 20,
      p: 57.6,
      s: 30.1
    },
    lactating_4m: {
      ca: 66.7,
      cl: 72.8,
      cp: 2237,
      de: 47,
      k: 57.3,
      lys: 121.1,
      mg: 16.8,
      na: 19,
      p: 41.9,
      s: 30.1
    },
    lactating_5m: {
      ca: 63.2,
      cl: 72.8,
      cp: 2128,
      de: 45.3,
      k: 55.7,
      lys: 113.9,
      mg: 16.3,
      na: 18.7,
      p: 39.5,
      s: 30.1
    },
    lactating_6m: {
      ca: 59.8,
      cl: 72.8,
      cp: 2024,
      de: 43.5,
      k: 53.9,
      lys: 107,
      mg: 13.9,
      na: 18.4,
      p: 37.1,
      s: 30.1
    },
    pregnant_10m: {
      ca: 57.6,
      cl: 65.6,
      cp: 1346,
      de: 32.3,
      k: 41.4,
      lys: 57.9,
      mg: 12.3,
      na: 17.6,
      p: 42.1,
      s: 24
    },
    pregnant_11m: {
      ca: 57.6,
      cl: 65.6,
      cp: 1429,
      de: 34.2,
      k: 41.4,
      lys: 61.4,
      mg: 12.3,
      na: 17.6,
      p: 42.1,
      s: 24
    },
    pregnant_1m: {
      ca: 32,
      cl: 64,
      cp: 1008,
      de: 26.7,
      k: 40,
      lys: 43.4,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_2m: {
      ca: 32,
      cl: 64,
      cp: 1008,
      de: 26.7,
      k: 40,
      lys: 43.4,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_3m: {
      ca: 32,
      cl: 64,
      cp: 1008,
      de: 26.7,
      k: 40,
      lys: 43.4,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_4m: {
      ca: 32,
      cl: 64,
      cp: 1008,
      de: 26.7,
      k: 40,
      lys: 43.4,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_5m: {
      ca: 32,
      cl: 64,
      cp: 1096,
      de: 27.4,
      k: 40,
      lys: 47.2,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_6m: {
      ca: 32,
      cl: 64,
      cp: 1126,
      de: 27.8,
      k: 40,
      lys: 48.5,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_7m: {
      ca: 44.8,
      cl: 64,
      cp: 1166,
      de: 28.6,
      k: 40,
      lys: 50.1,
      mg: 12.2,
      na: 16,
      p: 32,
      s: 24
    },
    pregnant_8m: {
      ca: 44.8,
      cl: 64,
      cp: 1214,
      de: 29.6,
      k: 40,
      lys: 52.3,
      mg: 12.2,
      na: 16,
      p: 32,
      s: 24
    },
    pregnant_9m: {
      ca: 57.6,
      cl: 65.6,
      cp: 1275,
      de: 30.7,
      k: 41.4,
      lys: 54.9,
      mg: 12.3,
      na: 17.6,
      p: 42.1,
      s: 24
    },
    stallions_breeding: {
      ca: 48,
      cl: 74.6,
      cp: 1262,
      de: 34.9,
      k: 45.6,
      lys: 54.2,
      mg: 15.2,
      na: 22.2,
      p: 28.8,
      s: 24
    },
    stallions_nonbreeding: {
      ca: 32,
      cl: 64,
      cp: 1152,
      de: 29.1,
      k: 40,
      lys: 49.6,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    working_heavy: {
      ca: 64,
      cl: 106.4,
      cp: 1379,
      de: 42.6,
      k: 62.4,
      lys: 59.4,
      mg: 24,
      na: 40.8,
      p: 46.4,
      s: 30.1
    },
    working_light: {
      ca: 48,
      cl: 74.6,
      cp: 1118,
      de: 32,
      k: 45.6,
      lys: 48.2,
      mg: 15.2,
      na: 22.2,
      p: 28.8,
      s: 24
    },
    working_moderate: {
      ca: 56,
      cl: 85.3,
      cp: 1229,
      de: 37.3,
      k: 51.2,
      lys: 52.8,
      mg: 18.4,
      na: 28.5,
      p: 33.6,
      s: 27
    },
    working_very_heavy: {
      ca: 64,
      cl: 148.8,
      cp: 1606,
      de: 55.2,
      k: 84.8,
      lys: 69.1,
      mg: 24,
      na: 65.6,
      p: 46.4,
      s: 30.1
    }
  },
  "900": {
    adult_average: {
      ca: 36,
      cl: 72,
      cp: 1134,
      de: 30,
      k: 45,
      lys: 48.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    adult_high: {
      ca: 36,
      cl: 72,
      cp: 1296,
      de: 32.7,
      k: 45,
      lys: 55.7,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    adult_minimum: {
      ca: 36,
      cl: 72,
      cp: 972,
      de: 27.3,
      k: 45,
      lys: 41.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    lactating_1m: {
      ca: 106.4,
      cl: 81.9,
      cp: 2763,
      de: 54.4,
      k: 86.1,
      lys: 152.6,
      mg: 20.1,
      na: 23,
      p: 68.9,
      s: 33.8
    },
    lactating_2m: {
      ca: 106,
      cl: 81.9,
      cp: 2754,
      de: 54.3,
      k: 85.8,
      lys: 152,
      mg: 20.1,
      na: 23,
      p: 68.6,
      s: 33.8
    },
    lactating_3m: {
      ca: 100.6,
      cl: 81.9,
      cp: 2642,
      de: 52.4,
      k: 82.7,
      lys: 144.5,
      mg: 19.6,
      na: 22.6,
      p: 64.9,
      s: 33.8
    },
    lactating_4m: {
      ca: 75,
      cl: 81.9,
      cp: 2516,
      de: 50.3,
      k: 64.5,
      lys: 136.2,
      mg: 19,
      na: 21.4,
      p: 47.1,
      s: 33.8
    },
    lactating_5m: {
      ca: 71.1,
      cl: 81.9,
      cp: 2394,
      de: 48.3,
      k: 62.6,
      lys: 128.2,
      mg: 18.4,
      na: 21.1,
      p: 44.4,
      s: 33.8
    },
    lactating_6m: {
      ca: 67.4,
      cl: 81.9,
      cp: 2277,
      de: 46.3,
      k: 60.7,
      lys: 120.5,
      mg: 15.7,
      na: 20.7,
      p: 41.8,
      s: 33.8
    },
    pregnant_10m: {
      ca: 64.8,
      cl: 73.8,
      cp: 1514,
      de: 36.4,
      k: 46.5,
      lys: 65.1,
      mg: 13.8,
      na: 19.8,
      p: 47.3,
      s: 27
    },
    pregnant_11m: {
      ca: 64.8,
      cl: 73.8,
      cp: 1607,
      de: 38.5,
      k: 46.5,
      lys: 69.1,
      mg: 13.8,
      na: 19.8,
      p: 47.3,
      s: 27
    },
    pregnant_1m: {
      ca: 36,
      cl: 72,
      cp: 1134,
      de: 30,
      k: 45,
      lys: 48.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_2m: {
      ca: 36,
      cl: 72,
      cp: 1134,
      de: 30,
      k: 45,
      lys: 48.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_3m: {
      ca: 36,
      cl: 72,
      cp: 1134,
      de: 30,
      k: 45,
      lys: 48.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_4m: {
      ca: 36,
      cl: 72,
      cp: 1134,
      de: 30,
      k: 45,
      lys: 48.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_5m: {
      ca: 36,
      cl: 72,
      cp: 1233,
      de: 30.8,
      k: 45,
      lys: 53,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_6m: {
      ca: 36,
      cl: 72,
      cp: 1267,
      de: 31.4,
      k: 45,
      lys: 54.5,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_7m: {
      ca: 50.4,
      cl: 72,
      cp: 1311,
      de: 32.2,
      k: 45,
      lys: 56.4,
      mg: 13.7,
      na: 18,
      p: 36,
      s: 27
    },
    pregnant_8m: {
      ca: 50.4,
      cl: 72,
      cp: 1367,
      de: 33.3,
      k: 45,
      lys: 58.8,
      mg: 13.7,
      na: 18,
      p: 36,
      s: 27
    },
    pregnant_9m: {
      ca: 64.8,
      cl: 73.8,
      cp: 1434,
      de: 34.6,
      k: 46.5,
      lys: 61.7,
      mg: 13.8,
      na: 19.8,
      p: 47.3,
      s: 27
    },
    stallions_breeding: {
      ca: 54,
      cl: 83.9,
      cp: 1421,
      de: 39.2,
      k: 51.3,
      lys: 61.1,
      mg: 17.1,
      na: 25,
      p: 32.4,
      s: 27
    },
    stallions_nonbreeding: {
      ca: 36,
      cl: 72,
      cp: 1296,
      de: 32.7,
      k: 45,
      lys: 55.7,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    working_heavy: {
      ca: 72,
      cl: 119.7,
      cp: 1551,
      de: 48,
      k: 72,
      lys: 66.7,
      mg: 27,
      na: 45.9,
      p: 52.2,
      s: 33.8
    },
    working_light: {
      ca: 54,
      cl: 83.9,
      cp: 1259,
      de: 36,
      k: 51.3,
      lys: 54.1,
      mg: 17.1,
      na: 25,
      p: 32.4,
      s: 27
    },
    working_moderate: {
      ca: 63,
      cl: 95.9,
      cp: 1382,
      de: 42,
      k: 57.6,
      lys: 59.4,
      mg: 20.7,
      na: 32,
      p: 37.8,
      s: 30.4
    },
    working_very_heavy: {
      ca: 72,
      cl: 167.4,
      cp: 1808,
      de: 62.1,
      k: 95.4,
      lys: 77.7,
      mg: 27,
      na: 73.8,
      p: 52.2,
      s: 33.8
    }
  }
};

// calc/animal-status/horse/definitions.ts
function loadHorseStatusDefinitions() {
  const definitions = {};
  for (const [, statuses] of Object.entries(
    requirements_default
  )) {
    for (const [statusId, definition] of Object.entries(statuses)) {
      if (!(statusId in definitions)) {
        definitions[statusId] = definition;
      }
    }
  }
  return definitions;
}
var HORSE_STATUS_IDS = Object.keys(
  loadHorseStatusDefinitions()
);

// calc/workflow/trace/trace-context.ts
function generateId() {
  return crypto.randomUUID();
}
function createChildContext(parent, childWorkflowId, overrides) {
  const policy = {
    ...parent.recordingPolicy,
    ...overrides?.recordingPolicy ?? {}
  };
  return {
    traceId: parent.traceId,
    workflowId: childWorkflowId,
    executionId: overrides?.executionId ?? generateId(),
    parentExecutionId: parent.executionId,
    enabled: policy.enabled,
    recordingPolicy: policy,
    collector: parent.collector
  };
}
function redactValue(policy, key, value) {
  if (policy.redactFields.has(key)) {
    return "[REDACTED]";
  }
  if (policy.redactValues && !policy.allowScientificInputs) {
    return "[REDACTED]";
  }
  return value;
}
function isTracingEnabled(context) {
  return !!context && context.enabled === true;
}

// calc/workflow/trace/trace-provenance.ts
function recordProvenanceValue(options) {
  const { context } = options;
  if (!context.enabled) {
    return false;
  }
  const safeValue = redactValue(
    context.recordingPolicy,
    options.key ?? options.valueId,
    options.actualValue
  );
  const value = {
    valueId: options.valueId,
    actualValue: safeValue,
    type: options.type,
    unit: options.unit,
    provenance: options.provenance,
    producingStepId: options.producingStepId,
    consumingStepIds: options.consumingStepIds ? Array.from(options.consumingStepIds) : []
  };
  return context.collector.addValue(value);
}
function canonicalProvenance(fields) {
  return {
    category: "canonical",
    sourceName: fields.sourceName,
    sourcePath: fields.sourcePath,
    datasetId: fields.datasetId,
    provider: fields.provider,
    lookupKey: fields.lookupKey,
    field: fields.field,
    recordId: fields.recordId,
    species: fields.species,
    status: fields.status,
    unit: fields.unit
  };
}
function runtimeProvenance(fields) {
  return {
    category: "runtime",
    sourceName: fields.sourceName,
    sourcePath: fields.sourcePath,
    lookupKey: fields.lookupKey,
    field: fields.field,
    recordId: fields.recordId,
    species: fields.species,
    status: fields.status,
    unit: fields.unit
  };
}
function derivedProvenance(fields) {
  return {
    category: "derived",
    sourceName: fields.sourceName,
    sourcePath: fields.sourcePath,
    lookupKey: fields.lookupKey,
    field: fields.field,
    recordId: fields.recordId,
    species: fields.species,
    status: fields.status,
    unit: fields.unit
  };
}

// calc/workflow/trace/trace-calculation.ts
function recordCalculation(options) {
  const { context } = options;
  if (!context.enabled) {
    return false;
  }
  const operandsData = {};
  const operandUnitsData = {};
  const substitutedData = {};
  const operandValueIds = [];
  for (const [symbol, value] of options.operands) {
    const valueId = `calc:${options.formulaId}:operand:${symbol}`;
    operandsData[symbol] = value;
    if (options.operandUnits?.has(symbol)) {
      operandUnitsData[symbol] = options.operandUnits.get(symbol);
    }
    substitutedData[symbol] = redactValue(
      context.recordingPolicy,
      valueId,
      options.substitutedValues.get(symbol) ?? value
    );
    operandValueIds.push(valueId);
    context.collector.addValue({
      valueId,
      actualValue: redactValue(context.recordingPolicy, valueId, value),
      type: typeof value,
      unit: options.operandUnits?.get(symbol),
      provenance: {
        category: "runtime",
        sourceName: "domain-calculation-operand",
        field: symbol
      },
      producingStepId: options.stepId,
      consumingStepIds: [options.stepId].filter(Boolean)
    });
  }
  const intermediateResultsData = options.intermediateResults?.map((ir, idx) => {
    const valueId = `calc:${options.formulaId}:intermediate:${idx}`;
    context.collector.addValue({
      valueId,
      actualValue: redactValue(context.recordingPolicy, valueId, ir.result),
      type: typeof ir.result,
      unit: ir.unit,
      provenance: {
        category: "derived",
        sourceName: `calculation:${options.formulaId}`,
        field: ir.label
      },
      producingStepId: options.stepId,
      consumingStepIds: [options.stepId].filter(Boolean)
    });
    return {
      label: ir.label,
      expression: ir.expression,
      result: redactValue(context.recordingPolicy, valueId, ir.result),
      unit: ir.unit
    };
  });
  const finalValueId = `calc:${options.formulaId}:result`;
  context.collector.addValue({
    valueId: finalValueId,
    actualValue: redactValue(context.recordingPolicy, finalValueId, options.finalResult),
    type: typeof options.finalResult,
    unit: options.outputUnit,
    provenance: {
      category: "derived",
      sourceName: `calculation:${options.formulaId}`,
      field: "result"
    },
    producingStepId: options.stepId,
    consumingStepIds: [options.stepId].filter(Boolean)
  });
  const data = {
    formulaId: options.formulaId,
    expression: options.expression,
    operands: operandsData,
    operandUnits: operandUnitsData,
    substitutedValues: substitutedData,
    intermediateResults: intermediateResultsData ?? [],
    finalResult: redactValue(
      context.recordingPolicy,
      finalValueId,
      options.finalResult
    ),
    outputUnit: options.outputUnit
  };
  return context.collector.add({
    eventId: crypto.randomUUID(),
    traceId: context.traceId,
    executionId: context.executionId,
    parentExecutionId: context.parentExecutionId,
    stepId: options.stepId,
    sequence: context.collector.getEventCount(),
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    category: "calculation",
    type: "calculation.completed",
    status: "completed",
    data,
    values: [],
    lineage: []
  });
}

// calc/animal-status/horse/resolver.ts
function resolveGrowing(params, age) {
  let statusId;
  if (age <= 4) {
    statusId = "growing_4m";
  } else if (age <= 6) {
    statusId = "growing_6m";
  } else if (age <= 12) {
    statusId = "growing_12m";
  } else if (age <= 18) {
    if (params.workIntensity === void 0) {
      statusId = "growing_18m";
    } else if (params.workIntensity === "light") {
      statusId = "growing_18m_light";
    } else if (params.workIntensity === "moderate") {
      statusId = "growing_18m_moderate";
    } else {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: `Work intensity "${params.workIntensity}" is not applicable for growing animals aged 13-18 months. Only "light" and "moderate" are supported.`,
        field: "workIntensity"
      });
    }
  } else if (age === 24) {
    if (params.workIntensity !== void 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "workIntensity is not applicable for growing animals aged exactly 24 months.",
        field: "workIntensity"
      });
    }
    statusId = "growing_24m";
  } else {
    if (params.workIntensity === void 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
        message: "workIntensity is required to resolve growing status for animals aged 19-23 months, but cannot be derived from the six input fields.",
        field: "workIntensity",
        parameterDetails: {
          age,
          possibleStatuses: [
            "growing_24m",
            "growing_24m_light",
            "growing_24m_moderate",
            "growing_24m_heavy",
            "growing_24m_very_heavy"
          ]
        }
      });
    }
    switch (params.workIntensity) {
      case "light":
        statusId = "growing_24m_light";
        break;
      case "moderate":
        statusId = "growing_24m_moderate";
        break;
      case "heavy":
        statusId = "growing_24m_heavy";
        break;
      case "very_heavy":
        statusId = "growing_24m_very_heavy";
        break;
    }
  }
  return { statusId, metadata: { ageInMonths: age, pathway: "growing" } };
}
function resolveAdultWorker(params) {
  if (params.workIntensity === void 0) {
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
      message: "workIntensity is required when productionCategory is 'worker' but cannot be derived from the six input fields.",
      field: "workIntensity"
    });
  }
  return {
    statusId: `working_${params.workIntensity}`,
    metadata: { pathway: "working", workIntensity: params.workIntensity }
  };
}
function resolveAdultMaintained(params) {
  if (params.maintenanceLevel === void 0) {
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
      message: "maintenanceLevel is required when productionCategory is 'maintained' but cannot be derived from the six input fields.",
      field: "maintenanceLevel"
    });
  }
  return {
    statusId: `adult_${params.maintenanceLevel}`,
    metadata: {
      pathway: "maintained",
      maintenanceLevel: params.maintenanceLevel
    }
  };
}
function resolveAdultBreeder(params) {
  const { sex } = params;
  const breedingStatus = params.breedingStatus;
  const pregnancyMonth = params.pregnancyMonth ?? params.pregnantMonth;
  const lactationMonth = params.lactationMonth ?? params.lactatingMonth;
  let isBreeding = params.isBreeding;
  let pregMonth = pregnancyMonth;
  let lacMonth = lactationMonth;
  if (breedingStatus !== void 0) {
    if (breedingStatus === "breeding") {
      if (sex !== "male") {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message: "A female horse cannot receive a stallion breeding status.",
          field: "breedingStatus"
        });
      }
      isBreeding = true;
    } else if (breedingStatus === "nonbreeding") {
      if (sex !== "male") {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message: "A female horse cannot receive a stallion breeding status.",
          field: "breedingStatus"
        });
      }
      isBreeding = false;
    } else if (breedingStatus === "pregnant") {
      if (sex !== "female") {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message: "A male horse cannot be classified as pregnant or lactating.",
          field: "breedingStatus"
        });
      }
      if (pregnancyMonth === void 0) {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
          message: "pregnancyMonth is required when breedingStatus is pregnant but cannot be derived from the six input fields.",
          field: "pregnancyMonth"
        });
      }
      pregMonth = pregnancyMonth;
    } else if (breedingStatus === "lactating") {
      if (sex !== "female") {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message: "A male horse cannot be classified as pregnant or lactating.",
          field: "breedingStatus"
        });
      }
      if (lactationMonth === void 0) {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
          message: "lactationMonth is required when breedingStatus is lactating but cannot be derived from the six input fields.",
          field: "lactationMonth"
        });
      }
      lacMonth = lactationMonth;
    }
    if (params.isBreeding !== void 0 && params.isBreeding !== isBreeding) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "isBreeding conflicts with breedingStatus.",
        field: "isBreeding"
      });
    }
    if (params.pregnantMonth !== void 0 && params.pregnantMonth !== pregMonth) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "pregnantMonth conflicts with breedingStatus.",
        field: "pregnantMonth"
      });
    }
    if (params.lactatingMonth !== void 0 && params.lactatingMonth !== lacMonth) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "lactatingMonth conflicts with breedingStatus.",
        field: "lactatingMonth"
      });
    }
  }
  if (sex === "male") {
    if (isBreeding === void 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
        message: "isBreeding is required for male breeding animals but cannot be derived from the six input fields.",
        field: "isBreeding"
      });
    }
    const statusId = isBreeding ? "stallions_breeding" : "stallions_nonbreeding";
    return {
      statusId,
      metadata: {
        pathway: "breeder",
        sex: "male",
        isBreeding
      }
    };
  }
  if (sex === "female") {
    if (pregMonth !== void 0 && lacMonth !== void 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "Cannot be both pregnant and lactating at the same time.",
        field: "pregnantMonth",
        parameterDetails: { lactatingMonth: lacMonth }
      });
    }
    if (pregMonth !== void 0) {
      const statusId = `pregnant_${pregMonth}m`;
      return {
        statusId,
        metadata: {
          pathway: "breeder",
          sex: "female",
          pregnantMonth: pregMonth
        }
      };
    }
    if (lacMonth !== void 0) {
      const statusId = `lactating_${lacMonth}m`;
      return {
        statusId,
        metadata: {
          pathway: "breeder",
          sex: "female",
          lactatingMonth: lacMonth
        }
      };
    }
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
      message: "pregnantMonth or lactatingMonth is required for female breeding animals but cannot be derived from the six input fields.",
      field: "pregnantMonth"
    });
  }
  if (sex === "gelding") {
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
      message: "Geldings cannot be classified as breeders.",
      field: "sex"
    });
  }
  throw new AnimalStatusError({
    code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
    message: `Unknown sex: ${String(sex)}`,
    field: "sex"
  });
}
function validateCrossFieldConstraints(params) {
  const { ageInMonths, productionCategory } = params;
  if (ageInMonths === void 0) {
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INVALID_PARAMETERS,
      message: "ageInMonths is required.",
      field: "ageInMonths"
    });
  }
  if (ageInMonths <= 24) {
    const issues = [];
    const checkField = (field, value) => {
      if (value !== void 0) {
        issues.push({
          field,
          code: "INVALID_FIELD_FOR_GROWING_ANIMAL",
          message: `${field} is not applicable for growing animals (age <= 24 months).`
        });
      }
    };
    checkField("productionCategory", productionCategory);
    checkField("maintenanceLevel", params.maintenanceLevel);
    checkField("isBreeding", params.isBreeding);
    checkField("pregnantMonth", params.pregnantMonth);
    checkField("lactatingMonth", params.lactatingMonth);
    checkField("breedingStatus", params.breedingStatus);
    checkField("pregnancyMonth", params.pregnancyMonth);
    checkField("lactationMonth", params.lactationMonth);
    if (ageInMonths === 24 && params.workIntensity !== void 0) {
      issues.push({
        field: "workIntensity",
        code: "INVALID_FIELD_FOR_GROWING_ANIMAL",
        message: "workIntensity is not applicable for growing animals aged exactly 24 months."
      });
    }
    if (issues.length > 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "Adult-only fields supplied for a growing animal.",
        parameterDetails: { issues }
      });
    }
    return;
  }
  if (productionCategory === "worker") {
    const issues = [];
    const add = (field, message) => {
      issues.push({ field, code: "INVALID_FIELD_FOR_WORKER", message });
    };
    if (params.maintenanceLevel !== void 0) {
      add(
        "maintenanceLevel",
        "maintenanceLevel is not applicable when productionCategory is 'worker'."
      );
    }
    if (params.isBreeding !== void 0) {
      add(
        "isBreeding",
        "isBreeding is not applicable when productionCategory is 'worker'."
      );
    }
    if (params.pregnantMonth !== void 0) {
      add(
        "pregnantMonth",
        "pregnantMonth is not applicable when productionCategory is 'worker'."
      );
    }
    if (params.lactatingMonth !== void 0) {
      add(
        "lactatingMonth",
        "lactatingMonth is not applicable when productionCategory is 'worker'."
      );
    }
    if (params.breedingStatus !== void 0) {
      add(
        "breedingStatus",
        "breedingStatus is not applicable when productionCategory is 'worker'."
      );
    }
    if (params.pregnancyMonth !== void 0) {
      add(
        "pregnancyMonth",
        "pregnancyMonth is not applicable when productionCategory is 'worker'."
      );
    }
    if (params.lactationMonth !== void 0) {
      add(
        "lactationMonth",
        "lactationMonth is not applicable when productionCategory is 'worker'."
      );
    }
    if (issues.length > 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "Contradictory fields supplied for worker production category.",
        parameterDetails: { issues }
      });
    }
  }
  if (productionCategory === "maintained") {
    const issues = [];
    const add = (field, message) => {
      issues.push({ field, code: "INVALID_FIELD_FOR_MAINTAINED", message });
    };
    if (params.workIntensity !== void 0) {
      add(
        "workIntensity",
        "workIntensity is not applicable when productionCategory is 'maintained'."
      );
    }
    if (params.isBreeding !== void 0) {
      add(
        "isBreeding",
        "isBreeding is not applicable when productionCategory is 'maintained'."
      );
    }
    if (params.pregnantMonth !== void 0) {
      add(
        "pregnantMonth",
        "pregnantMonth is not applicable when productionCategory is 'maintained'."
      );
    }
    if (params.lactatingMonth !== void 0) {
      add(
        "lactatingMonth",
        "lactatingMonth is not applicable when productionCategory is 'maintained'."
      );
    }
    if (params.breedingStatus !== void 0) {
      add(
        "breedingStatus",
        "breedingStatus is not applicable when productionCategory is 'maintained'."
      );
    }
    if (params.pregnancyMonth !== void 0) {
      add(
        "pregnancyMonth",
        "pregnancyMonth is not applicable when productionCategory is 'maintained'."
      );
    }
    if (params.lactationMonth !== void 0) {
      add(
        "lactationMonth",
        "lactationMonth is not applicable when productionCategory is 'maintained'."
      );
    }
    if (issues.length > 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "Contradictory fields supplied for maintained production category.",
        parameterDetails: { issues }
      });
    }
  }
  if (productionCategory === "breeder") {
    const { sex } = params;
    const issues = [];
    const add = (field, code, message) => {
      issues.push({ field, code, message });
    };
    if (sex === "male") {
      if (params.pregnantMonth !== void 0) {
        add(
          "pregnantMonth",
          "INVALID_FIELD_FOR_MALE",
          "pregnantMonth is not applicable to male horses."
        );
      }
      if (params.lactatingMonth !== void 0) {
        add(
          "lactatingMonth",
          "INVALID_FIELD_FOR_MALE",
          "lactatingMonth is not applicable to male horses."
        );
      }
      if (params.pregnancyMonth !== void 0) {
        add(
          "pregnancyMonth",
          "INVALID_FIELD_FOR_MALE",
          "pregnancyMonth is not applicable to male horses."
        );
      }
      if (params.lactationMonth !== void 0) {
        add(
          "lactationMonth",
          "INVALID_FIELD_FOR_MALE",
          "lactationMonth is not applicable to male horses."
        );
      }
      if (params.breedingStatus !== void 0 && (params.breedingStatus === "pregnant" || params.breedingStatus === "lactating")) {
        add(
          "breedingStatus",
          "INVALID_FIELD_FOR_MALE",
          "breedingStatus pregnant or lactating is not applicable to male horses."
        );
      }
      if (params.workIntensity !== void 0) {
        add(
          "workIntensity",
          "INVALID_FIELD_FOR_BREEDER",
          "workIntensity is not applicable when productionCategory is 'breeder'."
        );
      }
      if (params.maintenanceLevel !== void 0) {
        add(
          "maintenanceLevel",
          "INVALID_FIELD_FOR_BREEDER",
          "maintenanceLevel is not applicable when productionCategory is 'breeder'."
        );
      }
    }
    if (sex === "female") {
      if (params.isBreeding !== void 0) {
        add(
          "isBreeding",
          "INVALID_FIELD_FOR_FEMALE",
          "isBreeding is not applicable to female horses."
        );
      }
      if (params.breedingStatus !== void 0 && (params.breedingStatus === "breeding" || params.breedingStatus === "nonbreeding")) {
        add(
          "breedingStatus",
          "INVALID_FIELD_FOR_FEMALE",
          "breedingStatus breeding or nonbreeding is not applicable to female horses."
        );
      }
      if (params.workIntensity !== void 0) {
        add(
          "workIntensity",
          "INVALID_FIELD_FOR_BREEDER",
          "workIntensity is not applicable when productionCategory is 'breeder'."
        );
      }
      if (params.maintenanceLevel !== void 0) {
        add(
          "maintenanceLevel",
          "INVALID_FIELD_FOR_BREEDER",
          "maintenanceLevel is not applicable when productionCategory is 'breeder'."
        );
      }
    }
    if (issues.length > 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "Contradictory fields supplied for breeder production category.",
        parameterDetails: { issues }
      });
    }
  }
}
function resolveHorseStatus(parameters, traceContext) {
  const normalizedParams = { ...parameters };
  if (normalizedParams.age !== void 0 && normalizedParams.ageInMonths === void 0) {
    normalizedParams.ageInMonths = normalizedParams.age;
    delete normalizedParams.age;
  }
  const parseResult = HorseParameterSchema.safeParse(normalizedParams);
  if (!parseResult.success) {
    const issues = parseResult.error.issues.map((issue) => ({
      field: issue.path.join("."),
      code: issue.code,
      message: issue.message
    }));
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
      message: "Horse parameter validation failed.",
      parameterDetails: { issues }
    });
  }
  const params = parseResult.data;
  if (typeof params.ageInMonths === "number" && params.ageInMonths > 24 && params.productionCategory === void 0 && params.working !== void 0) {
    params.productionCategory = params.working ? "worker" : "maintained";
  }
  validateCrossFieldConstraints(params);
  const { ageInMonths, productionCategory } = params;
  if (ageInMonths === void 0) {
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INVALID_PARAMETERS,
      message: "ageInMonths is required.",
      field: "ageInMonths"
    });
  }
  let resolution;
  if (ageInMonths <= 24) {
    resolution = resolveGrowing(params, ageInMonths);
  } else {
    if (productionCategory === void 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
        message: "Cannot determine production category from the six input fields. Provide productionCategory explicitly (worker/maintained/breeder).",
        field: "productionCategory"
      });
    }
    switch (productionCategory) {
      case "worker":
        resolution = resolveAdultWorker(params);
        break;
      case "maintained":
        resolution = resolveAdultMaintained(params);
        break;
      case "breeder":
        resolution = resolveAdultBreeder(params);
        break;
      default:
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message: `Unknown production category: ${String(productionCategory)}`,
          field: "productionCategory"
        });
    }
  }
  if (traceContext && isTracingEnabled(traceContext)) {
    const operands = /* @__PURE__ */ new Map([
      ["ageInMonths", params.ageInMonths],
      ["productionCategory", params.productionCategory],
      ["workIntensity", params.workIntensity],
      ["maintenanceLevel", params.maintenanceLevel],
      ["sex", params.sex],
      ["isBreeding", params.isBreeding],
      ["breedingStatus", params.breedingStatus],
      ["pregnantMonth", params.pregnantMonth],
      ["lactatingMonth", params.lactatingMonth],
      ["pregnancyMonth", params.pregnancyMonth],
      ["lactationMonth", params.lactationMonth]
    ]);
    recordCalculation({
      context: traceContext,
      stepId: "ANIMAL_STATUS-06",
      formulaId: "ANIMAL_STATUS-FORMULA-01",
      expression: "statusId = resolveHorseStatus(speciesParams)",
      operands,
      substitutedValues: operands,
      intermediateResults: [],
      finalResult: resolution.statusId,
      outputUnit: void 0,
      producingStepId: "ANIMAL_STATUS-06"
    });
  }
  return resolution;
}
var horseResolverConfig = {
  species: "horse",
  parameterSchema: HorseParameterSchema,
  requiredParameters: ["ageInMonths"],
  optionalParameters: [
    "productionCategory",
    "workIntensity",
    "maintenanceLevel",
    "sex",
    "isBreeding",
    "pregnantMonth",
    "lactatingMonth",
    "breedingStatus",
    "pregnancyMonth",
    "lactationMonth"
  ],
  resolveStatusId: resolveHorseStatus,
  loadDefinitions: loadHorseStatusDefinitions
};

// calc/animal-status/horse/index.ts
function registerHorseResolver() {
  speciesResolverRegistry.register(horseResolverConfig);
}

// calc/animal-status/engine.ts
function resolveAnimalStatus(input, traceContext) {
  const enabled = isTracingEnabled(traceContext);
  const rawInput = input;
  const species = typeof rawInput.species === "string" ? rawInput.species : void 0;
  const season = rawInput.season;
  const weightKg = rawInput.weightKg;
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "workflow",
      type: "workflow.started",
      status: "started",
      data: {
        workflowId: "ANIMAL_STATUS",
        title: "Animal Status Resolution",
        inputs: { species, season, weightKg }
      }
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "as:input:animal",
      actualValue: input,
      type: typeof input,
      key: "animalInput",
      provenance: runtimeProvenance({
        sourceName: "caller input",
        field: "AnimalStatusInput"
      }),
      producingStepId: "ANIMAL_STATUS-01"
    });
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-01",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-01",
        title: "Validate generic input structure",
        input: { species, season, weightKg }
      }
    });
  }
  const genericResult = SharedInputSchema.safeParse(input);
  if (!genericResult.success) {
    const issues = genericResult.error.issues.map((issue) => ({
      field: issue.path.join("."),
      code: issue.code,
      message: issue.message
    }));
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-01",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-01",
          validationIssues: issues
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.INVALID_PARAMETERS,
          message: "Generic input validation failed.",
          stepId: "ANIMAL_STATUS-01",
          executionId: traceContext.executionId,
          terminated: true,
          diagnosticContext: { issues }
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.INVALID_PARAMETERS,
      message: "Generic input validation failed.",
      parameterDetails: { issues }
    });
  }
  const validated = genericResult.data;
  const vSpecies = validated.species;
  const vSeason = validated.season;
  const vWeightKg = validated.weightKg;
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-01",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-01",
        output: "validated input",
        validatedInput: { species: vSpecies, season: vSeason, weightKg: vWeightKg }
      }
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-02",
        title: "Validate six-field contract fields",
        input: { age: rawInput.age, sex: rawInput.sex, working: rawInput.working }
      }
    });
  }
  const sixFieldIssues = [];
  const age = rawInput.age;
  const usingSixFieldContract = age !== void 0;
  if (usingSixFieldContract && (typeof age !== "number" || !Number.isFinite(age) || age < 0)) {
    sixFieldIssues.push({
      field: "age",
      code: "INVALID_AGE",
      message: "age must be a non-negative finite number."
    });
  }
  const sex = rawInput.sex;
  if (usingSixFieldContract && sex !== "male" && sex !== "female") {
    sixFieldIssues.push({
      field: "sex",
      code: "INVALID_SEX",
      message: 'sex must be "male" or "female".'
    });
  }
  const working = rawInput.working;
  if (usingSixFieldContract && typeof working !== "boolean") {
    sixFieldIssues.push({
      field: "working",
      code: "INVALID_WORKING",
      message: "working must be a boolean."
    });
  }
  if (sixFieldIssues.length > 0) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-02",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-02",
          validationIssues: sixFieldIssues
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.INVALID_PARAMETERS,
          message: "Six-field contract validation failed.",
          stepId: "ANIMAL_STATUS-02",
          executionId: traceContext.executionId,
          terminated: true,
          diagnosticContext: { issues: sixFieldIssues }
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.INVALID_PARAMETERS,
      message: "Six-field contract validation failed.",
      parameterDetails: { issues: sixFieldIssues }
    });
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-02",
        output: "species parameters extracted",
        speciesParams: { ...rawInput }
      }
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-03",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-03",
        title: "Lookup species registration",
        input: { species: vSpecies }
      }
    });
  }
  const resolver = speciesResolverRegistry.get(vSpecies);
  if (!resolver) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-03",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-03",
          species: vSpecies,
          registeredSpecies: speciesResolverRegistry.listSpecies()
        },
        error: {
          category: "lookup",
          code: AnimalStatusErrorCode.UNREGISTERED_SPECIES,
          message: `No resolver registered for species "${vSpecies}".`,
          stepId: "ANIMAL_STATUS-03",
          executionId: traceContext.executionId,
          terminated: true
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.UNREGISTERED_SPECIES,
      message: `No resolver registered for species "${vSpecies}".`,
      species: vSpecies
    });
  }
  if (enabled) {
    recordProvenanceValue({
      context: traceContext,
      valueId: "as:lookup:resolver",
      actualValue: { species: vSpecies, hasResolver: true },
      type: "object",
      key: "resolver",
      provenance: canonicalProvenance({
        sourceName: "speciesResolverRegistry",
        sourcePath: "packages/core/calc/animal-status/registry.ts",
        provider: "SpeciesResolverRegistry",
        lookupKey: vSpecies
      }),
      producingStepId: "ANIMAL_STATUS-03",
      consumingStepIds: ["ANIMAL_STATUS-04", "ANIMAL_STATUS-05"]
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-03",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-03",
        output: "species resolver",
        species: vSpecies
      }
    });
  }
  const speciesParams = {};
  for (const [key, value] of Object.entries(rawInput)) {
    if (key !== "species" && key !== "season" && key !== "weightKg") {
      speciesParams[key] = value;
    }
  }
  if (speciesParams.age !== void 0 && speciesParams.ageInMonths === void 0) {
    speciesParams.ageInMonths = speciesParams.age;
    delete speciesParams.age;
  }
  const ageInMonths = speciesParams.ageInMonths;
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-04",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-04",
        title: "Enforce minimum formulation age",
        input: { ageInMonths }
      }
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "as:input:ageInMonths",
      actualValue: ageInMonths,
      type: typeof ageInMonths,
      unit: "months",
      key: "ageInMonths",
      provenance: runtimeProvenance({
        sourceName: "species parameters (from caller input)",
        field: "ageInMonths",
        unit: "months"
      }),
      producingStepId: "ANIMAL_STATUS-04"
    });
  }
  if (typeof ageInMonths === "number" && Number.isFinite(ageInMonths) && ageInMonths >= 0 && ageInMonths < MINIMUM_FORMULATION_AGE_MONTHS) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-04",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.rejected",
        status: "rejected",
        data: {
          stepId: "ANIMAL_STATUS-04",
          receivedAgeInMonths: ageInMonths,
          minimumAgeInMonths: MINIMUM_FORMULATION_AGE_MONTHS,
          reason: "Animals younger than 4 months are not eligible for feed formulation."
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.AGE_BELOW_FORMULATION_MINIMUM,
          message: `Animal is younger than the minimum formulation age (${ageInMonths} months < ${MINIMUM_FORMULATION_AGE_MONTHS} months). Animals younger than 4 months are not eligible for feed formulation.`,
          stepId: "ANIMAL_STATUS-04",
          executionId: traceContext.executionId,
          terminated: true,
          parameterDetails: {
            receivedAgeInMonths: ageInMonths,
            minimumAgeInMonths: MINIMUM_FORMULATION_AGE_MONTHS,
            reason: "Animals younger than 4 months are not eligible for feed formulation."
          }
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.AGE_BELOW_FORMULATION_MINIMUM,
      message: `Animal is younger than the minimum formulation age (${ageInMonths} months < ${MINIMUM_FORMULATION_AGE_MONTHS} months). Animals younger than 4 months are not eligible for feed formulation.`,
      species: vSpecies,
      field: "ageInMonths",
      parameterDetails: {
        receivedAgeInMonths: ageInMonths,
        minimumAgeInMonths: MINIMUM_FORMULATION_AGE_MONTHS,
        reason: "Animals younger than 4 months are not eligible for feed formulation."
      }
    });
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-04",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-04",
        output: "age cleared",
        ageInMonths
      }
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-05",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-05",
        title: "Load authoritative definitions",
        input: { resolver: "loaded from registry" }
      }
    });
  }
  let definitions;
  try {
    definitions = resolver.loadDefinitions();
  } catch (error) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-05",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-05",
          species: vSpecies,
          error: String(error)
        },
        error: {
          category: "lookup",
          code: AnimalStatusErrorCode.MISSING_DEFINITIONS,
          message: `Failed to load authoritative definitions for species "${vSpecies}".`,
          stepId: "ANIMAL_STATUS-05",
          executionId: traceContext.executionId,
          terminated: true,
          parameterDetails: { error: String(error) }
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.MISSING_DEFINITIONS,
      message: `Failed to load authoritative definitions for species "${vSpecies}".`,
      species: vSpecies,
      parameterDetails: { error: String(error) }
    });
  }
  if (!definitions || typeof definitions !== "object" || Object.keys(definitions).length === 0) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-05",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-05",
          species: vSpecies,
          reason: "definitions empty or malformed"
        },
        error: {
          category: "lookup",
          code: AnimalStatusErrorCode.MALFORMED_DEFINITIONS,
          message: `Authoritative definitions for species "${vSpecies}" are empty or malformed.`,
          stepId: "ANIMAL_STATUS-05",
          executionId: traceContext.executionId,
          terminated: true
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.MALFORMED_DEFINITIONS,
      message: `Authoritative definitions for species "${vSpecies}" are empty or malformed.`,
      species: vSpecies
    });
  }
  if (enabled) {
    recordProvenanceValue({
      context: traceContext,
      valueId: "as:lookup:definitions",
      actualValue: {
        species: vSpecies,
        definitionCount: Object.keys(definitions).length,
        statusIds: Object.keys(definitions)
      },
      type: "object",
      key: "definitions",
      provenance: canonicalProvenance({
        sourceName: "Horse status definitions",
        sourcePath: "packages/core/calc/animal-status/horse/definitions.ts",
        provider: "loadHorseStatusDefinitions",
        datasetId: "HORSE_STATUS_IDS",
        species: "horse"
      }),
      producingStepId: "ANIMAL_STATUS-05",
      consumingStepIds: ["ANIMAL_STATUS-07"]
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-05",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-05",
        output: "authoritative definitions",
        definitionCount: Object.keys(definitions).length
      }
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-06",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-06",
        title: "Delegate to species resolver",
        input: { speciesParams }
      }
    });
  }
  const missingRequired = resolver.requiredParameters.filter(
    (p) => speciesParams[p] === void 0
  );
  if (missingRequired.length > 0) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-06",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-06",
          missing: missingRequired
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.MISSING_REQUIRED_PARAMETER,
          message: `Missing required parameter(s) for species "${vSpecies}": ${missingRequired.join(", ")}.`,
          stepId: "ANIMAL_STATUS-06",
          executionId: traceContext.executionId,
          terminated: true,
          parameterDetails: { missing: missingRequired }
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.MISSING_REQUIRED_PARAMETER,
      message: `Missing required parameter(s) for species "${vSpecies}": ${missingRequired.join(", ")}.`,
      species: vSpecies,
      field: missingRequired[0],
      parameterDetails: { missing: missingRequired }
    });
  }
  const paramResult = resolver.parameterSchema.safeParse(speciesParams);
  if (!paramResult.success) {
    const issues = paramResult.error.issues.map((issue) => ({
      field: issue.path.join("."),
      code: issue.code,
      message: issue.message
    }));
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-06",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-06",
          validationIssues: issues
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.INVALID_PARAMETERS,
          message: `Parameter validation failed for species "${vSpecies}".`,
          stepId: "ANIMAL_STATUS-06",
          executionId: traceContext.executionId,
          terminated: true,
          diagnosticContext: { issues }
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.INVALID_PARAMETERS,
      message: `Parameter validation failed for species "${vSpecies}".`,
      species: vSpecies,
      parameterDetails: { issues }
    });
  }
  const validatedParams = paramResult.data;
  let statusId;
  let metadata;
  try {
    const resolution = resolver.resolveStatusId(validatedParams, traceContext);
    statusId = resolution.statusId;
    metadata = resolution.metadata;
  } catch (error) {
    if (error instanceof AnimalStatusError) {
      if (enabled) {
        traceContext.collector.add({
          eventId: crypto.randomUUID(),
          traceId: traceContext.traceId,
          executionId: traceContext.executionId,
          parentExecutionId: traceContext.parentExecutionId,
          stepId: "ANIMAL_STATUS-06",
          sequence: traceContext.collector.getEventCount(),
          timestamp: (/* @__PURE__ */ new Date()).toISOString(),
          category: "step",
          type: "step.failed",
          status: "failed",
          data: {
            stepId: "ANIMAL_STATUS-06",
            species: vSpecies,
            errorCode: error.code,
            errorMessage: error.message,
            field: error.field,
            parameterDetails: error.parameterDetails
          },
          error: {
            category: "calculation",
            code: error.code,
            message: error.message,
            stepId: "ANIMAL_STATUS-06",
            executionId: traceContext.executionId,
            terminated: true,
            field: error.field,
            parameterDetails: error.parameterDetails
          }
        });
      }
      return buildError({
        code: error.code,
        message: error.message,
        species: error.species ?? vSpecies,
        field: error.field,
        parameterDetails: error.parameterDetails
      });
    }
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-06",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-06",
          species: vSpecies,
          error: String(error)
        },
        error: {
          category: "calculation",
          code: AnimalStatusErrorCode.RESOLVER_ERROR,
          message: `Species resolver for "${vSpecies}" threw an error: ${String(error)}`,
          stepId: "ANIMAL_STATUS-06",
          executionId: traceContext.executionId,
          terminated: true
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.RESOLVER_ERROR,
      message: `Species resolver for "${vSpecies}" threw an error: ${String(error)}`,
      species: vSpecies
    });
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-06",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-06",
        output: { statusId, metadata }
      }
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "as:result:statusId",
      actualValue: statusId,
      type: "string",
      key: "statusId",
      provenance: derivedProvenance({
        sourceName: `species resolver:${vSpecies}`,
        producingStepId: "ANIMAL_STATUS-06",
        field: "statusId",
        species: vSpecies
      }),
      producingStepId: "ANIMAL_STATUS-06",
      consumingStepIds: ["ANIMAL_STATUS-07"]
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-07",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-07",
        title: "Verify status and return result",
        input: { statusId, hasDefinitions: !!definitions }
      }
    });
  }
  if (!(statusId in definitions)) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-07",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-07",
          statusId,
          availableStatusIds: Object.keys(definitions)
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message: `Calculated status "${statusId}" is not present in authoritative definitions for species "${vSpecies}".`,
          stepId: "ANIMAL_STATUS-07",
          executionId: traceContext.executionId,
          terminated: true,
          parameterDetails: { calculatedStatusId: statusId }
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
      message: `Calculated status "${statusId}" is not present in authoritative definitions for species "${vSpecies}".`,
      species: vSpecies,
      field: "statusId",
      parameterDetails: { calculatedStatusId: statusId }
    });
  }
  const result = buildSuccess({
    species: vSpecies,
    statusId,
    statusDefinition: definitions[statusId],
    parametersUsed: validatedParams,
    metadata
  });
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-07",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-07",
        output: {
          success: true,
          species: vSpecies,
          statusId
        }
      }
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "as:output:result",
      actualValue: result,
      type: "object",
      key: "result",
      provenance: derivedProvenance({
        sourceName: "resolveAnimalStatus engine",
        producingStepId: "ANIMAL_STATUS-07",
        field: "result",
        species: vSpecies,
        status: statusId
      }),
      producingStepId: "ANIMAL_STATUS-07"
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "workflow",
      type: "workflow.completed",
      status: "completed",
      data: {
        workflowId: "ANIMAL_STATUS",
        output: { success: true, species: vSpecies, statusId }
      }
    });
  }
  return result;
}
function buildSuccess(data) {
  return {
    success: true,
    species: data.species,
    statusId: data.statusId,
    statusDefinition: data.statusDefinition,
    parametersUsed: data.parametersUsed,
    ...data.metadata ? { metadata: data.metadata } : {}
  };
}
function buildError(data) {
  return {
    success: false,
    code: data.code,
    message: data.message,
    ...data.species ? { species: data.species } : {},
    ...data.field ? { field: data.field } : {},
    ...data.parameterDetails ? { parameterDetails: data.parameterDetails } : {}
  };
}

// calc/animal-status/index.ts
registerHorseResolver();

// ../feed-data-horse/dist/index.js
var requirements = {
  "200": {
    "adult_average": {
      "ca": 8,
      "cl": 16,
      "cp": 252,
      "de": 6.7,
      "k": 10,
      "lys": 10.8,
      "mg": 3,
      "na": 4,
      "p": 5.6,
      "s": 6
    },
    "adult_high": {
      "ca": 8,
      "cl": 16,
      "cp": 288,
      "de": 7.3,
      "k": 10,
      "lys": 12.4,
      "mg": 3,
      "na": 4,
      "p": 5.6,
      "s": 6
    },
    "adult_minimum": {
      "ca": 8,
      "cl": 16,
      "cp": 216,
      "de": 6.1,
      "k": 10,
      "lys": 9.3,
      "mg": 3,
      "na": 4,
      "p": 5.6,
      "s": 6
    },
    "growing_12m": {
      "ca": 15.1,
      "cl": 10.6,
      "cp": 338,
      "de": 7.5,
      "k": 7,
      "lys": 14.5,
      "mg": 2.2,
      "na": 2.8,
      "p": 8.4,
      "s": 4.8
    },
    "growing_18m": {
      "ca": 14.8,
      "cl": 12.8,
      "cp": 320,
      "de": 7.7,
      "k": 8.1,
      "lys": 13.7,
      "mg": 2.5,
      "na": 3.2,
      "p": 8.2,
      "s": 5.8
    },
    "growing_18m_light": {
      "ca": 14.8,
      "cl": 14.8,
      "cp": 341,
      "de": 8.8,
      "k": 9.2,
      "lys": 14.7,
      "mg": 4.6,
      "na": 4.4,
      "p": 8.2,
      "s": 5.8
    },
    "growing_18m_moderate": {
      "ca": 14.8,
      "cl": 16.9,
      "cp": 362,
      "de": 10,
      "k": 10.3,
      "lys": 15.6,
      "mg": 4.6,
      "na": 5.6,
      "p": 8.2,
      "s": 5.8
    },
    "growing_24m": {
      "ca": 14.7,
      "cl": 14.2,
      "cp": 308,
      "de": 7.5,
      "k": 8.8,
      "lys": 13.2,
      "mg": 2.7,
      "na": 3.5,
      "p": 8.1,
      "s": 6.4
    },
    "growing_24m_heavy": {
      "ca": 14.7,
      "cl": 23.3,
      "cp": 387,
      "de": 11.2,
      "k": 13.6,
      "lys": 16.7,
      "mg": 5.2,
      "na": 8.8,
      "p": 8.1,
      "s": 6.4
    },
    "growing_24m_light": {
      "ca": 14.7,
      "cl": 16.4,
      "cp": 332,
      "de": 8.7,
      "k": 10,
      "lys": 14.3,
      "mg": 5.2,
      "na": 4.8,
      "p": 8.1,
      "s": 6.4
    },
    "growing_24m_moderate": {
      "ca": 14.7,
      "cl": 18.7,
      "cp": 355,
      "de": 9.9,
      "k": 11.2,
      "lys": 15.3,
      "mg": 5.2,
      "na": 6.2,
      "p": 8.1,
      "s": 6.4
    },
    "growing_24m_very_heavy": {
      "ca": 14.7,
      "cl": 32.4,
      "cp": 436,
      "de": 13,
      "k": 18.4,
      "lys": 18.8,
      "mg": 5.2,
      "na": 14.1,
      "p": 8.1,
      "s": 6.4
    },
    "growing_4m": {
      "ca": 15.6,
      "cl": 6.3,
      "cp": 268,
      "de": 5.3,
      "k": 4.4,
      "lys": 11.5,
      "mg": 1.4,
      "na": 1.7,
      "p": 8.7,
      "s": 2.5
    },
    "growing_6m": {
      "ca": 15.5,
      "cl": 8,
      "cp": 270,
      "de": 6.2,
      "k": 5.2,
      "lys": 11.6,
      "mg": 1.7,
      "na": 2,
      "p": 8.6,
      "s": 3.2
    },
    "lactating_1m": {
      "ca": 23.6,
      "cl": 18.2,
      "cp": 614,
      "de": 12.7,
      "k": 19.1,
      "lys": 33.9,
      "mg": 4.5,
      "na": 5.1,
      "p": 15.3,
      "s": 7.5
    },
    "lactating_2m": {
      "ca": 23.6,
      "cl": 18.2,
      "cp": 612,
      "de": 12.7,
      "k": 19.1,
      "lys": 33.8,
      "mg": 4.5,
      "na": 5.1,
      "p": 15.2,
      "s": 7.5
    },
    "lactating_3m": {
      "ca": 22.4,
      "cl": 18.2,
      "cp": 587,
      "de": 12.2,
      "k": 18.4,
      "lys": 32.1,
      "mg": 4.3,
      "na": 5,
      "p": 14.4,
      "s": 7.5
    },
    "lactating_4m": {
      "ca": 16.7,
      "cl": 18.2,
      "cp": 559,
      "de": 11.8,
      "k": 14.3,
      "lys": 30.3,
      "mg": 4.2,
      "na": 4.8,
      "p": 10.5,
      "s": 7.5
    },
    "lactating_5m": {
      "ca": 15.8,
      "cl": 18.2,
      "cp": 532,
      "de": 11.3,
      "k": 13.9,
      "lys": 28.5,
      "mg": 4.1,
      "na": 4.7,
      "p": 9.9,
      "s": 7.5
    },
    "lactating_6m": {
      "ca": 15,
      "cl": 18.2,
      "cp": 506,
      "de": 10.9,
      "k": 13.5,
      "lys": 26.8,
      "mg": 3.5,
      "na": 4.6,
      "p": 9.3,
      "s": 7.5
    },
    "pregnant_10m": {
      "ca": 14.4,
      "cl": 16.4,
      "cp": 336,
      "de": 8.1,
      "k": 10.3,
      "lys": 14.5,
      "mg": 3.1,
      "na": 4.4,
      "p": 10.5,
      "s": 6
    },
    "pregnant_11m": {
      "ca": 14.4,
      "cl": 16.4,
      "cp": 357,
      "de": 8.6,
      "k": 10.3,
      "lys": 15.4,
      "mg": 3.1,
      "na": 4.4,
      "p": 10.5,
      "s": 6
    },
    "pregnant_1m": {
      "ca": 8,
      "cl": 16,
      "cp": 252,
      "de": 6.7,
      "k": 10,
      "lys": 10.8,
      "mg": 3,
      "na": 4,
      "p": 5.6,
      "s": 6
    },
    "pregnant_2m": {
      "ca": 8,
      "cl": 16,
      "cp": 252,
      "de": 6.7,
      "k": 10,
      "lys": 10.8,
      "mg": 3,
      "na": 4,
      "p": 5.6,
      "s": 6
    },
    "pregnant_3m": {
      "ca": 8,
      "cl": 16,
      "cp": 252,
      "de": 6.7,
      "k": 10,
      "lys": 10.8,
      "mg": 3,
      "na": 4,
      "p": 5.6,
      "s": 6
    },
    "pregnant_4m": {
      "ca": 8,
      "cl": 16,
      "cp": 252,
      "de": 6.7,
      "k": 10,
      "lys": 10.8,
      "mg": 3,
      "na": 4,
      "p": 5.6,
      "s": 6
    },
    "pregnant_5m": {
      "ca": 8,
      "cl": 16,
      "cp": 274,
      "de": 6.8,
      "k": 10,
      "lys": 11.8,
      "mg": 3,
      "na": 4,
      "p": 5.6,
      "s": 6
    },
    "pregnant_6m": {
      "ca": 8,
      "cl": 16,
      "cp": 282,
      "de": 7,
      "k": 10,
      "lys": 12.1,
      "mg": 3,
      "na": 4,
      "p": 5.6,
      "s": 6
    },
    "pregnant_7m": {
      "ca": 11.2,
      "cl": 16,
      "cp": 291,
      "de": 7.2,
      "k": 10,
      "lys": 12.5,
      "mg": 3,
      "na": 4,
      "p": 8,
      "s": 6
    },
    "pregnant_8m": {
      "ca": 11.2,
      "cl": 16,
      "cp": 304,
      "de": 7.4,
      "k": 10,
      "lys": 13.1,
      "mg": 3,
      "na": 4,
      "p": 8,
      "s": 6
    },
    "pregnant_9m": {
      "ca": 14.4,
      "cl": 16.4,
      "cp": 319,
      "de": 7.7,
      "k": 10.3,
      "lys": 13.7,
      "mg": 3.1,
      "na": 4.4,
      "p": 10.5,
      "s": 6
    },
    "stallions_breeding": {
      "ca": 12,
      "cl": 18.7,
      "cp": 316,
      "de": 8.7,
      "k": 11.4,
      "lys": 13.6,
      "mg": 3.8,
      "na": 5.6,
      "p": 7.2,
      "s": 6
    },
    "stallions_nonbreeding": {
      "ca": 8,
      "cl": 16,
      "cp": 288,
      "de": 7.3,
      "k": 10,
      "lys": 12.4,
      "mg": 3,
      "na": 4,
      "p": 5.6,
      "s": 6
    },
    "working_heavy": {
      "ca": 16,
      "cl": 26.6,
      "cp": 345,
      "de": 10.7,
      "k": 15.6,
      "lys": 14.8,
      "mg": 6,
      "na": 10.2,
      "p": 11.6,
      "s": 7.5
    },
    "working_light": {
      "ca": 12,
      "cl": 18.7,
      "cp": 280,
      "de": 8,
      "k": 11.4,
      "lys": 12,
      "mg": 3.8,
      "na": 5.6,
      "p": 7.2,
      "s": 6
    },
    "working_moderate": {
      "ca": 14,
      "cl": 21.3,
      "cp": 307,
      "de": 9.3,
      "k": 12.8,
      "lys": 13.2,
      "mg": 4.6,
      "na": 7.1,
      "p": 8.4,
      "s": 6.8
    },
    "working_very_heavy": {
      "ca": 16,
      "cl": 37.2,
      "cp": 402,
      "de": 13.8,
      "k": 16.4,
      "lys": 17.3,
      "mg": 6,
      "na": 16.4,
      "p": 11.6,
      "s": 7.5
    }
  },
  "400": {
    "adult_average": {
      "ca": 16,
      "cl": 32,
      "cp": 504,
      "de": 13.3,
      "k": 20,
      "lys": 21.7,
      "mg": 6,
      "na": 8,
      "p": 11.2,
      "s": 12
    },
    "adult_high": {
      "ca": 16,
      "cl": 32,
      "cp": 576,
      "de": 14.5,
      "k": 20,
      "lys": 24.8,
      "mg": 6,
      "na": 8,
      "p": 11.2,
      "s": 12
    },
    "adult_minimum": {
      "ca": 16,
      "cl": 32,
      "cp": 432,
      "de": 12.1,
      "k": 20,
      "lys": 18.6,
      "mg": 6,
      "na": 8,
      "p": 11.2,
      "s": 12
    },
    "growing_12m": {
      "ca": 30.1,
      "cl": 21.2,
      "cp": 677,
      "de": 15,
      "k": 13.9,
      "lys": 29.1,
      "mg": 4.3,
      "na": 5.5,
      "p": 16.7,
      "s": 9.6
    },
    "growing_18m": {
      "ca": 29.6,
      "cl": 25.6,
      "cp": 639,
      "de": 15.4,
      "k": 16.2,
      "lys": 27.5,
      "mg": 4.9,
      "na": 6.4,
      "p": 16.5,
      "s": 11.6
    },
    "growing_18m_light": {
      "ca": 29.6,
      "cl": 29.7,
      "cp": 682,
      "de": 17.7,
      "k": 18.4,
      "lys": 29.3,
      "mg": 9.3,
      "na": 8.8,
      "p": 16.5,
      "s": 11.6
    },
    "growing_18m_moderate": {
      "ca": 29.6,
      "cl": 33.8,
      "cp": 725,
      "de": 20,
      "k": 20.5,
      "lys": 31.2,
      "mg": 9.3,
      "na": 11.2,
      "p": 16.5,
      "s": 11.6
    },
    "growing_24m": {
      "ca": 29.3,
      "cl": 28.3,
      "cp": 616,
      "de": 15,
      "k": 17.6,
      "lys": 26.5,
      "mg": 5.3,
      "na": 7,
      "p": 16.3,
      "s": 12.9
    },
    "growing_24m_heavy": {
      "ca": 29.3,
      "cl": 46.5,
      "cp": 775,
      "de": 22.3,
      "k": 27.2,
      "lys": 33.3,
      "mg": 10.3,
      "na": 17.7,
      "p": 16.3,
      "s": 12.9
    },
    "growing_24m_light": {
      "ca": 29.3,
      "cl": 32.9,
      "cp": 663,
      "de": 17.4,
      "k": 20,
      "lys": 28.5,
      "mg": 10.3,
      "na": 9.7,
      "p": 16.3,
      "s": 12.9
    },
    "growing_24m_moderate": {
      "ca": 29.3,
      "cl": 37.4,
      "cp": 710,
      "de": 19.9,
      "k": 22.4,
      "lys": 30.6,
      "mg": 10.3,
      "na": 12.3,
      "p": 16.3,
      "s": 12.9
    },
    "growing_24m_very_heavy": {
      "ca": 29.3,
      "cl": 64.7,
      "cp": 873,
      "de": 26,
      "k": 36.8,
      "lys": 37.5,
      "mg": 10.3,
      "na": 28.3,
      "p": 16.3,
      "s": 12.9
    },
    "growing_4m": {
      "ca": 31.3,
      "cl": 12.5,
      "cp": 535,
      "de": 10.6,
      "k": 8.8,
      "lys": 23,
      "mg": 2.9,
      "na": 3.4,
      "p": 17.4,
      "s": 5.1
    },
    "growing_6m": {
      "ca": 30.9,
      "cl": 16.1,
      "cp": 541,
      "de": 12.4,
      "k": 10.4,
      "lys": 23.3,
      "mg": 3.3,
      "na": 4,
      "p": 17.2,
      "s": 6.5
    },
    "lactating_1m": {
      "ca": 47.3,
      "cl": 36.4,
      "cp": 1228,
      "de": 25.4,
      "k": 38.3,
      "lys": 67.8,
      "mg": 8.9,
      "na": 10.2,
      "p": 30.6,
      "s": 15
    },
    "lactating_2m": {
      "ca": 47.1,
      "cl": 36.4,
      "cp": 1224,
      "de": 25.3,
      "k": 38.1,
      "lys": 67.5,
      "mg": 8.9,
      "na": 10.2,
      "p": 30.5,
      "s": 15
    },
    "lactating_3m": {
      "ca": 44.7,
      "cl": 36.4,
      "cp": 1174,
      "de": 24.5,
      "k": 36.7,
      "lys": 64.2,
      "mg": 8.7,
      "na": 10,
      "p": 28.8,
      "s": 15
    },
    "lactating_4m": {
      "ca": 33.3,
      "cl": 36.4,
      "cp": 1118,
      "de": 23.6,
      "k": 28.7,
      "lys": 60.5,
      "mg": 8.4,
      "na": 9.5,
      "p": 20.9,
      "s": 15
    },
    "lactating_5m": {
      "ca": 31.6,
      "cl": 36.4,
      "cp": 1064,
      "de": 22.7,
      "k": 27.8,
      "lys": 57,
      "mg": 8.2,
      "na": 9.4,
      "p": 19.7,
      "s": 15
    },
    "lactating_6m": {
      "ca": 30,
      "cl": 36.4,
      "cp": 1012,
      "de": 21.8,
      "k": 27,
      "lys": 53.5,
      "mg": 7,
      "na": 9.2,
      "p": 18.6,
      "s": 15
    },
    "pregnant_10m": {
      "ca": 28.8,
      "cl": 32.8,
      "cp": 673,
      "de": 16.2,
      "k": 20.7,
      "lys": 28.9,
      "mg": 6.1,
      "na": 8.8,
      "p": 21,
      "s": 12
    },
    "pregnant_11m": {
      "ca": 28.8,
      "cl": 32.8,
      "cp": 714,
      "de": 17.1,
      "k": 20.7,
      "lys": 30.7,
      "mg": 6.1,
      "na": 8.8,
      "p": 21,
      "s": 12
    },
    "pregnant_1m": {
      "ca": 16,
      "cl": 32,
      "cp": 504,
      "de": 13.3,
      "k": 20,
      "lys": 21.7,
      "mg": 6,
      "na": 8,
      "p": 11.2,
      "s": 12
    },
    "pregnant_2m": {
      "ca": 16,
      "cl": 32,
      "cp": 504,
      "de": 13.3,
      "k": 20,
      "lys": 21.7,
      "mg": 6,
      "na": 8,
      "p": 11.2,
      "s": 12
    },
    "pregnant_3m": {
      "ca": 16,
      "cl": 32,
      "cp": 504,
      "de": 13.3,
      "k": 20,
      "lys": 21.7,
      "mg": 6,
      "na": 8,
      "p": 11.2,
      "s": 12
    },
    "pregnant_4m": {
      "ca": 16,
      "cl": 32,
      "cp": 504,
      "de": 13.3,
      "k": 20,
      "lys": 21.7,
      "mg": 6,
      "na": 8,
      "p": 11.2,
      "s": 12
    },
    "pregnant_5m": {
      "ca": 16,
      "cl": 32,
      "cp": 548,
      "de": 13.7,
      "k": 20,
      "lys": 23.6,
      "mg": 6,
      "na": 8,
      "p": 11.2,
      "s": 12
    },
    "pregnant_6m": {
      "ca": 16,
      "cl": 32,
      "cp": 563,
      "de": 13.9,
      "k": 20,
      "lys": 24.2,
      "mg": 6,
      "na": 8,
      "p": 11.2,
      "s": 12
    },
    "pregnant_7m": {
      "ca": 22.4,
      "cl": 32,
      "cp": 583,
      "de": 14.3,
      "k": 20,
      "lys": 25.1,
      "mg": 6.1,
      "na": 8,
      "p": 16,
      "s": 12
    },
    "pregnant_8m": {
      "ca": 22.4,
      "cl": 32,
      "cp": 607,
      "de": 14.8,
      "k": 20,
      "lys": 26.1,
      "mg": 6.1,
      "na": 8,
      "p": 16,
      "s": 12
    },
    "pregnant_9m": {
      "ca": 28.8,
      "cl": 32.8,
      "cp": 637,
      "de": 15.4,
      "k": 20.7,
      "lys": 27.4,
      "mg": 6.1,
      "na": 8.8,
      "p": 21,
      "s": 12
    },
    "stallions_breeding": {
      "ca": 24,
      "cl": 37.3,
      "cp": 631,
      "de": 17.4,
      "k": 22.8,
      "lys": 27.1,
      "mg": 7.6,
      "na": 11.1,
      "p": 14.4,
      "s": 12
    },
    "stallions_nonbreeding": {
      "ca": 16,
      "cl": 32,
      "cp": 576,
      "de": 14.5,
      "k": 20,
      "lys": 24.8,
      "mg": 6,
      "na": 8,
      "p": 11.2,
      "s": 12
    },
    "working_heavy": {
      "ca": 32,
      "cl": 53.2,
      "cp": 689,
      "de": 21.3,
      "k": 31.2,
      "lys": 29.6,
      "mg": 12,
      "na": 20.4,
      "p": 23.2,
      "s": 15
    },
    "working_light": {
      "ca": 24,
      "cl": 37.3,
      "cp": 559,
      "de": 16,
      "k": 22.8,
      "lys": 24.1,
      "mg": 7.6,
      "na": 11.1,
      "p": 14.4,
      "s": 12
    },
    "working_moderate": {
      "ca": 28,
      "cl": 42.6,
      "cp": 614,
      "de": 18.6,
      "k": 25.6,
      "lys": 26.4,
      "mg": 9.2,
      "na": 14.2,
      "p": 16.8,
      "s": 13.5
    },
    "working_very_heavy": {
      "ca": 32,
      "cl": 74.4,
      "cp": 804,
      "de": 27.6,
      "k": 42.4,
      "lys": 34.6,
      "mg": 12,
      "na": 32.8,
      "p": 23.2,
      "s": 15
    }
  },
  "500": {
    "adult_average": {
      "ca": 20,
      "cl": 40,
      "cp": 630,
      "de": 16.7,
      "k": 25,
      "lys": 27.1,
      "mg": 7.5,
      "na": 10,
      "p": 14,
      "s": 15
    },
    "adult_high": {
      "ca": 20,
      "cl": 40,
      "cp": 720,
      "de": 18.2,
      "k": 25,
      "lys": 31,
      "mg": 7.5,
      "na": 10,
      "p": 14,
      "s": 15
    },
    "adult_minimum": {
      "ca": 20,
      "cl": 40,
      "cp": 540,
      "de": 15.2,
      "k": 25,
      "lys": 23.2,
      "mg": 7.5,
      "na": 10,
      "p": 14,
      "s": 15
    },
    "growing_12m": {
      "ca": 37.7,
      "cl": 26.5,
      "cp": 846,
      "de": 18.8,
      "k": 17.4,
      "lys": 36.4,
      "mg": 5.4,
      "na": 6.9,
      "p": 20.9,
      "s": 12
    },
    "growing_18m": {
      "ca": 37,
      "cl": 32,
      "cp": 799,
      "de": 19.2,
      "k": 20.2,
      "lys": 34.4,
      "mg": 6.2,
      "na": 8,
      "p": 20.6,
      "s": 14.5
    },
    "growing_18m_light": {
      "ca": 37,
      "cl": 37.1,
      "cp": 853,
      "de": 22.1,
      "k": 22.9,
      "lys": 36.7,
      "mg": 11.6,
      "na": 11,
      "p": 20.6,
      "s": 14.5
    },
    "growing_18m_moderate": {
      "ca": 37,
      "cl": 42.2,
      "cp": 906,
      "de": 25,
      "k": 25.7,
      "lys": 39,
      "mg": 11.6,
      "na": 14,
      "p": 20.6,
      "s": 14.5
    },
    "growing_24m": {
      "ca": 36.7,
      "cl": 35.4,
      "cp": 770,
      "de": 18.7,
      "k": 22,
      "lys": 33.1,
      "mg": 6.7,
      "na": 8.8,
      "p": 20.4,
      "s": 16.1
    },
    "growing_24m_heavy": {
      "ca": 36.7,
      "cl": 58.2,
      "cp": 969,
      "de": 27.9,
      "k": 34,
      "lys": 41.7,
      "mg": 12.9,
      "na": 22.1,
      "p": 20.4,
      "s": 16.1
    },
    "growing_24m_light": {
      "ca": 36.7,
      "cl": 41.1,
      "cp": 829,
      "de": 21.8,
      "k": 25,
      "lys": 35.7,
      "mg": 12.9,
      "na": 12.1,
      "p": 20.4,
      "s": 16.1
    },
    "growing_24m_moderate": {
      "ca": 36.7,
      "cl": 46.8,
      "cp": 888,
      "de": 24.8,
      "k": 28,
      "lys": 38.2,
      "mg": 12.9,
      "na": 15.4,
      "p": 20.4,
      "s": 16.1
    },
    "growing_24m_very_heavy": {
      "ca": 36.7,
      "cl": 80.9,
      "cp": 1091,
      "de": 32.5,
      "k": 46,
      "lys": 46.9,
      "mg": 12.9,
      "na": 35.4,
      "p": 20.4,
      "s": 16.1
    },
    "growing_4m": {
      "ca": 39.1,
      "cl": 15.7,
      "cp": 669,
      "de": 13.3,
      "k": 10.9,
      "lys": 28.8,
      "mg": 3.6,
      "na": 4.2,
      "p": 21.7,
      "s": 6.3
    },
    "growing_6m": {
      "ca": 38.6,
      "cl": 20.1,
      "cp": 676,
      "de": 15.5,
      "k": 13,
      "lys": 29.1,
      "mg": 4.1,
      "na": 5,
      "p": 21.5,
      "s": 8.1
    },
    "lactating_1m": {
      "ca": 59.1,
      "cl": 45.5,
      "cp": 1535,
      "de": 31.7,
      "k": 47.8,
      "lys": 84.8,
      "mg": 11.2,
      "na": 12.8,
      "p": 38.3,
      "s": 18.8
    },
    "lactating_2m": {
      "ca": 58.9,
      "cl": 45.5,
      "cp": 1530,
      "de": 31.7,
      "k": 47.7,
      "lys": 84.4,
      "mg": 11.1,
      "na": 12.8,
      "p": 38.1,
      "s": 18.8
    },
    "lactating_3m": {
      "ca": 55.9,
      "cl": 45.5,
      "cp": 1468,
      "de": 30.6,
      "k": 45.9,
      "lys": 80.3,
      "mg": 10.9,
      "na": 12.5,
      "p": 36,
      "s": 18.8
    },
    "lactating_4m": {
      "ca": 41.7,
      "cl": 45.5,
      "cp": 1398,
      "de": 29.4,
      "k": 35.8,
      "lys": 75.7,
      "mg": 10.5,
      "na": 11.9,
      "p": 26.2,
      "s": 18.8
    },
    "lactating_5m": {
      "ca": 39.5,
      "cl": 45.5,
      "cp": 1330,
      "de": 28.3,
      "k": 34.8,
      "lys": 71.2,
      "mg": 10.2,
      "na": 11.7,
      "p": 24.7,
      "s": 18.8
    },
    "lactating_6m": {
      "ca": 37.4,
      "cl": 45.5,
      "cp": 1265,
      "de": 27.2,
      "k": 33.7,
      "lys": 66.9,
      "mg": 8.7,
      "na": 11.5,
      "p": 23.2,
      "s": 18.8
    },
    "pregnant_10m": {
      "ca": 36,
      "cl": 41,
      "cp": 841,
      "de": 20.2,
      "k": 25.9,
      "lys": 36.2,
      "mg": 7.7,
      "na": 11,
      "p": 26.3,
      "s": 15
    },
    "pregnant_11m": {
      "ca": 36,
      "cl": 41,
      "cp": 893,
      "de": 21.4,
      "k": 25.9,
      "lys": 38.4,
      "mg": 7.7,
      "na": 11,
      "p": 26.3,
      "s": 15
    },
    "pregnant_1m": {
      "ca": 20,
      "cl": 40,
      "cp": 630,
      "de": 16.7,
      "k": 25,
      "lys": 27.1,
      "mg": 7.5,
      "na": 10,
      "p": 14,
      "s": 15
    },
    "pregnant_2m": {
      "ca": 20,
      "cl": 40,
      "cp": 630,
      "de": 16.7,
      "k": 25,
      "lys": 27.1,
      "mg": 7.5,
      "na": 10,
      "p": 14,
      "s": 15
    },
    "pregnant_3m": {
      "ca": 20,
      "cl": 40,
      "cp": 630,
      "de": 16.7,
      "k": 25,
      "lys": 27.1,
      "mg": 7.5,
      "na": 10,
      "p": 14,
      "s": 15
    },
    "pregnant_4m": {
      "ca": 20,
      "cl": 40,
      "cp": 630,
      "de": 16.7,
      "k": 25,
      "lys": 27.1,
      "mg": 7.5,
      "na": 10,
      "p": 14,
      "s": 15
    },
    "pregnant_5m": {
      "ca": 20,
      "cl": 40,
      "cp": 685,
      "de": 17.1,
      "k": 25,
      "lys": 29.5,
      "mg": 7.5,
      "na": 10,
      "p": 14,
      "s": 15
    },
    "pregnant_6m": {
      "ca": 20,
      "cl": 40,
      "cp": 704,
      "de": 17.4,
      "k": 25,
      "lys": 30.3,
      "mg": 7.5,
      "na": 10,
      "p": 14,
      "s": 15
    },
    "pregnant_7m": {
      "ca": 28,
      "cl": 40,
      "cp": 729,
      "de": 17.9,
      "k": 25,
      "lys": 31.3,
      "mg": 7.6,
      "na": 10,
      "p": 20,
      "s": 15
    },
    "pregnant_8m": {
      "ca": 28,
      "cl": 40,
      "cp": 759,
      "de": 18.5,
      "k": 25,
      "lys": 32.7,
      "mg": 7.6,
      "na": 10,
      "p": 20,
      "s": 15
    },
    "pregnant_9m": {
      "ca": 36,
      "cl": 41,
      "cp": 797,
      "de": 19.2,
      "k": 25.9,
      "lys": 34.3,
      "mg": 7.7,
      "na": 11,
      "p": 26.3,
      "s": 15
    },
    "stallions_breeding": {
      "ca": 30,
      "cl": 46.6,
      "cp": 789,
      "de": 21.8,
      "k": 28.5,
      "lys": 33.9,
      "mg": 9.5,
      "na": 13.9,
      "p": 18,
      "s": 15
    },
    "stallions_nonbreeding": {
      "ca": 20,
      "cl": 40,
      "cp": 720,
      "de": 18.2,
      "k": 25,
      "lys": 31,
      "mg": 7.5,
      "na": 10,
      "p": 14,
      "s": 15
    },
    "working_heavy": {
      "ca": 40,
      "cl": 66.5,
      "cp": 862,
      "de": 26.6,
      "k": 39,
      "lys": 37.1,
      "mg": 15,
      "na": 25.5,
      "p": 29,
      "s": 18.8
    },
    "working_light": {
      "ca": 30,
      "cl": 46.6,
      "cp": 699,
      "de": 20,
      "k": 28.5,
      "lys": 30.1,
      "mg": 9.5,
      "na": 13.9,
      "p": 18,
      "s": 15
    },
    "working_moderate": {
      "ca": 35,
      "cl": 53.3,
      "cp": 768,
      "de": 23.3,
      "k": 32,
      "lys": 33,
      "mg": 11.5,
      "na": 17.8,
      "p": 21,
      "s": 16.9
    },
    "working_very_heavy": {
      "ca": 40,
      "cl": 93,
      "cp": 1004,
      "de": 34.5,
      "k": 53,
      "lys": 43.2,
      "mg": 15,
      "na": 41,
      "p": 29,
      "s": 18.8
    }
  },
  "600": {
    "adult_average": {
      "ca": 24,
      "cl": 48,
      "cp": 756,
      "de": 20,
      "k": 30,
      "lys": 32.5,
      "mg": 9,
      "na": 12,
      "p": 16.8,
      "s": 18
    },
    "adult_high": {
      "ca": 24,
      "cl": 48,
      "cp": 864,
      "de": 21.8,
      "k": 30,
      "lys": 37.2,
      "mg": 9,
      "na": 12,
      "p": 16.8,
      "s": 18
    },
    "adult_minimum": {
      "ca": 24,
      "cl": 48,
      "cp": 648,
      "de": 18.2,
      "k": 30,
      "lys": 27.8,
      "mg": 9,
      "na": 12,
      "p": 16.8,
      "s": 18
    },
    "growing_12m": {
      "ca": 45.2,
      "cl": 31.8,
      "cp": 1015,
      "de": 22.6,
      "k": 20.9,
      "lys": 43.7,
      "mg": 6.5,
      "na": 8.3,
      "p": 25.1,
      "s": 14.4
    },
    "growing_18m": {
      "ca": 44.4,
      "cl": 38.4,
      "cp": 959,
      "de": 23,
      "k": 24.2,
      "lys": 41.3,
      "mg": 7.4,
      "na": 9.6,
      "p": 24.7,
      "s": 17.4
    },
    "growing_18m_light": {
      "ca": 44.4,
      "cl": 44.5,
      "cp": 1024,
      "de": 26.5,
      "k": 27.5,
      "lys": 44,
      "mg": 13.9,
      "na": 13.2,
      "p": 24.7,
      "s": 17.4
    },
    "growing_18m_moderate": {
      "ca": 44.4,
      "cl": 50.6,
      "cp": 1087,
      "de": 30,
      "k": 30.8,
      "lys": 46.8,
      "mg": 13.9,
      "na": 16.8,
      "p": 24.7,
      "s": 17.4
    },
    "growing_24m": {
      "ca": 44,
      "cl": 42.5,
      "cp": 924,
      "de": 22.4,
      "k": 26.4,
      "lys": 39.7,
      "mg": 8,
      "na": 10.6,
      "p": 24.5,
      "s": 19.3
    },
    "growing_24m_heavy": {
      "ca": 44,
      "cl": 69.8,
      "cp": 1163,
      "de": 33.5,
      "k": 40.8,
      "lys": 50,
      "mg": 15.5,
      "na": 26.5,
      "p": 24.5,
      "s": 19.3
    },
    "growing_24m_light": {
      "ca": 44,
      "cl": 49.3,
      "cp": 995,
      "de": 26.2,
      "k": 30,
      "lys": 42.8,
      "mg": 15.5,
      "na": 14.5,
      "p": 24.5,
      "s": 19.3
    },
    "growing_24m_moderate": {
      "ca": 44,
      "cl": 56.2,
      "cp": 1066,
      "de": 29.8,
      "k": 33.6,
      "lys": 45.8,
      "mg": 15.5,
      "na": 18.5,
      "p": 24.5,
      "s": 19.3
    },
    "growing_24m_very_heavy": {
      "ca": 44,
      "cl": 97.1,
      "cp": 1309,
      "de": 39,
      "k": 55.2,
      "lys": 56.3,
      "mg": 15.5,
      "na": 42.5,
      "p": 24.5,
      "s": 19.3
    },
    "growing_4m": {
      "ca": 46.9,
      "cl": 18.8,
      "cp": 803,
      "de": 16,
      "k": 13.1,
      "lys": 34.6,
      "mg": 4.3,
      "na": 5,
      "p": 26,
      "s": 7.6
    },
    "growing_6m": {
      "ca": 46.3,
      "cl": 24.1,
      "cp": 811,
      "de": 18.6,
      "k": 15.6,
      "lys": 34.9,
      "mg": 4.9,
      "na": 6,
      "p": 25.8,
      "s": 9.7
    },
    "lactating_1m": {
      "ca": 70.9,
      "cl": 54.6,
      "cp": 1842,
      "de": 38,
      "k": 57.4,
      "lys": 101.8,
      "mg": 13.4,
      "na": 15.4,
      "p": 46,
      "s": 22.6
    },
    "lactating_2m": {
      "ca": 70.7,
      "cl": 54.6,
      "cp": 1836,
      "de": 38,
      "k": 57.2,
      "lys": 101.3,
      "mg": 13.3,
      "na": 15.4,
      "p": 45.7,
      "s": 22.6
    },
    "lactating_3m": {
      "ca": 67.1,
      "cl": 54.6,
      "cp": 1762,
      "de": 36.7,
      "k": 55.1,
      "lys": 96.4,
      "mg": 13.1,
      "na": 15,
      "p": 43.2,
      "s": 22.6
    },
    "lactating_4m": {
      "ca": 50,
      "cl": 54.6,
      "cp": 1678,
      "de": 35.3,
      "k": 43,
      "lys": 90.8,
      "mg": 12.6,
      "na": 14.3,
      "p": 31.4,
      "s": 22.6
    },
    "lactating_5m": {
      "ca": 47.4,
      "cl": 54.6,
      "cp": 1596,
      "de": 34,
      "k": 41.8,
      "lys": 85.4,
      "mg": 12.2,
      "na": 14,
      "p": 29.6,
      "s": 22.6
    },
    "lactating_6m": {
      "ca": 44.9,
      "cl": 54.6,
      "cp": 1518,
      "de": 32.6,
      "k": 40.4,
      "lys": 80.3,
      "mg": 10.4,
      "na": 13.8,
      "p": 27.8,
      "s": 22.6
    },
    "pregnant_10m": {
      "ca": 43.2,
      "cl": 49.2,
      "cp": 1009,
      "de": 24.2,
      "k": 31.1,
      "lys": 43.4,
      "mg": 9.2,
      "na": 13.2,
      "p": 31.6,
      "s": 18
    },
    "pregnant_11m": {
      "ca": 43.2,
      "cl": 49.2,
      "cp": 1072,
      "de": 25.7,
      "k": 31.1,
      "lys": 46.1,
      "mg": 9.2,
      "na": 13.2,
      "p": 31.6,
      "s": 18
    },
    "pregnant_1m": {
      "ca": 24,
      "cl": 48,
      "cp": 756,
      "de": 20,
      "k": 30,
      "lys": 32.5,
      "mg": 9,
      "na": 12,
      "p": 16.8,
      "s": 18
    },
    "pregnant_2m": {
      "ca": 24,
      "cl": 48,
      "cp": 756,
      "de": 20,
      "k": 30,
      "lys": 32.5,
      "mg": 9,
      "na": 12,
      "p": 16.8,
      "s": 18
    },
    "pregnant_3m": {
      "ca": 24,
      "cl": 48,
      "cp": 756,
      "de": 20,
      "k": 30,
      "lys": 32.5,
      "mg": 9,
      "na": 12,
      "p": 16.8,
      "s": 18
    },
    "pregnant_4m": {
      "ca": 24,
      "cl": 48,
      "cp": 756,
      "de": 20,
      "k": 30,
      "lys": 32.5,
      "mg": 9,
      "na": 12,
      "p": 16.8,
      "s": 18
    },
    "pregnant_5m": {
      "ca": 24,
      "cl": 48,
      "cp": 822,
      "de": 20.5,
      "k": 30,
      "lys": 35.4,
      "mg": 9,
      "na": 12,
      "p": 16.8,
      "s": 18
    },
    "pregnant_6m": {
      "ca": 24,
      "cl": 48,
      "cp": 845,
      "de": 20.9,
      "k": 30,
      "lys": 36.4,
      "mg": 9,
      "na": 12,
      "p": 16.8,
      "s": 18
    },
    "pregnant_7m": {
      "ca": 33.6,
      "cl": 48,
      "cp": 875,
      "de": 21.5,
      "k": 30,
      "lys": 37.6,
      "mg": 9.1,
      "na": 12,
      "p": 24,
      "s": 18
    },
    "pregnant_8m": {
      "ca": 33.6,
      "cl": 48,
      "cp": 911,
      "de": 22.2,
      "k": 30,
      "lys": 39.2,
      "mg": 9.1,
      "na": 12,
      "p": 24,
      "s": 18
    },
    "pregnant_9m": {
      "ca": 43.2,
      "cl": 49.2,
      "cp": 956,
      "de": 23,
      "k": 31.1,
      "lys": 41.2,
      "mg": 9.2,
      "na": 13.2,
      "p": 31.6,
      "s": 18
    },
    "stallions_breeding": {
      "ca": 36,
      "cl": 55.9,
      "cp": 947,
      "de": 26.2,
      "k": 34.2,
      "lys": 40.7,
      "mg": 11.4,
      "na": 16.7,
      "p": 21.6,
      "s": 18
    },
    "stallions_nonbreeding": {
      "ca": 24,
      "cl": 48,
      "cp": 864,
      "de": 21.8,
      "k": 30,
      "lys": 37.2,
      "mg": 9,
      "na": 12,
      "p": 16.8,
      "s": 18
    },
    "working_heavy": {
      "ca": 48,
      "cl": 79.8,
      "cp": 1034,
      "de": 31.9,
      "k": 46.8,
      "lys": 44.5,
      "mg": 18,
      "na": 30.6,
      "p": 34.8,
      "s": 22.6
    },
    "working_light": {
      "ca": 36,
      "cl": 55.9,
      "cp": 839,
      "de": 24,
      "k": 34.2,
      "lys": 36.1,
      "mg": 11.4,
      "na": 16.7,
      "p": 21.6,
      "s": 18
    },
    "working_moderate": {
      "ca": 42,
      "cl": 64,
      "cp": 922,
      "de": 28,
      "k": 38.4,
      "lys": 39.6,
      "mg": 13.8,
      "na": 21.4,
      "p": 25.2,
      "s": 20.3
    },
    "working_very_heavy": {
      "ca": 48,
      "cl": 111.6,
      "cp": 1205,
      "de": 41.4,
      "k": 63.6,
      "lys": 51.8,
      "mg": 18,
      "na": 49.2,
      "p": 34.8,
      "s": 22.6
    }
  },
  "700": {
    "adult_average": {
      "ca": 28,
      "cl": 56,
      "cp": 882,
      "de": 23.4,
      "k": 35,
      "lys": 37.9,
      "mg": 10.5,
      "na": 14,
      "p": 19.6,
      "s": 21
    },
    "adult_high": {
      "ca": 28,
      "cl": 56,
      "cp": 1008,
      "de": 25.5,
      "k": 35,
      "lys": 43.4,
      "mg": 10.5,
      "na": 14,
      "p": 19.6,
      "s": 21
    },
    "adult_minimum": {
      "ca": 28,
      "cl": 56,
      "cp": 756,
      "de": 21.3,
      "k": 35,
      "lys": 32.5,
      "mg": 10.5,
      "na": 14,
      "p": 19.6,
      "s": 21
    },
    "growing_12m": {
      "ca": 52.7,
      "cl": 37.1,
      "cp": 1185,
      "de": 26.3,
      "k": 24.3,
      "lys": 51,
      "mg": 7.5,
      "na": 9.6,
      "p": 29.2,
      "s": 16.8
    },
    "growing_18m": {
      "ca": 51.8,
      "cl": 44.8,
      "cp": 1118,
      "de": 26.8,
      "k": 28.4,
      "lys": 48.1,
      "mg": 8.6,
      "na": 11.2,
      "p": 28.9,
      "s": 20.3
    },
    "growing_18m_light": {
      "ca": 51.8,
      "cl": 51.9,
      "cp": 1194,
      "de": 30.9,
      "k": 32.2,
      "lys": 51.3,
      "mg": 16.3,
      "na": 15.4,
      "p": 28.9,
      "s": 20.3
    },
    "growing_18m_moderate": {
      "ca": 51.8,
      "cl": 59.2,
      "cp": 1269,
      "de": 35,
      "k": 35.9,
      "lys": 54.6,
      "mg": 16.3,
      "na": 19.6,
      "p": 28.9,
      "s": 20.3
    },
    "growing_24m": {
      "ca": 51.3,
      "cl": 49.5,
      "cp": 1078,
      "de": 26.2,
      "k": 30.8,
      "lys": 46.4,
      "mg": 9.3,
      "na": 12.3,
      "p": 28.5,
      "s": 22.6
    },
    "growing_24m_heavy": {
      "ca": 51.3,
      "cl": 81.4,
      "cp": 1356,
      "de": 39,
      "k": 47.6,
      "lys": 58.3,
      "mg": 18,
      "na": 31,
      "p": 28.5,
      "s": 22.6
    },
    "growing_24m_light": {
      "ca": 51.3,
      "cl": 57.6,
      "cp": 1160,
      "de": 30.5,
      "k": 35,
      "lys": 49.9,
      "mg": 18,
      "na": 16.9,
      "p": 28.5,
      "s": 22.6
    },
    "growing_24m_moderate": {
      "ca": 51.3,
      "cl": 65.5,
      "cp": 1243,
      "de": 34.8,
      "k": 39.2,
      "lys": 53.6,
      "mg": 18,
      "na": 21.5,
      "p": 28.5,
      "s": 22.6
    },
    "growing_24m_very_heavy": {
      "ca": 51.3,
      "cl": 113.2,
      "cp": 1528,
      "de": 45.5,
      "k": 64.4,
      "lys": 65.6,
      "mg": 18,
      "na": 49.5,
      "p": 28.5,
      "s": 22.6
    },
    "growing_4m": {
      "ca": 54.8,
      "cl": 21.9,
      "cp": 936,
      "de": 18.6,
      "k": 15.4,
      "lys": 40.3,
      "mg": 5.1,
      "na": 6,
      "p": 30.5,
      "s": 8.9
    },
    "growing_6m": {
      "ca": 54.1,
      "cl": 28.2,
      "cp": 947,
      "de": 21.7,
      "k": 18.2,
      "lys": 40.8,
      "mg": 5.8,
      "na": 7,
      "p": 30.1,
      "s": 11.4
    },
    "lactating_1m": {
      "ca": 82.8,
      "cl": 63.7,
      "cp": 2149,
      "de": 44.4,
      "k": 67,
      "lys": 118.7,
      "mg": 15.6,
      "na": 17.9,
      "p": 53.6,
      "s": 26.3
    },
    "lactating_2m": {
      "ca": 82.4,
      "cl": 63.7,
      "cp": 2142,
      "de": 44.3,
      "k": 66.7,
      "lys": 118.1,
      "mg": 15.6,
      "na": 17.9,
      "p": 53.4,
      "s": 26.3
    },
    "lactating_3m": {
      "ca": 78.2,
      "cl": 63.7,
      "cp": 2055,
      "de": 42.9,
      "k": 64.2,
      "lys": 112.4,
      "mg": 15.2,
      "na": 17.5,
      "p": 50.4,
      "s": 26.3
    },
    "lactating_4m": {
      "ca": 58.3,
      "cl": 63.7,
      "cp": 1957,
      "de": 41.3,
      "k": 50.2,
      "lys": 105.9,
      "mg": 14.7,
      "na": 16.6,
      "p": 36.6,
      "s": 26.3
    },
    "lactating_5m": {
      "ca": 55.3,
      "cl": 63.7,
      "cp": 1862,
      "de": 39.7,
      "k": 48.7,
      "lys": 99.8,
      "mg": 14.4,
      "na": 16.5,
      "p": 34.5,
      "s": 26.3
    },
    "lactating_6m": {
      "ca": 52.5,
      "cl": 63.7,
      "cp": 1771,
      "de": 38.2,
      "k": 47.3,
      "lys": 93.6,
      "mg": 12.3,
      "na": 16.1,
      "p": 32.6,
      "s": 26.3
    },
    "pregnant_10m": {
      "ca": 50.4,
      "cl": 57.4,
      "cp": 1177,
      "de": 28.3,
      "k": 36.2,
      "lys": 50.6,
      "mg": 10.7,
      "na": 15.4,
      "p": 36.8,
      "s": 21
    },
    "pregnant_11m": {
      "ca": 50.4,
      "cl": 57.4,
      "cp": 1250,
      "de": 30,
      "k": 36.2,
      "lys": 53.8,
      "mg": 10.7,
      "na": 15.4,
      "p": 36.8,
      "s": 21
    },
    "pregnant_1m": {
      "ca": 28,
      "cl": 56,
      "cp": 882,
      "de": 23.4,
      "k": 35,
      "lys": 37.9,
      "mg": 10.5,
      "na": 14,
      "p": 19.6,
      "s": 21
    },
    "pregnant_2m": {
      "ca": 28,
      "cl": 56,
      "cp": 882,
      "de": 23.4,
      "k": 35,
      "lys": 37.9,
      "mg": 10.5,
      "na": 14,
      "p": 19.6,
      "s": 21
    },
    "pregnant_3m": {
      "ca": 28,
      "cl": 56,
      "cp": 882,
      "de": 23.4,
      "k": 35,
      "lys": 37.9,
      "mg": 10.5,
      "na": 14,
      "p": 19.6,
      "s": 21
    },
    "pregnant_4m": {
      "ca": 28,
      "cl": 56,
      "cp": 882,
      "de": 23.4,
      "k": 35,
      "lys": 37.9,
      "mg": 10.5,
      "na": 14,
      "p": 19.6,
      "s": 21
    },
    "pregnant_5m": {
      "ca": 28,
      "cl": 56,
      "cp": 959,
      "de": 23.9,
      "k": 35,
      "lys": 41.3,
      "mg": 10.5,
      "na": 14,
      "p": 19.6,
      "s": 21
    },
    "pregnant_6m": {
      "ca": 28,
      "cl": 56,
      "cp": 985,
      "de": 24.4,
      "k": 35,
      "lys": 42.4,
      "mg": 10.5,
      "na": 14,
      "p": 19.6,
      "s": 21
    },
    "pregnant_7m": {
      "ca": 39.2,
      "cl": 56,
      "cp": 1021,
      "de": 25.1,
      "k": 35,
      "lys": 43.9,
      "mg": 10.7,
      "na": 14,
      "p": 28,
      "s": 21
    },
    "pregnant_8m": {
      "ca": 39.2,
      "cl": 56,
      "cp": 1062,
      "de": 25.9,
      "k": 35,
      "lys": 45.7,
      "mg": 10.7,
      "na": 14,
      "p": 28,
      "s": 21
    },
    "pregnant_9m": {
      "ca": 50.4,
      "cl": 57.4,
      "cp": 1115,
      "de": 26.9,
      "k": 36.2,
      "lys": 48,
      "mg": 10.7,
      "na": 15.4,
      "p": 36.8,
      "s": 21
    },
    "stallions_breeding": {
      "ca": 42,
      "cl": 65.2,
      "cp": 1104,
      "de": 30.5,
      "k": 39.9,
      "lys": 47.5,
      "mg": 13.3,
      "na": 19.5,
      "p": 25.2,
      "s": 21
    },
    "stallions_nonbreeding": {
      "ca": 28,
      "cl": 56,
      "cp": 1008,
      "de": 25.5,
      "k": 35,
      "lys": 43.4,
      "mg": 10.5,
      "na": 14,
      "p": 19.6,
      "s": 21
    },
    "working_heavy": {
      "ca": 56,
      "cl": 93.1,
      "cp": 1207,
      "de": 37.2,
      "k": 54.6,
      "lys": 51.9,
      "mg": 21,
      "na": 35.7,
      "p": 40.6,
      "s": 26.3
    },
    "working_light": {
      "ca": 42,
      "cl": 65.2,
      "cp": 979,
      "de": 28,
      "k": 39.9,
      "lys": 42.1,
      "mg": 13.3,
      "na": 19.5,
      "p": 25.2,
      "s": 21
    },
    "working_moderate": {
      "ca": 49,
      "cl": 74.6,
      "cp": 1075,
      "de": 32.6,
      "k": 44.8,
      "lys": 46.2,
      "mg": 16.1,
      "na": 24.9,
      "p": 29.4,
      "s": 23.7
    },
    "working_very_heavy": {
      "ca": 56,
      "cl": 130.2,
      "cp": 1406,
      "de": 48.3,
      "k": 74.2,
      "lys": 60.5,
      "mg": 21,
      "na": 57.4,
      "p": 40.6,
      "s": 26.3
    }
  },
  "800": {
    "adult_average": {
      "ca": 32,
      "cl": 64,
      "cp": 1008,
      "de": 26.7,
      "k": 40,
      "lys": 43.4,
      "mg": 12,
      "na": 16,
      "p": 22.4,
      "s": 24
    },
    "adult_high": {
      "ca": 32,
      "cl": 64,
      "cp": 1152,
      "de": 29.1,
      "k": 40,
      "lys": 49.6,
      "mg": 12,
      "na": 16,
      "p": 22.4,
      "s": 24
    },
    "adult_minimum": {
      "ca": 32,
      "cl": 64,
      "cp": 864,
      "de": 24.3,
      "k": 40,
      "lys": 37.1,
      "mg": 12,
      "na": 16,
      "p": 22.4,
      "s": 24
    },
    "growing_12m": {
      "ca": 60.3,
      "cl": 42.4,
      "cp": 1354,
      "de": 30.1,
      "k": 27.8,
      "lys": 58.2,
      "mg": 8.6,
      "na": 11,
      "p": 33.4,
      "s": 19.2
    },
    "growing_18m": {
      "ca": 59.2,
      "cl": 51.2,
      "cp": 1278,
      "de": 30.7,
      "k": 32.3,
      "lys": 55,
      "mg": 9.9,
      "na": 12.8,
      "p": 33,
      "s": 23.2
    },
    "growing_18m_light": {
      "ca": 59.2,
      "cl": 59.4,
      "cp": 1365,
      "de": 35.4,
      "k": 36.6,
      "lys": 58.7,
      "mg": 18.6,
      "na": 17.6,
      "p": 33,
      "s": 23.2
    },
    "growing_18m_moderate": {
      "ca": 59.2,
      "cl": 67.5,
      "cp": 1450,
      "de": 40,
      "k": 41.1,
      "lys": 62.4,
      "mg": 18.6,
      "na": 22.4,
      "p": 33,
      "s": 23.2
    },
    "growing_24m": {
      "ca": 58.7,
      "cl": 56.6,
      "cp": 1232,
      "de": 29.9,
      "k": 35.2,
      "lys": 53,
      "mg": 10.7,
      "na": 14.1,
      "p": 32.6,
      "s": 25.8
    },
    "growing_24m_heavy": {
      "ca": 58.7,
      "cl": 93,
      "cp": 1550,
      "de": 44.6,
      "k": 54.4,
      "lys": 66.7,
      "mg": 20.6,
      "na": 35.4,
      "p": 32.6,
      "s": 25.8
    },
    "growing_24m_light": {
      "ca": 58.7,
      "cl": 65.8,
      "cp": 1326,
      "de": 34.9,
      "k": 40,
      "lys": 57.1,
      "mg": 20.6,
      "na": 19.4,
      "p": 32.6,
      "s": 25.8
    },
    "growing_24m_moderate": {
      "ca": 58.7,
      "cl": 74.9,
      "cp": 1421,
      "de": 39.7,
      "k": 44.8,
      "lys": 61.1,
      "mg": 20.6,
      "na": 24.6,
      "p": 32.6,
      "s": 25.8
    },
    "growing_24m_very_heavy": {
      "ca": 58.7,
      "cl": 129.4,
      "cp": 1746,
      "de": 52,
      "k": 73.6,
      "lys": 75,
      "mg": 20.6,
      "na": 56.6,
      "p": 32.6,
      "s": 25.8
    },
    "growing_4m": {
      "ca": 62.6,
      "cl": 25.1,
      "cp": 1070,
      "de": 21.3,
      "k": 17.4,
      "lys": 46.1,
      "mg": 5.8,
      "na": 6.7,
      "p": 34.7,
      "s": 10.1
    },
    "growing_6m": {
      "ca": 61.8,
      "cl": 32.2,
      "cp": 1082,
      "de": 24.8,
      "k": 20.8,
      "lys": 46.6,
      "mg": 6.6,
      "na": 8,
      "p": 34.4,
      "s": 13
    },
    "lactating_1m": {
      "ca": 94.6,
      "cl": 72.8,
      "cp": 2456,
      "de": 50.7,
      "k": 76.5,
      "lys": 135.7,
      "mg": 17.9,
      "na": 20.5,
      "p": 61.3,
      "s": 30.1
    },
    "lactating_2m": {
      "ca": 94.2,
      "cl": 72.8,
      "cp": 2448,
      "de": 50.7,
      "k": 76.3,
      "lys": 135,
      "mg": 17.8,
      "na": 20.5,
      "p": 61,
      "s": 30.1
    },
    "lactating_3m": {
      "ca": 89.4,
      "cl": 72.8,
      "cp": 2349,
      "de": 49,
      "k": 73.4,
      "lys": 128.5,
      "mg": 17.4,
      "na": 20,
      "p": 57.6,
      "s": 30.1
    },
    "lactating_4m": {
      "ca": 66.7,
      "cl": 72.8,
      "cp": 2237,
      "de": 47,
      "k": 57.3,
      "lys": 121.1,
      "mg": 16.8,
      "na": 19,
      "p": 41.9,
      "s": 30.1
    },
    "lactating_5m": {
      "ca": 63.2,
      "cl": 72.8,
      "cp": 2128,
      "de": 45.3,
      "k": 55.7,
      "lys": 113.9,
      "mg": 16.3,
      "na": 18.7,
      "p": 39.5,
      "s": 30.1
    },
    "lactating_6m": {
      "ca": 59.8,
      "cl": 72.8,
      "cp": 2024,
      "de": 43.5,
      "k": 53.9,
      "lys": 107,
      "mg": 13.9,
      "na": 18.4,
      "p": 37.1,
      "s": 30.1
    },
    "pregnant_10m": {
      "ca": 57.6,
      "cl": 65.6,
      "cp": 1346,
      "de": 32.3,
      "k": 41.4,
      "lys": 57.9,
      "mg": 12.3,
      "na": 17.6,
      "p": 42.1,
      "s": 24
    },
    "pregnant_11m": {
      "ca": 57.6,
      "cl": 65.6,
      "cp": 1429,
      "de": 34.2,
      "k": 41.4,
      "lys": 61.4,
      "mg": 12.3,
      "na": 17.6,
      "p": 42.1,
      "s": 24
    },
    "pregnant_1m": {
      "ca": 32,
      "cl": 64,
      "cp": 1008,
      "de": 26.7,
      "k": 40,
      "lys": 43.4,
      "mg": 12,
      "na": 16,
      "p": 22.4,
      "s": 24
    },
    "pregnant_2m": {
      "ca": 32,
      "cl": 64,
      "cp": 1008,
      "de": 26.7,
      "k": 40,
      "lys": 43.4,
      "mg": 12,
      "na": 16,
      "p": 22.4,
      "s": 24
    },
    "pregnant_3m": {
      "ca": 32,
      "cl": 64,
      "cp": 1008,
      "de": 26.7,
      "k": 40,
      "lys": 43.4,
      "mg": 12,
      "na": 16,
      "p": 22.4,
      "s": 24
    },
    "pregnant_4m": {
      "ca": 32,
      "cl": 64,
      "cp": 1008,
      "de": 26.7,
      "k": 40,
      "lys": 43.4,
      "mg": 12,
      "na": 16,
      "p": 22.4,
      "s": 24
    },
    "pregnant_5m": {
      "ca": 32,
      "cl": 64,
      "cp": 1096,
      "de": 27.4,
      "k": 40,
      "lys": 47.2,
      "mg": 12,
      "na": 16,
      "p": 22.4,
      "s": 24
    },
    "pregnant_6m": {
      "ca": 32,
      "cl": 64,
      "cp": 1126,
      "de": 27.8,
      "k": 40,
      "lys": 48.5,
      "mg": 12,
      "na": 16,
      "p": 22.4,
      "s": 24
    },
    "pregnant_7m": {
      "ca": 44.8,
      "cl": 64,
      "cp": 1166,
      "de": 28.6,
      "k": 40,
      "lys": 50.1,
      "mg": 12.2,
      "na": 16,
      "p": 32,
      "s": 24
    },
    "pregnant_8m": {
      "ca": 44.8,
      "cl": 64,
      "cp": 1214,
      "de": 29.6,
      "k": 40,
      "lys": 52.3,
      "mg": 12.2,
      "na": 16,
      "p": 32,
      "s": 24
    },
    "pregnant_9m": {
      "ca": 57.6,
      "cl": 65.6,
      "cp": 1275,
      "de": 30.7,
      "k": 41.4,
      "lys": 54.9,
      "mg": 12.3,
      "na": 17.6,
      "p": 42.1,
      "s": 24
    },
    "stallions_breeding": {
      "ca": 48,
      "cl": 74.6,
      "cp": 1262,
      "de": 34.9,
      "k": 45.6,
      "lys": 54.2,
      "mg": 15.2,
      "na": 22.2,
      "p": 28.8,
      "s": 24
    },
    "stallions_nonbreeding": {
      "ca": 32,
      "cl": 64,
      "cp": 1152,
      "de": 29.1,
      "k": 40,
      "lys": 49.6,
      "mg": 12,
      "na": 16,
      "p": 22.4,
      "s": 24
    },
    "working_heavy": {
      "ca": 64,
      "cl": 106.4,
      "cp": 1379,
      "de": 42.6,
      "k": 62.4,
      "lys": 59.4,
      "mg": 24,
      "na": 40.8,
      "p": 46.4,
      "s": 30.1
    },
    "working_light": {
      "ca": 48,
      "cl": 74.6,
      "cp": 1118,
      "de": 32,
      "k": 45.6,
      "lys": 48.2,
      "mg": 15.2,
      "na": 22.2,
      "p": 28.8,
      "s": 24
    },
    "working_moderate": {
      "ca": 56,
      "cl": 85.3,
      "cp": 1229,
      "de": 37.3,
      "k": 51.2,
      "lys": 52.8,
      "mg": 18.4,
      "na": 28.5,
      "p": 33.6,
      "s": 27
    },
    "working_very_heavy": {
      "ca": 64,
      "cl": 148.8,
      "cp": 1606,
      "de": 55.2,
      "k": 84.8,
      "lys": 69.1,
      "mg": 24,
      "na": 65.6,
      "p": 46.4,
      "s": 30.1
    }
  },
  "900": {
    "adult_average": {
      "ca": 36,
      "cl": 72,
      "cp": 1134,
      "de": 30,
      "k": 45,
      "lys": 48.8,
      "mg": 13.5,
      "na": 18,
      "p": 25.2,
      "s": 27
    },
    "adult_high": {
      "ca": 36,
      "cl": 72,
      "cp": 1296,
      "de": 32.7,
      "k": 45,
      "lys": 55.7,
      "mg": 13.5,
      "na": 18,
      "p": 25.2,
      "s": 27
    },
    "adult_minimum": {
      "ca": 36,
      "cl": 72,
      "cp": 972,
      "de": 27.3,
      "k": 45,
      "lys": 41.8,
      "mg": 13.5,
      "na": 18,
      "p": 25.2,
      "s": 27
    },
    "lactating_1m": {
      "ca": 106.4,
      "cl": 81.9,
      "cp": 2763,
      "de": 54.4,
      "k": 86.1,
      "lys": 152.6,
      "mg": 20.1,
      "na": 23,
      "p": 68.9,
      "s": 33.8
    },
    "lactating_2m": {
      "ca": 106,
      "cl": 81.9,
      "cp": 2754,
      "de": 54.3,
      "k": 85.8,
      "lys": 152,
      "mg": 20.1,
      "na": 23,
      "p": 68.6,
      "s": 33.8
    },
    "lactating_3m": {
      "ca": 100.6,
      "cl": 81.9,
      "cp": 2642,
      "de": 52.4,
      "k": 82.7,
      "lys": 144.5,
      "mg": 19.6,
      "na": 22.6,
      "p": 64.9,
      "s": 33.8
    },
    "lactating_4m": {
      "ca": 75,
      "cl": 81.9,
      "cp": 2516,
      "de": 50.3,
      "k": 64.5,
      "lys": 136.2,
      "mg": 19,
      "na": 21.4,
      "p": 47.1,
      "s": 33.8
    },
    "lactating_5m": {
      "ca": 71.1,
      "cl": 81.9,
      "cp": 2394,
      "de": 48.3,
      "k": 62.6,
      "lys": 128.2,
      "mg": 18.4,
      "na": 21.1,
      "p": 44.4,
      "s": 33.8
    },
    "lactating_6m": {
      "ca": 67.4,
      "cl": 81.9,
      "cp": 2277,
      "de": 46.3,
      "k": 60.7,
      "lys": 120.5,
      "mg": 15.7,
      "na": 20.7,
      "p": 41.8,
      "s": 33.8
    },
    "pregnant_10m": {
      "ca": 64.8,
      "cl": 73.8,
      "cp": 1514,
      "de": 36.4,
      "k": 46.5,
      "lys": 65.1,
      "mg": 13.8,
      "na": 19.8,
      "p": 47.3,
      "s": 27
    },
    "pregnant_11m": {
      "ca": 64.8,
      "cl": 73.8,
      "cp": 1607,
      "de": 38.5,
      "k": 46.5,
      "lys": 69.1,
      "mg": 13.8,
      "na": 19.8,
      "p": 47.3,
      "s": 27
    },
    "pregnant_1m": {
      "ca": 36,
      "cl": 72,
      "cp": 1134,
      "de": 30,
      "k": 45,
      "lys": 48.8,
      "mg": 13.5,
      "na": 18,
      "p": 25.2,
      "s": 27
    },
    "pregnant_2m": {
      "ca": 36,
      "cl": 72,
      "cp": 1134,
      "de": 30,
      "k": 45,
      "lys": 48.8,
      "mg": 13.5,
      "na": 18,
      "p": 25.2,
      "s": 27
    },
    "pregnant_3m": {
      "ca": 36,
      "cl": 72,
      "cp": 1134,
      "de": 30,
      "k": 45,
      "lys": 48.8,
      "mg": 13.5,
      "na": 18,
      "p": 25.2,
      "s": 27
    },
    "pregnant_4m": {
      "ca": 36,
      "cl": 72,
      "cp": 1134,
      "de": 30,
      "k": 45,
      "lys": 48.8,
      "mg": 13.5,
      "na": 18,
      "p": 25.2,
      "s": 27
    },
    "pregnant_5m": {
      "ca": 36,
      "cl": 72,
      "cp": 1233,
      "de": 30.8,
      "k": 45,
      "lys": 53,
      "mg": 13.5,
      "na": 18,
      "p": 25.2,
      "s": 27
    },
    "pregnant_6m": {
      "ca": 36,
      "cl": 72,
      "cp": 1267,
      "de": 31.4,
      "k": 45,
      "lys": 54.5,
      "mg": 13.5,
      "na": 18,
      "p": 25.2,
      "s": 27
    },
    "pregnant_7m": {
      "ca": 50.4,
      "cl": 72,
      "cp": 1311,
      "de": 32.2,
      "k": 45,
      "lys": 56.4,
      "mg": 13.7,
      "na": 18,
      "p": 36,
      "s": 27
    },
    "pregnant_8m": {
      "ca": 50.4,
      "cl": 72,
      "cp": 1367,
      "de": 33.3,
      "k": 45,
      "lys": 58.8,
      "mg": 13.7,
      "na": 18,
      "p": 36,
      "s": 27
    },
    "pregnant_9m": {
      "ca": 64.8,
      "cl": 73.8,
      "cp": 1434,
      "de": 34.6,
      "k": 46.5,
      "lys": 61.7,
      "mg": 13.8,
      "na": 19.8,
      "p": 47.3,
      "s": 27
    },
    "stallions_breeding": {
      "ca": 54,
      "cl": 83.9,
      "cp": 1421,
      "de": 39.2,
      "k": 51.3,
      "lys": 61.1,
      "mg": 17.1,
      "na": 25,
      "p": 32.4,
      "s": 27
    },
    "stallions_nonbreeding": {
      "ca": 36,
      "cl": 72,
      "cp": 1296,
      "de": 32.7,
      "k": 45,
      "lys": 55.7,
      "mg": 13.5,
      "na": 18,
      "p": 25.2,
      "s": 27
    },
    "working_heavy": {
      "ca": 72,
      "cl": 119.7,
      "cp": 1551,
      "de": 48,
      "k": 72,
      "lys": 66.7,
      "mg": 27,
      "na": 45.9,
      "p": 52.2,
      "s": 33.8
    },
    "working_light": {
      "ca": 54,
      "cl": 83.9,
      "cp": 1259,
      "de": 36,
      "k": 51.3,
      "lys": 54.1,
      "mg": 17.1,
      "na": 25,
      "p": 32.4,
      "s": 27
    },
    "working_moderate": {
      "ca": 63,
      "cl": 95.9,
      "cp": 1382,
      "de": 42,
      "k": 57.6,
      "lys": 59.4,
      "mg": 20.7,
      "na": 32,
      "p": 37.8,
      "s": 30.4
    },
    "working_very_heavy": {
      "ca": 72,
      "cl": 167.4,
      "cp": 1808,
      "de": 62.1,
      "k": 95.4,
      "lys": 77.7,
      "mg": 27,
      "na": 73.8,
      "p": 52.2,
      "s": 33.8
    }
  }
};
var units = {
  "animal": {
    "bodyWeight": "kg",
    "dailyIntake": "kg/day",
    "dryMatterIntake": "kg DM/day",
    "milkYield": "kg/day",
    "weightGain": "kg/day"
  },
  "dryMatterBasis": {
    "ca": "%",
    "conc": "%",
    "cp": "%",
    "de": "Mcal",
    "hay": "%",
    "k": "%",
    "lys": "%",
    "mg": "%",
    "p": "%",
    "vita": "IU"
  },
  "economics": {
    "dietCost": "currency/day",
    "feedPrice": "currency/kg"
  },
  "feed": {
    "asFed": {
      "adf": "%",
      "amount": "kg",
      "ash": "%",
      "availableP": "%",
      "ca": "%",
      "cf": "%",
      "cl": "%",
      "co": "mg/kg",
      "cp": "%",
      "cu": "mg/kg",
      "de": "Mcal/kg",
      "dm": "%",
      "ee": "%",
      "fe": "mg/kg",
      "i": "mg/kg",
      "k": "%",
      "lys": "%",
      "me": "Kcal/kg",
      "metCys": "%",
      "methionine": "%",
      "mg": "%",
      "mn": "mg/kg",
      "na": "%",
      "ndf": "%",
      "nel": "Mcal/kg",
      "p": "%",
      "s": "%",
      "se": "mg/kg",
      "starch": "%",
      "sugar": "%",
      "tdn": "%",
      "vitA": "IU/kg",
      "vitD": "IU/kg",
      "vitE": "IU/kg",
      "zn": "mg/kg"
    },
    "dryMatterBasis": {
      "adf": "%DM",
      "ash": "%DM",
      "availableP": "%DM",
      "ca": "%DM",
      "cf": "%DM",
      "cl": "%DM",
      "co": "mg/kg DM",
      "cp": "%DM",
      "cu": "mg/kg DM",
      "de": "Mcal/kg DM",
      "ee": "%DM",
      "fe": "mg/kg DM",
      "i": "mg/kg DM",
      "k": "%DM",
      "lys": "%DM",
      "me": "Kcal/kg DM",
      "metCys": "%DM",
      "methionine": "%DM",
      "mg": "%DM",
      "mn": "mg/kg DM",
      "na": "%DM",
      "ndf": "%DM",
      "nel": "Mcal/kg DM",
      "p": "%DM",
      "s": "%DM",
      "se": "mg/kg DM",
      "starch": "%DM",
      "sugar": "%DM",
      "tdn": "%DM",
      "vitA": "IU/kg DM",
      "vitD": "IU/kg DM",
      "vitE": "IU/kg DM",
      "zn": "mg/kg DM"
    }
  },
  "feedConstraints": {
    "fraction": "%",
    "maxFraction": "%",
    "maxKg": "kg/day",
    "minKg": "kg/day",
    "warningFraction": "%",
    "warningKg": "kg/day"
  },
  "mineralUnits": {
    "co": "mg/Kg",
    "cu": "mg/Kg",
    "fe": "mg/Kg",
    "i": [
      "mg/Kg",
      "mg/Kg"
    ],
    "mn": "mg/Kg",
    "na": "%",
    "s": "%",
    "se": "mg/Kg",
    "zn": "mg/Kg"
  },
  "mineralsLimits": {
    "max": "g/day",
    "min": "g/day",
    "tolerance": "%"
  },
  "requirements": {
    "availableP": "g/day",
    "ca": "g/day",
    "cl": "g/day",
    "co": "mg/day",
    "cp": "g/day",
    "cu": "mg/day",
    "de": "Mcal/day",
    "fe": "mg/day",
    "i": "mg/day",
    "k": "g/day",
    "lys": "g/day",
    "me": "Kcal/day",
    "metCys": "g/day",
    "methionine": "g/day",
    "mg": "g/day",
    "mn": "mg/day",
    "na": "g/day",
    "nel": "Mcal/day",
    "p": "g/day",
    "s": "g/day",
    "se": "mg/day",
    "vitA": "IU/day",
    "vitD": "IU/day",
    "vitE": "IU/day",
    "zn": "mg/day"
  },
  "requirementsUnits": {
    "ca": "g",
    "cl": "g",
    "cp": "g",
    "de": "Mcal",
    "k": "g",
    "lys": "g",
    "mg": "g",
    "na": "g",
    "p": "g",
    "s": "g"
  },
  "solver": {
    "caEquation": "g/day",
    "clEquation": "g/day",
    "cpEquation": "kg/day",
    "deEquation": "Mcal/day",
    "decisionVariable": "kg/day",
    "kEquation": "g/day",
    "mgEquation": "g/day",
    "naEquation": "g/day",
    "objectiveCost": "currency/day",
    "pEquation": "g/day",
    "sEquation": "g/day",
    "traceMinerals": "mg/day"
  }
};

// ../feed-data-dairy/dist/index.js
var requirements2 = {
  "maintenance_mature_lactating_cows": {
    "400": {
      "ca": 16,
      "cp": 318,
      "me": 12,
      "ne_l": 7,
      "p": 11,
      "tdn": 3,
      "vit_a": 3e4,
      "vit_d": 12e3
    },
    "450": {
      "ca": 18,
      "cp": 341,
      "me": 13,
      "ne_l": 8,
      "p": 13,
      "tdn": 3,
      "vit_a": 34e3,
      "vit_d": 14e3
    },
    "500": {
      "ca": 20,
      "cp": 364,
      "me": 14,
      "ne_l": 8,
      "p": 14,
      "tdn": 4,
      "vit_a": 38e3,
      "vit_d": 15e3
    },
    "550": {
      "ca": 22,
      "cp": 386,
      "me": 15,
      "ne_l": 9,
      "p": 16,
      "tdn": 4,
      "vit_a": 42e3,
      "vit_d": 17e3
    },
    "600": {
      "ca": 24,
      "cp": 406,
      "me": 16,
      "ne_l": 10,
      "p": 17,
      "tdn": 4,
      "vit_a": 46e3,
      "vit_d": 18e3
    },
    "650": {
      "ca": 26,
      "cp": 428,
      "me": 17,
      "ne_l": 10,
      "p": 19,
      "tdn": 5,
      "vit_a": 49e3,
      "vit_d": 2e4
    },
    "700": {
      "ca": 28,
      "cp": 449,
      "me": 18,
      "ne_l": 11,
      "p": 20,
      "tdn": 5,
      "vit_a": 53e3,
      "vit_d": 21e3
    },
    "750": {
      "ca": 30,
      "cp": 468,
      "me": 19,
      "ne_l": 11,
      "p": 21,
      "tdn": 5,
      "vit_a": 57e3,
      "vit_d": 23e3
    },
    "800": {
      "ca": 32,
      "cp": 486,
      "me": 20,
      "ne_l": 12,
      "p": 23,
      "tdn": 5,
      "vit_a": 61e3,
      "vit_d": 24e3
    }
  },
  "maintenance_plus_last_2_months_gestation": {
    "400": {
      "ca": 26,
      "cp": 890,
      "me": 15,
      "ne_l": 9,
      "p": 16,
      "tdn": 4,
      "vit_a": 3e4,
      "vit_d": 12e3
    },
    "450": {
      "ca": 30,
      "cp": 973,
      "me": 17,
      "ne_l": 10,
      "p": 18,
      "tdn": 5,
      "vit_a": 34e3,
      "vit_d": 14e3
    },
    "500": {
      "ca": 33,
      "cp": 1053,
      "me": 18,
      "ne_l": 11,
      "p": 20,
      "tdn": 5,
      "vit_a": 38e3,
      "vit_d": 15e3
    },
    "550": {
      "ca": 36,
      "cp": 1131,
      "me": 19,
      "ne_l": 12,
      "p": 22,
      "tdn": 5,
      "vit_a": 42e3,
      "vit_d": 17e3
    },
    "600": {
      "ca": 39,
      "cp": 1207,
      "me": 21,
      "ne_l": 13,
      "p": 24,
      "tdn": 6,
      "vit_a": 46e3,
      "vit_d": 18e3
    },
    "650": {
      "ca": 43,
      "cp": 1281,
      "me": 22,
      "ne_l": 13,
      "p": 26,
      "tdn": 6,
      "vit_a": 49e3,
      "vit_d": 2e4
    },
    "700": {
      "ca": 46,
      "cp": 1355,
      "me": 23,
      "ne_l": 14,
      "p": 28,
      "tdn": 6,
      "vit_a": 53e3,
      "vit_d": 21e3
    },
    "750": {
      "ca": 49,
      "cp": 1427,
      "me": 24,
      "ne_l": 15,
      "p": 30,
      "tdn": 7,
      "vit_a": 57e3,
      "vit_d": 23e3
    },
    "800": {
      "ca": 53,
      "cp": 1497,
      "me": 26,
      "ne_l": 16,
      "p": 32,
      "tdn": 7,
      "vit_a": 61e3,
      "vit_d": 24e3
    }
  }
};
var units2 = {
  "animal": {
    "bodyWeight": "kg",
    "dailyIntake": "kg/day",
    "dryMatterIntake": "kg DM/day",
    "milkYield": "kg/day",
    "weightGain": "kg/day"
  },
  "dryMatterIntake": {
    "units": "% BW"
  },
  "economics": {
    "dietCost": "currency/day",
    "feedPrice": "currency/kg"
  },
  "feed": {
    "asFed": {
      "adf": "%",
      "amount": "kg",
      "ash": "%",
      "availableP": "%",
      "ca": "%",
      "cf": "%",
      "cl": "%",
      "co": "mg/kg",
      "cp": "%",
      "cu": "mg/kg",
      "de": "Mcal/kg",
      "dm": "%",
      "ee": "%",
      "fe": "mg/kg",
      "i": "mg/kg",
      "k": "%",
      "lys": "%",
      "me": "Kcal/kg",
      "metCys": "%",
      "methionine": "%",
      "mg": "%",
      "mn": "mg/kg",
      "na": "%",
      "ndf": "%",
      "nel": "Mcal/kg",
      "p": "%",
      "s": "%",
      "se": "mg/kg",
      "starch": "%",
      "sugar": "%",
      "tdn": "%",
      "vitA": "IU/kg",
      "vitD": "IU/kg",
      "vitE": "IU/kg",
      "zn": "mg/kg"
    },
    "dryMatterBasis": {
      "adf": "%DM",
      "ash": "%DM",
      "availableP": "%DM",
      "ca": "%DM",
      "cf": "%DM",
      "cl": "%DM",
      "co": "mg/kg DM",
      "cp": "%DM",
      "cu": "mg/kg DM",
      "de": "Mcal/kg DM",
      "ee": "%DM",
      "fe": "mg/kg DM",
      "i": "mg/kg DM",
      "k": "%DM",
      "lys": "%DM",
      "me": "Kcal/kg DM",
      "metCys": "%DM",
      "methionine": "%DM",
      "mg": "%DM",
      "mn": "mg/kg DM",
      "na": "%DM",
      "ndf": "%DM",
      "nel": "Mcal/kg DM",
      "p": "%DM",
      "s": "%DM",
      "se": "mg/kg DM",
      "starch": "%DM",
      "sugar": "%DM",
      "tdn": "%DM",
      "vitA": "IU/kg DM",
      "vitD": "IU/kg DM",
      "vitE": "IU/kg DM",
      "zn": "mg/kg DM"
    }
  },
  "feedConstraints": {
    "fraction": "%",
    "maxFraction": "%",
    "maxKg": "kg/day",
    "minKg": "kg/day",
    "warningFraction": "%",
    "warningKg": "kg/day"
  },
  "mineralsLimits": {
    "max": "g/day",
    "min": "g/day",
    "tolerance": "%"
  },
  "requirements": {
    "availableP": "g/day",
    "ca": "g/day",
    "cl": "g/day",
    "co": "mg/day",
    "cp": "g/day",
    "cu": "mg/day",
    "de": "Mcal/day",
    "fe": "mg/day",
    "i": "mg/day",
    "k": "g/day",
    "lys": "g/day",
    "me": "Kcal/day",
    "metCys": "g/day",
    "methionine": "g/day",
    "mg": "g/day",
    "mn": "mg/day",
    "na": "g/day",
    "nel": "Mcal/day",
    "p": "g/day",
    "s": "g/day",
    "se": "mg/day",
    "vitA": "IU/day",
    "vitD": "IU/day",
    "vitE": "IU/day",
    "zn": "mg/day"
  },
  "requirementsUnits": {
    "ca": "g",
    "cp": "g",
    "me": "Mcal",
    "ne_l": "Mcal",
    "p": "g",
    "tdn": "Kg",
    "vit_a": "UI",
    "vit_d": "UI"
  },
  "solver": {
    "caEquation": "g/day",
    "clEquation": "g/day",
    "cpEquation": "kg/day",
    "deEquation": "Mcal/day",
    "decisionVariable": "kg/day",
    "kEquation": "g/day",
    "mgEquation": "g/day",
    "naEquation": "g/day",
    "objectiveCost": "currency/day",
    "pEquation": "g/day",
    "sEquation": "g/day",
    "traceMinerals": "mg/day"
  }
};

// ../feed-data-beef/dist/index.js
var requirements3 = {
  "heifer": {
    "requirements": {
      "100": [
        {
          "ca": 4,
          "daily_gain": 0,
          "digestible_protein": 0.1,
          "dm": 2.1,
          "neg": 0,
          "nem": 2.43,
          "p": 4,
          "roughage": 100,
          "tdn": 1.2,
          "total_protein": 0.18
        },
        {
          "ca": 14,
          "daily_gain": 0.5,
          "digestible_protein": 0.25,
          "dm": 3,
          "neg": 0.99,
          "nem": 2.43,
          "p": 11,
          "roughage": 70,
          "tdn": 1.9,
          "total_protein": 0.37
        },
        {
          "ca": 19,
          "daily_gain": 0.7,
          "digestible_protein": 0.29,
          "dm": 2.9,
          "neg": 1.44,
          "nem": 2.43,
          "p": 14,
          "roughage": 50,
          "tdn": 2.1,
          "total_protein": 0.42
        },
        {
          "ca": 24,
          "daily_gain": 0.9,
          "digestible_protein": 0.34,
          "dm": 3,
          "neg": 1.92,
          "nem": 2.43,
          "p": 19,
          "roughage": 25,
          "tdn": 2.3,
          "total_protein": 0.48
        },
        {
          "ca": 29,
          "daily_gain": 1.1,
          "digestible_protein": 0.39,
          "dm": 3,
          "neg": 2.43,
          "nem": 2.43,
          "p": 19,
          "roughage": 15,
          "tdn": 2.5,
          "total_protein": 0.53
        }
      ],
      "150": [
        {
          "ca": 5,
          "daily_gain": 0,
          "digestible_protein": 0.14,
          "dm": 2.8,
          "neg": 0,
          "nem": 3.3,
          "p": 4,
          "roughage": 100,
          "tdn": 1.6,
          "total_protein": 0.24
        },
        {
          "ca": 14,
          "daily_gain": 0.5,
          "digestible_protein": 0.29,
          "dm": 4.1,
          "neg": 1.34,
          "nem": 3.3,
          "p": 12,
          "roughage": 70,
          "tdn": 2.6,
          "total_protein": 0.45
        },
        {
          "ca": 18,
          "daily_gain": 0.7,
          "digestible_protein": 0.33,
          "dm": 4,
          "neg": 1.95,
          "nem": 3.3,
          "p": 14,
          "roughage": 50,
          "tdn": 2.8,
          "total_protein": 0.5
        },
        {
          "ca": 23,
          "daily_gain": 0.9,
          "digestible_protein": 0.37,
          "dm": 4,
          "neg": 2.6,
          "nem": 3.3,
          "p": 17,
          "roughage": 25,
          "tdn": 3.1,
          "total_protein": 0.54
        },
        {
          "ca": 28,
          "daily_gain": 1.1,
          "digestible_protein": 0.42,
          "dm": 4,
          "neg": 3.3,
          "nem": 3.3,
          "p": 20,
          "roughage": 15,
          "tdn": 3.4,
          "total_protein": 0.6
        }
      ],
      "200": [
        {
          "ca": 6,
          "daily_gain": 0,
          "digestible_protein": 0.17,
          "dm": 3.5,
          "neg": 0,
          "nem": 4.1,
          "p": 6,
          "roughage": 100,
          "tdn": 1.9,
          "total_protein": 0.3
        },
        {
          "ca": 10,
          "daily_gain": 0.3,
          "digestible_protein": 0.29,
          "dm": 5.4,
          "neg": 0.95,
          "nem": 4.1,
          "p": 10,
          "roughage": 100,
          "tdn": 3,
          "total_protein": 0.49
        },
        {
          "ca": 14,
          "daily_gain": 0.5,
          "digestible_protein": 0.35,
          "dm": 6,
          "neg": 1.66,
          "nem": 4.1,
          "p": 13,
          "roughage": 80,
          "tdn": 3.5,
          "total_protein": 0.58
        },
        {
          "ca": 18,
          "daily_gain": 0.7,
          "digestible_protein": 0.39,
          "dm": 6,
          "neg": 2.42,
          "nem": 4.1,
          "p": 16,
          "roughage": 70,
          "tdn": 3.8,
          "total_protein": 0.61
        },
        {
          "ca": 22,
          "daily_gain": 0.9,
          "digestible_protein": 0.4,
          "dm": 5.3,
          "neg": 3.23,
          "nem": 4.1,
          "p": 17,
          "roughage": 35,
          "tdn": 4,
          "total_protein": 0.62
        },
        {
          "ca": 25,
          "daily_gain": 1.1,
          "digestible_protein": 0.43,
          "dm": 5,
          "neg": 4.09,
          "nem": 4.1,
          "p": 19,
          "roughage": 15,
          "tdn": 4.3,
          "total_protein": 0.64
        }
      ],
      "250": [
        {
          "ca": 7,
          "daily_gain": 0,
          "digestible_protein": 0.2,
          "dm": 4.1,
          "neg": 0,
          "nem": 4.84,
          "p": 7,
          "roughage": 100,
          "tdn": 2.3,
          "total_protein": 0.35
        },
        {
          "ca": 12,
          "daily_gain": 0.3,
          "digestible_protein": 0.33,
          "dm": 6.4,
          "neg": 1.13,
          "nem": 4.84,
          "p": 12,
          "roughage": 100,
          "tdn": 3.5,
          "total_protein": 0.57
        },
        {
          "ca": 13,
          "daily_gain": 0.5,
          "digestible_protein": 0.37,
          "dm": 6,
          "neg": 1.66,
          "nem": 4.84,
          "p": 13,
          "roughage": 80,
          "tdn": 3.5,
          "total_protein": 0.62
        },
        {
          "ca": 17,
          "daily_gain": 0.7,
          "digestible_protein": 0.38,
          "dm": 5.8,
          "neg": 2.86,
          "nem": 4.84,
          "p": 15,
          "roughage": 55,
          "tdn": 4.1,
          "total_protein": 0.62
        },
        {
          "ca": 21,
          "daily_gain": 0.9,
          "digestible_protein": 0.42,
          "dm": 5.9,
          "neg": 3.81,
          "nem": 4.84,
          "p": 17,
          "roughage": 45,
          "tdn": 4.6,
          "total_protein": 0.65
        },
        {
          "ca": 25,
          "daily_gain": 1.1,
          "digestible_protein": 0.48,
          "dm": 6.2,
          "neg": 4.84,
          "nem": 4.84,
          "p": 20,
          "roughage": 20,
          "tdn": 5.2,
          "total_protein": 0.74
        },
        {
          "ca": 27,
          "daily_gain": 1.2,
          "digestible_protein": 0.49,
          "dm": 6.3,
          "neg": 5.37,
          "nem": 4.84,
          "p": 21,
          "roughage": 15,
          "tdn": 5.4,
          "total_protein": 0.75
        }
      ],
      "300": [
        {
          "ca": 9,
          "daily_gain": 0,
          "digestible_protein": 0.23,
          "dm": 4.7,
          "neg": 0,
          "nem": 5.55,
          "p": 9,
          "roughage": 100,
          "tdn": 2.6,
          "total_protein": 0.4
        },
        {
          "ca": 13,
          "daily_gain": 0.3,
          "digestible_protein": 0.36,
          "dm": 7.4,
          "neg": 1.29,
          "nem": 5.55,
          "p": 13,
          "roughage": 100,
          "tdn": 4,
          "total_protein": 0.63
        },
        {
          "ca": 14,
          "daily_gain": 0.3,
          "digestible_protein": 0.4,
          "dm": 7.4,
          "neg": 2.25,
          "nem": 5.55,
          "p": 14,
          "roughage": 80,
          "tdn": 4.5,
          "total_protein": 0.65
        },
        {
          "ca": 16,
          "daily_gain": 0.7,
          "digestible_protein": 0.4,
          "dm": 6.6,
          "neg": 3.37,
          "nem": 5.55,
          "p": 15,
          "roughage": 55,
          "tdn": 4.7,
          "total_protein": 0.67
        },
        {
          "ca": 20,
          "daily_gain": 0.9,
          "digestible_protein": 0.44,
          "dm": 7.9,
          "neg": 4.37,
          "nem": 5.55,
          "p": 17,
          "roughage": 45,
          "tdn": 5,
          "total_protein": 0.7
        },
        {
          "ca": 23,
          "daily_gain": 1.1,
          "digestible_protein": 0.49,
          "dm": 7.5,
          "neg": 5.55,
          "nem": 5.55,
          "p": 20,
          "roughage": 20,
          "tdn": 6,
          "total_protein": 0.78
        },
        {
          "ca": 24,
          "daily_gain": 1.2,
          "digestible_protein": 0.5,
          "dm": 7.2,
          "neg": 6.16,
          "nem": 5.55,
          "p": 20,
          "roughage": 15,
          "tdn": 6.2,
          "total_protein": 0.79
        }
      ],
      "350": [
        {
          "ca": 10,
          "daily_gain": 0,
          "digestible_protein": 0.26,
          "dm": 5.3,
          "neg": 0,
          "nem": 6.24,
          "p": 10,
          "roughage": 100,
          "tdn": 2.9,
          "total_protein": 0.46
        },
        {
          "ca": 15,
          "daily_gain": 0.3,
          "digestible_protein": 0.39,
          "dm": 8.2,
          "neg": 1.45,
          "nem": 6.24,
          "p": 15,
          "roughage": 100,
          "tdn": 4.6,
          "total_protein": 0.69
        },
        {
          "ca": 15,
          "daily_gain": 0.5,
          "digestible_protein": 0.42,
          "dm": 8.3,
          "neg": 2.52,
          "nem": 6.24,
          "p": 15,
          "roughage": 80,
          "tdn": 5.4,
          "total_protein": 0.73
        },
        {
          "ca": 17,
          "daily_gain": 0.7,
          "digestible_protein": 0.43,
          "dm": 7.9,
          "neg": 3.68,
          "nem": 6.24,
          "p": 16,
          "roughage": 55,
          "tdn": 5.4,
          "total_protein": 0.73
        },
        {
          "ca": 17,
          "daily_gain": 0.9,
          "digestible_protein": 0.46,
          "dm": 8.1,
          "neg": 4.91,
          "nem": 6.24,
          "p": 17,
          "roughage": 35,
          "tdn": 6,
          "total_protein": 0.77
        },
        {
          "ca": 20,
          "daily_gain": 1.1,
          "digestible_protein": 0.5,
          "dm": 8.3,
          "neg": 6.23,
          "nem": 6.24,
          "p": 19,
          "roughage": 20,
          "tdn": 6.6,
          "total_protein": 0.81
        },
        {
          "ca": 21,
          "daily_gain": 1.2,
          "digestible_protein": 0.5,
          "dm": 8.3,
          "neg": 6.91,
          "nem": 6.24,
          "p": 20,
          "roughage": 15,
          "tdn": 6.9,
          "total_protein": 0.81
        }
      ],
      "400": [
        {
          "ca": 11,
          "daily_gain": 0,
          "digestible_protein": 0.29,
          "dm": 5.9,
          "neg": 0,
          "nem": 6.89,
          "p": 11,
          "roughage": 100,
          "tdn": 3.3,
          "total_protein": 0.51
        },
        {
          "ca": 16,
          "daily_gain": 0.3,
          "digestible_protein": 0.43,
          "dm": 9.1,
          "neg": 1.61,
          "nem": 6.89,
          "p": 16,
          "roughage": 100,
          "tdn": 5,
          "total_protein": 0.76
        },
        {
          "ca": 16,
          "daily_gain": 0.5,
          "digestible_protein": 0.46,
          "dm": 8.7,
          "neg": 2.79,
          "nem": 6.89,
          "p": 15,
          "roughage": 80,
          "tdn": 5.4,
          "total_protein": 0.79
        },
        {
          "ca": 16,
          "daily_gain": 0.7,
          "digestible_protein": 0.46,
          "dm": 8.7,
          "neg": 4.06,
          "nem": 6.89,
          "p": 16,
          "roughage": 55,
          "tdn": 6,
          "total_protein": 0.79
        },
        {
          "ca": 17,
          "daily_gain": 0.9,
          "digestible_protein": 0.46,
          "dm": 8.4,
          "neg": 5.43,
          "nem": 6.89,
          "p": 17,
          "roughage": 20,
          "tdn": 6.5,
          "total_protein": 0.79
        },
        {
          "ca": 19,
          "daily_gain": 1.1,
          "digestible_protein": 0.49,
          "dm": 8.3,
          "neg": 6.88,
          "nem": 6.89,
          "p": 18,
          "roughage": 15,
          "tdn": 7.2,
          "total_protein": 0.81
        }
      ],
      "450": [
        {
          "ca": 12,
          "daily_gain": 0,
          "digestible_protein": 0.31,
          "dm": 6.4,
          "neg": 0,
          "nem": 7.52,
          "p": 12,
          "roughage": 100,
          "tdn": 3.6,
          "total_protein": 0.55
        },
        {
          "ca": 16,
          "daily_gain": 0.2,
          "digestible_protein": 0.42,
          "dm": 8.7,
          "neg": 1.14,
          "nem": 7.52,
          "p": 16,
          "roughage": 100,
          "tdn": 4.8,
          "total_protein": 0.72
        },
        {
          "ca": 17,
          "daily_gain": 0.5,
          "digestible_protein": 0.46,
          "dm": 9.3,
          "neg": 3.05,
          "nem": 7.52,
          "p": 16,
          "roughage": 75,
          "tdn": 5.9,
          "total_protein": 0.8
        },
        {
          "ca": 18,
          "daily_gain": 0.8,
          "digestible_protein": 0.48,
          "dm": 9.1,
          "neg": 5.17,
          "nem": 7.52,
          "p": 17,
          "roughage": 40,
          "tdn": 6.8,
          "total_protein": 0.82
        },
        {
          "ca": 19,
          "daily_gain": 1,
          "digestible_protein": 0.48,
          "dm": 8.3,
          "neg": 6.71,
          "nem": 7.52,
          "p": 19,
          "roughage": 12,
          "tdn": 7.4,
          "total_protein": 0.83
        }
      ]
    }
  },
  "steer": {
    "requirements": {
      "100": [
        {
          "ca": 4,
          "daily_gain": 0,
          "digestible_protein": 0.1,
          "dm": 2.1,
          "neg": 0,
          "nem": 2.43,
          "p": 4,
          "roughage": 100,
          "tdn": 1.2,
          "total_protein": 0.18
        },
        {
          "ca": 14,
          "daily_gain": 0.5,
          "digestible_protein": 0.24,
          "dm": 2.9,
          "neg": 0.89,
          "nem": 2.43,
          "p": 11,
          "roughage": 70,
          "tdn": 1.8,
          "total_protein": 0.36
        },
        {
          "ca": 19,
          "daily_gain": 0.7,
          "digestible_protein": 0.28,
          "dm": 2.7,
          "neg": 1.27,
          "nem": 2.43,
          "p": 13,
          "roughage": 50,
          "tdn": 2,
          "total_protein": 0.4
        },
        {
          "ca": 24,
          "daily_gain": 0.9,
          "digestible_protein": 0.33,
          "dm": 2.8,
          "neg": 1.68,
          "nem": 2.43,
          "p": 16,
          "roughage": 25,
          "tdn": 2.1,
          "total_protein": 0.46
        },
        {
          "ca": 28,
          "daily_gain": 1.1,
          "digestible_protein": 0.36,
          "dm": 2.7,
          "neg": 2.1,
          "nem": 2.43,
          "p": 19,
          "roughage": 15,
          "tdn": 2.3,
          "total_protein": 0.49
        }
      ],
      "150": [
        {
          "ca": 5,
          "daily_gain": 0,
          "digestible_protein": 0.13,
          "dm": 2.8,
          "neg": 0,
          "nem": 3.3,
          "p": 5,
          "roughage": 100,
          "tdn": 1.6,
          "total_protein": 0.23
        },
        {
          "ca": 14,
          "daily_gain": 0.5,
          "digestible_protein": 0.28,
          "dm": 4,
          "neg": 1.2,
          "nem": 3.3,
          "p": 12,
          "roughage": 70,
          "tdn": 2.5,
          "total_protein": 0.44
        },
        {
          "ca": 18,
          "daily_gain": 0.7,
          "digestible_protein": 0.33,
          "dm": 3.9,
          "neg": 1.73,
          "nem": 3.3,
          "p": 14,
          "roughage": 50,
          "tdn": 2.7,
          "total_protein": 0.49
        },
        {
          "ca": 23,
          "daily_gain": 0.9,
          "digestible_protein": 0.37,
          "dm": 3.8,
          "neg": 2.27,
          "nem": 3.3,
          "p": 17,
          "roughage": 25,
          "tdn": 3,
          "total_protein": 0.54
        },
        {
          "ca": 28,
          "daily_gain": 1.1,
          "digestible_protein": 0.41,
          "dm": 3.7,
          "neg": 2.84,
          "nem": 3.3,
          "p": 20,
          "roughage": 15,
          "tdn": 3.1,
          "total_protein": 0.58
        }
      ],
      "200": [
        {
          "ca": 6,
          "daily_gain": 0,
          "digestible_protein": 0.17,
          "dm": 3.5,
          "neg": 0,
          "nem": 4.1,
          "p": 6,
          "roughage": 100,
          "tdn": 1.9,
          "total_protein": 0.3
        },
        {
          "ca": 14,
          "daily_gain": 0.5,
          "digestible_protein": 0.35,
          "dm": 5.8,
          "neg": 1.49,
          "nem": 4.1,
          "p": 13,
          "roughage": 80,
          "tdn": 3.4,
          "total_protein": 0.57
        },
        {
          "ca": 18,
          "daily_gain": 0.7,
          "digestible_protein": 0.39,
          "dm": 5.7,
          "neg": 2.14,
          "nem": 4.1,
          "p": 16,
          "roughage": 70,
          "tdn": 3.6,
          "total_protein": 0.61
        },
        {
          "ca": 23,
          "daily_gain": 0.9,
          "digestible_protein": 0.41,
          "dm": 4.9,
          "neg": 2.82,
          "nem": 4.1,
          "p": 18,
          "roughage": 35,
          "tdn": 3.7,
          "total_protein": 0.61
        },
        {
          "ca": 27,
          "daily_gain": 1.1,
          "digestible_protein": 0.43,
          "dm": 4.6,
          "neg": 3.52,
          "nem": 4.1,
          "p": 20,
          "roughage": 15,
          "tdn": 3.9,
          "total_protein": 0.63
        }
      ],
      "250": [
        {
          "ca": 8,
          "daily_gain": 0,
          "digestible_protein": 0.2,
          "dm": 4.4,
          "neg": 0,
          "nem": 4.84,
          "p": 8,
          "roughage": 100,
          "tdn": 2.3,
          "total_protein": 0.35
        },
        {
          "ca": 18,
          "daily_gain": 0.7,
          "digestible_protein": 0.39,
          "dm": 5.8,
          "neg": 2.53,
          "nem": 4.84,
          "p": 16,
          "roughage": 55,
          "tdn": 4,
          "total_protein": 0.62
        },
        {
          "ca": 22,
          "daily_gain": 0.9,
          "digestible_protein": 0.44,
          "dm": 6.2,
          "neg": 3.33,
          "nem": 4.84,
          "p": 19,
          "roughage": 45,
          "tdn": 4.5,
          "total_protein": 0.69
        },
        {
          "ca": 26,
          "daily_gain": 1.1,
          "digestible_protein": 0.48,
          "dm": 6,
          "neg": 4.17,
          "nem": 4.84,
          "p": 21,
          "roughage": 20,
          "tdn": 4.7,
          "total_protein": 0.73
        },
        {
          "ca": 30,
          "daily_gain": 1.3,
          "digestible_protein": 0.51,
          "dm": 6,
          "neg": 5.04,
          "nem": 4.84,
          "p": 23,
          "roughage": 15,
          "tdn": 5,
          "total_protein": 0.76
        }
      ],
      "300": [
        {
          "ca": 9,
          "daily_gain": 0,
          "digestible_protein": 0.23,
          "dm": 4.7,
          "neg": 0,
          "nem": 5.55,
          "p": 9,
          "roughage": 100,
          "tdn": 2.6,
          "total_protein": 0.4
        },
        {
          "ca": 22,
          "daily_gain": 0.9,
          "digestible_protein": 0.5,
          "dm": 4.7,
          "neg": 3.82,
          "nem": 5.55,
          "p": 19,
          "roughage": 45,
          "tdn": 5.4,
          "total_protein": 0.81
        },
        {
          "ca": 25,
          "daily_gain": 1.1,
          "digestible_protein": 0.52,
          "dm": 7.6,
          "neg": 4.78,
          "nem": 5.55,
          "p": 22,
          "roughage": 20,
          "tdn": 6,
          "total_protein": 0.82
        },
        {
          "ca": 29,
          "daily_gain": 1.3,
          "digestible_protein": 0.54,
          "dm": 7.1,
          "neg": 5.77,
          "nem": 5.55,
          "p": 23,
          "roughage": 15,
          "tdn": 6.1,
          "total_protein": 0.83
        },
        {
          "ca": 31,
          "daily_gain": 1.4,
          "digestible_protein": 0.57,
          "dm": 7.3,
          "neg": 6.29,
          "nem": 5.55,
          "p": 25,
          "roughage": 15,
          "tdn": 6.2,
          "total_protein": 0.87
        }
      ],
      "350": [
        {
          "ca": 10,
          "daily_gain": 0,
          "digestible_protein": 0.26,
          "dm": 5.3,
          "neg": 0,
          "nem": 6.24,
          "p": 10,
          "roughage": 100,
          "tdn": 2.9,
          "total_protein": 0.46
        },
        {
          "ca": 20,
          "daily_gain": 0.9,
          "digestible_protein": 0.49,
          "dm": 8,
          "neg": 4.29,
          "nem": 6.24,
          "p": 18,
          "roughage": 45,
          "tdn": 5.8,
          "total_protein": 0.8
        },
        {
          "ca": 23,
          "daily_gain": 1.1,
          "digestible_protein": 0.52,
          "dm": 8,
          "neg": 5.36,
          "nem": 6.24,
          "p": 20,
          "roughage": 20,
          "tdn": 6.2,
          "total_protein": 0.83
        },
        {
          "ca": 26,
          "daily_gain": 1.3,
          "digestible_protein": 0.55,
          "dm": 8.2,
          "neg": 6.48,
          "nem": 6.24,
          "p": 22,
          "roughage": 15,
          "tdn": 6.8,
          "total_protein": 0.87
        },
        {
          "ca": 28,
          "daily_gain": 1.4,
          "digestible_protein": 0.57,
          "dm": 8.2,
          "neg": 7.06,
          "nem": 6.24,
          "p": 24,
          "roughage": 15,
          "tdn": 7,
          "total_protein": 0.9
        }
      ],
      "400": [
        {
          "ca": 11,
          "daily_gain": 0,
          "digestible_protein": 0.29,
          "dm": 5.9,
          "neg": 0,
          "nem": 6.89,
          "p": 11,
          "roughage": 100,
          "tdn": 3.3,
          "total_protein": 0.51
        },
        {
          "ca": 21,
          "daily_gain": 0.9,
          "digestible_protein": 0.54,
          "dm": 10,
          "neg": 5.33,
          "nem": 6.89,
          "p": 20,
          "roughage": 45,
          "tdn": 6.8,
          "total_protein": 0.87
        },
        {
          "ca": 23,
          "daily_gain": 1.1,
          "digestible_protein": 0.54,
          "dm": 8.5,
          "neg": 6.54,
          "nem": 6.89,
          "p": 21,
          "roughage": 20,
          "tdn": 7,
          "total_protein": 0.87
        },
        {
          "ca": 25,
          "daily_gain": 1.3,
          "digestible_protein": 0.56,
          "dm": 8.6,
          "neg": 7.16,
          "nem": 6.89,
          "p": 22,
          "roughage": 15,
          "tdn": 7.3,
          "total_protein": 0.9
        },
        {
          "ca": 26,
          "daily_gain": 1.4,
          "digestible_protein": 0.59,
          "dm": 9,
          "neg": 7.8,
          "nem": 6.89,
          "p": 23,
          "roughage": 15,
          "tdn": 7.7,
          "total_protein": 0.94
        }
      ],
      "450": [
        {
          "ca": 12,
          "daily_gain": 0,
          "digestible_protein": 0.31,
          "dm": 6.4,
          "neg": 0,
          "nem": 7.52,
          "p": 12,
          "roughage": 100,
          "tdn": 3.6,
          "total_protein": 0.54
        },
        {
          "ca": 22,
          "daily_gain": 1,
          "digestible_protein": 0.57,
          "dm": 10.3,
          "neg": 5.82,
          "nem": 7.52,
          "p": 20,
          "roughage": 45,
          "tdn": 7.4,
          "total_protein": 0.96
        },
        {
          "ca": 23,
          "daily_gain": 1.2,
          "digestible_protein": 0.58,
          "dm": 10.2,
          "neg": 7.14,
          "nem": 7.52,
          "p": 22,
          "roughage": 20,
          "tdn": 7.9,
          "total_protein": 0.97
        },
        {
          "ca": 24,
          "daily_gain": 1.3,
          "digestible_protein": 0.59,
          "dm": 9.3,
          "neg": 7.83,
          "nem": 7.52,
          "p": 23,
          "roughage": 15,
          "tdn": 8,
          "total_protein": 0.97
        },
        {
          "ca": 25,
          "daily_gain": 1.4,
          "digestible_protein": 0.6,
          "dm": 9.8,
          "neg": 8.52,
          "nem": 7.52,
          "p": 23,
          "roughage": 15,
          "tdn": 8.4,
          "total_protein": 0.98
        }
      ],
      "500": [
        {
          "ca": 13,
          "daily_gain": 0,
          "digestible_protein": 0.34,
          "dm": 7,
          "neg": 0,
          "nem": 8.14,
          "p": 13,
          "roughage": 100,
          "tdn": 3.8,
          "total_protein": 0.6
        },
        {
          "ca": 19,
          "daily_gain": 0.9,
          "digestible_protein": 0.56,
          "dm": 10.5,
          "neg": 5.6,
          "nem": 8.14,
          "p": 19,
          "roughage": 45,
          "tdn": 7.5,
          "total_protein": 0.95
        },
        {
          "ca": 20,
          "daily_gain": 1.1,
          "digestible_protein": 0.57,
          "dm": 10.4,
          "neg": 7.01,
          "nem": 8.14,
          "p": 20,
          "roughage": 20,
          "tdn": 8.1,
          "total_protein": 0.96
        },
        {
          "ca": 21,
          "daily_gain": 1.2,
          "digestible_protein": 0.58,
          "dm": 9.6,
          "neg": 7.73,
          "nem": 8.14,
          "p": 21,
          "roughage": 15,
          "tdn": 8,
          "total_protein": 0.97
        },
        {
          "ca": 22,
          "daily_gain": 1.3,
          "digestible_protein": 0.6,
          "dm": 10,
          "neg": 8.47,
          "nem": 8.14,
          "p": 22,
          "roughage": 15,
          "tdn": 8.7,
          "total_protein": 0.97
        }
      ]
    }
  }
};
var units3 = {
  "animal": {
    "bodyWeight": "kg",
    "dailyIntake": "kg/day",
    "dryMatterIntake": "kg DM/day",
    "milkYield": "kg/day",
    "weightGain": "kg/day"
  },
  "economics": {
    "dietCost": "currency/day",
    "feedPrice": "currency/kg"
  },
  "feed": {
    "asFed": {
      "adf": "%",
      "amount": "kg",
      "ash": "%",
      "availableP": "%",
      "ca": "%",
      "cf": "%",
      "cl": "%",
      "co": "mg/kg",
      "cp": "%",
      "cu": "mg/kg",
      "de": "Mcal/kg",
      "dm": "%",
      "ee": "%",
      "fe": "mg/kg",
      "i": "mg/kg",
      "k": "%",
      "lys": "%",
      "me": "Kcal/kg",
      "metCys": "%",
      "methionine": "%",
      "mg": "%",
      "mn": "mg/kg",
      "na": "%",
      "ndf": "%",
      "nel": "Mcal/kg",
      "p": "%",
      "s": "%",
      "se": "mg/kg",
      "starch": "%",
      "sugar": "%",
      "tdn": "%",
      "vitA": "IU/kg",
      "vitD": "IU/kg",
      "vitE": "IU/kg",
      "zn": "mg/kg"
    },
    "dryMatterBasis": {
      "adf": "%DM",
      "ash": "%DM",
      "availableP": "%DM",
      "ca": "%DM",
      "cf": "%DM",
      "cl": "%DM",
      "co": "mg/kg DM",
      "cp": "%DM",
      "cu": "mg/kg DM",
      "de": "Mcal/kg DM",
      "ee": "%DM",
      "fe": "mg/kg DM",
      "i": "mg/kg DM",
      "k": "%DM",
      "lys": "%DM",
      "me": "Kcal/kg DM",
      "metCys": "%DM",
      "methionine": "%DM",
      "mg": "%DM",
      "mn": "mg/kg DM",
      "na": "%DM",
      "ndf": "%DM",
      "nel": "Mcal/kg DM",
      "p": "%DM",
      "s": "%DM",
      "se": "mg/kg DM",
      "starch": "%DM",
      "sugar": "%DM",
      "tdn": "%DM",
      "vitA": "IU/kg DM",
      "vitD": "IU/kg DM",
      "vitE": "IU/kg DM",
      "zn": "mg/kg DM"
    }
  },
  "feedConstraints": {
    "fraction": "%",
    "maxFraction": "%",
    "maxKg": "kg/day",
    "minKg": "kg/day",
    "warningFraction": "%",
    "warningKg": "kg/day"
  },
  "mineralsLimits": {
    "max": "g/day",
    "min": "g/day",
    "tolerance": "%"
  },
  "requirements": {
    "availableP": "g/day",
    "ca": "g/day",
    "cl": "g/day",
    "co": "mg/day",
    "cp": "g/day",
    "cu": "mg/day",
    "de": "Mcal/day",
    "fe": "mg/day",
    "i": "mg/day",
    "k": "g/day",
    "lys": "g/day",
    "me": "Kcal/day",
    "metCys": "g/day",
    "methionine": "g/day",
    "mg": "g/day",
    "mn": "mg/day",
    "na": "g/day",
    "nel": "Mcal/day",
    "p": "g/day",
    "s": "g/day",
    "se": "mg/day",
    "vitA": "IU/day",
    "vitD": "IU/day",
    "vitE": "IU/day",
    "zn": "mg/day"
  },
  "requirementsUnits": {
    "heifer": {
      "ca": "g",
      "daily_gain": "Kg",
      "digestible_protein": "Kg",
      "dm": "Kg",
      "neg": "Mcal",
      "nem": "Mcal",
      "p": "g",
      "roughage": "%",
      "tdn": "Kg",
      "total_protein": "Kg"
    },
    "steer": {
      "ca": "g",
      "daily_gain": "Kg",
      "digestible_protein": "Kg",
      "dm": "Kg",
      "neg": "Mcal",
      "nem": "Mcal",
      "p": "g",
      "roughage": "%",
      "tdn": "Kg",
      "total_protein": "Kg"
    }
  },
  "solver": {
    "caEquation": "g/day",
    "clEquation": "g/day",
    "cpEquation": "kg/day",
    "deEquation": "Mcal/day",
    "decisionVariable": "kg/day",
    "kEquation": "g/day",
    "mgEquation": "g/day",
    "naEquation": "g/day",
    "objectiveCost": "currency/day",
    "pEquation": "g/day",
    "sEquation": "g/day",
    "traceMinerals": "mg/day"
  }
};

// ../feed-data-goat/dist/index.js
var requirements4 = {
  "additional_requirements": {
    "growth_weight_gain": {
      "100g_per_day": {
        "ca": 1,
        "dm_2_0_bw": 0,
        "dm_2_0_total": 0.36,
        "dm_2_4_bw": 0,
        "dm_2_4_total": 0.3,
        "p": 0.7,
        "tdn": 200,
        "tp": 28
      },
      "300g_per_day": {
        "ca": 2,
        "dm_2_0_bw": 0,
        "dm_2_0_total": 0.54,
        "dm_2_4_bw": 0,
        "dm_2_4_total": 0.45,
        "p": 1.4,
        "tdn": 300,
        "tp": 42
      },
      "50g_per_day": {
        "ca": 1,
        "dm_2_0_bw": 0,
        "dm_2_0_total": 0.18,
        "dm_2_4_bw": 0,
        "dm_2_4_total": 0.15,
        "p": 0.7,
        "tdn": 100,
        "tp": 14
      }
    },
    "late_pregnancy": {
      "all_sizes": {
        "ca": 2,
        "dm_2_0_bw": 0,
        "dm_2_0_total": 0.71,
        "dm_2_4_bw": 0,
        "dm_2_4_total": 0.59,
        "p": 1.4,
        "tdn": 397,
        "tp": 82
      }
    },
    "milk_production_per_kg": {
      "2.5_fat": {
        "ca": 2,
        "dm_2_0_bw": 0,
        "dm_2_0_total": 0,
        "dm_2_4_bw": 0,
        "dm_2_4_total": 0,
        "p": 1.4,
        "tdn": 333,
        "tp": 59
      },
      "3.0_fat": {
        "ca": 2,
        "dm_2_0_bw": 0,
        "dm_2_0_total": 0,
        "dm_2_4_bw": 0,
        "dm_2_4_total": 0,
        "p": 1.4,
        "tdn": 337,
        "tp": 64
      },
      "3.5_fat": {
        "ca": 2,
        "dm_2_0_bw": 0,
        "dm_2_0_total": 0,
        "dm_2_4_bw": 0,
        "dm_2_4_total": 0,
        "p": 1.4,
        "tdn": 342,
        "tp": 68
      },
      "4.0_fat": {
        "ca": 3,
        "dm_2_0_bw": 0,
        "dm_2_0_total": 0,
        "dm_2_4_bw": 0,
        "dm_2_4_total": 0,
        "p": 2.1,
        "tdn": 346,
        "tp": 72
      },
      "4.5_fat": {
        "ca": 3,
        "dm_2_0_bw": 0,
        "dm_2_0_total": 0,
        "dm_2_4_bw": 0,
        "dm_2_4_total": 0,
        "p": 2.1,
        "tdn": 351,
        "tp": 77
      },
      "5.0_fat": {
        "ca": 3,
        "dm_2_0_bw": 0,
        "dm_2_0_total": 0,
        "dm_2_4_bw": 0,
        "dm_2_4_total": 0,
        "p": 2.1,
        "tdn": 356,
        "tp": 82
      }
    }
  },
  "goat_requirements": {
    "maintenance_only": {
      "10_kg": {
        "ca": 1,
        "dm_2_0_bw": 2.8,
        "dm_2_0_total": 0.28,
        "dm_2_4_bw": 2.4,
        "dm_2_4_total": 0.24,
        "p": 0.7,
        "tdn": 159,
        "tp": 22
      },
      "20_kg": {
        "ca": 1,
        "dm_2_0_bw": 2.4,
        "dm_2_0_total": 0.48,
        "dm_2_4_bw": 2,
        "dm_2_4_total": 0.4,
        "p": 0.7,
        "tdn": 267,
        "tp": 38
      },
      "30_kg": {
        "ca": 2,
        "dm_2_0_bw": 2.2,
        "dm_2_0_total": 0.65,
        "dm_2_4_bw": 1.8,
        "dm_2_4_total": 0.54,
        "p": 1.4,
        "tdn": 362,
        "tp": 51
      },
      "40_kg": {
        "ca": 2,
        "dm_2_0_bw": 2,
        "dm_2_0_total": 0.81,
        "dm_2_4_bw": 1.7,
        "dm_2_4_total": 0.67,
        "p": 1.4,
        "tdn": 448,
        "tp": 63
      },
      "50_kg": {
        "ca": 3,
        "dm_2_0_bw": 1.9,
        "dm_2_0_total": 0.95,
        "dm_2_4_bw": 1.6,
        "dm_2_4_total": 0.79,
        "p": 2.1,
        "tdn": 530,
        "tp": 75
      },
      "60_kg": {
        "ca": 3,
        "dm_2_0_bw": 1.8,
        "dm_2_0_total": 1.09,
        "dm_2_4_bw": 1.5,
        "dm_2_4_total": 0.91,
        "p": 2.1,
        "tdn": 608,
        "tp": 86
      },
      "70_kg": {
        "ca": 4,
        "dm_2_0_bw": 1.8,
        "dm_2_0_total": 1.23,
        "dm_2_4_bw": 1.5,
        "dm_2_4_total": 1.02,
        "p": 2.8,
        "tdn": 682,
        "tp": 96
      }
    },
    "maintenance_plus_high_activity": {
      "100_kg": {
        "ca": 8,
        "dm_2_0_bw": 2.8,
        "dm_2_0_total": 2.81,
        "dm_2_4_bw": 2.3,
        "dm_2_4_total": 2.34,
        "p": 5.6,
        "tdn": 1559,
        "tp": 215
      },
      "10_kg": {
        "ca": 2,
        "dm_2_0_bw": 5,
        "dm_2_0_total": 0.5,
        "dm_2_4_bw": 4.2,
        "dm_2_4_total": 0.42,
        "p": 1.4,
        "tdn": 278,
        "tp": 38
      },
      "20_kg": {
        "ca": 2,
        "dm_2_0_bw": 4.2,
        "dm_2_0_total": 0.84,
        "dm_2_4_bw": 3.5,
        "dm_2_4_total": 0.7,
        "p": 1.4,
        "tdn": 467,
        "tp": 64
      },
      "30_kg": {
        "ca": 3,
        "dm_2_0_bw": 3.8,
        "dm_2_0_total": 1.14,
        "dm_2_4_bw": 3.2,
        "dm_2_4_total": 0.95,
        "p": 2.1,
        "tdn": 634,
        "tp": 87
      },
      "40_kg": {
        "ca": 4,
        "dm_2_0_bw": 3.5,
        "dm_2_0_total": 1.41,
        "dm_2_4_bw": 3,
        "dm_2_4_total": 1.18,
        "p": 2.8,
        "tdn": 784,
        "tp": 108
      },
      "50_kg": {
        "ca": 5,
        "dm_2_0_bw": 3.3,
        "dm_2_0_total": 1.67,
        "dm_2_4_bw": 2.7,
        "dm_2_4_total": 1.39,
        "p": 3.5,
        "tdn": 928,
        "tp": 128
      },
      "60_kg": {
        "ca": 6,
        "dm_2_0_bw": 3.2,
        "dm_2_0_total": 1.92,
        "dm_2_4_bw": 2.7,
        "dm_2_4_total": 1.6,
        "p": 4.2,
        "tdn": 1064,
        "tp": 146
      },
      "70_kg": {
        "ca": 6,
        "dm_2_0_bw": 3,
        "dm_2_0_total": 2.14,
        "dm_2_4_bw": 2.6,
        "dm_2_4_total": 1.79,
        "p": 4.2,
        "tdn": 1194,
        "tp": 165
      },
      "80_kg": {
        "ca": 7,
        "dm_2_0_bw": 3,
        "dm_2_0_total": 2.37,
        "dm_2_4_bw": 2.5,
        "dm_2_4_total": 1.98,
        "p": 4.9,
        "tdn": 1320,
        "tp": 182
      },
      "90_kg": {
        "ca": 8,
        "dm_2_0_bw": 2.9,
        "dm_2_0_total": 2.59,
        "dm_2_4_bw": 2.4,
        "dm_2_4_total": 2.16,
        "p": 5.6,
        "tdn": 1442,
        "tp": 198
      }
    },
    "maintenance_plus_low_activity": {
      "100_kg": {
        "ca": 6,
        "dm_2_0_bw": 2,
        "dm_2_0_total": 2,
        "dm_2_4_bw": 1.7,
        "dm_2_4_total": 1.67,
        "p": 4.2,
        "tdn": 1114,
        "tp": 153
      },
      "10_kg": {
        "ca": 1,
        "dm_2_0_bw": 3.6,
        "dm_2_0_total": 0.36,
        "dm_2_4_bw": 3,
        "dm_2_4_total": 0.3,
        "p": 0.7,
        "tdn": 199,
        "tp": 27
      },
      "20_kg": {
        "ca": 2,
        "dm_2_0_bw": 3,
        "dm_2_0_total": 0.6,
        "dm_2_4_bw": 2.5,
        "dm_2_4_total": 0.5,
        "p": 1.4,
        "tdn": 334,
        "tp": 46
      },
      "30_kg": {
        "ca": 2,
        "dm_2_0_bw": 2.7,
        "dm_2_0_total": 0.81,
        "dm_2_4_bw": 2.2,
        "dm_2_4_total": 0.67,
        "p": 1.4,
        "tdn": 452,
        "tp": 62
      },
      "40_kg": {
        "ca": 3,
        "dm_2_0_bw": 2.5,
        "dm_2_0_total": 1.01,
        "dm_2_4_bw": 2.1,
        "dm_2_4_total": 0.84,
        "p": 2.1,
        "tdn": 560,
        "tp": 77
      },
      "50_kg": {
        "ca": 4,
        "dm_2_0_bw": 2.4,
        "dm_2_0_total": 1.19,
        "dm_2_4_bw": 2,
        "dm_2_4_total": 0.99,
        "p": 2.8,
        "tdn": 662,
        "tp": 91
      },
      "60_kg": {
        "ca": 4,
        "dm_2_0_bw": 2.3,
        "dm_2_0_total": 1.36,
        "dm_2_4_bw": 1.9,
        "dm_2_4_total": 1.14,
        "p": 2.8,
        "tdn": 760,
        "tp": 105
      },
      "70_kg": {
        "ca": 5,
        "dm_2_0_bw": 2.2,
        "dm_2_0_total": 1.54,
        "dm_2_4_bw": 1.8,
        "dm_2_4_total": 1.28,
        "p": 3.5,
        "tdn": 852,
        "tp": 118
      },
      "80_kg": {
        "ca": 5,
        "dm_2_0_bw": 2.1,
        "dm_2_0_total": 1.7,
        "dm_2_4_bw": 1.8,
        "dm_2_4_total": 1.41,
        "p": 3.5,
        "tdn": 942,
        "tp": 130
      },
      "90_kg": {
        "ca": 6,
        "dm_2_0_bw": 2.1,
        "dm_2_0_total": 1.85,
        "dm_2_4_bw": 1.7,
        "dm_2_4_total": 1.54,
        "p": 4.2,
        "tdn": 1030,
        "tp": 142
      }
    },
    "maintenance_plus_medium_activity": {
      "100_kg": {
        "ca": 7,
        "dm_2_0_bw": 2.4,
        "dm_2_0_total": 2.41,
        "dm_2_4_bw": 2,
        "dm_2_4_total": 2.01,
        "p": 4.9,
        "tdn": 1336,
        "tp": 184
      },
      "10_kg": {
        "ca": 1,
        "dm_2_0_bw": 4.3,
        "dm_2_0_total": 0.43,
        "dm_2_4_bw": 3.6,
        "dm_2_4_total": 0.36,
        "p": 0.7,
        "tdn": 239,
        "tp": 33
      },
      "20_kg": {
        "ca": 2,
        "dm_2_0_bw": 3.6,
        "dm_2_0_total": 0.72,
        "dm_2_4_bw": 3,
        "dm_2_4_total": 0.6,
        "p": 1.4,
        "tdn": 400,
        "tp": 55
      },
      "30_kg": {
        "ca": 3,
        "dm_2_0_bw": 3.3,
        "dm_2_0_total": 0.98,
        "dm_2_4_bw": 2.7,
        "dm_2_4_total": 0.81,
        "p": 2.1,
        "tdn": 543,
        "tp": 74
      },
      "40_kg": {
        "ca": 4,
        "dm_2_0_bw": 3,
        "dm_2_0_total": 1.21,
        "dm_2_4_bw": 2.5,
        "dm_2_4_total": 1.01,
        "p": 2.8,
        "tdn": 672,
        "tp": 93
      },
      "50_kg": {
        "ca": 4,
        "dm_2_0_bw": 2.9,
        "dm_2_0_total": 1.43,
        "dm_2_4_bw": 2.4,
        "dm_2_4_total": 1.19,
        "p": 2.8,
        "tdn": 795,
        "tp": 110
      },
      "60_kg": {
        "ca": 5,
        "dm_2_0_bw": 2.7,
        "dm_2_0_total": 1.64,
        "dm_2_4_bw": 2.3,
        "dm_2_4_total": 1.37,
        "p": 3.5,
        "tdn": 912,
        "tp": 126
      },
      "70_kg": {
        "ca": 6,
        "dm_2_0_bw": 2.6,
        "dm_2_0_total": 1.84,
        "dm_2_4_bw": 2.2,
        "dm_2_4_total": 1.53,
        "p": 4.2,
        "tdn": 1023,
        "tp": 141
      },
      "80_kg": {
        "ca": 6,
        "dm_2_0_bw": 2.5,
        "dm_2_0_total": 2.03,
        "dm_2_4_bw": 2.1,
        "dm_2_4_total": 1.69,
        "p": 4.2,
        "tdn": 1131,
        "tp": 156
      },
      "90_kg": {
        "ca": 7,
        "dm_2_0_bw": 2.5,
        "dm_2_0_total": 2.22,
        "dm_2_4_bw": 2,
        "dm_2_4_total": 1.85,
        "p": 4.9,
        "tdn": 1236,
        "tp": 170
      }
    }
  }
};
var units4 = {
  "animal": {
    "bodyWeight": "kg",
    "dailyIntake": "kg/day",
    "dryMatterIntake": "kg DM/day",
    "milkYield": "kg/day",
    "weightGain": "kg/day"
  },
  "economics": {
    "dietCost": "currency/day",
    "feedPrice": "currency/kg"
  },
  "feed": {
    "asFed": {
      "adf": "%",
      "amount": "kg",
      "ash": "%",
      "availableP": "%",
      "ca": "%",
      "cf": "%",
      "cl": "%",
      "co": "mg/kg",
      "cp": "%",
      "cu": "mg/kg",
      "de": "Mcal/kg",
      "dm": "%",
      "ee": "%",
      "fe": "mg/kg",
      "i": "mg/kg",
      "k": "%",
      "lys": "%",
      "me": "Kcal/kg",
      "metCys": "%",
      "methionine": "%",
      "mg": "%",
      "mn": "mg/kg",
      "na": "%",
      "ndf": "%",
      "nel": "Mcal/kg",
      "p": "%",
      "s": "%",
      "se": "mg/kg",
      "starch": "%",
      "sugar": "%",
      "tdn": "%",
      "vitA": "IU/kg",
      "vitD": "IU/kg",
      "vitE": "IU/kg",
      "zn": "mg/kg"
    },
    "dryMatterBasis": {
      "adf": "%DM",
      "ash": "%DM",
      "availableP": "%DM",
      "ca": "%DM",
      "cf": "%DM",
      "cl": "%DM",
      "co": "mg/kg DM",
      "cp": "%DM",
      "cu": "mg/kg DM",
      "de": "Mcal/kg DM",
      "ee": "%DM",
      "fe": "mg/kg DM",
      "i": "mg/kg DM",
      "k": "%DM",
      "lys": "%DM",
      "me": "Kcal/kg DM",
      "metCys": "%DM",
      "methionine": "%DM",
      "mg": "%DM",
      "mn": "mg/kg DM",
      "na": "%DM",
      "ndf": "%DM",
      "nel": "Mcal/kg DM",
      "p": "%DM",
      "s": "%DM",
      "se": "mg/kg DM",
      "starch": "%DM",
      "sugar": "%DM",
      "tdn": "%DM",
      "vitA": "IU/kg DM",
      "vitD": "IU/kg DM",
      "vitE": "IU/kg DM",
      "zn": "mg/kg DM"
    }
  },
  "feedConstraints": {
    "fraction": "%",
    "maxFraction": "%",
    "maxKg": "kg/day",
    "minKg": "kg/day",
    "warningFraction": "%",
    "warningKg": "kg/day"
  },
  "mineralsLimits": {
    "max": "g/day",
    "min": "g/day",
    "tolerance": "%"
  },
  "requirements": {
    "availableP": "g/day",
    "ca": "g/day",
    "cl": "g/day",
    "co": "mg/day",
    "cp": "g/day",
    "cu": "mg/day",
    "de": "Mcal/day",
    "fe": "mg/day",
    "i": "mg/day",
    "k": "g/day",
    "lys": "g/day",
    "me": "Kcal/day",
    "metCys": "g/day",
    "methionine": "g/day",
    "mg": "g/day",
    "mn": "mg/day",
    "na": "g/day",
    "nel": "Mcal/day",
    "p": "g/day",
    "s": "g/day",
    "se": "mg/day",
    "vitA": "IU/day",
    "vitD": "IU/day",
    "vitE": "IU/day",
    "zn": "mg/day"
  },
  "solver": {
    "caEquation": "g/day",
    "clEquation": "g/day",
    "cpEquation": "kg/day",
    "deEquation": "Mcal/day",
    "decisionVariable": "kg/day",
    "kEquation": "g/day",
    "mgEquation": "g/day",
    "naEquation": "g/day",
    "objectiveCost": "currency/day",
    "pEquation": "g/day",
    "sEquation": "g/day",
    "traceMinerals": "mg/day"
  }
};

// ../feed-data-sheep/dist/index.js
var requirements5 = {
  "concentrationsPercent": {
    "early_weaned_lambs": {
      "10": {
        "ca": 0.82,
        "concentrate": 90,
        "cp": 26.2,
        "forage": 10,
        "p": 0.38,
        "tdn": 80
      },
      "20": {
        "ca": 0.54,
        "concentrate": 85,
        "cp": 16.9,
        "forage": 15,
        "p": 0.24,
        "tdn": 78
      },
      "30": {
        "ca": 0.51,
        "concentrate": 85,
        "cp": 15.1,
        "forage": 15,
        "p": 0.24,
        "tdn": 78
      },
      "40": {
        "ca": 0.55,
        "concentrate": 85,
        "cp": 14.5,
        "forage": 15,
        "p": 0.28,
        "tdn": 78
      },
      "50": {
        "ca": 0.55,
        "concentrate": 85,
        "cp": 14.5,
        "forage": 15,
        "p": 0.28,
        "tdn": 78
      },
      "60": {
        "ca": 0.55,
        "concentrate": 85,
        "cp": 14.5,
        "forage": 15,
        "p": 0.28,
        "tdn": 78
      }
    },
    "ewe_lambs": {
      "gestation_early": {
        "55": {
          "ca": 0.35,
          "concentrate": 15,
          "cp": 10.6,
          "forage": 85,
          "p": 0.22,
          "tdn": 59
        }
      },
      "gestation_late_high_rate": {
        "55": {
          "ca": 0.48,
          "concentrate": 40,
          "cp": 12.8,
          "forage": 60,
          "p": 0.25,
          "tdn": 66
        }
      },
      "gestation_late_moderate_rate": {
        "55": {
          "ca": 0.39,
          "concentrate": 30,
          "cp": 11.8,
          "forage": 70,
          "p": 0.22,
          "tdn": 63
        }
      },
      "lactation_early_singles": {
        "55": {
          "ca": 0.3,
          "concentrate": 40,
          "cp": 13.1,
          "forage": 60,
          "p": 0.22,
          "tdn": 66
        }
      },
      "lactation_early_twins": {
        "55": {
          "ca": 0.37,
          "concentrate": 50,
          "cp": 13.7,
          "forage": 50,
          "p": 0.26,
          "tdn": 69
        }
      }
    },
    "ewes": {
      "flushing": {
        "70": {
          "ca": 0.32,
          "concentrate": 15,
          "cp": 9.1,
          "forage": 85,
          "p": 0.18,
          "tdn": 59
        }
      },
      "gestation_early": {
        "70": {
          "ca": 0.25,
          "concentrate": 0,
          "cp": 9.3,
          "forage": 100,
          "p": 0.2,
          "tdn": 55
        }
      },
      "gestation_late_singles_or_lactation_late_singles": {
        "70": {
          "ca": 0.35,
          "concentrate": 15,
          "cp": 10.7,
          "forage": 85,
          "p": 0.23,
          "tdn": 59
        }
      },
      "gestation_late_twins_high_rate": {
        "70": {
          "ca": 0.4,
          "concentrate": 35,
          "cp": 11.3,
          "forage": 65,
          "p": 0.24,
          "tdn": 65
        }
      },
      "lactation_early_singles_or_lactation_late_twins": {
        "70": {
          "ca": 0.32,
          "concentrate": 35,
          "cp": 13.4,
          "forage": 65,
          "p": 0.26,
          "tdn": 65
        }
      },
      "lactation_early_twins": {
        "70": {
          "ca": 0.39,
          "concentrate": 35,
          "cp": 15,
          "forage": 65,
          "p": 0.29,
          "tdn": 65
        }
      },
      "maintenance": {
        "70": {
          "ca": 0.2,
          "concentrate": 0,
          "cp": 9.4,
          "forage": 100,
          "p": 0.2,
          "tdn": 55
        }
      }
    },
    "lambs_finishing": {
      "30": {
        "ca": 0.51,
        "concentrate": 60,
        "cp": 14.7,
        "forage": 40,
        "p": 0.24,
        "tdn": 72
      },
      "40": {
        "ca": 0.42,
        "concentrate": 75,
        "cp": 11.6,
        "forage": 25,
        "p": 0.21,
        "tdn": 76
      },
      "50": {
        "ca": 0.35,
        "concentrate": 80,
        "cp": 10,
        "forage": 20,
        "p": 0.19,
        "tdn": 77
      }
    },
    "replacement_ewe_lambs": {
      "30": {
        "ca": 0.53,
        "concentrate": 35,
        "cp": 12.8,
        "forage": 65,
        "p": 0.22,
        "tdn": 65
      },
      "40": {
        "ca": 0.42,
        "concentrate": 35,
        "cp": 10.2,
        "forage": 65,
        "p": 0.18,
        "tdn": 65
      },
      "50": {
        "ca": 0.31,
        "concentrate": 15,
        "cp": 9.1,
        "forage": 85,
        "p": 0.17,
        "tdn": 59
      },
      "60": {
        "ca": 0.31,
        "concentrate": 15,
        "cp": 9.1,
        "forage": 85,
        "p": 0.17,
        "tdn": 59
      },
      "70": {
        "ca": 0.31,
        "concentrate": 15,
        "cp": 9.1,
        "forage": 85,
        "p": 0.17,
        "tdn": 59
      }
    },
    "replacement_ram_lambs": {
      "40": {
        "ca": 0.43,
        "concentrate": 30,
        "cp": 13.5,
        "forage": 70,
        "p": 0.21,
        "tdn": 63
      },
      "60": {
        "ca": 0.35,
        "concentrate": 30,
        "cp": 11,
        "forage": 70,
        "p": 0.18,
        "tdn": 63
      },
      "80": {
        "ca": 0.3,
        "concentrate": 30,
        "cp": 9.6,
        "forage": 70,
        "p": 0.16,
        "tdn": 63
      },
      "90": {
        "ca": 0.3,
        "concentrate": 30,
        "cp": 9.6,
        "forage": 70,
        "p": 0.16,
        "tdn": 63
      },
      "100": {
        "ca": 0.3,
        "concentrate": 30,
        "cp": 9.6,
        "forage": 70,
        "p": 0.16,
        "tdn": 63
      }
    }
  },
  "requirements": {
    "first_lambs_gestation_early": {
      "40": {
        "ca": 5.5,
        "cp": 156,
        "dm": 1.4,
        "dm_percent": 3.5,
        "p": 3,
        "tdn": 0.83
      },
      "50": {
        "ca": 5.2,
        "cp": 159,
        "dm": 1.5,
        "dm_percent": 3,
        "p": 3.1,
        "tdn": 0.88
      },
      "60": {
        "ca": 5.5,
        "cp": 161,
        "dm": 1.6,
        "dm_percent": 2.7,
        "p": 3.4,
        "tdn": 0.94
      }
    },
    "first_lambs_gestation_late": {
      "40": {
        "ca": 6.4,
        "cp": 187,
        "dm": 1.5,
        "dm_percent": 3.8,
        "p": 3.1,
        "tdn": 0.94
      },
      "50": {
        "ca": 6.3,
        "cp": 189,
        "dm": 1.6,
        "dm_percent": 3.2,
        "p": 3.4,
        "tdn": 1
      },
      "60": {
        "ca": 6.6,
        "cp": 192,
        "dm": 1.7,
        "dm_percent": 2.8,
        "p": 3.8,
        "tdn": 1.07
      }
    },
    "first_lambs_lactation_singles": {
      "40": {
        "ca": 6,
        "cp": 257,
        "dm": 1.7,
        "dm_percent": 4.2,
        "p": 4.3,
        "tdn": 1.12
      },
      "50": {
        "ca": 6.5,
        "cp": 282,
        "dm": 2.1,
        "dm_percent": 4.2,
        "p": 4.7,
        "tdn": 1.39
      },
      "60": {
        "ca": 6.8,
        "cp": 295,
        "dm": 2.3,
        "dm_percent": 3.8,
        "p": 5.1,
        "tdn": 1.52
      }
    },
    "first_lambs_lactation_twins": {
      "40": {
        "ca": 8.4,
        "cp": 306,
        "dm": 2.1,
        "dm_percent": 5.2,
        "p": 5.6,
        "tdn": 1.45
      },
      "50": {
        "ca": 8.7,
        "cp": 321,
        "dm": 2.3,
        "dm_percent": 4.6,
        "p": 6,
        "tdn": 1.59
      },
      "60": {
        "ca": 9,
        "cp": 336,
        "dm": 2.5,
        "dm_percent": 4.2,
        "p": 6.4,
        "tdn": 1.72
      }
    },
    "flushing": {
      "50": {
        "ca": 5.3,
        "cp": 150,
        "dm": 1.6,
        "dm_percent": 3.2,
        "p": 2.6,
        "tdn": 0.94
      },
      "60": {
        "ca": 5.5,
        "cp": 157,
        "dm": 1.7,
        "dm_percent": 2.8,
        "p": 2.9,
        "tdn": 1
      },
      "70": {
        "ca": 5.7,
        "cp": 164,
        "dm": 1.8,
        "dm_percent": 2.6,
        "p": 3.2,
        "tdn": 1.06
      }
    },
    "gestation_early": {
      "50": {
        "ca": 2.9,
        "cp": 112,
        "dm": 1.2,
        "dm_percent": 2.4,
        "p": 2.1,
        "tdn": 0.67
      },
      "60": {
        "ca": 3.2,
        "cp": 121,
        "dm": 1.3,
        "dm_percent": 2.2,
        "p": 2.5,
        "tdn": 0.72
      },
      "70": {
        "ca": 3.5,
        "cp": 130,
        "dm": 1.4,
        "dm_percent": 2,
        "p": 2.9,
        "tdn": 0.77
      }
    },
    "gestation_late_singles": {
      "50": {
        "ca": 5.9,
        "cp": 175,
        "dm": 1.6,
        "dm_percent": 3.2,
        "p": 4.8,
        "tdn": 0.94
      },
      "60": {
        "ca": 6,
        "cp": 184,
        "dm": 1.7,
        "dm_percent": 2.8,
        "p": 5.2,
        "tdn": 1
      },
      "70": {
        "ca": 6.2,
        "cp": 193,
        "dm": 1.8,
        "dm_percent": 2.6,
        "p": 5.6,
        "tdn": 1.06
      }
    },
    "lactation_early_singles": {
      "50": {
        "ca": 8.9,
        "cp": 304,
        "dm": 2.1,
        "dm_percent": 4.2,
        "p": 6.1,
        "tdn": 1.36
      },
      "60": {
        "ca": 9.1,
        "cp": 319,
        "dm": 2.3,
        "dm_percent": 3.8,
        "p": 6.6,
        "tdn": 1.5
      },
      "70": {
        "ca": 9.3,
        "cp": 334,
        "dm": 2.5,
        "dm_percent": 3.6,
        "p": 7,
        "tdn": 1.63
      }
    },
    "lactation_early_twins": {
      "50": {
        "ca": 10.5,
        "cp": 389,
        "dm": 2.4,
        "dm_percent": 4.8,
        "p": 7.3,
        "tdn": 1.56
      },
      "60": {
        "ca": 10.7,
        "cp": 405,
        "dm": 2.6,
        "dm_percent": 4.3,
        "p": 7.7,
        "tdn": 1.69
      },
      "70": {
        "ca": 11,
        "cp": 420,
        "dm": 2.8,
        "dm_percent": 4,
        "p": 8.1,
        "tdn": 1.82
      }
    },
    "lactation_late_singles": {
      "50": {
        "ca": 5.9,
        "cp": 175,
        "dm": 1.6,
        "dm_percent": 3.2,
        "p": 4.8,
        "tdn": 0.94
      },
      "60": {
        "ca": 6,
        "cp": 184,
        "dm": 1.7,
        "dm_percent": 2.8,
        "p": 5.2,
        "tdn": 1
      },
      "70": {
        "ca": 6.2,
        "cp": 193,
        "dm": 1.8,
        "dm_percent": 2.6,
        "p": 5.6,
        "tdn": 1.06
      }
    },
    "lactation_late_twins": {
      "50": {
        "ca": 8.9,
        "cp": 304,
        "dm": 2.1,
        "dm_percent": 4.2,
        "p": 6.1,
        "tdn": 1.36
      },
      "60": {
        "ca": 9.1,
        "cp": 319,
        "dm": 2.3,
        "dm_percent": 3.8,
        "p": 6.6,
        "tdn": 1.5
      },
      "70": {
        "ca": 9.3,
        "cp": 334,
        "dm": 2.5,
        "dm_percent": 3.6,
        "p": 7,
        "tdn": 1.63
      }
    },
    "lambs_early_weaned_moderate": {
      "10": {
        "ca": 4,
        "cp": 127,
        "dm": 0.5,
        "dm_percent": 5,
        "p": 1.9,
        "tdn": 0.4
      },
      "20": {
        "ca": 5.4,
        "cp": 167,
        "dm": 1,
        "dm_percent": 5,
        "p": 2.5,
        "tdn": 0.8
      },
      "30": {
        "ca": 6.7,
        "cp": 191,
        "dm": 1.3,
        "dm_percent": 4.3,
        "p": 3.2,
        "tdn": 1
      },
      "40": {
        "ca": 7.7,
        "cp": 202,
        "dm": 1.5,
        "dm_percent": 3.8,
        "p": 3.9,
        "tdn": 1.16
      },
      "50": {
        "ca": 7,
        "cp": 181,
        "dm": 1.5,
        "dm_percent": 3,
        "p": 3.8,
        "tdn": 1.16
      }
    },
    "lambs_early_weaned_rapid": {
      "10": {
        "ca": 4.9,
        "cp": 157,
        "dm": 0.6,
        "dm_percent": 6,
        "p": 2.2,
        "tdn": 0.48
      },
      "20": {
        "ca": 6.5,
        "cp": 205,
        "dm": 1.2,
        "dm_percent": 6,
        "p": 2.9,
        "tdn": 0.92
      },
      "30": {
        "ca": 7.2,
        "cp": 216,
        "dm": 1.4,
        "dm_percent": 4.7,
        "p": 3.4,
        "tdn": 1.1
      },
      "40": {
        "ca": 8.6,
        "cp": 234,
        "dm": 1.5,
        "dm_percent": 3.8,
        "p": 4.3,
        "tdn": 1.14
      },
      "50": {
        "ca": 9.4,
        "cp": 240,
        "dm": 1.7,
        "dm_percent": 3.4,
        "p": 4.8,
        "tdn": 1.29
      },
      "60": {
        "ca": 8.2,
        "cp": 240,
        "dm": 1.7,
        "dm_percent": 2.8,
        "p": 4.5,
        "tdn": 1.29
      }
    },
    "lambs_finishing": {
      "30": {
        "ca": 6.6,
        "cp": 191,
        "dm": 1.3,
        "dm_percent": 4.3,
        "p": 3.2,
        "tdn": 0.94
      },
      "40": {
        "ca": 6.6,
        "cp": 185,
        "dm": 1.6,
        "dm_percent": 4,
        "p": 3.3,
        "tdn": 1.22
      },
      "50": {
        "ca": 5.6,
        "cp": 160,
        "dm": 1.6,
        "dm_percent": 3.2,
        "p": 3,
        "tdn": 1.23
      }
    },
    "maintenance": {
      "50": {
        "ca": 2,
        "cp": 95,
        "dm": 1,
        "dm_percent": 2,
        "p": 1.8,
        "tdn": 0.55
      },
      "60": {
        "ca": 2.3,
        "cp": 104,
        "dm": 1.1,
        "dm_percent": 1.8,
        "p": 2.1,
        "tdn": 0.61
      },
      "70": {
        "ca": 2.5,
        "cp": 113,
        "dm": 1.2,
        "dm_percent": 1.7,
        "p": 2.4,
        "tdn": 0.66
      }
    },
    "replacement_ewe_lambs": {
      "30": {
        "ca": 6.4,
        "cp": 185,
        "dm": 1.2,
        "dm_percent": 4,
        "p": 2.6,
        "tdn": 0.78
      },
      "40": {
        "ca": 5.9,
        "cp": 176,
        "dm": 1.4,
        "dm_percent": 3.5,
        "p": 2.6,
        "tdn": 0.91
      },
      "50": {
        "ca": 4.8,
        "cp": 136,
        "dm": 1.5,
        "dm_percent": 3,
        "p": 2.4,
        "tdn": 0.88
      }
    },
    "replacement_ram_lambs": {
      "40": {
        "ca": 7.8,
        "cp": 243,
        "dm": 1.8,
        "dm_percent": 4.5,
        "p": 3.7,
        "tdn": 1.1
      },
      "60": {
        "ca": 8.4,
        "cp": 263,
        "dm": 2.4,
        "dm_percent": 4,
        "p": 4.2,
        "tdn": 1.5
      },
      "80": {
        "ca": 8.5,
        "cp": 268,
        "dm": 2.8,
        "dm_percent": 3.5,
        "p": 4.6,
        "tdn": 1.8
      }
    }
  }
};
var units5 = {
  "animal": {
    "bodyWeight": "kg",
    "dailyIntake": "kg/day",
    "dryMatterIntake": "kg DM/day",
    "milkYield": "kg/day",
    "weightGain": "kg/day"
  },
  "economics": {
    "dietCost": "currency/day",
    "feedPrice": "currency/kg"
  },
  "feed": {
    "asFed": {
      "adf": "%",
      "amount": "kg",
      "ash": "%",
      "availableP": "%",
      "ca": "%",
      "cf": "%",
      "cl": "%",
      "co": "mg/kg",
      "cp": "%",
      "cu": "mg/kg",
      "de": "Mcal/kg",
      "dm": "%",
      "ee": "%",
      "fe": "mg/kg",
      "i": "mg/kg",
      "k": "%",
      "lys": "%",
      "me": "Kcal/kg",
      "metCys": "%",
      "methionine": "%",
      "mg": "%",
      "mn": "mg/kg",
      "na": "%",
      "ndf": "%",
      "nel": "Mcal/kg",
      "p": "%",
      "s": "%",
      "se": "mg/kg",
      "starch": "%",
      "sugar": "%",
      "tdn": "%",
      "vitA": "IU/kg",
      "vitD": "IU/kg",
      "vitE": "IU/kg",
      "zn": "mg/kg"
    },
    "dryMatterBasis": {
      "adf": "%DM",
      "ash": "%DM",
      "availableP": "%DM",
      "ca": "%DM",
      "cf": "%DM",
      "cl": "%DM",
      "co": "mg/kg DM",
      "cp": "%DM",
      "cu": "mg/kg DM",
      "de": "Mcal/kg DM",
      "ee": "%DM",
      "fe": "mg/kg DM",
      "i": "mg/kg DM",
      "k": "%DM",
      "lys": "%DM",
      "me": "Kcal/kg DM",
      "metCys": "%DM",
      "methionine": "%DM",
      "mg": "%DM",
      "mn": "mg/kg DM",
      "na": "%DM",
      "ndf": "%DM",
      "nel": "Mcal/kg DM",
      "p": "%DM",
      "s": "%DM",
      "se": "mg/kg DM",
      "starch": "%DM",
      "sugar": "%DM",
      "tdn": "%DM",
      "vitA": "IU/kg DM",
      "vitD": "IU/kg DM",
      "vitE": "IU/kg DM",
      "zn": "mg/kg DM"
    }
  },
  "feedConstraints": {
    "fraction": "%",
    "maxFraction": "%",
    "maxKg": "kg/day",
    "minKg": "kg/day",
    "warningFraction": "%",
    "warningKg": "kg/day"
  },
  "mineralsLimits": {
    "max": "g/day",
    "min": "g/day",
    "tolerance": "%"
  },
  "requirements": {
    "availableP": "g/day",
    "ca": "g/day",
    "cl": "g/day",
    "co": "mg/day",
    "cp": "g/day",
    "cu": "mg/day",
    "de": "Mcal/day",
    "fe": "mg/day",
    "i": "mg/day",
    "k": "g/day",
    "lys": "g/day",
    "me": "Kcal/day",
    "metCys": "g/day",
    "methionine": "g/day",
    "mg": "g/day",
    "mn": "mg/day",
    "na": "g/day",
    "nel": "Mcal/day",
    "p": "g/day",
    "s": "g/day",
    "se": "mg/day",
    "vitA": "IU/day",
    "vitD": "IU/day",
    "vitE": "IU/day",
    "zn": "mg/day"
  },
  "requirementsUnits": {
    "ca": "g",
    "cp": "g",
    "dm": "Kg",
    "dm_percent": "% Body Weight",
    "p": "g",
    "tdn": "Kg"
  },
  "solver": {
    "caEquation": "g/day",
    "clEquation": "g/day",
    "cpEquation": "kg/day",
    "deEquation": "Mcal/day",
    "decisionVariable": "kg/day",
    "kEquation": "g/day",
    "mgEquation": "g/day",
    "naEquation": "g/day",
    "objectiveCost": "currency/day",
    "pEquation": "g/day",
    "sEquation": "g/day",
    "traceMinerals": "mg/day"
  }
};

// ../feed-data-rabbit/dist/index.js
var requirements6 = {
  "gestation": {
    "ca": 0.45,
    "carotene": 0.83,
    "cl": 0.3,
    "cu": 3,
    "de": 2500,
    "fat": 2,
    "fiber": 11,
    "i": 0.2,
    "na": 0.2,
    "p": 0.37,
    "protein": 15,
    "tdn": 58,
    "vit_a": 1160
  },
  "growth": {
    "ca": 0.4,
    "carotene": 0.83,
    "cl": 0.3,
    "cu": 3,
    "de": 2500,
    "fat": 2,
    "fiber": 11,
    "i": 0.2,
    "lysine": 0.65,
    "methionine": 0.6,
    "na": 0.2,
    "p": 0.22,
    "protein": 16,
    "tdn": 65,
    "vit_a": 580
  },
  "lactation": {
    "ca": 0.75,
    "cl": 0.3,
    "cu": 3,
    "de": 2500,
    "fat": 2,
    "fiber": 11,
    "i": 0.2,
    "na": 0.2,
    "p": 0.5,
    "protein": 17,
    "tdn": 70
  },
  "maintenance": {
    "cl": 0.3,
    "cu": 3,
    "de": 2100,
    "fat": 2,
    "fiber": 14,
    "i": 0.2,
    "na": 0.2,
    "protein": 12,
    "tdn": 55
  }
};
var units6 = {
  "animal": {
    "bodyWeight": "kg",
    "dailyIntake": "kg/day",
    "dryMatterIntake": "kg DM/day",
    "milkYield": "kg/day",
    "weightGain": "kg/day"
  },
  "economics": {
    "dietCost": "currency/day",
    "feedPrice": "currency/kg"
  },
  "feed": {
    "asFed": {
      "adf": "%",
      "amount": "kg",
      "ash": "%",
      "availableP": "%",
      "ca": "%",
      "cf": "%",
      "cl": "%",
      "co": "mg/kg",
      "cp": "%",
      "cu": "mg/kg",
      "de": "Mcal/kg",
      "dm": "%",
      "ee": "%",
      "fe": "mg/kg",
      "i": "mg/kg",
      "k": "%",
      "lys": "%",
      "me": "Kcal/kg",
      "metCys": "%",
      "methionine": "%",
      "mg": "%",
      "mn": "mg/kg",
      "na": "%",
      "ndf": "%",
      "nel": "Mcal/kg",
      "p": "%",
      "s": "%",
      "se": "mg/kg",
      "starch": "%",
      "sugar": "%",
      "tdn": "%",
      "vitA": "IU/kg",
      "vitD": "IU/kg",
      "vitE": "IU/kg",
      "zn": "mg/kg"
    },
    "dryMatterBasis": {
      "adf": "%DM",
      "ash": "%DM",
      "availableP": "%DM",
      "ca": "%DM",
      "cf": "%DM",
      "cl": "%DM",
      "co": "mg/kg DM",
      "cp": "%DM",
      "cu": "mg/kg DM",
      "de": "Mcal/kg DM",
      "ee": "%DM",
      "fe": "mg/kg DM",
      "i": "mg/kg DM",
      "k": "%DM",
      "lys": "%DM",
      "me": "Kcal/kg DM",
      "metCys": "%DM",
      "methionine": "%DM",
      "mg": "%DM",
      "mn": "mg/kg DM",
      "na": "%DM",
      "ndf": "%DM",
      "nel": "Mcal/kg DM",
      "p": "%DM",
      "s": "%DM",
      "se": "mg/kg DM",
      "starch": "%DM",
      "sugar": "%DM",
      "tdn": "%DM",
      "vitA": "IU/kg DM",
      "vitD": "IU/kg DM",
      "vitE": "IU/kg DM",
      "zn": "mg/kg DM"
    }
  },
  "feedConstraints": {
    "fraction": "%",
    "maxFraction": "%",
    "maxKg": "kg/day",
    "minKg": "kg/day",
    "warningFraction": "%",
    "warningKg": "kg/day"
  },
  "mineralsLimits": {
    "max": "g/day",
    "min": "g/day",
    "tolerance": "%"
  },
  "requirements": {
    "availableP": "g/day",
    "ca": "g/day",
    "cl": "g/day",
    "co": "mg/day",
    "cp": "g/day",
    "cu": "mg/day",
    "de": "Mcal/day",
    "fe": "mg/day",
    "i": "mg/day",
    "k": "g/day",
    "lys": "g/day",
    "me": "Kcal/day",
    "metCys": "g/day",
    "methionine": "g/day",
    "mg": "g/day",
    "mn": "mg/day",
    "na": "g/day",
    "nel": "Mcal/day",
    "p": "g/day",
    "s": "g/day",
    "se": "mg/day",
    "vitA": "IU/day",
    "vitD": "IU/day",
    "vitE": "IU/day",
    "zn": "mg/day"
  },
  "requirementsUnits": {
    "ca": "%",
    "carotene": "mg",
    "cl": "%",
    "cu": "mg",
    "de": "Kcal",
    "fat": "%",
    "fiber": "%",
    "i": "mg",
    "lysine": "%",
    "methionine": "%",
    "na": "%",
    "p": "%",
    "protein": "%",
    "tdn": "%",
    "vit_a": "IU"
  },
  "solver": {
    "caEquation": "g/day",
    "clEquation": "g/day",
    "cpEquation": "kg/day",
    "deEquation": "Mcal/day",
    "decisionVariable": "kg/day",
    "kEquation": "g/day",
    "mgEquation": "g/day",
    "naEquation": "g/day",
    "objectiveCost": "currency/day",
    "pEquation": "g/day",
    "sEquation": "g/day",
    "traceMinerals": "mg/day"
  }
};

// ../feed-data-poultry/dist/index.js
var requirements7 = {};
var units7 = {
  "animal": {
    "bodyWeight": "kg",
    "dailyIntake": "kg/day",
    "dryMatterIntake": "kg DM/day",
    "milkYield": "kg/day",
    "weightGain": "kg/day"
  },
  "economics": {
    "dietCost": "currency/day",
    "feedPrice": "currency/kg"
  },
  "feed": {
    "asFed": {
      "adf": "%",
      "amount": "kg",
      "ash": "%",
      "availableP": "%",
      "ca": "%",
      "cf": "%",
      "cl": "%",
      "co": "mg/kg",
      "cp": "%",
      "cu": "mg/kg",
      "de": "Mcal/kg",
      "dm": "%",
      "ee": "%",
      "fe": "mg/kg",
      "i": "mg/kg",
      "k": "%",
      "lys": "%",
      "me": "Kcal/kg",
      "metCys": "%",
      "methionine": "%",
      "mg": "%",
      "mn": "mg/kg",
      "na": "%",
      "ndf": "%",
      "nel": "Mcal/kg",
      "p": "%",
      "s": "%",
      "se": "mg/kg",
      "starch": "%",
      "sugar": "%",
      "tdn": "%",
      "vitA": "IU/kg",
      "vitD": "IU/kg",
      "vitE": "IU/kg",
      "zn": "mg/kg"
    },
    "dryMatterBasis": {
      "adf": "%DM",
      "ash": "%DM",
      "availableP": "%DM",
      "ca": "%DM",
      "cf": "%DM",
      "cl": "%DM",
      "co": "mg/kg DM",
      "cp": "%DM",
      "cu": "mg/kg DM",
      "de": "Mcal/kg DM",
      "ee": "%DM",
      "fe": "mg/kg DM",
      "i": "mg/kg DM",
      "k": "%DM",
      "lys": "%DM",
      "me": "Kcal/kg DM",
      "metCys": "%DM",
      "methionine": "%DM",
      "mg": "%DM",
      "mn": "mg/kg DM",
      "na": "%DM",
      "ndf": "%DM",
      "nel": "Mcal/kg DM",
      "p": "%DM",
      "s": "%DM",
      "se": "mg/kg DM",
      "starch": "%DM",
      "sugar": "%DM",
      "tdn": "%DM",
      "vitA": "IU/kg DM",
      "vitD": "IU/kg DM",
      "vitE": "IU/kg DM",
      "zn": "mg/kg DM"
    }
  },
  "feedConstraints": {
    "fraction": "%",
    "maxFraction": "%",
    "maxKg": "kg/day",
    "minKg": "kg/day",
    "warningFraction": "%",
    "warningKg": "kg/day"
  },
  "mineralsLimits": {
    "max": "g/day",
    "min": "g/day",
    "tolerance": "%"
  },
  "requirements": {
    "availableP": "g/day",
    "ca": "g/day",
    "cl": "g/day",
    "co": "mg/day",
    "cp": "g/day",
    "cu": "mg/day",
    "de": "Mcal/day",
    "fe": "mg/day",
    "i": "mg/day",
    "k": "g/day",
    "lys": "g/day",
    "me": "Kcal/day",
    "metCys": "g/day",
    "methionine": "g/day",
    "mg": "g/day",
    "mn": "mg/day",
    "na": "g/day",
    "nel": "Mcal/day",
    "p": "g/day",
    "s": "g/day",
    "se": "mg/day",
    "vitA": "IU/day",
    "vitD": "IU/day",
    "vitE": "IU/day",
    "zn": "mg/day"
  },
  "solver": {
    "caEquation": "g/day",
    "clEquation": "g/day",
    "cpEquation": "kg/day",
    "deEquation": "Mcal/day",
    "decisionVariable": "kg/day",
    "kEquation": "g/day",
    "mgEquation": "g/day",
    "naEquation": "g/day",
    "objectiveCost": "currency/day",
    "pEquation": "g/day",
    "sEquation": "g/day",
    "traceMinerals": "mg/day"
  }
};

// calc/requirements/resolver.ts
import { parseUnit as parseUnit2, Quantity } from "@vetwo/units";
import {
  defaultTargetUnitRegistry
} from "@vetwo/nutrition-units";
var DEFAULT_DATA_VERSION = "1.0.0";
var DEFAULT_FORMAT = "typescript";
var SOURCE_UNIT_ALIASES = {
  Kg: "kg",
  UI: "IU"
};
var KNOWN_NUTRIENT_KEYS = /* @__PURE__ */ new Set([
  "cp",
  "lys",
  "methionine",
  "metCys",
  "ee",
  "cf",
  "ndf",
  "adf",
  "ash",
  "starch",
  "sugar",
  "tdn",
  "ca",
  "p",
  "availableP",
  "mg",
  "k",
  "na",
  "cl",
  "s",
  "fe",
  "mn",
  "cu",
  "zn",
  "co",
  "i",
  "se",
  "vitA",
  "vitD",
  "vitE",
  "de",
  "me",
  "nel",
  "cost"
]);
var speciesRawData = /* @__PURE__ */ new Map([
  [
    "horse",
    {
      species: "horse",
      dataVersion: DEFAULT_DATA_VERSION,
      data: requirements,
      units: mergeRequirementsUnits(units, "horse"),
      format: DEFAULT_FORMAT
    }
  ],
  [
    "dairy",
    {
      species: "dairy",
      dataVersion: DEFAULT_DATA_VERSION,
      data: requirements2,
      units: mergeRequirementsUnits(units2, "dairy"),
      format: DEFAULT_FORMAT
    }
  ],
  [
    "beef",
    {
      species: "beef",
      dataVersion: DEFAULT_DATA_VERSION,
      data: requirements3,
      units: mergeRequirementsUnits(units3, "beef"),
      format: DEFAULT_FORMAT
    }
  ],
  [
    "goat",
    {
      species: "goat",
      dataVersion: DEFAULT_DATA_VERSION,
      data: requirements4,
      units: mergeRequirementsUnits(units4, "goat"),
      format: DEFAULT_FORMAT
    }
  ],
  [
    "sheep",
    {
      species: "sheep",
      dataVersion: DEFAULT_DATA_VERSION,
      data: requirements5,
      units: mergeRequirementsUnits(units5, "sheep"),
      format: DEFAULT_FORMAT
    }
  ],
  [
    "rabbit",
    {
      species: "rabbit",
      dataVersion: DEFAULT_DATA_VERSION,
      data: requirements6,
      units: mergeRequirementsUnits(units6, "rabbit"),
      format: DEFAULT_FORMAT
    }
  ],
  [
    "poultry",
    {
      species: "poultry",
      dataVersion: DEFAULT_DATA_VERSION,
      data: requirements7,
      units: mergeRequirementsUnits(units7, "poultry"),
      format: DEFAULT_FORMAT
    }
  ]
]);
function createDefaultProvider() {
  const provider = new RequirementsProvider();
  const speciesEntries = Array.from(speciesRawData.entries());
  for (const [species, raw] of speciesEntries) {
    try {
      provider.register(species, raw);
    } catch {
    }
  }
  return provider;
}
var defaultProvider = null;
function getDefaultProvider() {
  if (!defaultProvider) {
    defaultProvider = createDefaultProvider();
  }
  return defaultProvider;
}
function getSourceFormat(species) {
  return speciesRawData.get(species)?.format ?? DEFAULT_FORMAT;
}
function nutrientRequirement(input, provider = getDefaultProvider(), traceContext) {
  const { species, status, weightKg } = input;
  const enabled = isTracingEnabled(traceContext);
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "workflow",
      type: "workflow.started",
      status: "started",
      data: {
        workflowId: "NUTRIENT_REQUIREMENTS",
        stepId: "NUTRIENT_REQUIREMENTS-02",
        title: "Nutrient Requirements Lookup",
        inputs: { species, status, weightKg }
      }
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "req:input:species",
      actualValue: species,
      type: "string",
      key: "species",
      provenance: runtimeProvenance({
        sourceName: "caller input (resolved by Animal Status)",
        field: "species"
      }),
      producingStepId: "NUTRIENT_REQUIREMENTS-02"
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "req:input:status",
      actualValue: status,
      type: "string",
      key: "status",
      provenance: runtimeProvenance({
        sourceName: "caller input (resolved by Animal Status)",
        field: "status"
      }),
      producingStepId: "NUTRIENT_REQUIREMENTS-02"
    });
    if (typeof weightKg === "number") {
      recordProvenanceValue({
        context: traceContext,
        valueId: "req:input:weightKg",
        actualValue: weightKg,
        type: "number",
        unit: "kg",
        key: "weightKg",
        provenance: runtimeProvenance({
          sourceName: "caller input",
          field: "weightKg",
          unit: "kg"
        }),
        producingStepId: "NUTRIENT_REQUIREMENTS-02"
      });
    }
  }
  if (typeof species !== "string" || species.length === 0) {
    return errorResult(
      "INVALID_PARAMETERS",
      `Species must be a non-empty string, received: ${JSON.stringify(species)}`,
      { field: "species", value: species }
    );
  }
  if (!provider.hasSpecies(species)) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "NUTRIENT_REQUIREMENTS-02",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "NUTRIENT_REQUIREMENTS-02",
          reason: "unregistered species",
          species,
          registered: provider.listSpecies()
        },
        error: {
          category: "lookup",
          code: "UNREGISTERED_SPECIES",
          message: `Species "${species}" is not registered.`,
          stepId: "NUTRIENT_REQUIREMENTS-02",
          executionId: traceContext.executionId,
          terminated: true
        }
      });
    }
    return errorResult(
      "UNREGISTERED_SPECIES",
      `Species "${species}" is not registered. Registered species: ${provider.listSpecies().join(", ")}`,
      { species, registered: provider.listSpecies() }
    );
  }
  if (typeof status !== "string" || status.length === 0) {
    return errorResult(
      "INVALID_PARAMETERS",
      `Status must be a non-empty string, received: ${JSON.stringify(status)}`,
      { field: "status", value: status }
    );
  }
  const availableWeights = provider.listWeights(species);
  const isWeightless = availableWeights.length === 0;
  if (!isWeightless) {
    if (typeof weightKg !== "number" || !Number.isFinite(weightKg)) {
      return errorResult(
        "INVALID_PARAMETERS",
        `Weight must be a finite number, received: ${JSON.stringify(weightKg)}`,
        { field: "weightKg", value: weightKg }
      );
    }
    if (weightKg <= 0) {
      return errorResult(
        "INVALID_PARAMETERS",
        `Weight must be greater than zero, received: ${weightKg}`,
        { field: "weightKg", value: weightKg }
      );
    }
  }
  const lookupWeight = isWeightless ? void 0 : weightKg;
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "dataRetrieval",
      type: "dataRetrieval.started",
      status: "started",
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-02",
        source: "RequirementsProvider",
        lookupKey: { species, weight: lookupWeight, status },
        isWeightless
      }
    });
  }
  let lookup;
  try {
    lookup = provider.getRequirements(species, lookupWeight, status);
  } catch (error) {
    const err = error;
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "NUTRIENT_REQUIREMENTS-02",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "dataRetrieval",
        type: "dataRetrieval.failed",
        status: "failed",
        data: {
          stepId: "NUTRIENT_REQUIREMENTS-02",
          source: "RequirementsProvider",
          lookupKey: { species, weight: lookupWeight, status },
          error: String(error)
        },
        error: {
          category: "lookup",
          code: err instanceof RequirementsError ? err.code : "INVALID_REQUIREMENTS_DATA",
          message: err.message,
          stepId: "NUTRIENT_REQUIREMENTS-02",
          executionId: traceContext.executionId,
          terminated: true
        }
      });
    }
    if (err instanceof UnregisteredSpeciesError) {
      return errorResult("UNREGISTERED_SPECIES", err.message, {
        species,
        registered: provider.listSpecies()
      });
    }
    if (err instanceof WeightNotFoundError) {
      return errorResult("WEIGHT_NOT_FOUND", err.message, {
        species,
        weightKg,
        availableWeights: err.details.availableWeights
      });
    }
    if (err instanceof StatusNotFoundError) {
      return errorResult("STATUS_NOT_FOUND", err.message, {
        species,
        weightKg,
        statusId: err.details.statusId,
        availableStatuses: err.details.availableStatuses
      });
    }
    if (err instanceof InvalidRequirementsDataError) {
      return errorResult("INVALID_REQUIREMENTS_DATA", err.message, {
        species: err.details.species,
        field: err.details.field,
        reason: err.details.reason,
        value: err.details.value
      });
    }
    if (err instanceof UnsupportedDataSourceError) {
      return errorResult("UNSUPPORTED_DATA_SOURCE", err.message, {
        source: err.details.source,
        supported: err.details.supported
      });
    }
    return errorResult(
      "INVALID_REQUIREMENTS_DATA",
      `Unexpected lookup error for species "${species}": ${String(error)}`,
      { species, weightKg, status }
    );
  }
  if (enabled) {
    recordProvenanceValue({
      context: traceContext,
      valueId: "req:lookup:result",
      actualValue: {
        species: lookup.species,
        statusId: lookup.statusId,
        weightKg: lookup.weightKg,
        nutrientCount: lookup.nutrients.size,
        sourceFile: lookup.source.file,
        dataVersion: lookup.source.dataVersion
      },
      type: "object",
      key: "lookupResult",
      provenance: canonicalProvenance({
        sourceName: `@vetwo/feed-data-${species}`,
        sourcePath: `packages/feed-data-${species}/src/requirements.ts`,
        provider: "RequirementsProvider.getRequirements",
        datasetId: "requirements",
        lookupKey: `${species}:${lookupWeight === void 0 ? status : lookupWeight + ":" + status}`,
        recordId: lookup.statusId,
        species,
        status: lookup.statusId
      }),
      producingStepId: "NUTRIENT_REQUIREMENTS-02",
      consumingStepIds: ["NUTRIENT_REQUIREMENTS-03"]
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "dataRetrieval",
      type: "dataRetrieval.completed",
      status: "completed",
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-02",
        source: "RequirementsProvider",
        lookupKey: { species, weight: lookupWeight, status },
        recordId: lookup.statusId,
        fieldsRetrieved: Array.from(lookup.nutrients.keys()),
        nutrientCount: lookup.nutrients.size,
        sourceFile: lookup.source.file,
        dataVersion: lookup.source.dataVersion
      }
    });
  }
  let source;
  let requirements8;
  try {
    source = {
      format: getSourceFormat(species),
      species: lookup.species,
      weightKey: lookup.weightKg === void 0 ? void 0 : String(lookup.weightKg),
      file: lookup.source.file,
      dataVersion: lookup.source.dataVersion
    };
    requirements8 = buildRequirementsMap(species, lookup.nutrients, weightKg);
  } catch (error) {
    if (error instanceof UnsupportedUnitError) {
      return errorResult("UNSUPPORTED_UNIT", error.message, error.details);
    }
    if (error instanceof InvalidQuantityError) {
      return errorResult("INVALID_QUANTITY", error.message, error.details);
    }
    if (error instanceof InvalidNutritionalBasisError) {
      return errorResult(
        "INVALID_NUTRITIONAL_BASIS",
        error.message,
        error.details
      );
    }
    if (error instanceof UnsupportedNutritionalBasisError) {
      return errorResult(error.code, error.message, error.details);
    }
    if (error instanceof MissingRequiredMetadataError) {
      return errorResult(
        "MISSING_REQUIRED_METADATA",
        error.message,
        error.details
      );
    }
    return errorResult(
      "INVALID_REQUIREMENTS_DATA",
      `Unexpected result-building error for species "${species}": ${String(error)}`,
      { species, weightKg, status }
    );
  }
  const warnings = [];
  if (lookup.nutrients.size === 0) {
    warnings.push(
      `No nutrient requirements found for species "${species}" status "${status}" at weight ${weightKg} kg.`
    );
  }
  if (enabled) {
    const requirementEntries = {};
    for (const [key, entry] of requirements8) {
      requirementEntries[key] = {
        value: entry.value,
        unit: entry.unit,
        sourceValue: entry.sourceValue,
        sourceUnit: entry.sourceUnit,
        targetUnit: entry.targetUnit,
        identity: entry.identity
      };
    }
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "output",
      type: "output.produced",
      status: "completed",
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-02",
        output: "requirements",
        requirements: requirementEntries,
        source,
        warnings,
        nutrientCount: requirements8.size
      }
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "workflow",
      type: "workflow.completed",
      status: "completed",
      data: {
        workflowId: "NUTRIENT_REQUIREMENTS",
        output: {
          species: lookup.species,
          status: lookup.statusId,
          weightKg: lookup.weightKg,
          nutrientCount: requirements8.size,
          source
        }
      }
    });
  }
  return {
    ok: true,
    result: {
      species: lookup.species,
      status: lookup.statusId,
      weightKg: lookup.weightKg,
      requirements: requirements8,
      source,
      warnings
    }
  };
}
function errorResult(code, message, details = {}) {
  return {
    ok: false,
    code,
    message,
    details
  };
}
function buildRequirementsMap(species, nutrients, animalWeightKg) {
  const result = /* @__PURE__ */ new Map();
  for (const [key, value] of nutrients) {
    assertValidQuantity(value.value, species, `nutrients.${key}.value`);
    assertSupportedUnit(value.unit, species);
    assertValidNutritionalBasis(value.basis, species, key);
    let normalizedValue = value.value;
    let normalizedUnit = value.unit;
    let quantity;
    if (key === "cp") {
      const sourceMassUnit = CP_MASS_UNITS[value.unit];
      if (!sourceMassUnit) {
        throw new InvalidNutritionalBasisError(species, key, value.unit);
      }
      quantity = Quantity.of(value.value, sourceMassUnit).to("kg");
      normalizedValue = quantity.value;
      normalizedUnit = "kg";
    } else if (key === "de") {
      if (species === "rabbit" && value.unit === "Kcal") {
        throw new UnsupportedNutritionalBasisError(
          species,
          key,
          value.unit,
          "Rabbit source declares Kcal but does not document a daily or per-body-weight basis"
        );
      }
      if (value.unit === "Mcal/kg") {
        quantity = Quantity.of(value.value, value.unit);
        normalizedValue = quantity.value;
        normalizedUnit = "Mcal/kg";
      } else {
        if (value.unit !== "Mcal/day") {
          throw new InvalidNutritionalBasisError(species, key, value.unit);
        }
        if (typeof animalWeightKg !== "number" || !Number.isFinite(animalWeightKg) || animalWeightKg <= 0) {
          throw new MissingRequiredMetadataError(
            species,
            key,
            "finite positive animal weight in kg"
          );
        }
        const perBodyWeight = Quantity.of(value.value, "Mcal").divide(
          Quantity.of(animalWeightKg, "kg")
        );
        normalizedValue = perBodyWeight.value;
        quantity = Quantity.of(normalizedValue, "Mcal/kg");
        normalizedUnit = "Mcal/kg";
      }
    } else {
      quantity = Quantity.of(value.value, value.unit);
    }
    let identity;
    if (KNOWN_NUTRIENT_KEYS.has(key)) {
      identity = key;
    }
    let targetUnit;
    if (identity) {
      targetUnit = defaultTargetUnitRegistry.getTargetUnit(identity);
    }
    result.set(key, {
      key: value.key,
      identity,
      basis: value.basis,
      context: void 0,
      // Not provided by source data; preserved as absent.
      value: normalizedValue,
      unit: normalizedUnit,
      quantity,
      sourceValue: value.value,
      sourceUnit: value.unit,
      targetUnit: key === "cp" ? "kg" : key === "de" ? "Mcal/kg" : targetUnit
    });
  }
  return result;
}
var CP_MASS_UNITS = {
  g: "g",
  "g/day": "g",
  kg: "kg"
};
function mergeRequirementsUnits(units8, species) {
  const merged = { ...units8.requirements };
  const sourceUnits = units8.requirementsUnits;
  const visit = (candidate) => {
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate))
      return;
    for (const [key, rawUnit] of Object.entries(candidate)) {
      if (typeof rawUnit === "string") {
        if (key === "de" && species !== "rabbit") continue;
        const normalized = SOURCE_UNIT_ALIASES[rawUnit] ?? rawUnit;
        try {
          parseUnit2(normalized);
          if (key === "cp" || key === "de" && species === "rabbit" || !(key in merged)) {
            merged[key] = normalized;
          }
        } catch {
        }
      } else {
        visit(rawUnit);
      }
    }
  };
  visit(sourceUnits);
  return merged;
}
function inputFromAnimalStatus(statusResult) {
  if (!statusResult.success) {
    throw new InvalidParametersError(
      "statusResult",
      "Animal Status result is not a success; cannot build nutrient requirement input",
      statusResult
    );
  }
  const { species, statusId } = statusResult;
  const weightKg = statusResult.weightKg;
  if (typeof weightKg !== "number" || !Number.isFinite(weightKg) || weightKg <= 0) {
    throw new InvalidParametersError(
      "weightKg",
      `Weight must be a finite positive number, received: ${JSON.stringify(weightKg)}`,
      { weightKg }
    );
  }
  return {
    species,
    status: statusId,
    weightKg
  };
}

// calc/requirements/workflow.ts
function resolveNutrientRequirements(input, provider, traceContext) {
  const enabled = isTracingEnabled(traceContext);
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "workflow",
      type: "workflow.started",
      status: "started",
      data: {
        workflowId: "NUTRIENT_REQUIREMENTS",
        title: "Nutrient Requirements Resolution",
        inputs: {
          species: input.species,
          season: input.season,
          weightKg: input.weightKg
        }
      }
    });
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-01",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-01",
        title: "Animal Status Resolution",
        nestedWorkflow: "ANIMAL_STATUS"
      }
    });
  }
  const statusTraceContext = enabled ? createChildContext(traceContext, "ANIMAL_STATUS") : void 0;
  const statusResult = resolveAnimalStatus(input, statusTraceContext);
  if (enabled) {
    const stepStatus = statusResult.success ? "completed" : "failed";
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-01",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: statusResult.success ? "step.completed" : "step.failed",
      status: stepStatus,
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-01",
        title: "Animal Status Resolution",
        nestedWorkflow: "ANIMAL_STATUS",
        result: statusResult.success ? {
          species: statusResult.species,
          statusId: statusResult.statusId,
          parametersUsed: statusResult.parametersUsed
        } : {
          code: statusResult.code,
          message: statusResult.message,
          field: statusResult.field
        }
      }
    });
  }
  if (!statusResult.success) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "workflow",
        type: "workflow.failed",
        status: "failed",
        data: {
          workflowId: "NUTRIENT_REQUIREMENTS",
          failingStage: "animalStatus",
          code: statusResult.code,
          message: statusResult.message
        },
        error: {
          category: "orchestration",
          code: statusResult.code,
          message: statusResult.message,
          stepId: "NUTRIENT_REQUIREMENTS-01",
          executionId: traceContext.executionId,
          terminated: true
        }
      });
    }
    return {
      ok: false,
      stage: "animalStatus",
      code: statusResult.code,
      message: statusResult.message,
      details: {
        species: statusResult.species,
        field: statusResult.field,
        parameterDetails: statusResult.parameterDetails
      }
    };
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-02",
        title: "Nutrient Requirements Lookup",
        inputs: {
          species: statusResult.species,
          status: statusResult.statusId,
          weightKg: input.weightKg
        }
      }
    });
  }
  const reqInput = {
    species: statusResult.species,
    status: statusResult.statusId,
    weightKg: input.weightKg
  };
  const reqResult = nutrientRequirement(reqInput, provider, traceContext);
  if (enabled) {
    const stepStatus = reqResult.ok ? "completed" : "failed";
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: reqResult.ok ? "step.completed" : "step.failed",
      status: stepStatus,
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-02",
        title: "Nutrient Requirements Lookup",
        result: reqResult.ok ? {
          species: reqResult.result.species,
          status: reqResult.result.status,
          weightKg: reqResult.result.weightKg,
          nutrientCount: reqResult.result.requirements.size
        } : { code: reqResult.code, message: reqResult.message }
      }
    });
  }
  if (!reqResult.ok) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "workflow",
        type: "workflow.failed",
        status: "failed",
        data: {
          workflowId: "NUTRIENT_REQUIREMENTS",
          failingStage: "nutrientRequirements",
          code: reqResult.code,
          message: reqResult.message
        },
        error: {
          category: "orchestration",
          code: reqResult.code,
          message: reqResult.message,
          stepId: "NUTRIENT_REQUIREMENTS-02",
          executionId: traceContext.executionId,
          terminated: true
        }
      });
    }
    return {
      ok: false,
      stage: "nutrientRequirements",
      code: reqResult.code,
      message: reqResult.message,
      details: reqResult.details
    };
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-03",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-03",
        title: "Result Construction",
        stage: "complete"
      }
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "workflow",
      type: "workflow.completed",
      status: "completed",
      data: {
        workflowId: "NUTRIENT_REQUIREMENTS",
        output: {
          species: reqResult.result.species,
          status: reqResult.result.status,
          weightKg: reqResult.result.weightKg,
          nutrientCount: reqResult.result.requirements.size,
          stage: "complete"
        }
      }
    });
  }
  return {
    ok: true,
    stage: "complete",
    species: reqResult.result.species,
    status: reqResult.result.status,
    weightKg: reqResult.result.weightKg,
    requirements: reqResult.result.requirements,
    source: reqResult.result.source,
    warnings: reqResult.result.warnings,
    animalStatus: statusResult
  };
}
export {
  IncompatibleDimensionError,
  InvalidNutritionalBasisError,
  InvalidParametersError,
  InvalidQuantityError,
  InvalidRequirementsDataError,
  MissingRequiredMetadataError,
  MissingRequirementsUnitsError,
  RequirementsError,
  RequirementsProvider,
  StatusNotFoundError,
  UndeclaredUnitError,
  UnregisteredSpeciesError,
  UnsupportedDataSourceError,
  UnsupportedNutritionalBasisError,
  UnsupportedUnitError,
  WeightNotFoundError,
  assertDeclaredUnit,
  assertFiniteNumber,
  assertSupportedUnit,
  assertValidNutritionalBasis,
  assertValidQuantity,
  buildRawSpeciesRequirements,
  buildUnitMap,
  createRequirementsProvider,
  fromGeneratedPackage,
  inputFromAnimalStatus,
  normalizeSpeciesRequirements,
  nutrientRequirement,
  parseRecordKey,
  recordKey,
  resolveNutrientRequirements
};
//# sourceMappingURL=index.js.map