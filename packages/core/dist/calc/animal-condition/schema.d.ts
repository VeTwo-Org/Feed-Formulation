import { z } from "zod";
import type { AnimalConditionInput } from "./types";
export declare const SeasonSchema: z.ZodEnum<{
    summer: "summer";
    winter: "winter";
}>;
export declare const WeightKgSchema: z.core.$ZodBranded<z.ZodNumber, "WeightKg", "out">;
export declare const AgeMonthsSchema: z.core.$ZodBranded<z.ZodNumber, "AgeMonths", "out">;
export declare const WorkIntensitySchema: z.ZodEnum<{
    heavy: "heavy";
    light: "light";
    moderate: "moderate";
    very_heavy: "very_heavy";
}>;
export declare const MaintenanceLevelSchema: z.ZodEnum<{
    average: "average";
    high: "high";
    minimum: "minimum";
}>;
export declare const ProductionCategorySchema: z.ZodEnum<{
    breeder: "breeder";
    maintained: "maintained";
    worker: "worker";
}>;
export declare const HorseSexSchema: z.ZodEnum<{
    female: "female";
    gelding: "gelding";
    male: "male";
}>;
export declare const PregnantMonthSchema: z.ZodNumber;
export declare const LactatingMonthSchema: z.ZodNumber;
export declare const BreedingStatusSchema: z.ZodEnum<{
    breeding: "breeding";
    lactating: "lactating";
    nonbreeding: "nonbreeding";
    pregnant: "pregnant";
}>;
export declare const PregnancyMonthSchema: z.ZodNumber;
export declare const LactationMonthSchema: z.ZodNumber;
export declare const StatusStringSchema: z.ZodEnum<{
    adult_average: "adult_average";
    adult_high: "adult_high";
    adult_minimum: "adult_minimum";
    growing_12m: "growing_12m";
    growing_18m: "growing_18m";
    growing_18m_light: "growing_18m_light";
    growing_18m_moderate: "growing_18m_moderate";
    growing_24m: "growing_24m";
    growing_24m_heavy: "growing_24m_heavy";
    growing_24m_light: "growing_24m_light";
    growing_24m_moderate: "growing_24m_moderate";
    growing_24m_very_heavy: "growing_24m_very_heavy";
    growing_4m: "growing_4m";
    growing_6m: "growing_6m";
    lactating_1m: "lactating_1m";
    lactating_2m: "lactating_2m";
    lactating_3m: "lactating_3m";
    lactating_4m: "lactating_4m";
    lactating_5m: "lactating_5m";
    lactating_6m: "lactating_6m";
    pregnant_10m: "pregnant_10m";
    pregnant_11m: "pregnant_11m";
    pregnant_1m: "pregnant_1m";
    pregnant_2m: "pregnant_2m";
    pregnant_3m: "pregnant_3m";
    pregnant_4m: "pregnant_4m";
    pregnant_5m: "pregnant_5m";
    pregnant_6m: "pregnant_6m";
    pregnant_7m: "pregnant_7m";
    pregnant_8m: "pregnant_8m";
    pregnant_9m: "pregnant_9m";
    stallions_breeding: "stallions_breeding";
    stallions_nonbreeding: "stallions_nonbreeding";
    working_heavy: "working_heavy";
    working_light: "working_light";
    working_moderate: "working_moderate";
    working_very_heavy: "working_very_heavy";
}>;
export declare const ManualConditionInputSchema: z.ZodObject<{
    mode: z.ZodLiteral<"manual">;
    season: z.ZodEnum<{
        summer: "summer";
        winter: "winter";
    }>;
    status: z.ZodEnum<{
        adult_average: "adult_average";
        adult_high: "adult_high";
        adult_minimum: "adult_minimum";
        growing_12m: "growing_12m";
        growing_18m: "growing_18m";
        growing_18m_light: "growing_18m_light";
        growing_18m_moderate: "growing_18m_moderate";
        growing_24m: "growing_24m";
        growing_24m_heavy: "growing_24m_heavy";
        growing_24m_light: "growing_24m_light";
        growing_24m_moderate: "growing_24m_moderate";
        growing_24m_very_heavy: "growing_24m_very_heavy";
        growing_4m: "growing_4m";
        growing_6m: "growing_6m";
        lactating_1m: "lactating_1m";
        lactating_2m: "lactating_2m";
        lactating_3m: "lactating_3m";
        lactating_4m: "lactating_4m";
        lactating_5m: "lactating_5m";
        lactating_6m: "lactating_6m";
        pregnant_10m: "pregnant_10m";
        pregnant_11m: "pregnant_11m";
        pregnant_1m: "pregnant_1m";
        pregnant_2m: "pregnant_2m";
        pregnant_3m: "pregnant_3m";
        pregnant_4m: "pregnant_4m";
        pregnant_5m: "pregnant_5m";
        pregnant_6m: "pregnant_6m";
        pregnant_7m: "pregnant_7m";
        pregnant_8m: "pregnant_8m";
        pregnant_9m: "pregnant_9m";
        stallions_breeding: "stallions_breeding";
        stallions_nonbreeding: "stallions_nonbreeding";
        working_heavy: "working_heavy";
        working_light: "working_light";
        working_moderate: "working_moderate";
        working_very_heavy: "working_very_heavy";
    }>;
    weightKg: z.core.$ZodBranded<z.ZodNumber, "WeightKg", "out">;
}, z.core.$strip>;
export declare const AutomaticConditionInputSchema: z.ZodObject<{
    mode: z.ZodLiteral<"automatic">;
    season: z.ZodEnum<{
        summer: "summer";
        winter: "winter";
    }>;
    weightKg: z.core.$ZodBranded<z.ZodNumber, "WeightKg", "out">;
    species: z.ZodLiteral<"horse">;
    ageInMonths: z.core.$ZodBranded<z.ZodNumber, "AgeMonths", "out">;
    productionCategory: z.ZodOptional<z.ZodEnum<{
        breeder: "breeder";
        maintained: "maintained";
        worker: "worker";
    }>>;
    workIntensity: z.ZodOptional<z.ZodEnum<{
        heavy: "heavy";
        light: "light";
        moderate: "moderate";
        very_heavy: "very_heavy";
    }>>;
    maintenanceLevel: z.ZodOptional<z.ZodEnum<{
        average: "average";
        high: "high";
        minimum: "minimum";
    }>>;
    sex: z.ZodOptional<z.ZodEnum<{
        female: "female";
        gelding: "gelding";
        male: "male";
    }>>;
    isBreeding: z.ZodOptional<z.ZodBoolean>;
    pregnantMonth: z.ZodOptional<z.ZodNumber>;
    lactatingMonth: z.ZodOptional<z.ZodNumber>;
    breedingStatus: z.ZodOptional<z.ZodEnum<{
        breeding: "breeding";
        lactating: "lactating";
        nonbreeding: "nonbreeding";
        pregnant: "pregnant";
    }>>;
    pregnancyMonth: z.ZodOptional<z.ZodNumber>;
    lactationMonth: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
export declare const AnimalConditionInputSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    mode: z.ZodLiteral<"manual">;
    season: z.ZodEnum<{
        summer: "summer";
        winter: "winter";
    }>;
    status: z.ZodEnum<{
        adult_average: "adult_average";
        adult_high: "adult_high";
        adult_minimum: "adult_minimum";
        growing_12m: "growing_12m";
        growing_18m: "growing_18m";
        growing_18m_light: "growing_18m_light";
        growing_18m_moderate: "growing_18m_moderate";
        growing_24m: "growing_24m";
        growing_24m_heavy: "growing_24m_heavy";
        growing_24m_light: "growing_24m_light";
        growing_24m_moderate: "growing_24m_moderate";
        growing_24m_very_heavy: "growing_24m_very_heavy";
        growing_4m: "growing_4m";
        growing_6m: "growing_6m";
        lactating_1m: "lactating_1m";
        lactating_2m: "lactating_2m";
        lactating_3m: "lactating_3m";
        lactating_4m: "lactating_4m";
        lactating_5m: "lactating_5m";
        lactating_6m: "lactating_6m";
        pregnant_10m: "pregnant_10m";
        pregnant_11m: "pregnant_11m";
        pregnant_1m: "pregnant_1m";
        pregnant_2m: "pregnant_2m";
        pregnant_3m: "pregnant_3m";
        pregnant_4m: "pregnant_4m";
        pregnant_5m: "pregnant_5m";
        pregnant_6m: "pregnant_6m";
        pregnant_7m: "pregnant_7m";
        pregnant_8m: "pregnant_8m";
        pregnant_9m: "pregnant_9m";
        stallions_breeding: "stallions_breeding";
        stallions_nonbreeding: "stallions_nonbreeding";
        working_heavy: "working_heavy";
        working_light: "working_light";
        working_moderate: "working_moderate";
        working_very_heavy: "working_very_heavy";
    }>;
    weightKg: z.core.$ZodBranded<z.ZodNumber, "WeightKg", "out">;
}, z.core.$strip>, z.ZodObject<{
    mode: z.ZodLiteral<"automatic">;
    season: z.ZodEnum<{
        summer: "summer";
        winter: "winter";
    }>;
    weightKg: z.core.$ZodBranded<z.ZodNumber, "WeightKg", "out">;
    species: z.ZodLiteral<"horse">;
    ageInMonths: z.core.$ZodBranded<z.ZodNumber, "AgeMonths", "out">;
    productionCategory: z.ZodOptional<z.ZodEnum<{
        breeder: "breeder";
        maintained: "maintained";
        worker: "worker";
    }>>;
    workIntensity: z.ZodOptional<z.ZodEnum<{
        heavy: "heavy";
        light: "light";
        moderate: "moderate";
        very_heavy: "very_heavy";
    }>>;
    maintenanceLevel: z.ZodOptional<z.ZodEnum<{
        average: "average";
        high: "high";
        minimum: "minimum";
    }>>;
    sex: z.ZodOptional<z.ZodEnum<{
        female: "female";
        gelding: "gelding";
        male: "male";
    }>>;
    isBreeding: z.ZodOptional<z.ZodBoolean>;
    pregnantMonth: z.ZodOptional<z.ZodNumber>;
    lactatingMonth: z.ZodOptional<z.ZodNumber>;
    breedingStatus: z.ZodOptional<z.ZodEnum<{
        breeding: "breeding";
        lactating: "lactating";
        nonbreeding: "nonbreeding";
        pregnant: "pregnant";
    }>>;
    pregnancyMonth: z.ZodOptional<z.ZodNumber>;
    lactationMonth: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>], "mode">;
export type ManualConditionInputInferred = z.infer<typeof ManualConditionInputSchema>;
export { AnimalConditionError } from "./types";
export type AutomaticConditionInputInferred = z.infer<typeof AutomaticConditionInputSchema>;
export declare function validateAnimalConditionInput(input: unknown): {
    ok: true;
    data: AnimalConditionInput;
} | {
    ok: false;
    issues: z.ZodIssue[];
};
//# sourceMappingURL=schema.d.ts.map