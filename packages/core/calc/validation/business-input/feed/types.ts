//==========================================================================================//
//  Business Input Validation — Feed Eligibility Types                                      //
//  Shared contracts for feed material eligibility validation.                              //
//==========================================================================================//

import type { ValidationIssue } from "../types";

// -----------------------------------------------------------------------------
// Feed eligibility result value
// -----------------------------------------------------------------------------

export interface ValidatedFeedEligibility {
  readonly species: string;
  readonly statusId: string;
  readonly feedId: string;
  readonly feedType: string; // canonical feed type from catalog (e.g. "roughage")
  readonly feedGroup: "hay" | "conc"; // resolved diet group from classification
  readonly enabled: boolean; // true iff all eligibility checks pass
  readonly proportion: {
    // canonical diet proportions for the status
    readonly conc: number;
    readonly hay: number;
  };
}

// -----------------------------------------------------------------------------
// Feed eligibility result
// Reuses ValidationIssue from the shared contract.
// -----------------------------------------------------------------------------

export interface FeedEligibilitySuccess {
  readonly valid: true;
  readonly value: ValidatedFeedEligibility;
  readonly issues: readonly ValidationIssue[];
}

export interface FeedEligibilityFailure {
  readonly valid: false;
  readonly value: never;
  readonly issues: readonly ValidationIssue[];
}

export type FeedEligibilityResult =
  FeedEligibilitySuccess | FeedEligibilityFailure;

// -----------------------------------------------------------------------------
// Candidate feed evaluation result (single entry within a list)
// -----------------------------------------------------------------------------

export interface CandidateFeedResult {
  readonly feedId: string;
  readonly result: FeedEligibilityResult;
}

// -----------------------------------------------------------------------------
// Candidate list evaluation result
// -----------------------------------------------------------------------------

export interface CandidateListResult {
  readonly species: string;
  readonly statusId: string;
  readonly results: readonly CandidateFeedResult[];
  readonly enabled: readonly string[]; // feed IDs that passed
  readonly disabled: readonly string[]; // feed IDs that failed
}
