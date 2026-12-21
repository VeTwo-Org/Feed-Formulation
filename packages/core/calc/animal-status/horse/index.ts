//==========================================================================================//
//  Animal Status — Horse Species Module                                                    //
//  Exposes the horse resolver configuration and explicit registration helper.              //
//==========================================================================================//

import { speciesResolverRegistry } from "../registry";
import { horseResolverConfig } from "./resolver";

/**
 * Explicitly register the built-in horse resolver with the shared registry.
 * Called by the Animal Status public API on module initialization so
 * registration does not depend on a bare side-effect-only import.
 */
export function registerHorseResolver(): void {
  speciesResolverRegistry.register(horseResolverConfig);
}

export { horseResolverConfig };
export type { HorseParameters } from "./schema";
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
} from "./schema";
export { loadHorseStatusDefinitions, HORSE_STATUS_IDS } from "./definitions";
