import { A as AnimalStatusResult, S as SpeciesResolverConfig } from '../types-DXHcRfCz.js';
export { a as AnimalStatusError, b as AnimalStatusErrorCode, c as AnimalStatusInput, d as AnimalStatusResultError, e as AnimalStatusResultSuccess, M as MINIMUM_FORMULATION_AGE_MONTHS, f as Season } from '../types-DXHcRfCz.js';
import { T as TraceContext } from '../trace-context-DWN1oawJ.js';
import * as zod_v4_core from 'zod/v4/core';
import * as zod from 'zod';
export { H as HORSE_OPTIONAL_PARAMETERS, a as HORSE_REQUIRED_PARAMETERS, b as HorseAgeMonthsSchema, c as HorseBreedingStatusSchema, d as HorseLactatingMonthSchema, e as HorseLactationMonthSchema, f as HorseMaintenanceLevelSchema, g as HorseParameterSchema, h as HorseParameters, i as HorsePregnancyMonthSchema, j as HorsePregnantMonthSchema, k as HorseProductionCategorySchema, l as HorseSexSchema, m as HorseWorkIntensitySchema } from '../schema-DsOJwaU8.js';
import '../trace-event-a2V6bU4C.js';

declare function resolveAnimalStatus(input: unknown, traceContext?: TraceContext): AnimalStatusResult;

declare class SpeciesResolverRegistry {
    private readonly resolvers;
    /**
     * Register a species resolver.
     * Throws if the species is already registered (no silent replacement).
     */
    register(config: SpeciesResolverConfig): void;
    /**
     * Retrieve a registered resolver by species.
     * Returns undefined when the species is not registered.
     */
    get(species: string): SpeciesResolverConfig | undefined;
    /**
     * Check whether a species has a registered resolver.
     */
    has(species: string): boolean;
    /**
     * List all registered species identifiers.
     */
    listSpecies(): readonly string[];
}
declare const speciesResolverRegistry: SpeciesResolverRegistry;

declare function loadHorseStatusDefinitions(): Record<string, unknown>;
declare const HORSE_STATUS_IDS: readonly string[];

declare function resolveHorseStatus(parameters: Record<string, unknown>, traceContext?: TraceContext): {
    readonly statusId: string;
    readonly metadata?: Record<string, unknown>;
};
declare const horseResolverConfig: {
    species: "horse";
    parameterSchema: zod.ZodObject<{
        age: zod.ZodOptional<zod.ZodNumber>;
        ageInMonths: zod.ZodOptional<zod.ZodNumber>;
        working: zod.ZodOptional<zod.ZodBoolean>;
        productionCategory: zod.ZodOptional<zod.ZodEnum<{
            worker: "worker";
            maintained: "maintained";
            breeder: "breeder";
        }>>;
        workIntensity: zod.ZodOptional<zod.ZodEnum<{
            light: "light";
            moderate: "moderate";
            heavy: "heavy";
            very_heavy: "very_heavy";
        }>>;
        maintenanceLevel: zod.ZodOptional<zod.ZodEnum<{
            minimum: "minimum";
            average: "average";
            high: "high";
        }>>;
        sex: zod.ZodOptional<zod.ZodEnum<{
            male: "male";
            female: "female";
            gelding: "gelding";
        }>>;
        isBreeding: zod.ZodOptional<zod.ZodBoolean>;
        pregnantMonth: zod.ZodOptional<zod.ZodNumber>;
        lactatingMonth: zod.ZodOptional<zod.ZodNumber>;
        breedingStatus: zod.ZodOptional<zod.ZodEnum<{
            breeding: "breeding";
            nonbreeding: "nonbreeding";
            pregnant: "pregnant";
            lactating: "lactating";
        }>>;
        pregnancyMonth: zod.ZodOptional<zod.ZodNumber>;
        lactationMonth: zod.ZodOptional<zod.ZodNumber>;
    }, zod_v4_core.$strip>;
    requiredParameters: string[];
    optionalParameters: string[];
    resolveStatusId: typeof resolveHorseStatus;
    loadDefinitions: typeof loadHorseStatusDefinitions;
};

interface AnimalStatusOption {
    readonly value: string;
    readonly label: string;
}
/**
 * Returns selectable status options for a species, preserving the canonical
 * ordering emitted by the generator. Returns [] for species without statuses
 * (beef, poultry) and for unknown species.
 */
declare function getStatusOptions(species: string): readonly AnimalStatusOption[];
/**
 * Returns the explicit display label for a species-scoped status ID, or
 * undefined when no metadata exists (missing metadata handled explicitly;
 * consumers must not fabricate a label).
 */
declare function getStatusLabel(species: string, statusId: string): string | undefined;
/**
 * Returns true when the species has selectable status options.
 * Beef and Poultry return false; consumers should not render a status
 * selector for them.
 */
declare function hasStatusOptions(species: string): boolean;
/**
 * Returns the species identifiers that carry status display metadata.
 */
declare function getSupportedSpecies(): readonly string[];
/**
 * Asserts that a value is a canonical status ID (present in the species'
 * authoritative definitions), never a display label. Intended for consumer
 * code that submits selection values to lookups, persistence, or calculations.
 * Throws when the value is not a known status ID for the species.
 */
declare function assertCanonicalStatusId(species: string, statusId: string): void;

export { AnimalStatusResult, HORSE_STATUS_IDS, SpeciesResolverConfig, SpeciesResolverRegistry, assertCanonicalStatusId, getStatusLabel, getStatusOptions, getSupportedSpecies, hasStatusOptions, horseResolverConfig, loadHorseStatusDefinitions, resolveAnimalStatus, speciesResolverRegistry };
export type { AnimalStatusOption };
