import { S as SpeciesId, c as RawSpeciesRequirements, d as RequirementsRecord, b as NutrientRequirementEntry, e as RequirementsSource, R as RequirementsProvider, N as NutrientRequirementInput, a as NutrientRequirementOutput } from '../provider-eBCExpwN.js';
export { F as FromAnimalStatusInput, f as NutrientRequirementError, g as NutrientRequirementResult, h as NutrientRequirementSuccess, i as NutrientValue, j as RequirementsLookupResult, k as SPECIES_IDS, l as SpeciesRequirements, m as createRequirementsProvider, p as parseRecordKey, r as recordKey } from '../provider-eBCExpwN.js';
import { AnimalStatusResultSuccess, AnimalStatusInput } from '../animal-status/index.js';
import { T as TraceContext } from '../trace-context-DWN1oawJ.js';
import '@vetwo/units';
import '@vetwo/nutrition-units';
import 'zod';
import '../trace-event-a2V6bU4C.js';

declare class RequirementsError extends Error {
    readonly code: string;
    readonly details: Record<string, unknown>;
    constructor(code: string, message: string, details?: Record<string, unknown>);
    toJSON(): Record<string, unknown>;
}
/** Species identifier is not registered with the provider. */
declare class UnregisteredSpeciesError extends RequirementsError {
    constructor(species: unknown, registered: readonly string[]);
}
/** Weight key not found for the given species. */
declare class WeightNotFoundError extends RequirementsError {
    constructor(species: string, weightKg: number, availableWeights: readonly number[]);
}
/** Status ID not found for the given species and weight. */
declare class StatusNotFoundError extends RequirementsError {
    constructor(species: string, weightKg: number | undefined, statusId: string, availableStatuses: readonly string[]);
}
/** Requirements data is malformed or inconsistent. */
declare class InvalidRequirementsDataError extends RequirementsError {
    constructor(species: string, field: string, reason: string, value: unknown);
}
/** Data source format is not supported. */
declare class UnsupportedDataSourceError extends RequirementsError {
    constructor(source: string, supported: readonly string[]);
}
/** Nutrient has no declared unit in the shared requirements unit map. */
declare class UndeclaredUnitError extends RequirementsError {
    constructor(species: string, nutrientKey: string, declaredUnits: readonly string[]);
}
/** Missing requirementsUnits declaration for a species. */
declare class MissingRequirementsUnitsError extends RequirementsError {
    constructor(species: string, file: string);
}
/** Resolver input parameters are invalid. */
declare class InvalidParametersError extends RequirementsError {
    constructor(field: string, reason: string, value: unknown);
}
/** Unit symbol is not supported by @vetwo/units dimensional engine. */
declare class UnsupportedUnitError extends RequirementsError {
    constructor(species: string, unitSymbol: string, reason?: string);
}
/** Quantity value is invalid (not a finite number). */
declare class InvalidQuantityError extends RequirementsError {
    constructor(species: string, field: string, value: unknown);
}
/** Unit dimension is incompatible with the expected dimension for the nutrient. */
declare class IncompatibleDimensionError extends RequirementsError {
    constructor(species: string, nutrientKey: string, unitSymbol: string, expectedDimension: string, actualDimension: string);
}
/** Nutritional basis value is invalid (not "asFed" or "DM"). */
declare class InvalidNutritionalBasisError extends RequirementsError {
    constructor(species: string, nutrientKey: string, basis: unknown);
}
/** Source unit is known but its nutritional basis cannot be normalized safely. */
declare class UnsupportedNutritionalBasisError extends RequirementsError {
    constructor(species: string, nutrientKey: string, unit: string, reason: string);
}
/** Required metadata is missing for a nutrient entry. */
declare class MissingRequiredMetadataError extends RequirementsError {
    constructor(species: string, nutrientKey: string, field: string);
}
/** Validate that a value is a finite number. */
declare function assertFiniteNumber(value: unknown, species: string, field: string): asserts value is number;
/** Validate that a unit symbol is declared in the requirements unit map. */
declare function assertDeclaredUnit(unitSymbol: string, species: string, declaredUnits: Record<string, string>): void;
/** Validate that a value is a finite number suitable for a Quantity. */
declare function assertValidQuantity(value: unknown, species: string, field: string): asserts value is number;
/** Validate that a unit symbol is supported by @vetwo/units (parseable). */
declare function assertSupportedUnit(unitSymbol: string, species: string): void;
/** Validate that a nutritional basis is "asFed" or "DM" or undefined. */
declare function assertValidNutritionalBasis(basis: unknown, species: string, nutrientKey: string): void;

