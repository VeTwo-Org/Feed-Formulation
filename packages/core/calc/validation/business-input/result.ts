//==========================================================================================//
//  Business Input Validation — Result Builders                                             //
//  Pure constructors for ValidationResult. Never throws for ordinary invalid input.        //
//==========================================================================================//

import type {
  ConfigIssue,
  SpeciesValidationSupport,
  ValidationFailure,
  ValidationIssue,
  ValidationResult,
  ValidationSuccess,
} from "./types";
import { ValidationErrorCode } from "./codes";

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

function issue(
  code: string,
  path: readonly (string | number)[],
  message: string,
  severity: ValidationIssue["severity"] = "error",
): ValidationIssue {
  return { code, path, message, severity };
}

function makeSuccess<T>(
  value: T,
  issues: readonly ValidationIssue[] = [],
): ValidationSuccess<T> {
  return { valid: true, value, issues };
}

function makeFailure(issues: readonly ValidationIssue[]): ValidationFailure {
  return { valid: false, value: undefined as never, issues };
}

// -----------------------------------------------------------------------------
// Public constructors
// -----------------------------------------------------------------------------

/** Successful validation with an optional non-blocking warning. */
export function ok<T>(
  value: T,
  issues?: readonly ValidationIssue[],
): ValidationSuccess<T> {
  return makeSuccess(value, issues ?? []);
}

/** Failed validation with one or more blocking errors. */
export function fail(...issues: ValidationIssue[]): ValidationFailure {
  return makeFailure(issues);
}

/** Failed validation from an array of issues. */
export function failWith(
  issues: readonly ValidationIssue[],
): ValidationFailure {
  return makeFailure(issues);
}

/** Species is unknown — not a validation failure of user input, but an
 *  explicit unsupported result. */
export function unknownSpecies(species: string): ValidationFailure {
  return makeFailure([
    issue(
      ValidationErrorCode.SPECIES_UNKNOWN,
      ["species"],
      `Unknown species "${species}".`,
    ),
  ]);
}

/** Species is known but business rules are not implemented. */
export function knownButUnimplemented(species: string): ValidationFailure {
  return makeFailure([
    issue(
      ValidationErrorCode.SPECIES_KNOWN_BUT_UNIMPLEMENTED,
      ["species"],
      `Species "${species}" is known but validation rules are not implemented.`,
    ),
  ]);
}

/** Species has no selectable status IDs (e.g. Beef, Poultry). */
export function noSelectableStatuses(species: string): ValidationFailure {
  return makeFailure([
    issue(
      ValidationErrorCode.SPECIES_NO_SELECTABLE_STATUSES,
      ["species"],
      `Species "${species}" has no selectable status IDs.`,
    ),
  ]);
}

/** Canonical configuration is missing — distinguishes config problems from
 *  invalid user input. */
export function configMissing(
  detail: Record<string, unknown>,
): ValidationFailure {
  return makeFailure([
    issue(
      ValidationErrorCode.CONFIG_MISSING,
      ["config"],
      "Required canonical configuration is missing.",
      "error",
    ),
  ]);
}

/** Builds a validation result that carries a species support classification
 *  alongside the validation outcome. */
export function speciesSupportResult(
  support: SpeciesValidationSupport,
): ValidationFailure {
  switch (support.kind) {
    case "unknown-species":
      return unknownSpecies(support.species);
    case "known-but-unimplemented":
      return knownButUnimplemented(support.species);
    case "no-statuses":
      return noSelectableStatuses(support.species);
    case "supported":
      // Supported species delegates to the species validator; this is a
      // pass-through that should not normally be reached directly.
      return makeFailure([
        issue(
          ValidationErrorCode.CONFIG_MISSING,
          ["species"],
          `No validator registered for supported species "${support.species}".`,
        ),
      ]);
  }
}
