import { z } from 'zod';
import { T as TraceContext } from './trace-context-DWN1oawJ.js';

type Season = "summer" | "winter";
interface AnimalStatusResultSuccess {
    readonly success: true;
    readonly species: string;
    readonly statusId: string;
    readonly statusDefinition: unknown;
    readonly parametersUsed: Record<string, unknown>;
    readonly metadata?: Record<string, unknown>;
}
interface AnimalStatusResultError {
    readonly success: false;
    readonly code: string;
    readonly message: string;
    readonly species?: string;
    readonly field?: string;
    readonly parameterDetails?: Record<string, unknown>;
}
type AnimalStatusResult = AnimalStatusResultSuccess | AnimalStatusResultError;
declare const MINIMUM_FORMULATION_AGE_MONTHS: 4;
declare const AnimalStatusErrorCode: {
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
type AnimalStatusErrorCode = (typeof AnimalStatusErrorCode)[keyof typeof AnimalStatusErrorCode];
interface SpeciesResolverConfig {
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
interface AnimalStatusInput {
    readonly species: string;
    readonly season: Season;
    readonly weightKg: number;
    readonly [key: string]: unknown;
}
declare class AnimalStatusError extends Error {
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

export { MINIMUM_FORMULATION_AGE_MONTHS as M, AnimalStatusError as a, AnimalStatusErrorCode as b };
export type { AnimalStatusResult as A, SpeciesResolverConfig as S, AnimalStatusInput as c, AnimalStatusResultError as d, AnimalStatusResultSuccess as e, Season as f };
