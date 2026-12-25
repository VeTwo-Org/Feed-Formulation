// calc/validation/business-input/codes.ts
var ValidationErrorCode = {
  // Species handling
  SPECIES_UNKNOWN: "SPECIES_UNKNOWN",
  SPECIES_KNOWN_BUT_UNIMPLEMENTED: "SPECIES_KNOWN_BUT_UNIMPLEMENTED",
  SPECIES_NO_SELECTABLE_STATUSES: "SPECIES_NO_SELECTABLE_STATUSES",
  // Configuration vs user input
  CONFIG_MISSING: "CONFIG_MISSING",
  // Status identity
  UNKNOWN_STATUS_ID: "UNKNOWN_STATUS_ID",
  DISPLAY_NAME_NOT_ACCEPTED: "DISPLAY_NAME_NOT_ACCEPTED",
  // Parameter presence
  MISSING_REQUIRED_PARAMETER: "MISSING_REQUIRED_PARAMETER",
  CONDITIONAL_REQUIRED: "CONDITIONAL_REQUIRED",
  // Parameter types
  INVALID_PARAMETER_TYPE: "INVALID_PARAMETER_TYPE",
  NON_FINITE_NUMBER: "NON_FINITE_NUMBER",
  // Numeric bounds
  NUMERIC_OUT_OF_BOUNDS: "NUMERIC_OUT_OF_BOUNDS",
  // Cross-field / structural
  FORBIDDEN_FIELD_FOR_STATUS: "FORBIDDEN_FIELD_FOR_STATUS",
  CROSS_FIELD_CONFLICT: "CROSS_FIELD_CONFLICT",
  // Age / formulation eligibility
  AGE_BELOW_FORMULATION_MINIMUM: "AGE_BELOW_FORMULATION_MINIMUM"
};
var HorseValidationErrorCode = {
  HORSE_INVALID_SPECIES: "HORSE_INVALID_SPECIES",
  HORSE_UNKNOWN_STATUS_ID: "HORSE_UNKNOWN_STATUS_ID",
  HORSE_DISPLAY_NAME_NOT_ACCEPTED: "HORSE_DISPLAY_NAME_NOT_ACCEPTED",
  HORSE_MISSING_REQUIRED_PARAMETER: "HORSE_MISSING_REQUIRED_PARAMETER",
  HORSE_INVALID_PARAMETER_TYPE: "HORSE_INVALID_PARAMETER_TYPE",
  HORSE_NON_FINITE_NUMBER: "HORSE_NON_FINITE_NUMBER",
  HORSE_NUMERIC_OUT_OF_BOUNDS: "HORSE_NUMERIC_OUT_OF_BOUNDS",
  HORSE_CONDITIONAL_REQUIRED: "HORSE_CONDITIONAL_REQUIRED",
  HORSE_FORBIDDEN_FIELD_FOR_STATUS: "HORSE_FORBIDDEN_FIELD_FOR_STATUS",
  HORSE_CROSS_FIELD_CONFLICT: "HORSE_CROSS_FIELD_CONFLICT",
  HORSE_AGE_BELOW_FORMULATION_MINIMUM: "HORSE_AGE_BELOW_FORMULATION_MINIMUM"
};
var FeedValidationErrorCode = {
  // Species handling (reused general codes)
  SPECIES_UNKNOWN: ValidationErrorCode.SPECIES_UNKNOWN,
  SPECIES_KNOWN_BUT_UNIMPLEMENTED: ValidationErrorCode.SPECIES_KNOWN_BUT_UNIMPLEMENTED,
  SPECIES_NO_SELECTABLE_STATUSES: ValidationErrorCode.SPECIES_NO_SELECTABLE_STATUSES,
  // Status identity
  UNKNOWN_STATUS_ID: "FEED_UNKNOWN_STATUS_ID",
  DISPLAY_NAME_NOT_ACCEPTED: "FEED_DISPLAY_NAME_NOT_ACCEPTED",
  // Feed identity
  UNKNOWN_FEED_ID: "FEED_UNKNOWN_FEED_ID",
  // Feed availability for species
  UNAVAILABLE_FOR_SPECIES: "FEED_UNAVAILABLE_FOR_SPECIES",
  // Feed classification
  MISSING_CLASSIFICATION: "FEED_MISSING_CLASSIFICATION",
  UNSUPPORTED_CLASSIFICATION: "FEED_UNSUPPORTED_CLASSIFICATION",
  // Diet proportion configuration (canonical config gaps)
  CONFIG_MISSING: "FEED_CONFIG_MISSING",
  CONFIG_INVALID: "FEED_CONFIG_INVALID",
  // Group enablement
  GROUP_NOT_ALLOWED: "FEED_GROUP_NOT_ALLOWED"
};

// calc/validation/business-input/result.ts
function issue(code, path, message, severity = "error") {
  return { code, path, message, severity };
}
function makeSuccess(value, issues = []) {
  return { valid: true, value, issues };
}
function makeFailure(issues) {
  return { valid: false, value: void 0, issues };
}
function ok(value, issues) {
  return makeSuccess(value, issues ?? []);
}
function fail(...issues) {
  return makeFailure(issues);
}
function failWith(issues) {
  return makeFailure(issues);
}
function unknownSpecies(species) {
  return makeFailure([
    issue(
      ValidationErrorCode.SPECIES_UNKNOWN,
      ["species"],
      `Unknown species "${species}".`
    )
  ]);
}
function knownButUnimplemented(species) {
  return makeFailure([
    issue(
      ValidationErrorCode.SPECIES_KNOWN_BUT_UNIMPLEMENTED,
      ["species"],
      `Species "${species}" is known but validation rules are not implemented.`
    )
  ]);
}
function noSelectableStatuses(species) {
  return makeFailure([
    issue(
      ValidationErrorCode.SPECIES_NO_SELECTABLE_STATUSES,
      ["species"],
      `Species "${species}" has no selectable status IDs.`
    )
  ]);
}
function configMissing(detail) {
  return makeFailure([
    issue(
      ValidationErrorCode.CONFIG_MISSING,
      ["config"],
      "Required canonical configuration is missing.",
      "error"
    )
  ]);
}
function speciesSupportResult(support) {
  switch (support.kind) {
    case "unknown-species":
      return unknownSpecies(support.species);
    case "known-but-unimplemented":
      return knownButUnimplemented(support.species);
    case "no-statuses":
      return noSelectableStatuses(support.species);
    case "supported":
      return makeFailure([
        issue(
          ValidationErrorCode.CONFIG_MISSING,
          ["species"],
          `No validator registered for supported species "${support.species}".`
        )
      ]);
  }
}

