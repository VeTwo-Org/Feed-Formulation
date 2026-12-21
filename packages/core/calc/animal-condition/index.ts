//==========================================================================================//
//  Animal Condition & Status — Public API                                                  //
//==========================================================================================//

// Types
export type {
  Season,
  WeightKg,
  ManualConditionInput,
  AutomaticConditionInput,
  AnimalConditionInput,
  GrowingCondition,
  WorkingCondition,
  MaintainedCondition,
  StallionCondition,
  PregnantCondition,
  LactatingCondition,
  AnimalConditionStatus,
  GrowingStatus,
  WorkingStatus,
  MaintainedStatus,
  StallionStatus,
  PregnantStatus,
  LactatingStatus,
  HorseConditionStatus,
  AnimalConditionOutput,
  ValidationIssue,
  AnimalConditionResult,
} from "./types";

// Error class
export { AnimalConditionError } from "./types";

// Schemas
export {
  SeasonSchema,
  WeightKgSchema,
  AgeMonthsSchema,
  WorkIntensitySchema,
  MaintenanceLevelSchema,
  ProductionCategorySchema,
  HorseSexSchema,
  PregnantMonthSchema,
  LactatingMonthSchema,
  BreedingStatusSchema,
  PregnancyMonthSchema,
  LactationMonthSchema,
  StatusStringSchema,
  ManualConditionInputSchema,
  AutomaticConditionInputSchema,
  AnimalConditionInputSchema,
  validateAnimalConditionInput,
} from "./schema";

// Resolver
export {
  resolveAnimalCondition,
  isGrowingCondition,
  isWorkingCondition,
  isMaintainedCondition,
  isStallionCondition,
  isPregnantCondition,
  isLactatingCondition,
  UNRESOLVED_24MONTH_BOUNDARY,
} from "./resolver";
