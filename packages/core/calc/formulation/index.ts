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
  NormalizationTraceability,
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

// -----------------------------------------------------------------------------
// Phase 03 — Horse requirements / DFI adapter (type-only)
// -----------------------------------------------------------------------------

export type {
  RequirementsAdapterState,
  RequirementObservation,
  DfiObservation,
  HorseRequirementsObservations,
  HorseRequirementsAdapterComplete,
  HorseRequirementsAdapterPartial,
  HorseRequirementsAdapterFailed,
  HorseRequirementsAdapterResult,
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

// -----------------------------------------------------------------------------
// Phase 03 — Horse requirements / DFI adapter (runtime)
// -----------------------------------------------------------------------------

export type {
  HorseRequirementsAdapterInput,
  HorseStatusInput,
  HorseRequirementsAdapterOptions,
  AdaptRequirementOptions,
  AdaptRequirementResult,
  AdaptRequirementsResult,
  RequirementSelectionResult,
  ClassifiedSemantics,
} from "./horseRequirements";

export {
  adaptHorseRequirements,
  adaptHorseRequirementsFromStatusInput,
  adaptRequirements,
  adaptRequirementEntry,
  adaptDfi,
  selectRequirement,
  classifyRequirement,
  validateDfiBounds,
} from "./horseRequirements";

// -----------------------------------------------------------------------------
// Phase 04 — Formulation request assembly
// -----------------------------------------------------------------------------

export type {
  FormulationRequestIdentity,
  FormulationSelectedFeed,
  FormulationRequest,
  FormulationRequestCompleteness,
  FormulationRequestAssemblyInput,
  FormulationRequestAssemblyResult,
} from "./requestAssembly";

export {
  FORMULATION_REQUEST_SCHEMA_VERSION,
  assembleFormulationRequest,
  getScopedFeedIdentity,
} from "./requestAssembly";

// -----------------------------------------------------------------------------
// Phase 05 — Formulation request validation
// -----------------------------------------------------------------------------

export type {
  FormulationValidationMetadata,
  FormulationValidationResult,
} from "./validation";

export {
  FORMULATION_VALIDATOR_VERSION,
  validateFormulationRequest,
} from "./validation";

// -----------------------------------------------------------------------------
// Phase 06 — As-fed unit/basis normalization
// -----------------------------------------------------------------------------

export type {
  FormulationNormalizationFailure,
  FormulationNormalizationResult,
  FormulationNormalizationSuccess,
  NormalizationMetadata,
} from "./normalization";

export { normalizeFormulationRequest } from "./normalization";

// -----------------------------------------------------------------------------
// Phase 07 — Nutrient coefficient generation
// -----------------------------------------------------------------------------

export type {
  CoefficientBasis,
  CoefficientQuantityBasis,
  FeedNutrientCoefficients,
  NutrientCoefficient,
  NutrientCoefficientGenerationFailure,
  NutrientCoefficientGenerationMetadata,
  NutrientCoefficientGenerationResult,
  NutrientCoefficientGenerationSuccess,
  NutrientId,
} from "./coefficients";

export type {
  DecisionVariable,
  DecisionVariableBound,
  DecisionVariableGenerationFailure,
  DecisionVariableGenerationMetadata,
  DecisionVariableGenerationResult,
  DecisionVariableGenerationSuccess,
  VariableDomain,
  VariableQuantityBasis,
} from "./decisionVariables";

export { generateDecisionVariables } from "./decisionVariables";

// -----------------------------------------------------------------------------
// Phase 09 — Daily Feed Intake constraint
// -----------------------------------------------------------------------------

export type {
  DfiConstraintGenerationFailure,
  DfiConstraintGenerationInput,
  DfiConstraintGenerationMetadata,
  DfiConstraintGenerationResult,
  DfiConstraintGenerationSuccess,
  DfiConstraintTerm,
  DailyFeedIntakeConstraint,
} from "./dfiConstraint";

export { buildDailyFeedIntakeConstraint } from "./dfiConstraint";

// -----------------------------------------------------------------------------
// Phase 10 — CP/DE nutrient constraints
// -----------------------------------------------------------------------------

export type {
  BoundMappingResult,
  NutrientConstraint,
  NutrientConstraintBounds,
  NutrientConstraintBuildMetadata,
  NutrientConstraintBuildFailure,
  NutrientConstraintBuildResult,
  NutrientConstraintBuildSuccess,
  NutrientConstraintGenerationInput,
  NutrientConstraintNutrient,
  NutrientConstraintProvenance,
  NutrientConstraintRequirementProvenance,
  NutrientConstraintSemantics,
  NutrientConstraintSetFailure,
  NutrientConstraintSetMetadata,
  NutrientConstraintSetResult,
  NutrientConstraintSetSuccess,
  NutrientConstraintTerm,
  NutrientConstraintQuantityBasis,
  NutrientCoefficientUnit,
  NutrientExpressionUnit,
} from "./nutrientConstraints";

export {
  buildCrudeProteinConstraint,
  buildDigestibleEnergyConstraint,
  buildHorseNutrientConstraints,
} from "./nutrientConstraints";

// -----------------------------------------------------------------------------
// Phase 11 — Solver-independent model assembly (no solver)
// -----------------------------------------------------------------------------

export type {
  CostObjectiveContract,
  CostObjectivePolicy,
  CostObjectiveTermInput,
  FeasibilityObjectiveApproval,
  FormulationModel,
  LinearConstraint,
  LinearConstraintTermRef,
  LinearConstraintValidationView,
  LinearObjective,
  LinearObjectiveTerm,
  ModelAssemblyFailure,
  ModelAssemblyInput,
  ModelAssemblyResult,
  ModelAssemblySuccess,
  ModelMetadata,
  ObjectiveInput,
  UndecidedObjective,
} from "./model";

export { assembleFormulationModel, resolveObjective } from "./model";

export type {
  PreSolveAnalysis,
  PreSolveFeasibility,
  PreSolveObjectiveAnalysis,
  PreSolveValidationFailure,
  PreSolveValidationResult,
  PreSolveValidationSuccess,
} from "./model/validation/types";
export { validateFormulationModel } from "./model/validation/validate";

export { solveFormulationModel } from "./solver";
export type {
  BackendTolerances,
  SolveFormulationModelOptions,
  SolverAcceptedSolution,
  SolverBackend,
  SolverBackendResult,
  SolverBackendStatus,
  SolverCandidateSolution,
  SolverFailureStage,
  SolverInput,
  SolverOutcome,
  SolverResult,
  SolutionVerification,
  SolutionVerificationTolerances,
} from "./solver/types";

// -----------------------------------------------------------------------------
// Phase 14 — Solver-independent result reconstruction and numerical verification
// -----------------------------------------------------------------------------

export type {
  NumericalVerificationPolicy,
  ReconstructionContext,
  ReconstructionIngredientProvenance,
  ReconstructedIngredient,
  ReconstructedDfi,
  ReconstructedTotals,
  ReconstructedObjective,
  ReconstructionResidual,
  ReconstructionVerification,
  ReconstructionResult,
  ReconstructionStatus,
  OutputBasis,
  VerificationCheckStatus,
} from "./resultReconstruction/types";

export {
  computeModelFingerprint,
  reconstructSolverResult,
} from "./resultReconstruction";

// -----------------------------------------------------------------------------
// Phase 15 — Shared formulation presentation model
// -----------------------------------------------------------------------------

export type {
  CurrencyDisplay,
  FailureReason,
  FormulationPresentation,
  PresentationConstraint,
  PresentationDfi,
  PresentationFailure,
  PresentationFormatPolicy,
  PresentationIngredient,
  PresentationMetadata,
  PresentationObjective,
  PresentationOptions,
  PresentationRequirement,
  PresentationRounding,
  PresentationTotals,
} from "./presentation/types";

export {
  buildFormulationPresentation,
  defaultPresentationFormat,
} from "./presentation";

// -----------------------------------------------------------------------------
// Server-side web integration pipeline (Horse, feasibility-only)
// -----------------------------------------------------------------------------

export type {
  FormulationPipelineInput,
  FormulationPipelineResult,
  FormulationPipelineStage,
  FormulationPipelineSuccess,
  FormulationPipelineFailure,
} from "./formulationPipeline";

export {
  DEFAULT_SOLVER_TIME_LIMIT_SECONDS,
  PRODUCTION_NUMERICAL_POLICY,
  runFormulationPipeline,
} from "./formulationPipeline";