// calc/validation/business-input/horse/validator.ts
import "zod";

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
var HORSE_REQUIRED_PARAMETERS = ["ageInMonths"];
var HORSE_OPTIONAL_PARAMETERS = [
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
];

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
function generatedProvenance(fields) {
  return {
    category: "generated",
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
    const issues = parseResult.error.issues.map((issue3) => ({
      field: issue3.path.join("."),
      code: issue3.code,
      message: issue3.message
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

// ../feed-data-horse/dist/index.js
var feeds = {
  "alfalfa_fresh_full_bloom": {
    "ca": 0.488,
    "cf": 7.2,
    "cp": 4.6,
    "de": 0.55,
    "displayName": "Alfalfa Fresh, Full Bloom",
    "dm": 23.8,
    "ee": 0.6,
    "lys": 0,
    "p": 0.038,
    "type": "roughage"
  },
  "alfalfa_fresh_late_vegetation": {
    "ca": 0.4,
    "cf": 5,
    "cp": 5.1,
    "de": 0.68,
    "displayName": "Alfalfa Fresh, Late Vegetation",
    "dm": 23.2,
    "ee": 0.7,
    "lys": 0.29,
    "p": 0.07,
    "type": "roughage"
  },
  "alfalfa_hay_early_bloom": {
    "ca": 1.28,
    "cf": 20.8,
    "cp": 18,
    "de": 2.24,
    "displayName": "Alfalfa Hay, Early Bloom",
    "dm": 90.5,
    "ee": 2.6,
    "lys": 0.81,
    "p": 0.19,
    "type": "roughage"
  },
  "alfalfa_hay_full_bloom": {
    "ca": 1.08,
    "cf": 27.3,
    "cp": 15.5,
    "de": 1.97,
    "displayName": "Alfalfa Hay, Full Bloom",
    "dm": 90.9,
    "ee": 1.8,
    "lys": 0.79,
    "p": 0.22,
    "type": "roughage"
  },
  "alfalfa_hay_midbloom": {
    "ca": 1.24,
    "cf": 25.5,
    "cp": 17,
    "de": 2.07,
    "displayName": "Alfalfa Hay, Midbloom",
    "dm": 91,
    "ee": 2.4,
    "lys": 0,
    "p": 0.22,
    "type": "roughage"
  },
  "barley_grain": {
    "ca": 0.05,
    "cf": 4.9,
    "cp": 11.7,
    "de": 3.26,
    "displayName": "Barley Grain",
    "dm": 88.6,
    "ee": 1.8,
    "lys": 0.4,
    "p": 0.34,
    "type": "energy"
  },
  "barley_hay": {
    "ca": 0.21,
    "cf": 23.6,
    "cp": 7.8,
    "de": 1.78,
    "displayName": "Barley Hay",
    "dm": 88.4,
    "ee": 1.9,
    "lys": 0,
    "p": 0.25,
    "type": "roughage"
  },
  "barley_straw_horse": {
    "ca": 0.27,
    "cf": 37.8,
    "cp": 4,
    "de": 1.47,
    "displayName": "Barley Straw, Horse",
    "dm": 91.2,
    "ee": 1.7,
    "lys": 0,
    "p": 0.06,
    "type": "roughage"
  },
  "barseem_green": {
    "ca": 0.25,
    "cf": 3.8,
    "cp": 2.5,
    "de": 0.42,
    "displayName": "Barseem Green",
    "dm": 18.4,
    "ee": 0.6,
    "lys": 0,
    "p": 0.07,
    "type": "roughage"
  },
  "barseem_hay": {
    "ca": 1.27,
    "cf": 21,
    "cp": 13.4,
    "de": 2,
    "displayName": "Barseem Hay",
    "dm": 91.7,
    "ee": 2.7,
    "lys": 0,
    "p": 0.28,
    "type": "roughage"
  },
  "beet": {
    "ca": 0.62,
    "cf": 18.2,
    "cp": 8.9,
    "de": 2.33,
    "displayName": "Beet",
    "dm": 91,
    "ee": 0.5,
    "lys": 0.54,
    "p": 0.09,
    "type": "energy"
  },
  "bone_meal_horse": {
    "ca": 30.71,
    "cf": 0,
    "cp": 0,
    "de": 0,
    "displayName": "Bone Meal, Horse",
    "dm": 0,
    "ee": 0,
    "lys": 0,
    "p": 12.86,
    "type": "mineral_phosphorus"
  },
  "calcium_arbonate": {
    "ca": 39.39,
    "cf": 0,
    "cp": 0,
    "de": 0,
    "displayName": "Calcium Arbonate",
    "dm": 0,
    "ee": 0,
    "lys": 0,
    "p": 0,
    "type": "mineral_calcium"
  },
  "corn": {
    "ca": 0.41,
    "cf": 20.4,
    "cp": 7.2,
    "de": 1.67,
    "displayName": "Corn",
    "dm": 81,
    "ee": 1.9,
    "lys": 0,
    "p": 0.2,
    "type": "roughage"
  },
  "corn_grain": {
    "ca": 0.05,
    "cf": 2.2,
    "cp": 9.1,
    "de": 3.38,
    "displayName": "Corn Grain",
    "dm": 88,
    "ee": 3.6,
    "lys": 0.25,
    "p": 0.27,
    "type": "energy"
  },
  "corn_silage_horse": {
    "ca": 0.09,
    "cf": 7.2,
    "cp": 2.4,
    "de": 0.82,
    "displayName": "Corn Silage, Horse",
    "dm": 30.4,
    "ee": 1,
    "lys": 0.13,
    "p": 0.07,
    "type": "roughage"
  },
  "corn_stove": {
    "ca": 0.07,
    "cf": 6,
    "cp": 1.3,
    "de": 0.46,
    "displayName": "Corn Stove",
    "dm": 22.7,
    "ee": 0.4,
    "lys": 0,
    "p": 0.01,
    "type": "roughage"
  },
  "cotton_seeds": {
    "ca": 0.17,
    "cf": 12.2,
    "cp": 41.3,
    "de": 2.74,
    "displayName": "Cotton Seeds",
    "dm": 91,
    "ee": 1.5,
    "lys": 1.68,
    "p": 1.11,
    "type": "protein"
  },
  "dicalcium_phosphate": {
    "ca": 22,
    "cf": 0,
    "cp": 0,
    "de": 0,
    "displayName": "Dicalcium Phosphate",
    "dm": 0,
    "ee": 0,
    "lys": 0,
    "p": 19.03,
    "type": [
      "mineral_phosphorus",
      "mineral_calcium"
    ]
  },
  "fats_animal": {
    "ca": 0,
    "cf": 0,
    "cp": 0,
    "de": 7.94,
    "displayName": "Fats, Animal",
    "dm": 99.2,
    "ee": 98.4,
    "lys": 0,
    "p": 0,
    "type": "energy"
  },
  "fats_oil_vegetable": {
    "ca": 0,
    "cf": 0,
    "cp": 0,
    "de": 8.98,
    "displayName": "Fats, Oil Vegetable",
    "dm": 99.8,
    "ee": 99.7,
    "lys": 0,
    "p": 0,
    "type": "energy"
  },
  "fish_menhaden": {
    "ca": 5.01,
    "cf": 0.7,
    "cp": 62.2,
    "de": 2.93,
    "displayName": "Fish Meal, Menhaden",
    "dm": 91.7,
    "ee": 9.8,
    "lys": 4.74,
    "p": 2.87,
    "type": "protein"
  },
  "horse_beans": {
    "ca": 0.13,
    "cf": 8.2,
    "cp": 25.7,
    "de": 3.23,
    "displayName": "Horse Beans",
    "dm": 87.5,
    "ee": 1.4,
    "lys": 0,
    "p": 0.54,
    "type": "protein"
  },
  "limestone": {
    "ca": 34,
    "cf": 0,
    "cp": 0,
    "de": 0,
    "displayName": "Limestone",
    "dm": 0,
    "ee": 0,
    "lys": 0,
    "p": 0,
    "type": "mineral_calcium"
  },
  "linseed_meal": {
    "ca": 0.39,
    "cf": 9.1,
    "cp": 34.6,
    "de": 2.74,
    "displayName": "Linseed Meal",
    "dm": 90.2,
    "ee": 1.4,
    "lys": 1.16,
    "p": 0.8,
    "type": "protein"
  },
  "millet_horse": {
    "ca": 0,
    "cf": 6.5,
    "cp": 2.1,
    "de": 0.35,
    "displayName": "Millet, Horse",
    "dm": 20.7,
    "ee": 0.6,
    "lys": 0,
    "p": 0,
    "type": "roughage"
  },
  "molasses": {
    "ca": 0.74,
    "cf": 0.4,
    "cp": 4.3,
    "de": 2.6,
    "displayName": "Molasses",
    "dm": 74.3,
    "ee": 0.2,
    "lys": 0,
    "p": 0.08,
    "type": "energy"
  },
  "oats_grain": {
    "ca": 0.08,
    "cf": 10.7,
    "cp": 11.8,
    "de": 2.85,
    "displayName": "Oats Grain",
    "dm": 89.2,
    "ee": 4.6,
    "lys": 0.39,
    "p": 0.34,
    "type": "energy"
  },
  "oats_hay": {
    "ca": 0.29,
    "cf": 27.3,
    "cp": 8.6,
    "de": 1.75,
    "displayName": "Oats Hay",
    "dm": 90.7,
    "ee": 2.3,
    "lys": 0,
    "p": 0.23,
    "type": "roughage"
  },
  "oats_straw": {
    "ca": 0.22,
    "cf": 37.2,
    "cp": 4.1,
    "de": 1.49,
    "displayName": "Oats Straw",
    "dm": 92.2,
    "ee": 2,
    "lys": 0,
    "p": 0.08,
    "type": "roughage"
  },
  "oystershell": {
    "ca": 38,
    "cf": 0,
    "cp": 0,
    "de": 0,
    "displayName": "Oystershell",
    "dm": 0,
    "ee": 0,
    "lys": 0,
    "p": 0,
    "type": "mineral_calcium"
  },
  "peanut_oil_meal": {
    "ca": 0.29,
    "cf": 7.7,
    "cp": 48.9,
    "de": 3,
    "displayName": "Peanut Oil Meal",
    "dm": 92.4,
    "ee": 2.1,
    "lys": 1.45,
    "p": 0.61,
    "type": "protein"
  },
  "rice_bran_horse": {
    "ca": 0.09,
    "cf": 11.7,
    "cp": 13,
    "de": 2.62,
    "displayName": "Rice Bran, Horse",
    "dm": 90.5,
    "ee": 13.6,
    "lys": 0.57,
    "p": 1.57,
    "type": "energy"
  },
  "rice_grain": {
    "ca": 0.07,
    "cf": 8.6,
    "cp": 7.5,
    "de": 3.38,
    "displayName": "Rice Grain",
    "dm": 89,
    "ee": 1.6,
    "lys": 0.24,
    "p": 0.32,
    "type": "energy"
  },
  "sodium_phosphate": {
    "ca": 0,
    "cf": 0,
    "cp": 0,
    "de": 0,
    "displayName": "Sodium Phosphate",
    "dm": 0,
    "ee": 0,
    "lys": 0,
    "p": 22.5,
    "type": "mineral_phosphorus"
  },
  "sorghum_grain": {
    "ca": 0.04,
    "cf": 2.6,
    "cp": 11.5,
    "de": 3.21,
    "displayName": "Sorghum Grain",
    "dm": 90.1,
    "ee": 2.7,
    "lys": 0.26,
    "p": 0.32,
    "type": "energy"
  },
  "soybean_oil_meal": {
    "ca": 0.26,
    "cf": 3.5,
    "cp": 49.5,
    "de": 3.36,
    "displayName": "Soybean Oil Meal",
    "dm": 89.9,
    "ee": 1,
    "lys": 3.09,
    "p": 0.64,
    "type": "protein"
  },
  "sunflower_oil_meal": {
    "ca": 0.42,
    "cf": 11.7,
    "cp": 45.2,
    "de": 2.5,
    "displayName": "Sunflower Oil Meal",
    "dm": 92.5,
    "ee": 2.7,
    "lys": 1.68,
    "p": 0.94,
    "type": "protein"
  },
  "wheat_bran_horse": {
    "ca": 0.13,
    "cf": 10,
    "cp": 15.4,
    "de": 2.94,
    "displayName": "Wheat Bran, Horse",
    "dm": 89,
    "ee": 3.8,
    "lys": 0.5,
    "p": 1.13,
    "type": "energy"
  },
  "wheat_grain": {
    "ca": 0.04,
    "cf": 2.5,
    "cp": 13,
    "de": 3.43,
    "displayName": "Wheat Grain",
    "dm": 88.9,
    "ee": 1.6,
    "lys": 0.4,
    "p": 0.38,
    "type": "energy"
  },
  "wheat_straw_horse": {
    "ca": 0.16,
    "cf": 38,
    "cp": 3.2,
    "de": 1.48,
    "displayName": "Wheat Straw, Horse",
    "dm": 91.3,
    "ee": 1.8,
    "lys": 0,
    "p": 0.04,
    "type": "roughage"
  }
};
var displayNames = {
  "adult_average": "Adult (Average Maintenance)",
  "adult_high": "Adult (High Maintenance)",
  "adult_minimum": "Adult (Minimum Maintenance)",
  "growing_12m": "Growing (12 Months)",
  "growing_18m": "Growing (18 Months)",
  "growing_18m_light": "Growing (18 Months, Light Work)",
  "growing_18m_moderate": "Growing (18 Months, Moderate Work)",
  "growing_24m": "Growing (24 Months)",
  "growing_24m_heavy": "Growing (24 Months, Heavy Work)",
  "growing_24m_light": "Growing (24 Months, Light Work)",
  "growing_24m_moderate": "Growing (24 Months, Moderate Work)",
  "growing_24m_very_heavy": "Growing (24 Months, Very Heavy Work)",
  "growing_4m": "Growing (4 Months)",
  "growing_6m": "Growing (6 Months)",
  "lactating_1m": "Lactating (1 Month)",
  "lactating_2m": "Lactating (2 Months)",
  "lactating_3m": "Lactating (3 Months)",
  "lactating_4m": "Lactating (4 Months)",
  "lactating_5m": "Lactating (5 Months)",
  "lactating_6m": "Lactating (6 Months)",
  "pregnant_10m": "Pregnant (10 Months)",
  "pregnant_11m": "Pregnant (11 Months)",
  "pregnant_1m": "Pregnant (1 Month)",
  "pregnant_2m": "Pregnant (2 Months)",
  "pregnant_3m": "Pregnant (3 Months)",
  "pregnant_4m": "Pregnant (4 Months)",
  "pregnant_5m": "Pregnant (5 Months)",
  "pregnant_6m": "Pregnant (6 Months)",
  "pregnant_7m": "Pregnant (7 Months)",
  "pregnant_8m": "Pregnant (8 Months)",
  "pregnant_9m": "Pregnant (9 Months)",
  "stallions_breeding": "Stallion (Breeding)",
  "stallions_nonbreeding": "Stallion (Non-Breeding)",
  "working_heavy": "Working (Heavy)",
  "working_light": "Working (Light)",
  "working_moderate": "Working (Moderate)",
  "working_very_heavy": "Working (Very Heavy)"
};
var consumption = {
  "adult_average": {
    "concentrate": [
      0,
      0.5
    ],
    "forage": [
      1.5,
      2
    ],
    "total": [
      1.5,
      2
    ]
  },
  "adult_high": {
    "concentrate": [
      0.25,
      0.75
    ],
    "forage": [
      1.5,
      2
    ],
    "total": [
      1.75,
      2.25
    ]
  },
  "adult_minimum": {
    "concentrate": [
      0,
      0
    ],
    "forage": [
      1.5,
      1.75
    ],
    "total": [
      1.5,
      1.75
    ]
  },
  "growing_12m": {
    "concentrate": [
      1,
      2
    ],
    "forage": [
      1,
      1.5
    ],
    "total": [
      2,
      3
    ]
  },
  "growing_18m": {
    "concentrate": [
      1,
      1.5
    ],
    "forage": [
      1,
      1.5
    ],
    "total": [
      2,
      2.5
    ]
  },
  "growing_18m_light": {
    "concentrate": [
      1,
      1.75
    ],
    "forage": [
      1,
      1.5
    ],
    "total": [
      2,
      2.75
    ]
  },
  "growing_18m_moderate": {
    "concentrate": [
      1.25,
      2
    ],
    "forage": [
      1,
      1.5
    ],
    "total": [
      2.25,
      3
    ]
  },
  "growing_24m": {
    "concentrate": [
      1,
      1.5
    ],
    "forage": [
      1,
      1.5
    ],
    "total": [
      1.75,
      2.5
    ]
  },
  "growing_24m_heavy": {
    "concentrate": [
      1.25,
      2
    ],
    "forage": [
      1,
      1.5
    ],
    "total": [
      2.25,
      3
    ]
  },
  "growing_24m_light": {
    "concentrate": [
      1,
      1.5
    ],
    "forage": [
      1,
      1.5
    ],
    "total": [
      2,
      2.5
    ]
  },
  "growing_24m_moderate": {
    "concentrate": [
      1,
      1.75
    ],
    "forage": [
      1,
      1.5
    ],
    "total": [
      2,
      2.75
    ]
  },
  "growing_24m_very_heavy": {
    "concentrate": [
      1.5,
      2.25
    ],
    "forage": [
      0.75,
      1.25
    ],
    "total": [
      2.25,
      3.25
    ]
  },
  "growing_4m": {
    "concentrate": [
      2,
      3
    ],
    "forage": [
      0.5,
      1
    ],
    "total": [
      2.5,
      3.5
    ]
  },
  "growing_6m": {
    "concentrate": [
      1.5,
      3
    ],
    "forage": [
      0.5,
      1
    ],
    "total": [
      2,
      3.5
    ]
  },
  "lactating_1m": {
    "concentrate": [
      1,
      2
    ],
    "forage": [
      1,
      2
    ],
    "total": [
      2,
      3.25
    ]
  },
  "lactating_2m": {
    "concentrate": [
      1,
      2
    ],
    "forage": [
      1,
      2
    ],
    "total": [
      2,
      3.25
    ]
  },
  "lactating_3m": {
    "concentrate": [
      0.5,
      1.5
    ],
    "forage": [
      1,
      2
    ],
    "total": [
      2,
      2.75
    ]
  },
  "lactating_4m": {
    "concentrate": [
      0.25,
      1.25
    ],
    "forage": [
      1.25,
      2
    ],
    "total": [
      1.75,
      2.5
    ]
  },
  "lactating_5m": {
    "concentrate": [
      0.25,
      1
    ],
    "forage": [
      1.25,
      2
    ],
    "total": [
      1.75,
      2.25
    ]
  },
  "lactating_6m": {
    "concentrate": [
      0,
      0.75
    ],
    "forage": [
      1.5,
      2
    ],
    "total": [
      1.5,
      2.25
    ]
  },
  "pregnant_10m": {
    "concentrate": [
      0.5,
      1
    ],
    "forage": [
      1,
      1.5
    ],
    "total": [
      1.5,
      2
    ]
  },
  "pregnant_11m": {
    "concentrate": [
      0.75,
      1.25
    ],
    "forage": [
      1,
      1.25
    ],
    "total": [
      1.75,
      2.25
    ]
  },
  "pregnant_1m": {
    "concentrate": [
      0,
      0.5
    ],
    "forage": [
      1.5,
      2
    ],
    "total": [
      1.5,
      2
    ]
  },
  "pregnant_2m": {
    "concentrate": [
      0,
      0.5
    ],
    "forage": [
      1.5,
      2
    ],
    "total": [
      1.5,
      2
    ]
  },
  "pregnant_3m": {
    "concentrate": [
      0,
      0.5
    ],
    "forage": [
      1.5,
      2
    ],
    "total": [
      1.5,
      2
    ]
  },
  "pregnant_4m": {
    "concentrate": [
      0,
      0.5
    ],
    "forage": [
      1.5,
      2
    ],
    "total": [
      1.5,
      2
    ]
  },
  "pregnant_5m": {
    "concentrate": [
      0.25,
      0.5
    ],
    "forage": [
      1.25,
      1.75
    ],
    "total": [
      1.5,
      2
    ]
  },
  "pregnant_6m": {
    "concentrate": [
      0.25,
      0.5
    ],
    "forage": [
      1.25,
      1.75
    ],
    "total": [
      1.5,
      2
    ]
  },
  "pregnant_7m": {
    "concentrate": [
      0.25,
      0.75
    ],
    "forage": [
      1.25,
      1.75
    ],
    "total": [
      1.75,
      2.25
    ]
  },
  "pregnant_8m": {
    "concentrate": [
      0.25,
      0.75
    ],
    "forage": [
      1.25,
      1.75
    ],
    "total": [
      1.75,
      2.25
    ]
  },
  "pregnant_9m": {
    "concentrate": [
      0.5,
      1
    ],
    "forage": [
      1,
      1.5
    ],
    "total": [
      1.5,
      2
    ]
  },
  "stallions_breeding": {
    "concentrate": [
      0.5,
      1.25
    ],
    "forage": [
      1.25,
      2
    ],
    "total": [
      1.75,
      2.5
    ]
  },
  "stallions_nonbreeding": {
    "concentrate": [
      0,
      0.5
    ],
    "forage": [
      1.5,
      2
    ],
    "total": [
      1.5,
      2
    ]
  },
  "working_heavy": {
    "concentrate": [
      1,
      2
    ],
    "forage": [
      0.75,
      1.5
    ],
    "total": [
      2,
      3
    ]
  },
  "working_light": {
    "concentrate": [
      0.5,
      1
    ],
    "forage": [
      1,
      2
    ],
    "total": [
      1.5,
      2.5
    ]
  },
  "working_moderate": {
    "concentrate": [
      0.75,
      1.5
    ],
    "forage": [
      1,
      2
    ],
    "total": [
      1.75,
      2.5
    ]
  },
  "working_very_heavy": {
    "concentrate": [
      1.5,
      2.25
    ],
    "forage": [
      0.75,
      1.25
    ],
    "total": [
      2.25,
      3.25
    ]
  }
};

// ../feed-data-rabbit/dist/index.js
var displayNames2 = {
  "gestation": "Gestation",
  "growth": "Growth",
  "lactation": "Lactation",
  "maintenance": "Maintenance"
};

// ../feed-data-goat/dist/index.js
var displayNames3 = {
  "growth_weight_gain": "Growth (Weight Gain)",
  "late_pregnancy": "Late Pregnancy",
  "maintenance_only": "Maintenance Only",
  "maintenance_plus_high_activity": "Maintenance, High Activity",
  "maintenance_plus_low_activity": "Maintenance, Low Activity",
  "maintenance_plus_medium_activity": "Maintenance, Medium Activity",
  "milk_production_per_kg": "Milk Production"
};

// ../feed-data-sheep/dist/index.js
var displayNames4 = {
  "first_lambs_gestation_early": "First Lambs, Gestation, Early",
  "first_lambs_gestation_late": "First Lambs, Gestation, Late",
  "first_lambs_lactation_singles": "First Lambs, Lactation, Singles",
  "first_lambs_lactation_twins": "First Lambs, Lactation, Twins",
  "flushing": "Flushing",
  "gestation_early": "Gestation, Early",
  "gestation_late_singles": "Gestation, Late, Singles",
  "lactation_early_singles": "Lactation, Early, Singles",
  "lactation_early_twins": "Lactation, Early, Twins",
  "lactation_late_singles": "Lactation, Late, Singles",
  "lactation_late_twins": "Lactation, Late, Twins",
  "lambs_early_weaned_moderate": "Lambs, Early Weaned, Moderate",
  "lambs_early_weaned_rapid": "Lambs, Early Weaned, Rapid",
  "lambs_finishing": "Lambs, Finishing",
  "maintenance": "Maintenance",
  "replacement_ewe_lambs": "Replacement Ewe Lambs",
  "replacement_ram_lambs": "Replacement Ram Lambs"
};

// ../feed-data-dairy/dist/index.js
var displayNames5 = {
  "maintenance_mature_lactating_cows": "Maintenance, Mature Lactating Cows",
  "maintenance_plus_last_2_months_gestation": "Maintenance (Late Gestation)"
};

// ../feed-data-beef/dist/index.js
var displayNames6 = {};

// ../feed-data-poultry/dist/index.js
var displayNames7 = {};

// calc/animal-status/displayNames.ts
var SPECIES_DISPLAY_NAMES = {
  horse: displayNames,
  rabbit: displayNames2,
  goat: displayNames3,
  sheep: displayNames4,
  dairy: displayNames5,
  beef: displayNames6,
  poultry: displayNames7
};
function getStatusOptions(species) {
  const names = SPECIES_DISPLAY_NAMES[species];
  if (!names) {
    return [];
  }
  return Object.entries(names).map(([value, label]) => ({
    value,
    label
  }));
}

// calc/animal-status/index.ts
registerHorseResolver();

// calc/validation/business-input/horse/rules.ts
function categorizeHorseStatus(statusId) {
  if (statusId.startsWith("growing_")) {
    return "growing";
  }
  if (statusId.startsWith("working_")) {
    return "worker";
  }
  if (statusId.startsWith("adult_")) {
    return "maintained";
  }
  if (statusId.startsWith("stallions_")) {
    return "breeder-male";
  }
  if (statusId.startsWith("pregnant_")) {
    return "breeder-female";
  }
  if (statusId.startsWith("lactating_")) {
    return "breeder-female";
  }
  return null;
}
function categoryRequiredFields(category) {
  switch (category) {
    case "growing":
      return [...HORSE_REQUIRED_PARAMETERS];
    // ageInMonths only
    case "worker":
      return [
        ...HORSE_REQUIRED_PARAMETERS,
        "productionCategory",
        "workIntensity"
      ];
    case "maintained":
      return [
        ...HORSE_REQUIRED_PARAMETERS,
        "productionCategory",
        "maintenanceLevel"
      ];
    case "breeder-male":
      return [
        ...HORSE_REQUIRED_PARAMETERS,
        "productionCategory",
        "sex",
        "isBreeding"
      ];
    case "breeder-female":
      return [...HORSE_REQUIRED_PARAMETERS, "productionCategory", "sex"];
  }
}
function categoryOptionalFields(category) {
  return HORSE_OPTIONAL_PARAMETERS;
}
function categoryConditionalFields(category) {
  const base = {};
  switch (category) {
    case "growing":
      base["workIntensity"] = {
        when: "age between 13 and 23 months (growing work-intensity statuses)",
        required: ["workIntensity"]
      };
      break;
    case "breeder-female":
      base["pregnancyMonth"] = {
        when: "pregnant status (pregnant_1m..11m)",
        required: ["pregnancyMonth"]
      };
      base["lactationMonth"] = {
        when: "lactating status (lactating_1m..6m)",
        required: ["lactationMonth"]
      };
      break;
  }
  return base;
}
var HORSE_NUMERIC_BOUNDS = {
  ageInMonths: { min: 0 },
  pregnantMonth: { min: 1, max: 11 },
  pregnancyMonth: { min: 1, max: 11 },
  lactatingMonth: { min: 1, max: 6 },
  lactationMonth: { min: 1, max: 6 }
};
var HORSE_PARAMETER_TYPES = {
  ageInMonths: "number (finite, >= 0)",
  productionCategory: 'enum: "worker" | "maintained" | "breeder"',
  workIntensity: 'enum: "light" | "moderate" | "heavy" | "very_heavy"',
  maintenanceLevel: 'enum: "minimum" | "average" | "high"',
  sex: 'enum: "male" | "female" | "gelding"',
  isBreeding: "boolean",
  pregnantMonth: "integer, 1-11",
  lactatingMonth: "integer, 1-6",
  breedingStatus: 'enum: "breeding" | "nonbreeding" | "pregnant" | "lactating"',
  pregnancyMonth: "integer, 1-11",
  lactationMonth: "integer, 1-6",
  working: "boolean"
};
var HORSE_PARAMETER_UNITS = {
  ageInMonths: "months",
  pregnantMonth: "months",
  pregnancyMonth: "months",
  lactatingMonth: "months",
  lactationMonth: "months"
};
function buildHorseStatusInputRequirements(statusId) {
  if (!HORSE_STATUS_IDS.includes(statusId)) {
    return null;
  }
  const category = categorizeHorseStatus(statusId);
  if (category === null) {
    return {
      exists: true,
      species: "horse",
      statusId,
      required: [...HORSE_REQUIRED_PARAMETERS],
      optional: [...HORSE_OPTIONAL_PARAMETERS],
      conditional: {},
      types: { ...HORSE_PARAMETER_TYPES },
      units: { ...HORSE_PARAMETER_UNITS },
      bounds: { ...HORSE_NUMERIC_BOUNDS },
      unsupported: [
        `Status "${statusId}" has no recognized category; conditional requirements cannot be derived.`
      ]
    };
  }
  return {
    exists: true,
    species: "horse",
    statusId,
    required: categoryRequiredFields(category),
    optional: categoryOptionalFields(category),
    conditional: categoryConditionalFields(category),
    types: { ...HORSE_PARAMETER_TYPES },
    units: { ...HORSE_PARAMETER_UNITS },
    bounds: { ...HORSE_NUMERIC_BOUNDS },
    unsupported: []
  };
}
function isCanonicalHorseStatusId(value) {
  return HORSE_STATUS_IDS.includes(value);
}

// calc/validation/business-input/horse/validator.ts
function validateFieldType(field, value, issues) {
  const fieldSchema = HorseParameterSchema.shape[field];
  if (!fieldSchema) {
    return;
  }
  const result = fieldSchema.safeParse(value);
  if (!result.success) {
    issues.push({
      code: HorseValidationErrorCode.HORSE_INVALID_PARAMETER_TYPE,
      path: [field],
      message: `${field} must be ${HORSE_PARAMETER_TYPES[field] ?? "a valid value"}.`,
      severity: "error"
    });
  }
}
function validateNumericBounds(field, value, issues) {
  const bounds = HORSE_NUMERIC_BOUNDS[field];
  if (!bounds) return;
  if (bounds.min !== void 0 && value < bounds.min) {
    issues.push({
      code: HorseValidationErrorCode.HORSE_NUMERIC_OUT_OF_BOUNDS,
      path: [field],
      message: `${field} must be >= ${bounds.min}, received ${value}.`,
      severity: "error"
    });
  }
  if (bounds.max !== void 0 && value > bounds.max) {
    issues.push({
      code: HorseValidationErrorCode.HORSE_NUMERIC_OUT_OF_BOUNDS,
      path: [field],
      message: `${field} must be <= ${bounds.max}, received ${value}.`,
      severity: "error"
    });
  }
}
function validateCrossFieldConstraints2(params, ageInMonths, issues) {
  const productionCategory = params.productionCategory;
  if (ageInMonths !== void 0 && ageInMonths <= 24) {
    const checkField = (field, value) => {
      if (value !== void 0) {
        issues.push({
          code: HorseValidationErrorCode.HORSE_FORBIDDEN_FIELD_FOR_STATUS,
          path: [field],
          message: `${field} is not applicable for growing animals (age <= 24 months).`,
          severity: "error"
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
        code: HorseValidationErrorCode.HORSE_FORBIDDEN_FIELD_FOR_STATUS,
        path: ["workIntensity"],
        message: "workIntensity is not applicable for growing animals aged exactly 24 months.",
        severity: "error"
      });
    }
    return;
  }
  if (productionCategory === "worker") {
    const add = (field, message) => {
      issues.push({
        code: HorseValidationErrorCode.HORSE_FORBIDDEN_FIELD_FOR_STATUS,
        path: [field],
        message,
        severity: "error"
      });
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
  }
  if (productionCategory === "maintained") {
    const add = (field, message) => {
      issues.push({
        code: HorseValidationErrorCode.HORSE_FORBIDDEN_FIELD_FOR_STATUS,
        path: [field],
        message,
        severity: "error"
      });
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
  }
  if (productionCategory === "breeder") {
    const sex = params.sex;
    const add = (field, message) => {
      issues.push({
        code: HorseValidationErrorCode.HORSE_FORBIDDEN_FIELD_FOR_STATUS,
        path: [field],
        message,
        severity: "error"
      });
    };
    if (sex === "male") {
      if (params.pregnantMonth !== void 0) {
        add("pregnantMonth", "pregnantMonth is not applicable to male horses.");
      }
      if (params.lactatingMonth !== void 0) {
        add(
          "lactatingMonth",
          "lactatingMonth is not applicable to male horses."
        );
      }
      if (params.pregnancyMonth !== void 0) {
        add(
          "pregnancyMonth",
          "pregnancyMonth is not applicable to male horses."
        );
      }
      if (params.lactationMonth !== void 0) {
        add(
          "lactationMonth",
          "lactationMonth is not applicable to male horses."
        );
      }
      if (params.breedingStatus !== void 0 && (params.breedingStatus === "pregnant" || params.breedingStatus === "lactating")) {
        add(
          "breedingStatus",
          "breedingStatus pregnant or lactating is not applicable to male horses."
        );
      }
      if (params.workIntensity !== void 0) {
        add(
          "workIntensity",
          "workIntensity is not applicable when productionCategory is 'breeder'."
        );
      }
      if (params.maintenanceLevel !== void 0) {
        add(
          "maintenanceLevel",
          "maintenanceLevel is not applicable when productionCategory is 'breeder'."
        );
      }
    }
    if (sex === "female") {
      if (params.isBreeding !== void 0) {
        add("isBreeding", "isBreeding is not applicable to female horses.");
      }
      if (params.breedingStatus !== void 0 && (params.breedingStatus === "breeding" || params.breedingStatus === "nonbreeding")) {
        add(
          "breedingStatus",
          "breedingStatus breeding or nonbreeding is not applicable to female horses."
        );
      }
      if (params.workIntensity !== void 0) {
        add(
          "workIntensity",
          "workIntensity is not applicable when productionCategory is 'breeder'."
        );
      }
      if (params.maintenanceLevel !== void 0) {
        add(
          "maintenanceLevel",
          "maintenanceLevel is not applicable when productionCategory is 'breeder'."
        );
      }
    }
    if (sex === "gelding") {
      issues.push({
        code: HorseValidationErrorCode.HORSE_CROSS_FIELD_CONFLICT,
        path: ["sex"],
        message: "Geldings cannot be classified as breeders.",
        severity: "error"
      });
    }
    const pregMonth = params.pregnancyMonth ?? params.pregnantMonth;
    const lacMonth = params.lactationMonth ?? params.lactatingMonth;
    if (pregMonth !== void 0 && lacMonth !== void 0) {
      issues.push({
        code: HorseValidationErrorCode.HORSE_CROSS_FIELD_CONFLICT,
        path: ["pregnancyMonth", "lactationMonth"],
        message: "Cannot be both pregnant and lactating at the same time.",
        severity: "error"
      });
    }
  }
}
function validateConditionalRequirements(category, params, ageInMonths, issues) {
  if (category === null) return;
  if (category === "worker") {
    if (params.productionCategory === void 0) {
      issues.push({
        code: HorseValidationErrorCode.HORSE_CONDITIONAL_REQUIRED,
        path: ["productionCategory"],
        message: "productionCategory is required when status requires worker category.",
        severity: "error"
      });
    }
    if (params.workIntensity === void 0) {
      issues.push({
        code: HorseValidationErrorCode.HORSE_CONDITIONAL_REQUIRED,
        path: ["workIntensity"],
        message: "workIntensity is required when productionCategory is 'worker'.",
        severity: "error"
      });
    }
  }
  if (category === "maintained" && params.maintenanceLevel === void 0) {
    issues.push({
      code: HorseValidationErrorCode.HORSE_CONDITIONAL_REQUIRED,
      path: ["maintenanceLevel"],
      message: "maintenanceLevel is required when productionCategory is 'maintained'.",
      severity: "error"
    });
  }
  if (category === "breeder-male" && params.isBreeding === void 0) {
    issues.push({
      code: HorseValidationErrorCode.HORSE_CONDITIONAL_REQUIRED,
      path: ["isBreeding"],
      message: "isBreeding is required for male breeding animals.",
      severity: "error"
    });
  }
  if (category === "breeder-female") {
    const pregMonth = params.pregnancyMonth ?? params.pregnantMonth;
    const lacMonth = params.lactationMonth ?? params.lactatingMonth;
    if (pregMonth === void 0 && lacMonth === void 0) {
      issues.push({
        code: HorseValidationErrorCode.HORSE_CONDITIONAL_REQUIRED,
        path: ["pregnancyMonth"],
        message: "pregnancyMonth or lactationMonth is required for female breeding animals.",
        severity: "error"
      });
      issues.push({
        code: HorseValidationErrorCode.HORSE_CONDITIONAL_REQUIRED,
        path: ["lactationMonth"],
        message: "pregnancyMonth or lactationMonth is required for female breeding animals.",
        severity: "error"
      });
    }
  }
  if (category === "growing" && ageInMonths !== void 0 && ageInMonths > 12 && ageInMonths < 24 && params.workIntensity === void 0) {
    issues.push({
      code: HorseValidationErrorCode.HORSE_CONDITIONAL_REQUIRED,
      path: ["workIntensity"],
      message: "workIntensity is required for growing animals aged 13-23 months.",
      severity: "error"
    });
  }
}
function validateHorseInput(species, statusId, input) {
  const issues = [];
  if (species !== "horse") {
    return failWith([
      {
        code: HorseValidationErrorCode.HORSE_INVALID_SPECIES,
        path: ["species"],
        message: `Expected species "horse", received "${species}".`,
        severity: "error"
      }
    ]);
  }
  if (!isCanonicalHorseStatusId(statusId)) {
    const options = getStatusOptions("horse");
    const isDisplayLabel = options.some((opt) => opt.label === statusId);
    if (isDisplayLabel) {
      return failWith([
        {
          code: HorseValidationErrorCode.HORSE_DISPLAY_NAME_NOT_ACCEPTED,
          path: ["statusId"],
          message: `"${statusId}" is a display label, not a canonical status ID. Use the canonical ID (e.g. "growing_4m").`,
          severity: "error"
        }
      ]);
    }
    return failWith([
      {
        code: HorseValidationErrorCode.HORSE_UNKNOWN_STATUS_ID,
        path: ["statusId"],
        message: `Unknown status ID "${statusId}" for species "horse".`,
        severity: "error"
      }
    ]);
  }
  const params = { ...input };
  if (params.age !== void 0 && params.ageInMonths === void 0) {
    params.ageInMonths = params.age;
    delete params.age;
  }
  const ageInMonths = params.ageInMonths;
  if (ageInMonths === void 0) {
    issues.push({
      code: HorseValidationErrorCode.HORSE_MISSING_REQUIRED_PARAMETER,
      path: ["ageInMonths"],
      message: "ageInMonths is required.",
      severity: "error"
    });
  } else {
    if (typeof ageInMonths !== "number") {
      issues.push({
        code: HorseValidationErrorCode.HORSE_INVALID_PARAMETER_TYPE,
        path: ["ageInMonths"],
        message: "ageInMonths must be a number.",
        severity: "error"
      });
    } else {
      if (!Number.isFinite(ageInMonths)) {
        issues.push({
          code: HorseValidationErrorCode.HORSE_NON_FINITE_NUMBER,
          path: ["ageInMonths"],
          message: "ageInMonths must be a finite number.",
          severity: "error"
        });
      } else if (ageInMonths < 0) {
        issues.push({
          code: HorseValidationErrorCode.HORSE_NUMERIC_OUT_OF_BOUNDS,
          path: ["ageInMonths"],
          message: "ageInMonths must be >= 0.",
          severity: "error"
        });
      } else if (ageInMonths < 4) {
        issues.push({
          code: HorseValidationErrorCode.HORSE_AGE_BELOW_FORMULATION_MINIMUM,
          path: ["ageInMonths"],
          message: `Animal is younger than the minimum formulation age (${ageInMonths} months < 4 months).`,
          severity: "error"
        });
      }
    }
  }
  for (const [key, value] of Object.entries(params)) {
    if (value === void 0) continue;
    validateFieldType(key, value, issues);
  }
  for (const [key, value] of Object.entries(params)) {
    if (typeof value !== "number") continue;
    validateNumericBounds(key, value, issues);
  }
  const intFields = [
    "pregnantMonth",
    "pregnancyMonth",
    "lactatingMonth",
    "lactationMonth"
  ];
  for (const field of intFields) {
    const value = params[field];
    if (value !== void 0 && typeof value === "number" && !Number.isInteger(value)) {
      issues.push({
        code: HorseValidationErrorCode.HORSE_INVALID_PARAMETER_TYPE,
        path: [field],
        message: `${field} must be an integer.`,
        severity: "error"
      });
    }
  }
  const category = categorizeHorseStatus(statusId);
  const ageInMonthsNum = typeof ageInMonths === "number" ? ageInMonths : void 0;
  validateConditionalRequirements(category, params, ageInMonthsNum, issues);
  if (ageInMonthsNum !== void 0 && Number.isFinite(ageInMonthsNum) && ageInMonthsNum >= 0) {
    validateCrossFieldConstraints2(params, ageInMonthsNum, issues);
  }
  if (issues.length > 0) {
    return failWith(issues);
  }
  return ok({ species, statusId, parameters: params });
}

// calc/validation/business-input/species.ts
var KNOWN_SPECIES_WITH_STATUS_CATALOGS = [
  "horse",
  "rabbit",
  "goat",
  "sheep",
  "dairy"
];
var SPECIES_WITH_NO_SELECTABLE_STATUSES = [
  "beef",
  "poultry"
];
var IMPLEMENTED_SPECIES = ["horse"];
function classifySpecies(species) {
  if (!KNOWN_SPECIES_WITH_STATUS_CATALOGS.includes(species) && !SPECIES_WITH_NO_SELECTABLE_STATUSES.includes(species)) {
    return { kind: "unknown-species", species };
  }
  if (SPECIES_WITH_NO_SELECTABLE_STATUSES.includes(species)) {
    return { kind: "no-statuses", species };
  }
  if (!IMPLEMENTED_SPECIES.includes(species)) {
    return { kind: "known-but-unimplemented", species };
  }
  return { kind: "supported", species };
}
function validateAnimalInput(species, statusId, input) {
  const support = classifySpecies(species);
  switch (support.kind) {
    case "unknown-species":
    case "known-but-unimplemented":
    case "no-statuses":
      return speciesSupportResult(support);
    case "supported":
      return validateHorseInput(species, statusId, input);
  }
}
function getStatusInputRequirements(species, statusId) {
  const support = classifySpecies(species);
  if (support.kind !== "supported") {
    return null;
  }
  const requirements = buildHorseStatusInputRequirements(statusId);
  if (requirements === null) {
    return null;
  }
  return { exists: true, requirements };
}

// ../feed-data-horse/dietProportion.json
var dietProportion_default = {
  adult_average: {
    conc: 0,
    hay: 100
  },
  adult_high: {
    conc: 10,
    hay: 90
  },
  adult_minimum: {
    conc: 0,
    hay: 100
  },
  growing_12m: {
    conc: 60,
    hay: 40
  },
  growing_18m: {
    conc: 45,
    hay: 55
  },
  growing_18m_light: {
    conc: 50,
    hay: 50
  },
  growing_18m_moderate: {
    conc: 55,
    hay: 45
  },
  growing_18m_not_training: {
    conc: 45,
    hay: 55
  },
  growing_18m_training: {
    conc: 50,
    hay: 50
  },
  growing_24m: {
    conc: 35,
    hay: 65
  },
  growing_24m_heavy: {
    conc: 65,
    hay: 35
  },
  growing_24m_light: {
    conc: 45,
    hay: 55
  },
  growing_24m_moderate: {
    conc: 55,
    hay: 45
  },
  growing_24m_not_training: {
    conc: 35,
    hay: 65
  },
  growing_24m_training: {
    conc: 50,
    hay: 50
  },
  growing_24m_very_heavy: {
    conc: 70,
    hay: 30
  },
  growing_4m: {
    conc: 70,
    hay: 30
  },
  growing_6m: {
    conc: 70,
    hay: 30
  },
  lactating_1m: {
    conc: 50,
    hay: 50
  },
  lactating_2m: {
    conc: 50,
    hay: 50
  },
  lactating_3m: {
    conc: 35,
    hay: 65
  },
  lactating_4m: {
    conc: 25,
    hay: 75
  },
  lactating_5m: {
    conc: 15,
    hay: 85
  },
  lactating_6m: {
    conc: 10,
    hay: 90
  },
  pregnant_10m: {
    conc: 20,
    hay: 80
  },
  pregnant_11m: {
    conc: 30,
    hay: 70
  },
  pregnant_1m: {
    conc: 0,
    hay: 100
  },
  pregnant_2m: {
    conc: 0,
    hay: 100
  },
  pregnant_3m: {
    conc: 0,
    hay: 100
  },
  pregnant_4m: {
    conc: 5,
    hay: 95
  },
  pregnant_5m: {
    conc: 5,
    hay: 95
  },
  pregnant_6m: {
    conc: 5,
    hay: 95
  },
  pregnant_7m: {
    conc: 10,
    hay: 90
  },
  pregnant_8m: {
    conc: 15,
    hay: 85
  },
  pregnant_9m: {
    conc: 20,
    hay: 80
  },
  stallion_breeding: {
    conc: 30,
    hay: 70
  },
  stallion_nonbreeding: {
    conc: 15,
    hay: 85
  },
  working_heavy: {
    conc: 65,
    hay: 35
  },
  working_light: {
    conc: 35,
    hay: 65
  },
  working_moderate: {
    conc: 50,
    hay: 50
  },
  working_very_heavy: {
    conc: 70,
    hay: 30
  }
};

// calc/validation/business-input/feed/rules.ts
var FEED_CLASSIFICATION_TO_GROUP = /* @__PURE__ */ new Map([
  ["roughage", "hay"],
  ["energy", "conc"],
  ["protein", "conc"]
]);
var SUPPORTED_FEED_CLASSIFICATIONS = [
  ...FEED_CLASSIFICATION_TO_GROUP.keys()
];
function resolveFeedGroup(feedType) {
  if (typeof feedType !== "string") {
    return null;
  }
  return FEED_CLASSIFICATION_TO_GROUP.get(feedType) ?? null;
}

// calc/validation/business-input/feed/validator.ts
function issue2(code, path, message) {
  return { code, path, message, severity: "error" };
}
function makeFailure2(issues) {
  return { valid: false, value: void 0, issues };
}
function isFiniteNonNegative(value) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}
function proportionsAreValid(conc, hay) {
  if (!isFiniteNonNegative(conc) || !isFiniteNonNegative(hay)) {
    return false;
  }
  return conc + hay === 100;
}
function isDisplayLabelForFeed(value) {
  return Object.values(feeds).some(
    (feed) => feed.displayName === value
  );
}
function validateFeedEligibility(species, statusId, feedId) {
  const support = classifySpecies(species);
  if (support.kind !== "supported") {
    return speciesSupportResult(support);
  }
  if (species !== "horse") {
    return makeFailure2([
      issue2(
        FeedValidationErrorCode.SPECIES_UNKNOWN,
        ["species"],
        `Species "${species}" is not supported for feed eligibility.`
      )
    ]);
  }
  if (!isCanonicalHorseStatusId(statusId)) {
    const options = getStatusOptions("horse");
    const isDisplayLabel = options.some((opt) => opt.label === statusId);
    if (isDisplayLabel) {
      return makeFailure2([
        issue2(
          FeedValidationErrorCode.DISPLAY_NAME_NOT_ACCEPTED,
          ["statusId"],
          `"${statusId}" is a display label, not a canonical status ID. Use the canonical ID (e.g. "growing_4m").`
        )
      ]);
    }
    return makeFailure2([
      issue2(
        FeedValidationErrorCode.UNKNOWN_STATUS_ID,
        ["statusId"],
        `Unknown status ID "${statusId}" for species "horse".`
      )
    ]);
  }
  const proportionKey = statusId;
  const proportion = dietProportion_default[proportionKey];
  if (proportion === void 0) {
    return makeFailure2([
      issue2(
        FeedValidationErrorCode.CONFIG_MISSING,
        ["statusId"],
        `No diet proportion configuration for status "${statusId}". Canonical configuration is missing.`
      )
    ]);
  }
  const { conc, hay } = proportion;
  if (!proportionsAreValid(conc, hay)) {
    return makeFailure2([
      issue2(
        FeedValidationErrorCode.CONFIG_INVALID,
        ["statusId"],
        `Invalid diet proportion for "${statusId}": conc=${String(conc)}, hay=${String(hay)} (must be finite, non-negative, sum to 100).`
      )
    ]);
  }
  const feedKey = feedId;
  const feed = feeds[feedKey];
  if (feed === void 0) {
    if (isDisplayLabelForFeed(feedId)) {
      return makeFailure2([
        issue2(
          FeedValidationErrorCode.DISPLAY_NAME_NOT_ACCEPTED,
          ["feedId"],
          `"${feedId}" is a display label, not a canonical feed ID. Use the canonical ID (e.g. "alfalfa_hay_early_bloom").`
        )
      ]);
    }
    return makeFailure2([
      issue2(
        FeedValidationErrorCode.UNKNOWN_FEED_ID,
        ["feedId"],
        `Unknown feed ID "${feedId}" for species "horse".`
      )
    ]);
  }
  const feedType = feed.type;
  if (feedType === void 0) {
    return makeFailure2([
      issue2(
        FeedValidationErrorCode.MISSING_CLASSIFICATION,
        ["feedId", "type"],
        `Feed "${feedId}" has no classification (type field is missing).`
      )
    ]);
  }
  const feedGroup = resolveFeedGroup(feedType);
  if (feedGroup === null) {
    return makeFailure2([
      issue2(
        FeedValidationErrorCode.UNSUPPORTED_CLASSIFICATION,
        ["feedId", "type"],
        `Feed "${feedId}" has unsupported classification "${feedType}". Supported classifications: ${SUPPORTED_FEED_CLASSIFICATIONS.join(", ")}.`
      )
    ]);
  }
  const groupProportion = feedGroup === "hay" ? hay : conc;
  if (groupProportion === 0) {
    const groupName = feedGroup === "hay" ? "Roughage (hay)" : "Concentrates (conc)";
    return makeFailure2([
      issue2(
        FeedValidationErrorCode.GROUP_NOT_ALLOWED,
        ["feedId", "type"],
        `${groupName} are not allowed for this animal status (${feedGroup} proportion is 0).`
      )
    ]);
  }
  return ok({
    species,
    statusId,
    feedId,
    feedType,
    feedGroup,
    enabled: true,
    proportion: { conc, hay }
  });
}
function evaluateCandidateFeeds(species, statusId, feedIds) {
  const results = [];
  const enabled = [];
  const disabled = [];
  for (const feedId of feedIds) {
    const result = validateFeedEligibility(species, statusId, feedId);
    results.push({ feedId, result });
    if (result.valid) {
      enabled.push(feedId);
    } else {
      disabled.push(feedId);
    }
  }
  return { species, statusId, results, enabled, disabled };
}

// calc/validation/business-input/pipeline/validator.ts
function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isStringArray(value) {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}
function validateInputStructure(input, issues) {
  if (typeof input.species !== "string" || input.species.length === 0) {
    issues.push({
      code: "PIPELINE_INVALID_INPUT_STRUCTURE",
      path: ["species"],
      message: "species is required and must be a non-empty string.",
      severity: "error"
    });
  }
  if (typeof input.statusId !== "string" || input.statusId.length === 0) {
    issues.push({
      code: "PIPELINE_INVALID_INPUT_STRUCTURE",
      path: ["statusId"],
      message: "statusId is required and must be a non-empty string.",
      severity: "error"
    });
  }
  if (!isPlainObject(input.parameters)) {
    issues.push({
      code: "PIPELINE_INVALID_INPUT_STRUCTURE",
      path: ["parameters"],
      message: "parameters must be an object.",
      severity: "error"
    });
  }
  if (!isStringArray(input.feedIds)) {
    issues.push({
      code: "PIPELINE_INVALID_INPUT_STRUCTURE",
      path: ["feedIds"],
      message: "feedIds must be an array of strings.",
      severity: "error"
    });
  }
}
function validateBusinessInput(input) {
  const issues = [];
  validateInputStructure(input, issues);
  if (issues.length > 0) {
    return failWith(issues);
  }
  const animalResult = validateAnimalInput(
    input.species,
    input.statusId,
    input.parameters
  );
  if (!animalResult.valid) {
    return failWith(animalResult.issues);
  }
  const feedResult = evaluateCandidateFeeds(
    input.species,
    input.statusId,
    input.feedIds
  );
  return ok({
    species: input.species,
    statusId: input.statusId,
    parameters: animalResult.value.parameters,
    eligibleFeeds: feedResult.enabled,
    disabledFeeds: feedResult.disabled,
    feedResults: feedResult.results
  });
}

// calc/consumption/errors.ts
var ConsumptionError = class extends Error {
  code;
  details;
  constructor(code, message, details = {}) {
    super(message);
    this.name = "ConsumptionError";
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
var InvalidConsumptionDataError = class extends ConsumptionError {
  constructor(species, field, reason, value) {
    super(
      "INVALID_CONSUMPTION_DATA",
      `Invalid consumption data for species "${species}" at field "${field}": ${reason}`,
      { species, field, reason, value }
    );
  }
};
var UnknownHorseStatusError = class extends ConsumptionError {
  constructor(statusId, availableStatuses) {
    super(
      "HORSE_STATUS_NOT_FOUND",
      `Horse status "${statusId}" is not supported. Available statuses: ${availableStatuses.join(", ")}`,
      { statusId, availableStatuses }
    );
  }
};
var MissingTotalConsumptionError = class extends ConsumptionError {
  constructor(statusId) {
    super(
      "MISSING_TOTAL_CONSUMPTION",
      `Missing "total" consumption range for horse status "${statusId}"`,
      { statusId }
    );
  }
};
var InvalidConsumptionRangeError = class extends ConsumptionError {
  constructor(statusId, field, reason, value) {
    super(
      "INVALID_CONSUMPTION_RANGE",
      `Invalid consumption range for horse status "${statusId}" at field "${field}": ${reason}`,
      { statusId, field, reason, value }
    );
  }
};
var ConsumptionDataLoadError = class extends ConsumptionError {
  constructor(message, details = {}, cause) {
    super("CONSUMPTION_DATA_LOAD_ERROR", message, { ...details, cause });
  }
};
var UnsupportedConsumptionSpeciesError = class extends ConsumptionError {
  constructor(species, supported) {
    super(
      "UNSUPPORTED_SPECIES",
      `Species "${species}" is not supported for consumption. Supported species: ${supported.join(", ")}`,
      { species, supported }
    );
  }
};
var InvalidConsumptionWeightError = class extends ConsumptionError {
  constructor(field, reason, value) {
    super(
      "INVALID_CONSUMPTION_WEIGHT",
      `Invalid weight at field "${field}": ${reason}`,
      { field, reason, value }
    );
  }
};

// calc/consumption/provider.ts
var SPECIES = "horse";
function isPlainObject2(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function validateRange(statusId, field, range) {
  if (!Array.isArray(range)) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `expected an array of two numbers, received ${JSON.stringify(range)}`,
      range
    );
  }
  if (range.length !== 2) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `expected exactly two values, received ${range.length}`,
      range
    );
  }
  const [lowEnd, highEnd] = range;
  if (!isFiniteNumber(lowEnd)) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `low-end value must be a finite number, received ${JSON.stringify(lowEnd)}`,
      lowEnd
    );
  }
  if (!isFiniteNumber(highEnd)) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `high-end value must be a finite number, received ${JSON.stringify(highEnd)}`,
      highEnd
    );
  }
  if (lowEnd < 0) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `low-end value must be non-negative, received ${lowEnd}`,
      lowEnd
    );
  }
  if (highEnd < 0) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `high-end value must be non-negative, received ${highEnd}`,
      highEnd
    );
  }
  if (lowEnd > highEnd) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `low-end ${lowEnd} exceeds high-end ${highEnd} (reversed range)`,
      range
    );
  }
  return [lowEnd, highEnd];
}
function validateEntry(statusId, entry) {
  if (!isPlainObject2(entry)) {
    throw new InvalidConsumptionDataError(
      SPECIES,
      `$.${statusId}`,
      "expected an object with forage/concentrate/total ranges",
      entry
    );
  }
  const raw = entry;
  if (!("total" in raw)) {
    throw new MissingTotalConsumptionError(statusId);
  }
  const forage = validateRange(statusId, "forage", raw.forage);
  const concentrate = validateRange(statusId, "concentrate", raw.concentrate);
  const [lowEnd, highEnd] = validateRange(statusId, "total", raw.total);
  const total = [lowEnd, highEnd];
  return Object.freeze({
    forage,
    concentrate,
    total
  });
}
function validateHorseConsumptionData(raw) {
  if (!isPlainObject2(raw)) {
    throw new InvalidConsumptionDataError(
      SPECIES,
      "$",
      "expected an object of Horse statuses",
      raw
    );
  }
  const data = /* @__PURE__ */ new Map();
  for (const [statusId, entry] of Object.entries(raw)) {
    if (typeof statusId !== "string" || statusId.length === 0) {
      throw new InvalidConsumptionDataError(
        SPECIES,
        `$["${String(statusId)}"]`,
        "status id must be a non-empty string",
        statusId
      );
    }
    if (data.has(statusId)) {
      throw new InvalidConsumptionDataError(
        SPECIES,
        `$.${statusId}`,
        "duplicate status entry",
        entry
      );
    }
    data.set(statusId, validateEntry(statusId, entry));
  }
  if (data.size === 0) {
    throw new InvalidConsumptionDataError(
      SPECIES,
      "$",
      "dataset contains no Horse statuses",
      raw
    );
  }
  return Object.freeze(data);
}
function loadCanonicalHorseConsumption() {
  try {
    const data = validateHorseConsumptionData(consumption);
    const plain = {};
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
      error
    );
  }
}
var HorseConsumptionProvider = class _HorseConsumptionProvider {
  data;
  constructor(raw) {
    this.data = validateHorseConsumptionData(raw);
  }
  /** Build a provider pre-populated with the canonical Horse Consumption
   *  dataset from @vetwo/feed-data-horse. */
  static fromCanonical() {
    return new _HorseConsumptionProvider(loadCanonicalHorseConsumption());
  }
  /** List all supported Horse status identifiers, sorted. */
  listHorseStatuses() {
    return [...this.data.keys()].sort();
  }
  /** Check whether a Horse status id is supported. */
  hasHorseStatus(statusId) {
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
  getTotalConsumption(statusId) {
    if (typeof statusId !== "string" || statusId.length === 0) {
      throw new UnknownHorseStatusError(statusId, this.listHorseStatuses());
    }
    const entry = this.data.get(statusId);
    if (!entry) {
      throw new UnknownHorseStatusError(statusId, this.listHorseStatuses());
    }
    return { lowEnd: entry.total[0], highEnd: entry.total[1] };
  }
};

// calc/consumption/resolver.ts
var SUPPORTED_SPECIES = ["horse"];
function resolveConsumptionRange(input, provider = HorseConsumptionProvider.fromCanonical(), traceContext) {
  const { species, status } = input;
  const enabled = isTracingEnabled(traceContext);
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "HORSE_DFI-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "HORSE_DFI-02",
        title: "Resolve consumption range",
        operation: "resolveConsumptionRange"
      }
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "dfi:input:species",
      actualValue: species,
      type: "string",
      key: "species",
      provenance: runtimeProvenance({
        sourceName: "caller input",
        field: "species"
      }),
      producingStepId: "HORSE_DFI-02"
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "dfi:input:status",
      actualValue: status,
      type: "string",
      key: "status",
      provenance: runtimeProvenance({
        sourceName: "caller input (resolved by resolveAnimalStatus)",
        field: "status"
      }),
      producingStepId: "HORSE_DFI-02"
    });
  }
  if (typeof species !== "string" || !SUPPORTED_SPECIES.includes(species)) {
    throw new UnsupportedConsumptionSpeciesError(species, SUPPORTED_SPECIES);
  }
  const { lowEnd, highEnd } = provider.getTotalConsumption(status);
  if (enabled) {
    recordProvenanceValue({
      context: traceContext,
      valueId: "dfi:lookup:totalRange",
      actualValue: { lowEnd, highEnd, unit: "%" },
      type: "object",
      key: "consumptionRange",
      provenance: generatedProvenance({
        sourceName: "@vetwo/feed-data-horse/consumption.json",
        sourcePath: "packages/feed-data-horse/consumption.json",
        provider: "HorseConsumptionProvider.fromCanonical",
        lookupKey: status,
        recordId: status,
        species: "horse",
        unit: "%"
      }),
      producingStepId: "HORSE_DFI-02",
      consumingStepIds: ["HORSE_DFI-03"]
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "HORSE_DFI-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "HORSE_DFI-02",
        output: { lowEnd, highEnd, unit: "%" }
      }
    });
  }
  return Object.freeze({ lowEnd, highEnd, unit: "%" });
}

