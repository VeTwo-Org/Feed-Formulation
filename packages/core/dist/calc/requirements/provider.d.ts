import type { RawSpeciesRequirements, RequirementsLookupResult, SpeciesId } from "./types";
export declare class RequirementsProvider {
    private readonly speciesData;
    private readonly unitMaps;
    /** Register requirements data for a species. */
    register(species: SpeciesId, raw: RawSpeciesRequirements): void;
    /** List all registered species identifiers. */
    listSpecies(): readonly string[];
    /** Check whether a species is registered. */
    hasSpecies(species: string): boolean;
    /** List available weights for a species. */
    listWeights(species: string): readonly number[];
    /** List available statuses for a species and weight. */
    listStatuses(species: string, weightKg: number): readonly string[];
    /** List available statuses for a species with no weight dimension (e.g. rabbit). */
    listStatusesWithoutWeight(species: string): readonly string[];
    /** Retrieve the exact requirements record for a species, weight, and status. */
    getRequirements(species: string, weightKg: number | undefined, statusId: string): RequirementsLookupResult;
    /** Get all nutrient keys declared for a species (from unit map). */
    listDeclaredNutrients(species: string): readonly string[];
    /** Validate that a nutrient key has a declared unit for the species. */
    validateNutrientUnit(species: string, nutrientKey: string): void;
    /** Validate that a value is a finite number. */
    validateNumericValue(species: string, field: string, value: unknown): asserts value is number;
    private toLookupResult;
}
/** Create a provider and register all seven species from raw data. */
export declare function createRequirementsProvider(speciesData: Record<string, RawSpeciesRequirements>): RequirementsProvider;
/** Build a RawSpeciesRequirements from a generated package's requirements export and the shared requirements unit map. */
export declare function fromGeneratedPackage(species: SpeciesId, requirementsExport: unknown, requirementsUnits: Record<string, string>, dataVersion?: string): RawSpeciesRequirements;
//# sourceMappingURL=provider.d.ts.map