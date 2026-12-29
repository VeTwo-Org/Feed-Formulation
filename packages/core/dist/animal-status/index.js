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
  const intermediateResultsData = options.intermediateResults?.map(
    (ir, idx) => {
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
    }
  );
  const finalValueId = `calc:${options.formulaId}:result`;
  context.collector.addValue({
    valueId: finalValueId,
    actualValue: redactValue(
      context.recordingPolicy,
      finalValueId,
      options.finalResult
    ),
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
        validatedInput: {
          species: vSpecies,
          season: vSeason,
          weightKg: vWeightKg
        }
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
        input: {
          age: rawInput.age,
          sex: rawInput.sex,
          working: rawInput.working
        }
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

// ../feed-data-horse/dist/index.js
var displayNames = {
  adult_average: "Adult (Average Maintenance)",
  adult_high: "Adult (High Maintenance)",
  adult_minimum: "Adult (Minimum Maintenance)",
  growing_12m: "Growing (12 Months)",
  growing_18m: "Growing (18 Months)",
  growing_18m_light: "Growing (18 Months, Light Work)",
  growing_18m_moderate: "Growing (18 Months, Moderate Work)",
  growing_24m: "Growing (24 Months)",
  growing_24m_heavy: "Growing (24 Months, Heavy Work)",
  growing_24m_light: "Growing (24 Months, Light Work)",
  growing_24m_moderate: "Growing (24 Months, Moderate Work)",
  growing_24m_very_heavy: "Growing (24 Months, Very Heavy Work)",
  growing_4m: "Growing (4 Months)",
  growing_6m: "Growing (6 Months)",
  lactating_1m: "Lactating (1 Month)",
  lactating_2m: "Lactating (2 Months)",
  lactating_3m: "Lactating (3 Months)",
  lactating_4m: "Lactating (4 Months)",
  lactating_5m: "Lactating (5 Months)",
  lactating_6m: "Lactating (6 Months)",
  pregnant_10m: "Pregnant (10 Months)",
  pregnant_11m: "Pregnant (11 Months)",
  pregnant_1m: "Pregnant (1 Month)",
  pregnant_2m: "Pregnant (2 Months)",
  pregnant_3m: "Pregnant (3 Months)",
  pregnant_4m: "Pregnant (4 Months)",
  pregnant_5m: "Pregnant (5 Months)",
  pregnant_6m: "Pregnant (6 Months)",
  pregnant_7m: "Pregnant (7 Months)",
  pregnant_8m: "Pregnant (8 Months)",
  pregnant_9m: "Pregnant (9 Months)",
  stallions_breeding: "Stallion (Breeding)",
  stallions_nonbreeding: "Stallion (Non-Breeding)",
  working_heavy: "Working (Heavy)",
  working_light: "Working (Light)",
  working_moderate: "Working (Moderate)",
  working_very_heavy: "Working (Very Heavy)"
};

// ../feed-data-rabbit/dist/index.js
var displayNames2 = {
  gestation: "Gestation",
  growth: "Growth",
  lactation: "Lactation",
  maintenance: "Maintenance"
};

// ../feed-data-goat/dist/index.js
var displayNames3 = {
  growth_weight_gain: "Growth (Weight Gain)",
  late_pregnancy: "Late Pregnancy",
  maintenance_only: "Maintenance Only",
  maintenance_plus_high_activity: "Maintenance, High Activity",
  maintenance_plus_low_activity: "Maintenance, Low Activity",
  maintenance_plus_medium_activity: "Maintenance, Medium Activity",
  milk_production_per_kg: "Milk Production"
};

// ../feed-data-sheep/dist/index.js
var displayNames4 = {
  first_lambs_gestation_early: "First Lambs, Gestation, Early",
  first_lambs_gestation_late: "First Lambs, Gestation, Late",
  first_lambs_lactation_singles: "First Lambs, Lactation, Singles",
  first_lambs_lactation_twins: "First Lambs, Lactation, Twins",
  flushing: "Flushing",
  gestation_early: "Gestation, Early",
  gestation_late_singles: "Gestation, Late, Singles",
  lactation_early_singles: "Lactation, Early, Singles",
  lactation_early_twins: "Lactation, Early, Twins",
  lactation_late_singles: "Lactation, Late, Singles",
  lactation_late_twins: "Lactation, Late, Twins",
  lambs_early_weaned_moderate: "Lambs, Early Weaned, Moderate",
  lambs_early_weaned_rapid: "Lambs, Early Weaned, Rapid",
  lambs_finishing: "Lambs, Finishing",
  maintenance: "Maintenance",
  replacement_ewe_lambs: "Replacement Ewe Lambs",
  replacement_ram_lambs: "Replacement Ram Lambs"
};

// ../feed-data-dairy/dist/index.js
var displayNames5 = {
  maintenance_mature_lactating_cows: "Maintenance, Mature Lactating Cows",
  maintenance_plus_last_2_months_gestation: "Maintenance (Late Gestation)"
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
function getStatusLabel(species, statusId) {
  return SPECIES_DISPLAY_NAMES[species]?.[statusId];
}
function hasStatusOptions(species) {
  return Object.keys(SPECIES_DISPLAY_NAMES[species] ?? {}).length > 0;
}
function getSupportedSpecies() {
  return Object.keys(SPECIES_DISPLAY_NAMES);
}
function assertCanonicalStatusId(species, statusId) {
  const label = getStatusLabel(species, statusId);
  if (label === void 0) {
    throw new Error(
      `Unknown status ID "${statusId}" for species "${species}". Display labels are not valid status IDs; submit the canonical ID.`
    );
  }
}

// calc/animal-status/index.ts
registerHorseResolver();
export {
  AnimalStatusError,
  AnimalStatusErrorCode,
  HORSE_OPTIONAL_PARAMETERS,
  HORSE_REQUIRED_PARAMETERS,
  HORSE_STATUS_IDS,
  HorseAgeMonthsSchema,
  HorseBreedingStatusSchema,
  HorseLactatingMonthSchema,
  HorseLactationMonthSchema,
  HorseMaintenanceLevelSchema,
  HorseParameterSchema,
  HorsePregnancyMonthSchema,
  HorsePregnantMonthSchema,
  HorseProductionCategorySchema,
  HorseSexSchema,
  HorseWorkIntensitySchema,
  MINIMUM_FORMULATION_AGE_MONTHS,
  assertCanonicalStatusId,
  getStatusLabel,
  getStatusOptions,
  getSupportedSpecies,
  hasStatusOptions,
  horseResolverConfig,
  loadHorseStatusDefinitions,
  resolveAnimalStatus,
  speciesResolverRegistry
};
//# sourceMappingURL=index.js.map