// calc/consumption/calculator.ts
import { Quantity } from "@vetwo/units";
function isFiniteNumber2(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function validateWeight(weightKg) {
  if (!isFiniteNumber2(weightKg)) {
    throw new InvalidConsumptionWeightError(
      "weightKg",
      `expected a finite number, received ${JSON.stringify(weightKg)}`,
      weightKg
    );
  }
  if (weightKg <= 0) {
    throw new InvalidConsumptionWeightError(
      "weightKg",
      `must be greater than zero, received ${weightKg}`,
      weightKg
    );
  }
  return weightKg;
}
function validateRange2(range) {
  if (range === null || typeof range !== "object" || Array.isArray(range)) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range",
      "expected a consumption range object",
      range
    );
  }
  const r = range;
  if (!isFiniteNumber2(r.lowEnd)) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range.lowEnd",
      `expected a finite number, received ${JSON.stringify(r.lowEnd)}`,
      r.lowEnd
    );
  }
  if (!isFiniteNumber2(r.highEnd)) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range.highEnd",
      `expected a finite number, received ${JSON.stringify(r.highEnd)}`,
      r.highEnd
    );
  }
  if (r.lowEnd < 0) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range.lowEnd",
      `must be non-negative, received ${r.lowEnd}`,
      r.lowEnd
    );
  }
  if (r.highEnd < 0) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range.highEnd",
      `must be non-negative, received ${r.highEnd}`,
      r.highEnd
    );
  }
  if (r.lowEnd > r.highEnd) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range",
      `low-end ${r.lowEnd} exceeds high-end ${r.highEnd} (reversed range)`,
      [r.lowEnd, r.highEnd]
    );
  }
  if (r.unit !== "%") {
    throw new InvalidConsumptionRangeError(
      "input",
      "range.unit",
      `expected "%", received ${JSON.stringify(r.unit)}`,
      r.unit
    );
  }
  return Object.freeze({
    lowEnd: r.lowEnd,
    highEnd: r.highEnd,
    unit: "%"
  });
}
function calculateDailyFeedIntake(input, traceContext) {
  const enabled = isTracingEnabled(traceContext);
  const weightKg = validateWeight(input.weightKg);
  const range = validateRange2(input.range);
  if (enabled) {
    recordCalculation({
      context: traceContext,
      stepId: "HORSE_DFI-03",
      formulaId: "HORSE_DFI-FORMULA-01",
      expression: "DFI = (consumption / 100) \xD7 weight",
      operands: /* @__PURE__ */ new Map([
        ["consumptionLow", range.lowEnd],
        ["consumptionHigh", range.highEnd],
        ["weightKg", weightKg]
      ]),
      operandUnits: /* @__PURE__ */ new Map([
        ["consumptionLow", "%"],
        ["consumptionHigh", "%"],
        ["weightKg", "kg"]
      ]),
      substitutedValues: /* @__PURE__ */ new Map([
        ["consumptionLow", range.lowEnd],
        ["consumptionHigh", range.highEnd],
        ["weightKg", weightKg]
      ]),
      intermediateResults: [
        {
          label: "lowEndFraction",
          expression: "Quantity.of(consumptionLow, '%').toBase().value",
          result: Quantity.of(range.lowEnd, "%").toBase().value,
          unit: "fraction"
        },
        {
          label: "highEndFraction",
          expression: "Quantity.of(consumptionHigh, '%').toBase().value",
          result: Quantity.of(range.highEnd, "%").toBase().value,
          unit: "fraction"
        },
        {
          label: "lowEndDFI",
          expression: "lowEndFraction * weightKg",
          result: Quantity.of(range.lowEnd, "%").toBase().value * weightKg,
          unit: "kg/day"
        },
        {
          label: "highEndDFI",
          expression: "highEndFraction * weightKg",
          result: Quantity.of(range.highEnd, "%").toBase().value * weightKg,
          unit: "kg/day"
        }
      ],
      finalResult: {
        lowEnd: Quantity.of(range.lowEnd, "%").toBase().value * weightKg,
        highEnd: Quantity.of(range.highEnd, "%").toBase().value * weightKg,
        unit: "kg/day"
      },
      outputUnit: "kg/day",
      producingStepId: "HORSE_DFI-03"
    });
  }
  const lowFraction = Quantity.of(range.lowEnd, "%").toBase().value;
  const highFraction = Quantity.of(range.highEnd, "%").toBase().value;
  return Object.freeze({
    lowEnd: lowFraction * weightKg,
    highEnd: highFraction * weightKg,
    unit: "kg/day"
  });
}

