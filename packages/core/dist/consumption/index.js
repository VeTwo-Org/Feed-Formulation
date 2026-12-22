// calc/consumption/errors.ts
class ConsumptionError extends Error {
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
}

class InvalidConsumptionDataError extends ConsumptionError {
  constructor(species, field, reason, value) {
    super("INVALID_CONSUMPTION_DATA", `Invalid consumption data for species "${species}" at field "${field}": ${reason}`, { species, field, reason, value });
  }
}

class UnknownHorseStatusError extends ConsumptionError {
  constructor(statusId, availableStatuses) {
    super("HORSE_STATUS_NOT_FOUND", `Horse status "${statusId}" is not supported. Available statuses: ${availableStatuses.join(", ")}`, { statusId, availableStatuses });
  }
}

class MissingTotalConsumptionError extends ConsumptionError {
  constructor(statusId) {
    super("MISSING_TOTAL_CONSUMPTION", `Missing "total" consumption range for horse status "${statusId}"`, { statusId });
  }
}

class InvalidConsumptionRangeError extends ConsumptionError {
  constructor(statusId, field, reason, value) {
    super("INVALID_CONSUMPTION_RANGE", `Invalid consumption range for horse status "${statusId}" at field "${field}": ${reason}`, { statusId, field, reason, value });
  }
}

class ConsumptionDataLoadError extends ConsumptionError {
  constructor(message, details = {}, cause) {
    super("CONSUMPTION_DATA_LOAD_ERROR", message, { ...details, cause });
  }
}

class UnsupportedConsumptionSpeciesError extends ConsumptionError {
  constructor(species, supported) {
    super("UNSUPPORTED_SPECIES", `Species "${species}" is not supported for consumption. Supported species: ${supported.join(", ")}`, { species, supported });
  }
}

class InvalidConsumptionWeightError extends ConsumptionError {
  constructor(field, reason, value) {
    super("INVALID_CONSUMPTION_WEIGHT", `Invalid weight at field "${field}": ${reason}`, { field, reason, value });
  }
}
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

