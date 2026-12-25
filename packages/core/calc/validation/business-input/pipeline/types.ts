//==========================================================================================//
//  Business Input Validation — Pipeline Types                                              //
//  Staged pre-calculation validation pipeline contracts.                                   //
//==========================================================================================//

import type { CandidateFeedResult } from "../feed/types";
import type { ValidationIssue, ValidatedAnimalInput } from "../types";

// -----------------------------------------------------------------------------
// Pipeline error codes
// -----------------------------------------------------------------------------

export const PipelineErrorCode = {
  PIPELINE_INVALID_INPUT_STRUCTURE: "PIPELINE_INVALID_INPUT_STRUCTURE",
} as const;

export type PipelineErrorCode =
  (typeof PipelineErrorCode)[keyof typeof PipelineErrorCode];

// -----------------------------------------------------------------------------
// Pipeline input
// -----------------------------------------------------------------------------

export interface PipelineInput {
  readonly species: string;
  readonly statusId: string;
  readonly parameters: Record<string, unknown>;
  readonly feedIds: readonly string[];
}

// -----------------------------------------------------------------------------
// Validated business input (output of a successful pipeline run)
// -----------------------------------------------------------------------------

export interface ValidatedBusinessInput {
  readonly species: string;
  readonly statusId: string;
  readonly parameters: ValidatedAnimalInput["parameters"];
  readonly eligibleFeeds: readonly string[];
  readonly disabledFeeds: readonly string[];
  readonly feedResults: readonly CandidateFeedResult[];
}

// -----------------------------------------------------------------------------
// Pipeline result (discriminated union)
// -----------------------------------------------------------------------------

export interface PipelineSuccess<T = ValidatedBusinessInput> {
  readonly valid: true;
  readonly value: T;
  readonly issues: readonly ValidationIssue[];
}

export interface PipelineFailure {
  readonly valid: false;
  readonly value: never;
  readonly issues: readonly ValidationIssue[];
}

export type PipelineResult<T = ValidatedBusinessInput> =
  PipelineSuccess<T> | PipelineFailure;