// calc/consumption/workflow.ts
function dailyFeedIntake(input, traceContext) {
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
        workflowId: "HORSE_DFI",
        title: "Horse Daily Feed Intake",
        inputs: { species, status, weightKg }
      }
    });
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "HORSE_DFI-01",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: { stepId: "HORSE_DFI-01", title: "Validate species" }
    });
  }
  if (typeof species !== "string" || species !== "horse") {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "HORSE_DFI-01",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: { stepId: "HORSE_DFI-01", reason: "unsupported species", species },
        error: {
          category: "validation",
          code: "UNSUPPORTED_SPECIES",
          message: `Species "${species}" is not supported for consumption. Supported species: horse`,
          stepId: "HORSE_DFI-01",
          executionId: traceContext.executionId,
          terminated: true
        }
      });
    }
    throw new UnsupportedConsumptionSpeciesError(species, ["horse"]);
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "HORSE_DFI-01",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: { stepId: "HORSE_DFI-01", result: "species cleared: horse" }
    });
  }
  const consumptionRange = resolveConsumptionRange({ species, status }, void 0, traceContext);
  const dfi = calculateDailyFeedIntake({ range: consumptionRange, weightKg }, traceContext);
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "HORSE_DFI-04",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "HORSE_DFI-04",
        result: {
          species,
          statusId: status,
          weightKg,
          consumptionRange,
          dailyFeedIntake: dfi
        }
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
        workflowId: "HORSE_DFI",
        output: {
          species,
          statusId: status,
          weightKg,
          consumptionRange,
          dailyFeedIntake: dfi
        }
      }
    });
  }
  return Object.freeze({
    species,
    statusId: status,
    weightKg,
    consumptionRange,
    dailyFeedIntake: dfi
  });
}