// calc/consumption/provider.ts
var SPECIES = "horse";
function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function validateRange(statusId, field, range) {
  if (!Array.isArray(range)) {
    throw new InvalidConsumptionRangeError(statusId, field, `expected an array of two numbers, received ${JSON.stringify(range)}`, range);
  }
  if (range.length !== 2) {
    throw new InvalidConsumptionRangeError(statusId, field, `expected exactly two values, received ${range.length}`, range);
  }
  const [lowEnd, highEnd] = range;
  if (!isFiniteNumber(lowEnd)) {
    throw new InvalidConsumptionRangeError(statusId, field, `low-end value must be a finite number, received ${JSON.stringify(lowEnd)}`, lowEnd);
  }
  if (!isFiniteNumber(highEnd)) {
    throw new InvalidConsumptionRangeError(statusId, field, `high-end value must be a finite number, received ${JSON.stringify(highEnd)}`, highEnd);
  }
  if (lowEnd < 0) {
    throw new InvalidConsumptionRangeError(statusId, field, `low-end value must be non-negative, received ${lowEnd}`, lowEnd);
  }
  if (highEnd < 0) {
    throw new InvalidConsumptionRangeError(statusId, field, `high-end value must be non-negative, received ${highEnd}`, highEnd);
  }
  if (lowEnd > highEnd) {
    throw new InvalidConsumptionRangeError(statusId, field, `low-end ${lowEnd} exceeds high-end ${highEnd} (reversed range)`, range);
  }
  return [lowEnd, highEnd];
}
function validateEntry(statusId, entry) {
  if (!isPlainObject(entry)) {
    throw new InvalidConsumptionDataError(SPECIES, `$.${statusId}`, "expected an object with forage/concentrate/total ranges", entry);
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
  if (!isPlainObject(raw)) {
    throw new InvalidConsumptionDataError(SPECIES, "$", "expected an object of Horse statuses", raw);
  }
  const data = new Map;
  for (const [statusId, entry] of Object.entries(raw)) {
    if (typeof statusId !== "string" || statusId.length === 0) {
      throw new InvalidConsumptionDataError(SPECIES, `$["${String(statusId)}"]`, "status id must be a non-empty string", statusId);
    }
    if (data.has(statusId)) {
      throw new InvalidConsumptionDataError(SPECIES, `$.${statusId}`, "duplicate status entry", entry);
    }
    data.set(statusId, validateEntry(statusId, entry));
  }
  if (data.size === 0) {
    throw new InvalidConsumptionDataError(SPECIES, "$", "dataset contains no Horse statuses", raw);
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
    throw new ConsumptionDataLoadError(`Failed to load canonical Horse Consumption data: ${String(error)}`, {}, error);
  }
}

class HorseConsumptionProvider {
  data;
  constructor(raw) {
    this.data = validateHorseConsumptionData(raw);
  }
  static fromCanonical() {
    return new HorseConsumptionProvider(loadCanonicalHorseConsumption());
  }
  listHorseStatuses() {
    return [...this.data.keys()].sort();
  }
  hasHorseStatus(statusId) {
    return this.data.has(statusId);
  }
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
}
// calc/workflow/trace/trace-context.ts
var DEFAULT_RECORDING_POLICY = {
  enabled: false,
  redactFields: new Set,
  redactValues: false,
  allowScientificInputs: false,
  maxEvents: 1e4,
  strictIntegrity: false
};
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
  const safeValue = redactValue(context.recordingPolicy, options.key ?? options.valueId, options.actualValue);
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
    substitutedData[symbol] = redactValue(context.recordingPolicy, valueId, options.substitutedValues.get(symbol) ?? value);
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
    finalResult: redactValue(context.recordingPolicy, finalValueId, options.finalResult),
    outputUnit: options.outputUnit
  };
  return context.collector.add({
    eventId: crypto.randomUUID(),
    traceId: context.traceId,
    executionId: context.executionId,
    parentExecutionId: context.parentExecutionId,
    stepId: options.stepId,
    sequence: context.collector.getEventCount(),
    timestamp: new Date().toISOString(),
    category: "calculation",
    type: "calculation.completed",
    status: "completed",
    data,
    values: [],
    lineage: []
  });
}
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
      timestamp: new Date().toISOString(),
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
      timestamp: new Date().toISOString(),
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
// ../../node_modules/.pnpm/@vetwo+units@1.0.0/node_modules/@vetwo/units/dist/index.js
var UnitEngineError = class extends Error {
  constructor(message) {
    super(message);
    this.name = new.target.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
};
var UnitMismatchError = class extends UnitEngineError {
  constructor(a, b) {
    super(`Unit mismatch: cannot combine "${a}" with "${b}" (different dimensions).`);
  }
};
var UnsupportedUnitError = class extends UnitEngineError {
  constructor(symbol) {
    super(`Unsupported or unknown unit: "${symbol}".`);
  }
};
var DimensionError = class extends UnitEngineError {
  constructor(expected, actual) {
    super(`Dimension error: expected "${expected}", got "${actual}".`);
  }
};
var ConversionError = class extends UnitEngineError {
  constructor(from, to, reason) {
    super(`Cannot convert "${from}" -> "${to}"${reason ? `: ${reason}` : ""}.`);
  }
};
var ImpossibleConversionError = class extends UnitEngineError {
  constructor(from, to) {
    super(`Impossible conversion: "${from}" and "${to}" do not share a dimension and no calculation rule bridges them.`);
  }
};
var RuleNotFoundError = class extends UnitEngineError {
  constructor(ruleKey) {
    super(`No calculation rule registered for "${ruleKey}".`);
  }
};
var InvalidDimensionError = class extends UnitEngineError {
  constructor(reason) {
    super(`Invalid dimension: ${reason}.`);
  }
};
var InvalidUnitError = class extends UnitEngineError {
  constructor(reason) {
    super(`Invalid unit: ${reason}.`);
  }
};
var DivisionByZeroError = class extends UnitEngineError {
  constructor(message) {
    super(message ?? "Division by zero: cannot divide a quantity by zero or a zero-valued quantity.");
  }
};
var MAX_ERROR_INPUT_ECHO = 200;
var InvalidUnitExpressionError = class extends UnitEngineError {
  expression;
  position;
  constructor(expression, reason, position) {
    const shown = expression.length > MAX_ERROR_INPUT_ECHO ? `${expression.slice(0, MAX_ERROR_INPUT_ECHO)}…` : expression;
    super(`Invalid unit expression "${shown}"${position !== undefined ? ` at position ${position}` : ""}: ${reason}.`);
    this.expression = expression;
    this.position = position;
  }
};
var InvalidAffineOperationError = class extends UnitEngineError {
  constructor(operation, reason) {
    super(`Invalid affine operation "${operation}": ${reason}.`);
  }
};
var UnsupportedTransformationError = class extends UnitEngineError {
  constructor(transformation, reason) {
    super(`Unsupported transformation "${transformation}"${reason ? `: ${reason}` : ""}.`);
  }
};
var ExpressionError = class extends UnitEngineError {
  constructor(message) {
    super(message);
  }
};
var UnknownVariableError = class extends UnitEngineError {
  variable;
  constructor(variable2) {
    super(`Unknown variable "${variable2}": no Quantity binding in the evaluation context.`);
    this.variable = variable2;
  }
};
var ExpressionLimitError = class extends UnitEngineError {
  constructor(message) {
    super(message);
  }
};
var IncompatibleQuantityKindError = class extends UnitEngineError {
  constructor(a, b, policy) {
    super(`Incompatible quantity kinds "${a ?? "unknown"}" and "${b ?? "unknown"}" under semantic policy "${policy}".`);
  }
};
var MissingSemanticContextError = class extends UnitEngineError {
  constructor(kind, what) {
    super(`Semantic conversion of kind "${kind}" requires explicit context (${what}), which was not provided.`);
  }
};
var UnsupportedSemanticConversionError = class extends UnitEngineError {
  constructor(from, to) {
    super(`No semantic conversion from kind "${from}" to kind "${to}".`);
  }
};
var DIMENSIONLESS = Object.freeze({});
var DIMENSION_ID_PATTERN = /^[A-Za-z][A-Za-z0-9_]*$/;
var DimensionRegistry = class {
  defs = /* @__PURE__ */ new Map;
  constructor(seed2 = defaultDimensionRegistry.list()) {
    for (const def of seed2)
      this.register(def.id, def.name);
  }
  register(id, name) {
    assertValidDimensionId(id);
    const existing = this.defs.get(id);
    if (existing !== undefined) {
      throw new InvalidDimensionError(`dimension id "${id}" is already registered as "${existing}"`);
    }
    if (typeof name !== "string" || name.trim().length === 0) {
      throw new InvalidDimensionError("dimension name must be a non-empty string");
    }
    this.defs.set(id, name.trim());
  }
  has(id) {
    return this.defs.has(id);
  }
  getName(id) {
    return this.defs.get(id) ?? "";
  }
  list() {
    return [...this.defs.entries()].map(([id, name]) => ({ id, name })).sort((a, b) => a.id.localeCompare(b.id));
  }
  normalize(vector) {
    const result = {};
    for (const id of Object.keys(vector)) {
      assertValidDimensionId(id);
      if (!this.defs.has(id)) {
        throw new InvalidDimensionError(`unregistered dimension id "${id}"`);
      }
      const exp = vector[id];
      if (!Number.isInteger(exp)) {
        throw new InvalidDimensionError(`exponent for "${id}" must be an integer, got ${String(exp)}`);
      }
      if (exp !== 0)
        result[id] = exp;
    }
    const frozen = Object.freeze(result);
    return internDimension(frozen);
  }
};
function assertValidDimensionId(id) {
  if (typeof id !== "string" || !DIMENSION_ID_PATTERN.test(id)) {
    throw new InvalidDimensionError(`"${String(id)}" is not a valid dimension id (expected /^[A-Za-z][A-Za-z0-9_]*$/)`);
  }
}
var defaultDimensionRegistry = new DimensionRegistry([]);
function seed(registry, id, name) {
  registry.register(id, name);
}
seed(defaultDimensionRegistry, "M", "Mass");
seed(defaultDimensionRegistry, "L", "Length");
seed(defaultDimensionRegistry, "T", "Time");
seed(defaultDimensionRegistry, "Temp", "Temperature");
seed(defaultDimensionRegistry, "Substance", "Amount of substance");
seed(defaultDimensionRegistry, "I", "Electric current");
seed(defaultDimensionRegistry, "J", "Luminous intensity");
seed(defaultDimensionRegistry, "E", "Energy");
seed(defaultDimensionRegistry, "C", "Currency");
seed(defaultDimensionRegistry, "N", "Count / biological activity");
seed(defaultDimensionRegistry, "Info", "Information");
function defineDimension(vector) {
  return defaultDimensionRegistry.normalize(vector);
}
function dimensionKey(dim) {
  const keys = Object.keys(dim).sort();
  if (keys.length === 0)
    return "1";
  let key = "";
  for (const k of keys)
    key += `${k}^${dim[k]}·`;
  return key.slice(0, -1);
}
function isDimensionless(dim) {
  return dimensionKey(dim) === "1";
}
function dimensionsEqual(a, b) {
  return dimensionKey(a) === dimensionKey(b);
}
var dimensionInternCache = /* @__PURE__ */ new Map;
var MAX_INTERN = 1000;
function internDimension(dim) {
  const key = dimensionKey(dim);
  const cached = dimensionInternCache.get(key);
  if (cached)
    return cached;
  if (dimensionInternCache.size >= MAX_INTERN) {
    const first = dimensionInternCache.keys().next().value;
    if (first)
      dimensionInternCache.delete(first);
  }
  dimensionInternCache.set(key, dim);
  return dim;
}
dimensionInternCache.set("1", DIMENSIONLESS);
function multiplyDim(a, b) {
  const result = { ...a };
  for (const k of Object.keys(b)) {
    const exp = (result[k] ?? 0) + (b[k] ?? 0);
    if (exp === 0)
      delete result[k];
    else
      result[k] = exp;
  }
  return internDimension(Object.freeze(result));
}
function divideDim(a, b) {
  const result = { ...a };
  for (const k of Object.keys(b)) {
    const exp = (result[k] ?? 0) - (b[k] ?? 0);
    if (exp === 0)
      delete result[k];
    else
      result[k] = exp;
  }
  return internDimension(Object.freeze(result));
}
function powDim(a, power2) {
  if (!Number.isInteger(power2)) {
    throw new InvalidDimensionError(`power must be an integer, got ${power2}`);
  }
  if (power2 === 0)
    return DIMENSIONLESS;
  const result = {};
  for (const k of Object.keys(a)) {
    const exp = (a[k] ?? 0) * power2;
    if (exp !== 0)
      result[k] = exp;
  }
  return internDimension(Object.freeze(result));
}
function rootDim(a, degree) {
  if (!Number.isInteger(degree) || degree <= 0) {
    throw new InvalidDimensionError(`root degree must be a positive integer, got ${degree}`);
  }
  const result = {};
  for (const k of Object.keys(a)) {
    const exp = a[k] ?? 0;
    if (exp % degree !== 0) {
      throw new DimensionError(dimensionKey(DIMENSIONLESS), `${dimensionKey(a)}^(1/${degree})`);
    }
    result[k] = exp / degree;
  }
  return internDimension(Object.freeze(result));
}
function seededDim(id) {
  return defaultDimensionRegistry.normalize({ [id]: 1 });
}
var Dim = Object.freeze({
  Dimensionless: DIMENSIONLESS,
  Mass: seededDim("M"),
  Length: seededDim("L"),
  Time: seededDim("T"),
  Temperature: seededDim("Temp"),
  Substance: seededDim("Substance"),
  Current: seededDim("I"),
  LuminousIntensity: seededDim("J"),
  Energy: seededDim("E"),
  Currency: seededDim("C"),
  Count: seededDim("N"),
  Information: seededDim("Info")
});
var NumericalError = class extends UnitEngineError {
  constructor(message) {
    super(message);
  }
};
var defaultNumericalPolicy = {
  requireFinite: false,
  allowNaN: true,
  allowInfinity: true,
  defaultAbsoluteTolerance: 1e-12,
  defaultRelativeTolerance: 1e-9,
  preserveNegativeZero: true
};
var activePolicy = { ...defaultNumericalPolicy };
function classifyNumber(value) {
  if (typeof value !== "number")
    return "non-number";
  if (Number.isNaN(value))
    return "nan";
  if (value === Infinity)
    return "infinity";
  if (value === -Infinity)
    return "neg-infinity";
  if (Object.is(value, -0))
    return "neg-zero";
  return "finite";
}
function assertValidQuantityValue(value, policy = activePolicy) {
  const kind = classifyNumber(value);
  if (kind === "non-number")
    throw new NumericalError(`Quantity value must be a number, got ${typeof value}`);
  if (kind === "nan" && !policy.allowNaN)
    throw new NumericalError("NaN quantity values are not allowed by current numerical policy");
  if ((kind === "infinity" || kind === "neg-infinity") && !policy.allowInfinity) {
    throw new NumericalError(`${kind === "infinity" ? "Infinity" : "-Infinity"} quantity values are not allowed by current numerical policy`);
  }
  if (policy.requireFinite && kind !== "finite" && kind !== "neg-zero") {
    throw new NumericalError(`Quantity value must be finite, got ${String(value)}`);
  }
}
function approxEqual(a, b, opts = {}) {
  if (Number.isNaN(a) || Number.isNaN(b))
    return false;
  if (!Number.isFinite(a) || !Number.isFinite(b))
    return a === b;
  const absTol = opts.absoluteTolerance ?? opts.epsilon ?? defaultNumericalPolicy.defaultAbsoluteTolerance;
  const relTol = opts.relativeTolerance ?? defaultNumericalPolicy.defaultRelativeTolerance;
  const diff = Math.abs(a - b);
  if (diff <= absTol)
    return true;
  const maxAbs = Math.max(Math.abs(a), Math.abs(b));
  return diff <= relTol * maxAbs;
}
function checkFiniteResult(value, context, policy = activePolicy) {
  const kind = classifyNumber(value);
  if (kind === "finite" || kind === "neg-zero")
    return;
  if ((kind === "infinity" || kind === "neg-infinity") && policy.allowInfinity)
    return;
  if (kind === "nan" && policy.allowNaN)
    return;
  throw new NumericalError(`${context} produced non-finite result ${String(value)}; overflow or invalid operation`);
}
function roundValue(value, decimals, mode = "half-up") {
  if (!Number.isInteger(decimals) || decimals < 0) {
    throw new NumericalError(`decimals must be a non-negative integer, got ${decimals}`);
  }
  const factor = 10 ** decimals;
  switch (mode) {
    case "half-up": {
      return Math.sign(value) * Math.round(Math.abs(value) * factor) / factor;
    }
    case "half-even": {
      const scaled = value * factor;
      const sign = Math.sign(scaled);
      const abs = Math.abs(scaled);
      const floor = Math.floor(abs);
      const frac = abs - floor;
      let rounded;
      if (frac < 0.5)
        rounded = floor;
      else if (frac > 0.5)
        rounded = floor + 1;
      else
        rounded = floor % 2 === 0 ? floor : floor + 1;
      return sign * rounded / factor;
    }
    case "floor":
      return Math.floor(value * factor) / factor;
    case "ceil":
      return Math.ceil(value * factor) / factor;
    case "trunc":
      return Math.trunc(value * factor) / factor;
    default:
      throw new NumericalError(`Unknown rounding mode "${mode}"`);
  }
}
function p(symbol, name, factor, aliases = []) {
  return Object.freeze({ symbol, name, factor, aliases: Object.freeze([...aliases]) });
}
var STANDARD_PREFIXES = Object.freeze([
  p("Q", "quetta", 1e30),
  p("R", "ronna", 1e27),
  p("Y", "yotta", 1e24),
  p("Z", "zetta", 1e21),
  p("E", "exa", 1000000000000000000),
  p("P", "peta", 1000000000000000),
  p("T", "tera", 1000000000000),
  p("G", "giga", 1e9),
  p("M", "mega", 1e6),
  p("k", "kilo", 1000),
  p("h", "hecto", 100),
  p("da", "deca", 10),
  p("d", "deci", 0.1),
  p("c", "centi", 0.01),
  p("m", "milli", 0.001),
  p("µ", "micro", 0.000001, ["u", "μ"]),
  p("n", "nano", 1e-9),
  p("p", "pico", 1e-12),
  p("f", "femto", 1e-15),
  p("a", "atto", 1e-18),
  p("z", "zepto", 1e-21),
  p("y", "yocto", 1e-24),
  p("r", "ronto", 1e-27),
  p("q", "quecto", 1e-30)
]);
var PrefixRegistrationError = class extends UnitEngineError {
  constructor(message) {
    super(message);
  }
};
var PrefixRegistry = class {
  prefixes = /* @__PURE__ */ new Map;
  aliasIndex = /* @__PURE__ */ new Map;
  sortedPrefixes = [];
  constructor(seed2 = STANDARD_PREFIXES) {
    for (const prefix of seed2)
      this.register(prefix);
  }
  register(prefix) {
    if (!prefix.symbol || typeof prefix.symbol !== "string" || prefix.symbol.trim().length === 0) {
      throw new PrefixRegistrationError("Prefix symbol must be a non-empty string");
    }
    if (!prefix.name || typeof prefix.name !== "string" || prefix.name.trim().length === 0) {
      throw new PrefixRegistrationError(`Prefix "${prefix.symbol}" name must be non-empty`);
    }
    if (!Number.isFinite(prefix.factor) || prefix.factor === 0) {
      throw new PrefixRegistrationError(`Prefix "${prefix.symbol}" factor must be a finite non-zero number, got ${prefix.factor}`);
    }
    if (this.prefixes.has(prefix.symbol)) {
      throw new PrefixRegistrationError(`Prefix symbol "${prefix.symbol}" is already registered. Use a different symbol or unregister first.`);
    }
    for (const alias of prefix.aliases) {
      const existing = this.aliasIndex.get(alias);
      if (existing !== undefined) {
        throw new PrefixRegistrationError(`Prefix alias "${alias}" is already registered for prefix "${existing}". Cannot use for "${prefix.symbol}".`);
      }
      if (this.prefixes.has(alias)) {
        throw new PrefixRegistrationError(`Prefix alias "${alias}" is already a canonical prefix symbol. Cannot register as alias for "${prefix.symbol}".`);
      }
    }
    const frozen = Object.freeze({
      ...prefix,
      aliases: Object.freeze([...prefix.aliases])
    });
    this.prefixes.set(frozen.symbol, frozen);
    for (const alias of frozen.aliases)
      this.aliasIndex.set(alias, frozen.symbol);
    this.rebuildSorted();
    return frozen;
  }
  has(symbol) {
    return this.prefixes.has(symbol) || this.aliasIndex.has(symbol);
  }
  get(symbol) {
    const direct = this.prefixes.get(symbol);
    if (direct)
      return direct;
    const canonical = this.aliasIndex.get(symbol);
    if (canonical) {
      const resolved = this.prefixes.get(canonical);
      if (resolved)
        return resolved;
    }
    throw new PrefixRegistrationError(`Unknown prefix "${symbol}"`);
  }
  resolve(symbol) {
    return this.get(symbol);
  }
  list() {
    return [...this.prefixes.values()];
  }
  listSortedByLength() {
    return this.sortedPrefixes;
  }
  get size() {
    return this.prefixes.size;
  }
  rebuildSorted() {
    this.sortedPrefixes = Object.freeze([...this.prefixes.values()].sort((a, b) => b.symbol.length - a.symbol.length));
  }
};
var defaultPrefixRegistry = new PrefixRegistry;
function makeUnit(opts) {
  if (!opts.symbol || typeof opts.symbol !== "string" || opts.symbol.trim().length === 0) {
    throw new InvalidUnitError("Unit symbol must be a non-empty string");
  }
  if (!opts.dimension || typeof opts.dimension !== "object") {
    throw new InvalidUnitError("Unit dimension is required");
  }
  const symbol = opts.symbol;
  const id = opts.id ?? symbol;
  const name = opts.name ?? opts.label ?? symbol;
  const aliases = Object.freeze([...opts.aliases ?? []]);
  let conversion;
  if (opts.conversion !== undefined) {
    validateConversionDef(opts.conversion);
    conversion = opts.conversion;
  } else if (opts.toBaseFactor !== undefined) {
    if (!Number.isFinite(opts.toBaseFactor) || opts.toBaseFactor === 0) {
      throw new InvalidUnitError(`toBaseFactor must be a finite non-zero number, got ${opts.toBaseFactor}`);
    }
    conversion = { kind: "linear", scale: opts.toBaseFactor };
  } else {
    conversion = { kind: "linear", scale: 1 };
  }
  const toBaseFactor = conversion.kind === "linear" || conversion.kind === "affine" ? conversion.scale : NaN;
  return Object.freeze({
    id,
    symbol,
    name,
    aliases,
    dimension: opts.dimension,
    conversion: Object.freeze({ ...conversion }),
    toBaseFactor,
    basis: opts.basis,
    label: opts.label,
    metadata: opts.metadata ? Object.freeze({ ...opts.metadata }) : undefined
  });
}
function validateConversionDef(conv) {
  if (conv.kind !== "linear" && conv.kind !== "affine" && conv.kind !== "logarithmic" && conv.kind !== "custom") {
    throw new InvalidUnitError(`Invalid conversion kind: ${conv.kind}`);
  }
  if (conv.kind === "logarithmic") {
    if (!Number.isFinite(conv.reference) || conv.reference === 0) {
      throw new InvalidUnitError(`Logarithmic conversion reference must be a finite non-zero number, got ${conv.reference}`);
    }
    if (!Number.isFinite(conv.factor) || conv.factor === 0) {
      throw new InvalidUnitError(`Logarithmic conversion factor must be a finite non-zero number, got ${conv.factor}`);
    }
    return;
  }
  if (conv.kind === "custom") {
    if (typeof conv.id !== "string" || conv.id.trim().length === 0) {
      throw new InvalidUnitError("Custom conversion id must be a non-empty string");
    }
    return;
  }
  if (!Number.isFinite(conv.scale) || conv.scale === 0) {
    throw new InvalidUnitError(`Conversion scale must be a finite non-zero number, got ${conv.scale}`);
  }
  if (conv.kind === "affine" && !Number.isFinite(conv.offset)) {
    throw new InvalidUnitError(`Conversion offset must be a finite number, got ${conv.offset}`);
  }
}
function isAffineUnit(u) {
  return u.conversion.kind === "affine" && u.conversion.offset !== 0;
}
function isAbsoluteTemperatureUnit(u) {
  return u.metadata?.kind === "temperature-absolute" || isAffineUnit(u);
}
var DIMENSIONLESS_UNIT = makeUnit({
  symbol: "1",
  name: "dimensionless",
  dimension: DIMENSIONLESS,
  toBaseFactor: 1,
  label: "dimensionless"
});
var M = Dim.Mass;
var T = Dim.Time;
var L = Dim.Length;
var Temp = Dim.Temperature;
var E = Dim.Energy;
var C = Dim.Currency;
var N = Dim.Count;
var R = Dim.Dimensionless;
var WATT_PER_BASE = 0.239006 / 1e6 / (1 / (24 * 60 * 60));
var ATOMIC_UNITS = Object.freeze([
  { symbol: "kg", dimension: M, toBaseFactor: 1, label: "kilogram" },
  {
    symbol: "g",
    dimension: M,
    toBaseFactor: 0.001,
    label: "gram",
    metadata: { prefixable: true, system: "SI" }
  },
  { symbol: "mg", dimension: M, toBaseFactor: 0.000001, label: "milligram" },
  { symbol: "µg", dimension: M, toBaseFactor: 1e-9, label: "microgram" },
  { symbol: "lb", dimension: M, toBaseFactor: 0.45359237, label: "pound" },
  { symbol: "day", dimension: T, toBaseFactor: 1, label: "day" },
  {
    symbol: "hour",
    dimension: T,
    toBaseFactor: 1 / 24,
    label: "hour",
    metadata: { system: "SI" },
    ...{ aliases: ["h"] }
  },
  { symbol: "min", dimension: T, toBaseFactor: 1 / (24 * 60), label: "minute" },
  {
    symbol: "s",
    dimension: T,
    toBaseFactor: 1 / (24 * 60 * 60),
    label: "second",
    metadata: { prefixable: true, system: "SI" }
  },
  {
    symbol: "yr",
    dimension: T,
    toBaseFactor: 365.25,
    label: "Julian year",
    metadata: {
      system: "general",
      category: "time",
      docs: "Julian year approximation (365.25 d exactly); not a civil-calendar year"
    }
  },
  {
    symbol: "m",
    dimension: L,
    toBaseFactor: 1,
    label: "meter",
    metadata: { prefixable: true, system: "SI" }
  },
  { symbol: "cm", dimension: L, toBaseFactor: 0.01, label: "centimeter" },
  { symbol: "mm", dimension: L, toBaseFactor: 0.001, label: "millimeter" },
  { symbol: "km", dimension: L, toBaseFactor: 1000, label: "kilometer" },
  { symbol: "ft", dimension: L, toBaseFactor: 0.3048, label: "foot" },
  { symbol: "in", dimension: L, toBaseFactor: 0.0254, label: "inch" },
  {
    symbol: "Hz",
    dimension: defineDimension({ T: -1 }),
    toBaseFactor: 86400,
    label: "hertz",
    metadata: { prefixable: true, system: "SI", kind: "frequency" }
  },
  {
    symbol: "W",
    dimension: defineDimension({ E: 1, T: -1 }),
    toBaseFactor: WATT_PER_BASE,
    label: "watt",
    metadata: { prefixable: true, system: "SI" }
  },
  {
    symbol: "K",
    dimension: Temp,
    toBaseFactor: 1,
    label: "kelvin",
    conversion: { kind: "linear", scale: 1 },
    metadata: { system: "SI", kind: "temperature-absolute" }
  },
  {
    symbol: "°C",
    dimension: Temp,
    toBaseFactor: 1,
    label: "degree Celsius",
    conversion: { kind: "affine", scale: 1, offset: 273.15 },
    metadata: { system: "SI", kind: "temperature-absolute" }
  },
  {
    symbol: "°F",
    dimension: Temp,
    toBaseFactor: 5 / 9,
    label: "degree Fahrenheit",
    conversion: { kind: "affine", scale: 5 / 9, offset: 255.37222222222223 },
    metadata: { system: "general", kind: "temperature-absolute" }
  },
  {
    symbol: "°R",
    dimension: Temp,
    toBaseFactor: 5 / 9,
    label: "degree Rankine",
    conversion: { kind: "linear", scale: 5 / 9 },
    metadata: { system: "general", kind: "temperature-absolute" }
  },
  { symbol: "Mcal", dimension: E, toBaseFactor: 1, label: "megacalorie" },
  { symbol: "Kcal", dimension: E, toBaseFactor: 0.001, label: "kilocalorie" },
  { symbol: "MJ", dimension: E, toBaseFactor: 0.239006, label: "megajoule" },
  { symbol: "kJ", dimension: E, toBaseFactor: 0.239006 / 1000, label: "kilojoule" },
  { symbol: "cur", dimension: C, toBaseFactor: 1, label: "currency unit" },
  { symbol: "IU", dimension: N, toBaseFactor: 1, label: "international unit" },
  { symbol: "fraction", dimension: R, toBaseFactor: 1, label: "fraction" },
  { symbol: "%", dimension: R, toBaseFactor: 0.01, label: "percent" },
  { symbol: "‰", dimension: R, toBaseFactor: 0.001, label: "per mille" },
  { symbol: "ppm", dimension: R, toBaseFactor: 0.000001, label: "parts per million" },
  { symbol: "ppb", dimension: R, toBaseFactor: 1e-9, label: "parts per billion" },
  { symbol: "ppt", dimension: R, toBaseFactor: 1e-12, label: "parts per trillion" }
]);
var UnitRegistrationError = class extends UnitEngineError {
  constructor(message) {
    super(message);
  }
};
var UnitRegistry = class _UnitRegistry {
  constructor(seed2 = ATOMIC_UNITS, prefixRegistry = defaultPrefixRegistry) {
    this.prefixRegistry = prefixRegistry;
    for (const def of seed2)
      this.registerAtomic(def);
  }
  prefixRegistry;
  units = /* @__PURE__ */ new Map;
  aliasIndex = /* @__PURE__ */ new Map;
  canonicalUnits = /* @__PURE__ */ new Map;
  prefixedCache = /* @__PURE__ */ new Map;
  _version = 0;
  get version() {
    return this._version;
  }
  registerAtomic(def, options) {
    if (def !== null && typeof def === "object" && (Object.prototype.hasOwnProperty.call(def, "__proto__") || Object.prototype.hasOwnProperty.call(def, "constructor") || Object.prototype.hasOwnProperty.call(def, "prototype"))) {
      throw new UnitRegistrationError("Unit definition contains forbidden prototype keys.");
    }
    const metadata = def.metadata;
    if (metadata !== null && typeof metadata === "object" && !Array.isArray(metadata) && (Object.prototype.hasOwnProperty.call(metadata, "__proto__") || Object.prototype.hasOwnProperty.call(metadata, "constructor") || Object.prototype.hasOwnProperty.call(metadata, "prototype"))) {
      throw new UnitRegistrationError("Unit definition metadata contains forbidden prototype keys.");
    }
    const aliases = options?.aliases ?? def.aliases;
    const unit = makeUnit({
      symbol: def.symbol,
      name: def.label,
      dimension: def.dimension,
      conversion: def.conversion,
      toBaseFactor: def.toBaseFactor,
      label: def.label,
      aliases,
      metadata: def.metadata
    });
    return this.register(unit);
  }
  register(unit) {
    const symbol = unit.symbol;
    const existing = this.units.get(symbol);
    if (existing !== undefined) {
      throw new UnitRegistrationError(`Unit "${symbol}" is already registered. Use a different symbol or unregister first.`);
    }
    for (const alias of unit.aliases) {
      const existingAlias = this.aliasIndex.get(alias);
      if (existingAlias !== undefined && existingAlias !== symbol) {
        throw new UnitRegistrationError(`Alias "${alias}" is already registered for unit "${existingAlias}". Cannot register it for "${symbol}".`);
      }
      const existingUnit = this.units.get(alias);
      if (existingUnit !== undefined) {
        throw new UnitRegistrationError(`Symbol "${alias}" is already registered as a unit. Cannot use it as an alias for "${symbol}".`);
      }
    }
    this.units.set(symbol, unit);
    for (const alias of unit.aliases) {
      this.aliasIndex.set(alias, symbol);
    }
    const dimKey = dimensionKey(unit.dimension);
    if (!this.canonicalUnits.has(dimKey)) {
      this.canonicalUnits.set(dimKey, unit);
    }
    this.prefixedCache.clear();
    this._version++;
    return unit;
  }
  unregister(symbol) {
    const unit = this.units.get(symbol);
    if (unit === undefined)
      return;
    this.units.delete(symbol);
    for (const alias of unit.aliases) {
      this.aliasIndex.delete(alias);
    }
    this.prefixedCache.clear();
    this._version++;
    const dimKey = dimensionKey(unit.dimension);
    if (this.canonicalUnits.get(dimKey)?.symbol === symbol) {
      this.canonicalUnits.delete(dimKey);
      for (const u of this.units.values()) {
        if (dimensionKey(u.dimension) === dimKey) {
          this.canonicalUnits.set(dimKey, u);
          break;
        }
      }
    }
    return unit;
  }
  has(symbol) {
    if (this.units.has(symbol) || this.aliasIndex.has(symbol))
      return true;
    return this.tryResolvePrefixed(symbol) !== undefined;
  }
  hasAtomic(symbol) {
    return this.has(symbol);
  }
  hasSymbol(symbol) {
    return this.units.has(symbol);
  }
  resolve(symbol) {
    const direct = this.units.get(symbol);
    if (direct !== undefined)
      return direct;
    const canonicalSymbol = this.aliasIndex.get(symbol);
    if (canonicalSymbol !== undefined) {
      const resolved = this.units.get(canonicalSymbol);
      if (resolved !== undefined)
        return resolved;
    }
    const cached = this.prefixedCache.get(symbol);
    if (cached !== undefined)
      return cached;
    const prefixed = this.tryResolvePrefixed(symbol);
    if (prefixed !== undefined) {
      this.prefixedCache.set(symbol, prefixed);
      return prefixed;
    }
    throw new UnsupportedUnitError(symbol);
  }
  tryResolvePrefixed(symbol) {
    for (const prefix of this.prefixRegistry.listSortedByLength()) {
      const possiblePrefixes = [prefix.symbol, ...prefix.aliases];
      for (const pSym of possiblePrefixes) {
        if (pSym.length === 0 || pSym.length >= symbol.length)
          continue;
        if (!symbol.startsWith(pSym))
          continue;
        const remainder = symbol.slice(pSym.length);
        if (remainder.length === 0)
          continue;
        const base = this.units.get(remainder) ?? (() => {
          const aliasTarget = this.aliasIndex.get(remainder);
          return aliasTarget ? this.units.get(aliasTarget) : undefined;
        })();
        if (!base)
          continue;
        if (base.metadata?.prefixable !== true)
          continue;
        if (base.conversion.kind !== "linear")
          continue;
        const newScale = prefix.factor * base.conversion.scale;
        if (!Number.isFinite(newScale) || newScale === 0)
          continue;
        const derivedMetadata = {
          system: base.metadata?.system ?? "SI",
          docs: `Derived: ${prefix.symbol} + ${base.symbol}`
        };
        if (base.metadata?.kind !== undefined)
          derivedMetadata.kind = base.metadata.kind;
        if (base.metadata?.category !== undefined)
          derivedMetadata.category = base.metadata.category;
        return makeUnit({
          symbol,
          name: `${prefix.name}${base.name.toLowerCase()}`,
          dimension: base.dimension,
          conversion: { kind: "linear", scale: newScale },
          label: `${prefix.name}${base.label ?? base.name}`.toLowerCase(),
          metadata: derivedMetadata
        });
      }
    }
    return;
  }
  get(symbol) {
    const unit = this.units.get(symbol);
    if (!unit)
      throw new UnsupportedUnitError(symbol);
    return unit;
  }
  getAtomic(symbol) {
    return this.resolve(symbol);
  }
  getCanonicalUnit(dimension) {
    return this.canonicalUnits.get(dimensionKey(dimension));
  }
  list() {
    return [...this.units.values()];
  }
  listAtomics() {
    return this.list();
  }
  get size() {
    return this.units.size;
  }
  snapshot() {
    const copy = new _UnitRegistry([], this.prefixRegistry);
    for (const unit of this.units.values()) {
      copy.register(unit);
    }
    return copy;
  }
};
var defaultUnitRegistry = new UnitRegistry;
function atomicFactor(symbol) {
  const def = ATOMIC_UNITS.find((d) => d.symbol === symbol);
  if (!def)
    throw new Error(`SI pack: expected atomic unit "${symbol}" in ATOMIC_UNITS`);
  return def.toBaseFactor;
}
var MJ_PER_MCAL = atomicFactor("MJ");
var JOULE_PER_MCAL = MJ_PER_MCAL / 1e6;
var SECOND_PER_DAY = atomicFactor("s");
var NEWTON_PER_BASE = 1 / SECOND_PER_DAY ** 2;
var WATT_PER_BASE2 = JOULE_PER_MCAL / SECOND_PER_DAY;
var VOLT_PER_BASE = WATT_PER_BASE2;
var WATTHOUR_PER_MCAL = 3600 * JOULE_PER_MCAL;
var SI_BASE_EXTRA_UNITS = Object.freeze([
  {
    symbol: "A",
    dimension: Dim.Current,
    toBaseFactor: 1,
    label: "ampere",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "electric current" }
  },
  {
    symbol: "mol",
    dimension: Dim.Substance,
    toBaseFactor: 1,
    label: "mole",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "amount of substance" }
  },
  {
    symbol: "cd",
    dimension: Dim.LuminousIntensity,
    toBaseFactor: 1,
    label: "candela",
    metadata: {
      system: "SI",
      standard: "SI",
      category: "luminous intensity",
      kind: "luminous-intensity"
    }
  },
  {
    symbol: "lm",
    dimension: Dim.LuminousIntensity,
    toBaseFactor: 1,
    label: "lumen",
    metadata: {
      system: "SI",
      standard: "SI",
      category: "luminous flux",
      kind: "luminous-flux"
    }
  },
  {
    symbol: "lx",
    dimension: defineDimension({ J: 1, L: -2 }),
    toBaseFactor: 1,
    label: "lux",
    metadata: { system: "SI", standard: "SI", category: "illuminance", kind: "illuminance" }
  }
]);
var SI_DERIVED_UNITS = Object.freeze([
  {
    symbol: "N",
    dimension: defineDimension({ M: 1, L: 1, T: -2 }),
    toBaseFactor: NEWTON_PER_BASE,
    label: "newton",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "force" }
  },
  {
    symbol: "Pa",
    dimension: defineDimension({ M: 1, L: -1, T: -2 }),
    toBaseFactor: NEWTON_PER_BASE,
    label: "pascal",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "pressure" }
  },
  {
    symbol: "J",
    dimension: Dim.Energy,
    toBaseFactor: JOULE_PER_MCAL,
    label: "joule",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "energy" }
  },
  {
    symbol: "Wh",
    dimension: Dim.Energy,
    toBaseFactor: WATTHOUR_PER_MCAL,
    label: "watt-hour",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "energy" }
  },
  {
    symbol: "V",
    dimension: defineDimension({ E: 1, T: -1, I: -1 }),
    toBaseFactor: VOLT_PER_BASE,
    label: "volt",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "voltage" }
  },
  {
    symbol: "Ω",
    dimension: defineDimension({ E: 1, T: -1, I: -2 }),
    toBaseFactor: VOLT_PER_BASE,
    label: "ohm",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "resistance" }
  },
  {
    symbol: "C",
    dimension: defineDimension({ I: 1, T: 1 }),
    toBaseFactor: SECOND_PER_DAY,
    label: "coulomb",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "charge" }
  },
  {
    symbol: "F",
    dimension: defineDimension({ E: -1, T: 2, I: 2 }),
    toBaseFactor: SECOND_PER_DAY / VOLT_PER_BASE,
    label: "farad",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "capacitance" }
  },
  {
    symbol: "Wb",
    dimension: defineDimension({ E: 1, I: -1 }),
    toBaseFactor: VOLT_PER_BASE * SECOND_PER_DAY,
    label: "weber",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "magnetic flux" }
  },
  {
    symbol: "T",
    dimension: defineDimension({ E: 1, I: -1, L: -2 }),
    toBaseFactor: VOLT_PER_BASE * SECOND_PER_DAY,
    label: "tesla",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "magnetic flux density" }
  },
  {
    symbol: "H",
    dimension: defineDimension({ E: 1, I: -2 }),
    toBaseFactor: VOLT_PER_BASE * SECOND_PER_DAY,
    label: "henry",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "inductance" }
  },
  {
    symbol: "S",
    dimension: defineDimension({ E: -1, T: 1, I: 2 }),
    toBaseFactor: 1 / VOLT_PER_BASE,
    label: "siemens",
    metadata: { prefixable: true, system: "SI", standard: "SI", category: "conductance" }
  }
]);
var SI_ACCEPTED_UNITS = Object.freeze([
  {
    symbol: "tonne",
    dimension: Dim.Mass,
    toBaseFactor: 1000,
    label: "tonne",
    metadata: { system: "SI", standard: "SI accepted", category: "mass" }
  },
  {
    symbol: "L",
    dimension: defineDimension({ L: 3 }),
    toBaseFactor: 0.001,
    label: "litre",
    metadata: { prefixable: true, system: "SI", standard: "SI accepted", category: "volume" }
  },
  {
    symbol: "nmi",
    dimension: Dim.Length,
    toBaseFactor: 1852,
    label: "nautical mile",
    metadata: { system: "SI", standard: "SI accepted", category: "length" }
  },
  {
    symbol: "ha",
    dimension: defineDimension({ L: 2 }),
    toBaseFactor: 1e4,
    label: "hectare",
    metadata: { system: "SI", standard: "SI accepted", category: "area" }
  }
]);
var SI_PACK = Object.freeze({
  name: "si",
  version: "1.0.0",
  displayName: "SI supplementary, derived and accepted units",
  description: "SI base units missing from core (A, mol, cd), derived units with special names (lm, lx, N, Pa, J, Wh, V, Ω, C, F, Wb, T, H, S) and BIPM-accepted units (tonne, litre, nautical mile, hectare). Apply explicitly via createRegistry({ packs: [SI_PACK] }).",
  units: Object.freeze([...SI_BASE_EXTRA_UNITS, ...SI_DERIVED_UNITS, ...SI_ACCEPTED_UNITS]),
  aliases: Object.freeze({
    ampere: "A",
    mole: "mol",
    candela: "cd",
    lumen: "lm",
    lux: "lx",
    newton: "N",
    pascal: "Pa",
    joule: "J",
    volt: "V",
    ohm: "Ω",
    coulomb: "C",
    farad: "F",
    weber: "Wb",
    tesla: "T",
    henry: "H",
    siemens: "S",
    litre: "L",
    liter: "L",
    nauticalmile: "nmi",
    hectare: "ha"
  }),
  metadata: Object.freeze({ standard: "SI", source: "SI Brochure (BIPM), 9th edition" })
});
var POUND_PER_KG = 0.45359237;
var OUNCE_PER_KG = POUND_PER_KG / 16;
var YARD_PER_M = 0.9144;
var MILE_PER_M = 1609.344;
var POUND_FORCE_NEWTONS = 4.4482216152605;
var DAY_SECONDS = 86400;
var LBF_PER_BASE = POUND_FORCE_NEWTONS * DAY_SECONDS * DAY_SECONDS;
var INCH_PER_M = 0.0254;
var PSI_PER_BASE = LBF_PER_BASE / (INCH_PER_M * INCH_PER_M);
var FOOT_PER_M = 0.3048;
var PSF_PER_BASE = LBF_PER_BASE / (FOOT_PER_M * FOOT_PER_M);
var MPH_PER_BASE = 0.44704 * DAY_SECONDS;
var KNOT_PER_BASE = 1852 * 24;
var IMPERIAL_GALLON_PER_M3 = 0.00454609;
var ACRE_PER_M2 = 4046.8564224;
var yardDef = {
  symbol: "yd",
  dimension: Dim.Length,
  toBaseFactor: YARD_PER_M,
  label: "yard",
  metadata: { system: "Imperial", standard: "1959 agreement", category: "length" }
};
var mileDef = {
  symbol: "mile",
  dimension: Dim.Length,
  toBaseFactor: MILE_PER_M,
  label: "mile",
  metadata: { system: "Imperial", standard: "1959 agreement", category: "length" }
};
var ounceDef = {
  symbol: "oz",
  dimension: Dim.Mass,
  toBaseFactor: OUNCE_PER_KG,
  label: "ounce",
  metadata: { system: "Imperial", standard: "1959 agreement", category: "mass" }
};
var mphDef = {
  symbol: "mph",
  dimension: defineDimension({ L: 1, T: -1 }),
  toBaseFactor: MPH_PER_BASE,
  label: "mile per hour",
  metadata: { system: "Imperial", category: "speed" }
};
var knotDef = {
  symbol: "knot",
  dimension: defineDimension({ L: 1, T: -1 }),
  toBaseFactor: KNOT_PER_BASE,
  label: "knot",
  metadata: { system: "Imperial", category: "speed" }
};
var lbfDef = {
  symbol: "lbf",
  dimension: defineDimension({ M: 1, L: 1, T: -2 }),
  toBaseFactor: LBF_PER_BASE,
  label: "pound-force",
  metadata: { system: "Imperial", category: "force" }
};
var psiDef = {
  symbol: "psi",
  dimension: defineDimension({ M: 1, L: -1, T: -2 }),
  toBaseFactor: PSI_PER_BASE,
  label: "pound per square inch",
  metadata: { system: "Imperial", category: "pressure" }
};
var psfDef = {
  symbol: "psf",
  dimension: defineDimension({ M: 1, L: -1, T: -2 }),
  toBaseFactor: PSF_PER_BASE,
  label: "pound per square foot",
  metadata: { system: "Imperial", category: "pressure" }
};
var imperialTonDef = {
  symbol: "ton",
  dimension: Dim.Mass,
  toBaseFactor: 2240 * POUND_PER_KG,
  label: "long ton",
  metadata: { system: "Imperial", category: "mass" }
};
var IMPERIAL_PACK = Object.freeze({
  name: "imperial",
  version: "1.0.0",
  displayName: "Imperial units",
  description: "Imperial length/mass/volume/area/speed/force/pressure units. Self-contained; shared 1959 definitions are exported for US reuse. Do not combine with the US customary pack in one registry (shared symbols collide by design).",
  units: Object.freeze([
    yardDef,
    mileDef,
    ounceDef,
    imperialTonDef,
    {
      symbol: "acre",
      dimension: defineDimension({ L: 2 }),
      toBaseFactor: ACRE_PER_M2,
      label: "acre",
      metadata: { system: "Imperial", category: "area" }
    },
    {
      symbol: "gal",
      dimension: defineDimension({ L: 3 }),
      toBaseFactor: IMPERIAL_GALLON_PER_M3,
      label: "imperial gallon",
      metadata: { system: "Imperial", category: "volume" }
    },
    {
      symbol: "qt",
      dimension: defineDimension({ L: 3 }),
      toBaseFactor: IMPERIAL_GALLON_PER_M3 / 4,
      label: "imperial quart",
      metadata: { system: "Imperial", category: "volume" }
    },
    {
      symbol: "pt",
      dimension: defineDimension({ L: 3 }),
      toBaseFactor: IMPERIAL_GALLON_PER_M3 / 8,
      label: "imperial pint",
      metadata: { system: "Imperial", category: "volume" }
    },
    {
      symbol: "floz",
      dimension: defineDimension({ L: 3 }),
      toBaseFactor: IMPERIAL_GALLON_PER_M3 / 160,
      label: "imperial fluid ounce",
      metadata: { system: "Imperial", category: "volume" }
    },
    mphDef,
    knotDef,
    lbfDef,
    psiDef,
    psfDef
  ]),
  aliases: Object.freeze({
    yard: "yd",
    ounce: "oz",
    gallon: "gal",
    quart: "qt",
    pint: "pt"
  }),
  metadata: Object.freeze({
    standard: "Imperial",
    source: "International Yard and Pound Agreement (1959); UK Weights and Measures Act"
  })
});
var US_GALLON_PER_M3 = 0.003785411784;
var SHORT_TON_PER_KG = 2000 * 0.45359237;
var US_CUSTOMARY_PACK = Object.freeze({
  name: "us-customary",
  version: "1.0.0",
  displayName: "US customary units",
  description: "US customary mass/volume units plus shared 1959 length/speed/force/pressure definitions reused from the Imperial pack. Self-contained: apply alone, not combined with the Imperial pack in one registry.",
  units: Object.freeze([
    yardDef,
    mileDef,
    ounceDef,
    mphDef,
    knotDef,
    lbfDef,
    psiDef,
    {
      symbol: "ton",
      dimension: Dim.Mass,
      toBaseFactor: SHORT_TON_PER_KG,
      label: "short ton",
      metadata: { system: "US", category: "mass" }
    },
    {
      symbol: "gal",
      dimension: defineDimension({ L: 3 }),
      toBaseFactor: US_GALLON_PER_M3,
      label: "US liquid gallon",
      metadata: { system: "US", category: "volume" }
    },
    {
      symbol: "qt",
      dimension: defineDimension({ L: 3 }),
      toBaseFactor: US_GALLON_PER_M3 / 4,
      label: "US liquid quart",
      metadata: { system: "US", category: "volume" }
    },
    {
      symbol: "pt",
      dimension: defineDimension({ L: 3 }),
      toBaseFactor: US_GALLON_PER_M3 / 8,
      label: "US liquid pint",
      metadata: { system: "US", category: "volume" }
    },
    {
      symbol: "cup",
      dimension: defineDimension({ L: 3 }),
      toBaseFactor: US_GALLON_PER_M3 / 16,
      label: "US cup",
      metadata: { system: "US", category: "volume" }
    },
    {
      symbol: "floz",
      dimension: defineDimension({ L: 3 }),
      toBaseFactor: US_GALLON_PER_M3 / 128,
      label: "US fluid ounce",
      metadata: { system: "US", category: "volume" }
    }
  ]),
  aliases: Object.freeze({
    gallon: "gal",
    quart: "qt",
    pint: "pt"
  }),
  metadata: Object.freeze({
    standard: "US customary",
    source: "US gallon defined as 231 cubic inches (exact)"
  })
});
var NEWTON_PER_BASE2 = 86400 * 86400;
var DYNE_PER_BASE = NEWTON_PER_BASE2 / 1e5;
var ERG_PER_MCAL = 0.239006 / 1e6 / 1e7;
var POISE_PER_BASE = 0.1 * NEWTON_PER_BASE2 * (1 / 86400);
var STOKES_PER_BASE = 0.0001 * 86400;
var CGS_PACK = Object.freeze({
  name: "cgs",
  version: "1.0.0",
  displayName: "CGS units",
  description: "Centimetre–gram–second derived units missing from core (dyne, erg). Base cm/g/s resolve via the core registry.",
  units: Object.freeze([
    {
      symbol: "dyn",
      dimension: defineDimension({ M: 1, L: 1, T: -2 }),
      toBaseFactor: DYNE_PER_BASE,
      label: "dyne",
      metadata: { system: "CGS", standard: "CGS", category: "force" }
    },
    {
      symbol: "erg",
      dimension: defineDimension({ E: 1 }),
      toBaseFactor: ERG_PER_MCAL,
      label: "erg",
      metadata: { system: "CGS", standard: "CGS", category: "energy" }
    },
    {
      symbol: "P",
      dimension: defineDimension({ M: 1, L: -1, T: -1 }),
      toBaseFactor: POISE_PER_BASE,
      label: "poise",
      metadata: { system: "CGS", standard: "CGS", category: "dynamic viscosity" }
    },
    {
      symbol: "St",
      dimension: defineDimension({ L: 2, T: -1 }),
      toBaseFactor: STOKES_PER_BASE,
      label: "stokes",
      metadata: { system: "CGS", standard: "CGS", category: "kinematic viscosity" }
    }
  ]),
  aliases: Object.freeze({
    dyne: "dyn"
  }),
  metadata: Object.freeze({ standard: "CGS", source: "CGS system of units" })
});
var NEWTON_PER_BASE3 = 86400 * 86400;
var BAR_PER_BASE = 1e5 * NEWTON_PER_BASE3;
var ATM_PER_BASE = 101325 * NEWTON_PER_BASE3;
var MMHG_PER_BASE = 133.322387415 * NEWTON_PER_BASE3;
var JOULE_PER_MCAL2 = 0.239006 / 1e6;
var CAL_PER_MCAL = 4.184 * JOULE_PER_MCAL2;
var BTU_PER_MCAL = 1055.05585262 * JOULE_PER_MCAL2;
var BTU_TH_PER_MCAL = 1054.35 * JOULE_PER_MCAL2;
var BTU_MEAN_PER_MCAL = 1055.87 * JOULE_PER_MCAL2;
var SECOND_PER_DAY2 = 1 / 86400;
var WATT_PER_BASE3 = JOULE_PER_MCAL2 / SECOND_PER_DAY2;
var HP_PER_WATT = 745.69987158227 * WATT_PER_BASE3;
var HP_METRIC_PER_WATT = 735.49875 * WATT_PER_BASE3;
var HP_ELECTRIC_PER_WATT = 746 * WATT_PER_BASE3;
var KGF_PER_BASE = 9.80665 * NEWTON_PER_BASE3;
var INHG_PER_BASE = 25.4 * MMHG_PER_BASE;
var SCIENTIFIC_PACK = Object.freeze({
  name: "scientific",
  version: "1.0.0",
  displayName: "General scientific units",
  description: "System-agnostic pressure (bar, atm, mmHg), energy (cal, BTU), power (hp) and time (week) units. No domain semantics.",
  units: Object.freeze([
    {
      symbol: "bar",
      dimension: defineDimension({ M: 1, L: -1, T: -2 }),
      toBaseFactor: BAR_PER_BASE,
      label: "bar",
      metadata: { prefixable: true, system: "general", category: "pressure" }
    },
    {
      symbol: "atm",
      dimension: defineDimension({ M: 1, L: -1, T: -2 }),
      toBaseFactor: ATM_PER_BASE,
      label: "standard atmosphere",
      metadata: { system: "general", category: "pressure" }
    },
    {
      symbol: "mmHg",
      dimension: defineDimension({ M: 1, L: -1, T: -2 }),
      toBaseFactor: MMHG_PER_BASE,
      label: "millimetre of mercury",
      metadata: { system: "general", category: "pressure" }
    },
    {
      symbol: "inHg",
      dimension: defineDimension({ M: 1, L: -1, T: -2 }),
      toBaseFactor: INHG_PER_BASE,
      label: "inch of mercury",
      metadata: { system: "general", category: "pressure" }
    },
    {
      symbol: "kgf",
      dimension: defineDimension({ M: 1, L: 1, T: -2 }),
      toBaseFactor: KGF_PER_BASE,
      label: "kilogram-force",
      metadata: { system: "general", category: "force" }
    },
    {
      symbol: "cal",
      dimension: Dim.Energy,
      toBaseFactor: CAL_PER_MCAL,
      label: "calorie",
      metadata: { prefixable: true, system: "general", category: "energy" }
    },
    {
      symbol: "BTU",
      dimension: Dim.Energy,
      toBaseFactor: BTU_PER_MCAL,
      label: "British thermal unit (International Steam Table)",
      metadata: { system: "general", category: "energy" }
    },
    {
      symbol: "BTU_th",
      dimension: Dim.Energy,
      toBaseFactor: BTU_TH_PER_MCAL,
      label: "British thermal unit (thermochemical)",
      metadata: { system: "general", category: "energy" }
    },
    {
      symbol: "BTU_mean",
      dimension: Dim.Energy,
      toBaseFactor: BTU_MEAN_PER_MCAL,
      label: "British thermal unit (mean, approximate)",
      metadata: { system: "general", category: "energy" }
    },
    {
      symbol: "hp",
      dimension: defineDimension({ E: 1, T: -1 }),
      toBaseFactor: HP_PER_WATT,
      label: "horsepower (mechanical)",
      metadata: { system: "general", category: "power" }
    },
    {
      symbol: "hp_metric",
      dimension: defineDimension({ E: 1, T: -1 }),
      toBaseFactor: HP_METRIC_PER_WATT,
      label: "metric horsepower (PS)",
      metadata: { system: "general", category: "power" }
    },
    {
      symbol: "hp_electric",
      dimension: defineDimension({ E: 1, T: -1 }),
      toBaseFactor: HP_ELECTRIC_PER_WATT,
      label: "electric horsepower",
      metadata: { system: "general", category: "power" }
    },
    {
      symbol: "week",
      dimension: Dim.Time,
      toBaseFactor: 7,
      label: "week",
      metadata: { system: "general", category: "time" }
    }
  ]),
  aliases: Object.freeze({
    atmosphere: "atm",
    calorie: "cal",
    BTU_IT: "BTU",
    horsepower: "hp"
  }),
  metadata: Object.freeze({
    standard: "general",
    source: "exact definitional values, see per-unit notes"
  })
});
var UnitSystemError = class extends UnitEngineError {
  constructor(message) {
    super(message);
  }
};
function assertValidName(name, kind) {
  if (!name || typeof name !== "string" || !/^[A-Za-z][A-Za-z0-9_-]*$/.test(name)) {
    throw new UnitSystemError(`${kind} name must be a valid identifier (e.g. "si", "imperial"), got "${String(name)}"`);
  }
}
function assertValidVersion(version) {
  if (!version || typeof version !== "string" || version.trim().length === 0) {
    throw new UnitSystemError(`Version must be a non-empty string, got "${String(version)}"`);
  }
}
function hasPollutionKeys(obj) {
  return Object.prototype.hasOwnProperty.call(obj, "__proto__") || Object.prototype.hasOwnProperty.call(obj, "constructor") || Object.prototype.hasOwnProperty.call(obj, "prototype");
}
var DIMENSION_ID_PATTERN2 = /^[A-Za-z][A-Za-z0-9_]*$/;
function assertValidDimensionVector(dim, owner) {
  if (!dim || typeof dim !== "object" || Array.isArray(dim)) {
    throw new UnitSystemError(`${owner} has an invalid dimension (must be a plain object)`);
  }
  const record = dim;
  if (hasPollutionKeys(record)) {
    throw new UnitSystemError(`${owner} dimension contains forbidden keys`);
  }
  for (const [id, exp] of Object.entries(record)) {
    if (!DIMENSION_ID_PATTERN2.test(id)) {
      throw new UnitSystemError(`${owner} has invalid dimension id "${id}"`);
    }
    if (typeof exp !== "number" || !Number.isInteger(exp)) {
      throw new UnitSystemError(`${owner} has non-integer exponent for "${id}"`);
    }
  }
}
function assertValidConversionDef(conversion, owner) {
  if (conversion === undefined)
    return;
  if (!conversion || typeof conversion !== "object" || Array.isArray(conversion)) {
    throw new UnitSystemError(`${owner} has an invalid conversion definition`);
  }
  const conv = conversion;
  if (hasPollutionKeys(conv)) {
    throw new UnitSystemError(`${owner} conversion contains forbidden keys`);
  }
  if (conv.kind !== "linear" && conv.kind !== "affine" && conv.kind !== "logarithmic" && conv.kind !== "custom") {
    throw new UnitSystemError(`${owner} has unknown conversion kind "${String(conv.kind)}"`);
  }
  if (conv.kind === "logarithmic") {
    if (typeof conv.reference !== "number" || !Number.isFinite(conv.reference) || conv.reference === 0) {
      throw new UnitSystemError(`${owner} logarithmic conversion needs a finite non-zero reference`);
    }
    if (typeof conv.factor !== "number" || !Number.isFinite(conv.factor) || conv.factor === 0) {
      throw new UnitSystemError(`${owner} logarithmic conversion needs a finite non-zero factor`);
    }
    return;
  }
  if (conv.kind === "custom") {
    if (typeof conv.id !== "string" || conv.id.trim().length === 0) {
      throw new UnitSystemError(`${owner} custom conversion needs a non-empty id`);
    }
    return;
  }
  if (typeof conv.scale !== "number" || !Number.isFinite(conv.scale) || conv.scale === 0) {
    throw new UnitSystemError(`${owner} has invalid conversion scale`);
  }
  if (conv.kind === "affine" && typeof conv.offset !== "number") {
    throw new UnitSystemError(`${owner} affine conversion needs a numeric offset`);
  }
  if (conv.kind === "affine" && !Number.isFinite(conv.offset)) {
    throw new UnitSystemError(`${owner} affine conversion needs a finite offset`);
  }
}
function assertDeclarativeMetadata(value, owner, depth = 0) {
  if (depth > 4)
    throw new UnitSystemError(`${owner} metadata is nested too deeply`);
  if (value === null || value === undefined)
    return;
  const t = typeof value;
  if (t === "function" || t === "symbol") {
    throw new UnitSystemError(`${owner} metadata must not contain executable values`);
  }
  if (t !== "object")
    return;
  if (Array.isArray(value)) {
    for (const item of value)
      assertDeclarativeMetadata(item, owner, depth + 1);
    return;
  }
  const record = value;
  if (hasPollutionKeys(record)) {
    throw new UnitSystemError(`${owner} metadata contains forbidden keys`);
  }
  for (const v of Object.values(record))
    assertDeclarativeMetadata(v, owner, depth + 1);
}
function assertValidUnitDef(def, owner) {
  if (!def || typeof def !== "object" || Array.isArray(def)) {
    throw new UnitSystemError(`${owner} has an invalid unit definition`);
  }
  if (hasPollutionKeys(def)) {
    throw new UnitSystemError(`${owner} unit contains forbidden keys`);
  }
  if (!def.symbol || typeof def.symbol !== "string") {
    throw new UnitSystemError(`${owner} has invalid unit symbol`);
  }
  if (typeof def.label !== "string" || def.label.trim().length === 0) {
    throw new UnitSystemError(`${owner} unit "${def.symbol}" needs a non-empty label`);
  }
  assertValidDimensionVector(def.dimension, `${owner} unit "${def.symbol}"`);
  assertValidConversionDef(def.conversion, `${owner} unit "${def.symbol}"`);
  if (typeof def.toBaseFactor !== "number" || !Number.isFinite(def.toBaseFactor) || def.toBaseFactor === 0) {
    throw new UnitSystemError(`${owner} unit "${def.symbol}" has invalid factor`);
  }
  if (def.metadata !== undefined) {
    assertDeclarativeMetadata(def.metadata, `${owner} unit "${def.symbol}" metadata`);
  }
}
function assertValidAliases(aliases, unitSymbols, owner) {
  if (aliases === undefined)
    return;
  if (!aliases || typeof aliases !== "object" || Array.isArray(aliases)) {
    throw new UnitSystemError(`${owner} aliases must be a plain object`);
  }
  const record = aliases;
  if (hasPollutionKeys(record)) {
    throw new UnitSystemError(`${owner} aliases contain forbidden keys`);
  }
  for (const [alias, target] of Object.entries(record)) {
    if (typeof alias !== "string" || alias.trim().length === 0) {
      throw new UnitSystemError(`${owner} has an invalid alias key`);
    }
    if (typeof target !== "string" || target.trim().length === 0) {
      throw new UnitSystemError(`${owner} alias "${alias}" has an invalid target`);
    }
    if (!unitSymbols.has(target)) {
      throw new UnitSystemError(`${owner} alias "${alias}" targets unknown unit "${target}" (aliases must reference units in the same pack)`);
    }
  }
}
function groupAliasesByTarget(aliases) {
  const grouped = /* @__PURE__ */ new Map;
  if (!aliases)
    return grouped;
  for (const [alias, target] of Object.entries(aliases)) {
    const list = grouped.get(target) ?? [];
    list.push(alias);
    grouped.set(target, list);
  }
  return grouped;
}
var UnitSystemRegistry = class {
  systems = /* @__PURE__ */ new Map;
  packs = /* @__PURE__ */ new Map;
  _version = 0;
  get version() {
    return this._version;
  }
  registerSystem(system) {
    assertValidName(system.name, "UnitSystem");
    assertValidVersion(system.version);
    if (!Array.isArray(system.units))
      throw new UnitSystemError(`UnitSystem "${system.name}" units must be an array`);
    if (hasPollutionKeys(system)) {
      throw new UnitSystemError(`UnitSystem "${system.name}" contains forbidden keys`);
    }
    if (this.systems.has(system.name)) {
      throw new UnitSystemError(`UnitSystem "${system.name}" is already registered`);
    }
    const symbols = new Set(system.units.map((u) => u?.symbol));
    for (const u of system.units) {
      assertValidUnitDef(u, `UnitSystem "${system.name}"`);
    }
    if (symbols.size !== system.units.length) {
      throw new UnitSystemError(`UnitSystem "${system.name}" contains duplicate unit symbols`);
    }
    assertValidAliases(system.aliases, symbols, `UnitSystem "${system.name}"`);
    if (system.metadata !== undefined) {
      assertDeclarativeMetadata(system.metadata, `UnitSystem "${system.name}" metadata`);
    }
    const frozen = Object.freeze({
      ...system,
      units: Object.freeze([...system.units]),
      aliases: system.aliases ? Object.freeze({ ...system.aliases }) : undefined,
      preferredUnits: system.preferredUnits ? Object.freeze({ ...system.preferredUnits }) : undefined,
      prefixes: system.prefixes ? Object.freeze([...system.prefixes]) : undefined,
      metadata: system.metadata ? Object.freeze({ ...system.metadata }) : undefined
    });
    this.systems.set(frozen.name, frozen);
    this._version++;
    return frozen;
  }
  unregisterSystem(name) {
    const removed = this.systems.get(name);
    if (removed === undefined)
      return;
    this.systems.delete(name);
    this._version++;
    return removed;
  }
  getSystem(name) {
    return this.systems.get(name);
  }
  hasSystem(name) {
    return this.systems.has(name);
  }
  listSystems() {
    return [...this.systems.values()];
  }
  getPreferredUnit(systemName, category) {
    const system = this.getSystem(systemName);
    if (!system)
      throw new UnitSystemError(`Unknown UnitSystem "${systemName}"`);
    return system.preferredUnits?.[category];
  }
  registerPack(pack) {
    assertValidName(pack.name, "UnitPack");
    assertValidVersion(pack.version);
    if (!Array.isArray(pack.units))
      throw new UnitSystemError(`UnitPack "${pack.name}" units must be an array`);
    if (hasPollutionKeys(pack)) {
      throw new UnitSystemError(`UnitPack "${pack.name}" contains forbidden keys`);
    }
    if (this.packs.has(pack.name)) {
      throw new UnitSystemError(`UnitPack "${pack.name}" is already registered`);
    }
    const symbols = new Set(pack.units.map((u) => u?.symbol));
    for (const u of pack.units) {
      assertValidUnitDef(u, `UnitPack "${pack.name}"`);
    }
    if (symbols.size !== pack.units.length) {
      throw new UnitSystemError(`UnitPack "${pack.name}" contains duplicate unit symbols`);
    }
    assertValidAliases(pack.aliases, symbols, `UnitPack "${pack.name}"`);
    if (pack.metadata !== undefined) {
      assertDeclarativeMetadata(pack.metadata, `UnitPack "${pack.name}" metadata`);
    }
    const frozen = Object.freeze({
      ...pack,
      units: Object.freeze([...pack.units]),
      aliases: pack.aliases ? Object.freeze({ ...pack.aliases }) : undefined,
      prefixes: pack.prefixes ? Object.freeze([...pack.prefixes]) : undefined,
      metadata: pack.metadata ? Object.freeze({ ...pack.metadata }) : undefined
    });
    this.packs.set(frozen.name, frozen);
    this._version++;
    return frozen;
  }
  unregisterPack(name) {
    const removed = this.packs.get(name);
    if (removed === undefined)
      return;
    this.packs.delete(name);
    this._version++;
    return removed;
  }
  getPack(name) {
    return this.packs.get(name);
  }
  hasPack(name) {
    return this.packs.has(name);
  }
  listPacks() {
    return [...this.packs.values()];
  }
  applySystemToRegistry(systemName, registry) {
    const system = this.getSystem(systemName);
    if (!system)
      throw new UnitSystemError(`Unknown UnitSystem "${systemName}"`);
    applyDefs(registry, system.units, system.aliases);
  }
  applyPackToRegistry(packName, registry) {
    const pack = this.getPack(packName);
    if (!pack)
      throw new UnitSystemError(`Unknown UnitPack "${packName}"`);
    applyDefs(registry, pack.units, pack.aliases);
  }
  resolveWithSystem(symbol, systemName, fallbackRegistry = new UnitRegistry(ATOMIC_UNITS)) {
    const system = this.getSystem(systemName);
    if (!system)
      throw new UnitSystemError(`Unknown UnitSystem "${systemName}"`);
    const temp = new UnitRegistry([]);
    applyDefsLenient(temp, system.units, system.aliases);
    for (const u of fallbackRegistry.list()) {
      if (!temp.has(u.symbol)) {
        try {
          temp.register(u);
        } catch {}
      }
    }
    return temp.resolve(symbol);
  }
};
function applyDefs(registry, units, aliases) {
  const grouped = groupAliasesByTarget(aliases);
  for (const def of units) {
    registry.registerAtomic(def, { aliases: grouped.get(def.symbol) });
  }
}
function applyDefsLenient(registry, units, aliases) {
  const grouped = groupAliasesByTarget(aliases);
  for (const def of units) {
    try {
      registry.registerAtomic(def, { aliases: grouped.get(def.symbol) });
    } catch {}
  }
}
var defaultUnitSystemRegistry = new UnitSystemRegistry;
var SI_SYSTEM = Object.freeze({
  name: "si",
  version: "1.0.0",
  displayName: "SI (International System of Units)",
  description: "SI base units (m, kg, s, A, K, mol, cd), derived units with special names (lm, lx, N, Pa, J, Wh) and BIPM-accepted units (tonne, litre, nautical mile). Energy units use the engine E dimension (see SI pack notes).",
  units: Object.freeze([...ATOMIC_UNITS, ...SI_PACK.units]),
  aliases: SI_PACK.aliases,
  preferredUnits: Object.freeze({
    mass: "kg",
    length: "m",
    time: "s",
    temperature: "K",
    energy: "Mcal",
    currency: "cur",
    count: "IU"
  }),
  metadata: Object.freeze({ standard: "SI", scope: "foundational" })
});
var IMPERIAL_SYSTEM = Object.freeze({
  name: "imperial",
  version: "1.0.0",
  displayName: "Imperial units",
  description: "Imperial length/mass/volume/area/speed/force/pressure units. Long ton and imperial gallon differ from US definitions — see collision policy.",
  units: IMPERIAL_PACK.units,
  aliases: IMPERIAL_PACK.aliases,
  preferredUnits: Object.freeze({ mass: "lb", length: "ft" }),
  metadata: Object.freeze({ standard: "Imperial", scope: "customary" })
});
var US_CUSTOMARY_SYSTEM = Object.freeze({
  name: "us-customary",
  version: "1.0.0",
  displayName: "US customary units",
  description: "US customary mass/volume units plus shared 1959 definitions. Short ton and US gallon differ from Imperial definitions.",
  units: US_CUSTOMARY_PACK.units,
  aliases: US_CUSTOMARY_PACK.aliases,
  preferredUnits: Object.freeze({ mass: "lb", length: "ft", volume: "gal" }),
  metadata: Object.freeze({ standard: "US customary", scope: "customary" })
});
var CGS_SYSTEM = Object.freeze({
  name: "cgs",
  version: "1.0.0",
  displayName: "CGS units",
  description: "Centimetre–gram–second derived units (dyne, erg); base cm/g/s resolve via core.",
  units: CGS_PACK.units,
  aliases: CGS_PACK.aliases,
  preferredUnits: Object.freeze({ mass: "g", length: "cm", time: "s" }),
  metadata: Object.freeze({ standard: "CGS", scope: "cgs" })
});
var SI_DERIVED_PACK = Object.freeze({
  name: "si-derived",
  version: "1.0.0",
  displayName: "SI derived units",
  description: "SI derived units with special names (newton, pascal, joule, watt-hour) with correct dimensions (M·L·T⁻², M·L⁻¹·T⁻², E).",
  units: SI_DERIVED_UNITS,
  aliases: Object.freeze({
    newton: "N",
    pascal: "Pa",
    joule: "J"
  }),
  metadata: Object.freeze({ standard: "SI", scope: "derived" })
});
for (const entry of [SI_SYSTEM, IMPERIAL_SYSTEM, US_CUSTOMARY_SYSTEM, CGS_SYSTEM]) {
  try {
    defaultUnitSystemRegistry.registerSystem(entry);
  } catch {}
}
for (const entry of [
  SI_PACK,
  SI_DERIVED_PACK,
  IMPERIAL_PACK,
  US_CUSTOMARY_PACK,
  CGS_PACK,
  SCIENTIFIC_PACK
]) {
  try {
    defaultUnitSystemRegistry.registerPack(entry);
  } catch {}
}
function createRegistry(options = {}) {
  const registry = new UnitRegistry(options.seed ?? ATOMIC_UNITS, options.prefixRegistry);
  for (const pack of options.packs ?? []) {
    if (!pack || typeof pack !== "object" || Array.isArray(pack)) {
      throw new UnitSystemError("createRegistry packs must be UnitPack objects");
    }
    if (hasPollutionKeys(pack)) {
      throw new UnitSystemError("createRegistry pack contains forbidden keys");
    }
    const symbols = new Set((pack.units ?? []).map((u) => u?.symbol));
    for (const u of pack.units ?? []) {
      assertValidUnitDef(u, `pack "${pack.name}"`);
    }
    if (symbols.size !== (pack.units ?? []).length) {
      throw new UnitSystemError(`pack "${pack.name}" contains duplicate unit symbols`);
    }
    assertValidAliases(pack.aliases, symbols, `pack "${pack.name}"`);
    applyDefs(registry, pack.units ?? [], pack.aliases);
  }
  for (const def of options.units ?? []) {
    registry.registerAtomic(def);
  }
  return registry;
}
function requireExecutableConversion(unit) {
  const kind = unit.conversion.kind;
  if (kind !== "linear" && kind !== "affine") {
    throw new UnsupportedTransformationError(`"${unit.symbol}" (${kind} conversion)`, "only linear/affine conversions are executable; logarithmic/custom units need an explicit context model");
  }
}
var MAX_PLAN_CACHE = 500;
var planCache = /* @__PURE__ */ new Map;
function planKey(from, to, registryVersion) {
  requireExecutableConversion(from);
  requireExecutableConversion(to);
  const fromOffset = from.conversion.kind === "affine" ? from.conversion.offset : 0;
  const toOffset = to.conversion.kind === "affine" ? to.conversion.offset : 0;
  return [
    `v${registryVersion ?? "*"}`,
    `${from.id}|${from.basis ?? ""}`,
    dimensionKey(from.dimension),
    from.conversion.kind,
    from.conversion.scale,
    fromOffset,
    "->",
    `${to.id}|${to.basis ?? ""}`,
    dimensionKey(to.dimension),
    to.conversion.kind,
    to.conversion.scale,
    toOffset
  ].join(":");
}
function isSameUnit(from, to) {
  if (from.id !== to.id || from.basis !== to.basis)
    return false;
  if (from.conversion.kind !== to.conversion.kind)
    return false;
  requireExecutableConversion(from);
  requireExecutableConversion(to);
  if (from.conversion.scale !== to.conversion.scale)
    return false;
  if (from.conversion.kind === "affine" && to.conversion.kind === "affine") {
    return from.conversion.offset === to.conversion.offset;
  }
  return true;
}
function cachePlan(key, plan) {
  if (planCache.size >= MAX_PLAN_CACHE) {
    const first = planCache.keys().next().value;
    if (first !== undefined)
      planCache.delete(first);
  }
  planCache.set(key, plan);
}
function linearScaleOf(unit) {
  requireExecutableConversion(unit);
  return unit.conversion.scale;
}
function getConversionPlan(from, to, registryVersion) {
  if (isSameUnit(from, to)) {
    return {
      sameUnit: true,
      fromKind: "linear",
      fromScale: 1,
      fromOffset: 0,
      toKind: "linear",
      toScale: 1,
      toOffset: 0
    };
  }
  if (!dimensionsEqual(from.dimension, to.dimension)) {
    throw new ImpossibleConversionError(from.symbol, to.symbol);
  }
  requireExecutableConversion(from);
  requireExecutableConversion(to);
  const key = planKey(from, to, registryVersion);
  const cached = planCache.get(key);
  if (cached)
    return cached;
  const plan = Object.freeze({
    sameUnit: false,
    fromKind: from.conversion.kind,
    fromScale: from.conversion.scale,
    fromOffset: from.conversion.kind === "affine" ? from.conversion.offset : 0,
    toKind: to.conversion.kind,
    toScale: to.conversion.scale,
    toOffset: to.conversion.kind === "affine" ? to.conversion.offset : 0
  });
  cachePlan(key, plan);
  return plan;
}
function convertWithPlan(value, plan) {
  if (plan.sameUnit)
    return value;
  const base = plan.fromKind === "linear" ? value * plan.fromScale : value * plan.fromScale + plan.fromOffset;
  return plan.toKind === "linear" ? base / plan.toScale : (base - plan.toOffset) / plan.toScale;
}
function convert(value, from, to) {
  if (from === to)
    return value;
  return convertWithPlan(value, getConversionPlan(from, to));
}
function toBase(value, unit) {
  const conv = unit.conversion;
  switch (conv.kind) {
    case "linear":
      return value * conv.scale;
    case "affine":
      return value * conv.scale + conv.offset;
    default:
      throw new UnsupportedTransformationError(`"${unit.symbol}" (${conv.kind} conversion)`, "toBase requires a linear/affine conversion");
  }
}
var SUPER_MAP = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
  "⁻": "-",
  "⁺": "+"
};
var SUPER_CHARS = new Set(Object.keys(SUPER_MAP));
var MUL_CHARS = /* @__PURE__ */ new Set(["*", "·", "⋅", "×"]);
var WHITESPACE_RE = /^\s$/;
function isDigit(ch) {
  return ch >= "0" && ch <= "9";
}
function isSuperscript(ch) {
  return SUPER_CHARS.has(ch);
}
function tokenize(input) {
  const tokens = [];
  let i = 0;
  const n = input.length;
  while (i < n) {
    const ch = input[i];
    if (WHITESPACE_RE.test(ch)) {
      i++;
      continue;
    }
    if (ch === "(") {
      tokens.push({ type: "LPAREN", value: "(", pos: i });
      i++;
      continue;
    }
    if (ch === ")") {
      tokens.push({ type: "RPAREN", value: ")", pos: i });
      i++;
      continue;
    }
    if (ch === "/") {
      tokens.push({ type: "DIV", value: "/", pos: i });
      i++;
      continue;
    }
    if (ch === "^") {
      tokens.push({ type: "POW", value: "^", pos: i });
      i++;
      continue;
    }
    if (MUL_CHARS.has(ch)) {
      tokens.push({ type: "MUL", value: ch, pos: i });
      i++;
      continue;
    }
    if (isSuperscript(ch)) {
      const start2 = i;
      let raw2 = "";
      while (i < n && isSuperscript(input[i])) {
        raw2 += input[i];
        i++;
      }
      tokens.push({ type: "SUPER", value: raw2, pos: start2 });
      continue;
    }
    if (isDigit(ch) || ch === "-" && i + 1 < n && isDigit(input[i + 1])) {
      const start2 = i;
      let raw2 = "";
      if (ch === "-") {
        raw2 += "-";
        i++;
      }
      while (i < n && isDigit(input[i])) {
        raw2 += input[i];
        i++;
      }
      if (i < n && input[i] === ".") {
        throw new InvalidUnitExpressionError(input, `decimal exponents are not supported (found "." at position ${i})`, i);
      }
      tokens.push({ type: "INT", value: raw2, pos: start2 });
      continue;
    }
    if (ch === ";" || ch === "," || ch === ":" || ch === "!" || ch === "&" || ch === "|" || ch === "\\") {
      throw new InvalidUnitExpressionError(input, `invalid character "${ch}" at position ${i}`, i);
    }
    const start = i;
    let raw = "";
    while (i < n) {
      const c = input[i];
      if (WHITESPACE_RE.test(c) || c === "(" || c === ")" || c === "/" || c === "^" || MUL_CHARS.has(c) || isSuperscript(c) || isDigit(c)) {
        break;
      }
      if (c === "." || c === ";" || c === "," || c === ":")
        break;
      raw += c;
      i++;
    }
    if (raw.length === 0) {
      throw new InvalidUnitExpressionError(input, `unexpected character "${ch}"`, i);
    }
    tokens.push({ type: "UNIT", value: raw, pos: start });
  }
  return tokens;
}
function superToInt(raw, input, pos) {
  let ascii = "";
  for (const ch of raw) {
    const mapped = SUPER_MAP[ch];
    if (mapped === undefined) {
      throw new InvalidUnitExpressionError(input, `invalid superscript character "${ch}"`, pos);
    }
    ascii += mapped;
  }
  const n = Number.parseInt(ascii, 10);
  if (!Number.isInteger(n)) {
    throw new InvalidUnitExpressionError(input, `superscript "${raw}" is not an integer`, pos);
  }
  return n;
}
function requireLinearOperands(a, b, rawExpr, op) {
  for (const u of [a, b]) {
    if (u.conversion.kind !== "linear") {
      throw new InvalidUnitExpressionError(rawExpr, `${op} requires linear units ("${u.symbol}" has a ${u.conversion.kind} conversion; logarithmic/custom units cannot be composed algebraically)`);
    }
  }
}
function multiplyUnits(a, b, rawExpr) {
  if (isAffineUnit(a) || isAffineUnit(b)) {
    throw new InvalidUnitExpressionError(rawExpr, `affine units (${a.symbol}, ${b.symbol}) cannot be multiplied`);
  }
  requireLinearOperands(a, b, rawExpr, "multiplication");
  const dimension = multiplyDim(a.dimension, b.dimension);
  const scale = linearScaleOf(a) * linearScaleOf(b);
  if (!Number.isFinite(scale) || scale === 0) {
    throw new InvalidUnitExpressionError(rawExpr, "multiplication produced non-finite scale");
  }
  return makeUnit({
    symbol: `${a.symbol}·${b.symbol}`,
    dimension: isDimensionless(dimension) ? DIMENSIONLESS : dimension,
    conversion: { kind: "linear", scale },
    label: `${a.label ?? a.symbol}·${b.label ?? b.symbol}`
  });
}
function divideUnits(a, b, rawExpr) {
  if (isAffineUnit(a) || isAffineUnit(b)) {
    throw new InvalidUnitExpressionError(rawExpr, `affine units (${a.symbol}, ${b.symbol}) cannot be divided`);
  }
  requireLinearOperands(a, b, rawExpr, "division");
  const dimension = divideDim(a.dimension, b.dimension);
  const scale = linearScaleOf(a) / linearScaleOf(b);
  if (!Number.isFinite(scale) || scale === 0) {
    throw new InvalidUnitExpressionError(rawExpr, "division produced non-finite scale");
  }
  const denominatorNeedsParens = /[*·×\s/]/.test(b.symbol) && !isFullyParenthesized(b.symbol);
  const bSymbol = denominatorNeedsParens ? `(${b.symbol})` : b.symbol;
  const bLabel = denominatorNeedsParens ? `(${b.label ?? b.symbol})` : b.label ?? b.symbol;
  return makeUnit({
    symbol: `${a.symbol}/${bSymbol}`,
    dimension: isDimensionless(dimension) ? DIMENSIONLESS : dimension,
    conversion: { kind: "linear", scale },
    label: `${a.label ?? a.symbol} per ${bLabel}`
  });
}
function isFullyParenthesized(symbol) {
  if (!symbol.startsWith("(") || !symbol.endsWith(")"))
    return false;
  let depth = 0;
  for (let i = 0;i < symbol.length; i++) {
    if (symbol[i] === "(")
      depth++;
    else if (symbol[i] === ")") {
      depth--;
      if (depth === 0 && i !== symbol.length - 1)
        return false;
    }
  }
  return depth === 0;
}
function parenthesizeComposite(symbol) {
  if (!/[*·/×^()\s]/.test(symbol))
    return symbol;
  if (isFullyParenthesized(symbol))
    return symbol;
  return `(${symbol})`;
}
function powUnit(base, exponent, rawExpr) {
  if (!Number.isInteger(exponent)) {
    throw new InvalidUnitExpressionError(rawExpr, `exponent must be an integer, got ${exponent}`);
  }
  if (isAffineUnit(base)) {
    if (exponent !== 1) {
      throw new InvalidUnitExpressionError(rawExpr, `affine unit "${base.symbol}" cannot be raised to power ${exponent}`);
    }
    return base;
  }
  if (exponent === 0) {
    return makeUnit({
      symbol: "1",
      dimension: DIMENSIONLESS,
      conversion: { kind: "linear", scale: 1 },
      label: "dimensionless"
    });
  }
  if (exponent === 1)
    return base;
  if (base.conversion.kind !== "linear") {
    throw new InvalidUnitExpressionError(rawExpr, `power requires a linear unit ("${base.symbol}" has a ${base.conversion.kind} conversion)`);
  }
  const dimension = powDim(base.dimension, exponent);
  const scale = Math.pow(linearScaleOf(base), exponent);
  if (!Number.isFinite(scale) || scale === 0) {
    throw new InvalidUnitExpressionError(rawExpr, `power produced non-finite scale for exponent ${exponent}`);
  }
  const baseSymbol = parenthesizeComposite(base.symbol);
  const baseLabel = parenthesizeComposite(base.label ?? base.symbol);
  return makeUnit({
    symbol: `${baseSymbol}^${exponent}`,
    dimension,
    conversion: { kind: "linear", scale },
    label: `${baseLabel}^${exponent}`
  });
}
function extractBasis(raw) {
  const dmMatch = raw.match(/^(.*)\s+DM$/);
  if (dmMatch?.[1] !== undefined)
    return { core: dmMatch[1].trim(), basis: "DM" };
  const asFedMatch = raw.match(/^(.*)\s+asFed$/);
  if (asFedMatch?.[1] !== undefined)
    return { core: asFedMatch[1].trim(), basis: "asFed" };
  return { core: raw, basis: undefined };
}
function parseTokens(tokens, input, registry, strict) {
  let pos = 0;
  function peek() {
    return tokens[pos];
  }
  function consume() {
    const t = tokens[pos];
    if (!t)
      throw new InvalidUnitExpressionError(input, "unexpected end of expression", input.length);
    pos++;
    return t;
  }
  function parseFactor(depth) {
    if (depth > MAX_NESTING_DEPTH) {
      throw new InvalidUnitExpressionError(input, `parenthesis nesting exceeds maximum depth ${MAX_NESTING_DEPTH}`);
    }
    const t = peek();
    if (!t) {
      throw new InvalidUnitExpressionError(input, "unexpected end, expected unit or '('", input.length);
    }
    if (t.type === "LPAREN") {
      consume();
      const inner = parseExpression(depth + 1);
      const next = peek();
      if (!next || next.type !== "RPAREN") {
        throw new InvalidUnitExpressionError(input, `expected ")" to close "(" at position ${t.pos}`, t.pos);
      }
      consume();
      return inner;
    }
    if (t.type === "UNIT") {
      consume();
      let unit;
      try {
        unit = registry.resolve(t.value);
      } catch (e) {
        if (e instanceof UnsupportedUnitError) {
          throw e;
        }
        throw e;
      }
      return unit;
    }
    if (t.type === "INT" && t.value === "1") {
      consume();
      return makeUnit({
        symbol: "1",
        dimension: DIMENSIONLESS,
        toBaseFactor: 1,
        label: "dimensionless"
      });
    }
    throw new InvalidUnitExpressionError(input, `expected unit or "(" but found "${t.value}" at position ${t.pos}`, t.pos);
  }
  function parseExponentTail(base) {
    const next = peek();
    if (!next)
      return base;
    if (next.type === "POW") {
      consume();
      const afterPow = peek();
      if (!afterPow) {
        throw new InvalidUnitExpressionError(input, 'expected integer after "^"', next.pos);
      }
      if (afterPow.type === "INT") {
        const intTok = consume();
        const exp = Number.parseInt(intTok.value, 10);
        if (!Number.isInteger(exp)) {
          throw new InvalidUnitExpressionError(input, `exponent "${intTok.value}" is not an integer`, intTok.pos);
        }
        return powUnit(base, exp, input);
      }
      if (afterPow.type === "SUPER") {
        const superTok = consume();
        const exp = superToInt(superTok.value, input, superTok.pos);
        return powUnit(base, exp, input);
      }
      throw new InvalidUnitExpressionError(input, `expected integer or superscript after "^" but found "${afterPow.value}"`, afterPow.pos);
    }
    if (next.type === "SUPER") {
      const superTok = consume();
      const exp = superToInt(superTok.value, input, superTok.pos);
      return powUnit(base, exp, input);
    }
    if (next.type === "INT") {
      if (strict) {
        throw new InvalidUnitExpressionError(input, `strict mode requires "^" for exponents (found "${next.value}" at position ${next.pos})`, next.pos);
      }
      const intTok = consume();
      const exp = Number.parseInt(intTok.value, 10);
      if (!Number.isInteger(exp)) {
        throw new InvalidUnitExpressionError(input, `exponent "${intTok.value}" is not an integer`, intTok.pos);
      }
      return powUnit(base, exp, input);
    }
    return base;
  }
  function parseTerm(depth) {
    let left = parseFactor(depth);
    left = parseExponentTail(left);
    return left;
  }
  function parseExpression(depth) {
    if (tokens.length === 0) {
      throw new InvalidUnitExpressionError(input, "empty unit expression", 0);
    }
    let left = parseTerm(depth);
    while (true) {
      const next = peek();
      if (!next)
        break;
      if (next.type === "DIV") {
        consume();
        const right = parseTerm(depth);
        left = divideUnits(left, right, input);
        continue;
      }
      if (next.type === "MUL") {
        consume();
        const right = parseTerm(depth);
        left = multiplyUnits(left, right, input);
        continue;
      }
      if (next.type === "UNIT" || next.type === "LPAREN") {
        if (strict) {
          throw new InvalidUnitExpressionError(input, `strict mode requires explicit operators ("*", "/", "·") between units (found "${next.value}" at position ${next.pos})`, next.pos);
        }
        const right = parseTerm(depth);
        left = multiplyUnits(left, right, input);
        continue;
      }
      if (next.type === "RPAREN") {
        break;
      }
      if (next.type === "POW" || next.type === "INT" || next.type === "SUPER") {
        throw new InvalidUnitExpressionError(input, `unexpected token "${next.value}" at position ${next.pos}`, next.pos);
      }
      break;
    }
    return left;
  }
  const result = parseExpression(0);
  if (pos < tokens.length) {
    const leftover = tokens[pos];
    throw new InvalidUnitExpressionError(input, `unexpected token "${leftover.value}" at position ${leftover.pos}`, leftover.pos);
  }
  return result;
}
var MAX_CACHE_SIZE = 500;
var MAX_UNIT_EXPRESSION_LENGTH = 4096;
var MAX_NESTING_DEPTH = 100;
var parseCaches = /* @__PURE__ */ new WeakMap;
function cacheFor(registry) {
  let cache = parseCaches.get(registry);
  if (!cache) {
    cache = /* @__PURE__ */ new Map;
    parseCaches.set(registry, cache);
  }
  return cache;
}
function cacheKeyFor(registry, trimmed) {
  return `${registry.version}::${trimmed}`;
}
function cacheSet(cache, key, unit) {
  if (cache.size >= MAX_CACHE_SIZE) {
    const firstKey = cache.keys().next().value;
    if (firstKey)
      cache.delete(firstKey);
  }
  cache.set(key, unit);
}
var SIMPLE_IDENTIFIER_RE = /^[^\s()/^*.·⋅×0-9⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺.;,:!&|\\-]+$/u;
function attachBasis(unit, basis) {
  if (!basis)
    return unit;
  return makeUnit({
    ...unit,
    basis
  });
}
function parseUnit(input, registry = defaultUnitRegistry, opts = {}) {
  if (typeof input !== "string") {
    throw new InvalidUnitExpressionError(String(input), "unit expression must be a string");
  }
  const trimmed = input.normalize("NFC").trim();
  if (trimmed.length === 0) {
    throw new InvalidUnitExpressionError(input, "empty unit expression");
  }
  if (trimmed.length > MAX_UNIT_EXPRESSION_LENGTH) {
    throw new InvalidUnitExpressionError(input, `unit expression exceeds maximum length ${MAX_UNIT_EXPRESSION_LENGTH}`);
  }
  const strict = opts.strict ?? false;
  const cache = cacheFor(registry);
  const key = `${cacheKeyFor(registry, trimmed)}::${strict ? "strict" : "lenient"}`;
  const cached = cache.get(key);
  if (cached)
    return cached;
  const { core, basis } = extractBasis(trimmed);
  if (SIMPLE_IDENTIFIER_RE.test(core)) {
    try {
      const unit2 = attachBasis(registry.resolve(core), basis);
      cacheSet(cache, key, unit2);
      return unit2;
    } catch (e) {
      if (e instanceof UnsupportedUnitError)
        ;
      else {
        throw e;
      }
    }
  }
  const rawCore = core;
  let unit;
  try {
    const tokens = tokenize(rawCore);
    if (tokens.length === 0) {
      throw new InvalidUnitExpressionError(input, "empty unit expression after basis extraction");
    }
    const first = tokens[0];
    const last = tokens[tokens.length - 1];
    if (first && (first.type === "DIV" || first.type === "MUL")) {
      throw new InvalidUnitExpressionError(input, `expression cannot start with "${first.value}"`, first.pos);
    }
    if (last && (last.type === "DIV" || last.type === "MUL" || last.type === "POW")) {
      throw new InvalidUnitExpressionError(input, `expression cannot end with "${last.value}"`, last.pos);
    }
    for (let i = 0;i < tokens.length - 1; i++) {
      const a = tokens[i];
      const b = tokens[i + 1];
      if (a.type === "DIV" && b.type === "DIV" || a.type === "MUL" && b.type === "MUL") {
        throw new InvalidUnitExpressionError(input, `consecutive operators "${a.value}${b.value}"`, b.pos);
      }
      if (a.type === "POW" && b.type === "POW") {
        throw new InvalidUnitExpressionError(input, `consecutive "^" operators`, b.pos);
      }
    }
    unit = parseTokens(tokens, rawCore, registry, strict);
  } catch (e) {
    if (e instanceof InvalidUnitExpressionError || e instanceof UnsupportedUnitError)
      throw e;
    throw new InvalidUnitExpressionError(input, e.message);
  }
  unit = attachBasis(unit, basis);
  cacheSet(cache, key, unit);
  return unit;
}
var POLICY_PATTERN = /^(dimensional-only|semantic-aware|strict-semantic)$/;
function isSemanticPolicy(value) {
  return typeof value === "string" && POLICY_PATTERN.test(value);
}
var KIND_ID_PATTERN = /^[a-z][a-z0-9-]*$/;
function assertDeclarative(value, owner, depth = 0) {
  if (depth > 4)
    throw new UnitEngineError(`${owner} metadata is nested too deeply`);
  if (value === null || value === undefined)
    return;
  const t = typeof value;
  if (t === "function" || t === "symbol") {
    throw new UnitEngineError(`${owner} metadata must not contain executable values`);
  }
  if (t !== "object")
    return;
  if (Array.isArray(value)) {
    for (const item of value)
      assertDeclarative(item, owner, depth + 1);
    return;
  }
  const record = value;
  if (Object.prototype.hasOwnProperty.call(record, "__proto__") || Object.prototype.hasOwnProperty.call(record, "constructor") || Object.prototype.hasOwnProperty.call(record, "prototype")) {
    throw new UnitEngineError(`${owner} metadata contains forbidden keys`);
  }
  for (const v of Object.values(record))
    assertDeclarative(v, owner, depth + 1);
}
var QuantityKindRegistry = class _QuantityKindRegistry {
  kinds = /* @__PURE__ */ new Map;
  constructor(seed2 = defaultSeedKinds()) {
    for (const kind of seed2)
      this.register(kind);
  }
  register(kind) {
    if (!kind || typeof kind !== "object" || Array.isArray(kind)) {
      throw new UnitEngineError("Quantity kind must be a plain object");
    }
    const record = kind;
    if (Object.prototype.hasOwnProperty.call(record, "__proto__") || Object.prototype.hasOwnProperty.call(record, "constructor") || Object.prototype.hasOwnProperty.call(record, "prototype")) {
      throw new UnitEngineError("Quantity kind contains forbidden keys");
    }
    if (typeof kind.id !== "string" || !KIND_ID_PATTERN.test(kind.id)) {
      throw new UnitEngineError(`Quantity kind id must match /^[a-z][a-z0-9-]*$/, got "${String(kind.id)}"`);
    }
    if (this.kinds.has(kind.id)) {
      throw new UnitEngineError(`Quantity kind "${kind.id}" is already registered`);
    }
    if (typeof kind.name !== "string" || kind.name.trim().length === 0) {
      throw new UnitEngineError(`Quantity kind "${kind.id}" needs a non-empty name`);
    }
    if (!kind.dimension || typeof kind.dimension !== "object" || Array.isArray(kind.dimension)) {
      throw new UnitEngineError(`Quantity kind "${kind.id}" needs a dimension vector`);
    }
    if (kind.compatibleKinds !== undefined) {
      if (!Array.isArray(kind.compatibleKinds) || kind.compatibleKinds.some((c) => typeof c !== "string")) {
        throw new UnitEngineError(`Quantity kind "${kind.id}" compatibleKinds must be an array of kind-id strings`);
      }
      if (kind.compatibleKinds.includes(kind.id)) {
        throw new UnitEngineError(`Quantity kind "${kind.id}" cannot list itself as compatible`);
      }
    }
    assertDeclarative(kind.metadata, `Quantity kind "${kind.id}"`);
    this.kinds.set(kind.id, Object.freeze({
      ...kind,
      dimension: Object.freeze({ ...kind.dimension }),
      compatibleKinds: kind.compatibleKinds === undefined ? undefined : Object.freeze([...kind.compatibleKinds])
    }));
  }
  has(id) {
    return this.kinds.has(id);
  }
  require(id) {
    const kind = this.kinds.get(id);
    if (!kind)
      throw new UnitEngineError(`Unknown quantity kind "${id}"`);
    return kind;
  }
  list() {
    return [...this.kinds.values()].sort((a, b) => a.id.localeCompare(b.id));
  }
  snapshot() {
    const snap = new _QuantityKindRegistry([]);
    for (const [id, kind] of this.kinds)
      snap.kinds.set(id, kind);
    return snap;
  }
};
function defaultSeedKinds() {
  const dimensionless = defineDimension({});
  return [
    {
      id: "angle",
      name: "Plane angle",
      dimension: dimensionless,
      description: "Plane angle (rad, deg, rev). Dimensionless per SI; kind-gated for trig."
    },
    {
      id: "solid-angle",
      name: "Solid angle",
      dimension: dimensionless,
      description: "Solid angle (sr). Dimensionless per SI; distinct kind from plane angle."
    },
    {
      id: "frequency",
      name: "Frequency",
      dimension: defineDimension({ T: -1 }),
      description: "Periodic-event rate (Hz). Same dimension as activity, different kind."
    },
    {
      id: "activity",
      name: "Radioactivity",
      dimension: defineDimension({ T: -1 }),
      description: "Nuclear decay rate (Bq, Ci). Same dimension as frequency, different kind."
    },
    {
      id: "absorbed-dose",
      name: "Absorbed dose",
      dimension: defineDimension({ E: 1, M: -1 }),
      description: "Energy deposited per mass (Gy, rd). Same dimension vector as equivalent dose."
    },
    {
      id: "equivalent-dose",
      name: "Equivalent dose",
      dimension: defineDimension({ E: 1, M: -1 }),
      description: "Biologically weighted dose (Sv, rem). Same dimension vector as absorbed dose."
    },
    {
      id: "temperature-absolute",
      name: "Absolute temperature",
      dimension: defineDimension({ Temp: 1 }),
      description: "Thermodynamic temperature on an absolute scale (K, °C, °F, °R)."
    },
    {
      id: "temperature-difference",
      name: "Temperature difference",
      dimension: defineDimension({ Temp: 1 }),
      description: "Temperature interval (ΔK = Δ°C). Same dimension as absolute; intervals and absolutes must not mix silently."
    },
    {
      id: "luminous-intensity",
      name: "Luminous intensity",
      dimension: defineDimension({ J: 1 }),
      description: "Photometric base quantity (cd)."
    },
    {
      id: "luminous-flux",
      name: "Luminous flux",
      dimension: defineDimension({ J: 1 }),
      description: "Photometric flux (lm = cd·sr). Same dimension as intensity, different kind."
    },
    {
      id: "illuminance",
      name: "Illuminance",
      dimension: defineDimension({ J: 1, L: -2 }),
      description: "Flux per area (lx)."
    },
    {
      id: "information",
      name: "Digital information",
      dimension: defineDimension({ Info: 1 }),
      description: "Digital information (bit, byte). Dedicated dimension, not a pure ratio."
    }
  ];
}
var defaultQuantityKindRegistry = new QuantityKindRegistry;
function areKindsCompatible(a, b, policy, registry = defaultQuantityKindRegistry) {
  if (!isSemanticPolicy(policy)) {
    throw new UnitEngineError(`Unknown semantic policy "${String(policy)}"`);
  }
  if (policy === "dimensional-only")
    return true;
  if (a === b)
    return true;
  if (policy === "strict-semantic")
    return false;
  if (a === undefined || b === undefined)
    return true;
  const aDef = registry.has(a) ? registry.require(a) : undefined;
  const bDef = registry.has(b) ? registry.require(b) : undefined;
  if (aDef?.compatibleKinds?.includes(b))
    return true;
  if (bDef?.compatibleKinds?.includes(a))
    return true;
  return false;
}
function assertSemanticCompatible(a, b, policy, registry = defaultQuantityKindRegistry) {
  if (!areKindsCompatible(a, b, policy, registry)) {
    throw new IncompatibleQuantityKindError(a, b, policy);
  }
}
function assertSemanticConvertible(fromKind, toKind, opts = {}) {
  const policy = opts.policy ?? "semantic-aware";
  const registry = opts.registry ?? defaultQuantityKindRegistry;
  if (policy === "dimensional-only")
    return;
  if (!areKindsCompatible(fromKind, toKind, policy, registry)) {
    throw new UnsupportedSemanticConversionError(fromKind ?? "unknown", toKind ?? "unknown");
  }
  for (const kindId of [fromKind, toKind]) {
    if (kindId === undefined)
      continue;
    const def = registry.has(kindId) ? registry.require(kindId) : undefined;
    if (def?.requiresContext === true && opts.context === undefined) {
      throw new MissingSemanticContextError(kindId, "caller-provided reference/standard");
    }
  }
}
var Quantity = class _Quantity {
  value;
  unit;
  get dimension() {
    return this.unit.dimension;
  }
  get kind() {
    return this.unit.metadata?.kind;
  }
  constructor(value, unit) {
    assertValidQuantityValue(value);
    this.value = value;
    this.unit = unit;
    Object.freeze(this);
  }
  static of(value, unitSymbol, registry = defaultUnitRegistry) {
    assertValidQuantityValue(value);
    if (typeof unitSymbol === "string" && unitSymbol.trim().length === 0) {
      throw new NumericalError("Unit symbol must be a non-empty string");
    }
    const unit = typeof unitSymbol === "string" ? parseUnit(unitSymbol, registry) : unitSymbol;
    return new _Quantity(value, unit);
  }
  withKind(kindId) {
    const def = defaultQuantityKindRegistry.require(kindId);
    if (!dimensionsEqual(def.dimension, this.dimension)) {
      throw new DimensionError(dimensionKey(def.dimension), dimensionKey(this.dimension));
    }
    return new _Quantity(this.value, makeUnit({
      id: this.unit.id,
      symbol: this.unit.symbol,
      name: this.unit.name,
      aliases: [...this.unit.aliases],
      dimension: this.unit.dimension,
      conversion: this.unit.conversion.kind === "linear" || this.unit.conversion.kind === "affine" ? { ...this.unit.conversion } : this.unit.conversion,
      basis: this.unit.basis,
      label: this.unit.label,
      metadata: { ...this.unit.metadata, kind: kindId }
    }));
  }
  requireKind(kindId, policy = "semantic-aware") {
    defaultQuantityKindRegistry.require(kindId);
    assertSemanticCompatible(this.kind, kindId, policy);
    return this;
  }
  toBase() {
    const baseValue = toBase(this.value, this.unit);
    checkFiniteResult(baseValue, "Quantity.toBase");
    return new _Quantity(baseValue, {
      ...this.unit,
      id: "base",
      symbol: "base",
      name: "base",
      aliases: [],
      conversion: { kind: "linear", scale: 1 },
      toBaseFactor: 1
    });
  }
  to(targetUnitSymbol, registry = defaultUnitRegistry, opts = {}) {
    const target = typeof targetUnitSymbol === "string" ? parseUnit(targetUnitSymbol, registry) : targetUnitSymbol;
    if (!dimensionsEqual(this.unit.dimension, target.dimension)) {
      throw new ImpossibleConversionError(this.unit.symbol, target.symbol);
    }
    assertSemanticConvertible(this.kind, target.metadata?.kind, {
      policy: opts.semanticPolicy ?? "dimensional-only",
      context: opts.context
    });
    if (this.unit.basis && target.basis && this.unit.basis !== target.basis) {
      throw new ConversionError(this.unit.symbol, target.symbol, `basis mismatch ("${this.unit.basis}" vs "${target.basis}") — use a domain BasisConverter`);
    }
    const newValue = convert(this.value, this.unit, target);
    checkFiniteResult(newValue, `Quantity.to(${target.symbol})`);
    return new _Quantity(newValue, target);
  }
  add(other, opts = {}) {
    this.assertSameDimension(other);
    assertSemanticCompatible(this.kind, other.kind, opts.semanticPolicy ?? "dimensional-only");
    if (isAffineUnit(this.unit) && isAffineUnit(other.unit)) {
      throw new InvalidAffineOperationError(`${this.unit.symbol} + ${other.unit.symbol}`, "adding two absolute temperatures is not physically meaningful; use temperature intervals");
    }
    if (isAffineUnit(this.unit) && !isAffineUnit(other.unit)) {
      const baseThis = toBase(this.value, this.unit);
      const baseOther = other.value * linearScaleOf(other.unit);
      const resultBase = baseThis + baseOther;
      checkFiniteResult(resultBase, "Quantity.add");
      const resultValue = (resultBase - this.unit.conversion.offset) / linearScaleOf(this.unit);
      return new _Quantity(resultValue, this.unit);
    }
    if (!isAffineUnit(this.unit) && isAffineUnit(other.unit)) {
      const baseOther = toBase(other.value, other.unit);
      const baseThis = this.value * linearScaleOf(this.unit);
      const resultBase = baseThis + baseOther;
      const resultValue = (resultBase - other.unit.conversion.offset) / linearScaleOf(other.unit);
      return new _Quantity(resultValue, other.unit);
    }
    const otherInThisUnit = other.to(this.unit);
    const result = this.value + otherInThisUnit.value;
    checkFiniteResult(result, "Quantity.add");
    return new _Quantity(result, this.unit);
  }
  subtract(other, opts = {}) {
    this.assertSameDimension(other);
    assertSemanticCompatible(this.kind, other.kind, opts.semanticPolicy ?? "dimensional-only");
    if (isAffineUnit(this.unit) && isAffineUnit(other.unit)) {
      const baseThis = toBase(this.value, this.unit);
      const baseOther = toBase(other.value, other.unit);
      const resultBase = baseThis - baseOther;
      checkFiniteResult(resultBase, "Quantity.subtract");
      if (this.unit.conversion.kind === "affine") {
        const deltaUnit = makeUnit({
          symbol: "K",
          dimension: this.unit.dimension,
          conversion: { kind: "linear", scale: 1 },
          label: "kelvin delta",
          metadata: { system: "SI", kind: "temperature-difference" }
        });
        return new _Quantity(resultBase, deltaUnit);
      }
      return new _Quantity(resultBase, this.unit);
    }
    if (isAffineUnit(this.unit) && !isAffineUnit(other.unit)) {
      const baseThis = toBase(this.value, this.unit);
      const baseOther = other.value * linearScaleOf(other.unit);
      const resultBase = baseThis - baseOther;
      const resultValue = (resultBase - this.unit.conversion.offset) / linearScaleOf(this.unit);
      return new _Quantity(resultValue, this.unit);
    }
    if (!isAffineUnit(this.unit) && isAffineUnit(other.unit)) {
      const baseThis = this.value * linearScaleOf(this.unit);
      const baseOther = toBase(other.value, other.unit);
      const resultBase = baseThis - baseOther;
      checkFiniteResult(resultBase, "Quantity.subtract");
      const deltaUnit = makeUnit({
        symbol: this.unit.symbol,
        dimension: this.unit.dimension,
        conversion: { kind: "linear", scale: linearScaleOf(this.unit) },
        label: `${this.unit.label} delta`,
        metadata: {
          system: this.unit.metadata?.system ?? "general",
          kind: "temperature-difference"
        }
      });
      return new _Quantity(resultBase / linearScaleOf(this.unit), deltaUnit);
    }
    const otherInThisUnit = other.to(this.unit);
    const result = this.value - otherInThisUnit.value;
    checkFiniteResult(result, "Quantity.subtract");
    return new _Quantity(result, this.unit);
  }
  multiply(other) {
    if (typeof other === "number")
      return this.scale(other);
    if (isAffineUnit(this.unit) || isAffineUnit(other.unit)) {
      throw new InvalidAffineOperationError(`${this.unit.symbol} × ${other.unit.symbol}`, "multiplying affine temperatures is not physically meaningful");
    }
    const resultDim = multiplyDim(this.unit.dimension, other.unit.dimension);
    const thisScale = linearScaleOf(this.unit);
    const otherScale = linearScaleOf(other.unit);
    const resultScale = thisScale * otherScale;
    checkFiniteResult(resultScale, "Quantity.multiply scale");
    const resultBaseValue = this.value * thisScale * other.value * otherScale;
    checkFiniteResult(resultBaseValue, "Quantity.multiply");
    const resultValue = resultBaseValue / resultScale;
    checkFiniteResult(resultValue, "Quantity.multiply");
    const resultUnit = makeUnit({
      symbol: `(${this.unit.symbol})·(${other.unit.symbol})`,
      dimension: resultDim,
      toBaseFactor: resultScale
    });
    return new _Quantity(resultValue, resultUnit);
  }
  divide(other) {
    if (typeof other === "number") {
      if (other === 0)
        throw new DivisionByZeroError(`Cannot divide quantity "${this.toString()}" by scalar 0.`);
      if (isAffineUnit(this.unit)) {
        throw new InvalidAffineOperationError(`${this.unit.symbol} / ${other}`, "dividing affine temperature by scalar is ambiguous; use temperature intervals");
      }
      return new _Quantity(this.value / other, this.unit);
    }
    if (isAffineUnit(this.unit) || isAffineUnit(other.unit)) {
      throw new InvalidAffineOperationError(`${this.unit.symbol} / ${other.unit.symbol}`, "dividing affine temperatures is not physically meaningful");
    }
    if (other.value === 0) {
      throw new DivisionByZeroError(`Cannot divide "${this.toString()}" by zero-valued quantity "${other.toString()}".`);
    }
    const resultDim = divideDim(this.unit.dimension, other.unit.dimension);
    const thisScale = linearScaleOf(this.unit);
    const otherScale = linearScaleOf(other.unit);
    const resultScale = thisScale / otherScale;
    checkFiniteResult(resultScale, "Quantity.divide scale");
    const resultBaseValue = this.value * thisScale / (other.value * otherScale);
    checkFiniteResult(resultBaseValue, "Quantity.divide");
    const resultValue = resultBaseValue / resultScale;
    checkFiniteResult(resultValue, "Quantity.divide");
    const resultUnit = makeUnit({
      symbol: `(${this.unit.symbol})/(${other.unit.symbol})`,
      dimension: resultDim,
      toBaseFactor: resultScale
    });
    return new _Quantity(resultValue, resultUnit);
  }
  scale(factor) {
    if (typeof factor !== "number")
      throw new NumericalError(`Scale factor must be a number, got ${typeof factor}`);
    if (isAffineUnit(this.unit)) {
      throw new InvalidAffineOperationError(`${this.unit.symbol} * ${factor}`, "scaling affine temperature is ambiguous; use temperature intervals");
    }
    const result = this.value * factor;
    checkFiniteResult(result, "Quantity.scale");
    return new _Quantity(result, this.unit);
  }
  negate() {
    return new _Quantity(-this.value, this.unit);
  }
  abs() {
    return new _Quantity(Math.abs(this.value), this.unit);
  }
  pow(power2) {
    if (!Number.isInteger(power2)) {
      throw new NumericalError(`Quantity.pow() power must be an integer, got ${power2}`);
    }
    if (isAbsoluteTemperatureUnit(this.unit) && power2 !== 0 && power2 !== 1) {
      throw new NumericalError(`Cannot raise absolute temperature "${this.unit.symbol}" to power ${power2}`);
    }
    if (power2 === 0) {
      return new _Quantity(1, {
        id: "1",
        symbol: "1",
        name: "dimensionless",
        aliases: [],
        dimension: {},
        conversion: { kind: "linear", scale: 1 },
        toBaseFactor: 1
      });
    }
    if (power2 === 1)
      return new _Quantity(this.value, this.unit);
    const newValue = Math.pow(this.value, power2);
    checkFiniteResult(newValue, `Quantity.pow(${power2})`);
    const newDim = powDim(this.dimension, power2);
    const newScale = Math.pow(linearScaleOf(this.unit), power2);
    checkFiniteResult(newScale, `Quantity.pow(${power2}) scale`);
    const base = /[*·/×^()\s]/.test(this.unit.symbol) ? `(${this.unit.symbol})` : this.unit.symbol;
    const newUnit = makeUnit({
      symbol: `${base}^${power2}`,
      dimension: newDim,
      toBaseFactor: newScale
    });
    return new _Quantity(newValue, newUnit);
  }
  min(other) {
    this.assertSameDimension(other);
    return this.toBase().value <= other.toBase().value ? new _Quantity(this.value, this.unit) : new _Quantity(other.value, other.unit);
  }
  max(other) {
    this.assertSameDimension(other);
    return this.toBase().value >= other.toBase().value ? new _Quantity(this.value, this.unit) : new _Quantity(other.value, other.unit);
  }
  round(decimals, mode = "half-up") {
    const rounded = roundValue(this.value, decimals, mode);
    checkFiniteResult(rounded, `Quantity.round(${decimals})`);
    return new _Quantity(rounded, this.unit);
  }
  roundTo(targetUnitSymbol, decimals = 0, mode = "half-up", registry = defaultUnitRegistry) {
    return this.to(targetUnitSymbol, registry).round(decimals, mode);
  }
  root(degree, name) {
    if (isAbsoluteTemperatureUnit(this.unit)) {
      throw new InvalidAffineOperationError(`${name}(${this.unit.symbol})`, "roots of absolute temperatures are not physically meaningful; use temperature intervals");
    }
    const newDim = rootDim(this.dimension, degree);
    const baseValue = this.value * linearScaleOf(this.unit);
    if (degree === 2 && baseValue < 0) {
      throw new NumericalError(`sqrt of negative value ${baseValue} is not a real quantity; use cbrt for odd roots of negatives`);
    }
    const newValue = degree === 2 ? Math.sqrt(baseValue) : Math.cbrt(baseValue);
    checkFiniteResult(newValue, `Quantity.${name}`);
    const newUnit = makeUnit({
      symbol: `${name}(${this.unit.symbol})`,
      dimension: newDim,
      toBaseFactor: 1
    });
    return new _Quantity(newValue, newUnit);
  }
  sqrt() {
    return this.root(2, "sqrt");
  }
  cbrt() {
    return this.root(3, "cbrt");
  }
  reciprocal() {
    if (isAffineUnit(this.unit)) {
      throw new InvalidAffineOperationError(`1/(${this.unit.symbol})`, "reciprocal of absolute temperature is not physically meaningful; use temperature intervals");
    }
    if (this.value === 0) {
      throw new DivisionByZeroError(`Cannot take reciprocal of zero-valued quantity "${this.toString()}".`);
    }
    const newValue = 1 / this.value;
    checkFiniteResult(newValue, "Quantity.reciprocal");
    const newDim = powDim(this.dimension, -1);
    const newUnit = makeUnit({
      symbol: `(${this.unit.symbol})⁻¹`,
      dimension: newDim,
      toBaseFactor: 1 / linearScaleOf(this.unit)
    });
    return new _Quantity(newValue, newUnit);
  }
  sign() {
    return new _Quantity(Math.sign(this.value), DIMENSIONLESS_UNIT);
  }
  clamp(min, max) {
    this.assertSameDimension(min);
    this.assertSameDimension(max);
    if (min.toBase().value > max.toBase().value) {
      throw new NumericalError(`clamp min (${min.toString()}) must not exceed max (${max.toString()})`);
    }
    if (this.lessThan(min))
      return min.to(this.unit);
    if (this.greaterThan(max))
      return max.to(this.unit);
    return new _Quantity(this.value, this.unit);
  }
  modulo(other) {
    this.assertSameDimension(other);
    if (isAffineUnit(this.unit) || isAffineUnit(other.unit)) {
      throw new InvalidAffineOperationError(`${this.unit.symbol} % ${other.unit.symbol}`, "modulo on affine units is ambiguous; use temperature intervals");
    }
    const divisor = other.to(this.unit);
    if (divisor.value === 0) {
      throw new DivisionByZeroError(`Cannot take "${this.toString()}" modulo zero-valued quantity "${other.toString()}".`);
    }
    const result = this.value % divisor.value;
    checkFiniteResult(result, "Quantity.modulo");
    return new _Quantity(result, this.unit);
  }
  requireDimensionless(_op) {
    if (!isDimensionless(this.dimension)) {
      throw new DimensionError("dimensionless", this.unit.symbol);
    }
  }
  dimensionlessResult(op, value) {
    checkFiniteResult(value, `Quantity.${op}`);
    return new _Quantity(value, DIMENSIONLESS_UNIT);
  }
  sin() {
    this.requireDimensionless("sin");
    return this.dimensionlessResult("sin", Math.sin(this.value));
  }
  cos() {
    this.requireDimensionless("cos");
    return this.dimensionlessResult("cos", Math.cos(this.value));
  }
  tan() {
    this.requireDimensionless("tan");
    return this.dimensionlessResult("tan", Math.tan(this.value));
  }
  exp() {
    this.requireDimensionless("exp");
    return this.dimensionlessResult("exp", Math.exp(this.value));
  }
  ln() {
    this.requireDimensionless("ln");
    if (!(this.value > 0)) {
      throw new NumericalError(`ln requires a positive value, got ${String(this.value)} (NaN, zero and negatives are outside the real domain)`);
    }
    return this.dimensionlessResult("ln", Math.log(this.value));
  }
  log10() {
    this.requireDimensionless("log10");
    if (!(this.value > 0)) {
      throw new NumericalError(`log10 requires a positive value, got ${String(this.value)} (NaN, zero and negatives are outside the real domain)`);
    }
    return this.dimensionlessResult("log10", Math.log10(this.value));
  }
  isZero() {
    return this.value === 0;
  }
  isPositive() {
    return this.value > 0;
  }
  isNegative() {
    return this.value < 0;
  }
  isDimensionless() {
    return isDimensionless(this.dimension);
  }
  exactEquals(other) {
    if (!dimensionsEqual(this.unit.dimension, other.unit.dimension))
      return false;
    return Object.is(this.toBase().value, other.toBase().value);
  }
  equals(other, epsilon = 1e-9) {
    if (!dimensionsEqual(this.unit.dimension, other.unit.dimension))
      return false;
    const opts = typeof epsilon === "number" ? { epsilon } : epsilon;
    return approxEqual(this.toBase().value, other.toBase().value, opts);
  }
  approximatelyEquals(other, epsilon = 1e-9) {
    return this.equals(other, epsilon);
  }
  hasSameDimension(other) {
    return dimensionsEqual(this.unit.dimension, other.unit.dimension);
  }
  lessThan(other) {
    this.assertSameDimension(other);
    return this.toBase().value < other.toBase().value;
  }
  lessThanOrEqual(other) {
    this.assertSameDimension(other);
    return this.toBase().value <= other.toBase().value;
  }
  greaterThan(other) {
    this.assertSameDimension(other);
    return this.toBase().value > other.toBase().value;
  }
  greaterThanOrEqual(other) {
    this.assertSameDimension(other);
    return this.toBase().value >= other.toBase().value;
  }
  assertSameDimension(other) {
    if (!dimensionsEqual(this.unit.dimension, other.unit.dimension)) {
      throw new UnitMismatchError(this.unit.symbol, other.unit.symbol);
    }
  }
  toString() {
    return `${this.value} ${this.unit.symbol}${this.unit.basis ? ` ${this.unit.basis}` : ""}`;
  }
};
function hasOwnPollutionKeys(obj) {
  return Object.prototype.hasOwnProperty.call(obj, "__proto__") || Object.prototype.hasOwnProperty.call(obj, "constructor") || Object.prototype.hasOwnProperty.call(obj, "prototype");
}
var DIMENSION_ID_RE = /^[A-Za-z][A-Za-z0-9_]*$/;
function isDimension(value) {
  if (value === null || typeof value !== "object")
    return false;
  if (Array.isArray(value))
    return false;
  const obj = value;
  if (hasOwnPollutionKeys(obj))
    return false;
  for (const key of Object.keys(obj)) {
    if (!DIMENSION_ID_RE.test(key))
      return false;
    const v = obj[key];
    if (typeof v !== "number" || !Number.isInteger(v))
      return false;
  }
  return true;
}
var SUPERSCRIPT_MAP = {
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
  "-": "⁻",
  "+": "⁺"
};
var SUPERSCRIPT_REVERSE = Object.fromEntries(Object.entries(SUPERSCRIPT_MAP).map(([k, v]) => [v, k]));
var CalculationRuleRegistry = class {
  rules = /* @__PURE__ */ new Map;
  register(key, rule) {
    this.rules.set(key, rule);
  }
  has(key) {
    return this.rules.has(key);
  }
  resolve(key) {
    const rule = this.rules.get(key);
    if (!rule)
      throw new RuleNotFoundError(key);
    return rule;
  }
  run(key, ...inputs) {
    return this.resolve(key)(...inputs);
  }
  listKeys() {
    return [...this.rules.keys()];
  }
};
var defaultCalculationRuleRegistry = new CalculationRuleRegistry;
var FUNCTION_NAME_RE = /^[a-z][a-z0-9_]*$/;
var FunctionRegistry = class _FunctionRegistry {
  functions = /* @__PURE__ */ new Map;
  aliases = /* @__PURE__ */ new Map;
  generation = 0;
  constructor(seed2 = defaultScientificFunctions()) {
    for (const fn of seed2)
      this.register(fn);
  }
  get version() {
    return this.generation;
  }
  register(fn) {
    if (!fn || typeof fn !== "object" || Array.isArray(fn)) {
      throw new ExpressionError("Function definition must be a plain object.");
    }
    if (typeof fn.name !== "string" || !FUNCTION_NAME_RE.test(fn.name)) {
      throw new ExpressionError(`Invalid function name "${String(fn.name)}" (expected /^[a-z][a-z0-9_]*$/).`);
    }
    if (this.functions.has(fn.name) || this.aliases.has(fn.name)) {
      throw new ExpressionError(`Function "${fn.name}" collides with a registered function or alias.`);
    }
    if (!Number.isInteger(fn.minArity) || fn.minArity < 0) {
      throw new ExpressionError(`Function "${fn.name}" needs an integer minArity >= 0.`);
    }
    if (!Number.isInteger(fn.maxArity) || fn.maxArity < fn.minArity) {
      throw new ExpressionError(`Function "${fn.name}" needs an integer maxArity >= minArity.`);
    }
    if (typeof fn.evaluate !== "function" || typeof fn.inferDimension !== "function") {
      throw new ExpressionError(`Function "${fn.name}" needs evaluate and inferDimension implementations.`);
    }
    if (fn.requiresKind !== undefined && typeof fn.requiresKind !== "string") {
      throw new ExpressionError(`Function "${fn.name}" requiresKind must be a string.`);
    }
    if (fn.outputKind !== undefined && typeof fn.outputKind !== "string") {
      throw new ExpressionError(`Function "${fn.name}" outputKind must be a string.`);
    }
    const aliases = fn.aliases ?? [];
    if (!Array.isArray(aliases) || aliases.some((a) => typeof a !== "string" || !FUNCTION_NAME_RE.test(a))) {
      throw new ExpressionError(`Function "${fn.name}" aliases must be an array of valid function names.`);
    }
    for (const alias of aliases) {
      if (alias === fn.name) {
        throw new ExpressionError(`Function "${fn.name}" cannot alias itself.`);
      }
      if (this.functions.has(alias) || this.aliases.has(alias)) {
        throw new ExpressionError(`Function alias "${alias}" collides with an existing function or alias.`);
      }
    }
    this.functions.set(fn.name, Object.freeze({ ...fn, aliases: Object.freeze([...aliases]) }));
    for (const alias of aliases)
      this.aliases.set(alias, fn.name);
    this.generation++;
  }
  canonicalName(name) {
    if (this.functions.has(name))
      return name;
    return this.aliases.get(name);
  }
  has(name) {
    return this.functions.has(name) || this.aliases.has(name);
  }
  require(name) {
    const canonical = this.functions.has(name) ? name : this.aliases.get(name);
    const fn = canonical === undefined ? undefined : this.functions.get(canonical);
    if (!fn)
      throw new ExpressionError(`Unknown function "${name}".`);
    return fn;
  }
  list() {
    return [...this.functions.keys()].sort();
  }
  listAliases() {
    return Object.freeze([...this.aliases.entries()].sort(([a], [b]) => a < b ? -1 : 1).map(([alias, target]) => Object.freeze([alias, target])));
  }
  snapshot() {
    const snap = new _FunctionRegistry([]);
    for (const [name, fn] of this.functions)
      snap.functions.set(name, fn);
    for (const [alias, target] of this.aliases)
      snap.aliases.set(alias, target);
    snap.generation = this.functions.size;
    return snap;
  }
  call(name, args) {
    const fn = this.require(name);
    if (args.length < fn.minArity || args.length > fn.maxArity) {
      throw new ExpressionError(`Function "${name}" expects ${fn.minArity === fn.maxArity ? `${fn.minArity}` : `${fn.minArity}..${fn.maxArity}`} argument(s), got ${args.length}.`);
    }
    return fn.evaluate(args);
  }
  infer(name, argDims) {
    const fn = this.require(name);
    if (argDims.length < fn.minArity || argDims.length > fn.maxArity) {
      throw new ExpressionError(`Function "${name}" expects ${fn.minArity === fn.maxArity ? `${fn.minArity}` : `${fn.minArity}..${fn.maxArity}`} argument(s), got ${argDims.length}.`);
    }
    return fn.inferDimension(argDims);
  }
};
function unary(name, description) {
  return { name, description };
}
function dimensionlessOf(fnName, argDims) {
  if (argDims.length !== 1 || !isDimensionless(argDims[0])) {
    throw new ExpressionError(`Function "${fnName}" requires one dimensionless argument (radians convention for trig).`);
  }
  return {};
}
function defaultScientificFunctions() {
  const defs = [
    {
      ...unary("sqrt", "Square root (exact dimensions only; rejects negatives/affine via Quantity)."),
      minArity: 1,
      maxArity: 1,
      evaluate: (args) => args[0].sqrt(),
      inferDimension: (dims) => rootDim(dims[0], 2)
    },
    {
      ...unary("cbrt", "Cube root (exact dimensions only)."),
      minArity: 1,
      maxArity: 1,
      evaluate: (args) => args[0].cbrt(),
      inferDimension: (dims) => rootDim(dims[0], 3)
    },
    {
      ...unary("abs", "Absolute value (unit preserved)."),
      minArity: 1,
      maxArity: 1,
      evaluate: (args) => args[0].abs(),
      inferDimension: (dims) => dims[0]
    },
    {
      ...unary("negate", "Arithmetic negation (unit preserved)."),
      minArity: 1,
      maxArity: 1,
      evaluate: (args) => args[0].negate(),
      inferDimension: (dims) => dims[0]
    },
    {
      ...unary("reciprocal", "Multiplicative inverse (dimension inverted)."),
      minArity: 1,
      maxArity: 1,
      evaluate: (args) => args[0].reciprocal(),
      inferDimension: (dims) => powDim(dims[0], -1)
    },
    {
      name: "min",
      description: "Minimum by base value (same dimension required).",
      minArity: 2,
      maxArity: 2,
      evaluate: (args) => args[0].min(args[1]),
      inferDimension: (dims) => {
        if (!dimensionsEqual(dims[0], dims[1])) {
          throw new ExpressionError('Function "min" requires dimensionally compatible arguments.');
        }
        return dims[0];
      }
    },
    {
      name: "max",
      description: "Maximum by base value (same dimension required).",
      minArity: 2,
      maxArity: 2,
      evaluate: (args) => args[0].max(args[1]),
      inferDimension: (dims) => {
        if (!dimensionsEqual(dims[0], dims[1])) {
          throw new ExpressionError('Function "max" requires dimensionally compatible arguments.');
        }
        return dims[0];
      }
    },
    {
      ...unary("exp", "Exponential (dimensionless only)."),
      minArity: 1,
      maxArity: 1,
      evaluate: (args) => args[0].exp(),
      inferDimension: (dims) => dimensionlessOf("exp", dims)
    },
    {
      ...unary("ln", "Natural logarithm (dimensionless only)."),
      minArity: 1,
      maxArity: 1,
      evaluate: (args) => args[0].ln(),
      inferDimension: (dims) => dimensionlessOf("ln", dims)
    },
    {
      ...unary("log10", "Base-10 logarithm (dimensionless only)."),
      minArity: 1,
      maxArity: 1,
      evaluate: (args) => args[0].log10(),
      inferDimension: (dims) => dimensionlessOf("log10", dims)
    },
    {
      ...unary("sin", "Sine (dimensionless radians; kind-gated to angle by the formula layer)."),
      minArity: 1,
      maxArity: 1,
      requiresKind: "angle",
      evaluate: (args) => args[0].sin(),
      inferDimension: (dims) => dimensionlessOf("sin", dims)
    },
    {
      ...unary("cos", "Cosine (dimensionless radians; kind-gated to angle by the formula layer)."),
      minArity: 1,
      maxArity: 1,
      requiresKind: "angle",
      evaluate: (args) => args[0].cos(),
      inferDimension: (dims) => dimensionlessOf("cos", dims)
    },
    {
      ...unary("tan", "Tangent (dimensionless radians; kind-gated to angle by the formula layer)."),
      minArity: 1,
      maxArity: 1,
      requiresKind: "angle",
      evaluate: (args) => args[0].tan(),
      inferDimension: (dims) => dimensionlessOf("tan", dims)
    }
  ];
  return defs;
}
var defaultFunctionRegistry = new FunctionRegistry;
var DEFAULT_MAX_DEPTH = 64;
var DEFAULT_MAX_NODES = 2048;
var DEFAULT_MAX_SERIALIZED_CHARS = 65536;
var VARIABLE_NAME_RE = /^[A-Za-z][A-Za-z0-9_]*$/;
function resolveLimits(limits) {
  const maxDepth = limits?.maxDepth ?? DEFAULT_MAX_DEPTH;
  const maxNodes = limits?.maxNodes ?? DEFAULT_MAX_NODES;
  const maxSerializedChars = limits?.maxSerializedChars ?? DEFAULT_MAX_SERIALIZED_CHARS;
  if (!Number.isInteger(maxDepth) || maxDepth < 1) {
    throw new ExpressionLimitError(`maxDepth must be a positive integer, got ${String(maxDepth)}`);
  }
  if (!Number.isInteger(maxNodes) || maxNodes < 1) {
    throw new ExpressionLimitError(`maxNodes must be a positive integer, got ${String(maxNodes)}`);
  }
  return { maxDepth, maxNodes, maxSerializedChars };
}
function assertValidVariableName(name) {
  if (typeof name !== "string" || !VARIABLE_NAME_RE.test(name)) {
    throw new ExpressionError(`Invalid variable name "${String(name)}" (expected /^[A-Za-z][A-Za-z0-9_]*$/).`);
  }
}
var FUNCTION_NAME_RE2 = /^[a-z][a-z0-9_]*$/;
var KNOWN_KINDS = /* @__PURE__ */ new Set([
  "literal",
  "variable",
  "add",
  "subtract",
  "multiply",
  "divide",
  "power",
  "convert",
  "call"
]);
function hasPollutionKey(obj) {
  return Object.prototype.hasOwnProperty.call(obj, "__proto__") || Object.prototype.hasOwnProperty.call(obj, "constructor") || Object.prototype.hasOwnProperty.call(obj, "prototype");
}
function assertIsExpression(value, what = "expression") {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new ExpressionError(`Invalid ${what}: expected an expression node object.`);
  }
  const node = value;
  if (hasPollutionKey(node)) {
    throw new ExpressionError(`Invalid ${what}: forbidden prototype keys.`);
  }
  if (typeof node.kind !== "string" || !KNOWN_KINDS.has(node.kind)) {
    throw new ExpressionError(`Invalid ${what}: unknown node kind "${String(node.kind)}".`);
  }
}
function validateStructure(root, limits) {
  const { maxDepth, maxNodes } = resolveLimits(limits);
  assertIsExpression(root, "root expression");
  let count = 0;
  const stack = [{ node: root, depth: 1 }];
  while (stack.length > 0) {
    const { node, depth } = stack.pop();
    if (depth > maxDepth) {
      throw new ExpressionLimitError(`Expression exceeds maxDepth ${maxDepth} (node "${node.kind}" at depth ${depth}).`);
    }
    count++;
    if (count > maxNodes) {
      throw new ExpressionLimitError(`Expression exceeds maxNodes ${maxNodes}.`);
    }
    assertIsExpression(node, "expression node");
    switch (node.kind) {
      case "literal":
        if (typeof node.value !== "number") {
          throw new ExpressionError("Literal node value must be a number.");
        }
        if (typeof node.unit !== "string" || node.unit.trim().length === 0) {
          throw new ExpressionError("Literal node unit must be a non-empty string.");
        }
        break;
      case "variable":
        assertValidVariableName(node.name);
        break;
      case "add":
      case "subtract":
      case "multiply":
      case "divide":
        stack.push({ node: node.left, depth: depth + 1 });
        stack.push({ node: node.right, depth: depth + 1 });
        break;
      case "power":
        if (!Number.isInteger(node.exponent)) {
          throw new ExpressionError(`Power exponent must be an integer, got ${String(node.exponent)}.`);
        }
        stack.push({ node: node.base, depth: depth + 1 });
        break;
      case "convert":
        if (typeof node.unit !== "string" || node.unit.trim().length === 0) {
          throw new ExpressionError("Convert node unit must be a non-empty string.");
        }
        stack.push({ node: node.expr, depth: depth + 1 });
        break;
      case "call":
        if (typeof node.function !== "string" || !FUNCTION_NAME_RE2.test(node.function)) {
          throw new ExpressionError("Call node function must be a valid function name.");
        }
        if (!Array.isArray(node.args)) {
          throw new ExpressionError("Call node args must be an array.");
        }
        for (const arg of node.args)
          stack.push({ node: arg, depth: depth + 1 });
        break;
      default:
        throw new ExpressionError(`Unknown expression node kind "${node.kind}".`);
    }
  }
  return count;
}
function lookupVariable(context, name) {
  if (context === null || typeof context !== "object") {
    throw new ExpressionError("Evaluation context must be an object mapping names to Quantities.");
  }
  if (!Object.prototype.hasOwnProperty.call(context, name)) {
    throw new UnknownVariableError(name);
  }
  const value = context[name];
  if (!(value instanceof Quantity)) {
    throw new ExpressionError(`Variable "${name}" must be bound to a Quantity, got ${typeof value}.`);
  }
  return value;
}
function evaluateExpression(expr, context = {}, opts = {}) {
  validateStructure(expr, opts.limits);
  const registry = opts.registry ?? defaultUnitRegistry;
  const functions = opts.functions ?? defaultFunctionRegistry;
  return evalNode(expr, context, registry, functions);
}
function evalNode(expr, context, registry, functions) {
  switch (expr.kind) {
    case "literal":
      return Quantity.of(expr.value, resolveLiteralUnit(expr.unit, registry));
    case "variable":
      return lookupVariable(context, expr.name);
    case "add":
      return evalNode(expr.left, context, registry, functions).add(evalNode(expr.right, context, registry, functions));
    case "subtract":
      return evalNode(expr.left, context, registry, functions).subtract(evalNode(expr.right, context, registry, functions));
    case "multiply": {
      const left = evalNode(expr.left, context, registry, functions);
      const right = evalNode(expr.right, context, registry, functions);
      return left.multiply(right);
    }
    case "divide": {
      const left = evalNode(expr.left, context, registry, functions);
      const right = evalNode(expr.right, context, registry, functions);
      return left.divide(right);
    }
    case "power":
      return evalNode(expr.base, context, registry, functions).pow(expr.exponent);
    case "convert":
      return evalNode(expr.expr, context, registry, functions).to(expr.unit, registry);
    case "call":
      return functions.call(expr.function, expr.args.map((arg) => evalNode(arg, context, registry, functions)));
    default:
      throw new ExpressionError(`Unknown expression node kind "${expr.kind}".`);
  }
}
function resolveVarDimension(name, varDimensions, registry) {
  if (!Object.prototype.hasOwnProperty.call(varDimensions, name)) {
    throw new UnknownVariableError(name);
  }
  const declared = varDimensions[name];
  if (typeof declared === "string") {
    if (declared.trim() === "1")
      return {};
    return parseUnit(declared, registry).dimension;
  }
  if (declared !== null && typeof declared === "object" && !Array.isArray(declared)) {
    if (!isDimension(declared)) {
      throw new ExpressionError(`Declared dimension for variable "${name}" is not a valid DimensionVector.`);
    }
    return declared;
  }
  throw new ExpressionError(`Declared dimension for variable "${name}" must be a DimensionVector or unit string.`);
}
function inferExpressionDimension(expr, varDimensions = {}, opts = {}) {
  validateStructure(expr, opts.limits);
  const registry = opts.registry ?? defaultUnitRegistry;
  const functions = opts.functions ?? defaultFunctionRegistry;
  return inferNode(expr, varDimensions, registry, functions);
}
function inferNode(expr, varDimensions, registry, functions) {
  switch (expr.kind) {
    case "literal":
      return resolveLiteralUnit(expr.unit, registry).dimension;
    case "variable":
      return resolveVarDimension(expr.name, varDimensions, registry);
    case "add":
    case "subtract": {
      const left = inferNode(expr.left, varDimensions, registry, functions);
      const right = inferNode(expr.right, varDimensions, registry, functions);
      if (!dimensionsEqual(left, right)) {
        throw new ExpressionError(`Dimension mismatch in "${expr.kind}": left and right dimensions differ.`);
      }
      return left;
    }
    case "multiply":
      return multiplyDim(inferNode(expr.left, varDimensions, registry, functions), inferNode(expr.right, varDimensions, registry, functions));
    case "divide":
      return divideDim(inferNode(expr.left, varDimensions, registry, functions), inferNode(expr.right, varDimensions, registry, functions));
    case "power": {
      return powDim(inferNode(expr.base, varDimensions, registry, functions), expr.exponent);
    }
    case "convert": {
      const inner = inferNode(expr.expr, varDimensions, registry, functions);
      const target = parseUnit(expr.unit, registry).dimension;
      if (!dimensionsEqual(inner, target)) {
        throw new ExpressionError(`Dimension mismatch in "convert": expression dimension differs from target unit "${expr.unit}".`);
      }
      return target;
    }
    case "call":
      return functions.infer(expr.function, expr.args.map((arg) => inferNode(arg, varDimensions, registry, functions)));
    default:
      throw new ExpressionError(`Unknown expression node kind "${expr.kind}".`);
  }
}
function resolveLiteralUnit(unit, registry) {
  if (unit.trim() === "1") {
    return DIMENSIONLESS_UNIT;
  }
  return parseUnit(unit, registry);
}
var FORMULA_NAME_RE = /^[A-Za-z][A-Za-z0-9_]*$/;
var MAX_FORMULAS = 500;
var FormulaRegistry = class {
  formulas = /* @__PURE__ */ new Map;
  define(name, variables, expression, opts = {}) {
    if (typeof name !== "string" || !FORMULA_NAME_RE.test(name)) {
      throw new ExpressionError(`Invalid formula name "${String(name)}".`);
    }
    if (!Array.isArray(variables)) {
      throw new ExpressionError(`Formula "${name}" variables must be an array.`);
    }
    const seen = /* @__PURE__ */ new Set;
    for (const v of variables) {
      assertValidVariableName(v);
      if (seen.has(v)) {
        throw new ExpressionError(`Formula "${name}" has duplicate variable "${v}".`);
      }
      seen.add(v);
    }
    if (this.formulas.has(name)) {
      throw new ExpressionError(`Formula "${name}" is already defined.`);
    }
    validateStructure(expression, opts.limits);
    const free = collectVariables(expression);
    for (const v of free) {
      if (!seen.has(v)) {
        throw new ExpressionError(`Formula "${name}" uses undeclared variable "${v}".`);
      }
    }
    const registry = opts.registry ?? defaultUnitRegistry;
    assertUnitsResolvable(expression, registry);
    if (this.formulas.size >= MAX_FORMULAS) {
      const first = this.formulas.keys().next().value;
      if (first !== undefined)
        this.formulas.delete(first);
    }
    const def = Object.freeze({
      name,
      variables: Object.freeze([...variables]),
      expression,
      registry
    });
    this.formulas.set(name, def);
    return def;
  }
  has(name) {
    return this.formulas.has(name);
  }
  get(name) {
    const def = this.formulas.get(name);
    if (!def)
      throw new ExpressionError(`Unknown formula "${name}".`);
    return def;
  }
  list() {
    return [...this.formulas.keys()];
  }
  run(name, context, opts = {}) {
    const def = this.get(name);
    for (const v of def.variables) {
      if (!Object.prototype.hasOwnProperty.call(context, v)) {
        throw new UnknownVariableError(v);
      }
    }
    return evaluateExpression(def.expression, context, {
      ...opts,
      registry: opts.registry ?? def.registry
    });
  }
  inferDimension(name, varDimensions, opts = {}) {
    const def = this.get(name);
    return inferExpressionDimension(def.expression, varDimensions, {
      ...opts,
      registry: opts.registry ?? def.registry
    });
  }
};
var defaultFormulaRegistry = new FormulaRegistry;
function assertUnitsResolvable(expr, registry) {
  const stack = [expr];
  while (stack.length > 0) {
    const node = stack.pop();
    switch (node.kind) {
      case "literal":
        resolveLiteralUnit(node.unit, registry);
        break;
      case "convert":
        resolveLiteralUnit(node.unit, registry);
        stack.push(node.expr);
        break;
      case "add":
      case "subtract":
      case "multiply":
      case "divide":
        stack.push(node.left, node.right);
        break;
      case "power":
        stack.push(node.base);
        break;
      case "call":
        for (const arg of node.args)
          stack.push(arg);
        break;
      case "variable":
        break;
      default:
        throw new ExpressionError(`Unknown expression node kind "${node.kind}".`);
    }
  }
}
function collectVariables(expr) {
  const out = /* @__PURE__ */ new Set;
  const stack = [expr];
  while (stack.length > 0) {
    const node = stack.pop();
    switch (node.kind) {
      case "variable":
        out.add(node.name);
        break;
      case "add":
      case "subtract":
      case "multiply":
      case "divide":
        stack.push(node.left, node.right);
        break;
      case "power":
        stack.push(node.base);
        break;
      case "convert":
        stack.push(node.expr);
        break;
      case "call":
        for (const arg of node.args)
          stack.push(arg);
        break;
    }
  }
  return out;
}
var NUM = String.raw`[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?`;
var SEP = String.raw`(?:±|\+\/-)`;
var MEASUREMENT_RE_A = new RegExp(`^\\s*(${NUM})\\s*${SEP}\\s*(${NUM})\\s+([^\\s].*?)\\s*$`);
var MEASUREMENT_RE_B = new RegExp(`^\\s*(${NUM})\\s+([^\\s].*?)\\s*${SEP}\\s*(${NUM})\\s+([^\\s].*?)\\s*$`);
var DEFAULT_UALGEBRA_LIMITS = Object.freeze({
  maxExpressionLength: 512,
  maxAstNodes: 512,
  maxDepth: 32,
  maxExponent: 1000,
  maxDerivedExpansionDepth: 16
});
function resolveLimits2(limits) {
  const r = {
    maxExpressionLength: limits?.maxExpressionLength ?? DEFAULT_UALGEBRA_LIMITS.maxExpressionLength,
    maxAstNodes: limits?.maxAstNodes ?? DEFAULT_UALGEBRA_LIMITS.maxAstNodes,
    maxDepth: limits?.maxDepth ?? DEFAULT_UALGEBRA_LIMITS.maxDepth,
    maxExponent: limits?.maxExponent ?? DEFAULT_UALGEBRA_LIMITS.maxExponent,
    maxDerivedExpansionDepth: limits?.maxDerivedExpansionDepth ?? DEFAULT_UALGEBRA_LIMITS.maxDerivedExpansionDepth
  };
  for (const [k, v] of Object.entries(r)) {
    if (!Number.isInteger(v) || v < 1) {
      throw new ExpressionLimitError(`Unit algebra limit ${k} must be a positive integer.`);
    }
  }
  return r;
}
function freeze(node) {
  return Object.freeze(node);
}
function assertUnitExpr(value, what = "unit expression") {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new ExpressionError(`Invalid ${what}: expected a unit expression node.`);
  }
  const kind = value.kind;
  if (kind !== "atom" && kind !== "one" && kind !== "mul" && kind !== "div" && kind !== "pow") {
    throw new ExpressionError(`Invalid ${what}: unknown node kind "${String(kind)}".`);
  }
}
function atom(unit) {
  if (!unit || typeof unit !== "object" || typeof unit.symbol !== "string") {
    throw new ExpressionError("Unit atom requires a resolved Unit.");
  }
  return freeze({ kind: "atom", unit });
}
function one() {
  return freeze({ kind: "one" });
}
function multiplyUnits2(a, b) {
  assertUnitExpr(a, "left operand");
  assertUnitExpr(b, "right operand");
  return freeze({ kind: "mul", left: a, right: b });
}
function powUnitExpr(base, exponent) {
  assertUnitExpr(base, "power base");
  if (!Number.isInteger(exponent)) {
    throw new ExpressionError(`Unit power exponent must be an integer, got ${String(exponent)}.`);
  }
  return freeze({ kind: "pow", base, exponent });
}
function validateUnitExpr(root, limits) {
  assertUnitExpr(root, "root unit expression");
  let count = 0;
  const stack = [{ node: root, depth: 1 }];
  while (stack.length > 0) {
    const { node, depth } = stack.pop();
    if (depth > limits.maxDepth) {
      throw new ExpressionLimitError(`Unit expression exceeds maxDepth ${limits.maxDepth}.`);
    }
    if (++count > limits.maxAstNodes) {
      throw new ExpressionLimitError(`Unit expression exceeds maxAstNodes ${limits.maxAstNodes}.`);
    }
    assertUnitExpr(node, "unit expression node");
    switch (node.kind) {
      case "atom":
      case "one":
        break;
      case "mul":
        stack.push({ node: node.left, depth: depth + 1 });
        stack.push({ node: node.right, depth: depth + 1 });
        break;
      case "div":
        stack.push({ node: node.numerator, depth: depth + 1 });
        stack.push({ node: node.denominator, depth: depth + 1 });
        break;
      case "pow":
        if (!Number.isInteger(node.exponent)) {
          throw new ExpressionError("Unit power exponent must be an integer.");
        }
        if (Math.abs(node.exponent) > limits.maxExponent) {
          throw new ExpressionLimitError(`Unit power exponent |${node.exponent}| exceeds maxExponent ${limits.maxExponent}.`);
        }
        stack.push({ node: node.base, depth: depth + 1 });
        break;
    }
  }
  return count;
}
var internCache = /* @__PURE__ */ new Map;
var MAX_INTERN2 = 500;
function factorKey(unit) {
  return `${unit.id}|${unit.basis ?? ""}`;
}
function normalizeUnitExpr(expr, limits) {
  const resolved = resolveLimits2(limits);
  validateUnitExpr(expr, resolved);
  const collected = [];
  const stack = [{ node: expr, sign: 1 }];
  while (stack.length > 0) {
    const { node, sign } = stack.pop();
    switch (node.kind) {
      case "atom":
        collected.push({ unit: node.unit, exponent: sign });
        break;
      case "one":
        break;
      case "mul":
        stack.push({ node: node.left, sign });
        stack.push({ node: node.right, sign });
        break;
      case "div":
        stack.push({ node: node.numerator, sign });
        stack.push({ node: node.denominator, sign: -sign });
        break;
      case "pow":
        if (node.exponent === 0)
          break;
        stack.push({ node: node.base, sign: sign * node.exponent });
        break;
    }
  }
  const merged = /* @__PURE__ */ new Map;
  for (const { unit, exponent } of collected) {
    const key2 = factorKey(unit);
    const existing = merged.get(key2);
    if (existing)
      existing.exponent += exponent;
    else
      merged.set(key2, { unit, exponent });
  }
  const factors = [...merged.values()].filter((f) => f.exponent !== 0).sort((a, b) => factorKey(a.unit) < factorKey(b.unit) ? -1 : factorKey(a.unit) > factorKey(b.unit) ? 1 : 0).map((f) => Object.freeze({ unit: f.unit, exponent: f.exponent }));
  const key = factors.length === 0 ? "1" : factors.map((f) => `${factorKey(f.unit)}^${f.exponent}`).join("·");
  const cached = internCache.get(key);
  if (cached)
    return cached;
  const normalized = Object.freeze({ factors: Object.freeze(factors), key });
  if (internCache.size >= MAX_INTERN2) {
    const first = internCache.keys().next().value;
    if (first !== undefined)
      internCache.delete(first);
  }
  internCache.set(key, normalized);
  return normalized;
}
function requireAlgebraicAtom(unit, what) {
  if (unit.conversion.kind !== "linear") {
    throw new ExpressionError(`Unit algebra cannot ${what} "${unit.symbol}" (${unit.conversion.kind} conversion): affine and nonlinear units are not multiplicative scales.`);
  }
}
function dimensionOfUnitExpr(expr, limits) {
  const norm = normalizeUnitExpr(expr, limits);
  let dim = {};
  for (const f of norm.factors) {
    requireAlgebraicAtom(f.unit, "combine dimensions of");
    dim = multiplyDim(dim, powDim(f.unit.dimension, f.exponent));
  }
  return dim;
}
function scaleOfUnitExpr(expr, limits) {
  const norm = normalizeUnitExpr(expr, limits);
  let scale = 1;
  for (const f of norm.factors) {
    requireAlgebraicAtom(f.unit, "scale");
    const s = Math.pow(linearScaleOf(f.unit), f.exponent);
    if (!Number.isFinite(s) || s === 0) {
      throw new ExpressionError(`Unit algebra produced a non-finite scale for "${f.unit.symbol}".`);
    }
    scale *= s;
  }
  if (!Number.isFinite(scale) || scale === 0) {
    throw new ExpressionError("Unit algebra produced a non-finite combined scale.");
  }
  return scale;
}
var EQUIVALENCE_REL_TOL = 1e-12;
function equivalentUnits(a, b, opts = {}) {
  const normA = normalizeUnitExpr(a, opts.limits);
  const normB = normalizeUnitExpr(b, opts.limits);
  if (normA.key === normB.key)
    return true;
  let dimA;
  let dimB;
  let scaleA;
  let scaleB;
  try {
    dimA = dimensionOfUnitExpr(a, opts.limits);
    dimB = dimensionOfUnitExpr(b, opts.limits);
    if (!dimensionsEqual(dimA, dimB))
      return false;
    scaleA = scaleOfUnitExpr(a, opts.limits);
    scaleB = scaleOfUnitExpr(b, opts.limits);
  } catch (error) {
    if (error instanceof ExpressionLimitError)
      throw error;
    return false;
  }
  const denom = Math.max(Math.abs(scaleA), Math.abs(scaleB), 1);
  if (Math.abs(scaleA - scaleB) / denom > EQUIVALENCE_REL_TOL)
    return false;
  const basisA = normA.factors.map((f) => f.unit.basis ?? "").filter((b2) => b2 !== "").sort();
  const basisB = normB.factors.map((f) => f.unit.basis ?? "").filter((b2) => b2 !== "").sort();
  if (JSON.stringify(basisA) !== JSON.stringify(basisB))
    return false;
  if (opts.ignoreKind === true)
    return true;
  const kindsA = normA.factors.map((f) => f.unit.metadata?.kind).filter((k) => k !== undefined);
  const kindsB = normB.factors.map((f) => f.unit.metadata?.kind).filter((k) => k !== undefined);
  if (kindsA.length === 0 && kindsB.length === 0)
    return true;
  if (kindsA.length !== kindsB.length)
    return false;
  const sortedA = [...kindsA].sort();
  const sortedB = [...kindsB].sort();
  const policy = opts.semanticPolicy ?? "semantic-aware";
  return sortedA.every((k, i) => areKindsCompatible(k, sortedB[i], policy));
}
var SUPERSCRIPT_VALUES = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
  "⁻": "-"
};
function tokenizeUnitExpr(input, limits) {
  if (input.length > limits.maxExpressionLength) {
    throw new ExpressionLimitError(`Unit expression exceeds maxExpressionLength ${limits.maxExpressionLength}.`);
  }
  const tokens = [];
  let i = 0;
  const pushOp = (op) => {
    tokens.push({ kind: "op", op });
  };
  while (i < input.length) {
    const ch = input[i];
    if (ch === " " || ch === "\t" || ch === `
`) {
      i++;
      continue;
    }
    if (ch === "(") {
      tokens.push({ kind: "lparen" });
      i++;
      continue;
    }
    if (ch === ")") {
      tokens.push({ kind: "rparen" });
      i++;
      continue;
    }
    if (ch === "*" || ch === "·" || ch === "⋅" || ch === "×") {
      pushOp("*");
      i++;
      continue;
    }
    if (ch === "/") {
      pushOp("/");
      i++;
      continue;
    }
    if (ch === "^") {
      pushOp("^");
      i++;
      continue;
    }
    if (SUPERSCRIPT_VALUES[ch] !== undefined) {
      let digits = "";
      while (i < input.length && SUPERSCRIPT_VALUES[input[i]] !== undefined) {
        digits += SUPERSCRIPT_VALUES[input[i]];
        i++;
      }
      const value = Number.parseInt(digits, 10);
      if (!Number.isInteger(value)) {
        throw new ExpressionError(`Invalid superscript exponent "${digits}".`);
      }
      tokens.push({ kind: "int", value });
      continue;
    }
    if (ch === "-" || ch >= "0" && ch <= "9") {
      let j2 = i;
      if (input[j2] === "-")
        j2++;
      if (j2 >= input.length || input[j2] < "0" || input[j2] > "9") {
        throw new ExpressionError(`Unexpected character "${ch}" in unit expression.`);
      }
      while (j2 < input.length && input[j2] >= "0" && input[j2] <= "9")
        j2++;
      tokens.push({ kind: "int", value: Number.parseInt(input.slice(i, j2), 10) });
      i = j2;
      continue;
    }
    let j = i;
    while (j < input.length && !` 	
()*/·⋅×^`.includes(input[j]) && SUPERSCRIPT_VALUES[input[j]] === undefined && !(input[j] >= "0" && input[j] <= "9")) {
      j++;
    }
    if (j === i) {
      throw new ExpressionError(`Unexpected character "${input[i]}" in unit expression.`);
    }
    tokens.push({ kind: "unit", symbol: input.slice(i, j) });
    i = j;
  }
  return tokens;
}
var UnitExprParser = class {
  constructor(tokens, registry, limits) {
    this.tokens = tokens;
    this.registry = registry;
    this.limits = limits;
  }
  tokens;
  registry;
  limits;
  pos = 0;
  nodes = 0;
  parse() {
    if (this.tokens.length === 0) {
      throw new ExpressionError("Empty unit expression.");
    }
    const expr = this.parseMulDiv(1);
    if (this.pos < this.tokens.length) {
      throw new ExpressionError("Unexpected trailing tokens in unit expression.");
    }
    return expr;
  }
  countNode() {
    if (++this.nodes > this.limits.maxAstNodes) {
      throw new ExpressionLimitError(`Unit expression exceeds maxAstNodes ${this.limits.maxAstNodes}.`);
    }
  }
  parseMulDiv(depth) {
    this.checkDepth(depth);
    let left = this.parsePow(depth);
    for (;; ) {
      const t = this.tokens[this.pos];
      if (t?.kind !== "op" || t.op !== "*" && t.op !== "/")
        return left;
      const op = t.op;
      this.pos++;
      this.countNode();
      const right = this.parsePow(depth);
      left = op === "*" ? freeze({ kind: "mul", left, right }) : freeze({ kind: "div", numerator: left, denominator: right });
    }
  }
  checkDepth(depth) {
    if (depth > this.limits.maxDepth) {
      throw new ExpressionLimitError(`Unit expression exceeds maxDepth ${this.limits.maxDepth}.`);
    }
  }
  parsePow(depth) {
    let base = this.parsePrimary(depth);
    for (;; ) {
      const t = this.tokens[this.pos];
      if (t?.kind === "op" && t.op === "^") {
        this.pos++;
        const exp = this.tokens[this.pos];
        if (exp?.kind !== "int") {
          throw new ExpressionError('Expected integer exponent after "^".');
        }
        this.pos++;
        base = this.applyExponent(base, exp.value);
      } else if (t?.kind === "int") {
        this.pos++;
        base = this.applyExponent(base, t.value);
      } else {
        return base;
      }
    }
  }
  applyExponent(base, exponent) {
    this.countNode();
    if (Math.abs(exponent) > this.limits.maxExponent) {
      throw new ExpressionLimitError(`Unit power exponent |${exponent}| exceeds maxExponent ${this.limits.maxExponent}.`);
    }
    return freeze({ kind: "pow", base, exponent });
  }
  parsePrimary(depth) {
    this.checkDepth(depth);
    const t = this.tokens[this.pos];
    if (t?.kind === "lparen") {
      this.pos++;
      this.countNode();
      const inner = this.parseMulDiv(depth + 1);
      const close = this.tokens[this.pos];
      if (close?.kind !== "rparen") {
        throw new ExpressionError("Unbalanced parenthesis in unit expression.");
      }
      this.pos++;
      return inner;
    }
    if (t?.kind === "int" && t.value === 1) {
      this.pos++;
      this.countNode();
      return freeze({ kind: "one" });
    }
    if (t?.kind === "unit") {
      this.pos++;
      this.countNode();
      let unit;
      try {
        unit = this.registry.resolve(t.symbol);
      } catch (error) {
        throw new ExpressionError(`Unknown unit "${t.symbol}" in unit expression (${error.message}).`);
      }
      return freeze({ kind: "atom", unit });
    }
    throw new ExpressionError("Expected a unit or '(' in unit expression.");
  }
};
function parseUnitExpression(text, registry = defaultUnitRegistry, limits) {
  if (typeof text !== "string" || text.trim().length === 0) {
    throw new ExpressionError("Unit expression text must be a non-empty string.");
  }
  const resolved = resolveLimits2(limits);
  let core = text;
  let basis;
  const dmMatch = /^(.*)\s+DM$/.exec(text);
  const asFedMatch = /^(.*)\s+asFed$/.exec(text);
  if (dmMatch?.[1] !== undefined && dmMatch[1].trim().length > 0) {
    core = dmMatch[1].trim();
    basis = "DM";
  } else if (asFedMatch?.[1] !== undefined && asFedMatch[1].trim().length > 0) {
    core = asFedMatch[1].trim();
    basis = "asFed";
  }
  const tokens = tokenizeUnitExpr(core, resolved);
  const expr = new UnitExprParser(tokens, registry, resolved).parse();
  if (basis === undefined)
    return expr;
  if (expr.kind !== "atom") {
    throw new ExpressionError("Basis tags attach to single units in unit-factor expressions (use toUnit() for composites).");
  }
  return atom(makeUnit({
    id: expr.unit.id,
    symbol: expr.unit.symbol,
    name: expr.unit.name,
    aliases: [...expr.unit.aliases],
    dimension: expr.unit.dimension,
    conversion: expr.unit.conversion,
    basis,
    label: expr.unit.label,
    metadata: expr.unit.metadata ? { ...expr.unit.metadata } : undefined
  }));
}
var seedValidationRegistry = createRegistry({ packs: [SI_PACK] });
var DerivedUnitRegistry = class {
  defs = /* @__PURE__ */ new Map;
  constructor(seed2 = defaultDerivedUnits()) {
    for (const def of seed2)
      this.define(def);
  }
  define(def) {
    if (!def || typeof def !== "object" || Array.isArray(def)) {
      throw new UnitEngineError("Derived unit definition must be a plain object.");
    }
    if (typeof def.name !== "string" || def.name.trim().length === 0) {
      throw new UnitEngineError("Derived unit definition needs a non-empty name.");
    }
    if (this.defs.has(def.name)) {
      throw new UnitEngineError(`Derived unit "${def.name}" is already defined.`);
    }
    if (typeof def.definition !== "string" || def.definition.trim().length === 0) {
      throw new UnitEngineError(`Derived unit "${def.name}" needs a non-empty definition.`);
    }
    if (typeof def.description !== "string" && def.description !== undefined) {
      throw new UnitEngineError(`Derived unit "${def.name}" description must be a string.`);
    }
    parseUnitExpression(def.definition, seedValidationRegistry);
    this.defs.set(def.name, Object.freeze({ ...def }));
  }
  has(name) {
    return this.defs.has(name);
  }
  require(name) {
    const def = this.defs.get(name);
    if (!def)
      throw new UnitEngineError(`Unknown derived unit "${name}".`);
    return def;
  }
  list() {
    return [...this.defs.keys()].sort();
  }
  expand(name, registry = defaultUnitRegistry, limits) {
    const resolved = resolveLimits2(limits);
    const def = this.require(name);
    return this.expandText(def.definition, registry, resolved, 1);
  }
  expandText(text, registry, limits, depth) {
    if (depth > limits.maxDerivedExpansionDepth) {
      throw new ExpressionLimitError(`Derived-unit expansion exceeds maxDerivedExpansionDepth ${limits.maxDerivedExpansionDepth}.`);
    }
    const parsed = parseUnitExpression(text, registry, limits);
    const norm = normalizeUnitExpr(parsed, limits);
    let out = one();
    for (const f of norm.factors) {
      const nested = this.defs.get(f.unit.symbol);
      const base = nested !== undefined ? powUnitExpr(this.expandText(nested.definition, registry, limits, depth + 1), f.exponent) : powUnitExpr(atom(f.unit), f.exponent);
      out = multiplyUnits2(out, base);
    }
    return out;
  }
  matchDerived(expr, registry = defaultUnitRegistry, limits) {
    for (const name of this.list()) {
      try {
        const expanded = this.expand(name, registry, limits);
        if (equivalentUnits(expr, expanded, { limits, ignoreKind: true }))
          return name;
      } catch {
        continue;
      }
    }
    return;
  }
};
function defaultDerivedUnits() {
  return [
    { name: "N", definition: "kg*m/s^2", description: "newton" },
    { name: "Pa", definition: "N/m^2", description: "pascal" },
    {
      name: "J",
      definition: "N*m",
      description: "joule (structural; engine E dimension separate)"
    },
    { name: "W", definition: "J/s", description: "watt" },
    { name: "Hz", definition: "1/s", description: "hertz" },
    { name: "C", definition: "A*s", description: "coulomb" },
    { name: "V", definition: "W/A", description: "volt" },
    { name: "ohm", definition: "V/A", description: "ohm (ASCII name; symbol Ω)" }
  ];
}
var defaultDerivedUnitRegistry = new DerivedUnitRegistry;
var DEFAULT_LIMITS = Object.freeze({
  maxConstants: 1024,
  maxAliasesPerConstant: 8,
  maxMetadataKeys: 32,
  maxMetadataDepth: 4,
  maxSerializedChars: 1048576
});
var SI_PHYSICS_CONSTANT_DEFS = Object.freeze([
  {
    id: "speedOfLight",
    symbol: "c",
    aliases: ["lightspeed"],
    value: 299792458,
    unit: "m/s",
    exact: true,
    description: "Speed of light in vacuum",
    source: "SI Brochure (BIPM), 9th edition",
    reference: "SI defining constant (2019 redefinition)",
    version: 1
  },
  {
    id: "planckConstant",
    symbol: "h",
    value: 6.62607015e-34,
    unit: "J*s",
    exact: true,
    description: "Planck constant",
    source: "SI Brochure (BIPM), 9th edition",
    reference: "SI defining constant (2019 redefinition)",
    version: 1
  },
  {
    id: "elementaryCharge",
    symbol: "e",
    value: 1.602176634e-19,
    unit: "C",
    exact: true,
    description: "Elementary charge",
    source: "SI Brochure (BIPM), 9th edition",
    reference: "SI defining constant (2019 redefinition)",
    version: 1
  },
  {
    id: "avogadroConstant",
    symbol: "NA",
    value: 6.02214076e23,
    unit: "mol^-1",
    exact: true,
    description: "Avogadro constant",
    source: "SI Brochure (BIPM), 9th edition",
    reference: "SI defining constant (2019 redefinition)",
    version: 1
  },
  {
    id: "boltzmannConstant",
    symbol: "kB",
    value: 1.380649e-23,
    unit: "J/K",
    exact: true,
    description: "Boltzmann constant",
    source: "SI Brochure (BIPM), 9th edition",
    reference: "SI defining constant (2019 redefinition)",
    version: 1
  },
  {
    id: "standardGravity",
    symbol: "g0",
    value: 9.80665,
    unit: "m/s^2",
    exact: true,
    description: "Standard acceleration of gravity",
    source: "CGPM, 3rd meeting (1901); conventional exact value",
    reference: "Conventional exact value gn = 9.80665 m/s²",
    version: 1
  },
  {
    id: "newtonianGravitation",
    symbol: "G",
    value: 6.6743e-11,
    unit: "m^3/(kg*s^2)",
    uncertainty: 1.5e-15,
    exact: false,
    description: "Newtonian constant of gravitation",
    source: "CODATA 2018 recommended values (Tiesinga et al., RMP 2021)",
    reference: "CODATA 2018: 6.67430(15)e-11 m³·kg⁻¹·s⁻²",
    version: 1,
    provenance: {
      organization: "CODATA Task Group",
      publication: "RMP 93, 025010 (2021)",
      revision: "2018"
    }
  }
]);
var DEFAULT_LIMITS2 = Object.freeze({
  maxObservations: 1e5,
  maxMatrixDimension: 32,
  maxVariables: 256,
  maxSerializedChars: 1048576,
  maxMetadataDepth: 4
});
var DEFAULT_LIMITS3 = Object.freeze({
  maxProfiles: 64,
  maxUnitsPerProfile: 4096,
  maxMappings: 1024,
  maxInheritanceDepth: 16,
  maxSerializedChars: 1048576
});
var BASE_DIMENSION_CATEGORIES = Object.freeze({
  "M^1": "mass",
  "L^1": "length",
  "T^1": "time",
  "Temp^1": "temperature",
  "E^1": "energy",
  "I^1": "electric current",
  "Substance^1": "amount of substance",
  "J^1": "luminous intensity",
  "N^1": "count",
  "C^1": "currency"
});
function systemSymbols(system) {
  const symbols = /* @__PURE__ */ new Set;
  for (const u of system.units)
    symbols.add(u.symbol);
  if (system.aliases) {
    for (const target of Object.values(system.aliases))
      symbols.add(target);
  }
  return [...symbols].sort();
}
function buildProfile(id, version, displayName, description, unitSystem, system, preferredUnits) {
  return Object.freeze({
    id,
    version,
    displayName,
    description,
    unitSystem,
    preferredUnits: Object.freeze({ ...preferredUnits }),
    allowedUnits: Object.freeze(systemSymbols(system)),
    deprecatedUnits: Object.freeze({}),
    symbolConventions: Object.freeze({ multiplication: "·", power: "superscript" }),
    formatting: Object.freeze({ notation: "standard", decimals: 2 }),
    conversionPolicy: Object.freeze({ allowAffine: true, rejectNonlinear: true }),
    referenceData: Object.freeze({}),
    metadata: Object.freeze({ standard: displayName })
  });
}
function dk(dim) {
  return dimensionKey(defineDimension(dim));
}
var FORCE = { M: 1, L: 1, T: -2 };
var PRESSURE = { M: 1, L: -1, T: -2 };
var POWER = { E: 1, T: -1 };
var FREQUENCY = { T: -1 };
var SI_PROFILE = buildProfile("si", "1.0.0", "SI", "SI base and derived units with SI formatting conventions.", "si", SI_SYSTEM, {
  "M^1": "kg",
  "L^1": "m",
  "T^1": "s",
  "Temp^1": "K",
  "E^1": "J",
  "I^1": "A",
  "Substance^1": "mol",
  "J^1": "cd",
  "N^1": "IU",
  "C^1": "cur",
  [dk(FORCE)]: "N",
  [dk(PRESSURE)]: "Pa",
  [dk(POWER)]: "W",
  [dk(FREQUENCY)]: "Hz"
});
var CGS_PROFILE = buildProfile("cgs", "1.0.0", "CGS", "Centimetre–gram–second units.", "cgs", CGS_SYSTEM, {
  "M^1": "g",
  "L^1": "cm",
  "T^1": "s",
  "E^1": "erg",
  "Temp^1": "K",
  [dk(FORCE)]: "dyn",
  [dk(FREQUENCY)]: "Hz"
});
var IMPERIAL_PROFILE = buildProfile("imperial", "1.0.0", "Imperial", "Imperial customary units (UK).", "imperial", IMPERIAL_SYSTEM, {
  "M^1": "lb",
  "L^1": "ft",
  "T^1": "s",
  "Temp^1": "°F",
  [dk(FORCE)]: "lbf",
  [dk(PRESSURE)]: "psi",
  [dk(FREQUENCY)]: "Hz"
});
var US_CUSTOMARY_PROFILE = buildProfile("us-customary", "1.0.0", "US customary", "US customary units.", "us-customary", US_CUSTOMARY_SYSTEM, {
  "M^1": "lb",
  "L^1": "ft",
  "T^1": "s",
  "Temp^1": "°F",
  "L^3": "gal",
  [dk(FORCE)]: "lbf",
  [dk(PRESSURE)]: "psi",
  [dk(FREQUENCY)]: "Hz"
});
var DEFAULT_LIMITS4 = Object.freeze({
  maxExtensionEntries: 4096,
  maxSources: 64,
  maxInterchangeChars: 1048576,
  maxInterchangeObservations: 1e5
});
var DEG_PER_RAD = Math.PI / 180;
var ARCMIN_PER_RAD = DEG_PER_RAD / 60;
var ARCSEC_PER_RAD = ARCMIN_PER_RAD / 60;
var REV_PER_RAD = 2 * Math.PI;
var ANGLE_PACK = Object.freeze({
  name: "angle",
  version: "1.0.0",
  displayName: "Angle and solid-angle units",
  description: "Plane-angle (rad, deg, arcmin, arcsec, rev) and solid-angle (sr) units. Dimensionless per SI with explicit semantic kinds for opt-in safety.",
  units: Object.freeze([
    {
      symbol: "rad",
      dimension: DIMENSIONLESS,
      toBaseFactor: 1,
      label: "radian",
      metadata: { system: "SI", standard: "SI", category: "plane angle", kind: "angle" }
    },
    {
      symbol: "deg",
      dimension: DIMENSIONLESS,
      toBaseFactor: DEG_PER_RAD,
      label: "degree",
      metadata: { system: "SI", standard: "SI accepted", category: "plane angle", kind: "angle" }
    },
    {
      symbol: "arcmin",
      dimension: DIMENSIONLESS,
      toBaseFactor: ARCMIN_PER_RAD,
      label: "arcminute",
      metadata: { system: "general", category: "plane angle", kind: "angle" }
    },
    {
      symbol: "arcsec",
      dimension: DIMENSIONLESS,
      toBaseFactor: ARCSEC_PER_RAD,
      label: "arcsecond",
      metadata: { system: "general", category: "plane angle", kind: "angle" }
    },
    {
      symbol: "rev",
      dimension: DIMENSIONLESS,
      toBaseFactor: REV_PER_RAD,
      label: "revolution",
      metadata: { system: "general", category: "plane angle", kind: "angle" }
    },
    {
      symbol: "sr",
      dimension: DIMENSIONLESS,
      toBaseFactor: 1,
      label: "steradian",
      metadata: {
        system: "SI",
        standard: "SI",
        category: "solid angle",
        kind: "solid-angle"
      }
    }
  ]),
  aliases: Object.freeze({
    radian: "rad",
    degree: "deg",
    revolution: "rev",
    turn: "rev",
    steradian: "sr"
  }),
  metadata: Object.freeze({ standard: "SI", source: "SI Brochure (BIPM), 9th edition" })
});
var SECOND_PER_DAY3 = (() => {
  const def = ATOMIC_UNITS.find((d) => d.symbol === "s");
  if (!def)
    throw new Error('RADIATION pack: expected atomic unit "s" in ATOMIC_UNITS');
  return def.toBaseFactor;
})();
var BQ_PER_BASE = 1 / SECOND_PER_DAY3;
var CI_PER_BASE = 37000000000 * BQ_PER_BASE;
var JOULE_PER_MCAL3 = 0.239006 / 1e6;
var GY_PER_BASE = JOULE_PER_MCAL3;
var DOSE_DIM = defineDimension({ E: 1, M: -1 });
var RADIATION_PACK = Object.freeze({
  name: "radiation",
  version: "1.0.0",
  displayName: "Radioactivity and radiation-dose units",
  description: "Activity (Bq, Ci) and dose (Gy, rd, Sv, rem) units with explicit semantic kinds. No medical dosimetry logic — units and dimensions only.",
  units: Object.freeze([
    {
      symbol: "Bq",
      dimension: defineDimension({ T: -1 }),
      toBaseFactor: BQ_PER_BASE,
      label: "becquerel",
      metadata: {
        prefixable: true,
        system: "SI",
        standard: "SI",
        category: "activity",
        kind: "activity"
      }
    },
    {
      symbol: "Ci",
      dimension: defineDimension({ T: -1 }),
      toBaseFactor: CI_PER_BASE,
      label: "curie",
      metadata: { system: "general", category: "activity", kind: "activity" }
    },
    {
      symbol: "Gy",
      dimension: DOSE_DIM,
      toBaseFactor: GY_PER_BASE,
      label: "gray",
      metadata: {
        prefixable: true,
        system: "SI",
        standard: "SI",
        category: "absorbed dose",
        kind: "absorbed-dose"
      }
    },
    {
      symbol: "rd",
      dimension: DOSE_DIM,
      toBaseFactor: GY_PER_BASE / 100,
      label: "rad (radiation absorbed dose)",
      metadata: { system: "general", category: "absorbed dose", kind: "absorbed-dose" }
    },
    {
      symbol: "Sv",
      dimension: DOSE_DIM,
      toBaseFactor: GY_PER_BASE,
      label: "sievert",
      metadata: {
        prefixable: true,
        system: "SI",
        standard: "SI",
        category: "equivalent dose",
        kind: "equivalent-dose"
      }
    },
    {
      symbol: "rem",
      dimension: DOSE_DIM,
      toBaseFactor: GY_PER_BASE / 100,
      label: "rem",
      metadata: { system: "general", category: "equivalent dose", kind: "equivalent-dose" }
    }
  ]),
  aliases: Object.freeze({
    becquerel: "Bq",
    curie: "Ci",
    gray: "Gy",
    rad_dose: "rd",
    sievert: "Sv"
  }),
  metadata: Object.freeze({
    standard: "SI + conventional",
    source: "SI Brochure (Bq, Gy, Sv); 1 Ci = 3.7e10 Bq exact (conventional)"
  })
});
var AU_PER_M = 149597870700;
var LIGHT_YEAR_PER_M = 299792458 * 31557600;
var PARSEC_PER_M = 648000 / Math.PI * AU_PER_M;
var ASTRONOMY_PACK = Object.freeze({
  name: "astronomy",
  version: "1.0.0",
  displayName: "Astronomical distance units",
  description: "Generic astronomical distances (AU, light-year, parsec). Definitions and dimensions only — no formulas.",
  units: Object.freeze([
    {
      symbol: "AU",
      dimension: Dim.Length,
      toBaseFactor: AU_PER_M,
      label: "astronomical unit",
      metadata: { system: "astronomical", standard: "IAU 2012", category: "distance" }
    },
    {
      symbol: "lyr",
      dimension: Dim.Length,
      toBaseFactor: LIGHT_YEAR_PER_M,
      label: "light-year",
      metadata: { system: "astronomical", category: "distance" }
    },
    {
      symbol: "pc",
      dimension: Dim.Length,
      toBaseFactor: PARSEC_PER_M,
      label: "parsec",
      metadata: {
        prefixable: true,
        system: "astronomical",
        standard: "IAU 2015",
        category: "distance"
      }
    }
  ]),
  aliases: Object.freeze({
    astronomicalunit: "AU",
    lightyear: "lyr",
    parsec: "pc"
  }),
  metadata: Object.freeze({
    standard: "IAU",
    source: "IAU 2012 Resolution B2 (AU); IAU 2015 Resolution B2 (pc)"
  })
});
var INFO = Dim.Information;
var INFORMATION_PACK = Object.freeze({
  name: "information",
  version: "1.0.0",
  displayName: "Digital information units",
  description: "Bit/byte with explicit decimal-vs-binary prefix separation (IEC 80000-13). Dedicated Info dimension.",
  units: Object.freeze([
    {
      symbol: "bit",
      dimension: INFO,
      toBaseFactor: 1,
      label: "bit",
      metadata: {
        prefixable: true,
        system: "IEC",
        standard: "IEC 80000-13",
        category: "information",
        kind: "information"
      }
    },
    {
      symbol: "byte",
      dimension: INFO,
      toBaseFactor: 8,
      label: "byte",
      metadata: {
        prefixable: true,
        system: "IEC",
        standard: "IEC 80000-13",
        category: "information",
        kind: "information"
      }
    },
    {
      symbol: "KiB",
      dimension: INFO,
      toBaseFactor: 8 * 1024,
      label: "kibibyte",
      metadata: {
        system: "IEC",
        standard: "IEC 80000-13",
        category: "information",
        kind: "information"
      }
    },
    {
      symbol: "MiB",
      dimension: INFO,
      toBaseFactor: 8 * 1024 * 1024,
      label: "mebibyte",
      metadata: {
        system: "IEC",
        standard: "IEC 80000-13",
        category: "information",
        kind: "information"
      }
    },
    {
      symbol: "GiB",
      dimension: INFO,
      toBaseFactor: 8 * 1024 * 1024 * 1024,
      label: "gibibyte",
      metadata: {
        system: "IEC",
        standard: "IEC 80000-13",
        category: "information",
        kind: "information"
      }
    }
  ]),
  aliases: Object.freeze({
    octet: "byte",
    B: "byte"
  }),
  metadata: Object.freeze({ standard: "IEC 80000-13", source: "1 byte = 8 bit (conventional)" })
});

