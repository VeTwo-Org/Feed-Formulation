//==========================================================================================//
//  Animal Condition & Status — Zod Validation Schemas                                      //
//==========================================================================================//

import { z } from "zod";
import type {
  AnimalConditionInput,
  AutomaticConditionInput,
  GrowingStatus,
  HorseConditionStatus,
  LactatingStatus,
  MaintainedStatus,
  ManualConditionInput,
  PregnantStatus,
  Season,
  StallionStatus,
  WorkingStatus,
} from "./types";
import { AnimalConditionError } from "./types";

// -----------------------------------------------------------------------------
// Primitive field schemas
// -----------------------------------------------------------------------------

export const SeasonSchema = z.enum(["summer", "winter"] as const);

export const WeightKgSchema = z
  .number()
  .finite("Weight must be a finite number.")
  .gt(0, "Weight must be greater than zero.")
  .brand<"WeightKg">();

export const AgeMonthsSchema = z
  .number()
  .finite("Age must be a finite number.")
  .min(0, "Age cannot be negative.")
  .brand<"AgeMonths">();

export const WorkIntensitySchema = z.enum([
  "light",
  "moderate",
  "heavy",
  "very_heavy",
] as const);

export const MaintenanceLevelSchema = z.enum([
  "minimum",
  "average",
  "high",
] as const);

export const ProductionCategorySchema = z.enum([
  "worker",
  "maintained",
  "breeder",
] as const);

export const HorseSexSchema = z.enum(["male", "female", "gelding"] as const);

export const PregnantMonthSchema = z
  .number()
  .int("Pregnancy month must be an integer.")
  .min(1, "Pregnancy month must be between 1 and 11.")
  .max(11, "Pregnancy month must be between 1 and 11.");

export const LactatingMonthSchema = z
  .number()
  .int("Lactation month must be an integer.")
  .min(1, "Lactation month must be between 1 and 6.")
  .max(6, "Lactation month must be between 1 and 6.");

export const BreedingStatusSchema = z.enum([
  "breeding",
  "nonbreeding",
  "pregnant",
  "lactating",
] as const);

export const PregnancyMonthSchema = z
  .number()
  .int("Pregnancy month must be an integer.")
  .min(1, "Pregnancy month must be between 1 and 11.")
  .max(11, "Pregnancy month must be between 1 and 11.");

export const LactationMonthSchema = z
  .number()
  .int("Lactation month must be an integer.")
  .min(1, "Lactation month must be between 1 and 6.")
  .max(6, "Lactation month must be between 1 and 6.");

export const StatusStringSchema = z.enum([
  // Growing
  "growing_4m",
  "growing_6m",
  "growing_12m",
  "growing_18m",
  "growing_18m_light",
  "growing_18m_moderate",
  "growing_24m",
  "growing_24m_light",
  "growing_24m_moderate",
  "growing_24m_heavy",
  "growing_24m_very_heavy",
  // Working
  "working_light",
  "working_moderate",
  "working_heavy",
  "working_very_heavy",
  // Maintained
  "adult_minimum",
  "adult_average",
  "adult_high",
  // Stallion
  "stallions_nonbreeding",
  "stallions_breeding",
  // Pregnant
  "pregnant_1m",
  "pregnant_2m",
  "pregnant_3m",
  "pregnant_4m",
  "pregnant_5m",
  "pregnant_6m",
  "pregnant_7m",
  "pregnant_8m",
  "pregnant_9m",
  "pregnant_10m",
  "pregnant_11m",
  // Lactating
  "lactating_1m",
  "lactating_2m",
  "lactating_3m",
  "lactating_4m",
  "lactating_5m",
  "lactating_6m",
] as const);

// -----------------------------------------------------------------------------
// Mode A — Manual input schema
// -----------------------------------------------------------------------------

export const ManualConditionInputSchema = z.object({
  mode: z.literal("manual"),
  season: SeasonSchema,
  status: StatusStringSchema,
  weightKg: WeightKgSchema,
});

// -----------------------------------------------------------------------------
// Mode B — Automatic input schema
// -----------------------------------------------------------------------------

export const AutomaticConditionInputSchema = z.object({
  mode: z.literal("automatic"),
  season: SeasonSchema,
  weightKg: WeightKgSchema,
  species: z.literal("horse"),
  ageInMonths: AgeMonthsSchema,
  productionCategory: ProductionCategorySchema.optional(),
  workIntensity: WorkIntensitySchema.optional(),
  maintenanceLevel: MaintenanceLevelSchema.optional(),
  sex: HorseSexSchema.optional(),
  isBreeding: z.boolean().optional(),
  pregnantMonth: PregnantMonthSchema.optional(),
  lactatingMonth: LactatingMonthSchema.optional(),
  breedingStatus: BreedingStatusSchema.optional(),
  pregnancyMonth: PregnancyMonthSchema.optional(),
  lactationMonth: LactationMonthSchema.optional(),
});

// -----------------------------------------------------------------------------
// Combined input schema (discriminated union)
// -----------------------------------------------------------------------------

export const AnimalConditionInputSchema = z.discriminatedUnion("mode", [
  ManualConditionInputSchema,
  AutomaticConditionInputSchema,
]);

// -----------------------------------------------------------------------------
// Type exports inferred from schemas
// -----------------------------------------------------------------------------

export type ManualConditionInputInferred = z.infer<
  typeof ManualConditionInputSchema
>;

// Re-export error class from types for convenience
export { AnimalConditionError } from "./types";

export type AutomaticConditionInputInferred = z.infer<
  typeof AutomaticConditionInputSchema
>;

// -----------------------------------------------------------------------------
// Validation helper
// -----------------------------------------------------------------------------

export function validateAnimalConditionInput(
  input: unknown,
):
  | { ok: true; data: AnimalConditionInput }
  | { ok: false; issues: z.ZodIssue[] } {
  const result = AnimalConditionInputSchema.safeParse(input);
  if (!result.success) {
    return { ok: false, issues: result.error.issues };
  }
  return { ok: true, data: result.data };
}