// calc/solver/buildLPModel.ts
function trimNumber(n) {
  return parseFloat(n.toFixed(8)).toString();
}
function buildLinearExpr(terms) {
  const filtered = terms.filter((t) => Math.abs(t.coef) > 1e-9);
  if (filtered.length === 0) return "0";
  const tokens = [];
  filtered.forEach((t, i) => {
    const absCoef = trimNumber(Math.abs(t.coef));
    if (i === 0) {
      if (t.coef < 0) tokens.push("-");
      tokens.push(`${absCoef} ${t.varName}`);
    } else {
      tokens.push(t.coef < 0 ? "-" : "+");
      tokens.push(`${absCoef} ${t.varName}`);
    }
  });
  return tokens.join(" ");
}
function buildRatioConstraints(vars) {
  const lines = [];
  const groups = ["roughage", "concentrate", "mineral"];
  for (const g of groups) {
    const ratioVars = vars.filter(
      (v) => v.group === g && v.ratio !== void 0
    );
    if (ratioVars.length < 2) continue;
    const anchor = ratioVars[0];
    if (!anchor) continue;
    for (let i = 1; i < ratioVars.length; i++) {
      const v = ratioVars[i];
      if (!v) continue;
      const expr = buildLinearExpr([
        { coef: anchor.ratio, varName: v.varName },
        { coef: -v.ratio, varName: anchor.varName }
      ]);
      lines.push(` ratio_${g}_${i}: ${expr} = 0`);
    }
  }
  return lines;
}
function buildRoughageConcentrateConstraints(vars, ratio, tolerancePct = 2.5) {
  const tolerance = Math.abs(tolerancePct) / 100;
  if (!ratio) return [];
  const lines = [];
  const roughageVars = vars.filter((v) => v.group === "roughage");
  const concentrateVars = vars.filter((v) => v.group === "concentrate");
  if (ratio.roughage <= 0 || ratio.concentrate <= 0) {
    throw new Error(
      "roughage and concentrate ratios must be greater than zero."
    );
  }
  if (roughageVars.length === 0 || concentrateVars.length === 0) {
    return [];
  }
  const total = ratio.roughage + ratio.concentrate;
  const roughageFraction = ratio.roughage / total;
  const lower = Math.max(0, roughageFraction - tolerance);
  const upper = Math.min(1, roughageFraction + tolerance);
  const lowerTerms = [
    ...roughageVars.map((v) => ({
      coef: 1 - lower,
      varName: v.varName
    })),
    ...concentrateVars.map((v) => ({
      coef: -lower,
      varName: v.varName
    }))
  ];
  lines.push(` forage_ratio_min: ${buildLinearExpr(lowerTerms)} >= 0`);
  const upperTerms = [
    ...roughageVars.map((v) => ({
      coef: 1 - upper,
      varName: v.varName
    })),
    ...concentrateVars.map((v) => ({
      coef: -upper,
      varName: v.varName
    }))
  ];
  lines.push(` forage_ratio_max: ${buildLinearExpr(upperTerms)} <= 0`);
  return lines;
}
function buildLPModel(params) {
  const {
    vars,
    animal,
    totalIntakeKg,
    limits,
    cpTolerancePct,
    forageFractionOverride,
    roughageConcentrateRatio,
    objectiveExpr
  } = params;
  const cpTerms = vars.map((v) => ({
    coef: v.fd.cp / 100,
    varName: v.varName
  }));
  const deTerms = vars.map((v) => ({ coef: v.fd.de, varName: v.varName }));
  const caTerms = vars.map((v) => ({
    coef: v.fd.ca / 100 * 1e3,
    varName: v.varName
  }));
  const pTerms = vars.map((v) => ({
    coef: v.fd.p / 100 * 1e3,
    varName: v.varName
  }));
  const caTol = animal.reqCa_g * (limits.calcium.tolerancePercent / 100);
  console.log(limits);
  const caTargetMin = Math.max(animal.reqCa_g - caTol, limits.calcium.min);
  const caTargetMax = Math.min(animal.reqCa_g + caTol, limits.calcium.max);
  const pTol = animal.reqP_g * (limits.phosphorus.tolerancePercent / 100);
  const pTargetMin = Math.max(animal.reqP_g - pTol, limits.phosphorus.min);
  const pTargetMax = Math.min(animal.reqP_g + pTol, limits.phosphorus.max);
  const constraints = [];
  const intake = typeof animal.totalIntakeKg === "number" ? {
    min: animal.totalIntakeKg,
    max: animal.totalIntakeKg
  } : animal.totalIntakeKg;
  const weightExpr = buildLinearExpr(
    vars.map((v) => ({
      coef: 1,
      varName: v.varName
    }))
  );
  if (intake.min === intake.max) {
    constraints.push(`weight_total: ${weightExpr} = ${trimNumber(intake.min)}`);
  } else {
    constraints.push(`weight_min: ${weightExpr} >= ${trimNumber(intake.min)}`);
    constraints.push(`weight_max: ${weightExpr} <= ${trimNumber(intake.max)}`);
  }
  constraints.push(
    ...buildRoughageConcentrateConstraints(vars, roughageConcentrateRatio)
  );
  if (forageFractionOverride !== void 0) {
    const roughageVars = vars.filter((v) => v.group === "roughage");
    if (roughageVars.length > 0) {
      const expr2 = buildLinearExpr(
        roughageVars.map((v) => ({ coef: 1, varName: v.varName }))
      );
      constraints.push(
        ` forage_fraction: ${expr2} = ${trimNumber(forageFractionOverride * intake.min)}`
      );
    }
  }
  const expr = buildLinearExpr([
    ...cpTerms,
    { coef: -1, varName: "cp_dev_pos" },
    { coef: 1, varName: "cp_dev_neg" }
  ]);
  constraints.push(` cp_target: ${expr} = ${trimNumber(animal.reqCP_kg)}`);
  constraints.push(
    ` de_min: ${buildLinearExpr(deTerms)} >= ${trimNumber(animal.reqDE_mcal)}`
  );
  constraints.push(
    `ca_min: ${buildLinearExpr(caTerms)} >= ${trimNumber(caTargetMin)}`
  );
  constraints.push(
    `ca_max: ${buildLinearExpr(caTerms)} <= ${trimNumber(caTargetMax)}`
  );
  constraints.push(
    `p_min: ${buildLinearExpr(pTerms)} >= ${trimNumber(pTargetMin)}`
  );
  constraints.push(
    `p_max: ${buildLinearExpr(pTerms)} <= ${trimNumber(pTargetMax)}`
  );
  constraints.push(...buildRatioConstraints(vars));
  console.log(vars);
  const maxIntake = typeof totalIntakeKg === "number" ? totalIntakeKg : totalIntakeKg.max;
  const boundLines = vars.map((v) => {
    const lower = v.minKg ?? 0;
    let upper = maxIntake;
    if (v.maxKg != null) upper = Math.min(upper, v.maxKg);
    const c = v.fd.constraints;
    if (c?.solver === "hard" && c.maxKg != null) {
      upper = Math.min(upper, c.maxKg);
    }
    if (c?.solver === "hard" && c.maxFraction != null) {
      upper = Math.min(upper, c.maxFraction * maxIntake);
    }
    if (lower > upper) {
      throw new Error(
        `${v.feedName}: minimum amount is greater than maximum amount. Check feed constraints.`
      );
    }
    return `${trimNumber(lower)} <= ${v.varName} <= ${trimNumber(upper)}`;
  });
  boundLines.push("cp_dev_pos >= 0");
  boundLines.push("cp_dev_neg >= 0");
  return [
    "Minimize",
    ` obj: ${objectiveExpr}`,
    "Subject To",
    ...constraints,
    "Bounds",
    ...boundLines,
    "End"
  ].join("\n");
}

// calc/engine/buildObjective.ts
function buildObjective(vars, mode) {
  if (mode === "force") {
    return {
      objectiveExpr: "cp_dev_pos + cp_dev_neg"
    };
  }
  return {
    objectiveExpr: buildLinearExpr([
      {
        coef: 1,
        varName: "cp_dev_pos"
      },
      {
        coef: 1,
        varName: "cp_dev_neg"
      },
      ...vars.map((v) => ({
        coef: 1e-6,
        varName: v.varName
      }))
    ])
  };
}

