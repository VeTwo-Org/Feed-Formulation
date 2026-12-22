import { loadHorseStatusDefinitions } from "./definitions";
import { type TraceContext } from "../../workflow/trace";
export declare function resolveHorseStatus(parameters: Record<string, unknown>, traceContext?: TraceContext): {
    readonly statusId: string;
    readonly metadata?: Record<string, unknown>;
};
export declare const horseResolverConfig: {
    species: "horse";
    parameterSchema: import("zod").ZodObject<{
        age: import("zod").ZodOptional<import("zod").ZodNumber>;
        ageInMonths: import("zod").ZodOptional<import("zod").ZodNumber>;
        working: import("zod").ZodOptional<import("zod").ZodBoolean>;
        productionCategory: import("zod").ZodOptional<import("zod").ZodEnum<{
            breeder: "breeder";
            maintained: "maintained";
            worker: "worker";
        }>>;
        workIntensity: import("zod").ZodOptional<import("zod").ZodEnum<{
            heavy: "heavy";
            light: "light";
            moderate: "moderate";
            very_heavy: "very_heavy";
        }>>;
        maintenanceLevel: import("zod").ZodOptional<import("zod").ZodEnum<{
            average: "average";
            high: "high";
            minimum: "minimum";
        }>>;
        sex: import("zod").ZodOptional<import("zod").ZodEnum<{
            female: "female";
            gelding: "gelding";
            male: "male";
        }>>;
        isBreeding: import("zod").ZodOptional<import("zod").ZodBoolean>;
        pregnantMonth: import("zod").ZodOptional<import("zod").ZodNumber>;
        lactatingMonth: import("zod").ZodOptional<import("zod").ZodNumber>;
        breedingStatus: import("zod").ZodOptional<import("zod").ZodEnum<{
            breeding: "breeding";
            lactating: "lactating";
            nonbreeding: "nonbreeding";
            pregnant: "pregnant";
        }>>;
        pregnancyMonth: import("zod").ZodOptional<import("zod").ZodNumber>;
        lactationMonth: import("zod").ZodOptional<import("zod").ZodNumber>;
    }, import("zod/v4/core").$strip>;
    requiredParameters: string[];
    optionalParameters: string[];
    resolveStatusId: typeof resolveHorseStatus;
    loadDefinitions: typeof loadHorseStatusDefinitions;
};
//# sourceMappingURL=resolver.d.ts.map