//==========================================================================================//
//  Business Input Validation — Horse Rules                                                 //
//  Derived from canonical source: HorseParameterSchema, HORSE_REQUIRED_PARAMETERS,         //
//  HORSE_OPTIONAL_PARAMETERS, and resolver cross-field constraints.                        //
//  No duplicate status lists — status IDs come from HORSE_STATUS_IDS.                      //
//==========================================================================================//

import {
  HORSE_STATUS_IDS,
  HorseParameterSchema,
  HORSE_REQUIRED_PARAMETERS,
  HORSE_OPTIONAL_PARAMETERS,
} from "../../../animal-status";
import type {
  ConditionalRequirement,
  NumericBounds,
  StatusInputRequirements,
} from "../types";

// -----------------------------------------------------------------------------
// Status category detection (pattern-based, not a hardcoded duplicate list)
// -----------------------------------------------------------------------------

export type HorseStatusCategory =
  "growing" | "worker" | "maintained" | "breeder-male" | "breeder-female";

export function categorizeHorseStatus(
  statusId: string,
): HorseStatusCategory | null {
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

// -----------------------------------------------------------------------------
// Parameter requirement derivation per category
// -----------------------------------------------------------------------------

function categoryRequiredFields(
  category: HorseStatusCategory,
): readonly string[] {
  switch (category) {
    case "growing":
      return [...HORSE_REQUIRED_PARAMETERS]; // ageInMonths only
    case "worker":
      return [
        ...HORSE_REQUIRED_PARAMETERS,
        "productionCategory",
        "workIntensity",
      ];
    case "maintained":
      return [
        ...HORSE_REQUIRED_PARAMETERS,
        "productionCategory",
        "maintenanceLevel",
      ];
    case "breeder-male":
      return [
        ...HORSE_REQUIRED_PARAMETERS,
        "productionCategory",
        "sex",
        "isBreeding",
      ];
    case "breeder-female":
      return [...HORSE_REQUIRED_PARAMETERS, "productionCategory", "sex"];
  }
}

function categoryOptionalFields(
  category: HorseStatusCategory,
): readonly string[] {
  return HORSE_OPTIONAL_PARAMETERS;
}

function categoryConditionalFields(
  category: HorseStatusCategory,
): Record<string, ConditionalRequirement> {
  const base: Record<string, ConditionalRequirement> = {};

  switch (category) {
    case "growing":
      base["workIntensity"] = {
        when: "age between 13 and 23 months (growing work-intensity statuses)",
        required: ["workIntensity"],
      };
      break;
    case "breeder-female":
      base["pregnancyMonth"] = {
        when: "pregnant status (pregnant_1m..11m)",
        required: ["pregnancyMonth"],
      };
      base["lactationMonth"] = {
        when: "lactating status (lactating_1m..6m)",
        required: ["lactationMonth"],
      };
      break;
  }

  return base;
}

function categoryForbiddenFields(
  category: HorseStatusCategory,
): readonly string[] {
  switch (category) {
    case "growing":
      return [
        "productionCategory",
        "maintenanceLevel",
        "isBreeding",
        "pregnantMonth",
        "lactatingMonth",
        "breedingStatus",
        "pregnancyMonth",
        "lactationMonth",
      ];
    case "worker":
      return [
        "maintenanceLevel",
        "isBreeding",
        "pregnantMonth",
        "lactatingMonth",
        "breedingStatus",
        "pregnancyMonth",
        "lactationMonth",
      ];
    case "maintained":
      return [
        "workIntensity",
        "isBreeding",
        "pregnantMonth",
        "lactatingMonth",
        "breedingStatus",
        "pregnancyMonth",
        "lactationMonth",
      ];
    case "breeder-male":
      return [
        "pregnantMonth",
        "lactatingMonth",
        "pregnancyMonth",
        "lactationMonth",
        "workIntensity",
        "maintenanceLevel",
      ];
    case "breeder-female":
      return ["isBreeding", "workIntensity", "maintenanceLevel"];
  }
}

// -----------------------------------------------------------------------------
// Numeric bounds (from HorseParameterSchema)
// -----------------------------------------------------------------------------

export const HORSE_NUMERIC_BOUNDS: Record<string, NumericBounds> = {
  ageInMonths: { min: 0 },
  pregnantMonth: { min: 1, max: 11 },
  pregnancyMonth: { min: 1, max: 11 },
  lactatingMonth: { min: 1, max: 6 },
  lactationMonth: { min: 1, max: 6 },
};

// -----------------------------------------------------------------------------
// Type descriptions (from HorseParameterSchema)
// -----------------------------------------------------------------------------

export const HORSE_PARAMETER_TYPES: Record<string, string> = {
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
  working: "boolean",
};

// -----------------------------------------------------------------------------
// Units
// -----------------------------------------------------------------------------

export const HORSE_PARAMETER_UNITS: Record<string, string> = {
  ageInMonths: "months",
  pregnantMonth: "months",
  pregnancyMonth: "months",
  lactatingMonth: "months",
  lactationMonth: "months",
};

// -----------------------------------------------------------------------------
// Status input requirements builder
// -----------------------------------------------------------------------------

export function buildHorseStatusInputRequirements(
  statusId: string,
): StatusInputRequirements | null {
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
        `Status "${statusId}" has no recognized category; conditional requirements cannot be derived.`,
      ],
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
    unsupported: [],
  };
}

// -----------------------------------------------------------------------------
// Display name check (display names are not canonical IDs)
// -----------------------------------------------------------------------------

export function isCanonicalHorseStatusId(value: string): boolean {
  return HORSE_STATUS_IDS.includes(value);
}
