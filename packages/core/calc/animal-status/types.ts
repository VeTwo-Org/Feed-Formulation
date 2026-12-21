//==========================================================================================//
//  Animal Status — Shared Types (Species-Agnostic)                                         //
//  Contains no species-specific status identifiers or calculation rules.                   //
//==========================================================================================//

import { z } from "zod";
import type { TraceContext } from "../workflow/trace";

// -----------------------------------------------------------------------------
// Generic primitives
// -----------------------------------------------------------------------------

export type Season = "summer" | "winter";

// -----------------------------------------------------------------------------
// Standardized result contract
// -----------------------------------------------------------------------------

export interface AnimalStatusResultSuccess {
  readonly success: true;
  readonly species: string;
  readonly statusId: string;
  readonly statusDefinition: unknown;
  readonly parametersUsed: Record<string, unknown>;
  readonly metadata?: Record<string, unknown>;
}

export interface AnimalStatusResultError {
  readonly success: false;
  readonly code: string;
  readonly message: string;
  readonly species?: string;
  readonly field?: string;
  readonly parameterDetails?: Record<string, unknown>;
}

export type AnimalStatusResult =
  | AnimalStatusResultSuccess
  | AnimalStatusResultError;

// -----------------------------------------------------------------------------
// Shared formulation eligibility rules
// -----------------------------------------------------------------------------

// Strict minimum age (in months) for feed formulation eligibility.
// Animals below this age are rejected by the shared engine before any
// species-specific resolver is invoked. The supplied age is never rounded.
export const MINIMUM_FORMULATION_AGE_MONTHS = 4 as const;

// -----------------------------------------------------------------------------
// Error codes
// -----------------------------------------------------------------------------

export const AnimalStatusErrorCode = {
  UNSUPPORTED_SPECIES: "UNSUPPORTED_SPECIES",
  UNREGISTERED_SPECIES: "UNREGISTERED_SPECIES",
  MISSING_DEFINITIONS: "MISSING_DEFINITIONS",
  MALFORMED_DEFINITIONS: "MALFORMED_DEFINITIONS",
  INVALID_PARAMETERS: "INVALID_PARAMETERS",
  MISSING_REQUIRED_PARAMETER: "MISSING_REQUIRED_PARAMETER",
  INSUFFICIENT_INFORMATION: "INSUFFICIENT_INFORMATION",
  INVALID_STATUS_RESULT: "INVALID_STATUS_RESULT",
  RESOLVER_ERROR: "RESOLVER_ERROR",
  AGE_BELOW_FORMULATION_MINIMUM: "AGE_BELOW_FORMULATION_MINIMUM",
} as const;

export type AnimalStatusErrorCode =
  (typeof AnimalStatusErrorCode)[keyof typeof AnimalStatusErrorCode];

// -----------------------------------------------------------------------------
// Species resolver registration contract
// -----------------------------------------------------------------------------

export interface SpeciesResolverConfig {
  readonly species: string;
  readonly parameterSchema: z.ZodTypeAny;
  readonly requiredParameters: readonly string[];
  readonly optionalParameters: readonly string[];
  // Calculate a candidate status ID from validated parameters.
  // Throws if parameters are insufficient or contradictory.
  resolveStatusId(
    parameters: Record<string, unknown>,
    traceContext?: TraceContext,
  ): {
    readonly statusId: string;
    readonly metadata?: Record<string, unknown>;
  };
  // Load authoritative status definitions for this species.
  // Returns a flat map of statusId -> definition.
  loadDefinitions(): Record<string, unknown>;
}

// -----------------------------------------------------------------------------
// Generic input contract
// -----------------------------------------------------------------------------

export interface AnimalStatusInput {
  readonly species: string;
  readonly season: Season;
  readonly weightKg: number;
  // Species-specific parameters are passed through as additional keys.
  readonly [key: string]: unknown;
}

// -----------------------------------------------------------------------------
// Error class
// -----------------------------------------------------------------------------

export class AnimalStatusError extends Error {
  readonly code: AnimalStatusErrorCode;
  readonly species?: string;
  readonly field?: string;
  readonly parameterDetails?: Record<string, unknown>;

  constructor({
    code,
    message,
    species,
    field,
    parameterDetails,
  }: {
    code: AnimalStatusErrorCode;
    message: string;
    species?: string;
    field?: string;
    parameterDetails?: Record<string, unknown>;
  }) {
    super(message);
    this.name = "AnimalStatusError";
    this.code = code;
    this.species = species;
    this.field = field;
    this.parameterDetails = parameterDetails;
  }
}

// -----------------------------------------------------------------------------
// Shared input validation schemas (species-agnostic)
// -----------------------------------------------------------------------------

export const SharedInputSchema = z.object({
  species: z.string().min(1, "Species is required."),
  season: z.enum(["summer", "winter"] as const),
  weightKg: z
    .number()
    .finite("Weight must be a finite number.")
    .gt(0, "Weight must be greater than zero."),
});
