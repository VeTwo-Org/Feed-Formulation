export declare const PACKAGE_NAME = '@vetwo/feed-workflow-learning';
export declare const PACKAGE_VERSION = '1.0.0';
export interface PackageInfo {
  name: string;
  version: string;
  description: string;
  dependsOn: string[];
  dependedUponBy: string[];
}
export declare function getPackageInfo(): PackageInfo;
export {
  validateWorkflowDefinition,
  validateWorkflowStep,
  type ValidationResult,
  type ValidationError,
} from './schema';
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
} from './schema';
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
} from './schema';
export {
  validateWorkflow,
  validateWorkflowBatch,
  ValidationErrorCodeConst,
} from './validation/validator';
export type { ValidationErrorCode } from './validation/validator';
export { ANIMAL_STATUS_WORKFLOW } from './definitions/animal-status';
export { HORSE_DFI_WORKFLOW } from './definitions/horse-dfi';
export { NUTRIENT_REQUIREMENTS_WORKFLOW } from './definitions/nutrient-requirements';
export type {
  EducationalWorkflow,
  EducationalStep,
  EducationalInput,
  EducationalFormula,
  EducationalDataSource,
  ExplanationLevel,
  GenerationResult,
} from './educational/schema';
export { HORSE_DFI_EDUCATIONAL } from './educational/horse-dfi';
export { ANIMAL_STATUS_EDUCATIONAL } from './educational/animal-status';
export { NUTRIENT_REQUIREMENTS_EDUCATIONAL } from './educational/nutrient-requirements';
export {
  getEducationalWorkflow,
  listEducationalWorkflows,
  hasEducationalWorkflow,
} from './educational/index';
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
} from './publishing/publishing-model';
export {
  buildPublishingModel,
  validatePublishingModel,
  listPublishableWorkflows,
} from './publishing/publishing-model';
export { EducationalTraceAdapter } from './trace/educational-trace-adapter';
export type {
  TraceStepPresentation,
  TraceEventPresentation,
  TraceValuePresentation,
  TraceErrorPresentation,
  TraceWorkflowPresentation,
  TraceLineagePresentation,
} from './trace/educational-trace-adapter';
//# sourceMappingURL=index.d.ts.map