// ../feed-data-horse/feeds.json
var feeds_default = {
  alfalfa_fresh_full_bloom: {
    ca: 0.488,
    cf: 7.2,
    cp: 4.6,
    de: 0.55,
    displayName: "Alfalfa Fresh, Full Bloom",
    dm: 23.8,
    ee: 0.6,
    lys: 0,
    p: 0.038,
    type: "roughage"
  },
  alfalfa_fresh_late_vegetation: {
    ca: 0.4,
    cf: 5,
    cp: 5.1,
    de: 0.68,
    displayName: "Alfalfa Fresh, Late Vegetation",
    dm: 23.2,
    ee: 0.7,
    lys: 0.29,
    p: 0.07,
    type: "roughage"
  },
  alfalfa_hay_early_bloom: {
    ca: 1.28,
    cf: 20.8,
    cp: 18,
    de: 2.24,
    displayName: "Alfalfa Hay, Early Bloom",
    dm: 90.5,
    ee: 2.6,
    lys: 0.81,
    p: 0.19,
    type: "roughage"
  },
  alfalfa_hay_full_bloom: {
    ca: 1.08,
    cf: 27.3,
    cp: 15.5,
    de: 1.97,
    displayName: "Alfalfa Hay, Full Bloom",
    dm: 90.9,
    ee: 1.8,
    lys: 0.79,
    p: 0.22,
    type: "roughage"
  },
  alfalfa_hay_midbloom: {
    ca: 1.24,
    cf: 25.5,
    cp: 17,
    de: 2.07,
    displayName: "Alfalfa Hay, Midbloom",
    dm: 91,
    ee: 2.4,
    lys: 0,
    p: 0.22,
    type: "roughage"
  },
  barley_grain: {
    ca: 0.05,
    cf: 4.9,
    cp: 11.7,
    de: 3.26,
    displayName: "Barley Grain",
    dm: 88.6,
    ee: 1.8,
    lys: 0.4,
    p: 0.34,
    type: "energy"
  },
  barley_hay: {
    ca: 0.21,
    cf: 23.6,
    cp: 7.8,
    de: 1.78,
    displayName: "Barley Hay",
    dm: 88.4,
    ee: 1.9,
    lys: 0,
    p: 0.25,
    type: "roughage"
  },
  barley_straw_horse: {
    ca: 0.27,
    cf: 37.8,
    cp: 4,
    de: 1.47,
    displayName: "Barley Straw, Horse",
    dm: 91.2,
    ee: 1.7,
    lys: 0,
    p: 0.06,
    type: "roughage"
  },
  barseem_green: {
    ca: 0.25,
    cf: 3.8,
    cp: 2.5,
    de: 0.42,
    displayName: "Barseem Green",
    dm: 18.4,
    ee: 0.6,
    lys: 0,
    p: 0.07,
    type: "roughage"
  },
  barseem_hay: {
    ca: 1.27,
    cf: 21,
    cp: 13.4,
    de: 2,
    displayName: "Barseem Hay",
    dm: 91.7,
    ee: 2.7,
    lys: 0,
    p: 0.28,
    type: "roughage"
  },
  beet: {
    ca: 0.62,
    cf: 18.2,
    cp: 8.9,
    de: 2.33,
    displayName: "Beet",
    dm: 91,
    ee: 0.5,
    lys: 0.54,
    p: 0.09,
    type: "energy"
  },
  bone_meal_horse: {
    ca: 30.71,
    cf: 0,
    cp: 0,
    de: 0,
    displayName: "Bone Meal, Horse",
    dm: 0,
    ee: 0,
    lys: 0,
    p: 12.86,
    type: "mineral_phosphorus"
  },
  calcium_arbonate: {
    ca: 39.39,
    cf: 0,
    cp: 0,
    de: 0,
    displayName: "Calcium Arbonate",
    dm: 0,
    ee: 0,
    lys: 0,
    p: 0,
    type: "mineral_calcium"
  },
  corn: {
    ca: 0.41,
    cf: 20.4,
    cp: 7.2,
    de: 1.67,
    displayName: "Corn",
    dm: 81,
    ee: 1.9,
    lys: 0,
    p: 0.2,
    type: "roughage"
  },
  corn_grain: {
    ca: 0.05,
    cf: 2.2,
    cp: 9.1,
    de: 3.38,
    displayName: "Corn Grain",
    dm: 88,
    ee: 3.6,
    lys: 0.25,
    p: 0.27,
    type: "energy"
  },
  corn_silage_horse: {
    ca: 0.09,
    cf: 7.2,
    cp: 2.4,
    de: 0.82,
    displayName: "Corn Silage, Horse",
    dm: 30.4,
    ee: 1,
    lys: 0.13,
    p: 0.07,
    type: "roughage"
  },
  corn_stove: {
    ca: 0.07,
    cf: 6,
    cp: 1.3,
    de: 0.46,
    displayName: "Corn Stove",
    dm: 22.7,
    ee: 0.4,
    lys: 0,
    p: 0.01,
    type: "roughage"
  },
  cotton_seeds: {
    ca: 0.17,
    cf: 12.2,
    cp: 41.3,
    de: 2.74,
    displayName: "Cotton Seeds",
    dm: 91,
    ee: 1.5,
    lys: 1.68,
    p: 1.11,
    type: "protein"
  },
  dicalcium_phosphate: {
    ca: 22,
    cf: 0,
    cp: 0,
    de: 0,
    displayName: "Dicalcium Phosphate",
    dm: 0,
    ee: 0,
    lys: 0,
    p: 19.03,
    type: [
      "mineral_phosphorus",
      "mineral_calcium"
    ]
  },
  fats_animal: {
    ca: 0,
    cf: 0,
    cp: 0,
    de: 7.94,
    displayName: "Fats, Animal",
    dm: 99.2,
    ee: 98.4,
    lys: 0,
    p: 0,
    type: "energy"
  },
  fats_oil_vegetable: {
    ca: 0,
    cf: 0,
    cp: 0,
    de: 8.98,
    displayName: "Fats, Oil Vegetable",
    dm: 99.8,
    ee: 99.7,
    lys: 0,
    p: 0,
    type: "energy"
  },
  fish_menhaden: {
    ca: 5.01,
    cf: 0.7,
    cp: 62.2,
    de: 2.93,
    displayName: "Fish Meal, Menhaden",
    dm: 91.7,
    ee: 9.8,
    lys: 4.74,
    p: 2.87,
    type: "protein"
  },
  horse_beans: {
    ca: 0.13,
    cf: 8.2,
    cp: 25.7,
    de: 3.23,
    displayName: "Horse Beans",
    dm: 87.5,
    ee: 1.4,
    lys: 0,
    p: 0.54,
    type: "protein"
  },
  limestone: {
    ca: 34,
    cf: 0,
    cp: 0,
    de: 0,
    displayName: "Limestone",
    dm: 0,
    ee: 0,
    lys: 0,
    p: 0,
    type: "mineral_calcium"
  },
  linseed_meal: {
    ca: 0.39,
    cf: 9.1,
    cp: 34.6,
    de: 2.74,
    displayName: "Linseed Meal",
    dm: 90.2,
    ee: 1.4,
    lys: 1.16,
    p: 0.8,
    type: "protein"
  },
  millet_horse: {
    ca: 0,
    cf: 6.5,
    cp: 2.1,
    de: 0.35,
    displayName: "Millet, Horse",
    dm: 20.7,
    ee: 0.6,
    lys: 0,
    p: 0,
    type: "roughage"
  },
  molasses: {
    ca: 0.74,
    cf: 0.4,
    cp: 4.3,
    de: 2.6,
    displayName: "Molasses",
    dm: 74.3,
    ee: 0.2,
    lys: 0,
    p: 0.08,
    type: "energy"
  },
  oats_grain: {
    ca: 0.08,
    cf: 10.7,
    cp: 11.8,
    de: 2.85,
    displayName: "Oats Grain",
    dm: 89.2,
    ee: 4.6,
    lys: 0.39,
    p: 0.34,
    type: "energy"
  },
  oats_hay: {
    ca: 0.29,
    cf: 27.3,
    cp: 8.6,
    de: 1.75,
    displayName: "Oats Hay",
    dm: 90.7,
    ee: 2.3,
    lys: 0,
    p: 0.23,
    type: "roughage"
  },
  oats_straw: {
    ca: 0.22,
    cf: 37.2,
    cp: 4.1,
    de: 1.49,
    displayName: "Oats Straw",
    dm: 92.2,
    ee: 2,
    lys: 0,
    p: 0.08,
    type: "roughage"
  },
  oystershell: {
    ca: 38,
    cf: 0,
    cp: 0,
    de: 0,
    displayName: "Oystershell",
    dm: 0,
    ee: 0,
    lys: 0,
    p: 0,
    type: "mineral_calcium"
  },
  peanut_oil_meal: {
    ca: 0.29,
    cf: 7.7,
    cp: 48.9,
    de: 3,
    displayName: "Peanut Oil Meal",
    dm: 92.4,
    ee: 2.1,
    lys: 1.45,
    p: 0.61,
    type: "protein"
  },
  rice_bran_horse: {
    ca: 0.09,
    cf: 11.7,
    cp: 13,
    de: 2.62,
    displayName: "Rice Bran, Horse",
    dm: 90.5,
    ee: 13.6,
    lys: 0.57,
    p: 1.57,
    type: "energy"
  },
  rice_grain: {
    ca: 0.07,
    cf: 8.6,
    cp: 7.5,
    de: 3.38,
    displayName: "Rice Grain",
    dm: 89,
    ee: 1.6,
    lys: 0.24,
    p: 0.32,
    type: "energy"
  },
  sodium_phosphate: {
    ca: 0,
    cf: 0,
    cp: 0,
    de: 0,
    displayName: "Sodium Phosphate",
    dm: 0,
    ee: 0,
    lys: 0,
    p: 22.5,
    type: "mineral_phosphorus"
  },
  sorghum_grain: {
    ca: 0.04,
    cf: 2.6,
    cp: 11.5,
    de: 3.21,
    displayName: "Sorghum Grain",
    dm: 90.1,
    ee: 2.7,
    lys: 0.26,
    p: 0.32,
    type: "energy"
  },
  soybean_oil_meal: {
    ca: 0.26,
    cf: 3.5,
    cp: 49.5,
    de: 3.36,
    displayName: "Soybean Oil Meal",
    dm: 89.9,
    ee: 1,
    lys: 3.09,
    p: 0.64,
    type: "protein"
  },
  sunflower_oil_meal: {
    ca: 0.42,
    cf: 11.7,
    cp: 45.2,
    de: 2.5,
    displayName: "Sunflower Oil Meal",
    dm: 92.5,
    ee: 2.7,
    lys: 1.68,
    p: 0.94,
    type: "protein"
  },
  wheat_bran_horse: {
    ca: 0.13,
    cf: 10,
    cp: 15.4,
    de: 2.94,
    displayName: "Wheat Bran, Horse",
    dm: 89,
    ee: 3.8,
    lys: 0.5,
    p: 1.13,
    type: "energy"
  },
  wheat_grain: {
    ca: 0.04,
    cf: 2.5,
    cp: 13,
    de: 3.43,
    displayName: "Wheat Grain",
    dm: 88.9,
    ee: 1.6,
    lys: 0.4,
    p: 0.38,
    type: "energy"
  },
  wheat_straw_horse: {
    ca: 0.16,
    cf: 38,
    cp: 3.2,
    de: 1.48,
    displayName: "Wheat Straw, Horse",
    dm: 91.3,
    ee: 1.8,
    lys: 0,
    p: 0.04,
    type: "roughage"
  }
};

// ../feed-data-horse/minerals.json
var minerals_default = {
  calcium: {
    max: 120,
    min: 20,
    tolerancePercent: 5,
    unit: "g/day"
  },
  phosphorus: {
    max: 80,
    min: 12,
    tolerancePercent: 5,
    unit: "g/day"
  }
};

// calc/speciesData.ts
var horseData = {
  species: "horse",
  feeds: feeds_default,
  minerals: minerals_default
};

// calc/mineralLimitation.ts
var mineralRegistry = {
  [horseData.species]: horseData.minerals
};
function getMineralLimits(species) {
  const data = mineralRegistry[species];
  if (!data) {
    throw new Error(`No mineral limits found for ${species}`);
  }
  return data;
}
function isMineral(fd) {
  if (Array.isArray(fd.type))
    return fd.type.some((t) => t.startsWith("mineral"));
  return fd.type === "mineral" || fd.type.startsWith("mineral");
}

// calc/solver/sum.ts
function sumNutrients(feedAmounts, feedDatabase) {
  return Object.entries(feedAmounts).reduce(
    // Add this feed's nutrient contribution to the running totals.
    (totals, [name, kg]) => {
      const fd = feedDatabase[name];
      if (!fd || kg <= 0) return totals;
      return {
        cp_kg: totals.cp_kg + kg * (fd.cp / 100),
        de_mcal: totals.de_mcal + kg * fd.de,
        ca_g: totals.ca_g + kg * (fd.ca / 100) * 1e3,
        p_g: totals.p_g + kg * (fd.p / 100) * 1e3,
        dm_kg: totals.dm_kg + kg
      };
    },
    { cp_kg: 0, de_mcal: 0, ca_g: 0, p_g: 0, dm_kg: 0 }
  );
}
function buildRows(vars, feedAmounts, animal, totals) {
  const rows = [];
  const intakeDisplay = typeof animal.totalIntakeKg === "number" ? `${animal.totalIntakeKg.toFixed(2)} Kg` : `${animal.totalIntakeKg.min.toFixed(2)} - ${animal.totalIntakeKg.max.toFixed(2)} Kg`;
  rows.push({
    feedStuff: "Nutrient Requirement (NR)",
    amount: intakeDisplay,
    cp: `${animal.reqCP_kg.toFixed(3)} Kg`,
    de: `${animal.reqDE_mcal.toFixed(2)} Mcal`,
    ca: `${animal.reqCa_g.toFixed(2)} g`,
    p: `${animal.reqP_g.toFixed(2)} g`
  });
  for (const v of vars) {
    const amtKg = feedAmounts[v.feedName] ?? 0;
    if (amtKg <= 1e-6) continue;
    const fd = v.fd;
    if (isMineral(fd)) {
      const amtG = amtKg * 1e3;
      rows.push({
        feedStuff: v.feedName,
        amount: `${amtG.toFixed(2)} g`,
        cp: "---",
        de: "---",
        ca: fd.ca > 0 ? `${(amtKg * (fd.ca / 100) * 1e3).toFixed(2)} g` : "---",
        p: fd.p > 0 ? `${(amtKg * (fd.p / 100) * 1e3).toFixed(2)} g` : "---"
      });
    } else {
      rows.push({
        feedStuff: v.feedName,
        amount: `${amtKg.toFixed(2)} kg`,
        cp: `${(amtKg * (fd.cp / 100)).toFixed(3)}`,
        de: `${(amtKg * fd.de).toFixed(2)}`,
        ca: `${(amtKg * (fd.ca / 100) * 1e3).toFixed(2)} g`,
        p: `${(amtKg * (fd.p / 100) * 1e3).toFixed(2)} g`
      });
    }
  }
  rows.push({
    feedStuff: "Total Achieved",
    amount: `${totals.dm_kg.toFixed(2)} kg`,
    cp: `${totals.cp_kg.toFixed(2)} Kg`,
    de: `${totals.de_mcal.toFixed(2)} Mcal`,
    ca: `${totals.ca_g.toFixed(2)} g`,
    p: `${totals.p_g.toFixed(2)} g`
  });
  return rows;
}

// calc/engine/buildResult.ts
function buildResult({
  vars,
  feedAmounts,
  totals,
  warnings,
  solution,
  animal
}) {
  const rows = buildRows(vars, feedAmounts, animal, totals);
  const roughageKg = vars.filter((v) => v.group === "roughage").reduce((s, v) => s + (feedAmounts[v.feedName] ?? 0), 0);
  const concentrateKg = vars.filter((v) => v.group === "concentrate").reduce((s, v) => s + (feedAmounts[v.feedName] ?? 0), 0);
  const mineralKg = vars.filter((v) => v.group === "mineral").reduce((s, v) => s + (feedAmounts[v.feedName] ?? 0), 0);
  const mineralAmounts = {};
  for (const variable of vars) {
    if (variable.group === "mineral" && (feedAmounts[variable.feedName] ?? 0) > 0) {
      mineralAmounts[variable.feedName] = (feedAmounts[variable.feedName] ?? 0) * 1e3;
    }
  }
  return {
    rows,
    feedAmounts,
    minerals: mineralAmounts,
    totals,
    status: solution.Status,
    objectiveValue: solution.ObjectiveValue,
    meta: {
      forageFraction: roughageKg / totals.dm_kg,
      concentrateFraction: concentrateKg / totals.dm_kg,
      mineralFraction: mineralKg / totals.dm_kg,
      warnings
    }
  };
}

// calc/engine/buildWarning.ts
function buildWarnings({
  vars,
  feedAmounts,
  totals,
  animal
}) {
  const warnings = [];
  for (const variable of vars) {
    const amount = feedAmounts[variable.feedName] ?? 0;
    const constraints = variable.fd.constraints;
    if (!constraints) continue;
    if (constraints.solver === "warning" || constraints.solver === "hard") {
      if (constraints.warningKg != null && amount > constraints.warningKg) {
        warnings.push({
          feed: variable.feedName,
          message: constraints.warningMessage ?? `${variable.feedName} exceeded recommended amount.`,
          recommendation: constraints.recommendation
        });
      }
      const fraction = totals.dm_kg === 0 ? 0 : amount / totals.dm_kg;
      if (constraints.warningFraction != null && fraction > constraints.warningFraction) {
        warnings.push({
          feed: variable.feedName,
          message: constraints.warningMessage ?? `${variable.feedName} exceeded recommended percentage.`,
          recommendation: constraints.recommendation
        });
      }
    }
  }
  if (totals.de_mcal < animal.reqDE_mcal * 0.98) {
    warnings.push({
      feed: "General",
      message: `Achieved DE (${totals.de_mcal.toFixed(2)}) is below target.`
    });
  }
  return warnings;
}

