//==========================================================================================//
//  Animal Status — Horse Parameter Schema                                                  //
//  Zod schema for horse-specific input parameters.                                         //
//==========================================================================================//

import { z } from "zod";

// -----------------------------------------------------------------------------
// Primitive field schemas
// -----------------------------------------------------------------------------

export const HorseAgeMonthsSchema = z
  .number()
  .finite("Age must be a finite number.")
  .min(0, "Age cannot be negative.");

export const HorseWorkIntensitySchema = z.enum([
  "light",
  "moderate",
  "heavy",
  "very_heavy",
] as const);

export const HorseMaintenanceLevelSchema = z.enum([
  "minimum",
  "average",
  "high",
] as const);

export const HorseProductionCategorySchema = z.enum([
  "worker",
  "maintained",
  "breeder",
] as const);

export const HorseSexSchema = z.enum(["male", "female", "gelding"] as const);

export const HorsePregnantMonthSchema = z
  .number()
  .int("Pregnancy month must be an integer.")
  .min(1, "Pregnancy month must be between 1 and 11.")
  .max(11, "Pregnancy month must be between 1 and 11.");

export const HorseLactatingMonthSchema = z
  .number()
  .int("Lactation month must be an integer.")
  .min(1, "Lactation month must be between 1 and 6.")
  .max(6, "Lactation month must be between 1 and 6.");

export const HorseBreedingStatusSchema = z.enum([
  "breeding",
  "nonbreeding",
  "pregnant",
  "lactating",
] as const);

export const HorsePregnancyMonthSchema = z
  .number()
  .int("Pregnancy month must be an integer.")
  .min(1, "Pregnancy month must be between 1 and 11.")
  .max(11, "Pregnancy month must be between 1 and 11.");

export const HorseLactationMonthSchema = z
  .number()
  .int("Lactation month must be an integer.")
  .min(1, "Lactation month must be between 1 and 6.")
  .max(6, "Lactation month must be between 1 and 6.");

// -----------------------------------------------------------------------------
// Horse parameter schema (species-specific subset of the full input)
// -----------------------------------------------------------------------------

export const HorseParameterSchema = z.object({
  age: HorseAgeMonthsSchema.optional(),
  ageInMonths: HorseAgeMonthsSchema.optional(),
  working: z.boolean().optional(),
  productionCategory: HorseProductionCategorySchema.optional(),
  workIntensity: HorseWorkIntensitySchema.optional(),
  maintenanceLevel: HorseMaintenanceLevelSchema.optional(),
  sex: HorseSexSchema.optional(),
  isBreeding: z.boolean().optional(),
  pregnantMonth: HorsePregnantMonthSchema.optional(),
  lactatingMonth: HorseLactatingMonthSchema.optional(),
  breedingStatus: HorseBreedingStatusSchema.optional(),
  pregnancyMonth: HorsePregnancyMonthSchema.optional(),
  lactationMonth: HorseLactationMonthSchema.optional(),
});

export type HorseParameters = z.infer<typeof HorseParameterSchema>;

// -----------------------------------------------------------------------------
// Required / optional parameter lists
// -----------------------------------------------------------------------------

export const HORSE_REQUIRED_PARAMETERS: readonly string[] = ["ageInMonths"];

export const HORSE_OPTIONAL_PARAMETERS: readonly string[] = [
  "productionCategory",
  "workIntensity",
  "maintenanceLevel",
  "sex",
  "isBreeding",
  "pregnantMonth",
  "lactatingMonth",
  "breedingStatus",
  "pregnancyMonth",
  "lactationMonth",
];
