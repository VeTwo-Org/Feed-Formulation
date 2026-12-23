//==========================================================================================//
//  @vetwo/feed-workflow-learning — Package Entrypoint                                      //
//  Standalone educational workflow learning package.                                       //
//                                                                                          //
//  The educational workflow system (workflow definitions, educational metadata, runtime    //
//  traces, publishing models, diagram/SVG/PDF generation, and validation) lives here.      //
//  The scientific Core (@vetwo/feed-core) remains completely independent of this package.  //
//  This package depends on @vetwo/feed-core; the reverse is never true.                    //
//==========================================================================================//

export const PACKAGE_NAME = "@vetwo/feed-workflow-learning";
export const PACKAGE_VERSION = "1.0.0";

export interface PackageInfo {
  name: string;
  version: string;
  description: string;
  dependsOn: string[];
  dependedUponBy: string[];
}

export function getPackageInfo(): PackageInfo {
  return {
    name: PACKAGE_NAME,
    version: PACKAGE_VERSION,
    description:
      "Educational workflow learning system for feed formulation: workflow " +
      "definitions, educational metadata, runtime traces, publishing models, " +
      "diagram/SVG/PDF generation, and validation.",
    dependsOn: ["@vetwo/feed-core"],
    dependedUponBy: [],
  };
}

// -----------------------------------------------------------------------------
// Workflow definition schema + validation (canonical W2)
// -----------------------------------------------------------------------------

export {
  validateWorkflowDefinition,
  validateWorkflowStep,
  type ValidationResult,
  type ValidationError,
} from "./schema";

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
// Validation engine
// -----------------------------------------------------------------------------

export {
  validateWorkflow,
  validateWorkflowBatch,
  ValidationErrorCodeConst,
} from "./validation/validator";

export type { ValidationErrorCode } from "./validation/validator";

// -----------------------------------------------------------------------------
// Canonical workflow definitions
// -----------------------------------------------------------------------------

export { ANIMAL_STATUS_WORKFLOW } from "./definitions/animal-status";
export { HORSE_DFI_WORKFLOW } from "./definitions/horse-dfi";
export { NUTRIENT_REQUIREMENTS_WORKFLOW } from "./definitions/nutrient-requirements";

// -----------------------------------------------------------------------------
// Educational explanation metadata (W4)
// -----------------------------------------------------------------------------

export type {
  EducationalWorkflow,
  EducationalStep,
  EducationalInput,
  EducationalFormula,
  EducationalDataSource,
  ExplanationLevel,
  GenerationResult,
} from "./educational/schema";
export { HORSE_DFI_EDUCATIONAL } from "./educational/horse-dfi";
export { ANIMAL_STATUS_EDUCATIONAL } from "./educational/animal-status";
export { NUTRIENT_REQUIREMENTS_EDUCATIONAL } from "./educational/nutrient-requirements";
export {
  getEducationalWorkflow,
  listEducationalWorkflows,
  hasEducationalWorkflow,
} from "./educational/index";

// -----------------------------------------------------------------------------
// Publishing model (W6 shared content model)
// -----------------------------------------------------------------------------

export type {
  ExplanationDepth,
  FormulaPresentation,
  StepPresentation,
  WorkflowPresentation,
  TraceStepView,
  TracePresentation,
  PublishingModel,
  BuildPublishingModelOptions,
  PublishabilityCheck,
} from "./publishing/publishing-model";
export {
  buildPublishingModel,
  validatePublishingModel,
  listPublishableWorkflows,
} from "./publishing/publishing-model";

// -----------------------------------------------------------------------------
// Runtime trace — educational presentation adapter (W5)
// Trace capture infrastructure (TraceContext, TraceCollector, etc.) remains
// in @vetwo/feed-core; this package owns the educational presentation layer.
// -----------------------------------------------------------------------------

export { EducationalTraceAdapter } from "./trace/educational-trace-adapter";
export type {
  TraceStepPresentation,
  TraceEventPresentation,
  TraceValuePresentation,
  TraceErrorPresentation,
  TraceWorkflowPresentation,
  TraceLineagePresentation,
} from "./trace/educational-trace-adapter";
