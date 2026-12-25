//==========================================================================================//
//  Business Input Validation — Species Dispatch                                            //
//  Species-discriminated entry point for animal input validation.                          //
//==========================================================================================//

import type {
  SpeciesValidationSupport,
  ValidationFailure,
  ValidationResult,
  ValidatedAnimalInput,
} from "./types";
import { speciesSupportResult } from "./result";
import { validateHorseInput } from "./horse/validator";
import { buildHorseStatusInputRequirements } from "./horse/rules";

// -----------------------------------------------------------------------------
// Known species registry
//
// Species with explicit status catalogs and/or known data structures.
// Only "horse" has implemented validation rules in this phase.
// -----------------------------------------------------------------------------

const KNOWN_SPECIES_WITH_STATUS_CATALOGS: readonly string[] = [
  "horse",
  "rabbit",
  "goat",
  "sheep",
  "dairy",
] as const;

const SPECIES_WITH_NO_SELECTABLE_STATUSES: readonly string[] = [
  "beef",
  "poultry",
] as const;

const IMPLEMENTED_SPECIES: readonly string[] = ["horse"] as const;

// -----------------------------------------------------------------------------
// Classify a species
// -----------------------------------------------------------------------------

export function classifySpecies(species: string): SpeciesValidationSupport {
  if (
    !KNOWN_SPECIES_WITH_STATUS_CATALOGS.includes(species as any) &&
    !SPECIES_WITH_NO_SELECTABLE_STATUSES.includes(species as any)
  ) {
    return { kind: "unknown-species", species };
  }

  if (SPECIES_WITH_NO_SELECTABLE_STATUSES.includes(species as any)) {
    return { kind: "no-statuses", species };
  }

  if (!IMPLEMENTED_SPECIES.includes(species as any)) {
    return { kind: "known-but-unimplemented", species };
  }

  return { kind: "supported", species };
}

// -----------------------------------------------------------------------------
// Public entry point
// -----------------------------------------------------------------------------

/**
 * Validate animal input for a given species and status.
 *
 * Returns a ValidationResult<ValidatedAnimalInput>. For ordinary invalid user
 * input the result is `valid: false` with field-scoped issues — it never
 * throws. For unsupported species the result is an explicit structured
 * failure (never silently skipped).
 *
 * @param species — canonical species identifier
 * @param statusId — canonical status identifier (never a display label)
 * @param input — raw animal input parameters
 * @returns ValidationResult<ValidatedAnimalInput>
 */
export function validateAnimalInput(
  species: string,
  statusId: string,
  input: Record<string, unknown>,
): ValidationResult<ValidatedAnimalInput> {
  const support = classifySpecies(species);

  switch (support.kind) {
    case "unknown-species":
    case "known-but-unimplemented":
    case "no-statuses":
      return speciesSupportResult(support) as ValidationFailure;

    case "supported":
      return validateHorseInput(species, statusId, input);
  }
}

// -----------------------------------------------------------------------------
// Status requirements exposure (species-scoped)
// -----------------------------------------------------------------------------

/**
 * Returns the input requirements for a species and status, or null when the
 * status does not exist for that species. Never throws for a missing status.
 */
export function getStatusInputRequirements(
  species: string,
  statusId: string,
): { readonly exists: boolean; readonly requirements: unknown } | null {
  const support = classifySpecies(species);

  if (support.kind !== "supported") {
    return null;
  }

  const requirements = buildHorseStatusInputRequirements(statusId);
  if (requirements === null) {
    return null;
  }

  return { exists: true, requirements };
}