// calc/engine/extractSolution.ts
function extractSolution(solution, vars, feedDatabase) {
  const feedAmounts = {};
  for (const variable of vars) {
    const primal = solution.Columns[variable.varName]?.Primal ?? 0;
    feedAmounts[variable.feedName] = Math.abs(primal) < 1e-6 ? 0 : primal;
  }
  const totals = sumNutrients(feedAmounts, feedDatabase);
  return {
    feedAmounts,
    totals
  };
}

// calc/solver/vars.ts
function collectVars(feedDatabase, roughages, concentrates, minerals) {
  const vars = [];
  let idx = 0;
  const addGroup = (inputs, group) => {
    for (const f of inputs) {
      const fd = feedDatabase[f.name];
      if (!fd) {
        throw new Error(`Feed "${f.name}" not found in feedDatabase.`);
      }
      if (f.ratio !== void 0 && f.ratio < 0) {
        throw new Error(
          `Feed "${f.name}" has a negative ratio (${f.ratio}); ratios must be >= 0.`
        );
      }
      vars.push({
        varName: `f${idx++}`,
        feedName: f.name,
        group,
        ratio: f.ratio,
        minKg: f.minKg,
        maxKg: f.maxKg,
        fd
      });
    }
  };
  addGroup(roughages ?? [], "roughage");
  addGroup(concentrates ?? [], "concentrate");
  addGroup(minerals ?? [], "mineral");
  return vars;
}

// calc/nutritionUnits.ts
function cpDensity(feed) {
  return feed.cp / 100;
}
function deDensity(feed) {
  return feed.de;
}
function caDensity(feed) {
  return feed.ca * 10;
}
function pDensity(feed) {
  return feed.p * 10;
}

// calc/validation/errors/Business.error.ts
var BusinessValidationError = class extends Error {
  constructor(errors) {
    super("Business validation failed.");
    this.errors = errors;
    this.name = "BusinessValidationError";
  }
  errors;
};

// calc/validation/BusnissLogic/detectImpossibleCases.ts
function resolveIntakeRange(intake) {
  if (typeof intake === "number") {
    return { min: intake, max: intake };
  }
  return { min: intake.min, max: intake.max };
}
function isRatioRange(value) {
  return typeof value === "object" && value !== null && typeof value.min === "number" && typeof value.max === "number";
}
function normalizeRatio(value) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return { min: value, max: value };
  }
  if (isRatioRange(value)) {
    return { min: value.min, max: value.max };
  }
  return null;
}
function resolveFeeds(input) {
  const resolved = [];
  const groups = [
    ["roughages", input.roughages],
    ["concentrates", input.concentrates],
    ["minerals", input.minerals ?? []]
  ];
  for (const [group, feeds2] of groups) {
    feeds2.forEach((userInput, index) => {
      const dbFeed = input.feedDatabase[userInput.name];
      if (!dbFeed) return;
      resolved.push({ userInput, dbFeed, group, path: `${group}[${index}]` });
    });
  }
  return resolved;
}
function effectiveMinKg(feed) {
  return feed.userInput.minKg ?? 0;
}
function effectiveMaxKg(feed, intake) {
  const constraints = feed.dbFeed.constraints;
  const candidates = [
    feed.userInput.maxKg,
    constraints?.maxKg,
    constraints?.maxFraction != null ? constraints.maxFraction * intake.max : void 0,
    intake.max
  ].filter((v) => v != null && Number.isFinite(v));
  return candidates.length ? Math.min(...candidates) : intake.max;
}
function computeNutrientBounds(feeds2, intake, densityOf) {
  const lockedKg = feeds2.reduce((sum, f) => sum + effectiveMinKg(f), 0);
  const lockedNutrient = feeds2.reduce(
    (sum, f) => sum + effectiveMinKg(f) * densityOf(f),
    0
  );
  const slack = feeds2.map((f) => ({
    density: densityOf(f),
    room: Math.max(0, effectiveMaxKg(f, intake) - effectiveMinKg(f))
  })).filter((s) => s.room > 0);
  const remainingCapacityForMax = Math.max(0, intake.max - lockedKg);
  let capLeft = remainingCapacityForMax;
  let maxNutrient = lockedNutrient;
  for (const s of [...slack].sort((a, b) => b.density - a.density)) {
    if (capLeft <= 0) break;
    const take = Math.min(capLeft, s.room);
    maxNutrient += take * s.density;
    capLeft -= take;
  }
  const remainingCapacityForMin = Math.max(0, intake.min - lockedKg);
  let capLeftForMin = remainingCapacityForMin;
  let minNutrient = lockedNutrient;
  for (const s of [...slack].sort((a, b) => a.density - b.density)) {
    if (capLeftForMin <= 0) break;
    const take = Math.min(capLeftForMin, s.room);
    minNutrient += take * s.density;
    capLeftForMin -= take;
  }
  return { min: minNutrient, max: maxNutrient };
}
function checkFeedAvailability(input, errors) {
  if (Object.keys(input.feedDatabase).length === 0) {
    errors.push({
      field: "feedDatabase",
      code: "EMPTY_DATABASE",
      message: "The feed database contains no feeds."
    });
  }
  const totalSelected = input.roughages.length + input.concentrates.length + (input.minerals?.length ?? 0);
  if (totalSelected === 0) {
    errors.push({
      field: "roughages/concentrates/minerals",
      code: "NO_FEEDS_SELECTED",
      message: "At least one feed must be selected to formulate a diet."
    });
  }
}
var EXPECTED_TYPES = {
  roughages: ["roughage"],
  concentrates: ["protein", "energy"],
  minerals: ["mineral", "mineral_calcium", "mineral_phosphorus"]
};
function checkFeedTypeConsistency(feeds2, errors) {
  for (const f of feeds2) {
    const types = Array.isArray(f.dbFeed.type) ? f.dbFeed.type : [f.dbFeed.type];
    if (!types.some((type) => EXPECTED_TYPES[f.group].includes(type))) {
      errors.push({
        field: f.path,
        code: "FEED_TYPE_MISMATCH",
        message: `"${f.userInput.name}" was placed under "${f.group}" but its feed database entry is typed as "${f.dbFeed.type}".`
      });
    }
  }
}
function checkConstraintContradictions(feeds2, intake, errors) {
  for (const f of feeds2) {
    const userMinKg = f.userInput.minKg;
    if (userMinKg == null) continue;
    const dbMaxKg = f.dbFeed.constraints?.maxKg;
    if (dbMaxKg != null && userMinKg > dbMaxKg) {
      errors.push({
        field: f.path,
        code: "CONSTRAINT_CONTRADICTION",
        message: `The requested minimum for "${f.userInput.name}" exceeds the feed database's maximum allowed kg.`
      });
    }
    const dbMaxFraction = f.dbFeed.constraints?.maxFraction;
    if (dbMaxFraction != null) {
      const dbMaxFractionKg = dbMaxFraction * intake.max;
      if (userMinKg > dbMaxFractionKg) {
        errors.push({
          field: f.path,
          code: "CONSTRAINT_CONTRADICTION",
          message: `The requested minimum for "${f.userInput.name}" exceeds the feed database's maximum allowed fraction of the diet.`
        });
      }
    }
  }
}
function checkIntakeVsFeedBounds(feeds2, intake, errors) {
  const totalMinKg = feeds2.reduce((sum, f) => sum + effectiveMinKg(f), 0);
  const totalMaxKg = feeds2.reduce(
    (sum, f) => sum + effectiveMaxKg(f, intake),
    0
  );
  if (totalMinKg > intake.max) {
    errors.push({
      field: "animal.totalIntakeKg",
      code: "INTAKE_BELOW_MANDATORY_MINIMUMS",
      message: "The animal's total intake capacity is smaller than the combined mandatory minimums of the selected feeds."
    });
  }
  if (totalMaxKg < intake.min) {
    errors.push({
      field: "animal.totalIntakeKg",
      code: "INTAKE_EXCEEDS_ACHIEVABLE_MAXIMUM",
      message: "Even at maximum inclusion, the selected feeds cannot fill the animal's minimum required intake."
    });
  }
}
function checkRatioLocks(feeds2, intake, errors) {
  const locked = feeds2.filter((f) => f.userInput.ratio != null);
  if (locked.length === 0) return;
  const sumRatios = locked.reduce(
    (sum, f) => sum + (f.userInput.ratio ?? 0),
    0
  );
  if (sumRatios > 1) {
    errors.push({
      field: "roughages/concentrates/minerals",
      code: "RATIO_LOCK_SUM_EXCEEDS_ONE",
      message: "The combined fixed ratios of locked feeds exceed 100% of the diet."
    });
  }
  for (const f of locked) {
    const ratio = f.userInput.ratio;
    const impliedMinKg = ratio * intake.min;
    const impliedMaxKg = ratio * intake.max;
    const min = effectiveMinKg(f);
    const max = effectiveMaxKg(f, intake);
    if (impliedMaxKg < min || impliedMinKg > max) {
      errors.push({
        field: f.path,
        code: "RATIO_LOCK_CONFLICTS_WITH_BOUNDS",
        message: `The fixed ratio for "${f.userInput.name}" is incompatible with its own min/max kg constraints.`
      });
    }
  }
}
function checkRoughageConcentrateRatio(input, intake, roughageFeeds, concentrateFeeds, errors) {
  const range = normalizeRatio(
    input.roughageConcentrateRatio
  );
  if (range == null) return;
  if (range.min > range.max) {
    errors.push({
      field: "roughageConcentrateRatio",
      code: "INVALID_RATIO_RANGE",
      message: "Minimum roughage fraction cannot exceed maximum roughage fraction."
    });
    return;
  }
  if (range.min < 0 || range.max > 1) {
    errors.push({
      field: "roughageConcentrateRatio",
      code: "INVALID_RATIO_BOUNDS",
      message: "Roughage fraction must be expressed between 0 and 1."
    });
  }
  if (range.min > 0 && roughageFeeds.length === 0) {
    errors.push({
      field: "roughages",
      code: "NO_ROUGHAGE_FOR_RATIO",
      message: "A minimum roughage fraction is required but no roughage feeds were selected."
    });
  }
  if (range.max < 1 && concentrateFeeds.length === 0) {
    errors.push({
      field: "concentrates",
      code: "NO_CONCENTRATE_FOR_RATIO",
      message: "The ratio allows concentrate inclusion but no concentrate feeds were selected."
    });
  }
  const roughageMaxKg = roughageFeeds.reduce(
    (sum, f) => sum + effectiveMaxKg(f, intake),
    0
  );
  const roughageMinKg = roughageFeeds.reduce(
    (sum, f) => sum + effectiveMinKg(f),
    0
  );
  const requiredRoughageKgAtMinIntake = range.min * intake.min;
  if (roughageMaxKg < requiredRoughageKgAtMinIntake) {
    errors.push({
      field: "roughageConcentrateRatio",
      code: "ROUGHAGE_RATIO_UNREACHABLE",
      message: "The selected roughage feeds cannot reach the minimum required roughage fraction of the diet."
    });
  }
  const forcedRoughageFractionAtMaxIntake = intake.max > 0 ? roughageMinKg / intake.max : 0;
  if (forcedRoughageFractionAtMaxIntake > range.max) {
    errors.push({
      field: "roughageConcentrateRatio",
      code: "ROUGHAGE_RATIO_EXCEEDED_BY_MINIMUMS",
      message: "The mandatory minimums of the selected roughage feeds already push the roughage fraction above the allowed maximum."
    });
  }
}
function checkForageFractionOverride(input, errors) {
  const override = input.forageFractionOverride;
  if (override == null) return;
  if (typeof override !== "number" || !Number.isFinite(override) || override < 0 || override > 1) {
    errors.push({
      field: "forageFractionOverride",
      code: "INVALID_FORAGE_FRACTION",
      message: "Forage fraction override must be a number between 0 and 1."
    });
    return;
  }
  const range = normalizeRatio(
    input.roughageConcentrateRatio
  );
  if (range == null) return;
  if (override < range.min || override > range.max) {
    errors.push({
      field: "forageFractionOverride",
      code: "FORAGE_OVERRIDE_CONFLICTS_WITH_RATIO",
      message: "The forced forage fraction override falls outside the allowed roughage/concentrate ratio range."
    });
  }
}
function checkFloorNutrientFeasibility(feeds2, intake, requirement, field, code, label, densityOf, errors) {
  const bounds = computeNutrientBounds(feeds2, intake, densityOf);
  const EPS = 1e-6;
  if (bounds.max + EPS < requirement)
    errors.push({
      field,
      code,
      message: `${label} requirement exceeds the maximum achievable value using the selected feeds.`
    });
  console.log({
    field,
    bounds,
    requirement
  });
}
function checkProteinFeasibility(input, feeds2, intake, errors) {
  const bounds = computeNutrientBounds(
    feeds2,
    intake,
    (f) => cpDensity(f.dbFeed)
  );
  const rawTolerance = input.cpTolerancePct;
  const tolerance = typeof rawTolerance === "number" && Number.isFinite(rawTolerance) ? rawTolerance / 100 : 0;
  const target = input.animal.reqCP_kg;
  const lower = target * (1 - tolerance);
  const upper = target * (1 + tolerance);
  if (bounds.max < lower) {
    errors.push({
      field: "animal.reqCP_kg",
      code: "CP_REQUIREMENT_UNREACHABLE_MAX",
      message: "Crude protein requirement exceeds the maximum achievable value using the selected feeds."
    });
  }
  if (tolerance > 0 && bounds.min > upper) {
    errors.push({
      field: "animal.reqCP_kg",
      code: "CP_REQUIREMENT_UNREACHABLE_MIN",
      message: "The mandatory minimum kg of the selected feeds forces more crude protein than the tolerance band allows."
    });
  }
  console.log({
    cpBounds: bounds,
    target,
    tolerance
  });
}
function detectImpossibleCases(input) {
  const errors = [];
  checkFeedAvailability(input, errors);
  const intake = resolveIntakeRange(input.animal.totalIntakeKg);
  const feeds2 = resolveFeeds(input);
  if (feeds2.every((feed) => feed.dbFeed.cp === 0) && input.animal.reqCP_kg > 0) {
    errors.push({
      field: "animal.reqCP_kg",
      code: "CP_IMPOSSIBLE",
      message: "No selected feed contains crude protein."
    });
  }
  if (feeds2.every((feed) => feed.dbFeed.de === 0) && input.animal.reqDE_mcal > 0) {
    errors.push({
      field: "animal.reqDE_mcal",
      code: "DE_IMPOSSIBLE",
      message: "No selected feed contains digestible energy."
    });
  }
  if (feeds2.every((feed) => feed.dbFeed.ca === 0) && input.animal.reqCa_g > 0) {
    errors.push({
      field: "animal.reqCa_g",
      code: "CA_IMPOSSIBLE",
      message: "No selected feed contains calcium."
    });
  }
  if (feeds2.every((feed) => feed.dbFeed.p === 0) && input.animal.reqP_g > 0) {
    errors.push({
      field: "animal.reqP_g",
      code: "P_IMPOSSIBLE",
      message: "No selected feed contains phosphorus."
    });
  }
  const roughageFeeds = feeds2.filter((f) => f.group === "roughages");
  const concentrateFeeds = feeds2.filter((f) => f.group === "concentrates");
  checkFeedTypeConsistency(feeds2, errors);
  checkConstraintContradictions(feeds2, intake, errors);
  checkIntakeVsFeedBounds(feeds2, intake, errors);
  checkRatioLocks(feeds2, intake, errors);
  checkRoughageConcentrateRatio(
    input,
    intake,
    roughageFeeds,
    concentrateFeeds,
    errors
  );
  checkForageFractionOverride(input, errors);
  checkProteinFeasibility(input, feeds2, intake, errors);
  checkFloorNutrientFeasibility(
    feeds2,
    intake,
    input.animal.reqDE_mcal,
    "animal.reqDE_mcal",
    "DE_REQUIREMENT_UNREACHABLE",
    "Energy",
    (f) => deDensity(f.dbFeed),
    errors
  );
  checkFloorNutrientFeasibility(
    feeds2,
    intake,
    input.animal.reqCa_g,
    "animal.reqCa_g",
    "CA_REQUIREMENT_UNREACHABLE",
    "Calcium",
    (f) => caDensity(f.dbFeed),
    errors
  );
  checkFloorNutrientFeasibility(
    feeds2,
    intake,
    input.animal.reqP_g,
    "animal.reqP_g",
    "P_REQUIREMENT_UNREACHABLE",
    "Phosphorus",
    (f) => pDensity(f.dbFeed),
    errors
  );
  if (errors.length) {
    throw new BusinessValidationError(errors);
  }
}

