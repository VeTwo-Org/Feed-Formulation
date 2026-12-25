//==========================================================================================//
//  Animal Status — Public API                                                              //
//  Unified, species-agnostic status resolution.                                            //
//==========================================================================================//

// Register built-in species resolvers explicitly. Avoids a bare side-effect-only
// import, which bundlers may drop when package.json declares sideEffects: false.
import { registerHorseResolver } from "./horse";

registerHorseResolver();

// Types
export type {
  Season,
  AnimalStatusInput,
  AnimalStatusResult,
  AnimalStatusResultSuccess,
  AnimalStatusResultError,
  SpeciesResolverConfig,
} from "./types";
export { AnimalStatusErrorCode, MINIMUM_FORMULATION_AGE_MONTHS } from "./types";

// Error class
export { AnimalStatusError } from "./types";

// Engine
export { resolveAnimalStatus } from "./engine";

// Registry
export {
  speciesResolverRegistry,
  type SpeciesResolverRegistry,
} from "./registry";

// Built-in species
export { horseResolverConfig } from "./horse";
export type { HorseParameters } from "./horse/schema";
export {
  HorseParameterSchema,
  HorseAgeMonthsSchema,
  HorseWorkIntensitySchema,
  HorseMaintenanceLevelSchema,
  HorseProductionCategorySchema,
  HorseSexSchema,
  HorsePregnantMonthSchema,
  HorseLactatingMonthSchema,
  HorseBreedingStatusSchema,
  HorsePregnancyMonthSchema,
  HorseLactationMonthSchema,
  HORSE_REQUIRED_PARAMETERS,
  HORSE_OPTIONAL_PARAMETERS,
} from "./horse/schema";
export {
  loadHorseStatusDefinitions,
  HORSE_STATUS_IDS,
} from "./horse/definitions";

// -----------------------------------------------------------------------------
// Display name adapter (presentation metadata; IDs remain calc keys)
// -----------------------------------------------------------------------------

export type { AnimalStatusOption } from "./displayNames";
export {
  getStatusOptions,
  getStatusLabel,
  hasStatusOptions,
  getSupportedSpecies,
  assertCanonicalStatusId,
} from "./displayNames";
