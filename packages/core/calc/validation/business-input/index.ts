//==========================================================================================//
//  Business Input Validation — Public API                                                  //
//==========================================================================================//

export type {
  ValidationIssue,
  ValidationResult,
  ValidationSuccess,
  ValidationFailure,
  ValidatedAnimalInput,
  SpeciesValidationSupport,
  StatusInputRequirements,
  NumericBounds,
  ConditionalRequirement,
  ConfigIssue,
} from "./types";
export { ValidationErrorCode, HorseValidationErrorCode } from "./codes";
export {
  ok,
  fail,
  failWith,
  unknownSpecies,
  knownButUnimplemented,
  noSelectableStatuses,
  configMissing,
  speciesSupportResult,
} from "./result";
export {
  classifySpecies,
  validateAnimalInput,
  getStatusInputRequirements,
} from "./species";

// -----------------------------------------------------------------------------
// Pipeline (staged pre-calculation validation)
// -----------------------------------------------------------------------------

export type {
  PipelineInput,
  PipelineResult,
  PipelineSuccess,
  PipelineFailure,
  ValidatedBusinessInput,
  PipelineErrorCode,
} from "./pipeline/types";
export { validateBusinessInput } from "./pipeline/validator";
export {
  validateAndCalculateDailyFeedIntake,
  validateAndFormulate,
} from "./pipeline/guarded";

// -----------------------------------------------------------------------------
// Feed eligibility
// -----------------------------------------------------------------------------

export { validateFeedEligibility, evaluateCandidateFeeds } from "./feed";
export type {
  CandidateFeedResult,
  CandidateListResult,
  FeedEligibilityResult,
  FeedEligibilityFailure,
  FeedEligibilitySuccess,
  ValidatedFeedEligibility,
} from "./feed/types";
