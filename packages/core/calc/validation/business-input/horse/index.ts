//==========================================================================================//
//  Business Input Validation — Horse Public API                                            //
//==========================================================================================//

export type {
  ValidationIssue,
  ValidationResult,
  ValidatedAnimalInput,
} from "../types";
export { HorseValidationErrorCode } from "../codes";
export { validateHorseInput } from "./validator";
export {
  buildHorseStatusInputRequirements,
  categorizeHorseStatus,
  type HorseStatusCategory,
  isCanonicalHorseStatusId,
  HORSE_NUMERIC_BOUNDS,
  HORSE_PARAMETER_TYPES,
  HORSE_PARAMETER_UNITS,
} from "./rules";
