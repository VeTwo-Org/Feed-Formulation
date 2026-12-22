export type { NutrientValue, RequirementsRecord, RequirementsLookupResult, RawSpeciesRequirements, SpeciesRequirements, SpeciesId, SPECIES_IDS, NutrientRequirementEntry, NutrientRequirementResult, NutrientRequirementInput, NutrientRequirementOutput, NutrientRequirementSuccess, NutrientRequirementError, RequirementsSource, FromAnimalStatusInput, } from "./types";
export { recordKey, parseRecordKey } from "./types";
export { RequirementsError, UnregisteredSpeciesError, WeightNotFoundError, StatusNotFoundError, InvalidRequirementsDataError, UnsupportedDataSourceError, UndeclaredUnitError, MissingRequirementsUnitsError, InvalidParametersError, UnsupportedUnitError, InvalidQuantityError, IncompatibleDimensionError, InvalidNutritionalBasisError, UnsupportedNutritionalBasisError, MissingRequiredMetadataError, assertFiniteNumber, assertDeclaredUnit, assertValidQuantity, assertSupportedUnit, assertValidNutritionalBasis, } from "./errors";
export { buildRawSpeciesRequirements, buildUnitMap, fromGeneratedPackage, normalizeSpeciesRequirements, } from "./loader";
export { RequirementsProvider, createRequirementsProvider } from "./provider";
export { resolveNutrientRequirements } from "./workflow";
export type { ResolveNutrientRequirementsOutput, NutrientWorkflowSuccess, NutrientWorkflowError, } from "./workflow";
export { nutrientRequirement, inputFromAnimalStatus } from "./resolver";
//# sourceMappingURL=index.d.ts.map