import { z } from "zod";
export declare const HorseAgeMonthsSchema: z.ZodNumber;
export declare const HorseWorkIntensitySchema: z.ZodEnum<{
    heavy: "heavy";
    light: "light";
    moderate: "moderate";
    very_heavy: "very_heavy";
}>;
export declare const HorseMaintenanceLevelSchema: z.ZodEnum<{
    average: "average";
    high: "high";
    minimum: "minimum";
}>;
export declare const HorseProductionCategorySchema: z.ZodEnum<{
    breeder: "breeder";
    maintained: "maintained";
    worker: "worker";
}>;
export declare const HorseSexSchema: z.ZodEnum<{
    female: "female";
    gelding: "gelding";
    male: "male";
}>;
export declare const HorsePregnantMonthSchema: z.ZodNumber;
export declare const HorseLactatingMonthSchema: z.ZodNumber;
export declare const HorseBreedingStatusSchema: z.ZodEnum<{
    breeding: "breeding";
    lactating: "lactating";
    nonbreeding: "nonbreeding";
    pregnant: "pregnant";
}>;
export declare const HorsePregnancyMonthSchema: z.ZodNumber;
export declare const HorseLactationMonthSchema: z.ZodNumber;
export declare const HorseParameterSchema: z.ZodObject<{
    age: z.ZodOptional<z.ZodNumber>;
    ageInMonths: z.ZodOptional<z.ZodNumber>;
    working: z.ZodOptional<z.ZodBoolean>;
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
export type HorseParameters = z.infer<typeof HorseParameterSchema>;
export declare const HORSE_REQUIRED_PARAMETERS: readonly string[];
export declare const HORSE_OPTIONAL_PARAMETERS: readonly string[];
//# sourceMappingURL=schema.d.ts.map