/** Build a unit-declaration map from shared/units.json requirements section. */
declare function buildUnitMap(requirementsUnits: Record<string, string>): Record<string, string>;
declare function normalizeSpeciesRequirements(species: SpeciesId, data: unknown, unitMap: Record<string, string>, dataVersion?: string): RequirementsRecord[];
declare function buildRawSpeciesRequirements(species: SpeciesId, data: unknown, requirementsUnits: Record<string, string>, dataVersion?: string): RawSpeciesRequirements;
/** Build a RawSpeciesRequirements from a generated package's requirements export and the shared requirements unit map. */
declare function fromGeneratedPackage(species: SpeciesId, requirementsExport: unknown, requirementsUnits: Record<string, string>, dataVersion?: string): RawSpeciesRequirements;

/** Successful end-to-end workflow result. */
interface NutrientWorkflowSuccess {
    readonly ok: true;
    readonly stage: "complete";
    readonly species: string;
    readonly status: string;
    readonly weightKg: number | undefined;
    readonly requirements: ReadonlyMap<string, NutrientRequirementEntry>;
    readonly source: RequirementsSource;
    readonly warnings: ReadonlyArray<string>;
    readonly animalStatus: AnimalStatusResultSuccess;
}
/** Failed end-to-end workflow result. */
interface NutrientWorkflowError {
    readonly ok: false;
    readonly stage: "animalStatus" | "nutrientRequirements";
    readonly code: string;
    readonly message: string;
    readonly details: Record<string, unknown>;
}
/** End-to-end workflow output — success or structured error. */
type ResolveNutrientRequirementsOutput = NutrientWorkflowSuccess | NutrientWorkflowError;
/**
 * Resolve nutritional requirements for an animal through the complete workflow:
 *
 *   Animal Input → Animal Status Resolver → Nutrient Requirement Resolver
 *
 * 1. Validates animal input via the Animal Status Resolver's shared input schema.
 * 2. Resolves the species-specific status using the registered species resolver.
 * 3. Passes the resolved species, status, and weight to nutrientRequirement().
 * 4. Returns the validated, unit-aware nutritional requirement result.
 *
 * If Animal Status resolution fails, the nutrient requirements stage is not
 * called and the error is returned with stage "animalStatus".
 * If Nutrient Requirements lookup fails, the error is returned with
 * stage "nutrientRequirements".
 *
 * @param input — AnimalStatusInput (species, season, weightKg, plus species-specific params)
 * @param provider — optional custom RequirementsProvider (defaults to built-in provider)
 * @returns ResolveNutrientRequirementsOutput — success or structured error with stage info
 */
declare function resolveNutrientRequirements(input: AnimalStatusInput, provider?: RequirementsProvider, traceContext?: TraceContext): ResolveNutrientRequirementsOutput;

/**
 * Retrieve the nutrient requirements for an animal.
 *
 * Looks up the species, weight, and status in the authoritative Requirements
 * definitions and returns the complete available nutrient requirements. CP
 * and supported DE entries are converted to their output units; other source
 * values remain unchanged.
 *
 * @param input — species, status, and weightKg
 * @param provider — optional RequirementsProvider (defaults to built-in provider
 *   with all seven species from generated packages)
 * @returns NutrientRequirementOutput — success or structured error
 */
declare function nutrientRequirement(input: NutrientRequirementInput, provider?: RequirementsProvider, traceContext?: TraceContext): NutrientRequirementOutput;
/**
 * Build a NutrientRequirementInput from an Animal Status Resolver success result.
 * Throws if the status result is an error or if required fields are missing.
 */
declare function inputFromAnimalStatus(statusResult: {
    success: true;
    species: string;
    statusId: string;
    weightKg: number;
    [key: string]: unknown;
}): NutrientRequirementInput;

export { IncompatibleDimensionError, InvalidNutritionalBasisError, InvalidParametersError, InvalidQuantityError, InvalidRequirementsDataError, MissingRequiredMetadataError, MissingRequirementsUnitsError, NutrientRequirementEntry, NutrientRequirementInput, NutrientRequirementOutput, RawSpeciesRequirements, RequirementsError, RequirementsProvider, RequirementsRecord, RequirementsSource, SpeciesId, StatusNotFoundError, UndeclaredUnitError, UnregisteredSpeciesError, UnsupportedDataSourceError, UnsupportedNutritionalBasisError, UnsupportedUnitError, WeightNotFoundError, assertDeclaredUnit, assertFiniteNumber, assertSupportedUnit, assertValidNutritionalBasis, assertValidQuantity, buildRawSpeciesRequirements, buildUnitMap, fromGeneratedPackage, inputFromAnimalStatus, normalizeSpeciesRequirements, nutrientRequirement, resolveNutrientRequirements };
export type { NutrientWorkflowError, NutrientWorkflowSuccess, ResolveNutrientRequirementsOutput };
