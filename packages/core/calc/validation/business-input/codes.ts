//==========================================================================================//
//  Business Input Validation — Error Codes                                                 //
//  Stable, machine-readable error codes.                                                   //
//==========================================================================================//

// -----------------------------------------------------------------------------
// General codes (species-agnostic)
// -----------------------------------------------------------------------------

export const ValidationErrorCode = {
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
  AGE_BELOW_FORMULATION_MINIMUM: "AGE_BELOW_FORMULATION_MINIMUM",
} as const;

export type ValidationErrorCode =
  (typeof ValidationErrorCode)[keyof typeof ValidationErrorCode];

// -----------------------------------------------------------------------------
// Horse-specific codes (all grounded in actual source behavior)
// -----------------------------------------------------------------------------

export const HorseValidationErrorCode = {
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
  HORSE_AGE_BELOW_FORMULATION_MINIMUM: "HORSE_AGE_BELOW_FORMULATION_MINIMUM",
} as const;

export type HorseValidationErrorCode =
  (typeof HorseValidationErrorCode)[keyof typeof HorseValidationErrorCode];

// -----------------------------------------------------------------------------
// Feed eligibility codes (Horse)
// Grounded in canonical data: feeds.json type field, dietProportion.json,
// HORSE_STATUS_IDS. Display names are never used for matching.
// -----------------------------------------------------------------------------

export const FeedValidationErrorCode = {
  // Species handling (reused general codes)
  SPECIES_UNKNOWN: ValidationErrorCode.SPECIES_UNKNOWN,
  SPECIES_KNOWN_BUT_UNIMPLEMENTED:
    ValidationErrorCode.SPECIES_KNOWN_BUT_UNIMPLEMENTED,
  SPECIES_NO_SELECTABLE_STATUSES:
    ValidationErrorCode.SPECIES_NO_SELECTABLE_STATUSES,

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
  GROUP_NOT_ALLOWED: "FEED_GROUP_NOT_ALLOWED",
} as const;

export type FeedValidationErrorCode =
  (typeof FeedValidationErrorCode)[keyof typeof FeedValidationErrorCode];
