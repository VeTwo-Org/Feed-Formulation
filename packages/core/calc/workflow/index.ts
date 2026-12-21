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
