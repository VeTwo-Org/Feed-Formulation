import { horseResolverConfig } from "./resolver";
/**
 * Explicitly register the built-in horse resolver with the shared registry.
 * Called by the Animal Status public API on module initialization so
 * registration does not depend on a bare side-effect-only import.
 */
export declare function registerHorseResolver(): void;
export { horseResolverConfig };
export type { HorseParameters } from "./schema";
export { HorseParameterSchema, HorseAgeMonthsSchema, HorseWorkIntensitySchema, HorseMaintenanceLevelSchema, HorseProductionCategorySchema, HorseSexSchema, HorsePregnantMonthSchema, HorseLactatingMonthSchema, HorseBreedingStatusSchema, HorsePregnancyMonthSchema, HorseLactationMonthSchema, HORSE_REQUIRED_PARAMETERS, HORSE_OPTIONAL_PARAMETERS, } from "./schema";
export { loadHorseStatusDefinitions, HORSE_STATUS_IDS } from "./definitions";
//# sourceMappingURL=index.d.ts.map