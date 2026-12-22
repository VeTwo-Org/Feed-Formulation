import type { RawSpeciesRequirements, RequirementsRecord, SpeciesId } from "./types";
/** Build a unit-declaration map from shared/units.json requirements section. */
export declare function buildUnitMap(requirementsUnits: Record<string, string>): Record<string, string>;
export declare function normalizeSpeciesRequirements(species: SpeciesId, data: unknown, unitMap: Record<string, string>, dataVersion?: string): RequirementsRecord[];
export declare function buildRawSpeciesRequirements(species: SpeciesId, data: unknown, requirementsUnits: Record<string, string>, dataVersion?: string): RawSpeciesRequirements;
/** Build a RawSpeciesRequirements from a generated package's requirements export and the shared requirements unit map. */
export declare function fromGeneratedPackage(species: SpeciesId, requirementsExport: unknown, requirementsUnits: Record<string, string>, dataVersion?: string): RawSpeciesRequirements;
//# sourceMappingURL=loader.d.ts.map