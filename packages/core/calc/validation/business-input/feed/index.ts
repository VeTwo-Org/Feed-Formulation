//==========================================================================================//
//  Business Input Validation — Feed Eligibility — Public API                               //
//==========================================================================================//

export type {
  CandidateFeedResult,
  CandidateListResult,
  FeedEligibilityResult,
  FeedEligibilityFailure,
  FeedEligibilitySuccess,
  ValidatedFeedEligibility,
} from "./types";
export { validateFeedEligibility, evaluateCandidateFeeds } from "./validator";
export { FeedValidationErrorCode } from "../codes";
