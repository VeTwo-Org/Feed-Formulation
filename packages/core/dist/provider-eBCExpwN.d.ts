import { Quantity } from '@vetwo/units';
import { NutrientKey } from '@vetwo/nutrition-units';

/** A single nutrient value with its declared unit. */
interface NutrientValue {
    /** Original nutrient key from source data (e.g. "cp", "ca", "tdn"). */
    readonly key: string;
    /** Requirement amount. */
    readonly value: number;
    /** Unit symbol resolved from shared/units.json requirements map. */
    readonly unit: string;
    /** Optional reporting basis metadata ("asFed" | "DM"). Undefined when not specified. */
    readonly basis?: "asFed" | "DM";
}
/** Normalized requirements record for one species, weight, and status. */
interface RequirementsRecord {
    /** Species identifier (e.g. "horse", "dairy", "beef"). */
    readonly species: string;
    /** Body weight in kilograms. Undefined when species has no weight dimension (e.g. rabbit). */
    readonly weightKg: number | undefined;
    /** Animal status identifier (e.g. "adult_average", "growth", "maintenance"). */
    readonly statusId: string;
    /** Nutrient values keyed by nutrient key. */
    readonly nutrients: ReadonlyMap<string, NutrientValue>;
    /** Source file reference for provenance. */
    readonly source: {
        file: string;
        dataVersion?: string;
    };
}
/** Raw species requirements data as loaded from JSON or TypeScript source. */
interface RawSpeciesRequirements {
    species: string;
    dataVersion?: string;
    /** Raw data — structure varies per species (see requirements-data-audit.md). */
    data: unknown;
    /** Unit declarations for this species' nutrients, from shared/units.json requirements map. */
    units: Record<string, string>;
}
/** Result of loading requirements for a species. */
interface SpeciesRequirements {
    species: string;
    weights: ReadonlySet<number>;
    statuses: ReadonlyMap<number, ReadonlySet<string>>;
    records: ReadonlyMap<string, RequirementsRecord>;
    source: RawSpeciesRequirements;
}
/** Provider-level result for a single lookup. */
interface RequirementsLookupResult {
    readonly species: string;
    readonly weightKg: number | undefined;
    readonly statusId: string;
    readonly nutrients: ReadonlyMap<string, NutrientValue>;
    readonly source: {
        file: string;
        dataVersion?: string;
    };
}
/** All known species identifiers. */
declare const SPECIES_IDS: readonly ["horse", "dairy", "beef", "goat", "sheep", "rabbit", "poultry"];
type SpeciesId = (typeof SPECIES_IDS)[number];
/** Build a cache key for a requirements record. */
declare function recordKey(weightKg: number | undefined, statusId: string): string;
/** Parse a cache key back into weight and status. */
declare function parseRecordKey(key: string): {
    weightKg: number | undefined;
    statusId: string;
};
/** A single nutrient requirement entry in the resolver result. */
interface NutrientRequirementEntry {
    /** Original nutrient key from source data (e.g. "cp", "ca"). */
    readonly key: string;
    /** Reported amount in `unit` (CP/DE may be normalized). */
    readonly value: number;
    /** Source value before reporting-unit normalization. */
    readonly sourceValue?: number;
    /** Source unit before reporting-unit normalization. */
    readonly sourceUnit?: string;
    /** Reported unit symbol (CP/DE may be normalized). */
    readonly unit: string;
    /** Quantity wrapping value and unit for dimensional validation and operations. */
    readonly quantity: Quantity;
    /** Nutritional identity, if the key matches a known NutrientKey. Undefined otherwise. */
    readonly identity?: NutrientKey;
    /** Optional reporting basis metadata ("asFed" | "DM"). Undefined when not specified. */
    readonly basis?: "asFed" | "DM";
    /** Context or applicability (e.g. life stage, production phase). Undefined when not specified by source. */
    readonly context?: string;
    /** Canonical reporting unit for this nutrient (from @vetwo/nutrition-units TargetUnitRegistry). */
    readonly targetUnit?: string;
}
/** Source metadata for the resolver result. */
interface RequirementsSource {
    /** Data format: "json" or "typescript". */
    readonly format: "json" | "typescript";
    /** Species identifier. */
    readonly species: string;
    /** Weight key used for lookup (e.g. "200"). Undefined for weightless species. */
    readonly weightKey: string | undefined;
    /** Source file path. */
    readonly file: string;
    /** Data version if available. */
    readonly dataVersion?: string;
}
/** Successful resolver result. */
interface NutrientRequirementSuccess {
    readonly ok: true;
    readonly result: NutrientRequirementResult;
}
/** Failed resolver result. */
interface NutrientRequirementError {
    readonly ok: false;
    readonly code: string;
    readonly message: string;
    readonly details: Record<string, unknown>;
}
/** Resolver output — success or error. */
type NutrientRequirementOutput = NutrientRequirementSuccess | NutrientRequirementError;
/** Resolver result — the successful payload. */
interface NutrientRequirementResult {
    /** Species identifier. */
    readonly species: string;
    /** Resolved status identifier. */
    readonly status: string;
    /** Body weight in kilograms used for lookup. */
    readonly weightKg: number | undefined;
    /** Nutrient requirements keyed by nutrient key. */
    readonly requirements: ReadonlyMap<string, NutrientRequirementEntry>;
    /** Source metadata. */
    readonly source: RequirementsSource;
    /** Non-blocking warnings (e.g. missing optional data). */
    readonly warnings: ReadonlyArray<string>;
}
/** Resolver input contract. */
interface NutrientRequirementInput {
    /** Species identifier (e.g. "horse", "dairy"). */
    readonly species: string;
    /** Animal status identifier (e.g. "adult_average", "growth"). */
    readonly status: string;
    /** Body weight in kilograms. */
    readonly weightKg: number;
}
/** Integrate with an Animal Status Resolver success result. */
interface FromAnimalStatusInput {
    readonly species: string;
    readonly statusId: string;
    readonly weightKg: number;
}

declare class RequirementsProvider {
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
declare function createRequirementsProvider(speciesData: Record<string, RawSpeciesRequirements>): RequirementsProvider;

export { RequirementsProvider as R, SPECIES_IDS as k, createRequirementsProvider as m, parseRecordKey as p, recordKey as r };
export type { FromAnimalStatusInput as F, NutrientRequirementInput as N, SpeciesId as S, NutrientRequirementOutput as a, NutrientRequirementEntry as b, RawSpeciesRequirements as c, RequirementsRecord as d, RequirementsSource as e, NutrientRequirementError as f, NutrientRequirementResult as g, NutrientRequirementSuccess as h, NutrientValue as i, RequirementsLookupResult as j, SpeciesRequirements as l };
