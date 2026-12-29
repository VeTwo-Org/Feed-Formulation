import { z } from 'zod';

declare const HorseAgeMonthsSchema: z.ZodNumber;
declare const HorseWorkIntensitySchema: z.ZodEnum<{
    light: "light";
    moderate: "moderate";
    heavy: "heavy";
    very_heavy: "very_heavy";
}>;
declare const HorseMaintenanceLevelSchema: z.ZodEnum<{
    minimum: "minimum";
    average: "average";
    high: "high";
}>;
declare const HorseProductionCategorySchema: z.ZodEnum<{
    worker: "worker";
    maintained: "maintained";
    breeder: "breeder";
}>;
declare const HorseSexSchema: z.ZodEnum<{
    male: "male";
    female: "female";
    gelding: "gelding";
}>;
declare const HorsePregnantMonthSchema: z.ZodNumber;
declare const HorseLactatingMonthSchema: z.ZodNumber;
declare const HorseBreedingStatusSchema: z.ZodEnum<{
    breeding: "breeding";
    nonbreeding: "nonbreeding";
    pregnant: "pregnant";
    lactating: "lactating";
}>;
declare const HorsePregnancyMonthSchema: z.ZodNumber;
declare const HorseLactationMonthSchema: z.ZodNumber;
declare const HorseParameterSchema: z.ZodObject<{
    age: z.ZodOptional<z.ZodNumber>;
    ageInMonths: z.ZodOptional<z.ZodNumber>;
    working: z.ZodOptional<z.ZodBoolean>;
    productionCategory: z.ZodOptional<z.ZodEnum<{
        worker: "worker";
        maintained: "maintained";
        breeder: "breeder";
    }>>;
    workIntensity: z.ZodOptional<z.ZodEnum<{
        light: "light";
        moderate: "moderate";
        heavy: "heavy";
        very_heavy: "very_heavy";
    }>>;
    maintenanceLevel: z.ZodOptional<z.ZodEnum<{
        minimum: "minimum";
        average: "average";
        high: "high";
    }>>;
    sex: z.ZodOptional<z.ZodEnum<{
        male: "male";
        female: "female";
        gelding: "gelding";
    }>>;
    isBreeding: z.ZodOptional<z.ZodBoolean>;
    pregnantMonth: z.ZodOptional<z.ZodNumber>;
    lactatingMonth: z.ZodOptional<z.ZodNumber>;
    breedingStatus: z.ZodOptional<z.ZodEnum<{
        breeding: "breeding";
        nonbreeding: "nonbreeding";
        pregnant: "pregnant";
        lactating: "lactating";
    }>>;
    pregnancyMonth: z.ZodOptional<z.ZodNumber>;
    lactationMonth: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
type HorseParameters = z.infer<typeof HorseParameterSchema>;
declare const HORSE_REQUIRED_PARAMETERS: readonly string[];
declare const HORSE_OPTIONAL_PARAMETERS: readonly string[];

export { HORSE_OPTIONAL_PARAMETERS as H, HORSE_REQUIRED_PARAMETERS as a, HorseAgeMonthsSchema as b, HorseBreedingStatusSchema as c, HorseLactatingMonthSchema as d, HorseLactationMonthSchema as e, HorseMaintenanceLevelSchema as f, HorseParameterSchema as g, HorsePregnancyMonthSchema as i, HorsePregnantMonthSchema as j, HorseProductionCategorySchema as k, HorseSexSchema as l, HorseWorkIntensitySchema as m };
export type { HorseParameters as h };
