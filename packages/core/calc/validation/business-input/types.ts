//==========================================================================================//
//  Business Input Validation — Core Types                                                  //
//  Shared validation result contracts for animal input validation.                         //
//==========================================================================================//

// -----------------------------------------------------------------------------
// Validation issue
// -----------------------------------------------------------------------------

export interface ValidationIssue {
  /** Stable, machine-readable error code. */
  readonly code: string;
  /** Field path suitable for form-level and field-level errors. */
  readonly path: readonly (string | number)[];
  /** Human-readable message. */
  readonly message: string;
  readonly severity: "error" | "warning";
}

// -----------------------------------------------------------------------------
// Validation result
// -----------------------------------------------------------------------------

export interface ValidationSuccess<T> {
  readonly valid: true;
  readonly value: T;
  readonly issues: readonly ValidationIssue[];
}

export interface ValidationFailure {
  readonly valid: false;
  readonly value: never;
  readonly issues: readonly ValidationIssue[];
}

export type ValidationResult<T> = ValidationSuccess<T> | ValidationFailure;

// -----------------------------------------------------------------------------
// Validated animal input
// -----------------------------------------------------------------------------

export interface ValidatedAnimalInput {
  readonly species: string;
  readonly statusId: string;
  readonly parameters: Record<string, unknown>;
}

// -----------------------------------------------------------------------------
// Species validation support levels
// -----------------------------------------------------------------------------

export interface SpeciesUnknown {
  readonly kind: "unknown-species";
  readonly species: string;
}

export interface SpeciesKnownButUnimplemented {
  readonly kind: "known-but-unimplemented";
  readonly species: string;
}

export interface SpeciesNoStatuses {
  readonly kind: "no-statuses";
  readonly species: string;
}

export interface SpeciesSupported {
  readonly kind: "supported";
  readonly species: string;
}

export type SpeciesValidationSupport =
  | SpeciesUnknown
  | SpeciesKnownButUnimplemented
  | SpeciesNoStatuses
  | SpeciesSupported;

// -----------------------------------------------------------------------------
// Status input requirements
// -----------------------------------------------------------------------------

export interface NumericBounds {
  readonly min?: number;
  readonly max?: number;
  readonly enum?: readonly string[];
}

export interface ConditionalRequirement {
  /** Human-readable description of the condition under which these fields are required. */
  readonly when: string;
  readonly required: readonly string[];
}

export interface StatusInputRequirements {
  readonly exists: boolean;
  readonly species: string;
  readonly statusId: string;
  readonly required: readonly string[];
  readonly optional: readonly string[];
  readonly conditional: Record<string, ConditionalRequirement>;
  readonly types: Record<string, string>;
  readonly units: Record<string, string>;
  readonly bounds: Record<string, NumericBounds>;
  /** Rules that are not yet implemented (honest about gaps). */
  readonly unsupported: readonly string[];
}

// -----------------------------------------------------------------------------
// Configuration issue (canonical config missing vs invalid user input)
// -----------------------------------------------------------------------------

export interface ConfigIssue {
  readonly code: string;
  readonly message: string;
  readonly detail?: Record<string, unknown>;
}
