//==========================================================================================//
//  Formulation Domain — Public API Barrel (Phase 01)                                       //
//  Runtime surface is minimal: guards and error classes only. Types are re-exported as     //
//  type-only to avoid pulling contract declarations into runtime bundles.                  //
//==========================================================================================//

// -----------------------------------------------------------------------------
// Types (type-only re-exports).
// -----------------------------------------------------------------------------

export type {
  Present,
  Missing,
  NotAvailable,
  NutrientAnalysis,
  DryMatterInfo,
  FeedReference,
  FeedAnalysis,
  RequirementSemantics,
  Requirement,
  HorseReference,
  HorseRequirementSnapshot,
  FormulationSettings,
  RawFormulationRequest,
  ValidatedFormulationInput,
  IsValidatedFormulationInput,
  ValueTraceability,
  NormalizedCPCoefficient,
  NormalizedDECoefficient,
  NormalizedDFIBound,
  NormalizedFormulationInput,
  FeedVariableMapping,
  ConstraintReference,
  OptimizationModelHandoff,
  SolverStatus,
  SolverResultHandoff,
  FeedFormulationRow,
  RequirementComparison,
  VerificationStatus,
  FormulationSuccess,
  FormulationFailure,
  FormulationResult,
  PresentationTableRow,
  PresentationModel,
} from "./types";

// Type guards are runtime functions, not types.
export {
  isPresent,
  isMissing,
  isNotAvailable,
  __validatedFormulationInputBrand,
} from "./types";

// -----------------------------------------------------------------------------
// Errors (runtime).
// -----------------------------------------------------------------------------

export {
  FormulationErrorCode,
  type FormulationErrorCode as FormulationErrorCodeType,
  type ErrorSeverity,
  type FormulationErrorEntry,
  FormulationError,
  type ValidationOutcome,
  fatalError,
  warningError,
} from "./errors";

// -----------------------------------------------------------------------------
// Guards (runtime).
// -----------------------------------------------------------------------------

export {
  assertPresent,
  assertFiniteNumber,
  assertNonNegative,
  assertValidDryMatterFraction,
  assertUnitSupported,
  assertBasisSupported,
  assertDfiBounds,
  SUPPORTED_UNITS,
  SUPPORTED_BASES,
} from "./guards";

// -----------------------------------------------------------------------------
// Feed Classification (Phase 02).
// -----------------------------------------------------------------------------

export type {
  FeedClassification,
  ClassificationStatus,
  ClassificationSourceValue,
  FeedClassificationResult,
  NutrientSourceStatus,
  NutrientSourceDescriptor,
  FeedRecordIdentity,
  ClassifiedFeedRecord,
  ClassifiedFeedCatalogResult,
  SourceFeedRecord,
} from "./classification";

export {
  RECOGNIZED_CLASSIFICATIONS,
  isFeedClassification,
  classifyFeedRecord,
  classifyFeedCatalog,
  loadFeeds,
  loadFeedUnits,
  getFeedCatalog,
  getFeedById,
  FEED_UNITS,
} from "./classification";