// calc/validation/BusnissLogic/validateBusinessRules.ts
var VALID_FEED_TYPES = /* @__PURE__ */ new Set([
  "roughage",
  "protein",
  "energy",
  "mineral",
  "mineral_calcium",
  "mineral_phosphorus"
]);
function validateFeedDatabase(feedDatabase) {
  const errors = [];
  for (const [feedName, feed] of Object.entries(feedDatabase)) {
    if (!feed) {
      errors.push({
        field: `feedDatabase.${feedName}`,
        code: "FEED_NOT_FOUND",
        message: "Feed data is missing."
      });
      continue;
    }
    if (cpDensity(feed) < 0) {
      errors.push({
        field: `feedDatabase.${feedName}.cp`,
        code: "INVALID_CP",
        message: "CP cannot be negative."
      });
    }
    if (deDensity(feed) < 0) {
      errors.push({
        field: `feedDatabase.${feedName}.de`,
        code: "INVALID_DE",
        message: "DE cannot be negative."
      });
    }
    if (caDensity(feed) < 0) {
      errors.push({
        field: `feedDatabase.${feedName}.ca`,
        code: "INVALID_CA",
        message: "Calcium cannot be negative."
      });
    }
    if (pDensity(feed) < 0) {
      errors.push({
        field: `feedDatabase.${feedName}.p`,
        code: "INVALID_P",
        message: "Phosphorus cannot be negative."
      });
    }
    if (feed.type != null) {
      const types = Array.isArray(feed.type) ? feed.type : [feed.type];
      const invalidType = types.find((type) => !VALID_FEED_TYPES.has(type));
      if (invalidType) {
        errors.push({
          field: `feedDatabase.${feedName}.type`,
          code: "INVALID_FEED_TYPE",
          message: `Feed type "${Array.isArray(feed.type) ? feed.type.join(", ") : feed.type}" is not recognized. Expected roughage, concentrate, or mineral.`
        });
      }
    }
  }
  if (errors.length) {
    throw new BusinessValidationError(errors);
  }
}
function validateFeedSelections(feedDatabase, roughages, concentrates, minerals = []) {
  const errors = [];
  const used = /* @__PURE__ */ new Set();
  const validateGroup = (feeds2, groupName) => {
    feeds2.forEach((feed, index) => {
      const path = `${groupName}[${index}]`;
      if (!(feed.name in feedDatabase)) {
        errors.push({
          field: `${path}.name`,
          code: "FEED_NOT_FOUND",
          message: `"${feed.name}" does not exist in feedDatabase.`
        });
        return;
      }
      const dbFeed = feedDatabase[feed.name];
      if (!dbFeed) return;
      const types = Array.isArray(dbFeed.type) ? dbFeed.type : [dbFeed.type];
      const allowed = groupName === "roughages" ? ["roughage"] : groupName === "concentrates" ? ["protein", "energy"] : ["mineral", "mineral_calcium", "mineral_phosphorus"];
      if (!types.some((type) => allowed.includes(type))) {
        errors.push({
          field: `${path}.name`,
          code: "WRONG_FEED_GROUP",
          message: `"${feed.name}" cannot be used as ${groupName}.`
        });
      }
      if (used.has(feed.name)) {
        errors.push({
          field: `${path}.name`,
          code: "DUPLICATE_FEED",
          message: `"${feed.name}" is selected more than once.`
        });
      }
      used.add(feed.name);
    });
  };
  validateGroup(roughages, "roughages");
  validateGroup(concentrates, "concentrates");
  validateGroup(minerals, "minerals");
  if (errors.length) {
    throw new BusinessValidationError(errors);
  }
}
function validateLimits(groups) {
  const errors = [];
  for (const [groupName, feeds2] of Object.entries(groups)) {
    feeds2.forEach((feed, index) => {
      const path = `${groupName}[${index}]`;
      if (feed.minKg != null && (!Number.isFinite(feed.minKg) || feed.minKg < 0)) {
        errors.push({
          field: `${path}.minKg`,
          code: "INVALID_MIN_KG",
          message: "Minimum amount must be zero or greater."
        });
      }
      if (feed.maxKg != null && (!Number.isFinite(feed.maxKg) || feed.maxKg < 0)) {
        errors.push({
          field: `${path}.maxKg`,
          code: "INVALID_MAX_KG",
          message: "Maximum amount must be zero or greater."
        });
      }
      if (feed.minKg != null && feed.maxKg != null && feed.minKg > feed.maxKg) {
        errors.push({
          field: path,
          code: "INVALID_RANGE",
          message: "Minimum amount cannot exceed maximum amount."
        });
      }
    });
  }
  if (errors.length) {
    throw new BusinessValidationError(errors);
  }
}
function validateAnimal(animal) {
  const errors = [];
  validatePositive(
    animal.reqCP_kg,
    "animal.reqCP_kg",
    "INVALID_CP_REQUIREMENT",
    "Protein requirement must be greater than zero.",
    errors
  );
  validatePositive(
    animal.reqDE_mcal,
    "animal.reqDE_mcal",
    "INVALID_DE_REQUIREMENT",
    "Energy requirement must be greater than zero.",
    errors
  );
  validatePositive(
    animal.reqCa_g,
    "animal.reqCa_g",
    "INVALID_CA_REQUIREMENT",
    "Calcium requirement must be greater than zero.",
    errors
  );
  validatePositive(
    animal.reqP_g,
    "animal.reqP_g",
    "INVALID_P_REQUIREMENT",
    "Phosphorus requirement must be greater than zero.",
    errors
  );
  validateIntake(animal.totalIntakeKg, errors);
  if (errors.length) {
    throw new BusinessValidationError(errors);
  }
}
function validateIntake(intake, errors) {
  if (typeof intake === "number") {
    validatePositive(
      intake,
      "animal.totalIntakeKg",
      "INVALID_INTAKE",
      "Total intake must be greater than zero.",
      errors
    );
    return;
  }
  validatePositive(
    intake.min,
    "animal.totalIntakeKg.min",
    "INVALID_MIN_INTAKE",
    "Minimum intake must be greater than zero.",
    errors
  );
  validatePositive(
    intake.max,
    "animal.totalIntakeKg.max",
    "INVALID_MAX_INTAKE",
    "Maximum intake must be greater than zero.",
    errors
  );
  if (intake.min > intake.max) {
    errors.push({
      field: "animal.totalIntakeKg",
      code: "INVALID_INTAKE_RANGE",
      message: "Minimum intake cannot exceed maximum intake."
    });
  }
}
function validatePositive(value, field, code, message, errors) {
  if (!Number.isFinite(value)) {
    errors.push({
      field,
      code: "NOT_FINITE",
      message: "Value must be a finite number."
    });
    return;
  }
  if (value <= 0) {
    errors.push({ field, code, message });
  }
}
function validateRatios(input) {
  const errors = [];
  const groups = {
    roughages: input.roughages,
    concentrates: input.concentrates,
    minerals: input.minerals ?? []
  };
  for (const [groupName, feeds2] of Object.entries(groups)) {
    feeds2.forEach((feed, index) => {
      if (feed.ratio == null) return;
      if (!Number.isFinite(feed.ratio)) {
        errors.push({
          field: `${groupName}[${index}].ratio`,
          code: "INVALID_RATIO",
          message: "Ratio must be a finite number."
        });
        return;
      }
      if (feed.ratio <= 0) {
        errors.push({
          field: `${groupName}[${index}].ratio`,
          code: "INVALID_RATIO",
          message: "Ratio must be greater than zero."
        });
      }
    });
  }
  if (errors.length) {
    throw new BusinessValidationError(errors);
  }
}
function validateBusinessRules(input) {
  validateFeedDatabase(input.feedDatabase);
  validateAnimal(input.animal);
  validateFeedSelections(
    input.feedDatabase,
    input.roughages,
    input.concentrates,
    input.minerals
  );
  validateRatios(input);
  validateLimits({
    roughages: input.roughages,
    concentrates: input.concentrates,
    minerals: input.minerals ?? []
  });
  detectImpossibleCases(input);
  return input;
}

// calc/engine/prepareContext.ts
function prepareContext(validated) {
  const { species, feedDatabase, roughages, concentrates, minerals } = validated;
  const limits = getMineralLimits(species);
  if (!limits) {
    throw new Error(`No mineral limits found for ${species}`);
  }
  const mineralInputs = minerals ?? Object.entries(feedDatabase).filter(([, fd]) => {
    if (Array.isArray(fd.type)) {
      return fd.type.some((type) => type.startsWith("mineral"));
    }
    return fd.type === "mineral" || fd.type.startsWith("mineral");
  }).map(([name]) => ({ name }));
  try {
    validateBusinessRules({
      ...validated,
      minerals: mineralInputs
    });
    console.log("Business Validation Passed");
  } catch (err) {
    if (err instanceof BusinessValidationError) {
      throw new Error(
        err.errors.map((issue3) => `${issue3.field}: ${issue3.message}`).join("\n")
      );
    }
    throw err;
  }
  const vars = collectVars(
    feedDatabase,
    roughages,
    concentrates,
    mineralInputs
  );
  if (vars.length === 0) {
    throw new Error(
      "No feeds supplied \u2014 roughages, concentrates and minerals are all empty."
    );
  }
  const totalIntakeKg = typeof validated.animal.totalIntakeKg === "number" ? validated.animal.totalIntakeKg : validated.animal.totalIntakeKg.max;
  return {
    validated,
    feedDatabase,
    animal: validated.animal,
    vars,
    limits,
    mineralInputs,
    totalIntakeKg,
    cpTolerancePct: validated.cpTolerancePct ?? 2,
    forageFractionOverride: validated.forageFractionOverride,
    roughageConcentrateRatio: validated.roughageConcentrateRatio,
    warnings: []
  };
}

// calc/solver/high.ts
import { createRequire } from "module";
var require2 = createRequire(import.meta.url);
var highsFactory = require2("highs");
var highsSingleton = null;
function getHighs() {
  if (!highsSingleton) {
    highsSingleton = highsFactory();
  }
  return highsSingleton;
}

// calc/engine/solveModel.ts
async function solveModel(lpModel) {
  const highs = await getHighs();
  const solution = highs.solve(lpModel, {});
  if (!/optimal/i.test(solution.Status)) {
    throw new Error(
      `HiGHS could not find an optimal ration (status: "${solution.Status}"). This usually means the requested nutrients cannot be satisfied with the supplied feeds and constraints.

LP Model:
${lpModel}`
    );
  }
  return solution;
}

// calc/validation/schema/dietInput.schema.ts
import { z as z6 } from "zod";

// calc/validation/schema/animal.schema.ts
import { z as z4 } from "zod";
var IntakeSchema = z4.union([
  z4.number().positive(),
  z4.object({
    min: z4.number(),
    max: z4.number()
  }).superRefine((v, ctx) => {
    if (v.min > v.max) {
      ctx.addIssue({
        code: "custom",
        message: "Intake minimum cannot exceed maximum."
      });
    }
  })
]);
var AnimalRequirementSchema = z4.object({
  totalIntakeKg: IntakeSchema,
  reqCP_kg: z4.number().positive(),
  reqDE_mcal: z4.number().positive(),
  reqCa_g: z4.number().positive(),
  reqP_g: z4.number().positive()
});
var UserFeedSchema = z4.object({
  name: z4.string().min(1),
  ratio: z4.number().positive().optional(),
  minKg: z4.number().min(0).optional(),
  maxKg: z4.number().positive().optional()
}).superRefine((v, ctx) => {
  if (v.minKg != null && v.maxKg != null && v.minKg > v.maxKg) {
    ctx.addIssue({
      code: "custom",
      message: "minKg cannot exceed maxKg."
    });
  }
});

// calc/validation/schema/feed.schema.ts
import { z as z5 } from "zod";
var FeedConstraintSchema = z5.object({
  maxFraction: z5.number().min(0).max(1).optional(),
  warningFraction: z5.number().min(0).max(1).optional(),
  maxKg: z5.number().positive().optional(),
  warningKg: z5.number().positive().optional(),
  solver: z5.enum(["none", "warning", "hard"]).optional(),
  warningMessage: z5.string().optional(),
  recommendation: z5.string().optional()
});
var FeedTypeSchema = z5.union([
  z5.enum([
    "roughage",
    "protein",
    "energy",
    "mineral",
    "mineral_calcium",
    "mineral_phosphorus"
  ]),
  z5.array(z5.enum(["mineral", "mineral_calcium", "mineral_phosphorus"]))
]);
var FeedSchema = z5.object({
  type: FeedTypeSchema,
  cp: z5.number().min(0),
  de: z5.number().min(0),
  ca: z5.number().min(0),
  p: z5.number().min(0),
  constraints: FeedConstraintSchema.optional()
});
var FeedDatabaseSchema = z5.record(z5.string(), FeedSchema);

// calc/validation/schema/dietInput.schema.ts
var DietInputSchema = z6.object({
  species: z6.string().min(1),
  feedDatabase: FeedDatabaseSchema,
  roughages: z6.array(UserFeedSchema),
  concentrates: z6.array(UserFeedSchema),
  minerals: z6.array(UserFeedSchema).optional(),
  forageFractionOverride: z6.number().min(0).max(1).optional(),
  cpTolerancePct: z6.number().min(0).max(100).optional(),
  roughageConcentrateRatio: z6.object({
    roughage: z6.number().positive(),
    concentrate: z6.number().positive()
  }).optional(),
  animal: AnimalRequirementSchema
}).superRefine((v, ctx) => {
  if (v.roughages.length === 0 && v.concentrates.length === 0) {
    ctx.addIssue({
      code: "custom",
      message: "At least one feed must be supplied."
    });
  }
});

// calc/engine/validateInput.ts
function validateDietInput(input) {
  const result = DietInputSchema.safeParse(input);
  if (!result.success) {
    const message = result.error.issues.map((issue3) => {
      const path = issue3.path.length > 0 ? issue3.path.join(".") : "input";
      return `${path}: ${issue3.message}`;
    }).join("\n");
    throw new Error(message);
  }
  return result.data;
}

// calc/main.ts
async function formulate(input, options) {
  const validated = validateDietInput(input);
  const context = prepareContext(validated);
  const objective = buildObjective(context.vars, options.mode);
  const lpModel = buildLPModel({
    vars: context.vars,
    animal: context.animal,
    totalIntakeKg: context.totalIntakeKg,
    limits: context.limits,
    cpTolerancePct: context.cpTolerancePct,
    roughageConcentrateRatio: context.roughageConcentrateRatio,
    forageFractionOverride: context.forageFractionOverride,
    objectiveExpr: objective.objectiveExpr
  });
  const solution = await solveModel(lpModel);
  const extracted = extractSolution(
    solution,
    context.vars,
    context.feedDatabase
  );
  const warnings = buildWarnings({
    vars: context.vars,
    feedAmounts: extracted.feedAmounts,
    totals: extracted.totals,
    animal: context.animal
  });
  return buildResult({
    vars: context.vars,
    feedAmounts: extracted.feedAmounts,
    totals: extracted.totals,
    warnings,
    solution,
    animal: context.animal
  });
}

// calc/validation/business-input/pipeline/guarded.ts
function validateAndCalculateDailyFeedIntake(pipelineInput, weightKg, traceContext) {
  const pipelineResult = validateBusinessInput(pipelineInput);
  if (!pipelineResult.valid) {
    return pipelineResult;
  }
  const dfiInput = {
    species: pipelineInput.species,
    status: pipelineInput.statusId,
    weightKg
  };
  const dfiResult = dailyFeedIntake(dfiInput, traceContext);
  return {
    valid: true,
    value: dfiResult,
    issues: pipelineResult.issues
  };
}
async function validateAndFormulate(pipelineInput, formulationInput, options) {
  const pipelineResult = validateBusinessInput(pipelineInput);
  if (!pipelineResult.valid) {
    return pipelineResult;
  }
  const formulationResult = await formulate(
    {
      ...formulationInput,
      species: pipelineInput.species
    },
    options
  );
  return {
    valid: true,
    value: formulationResult,
    issues: pipelineResult.issues
  };
}
export {
  HorseValidationErrorCode,
  ValidationErrorCode,
  classifySpecies,
  configMissing,
  evaluateCandidateFeeds,
  fail,
  failWith,
  getStatusInputRequirements,
  knownButUnimplemented,
  noSelectableStatuses,
  ok,
  speciesSupportResult,
  unknownSpecies,
  validateAndCalculateDailyFeedIntake,
  validateAndFormulate,
  validateAnimalInput,
  validateBusinessInput,
  validateFeedEligibility
};
//# sourceMappingURL=index.js.map