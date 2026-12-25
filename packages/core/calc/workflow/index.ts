//==========================================================================================//
//  Workflow — Public API                                                                   //
//  Canonical workflow definition schema, validation engine, and type exports.              //
//==========================================================================================//

// -----------------------------------------------------------------------------
// Schema constructors and validators
// -----------------------------------------------------------------------------

export {
  validateWorkflowDefinition,
  validateWorkflowStep,
  type ValidationResult,
  type ValidationError,
} from "./schema";

// -----------------------------------------------------------------------------
// Validation engine
// -----------------------------------------------------------------------------

export {
  validateWorkflow,
  validateWorkflowBatch,
  ValidationErrorCodeConst as ValidationErrorCode,
} from "./validator";

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

export type {
  WorkflowId,
  StepId,
  FormulaId,
  InputIdSchema,
  OutputIdSchema,
  ProvenanceCategory,
  OperationType,
  WorkflowStatus,
  SpeciesId,
  DataProvenance,
  FormulaVariable,
  FormulaConversion,
  FormulaMetadata,
  StepInput,
  StepOutput,
  ImplementationReference,
  WorkflowStep,
  WorkflowDefinition,
} from "./schema";

// -----------------------------------------------------------------------------
// Zod schemas (re-exported for consumers who need runtime validation)
// -----------------------------------------------------------------------------

export {
  WorkflowIdSchema,
  StepIdSchema,
  FormulaIdSchema,
  ProvenanceCategorySchema,
  OperationTypeSchema,
  WorkflowStatusSchema,
  SpeciesIdSchema,
  DataProvenanceSchema,
  FormulaMetadataSchema,
  StepInputSchema,
  StepOutputSchema,
  ImplementationReferenceSchema,
  WorkflowStepSchema,
  WorkflowDefinitionSchema,
  ValidationErrorSchema,
  ValidationResultSchema,
} from "./schema";

// -----------------------------------------------------------------------------
// Runtime trace types (re-exported for educational package consumption)
// Core domain functions use these types; the educational package imports them
// from Core. Core never imports from the educational package.
// -----------------------------------------------------------------------------

export type {
  ExecutionTrace,
  TraceEvent,
  TraceValue,
  LineageLink,
  TraceEventCategory,
  TraceEventType,
  TraceStatus,
  ProvenanceRef,
  ErrorInfo,
  TraceStatusResult,
} from "./trace/trace-event";
