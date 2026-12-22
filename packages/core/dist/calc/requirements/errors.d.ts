export declare class RequirementsError extends Error {
    readonly code: string;
    readonly details: Record<string, unknown>;
    constructor(code: string, message: string, details?: Record<string, unknown>);
    toJSON(): Record<string, unknown>;
}
/** Species identifier is not registered with the provider. */
export declare class UnregisteredSpeciesError extends RequirementsError {
    constructor(species: unknown, registered: readonly string[]);
}
/** Weight key not found for the given species. */
export declare class WeightNotFoundError extends RequirementsError {
    constructor(species: string, weightKg: number, availableWeights: readonly number[]);
}
/** Status ID not found for the given species and weight. */
export declare class StatusNotFoundError extends RequirementsError {
    constructor(species: string, weightKg: number | undefined, statusId: string, availableStatuses: readonly string[]);
}
/** Requirements data is malformed or inconsistent. */
export declare class InvalidRequirementsDataError extends RequirementsError {
    constructor(species: string, field: string, reason: string, value: unknown);
}
/** Data source format is not supported. */
export declare class UnsupportedDataSourceError extends RequirementsError {
    constructor(source: string, supported: readonly string[]);
}
/** Nutrient has no declared unit in the shared requirements unit map. */
export declare class UndeclaredUnitError extends RequirementsError {
    constructor(species: string, nutrientKey: string, declaredUnits: readonly string[]);
}
/** Missing requirementsUnits declaration for a species. */
export declare class MissingRequirementsUnitsError extends RequirementsError {
    constructor(species: string, file: string);
}
/** Resolver input parameters are invalid. */
export declare class InvalidParametersError extends RequirementsError {
    constructor(field: string, reason: string, value: unknown);
}
/** Unit symbol is not supported by @vetwo/units dimensional engine. */
export declare class UnsupportedUnitError extends RequirementsError {
    constructor(species: string, unitSymbol: string, reason?: string);
}
/** Quantity value is invalid (not a finite number). */
export declare class InvalidQuantityError extends RequirementsError {
    constructor(species: string, field: string, value: unknown);
}
/** Unit dimension is incompatible with the expected dimension for the nutrient. */
export declare class IncompatibleDimensionError extends RequirementsError {
    constructor(species: string, nutrientKey: string, unitSymbol: string, expectedDimension: string, actualDimension: string);
}
/** Nutritional basis value is invalid (not "asFed" or "DM"). */
export declare class InvalidNutritionalBasisError extends RequirementsError {
    constructor(species: string, nutrientKey: string, basis: unknown);
}
/** Source unit is known but its nutritional basis cannot be normalized safely. */
export declare class UnsupportedNutritionalBasisError extends RequirementsError {
    constructor(species: string, nutrientKey: string, unit: string, reason: string);
}
/** Required metadata is missing for a nutrient entry. */
export declare class MissingRequiredMetadataError extends RequirementsError {
    constructor(species: string, nutrientKey: string, field: string);
}
/** Validate that a value is a finite number. */
export declare function assertFiniteNumber(value: unknown, species: string, field: string): asserts value is number;
/** Validate that a unit symbol is declared in the requirements unit map. */
export declare function assertDeclaredUnit(unitSymbol: string, species: string, declaredUnits: Record<string, string>): void;
/** Validate that a value is a finite number suitable for a Quantity. */
export declare function assertValidQuantity(value: unknown, species: string, field: string): asserts value is number;
/** Validate that a unit symbol is supported by @vetwo/units (parseable). */
export declare function assertSupportedUnit(unitSymbol: string, species: string): void;
/** Validate that a nutritional basis is "asFed" or "DM" or undefined. */
export declare function assertValidNutritionalBasis(basis: unknown, species: string, nutrientKey: string): void;
//# sourceMappingURL=errors.d.ts.map