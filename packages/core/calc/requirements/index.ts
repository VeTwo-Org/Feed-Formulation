//==========================================================================================//
//  Requirements — Public API                                                               //
//==========================================================================================//

// Types
export type {
  NutrientValue,
  RequirementsRecord,
  RequirementsLookupResult,
  RawSpeciesRequirements,
  SpeciesRequirements,
  SpeciesId,
  SPECIES_IDS,
  NutrientRequirementEntry,
  NutrientRequirementResult,
  NutrientRequirementInput,
  NutrientRequirementOutput,
  NutrientRequirementSuccess,
  NutrientRequirementError,
  RequirementsSource,
  FromAnimalStatusInput,
} from "./types";
export { recordKey, parseRecordKey } from "./types";

// Errors
export {
  RequirementsError,
  UnregisteredSpeciesError,
  WeightNotFoundError,
  StatusNotFoundError,
  InvalidRequirementsDataError,
  UnsupportedDataSourceError,
  UndeclaredUnitError,
  MissingRequirementsUnitsError,
  InvalidParametersError,
  UnsupportedUnitError,
  InvalidQuantityError,
  IncompatibleDimensionError,
  InvalidNutritionalBasisError,
  UnsupportedNutritionalBasisError,
  MissingRequiredMetadataError,
  assertFiniteNumber,
  assertDeclaredUnit,
  assertValidQuantity,
  assertSupportedUnit,
  assertValidNutritionalBasis,
} from "./errors";

// Loader
export {
  buildRawSpeciesRequirements,
  buildUnitMap,
  fromGeneratedPackage,
  normalizeSpeciesRequirements,
} from "./loader";

// Provider
export { RequirementsProvider, createRequirementsProvider } from "./provider";

// Workflow
export { resolveNutrientRequirements } from "./workflow";
export type {
  ResolveNutrientRequirementsOutput,
  NutrientWorkflowSuccess,
  NutrientWorkflowError,
} from "./workflow";

// Resolver
export { nutrientRequirement, inputFromAnimalStatus } from "./resolver";
