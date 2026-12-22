import { z } from "zod";
import type { TraceContext } from "../workflow/trace";
export type Season = "summer" | "winter";
export interface AnimalStatusResultSuccess {
    readonly success: true;
    readonly species: string;
    readonly statusId: string;
    readonly statusDefinition: unknown;
    readonly parametersUsed: Record<string, unknown>;
    readonly metadata?: Record<string, unknown>;
}
export interface AnimalStatusResultError {
    readonly success: false;
    readonly code: string;
    readonly message: string;
    readonly species?: string;
    readonly field?: string;
    readonly parameterDetails?: Record<string, unknown>;
}
export type AnimalStatusResult = AnimalStatusResultSuccess | AnimalStatusResultError;
export declare const MINIMUM_FORMULATION_AGE_MONTHS: 4;
export declare const AnimalStatusErrorCode: {
    readonly UNSUPPORTED_SPECIES: "UNSUPPORTED_SPECIES";
    readonly UNREGISTERED_SPECIES: "UNREGISTERED_SPECIES";
    readonly MISSING_DEFINITIONS: "MISSING_DEFINITIONS";
    readonly MALFORMED_DEFINITIONS: "MALFORMED_DEFINITIONS";
    readonly INVALID_PARAMETERS: "INVALID_PARAMETERS";
    readonly MISSING_REQUIRED_PARAMETER: "MISSING_REQUIRED_PARAMETER";
    readonly INSUFFICIENT_INFORMATION: "INSUFFICIENT_INFORMATION";
    readonly INVALID_STATUS_RESULT: "INVALID_STATUS_RESULT";
    readonly RESOLVER_ERROR: "RESOLVER_ERROR";
    readonly AGE_BELOW_FORMULATION_MINIMUM: "AGE_BELOW_FORMULATION_MINIMUM";
};
export type AnimalStatusErrorCode = (typeof AnimalStatusErrorCode)[keyof typeof AnimalStatusErrorCode];
export interface SpeciesResolverConfig {
    readonly species: string;
    readonly parameterSchema: z.ZodTypeAny;
    readonly requiredParameters: readonly string[];
    readonly optionalParameters: readonly string[];
    resolveStatusId(parameters: Record<string, unknown>, traceContext?: TraceContext): {
        readonly statusId: string;
        readonly metadata?: Record<string, unknown>;
    };
    loadDefinitions(): Record<string, unknown>;
}
export interface AnimalStatusInput {
    readonly species: string;
    readonly season: Season;
    readonly weightKg: number;
    readonly [key: string]: unknown;
}
export declare class AnimalStatusError extends Error {
    readonly code: AnimalStatusErrorCode;
    readonly species?: string;
    readonly field?: string;
    readonly parameterDetails?: Record<string, unknown>;
    constructor({ code, message, species, field, parameterDetails, }: {
        code: AnimalStatusErrorCode;
        message: string;
        species?: string;
        field?: string;
        parameterDetails?: Record<string, unknown>;
    });
}
export declare const SharedInputSchema: z.ZodObject<{
    species: z.ZodString;
    season: z.ZodEnum<{
        summer: "summer";
        winter: "winter";
    }>;
    weightKg: z.ZodNumber;
}, z.core.$strip>;
//# sourceMappingURL=types.d.ts.map