// calc/consumption/calculator.ts
function isFiniteNumber2(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function validateWeight(weightKg) {
  if (!isFiniteNumber2(weightKg)) {
    throw new InvalidConsumptionWeightError("weightKg", `expected a finite number, received ${JSON.stringify(weightKg)}`, weightKg);
  }
  if (weightKg <= 0) {
    throw new InvalidConsumptionWeightError("weightKg", `must be greater than zero, received ${weightKg}`, weightKg);
  }
  return weightKg;
}
function validateRange2(range) {
  if (range === null || typeof range !== "object" || Array.isArray(range)) {
    throw new InvalidConsumptionRangeError("input", "range", "expected a consumption range object", range);
  }
  const r = range;
  if (!isFiniteNumber2(r.lowEnd)) {
    throw new InvalidConsumptionRangeError("input", "range.lowEnd", `expected a finite number, received ${JSON.stringify(r.lowEnd)}`, r.lowEnd);
  }
  if (!isFiniteNumber2(r.highEnd)) {
    throw new InvalidConsumptionRangeError("input", "range.highEnd", `expected a finite number, received ${JSON.stringify(r.highEnd)}`, r.highEnd);
  }
  if (r.lowEnd < 0) {
    throw new InvalidConsumptionRangeError("input", "range.lowEnd", `must be non-negative, received ${r.lowEnd}`, r.lowEnd);
  }
  if (r.highEnd < 0) {
    throw new InvalidConsumptionRangeError("input", "range.highEnd", `must be non-negative, received ${r.highEnd}`, r.highEnd);
  }
  if (r.lowEnd > r.highEnd) {
    throw new InvalidConsumptionRangeError("input", "range", `low-end ${r.lowEnd} exceeds high-end ${r.highEnd} (reversed range)`, [r.lowEnd, r.highEnd]);
  }
  if (r.unit !== "%") {
    throw new InvalidConsumptionRangeError("input", "range.unit", `expected "%", received ${JSON.stringify(r.unit)}`, r.unit);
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
      expression: "DFI = (consumption / 100) × weight",
      operands: new Map([
        ["consumptionLow", range.lowEnd],
        ["consumptionHigh", range.highEnd],
        ["weightKg", weightKg]
      ]),
      operandUnits: new Map([
        ["consumptionLow", "%"],
        ["consumptionHigh", "%"],
        ["weightKg", "kg"]
      ]),
      substitutedValues: new Map([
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
      timestamp: new Date().toISOString(),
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
      timestamp: new Date().toISOString(),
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
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "HORSE_DFI-01",
          reason: "unsupported species",
          species
        },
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
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: { stepId: "HORSE_DFI-01", result: "species cleared: horse" }
    });
  }
  const consumptionRange = resolveConsumptionRange({ species, status }, undefined, traceContext);
  const dfi = calculateDailyFeedIntake({ range: consumptionRange, weightKg }, traceContext);
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "HORSE_DFI-04",
      sequence: traceContext.collector.getEventCount(),
      timestamp: new Date().toISOString(),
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
      timestamp: new Date().toISOString(),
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
export {
  ConsumptionDataLoadError,
  ConsumptionError,
  HorseConsumptionProvider,
  InvalidConsumptionDataError,
  InvalidConsumptionRangeError,
  InvalidConsumptionWeightError,
  MissingTotalConsumptionError,
  UnknownHorseStatusError,
  UnsupportedConsumptionSpeciesError,
  calculateDailyFeedIntake,
  dailyFeedIntake,
  loadCanonicalHorseConsumption,
  resolveConsumptionRange
};

//# debugId=A59CF4F49D2C0BB564756E2164756E21
