//==========================================================================================//
//  Workflow — Canonical Definition Schema                                                  //
//  Structured, validated representation of logical workflows for the Feed Formulation      //
//  project. Independent of SVG/PNG/Web/PDF rendering and runtime execution.                //
//  Canonical home: @vetwo/feed-workflow-learning                                           //
//==========================================================================================//

import { z } from "zod";

// ========================================================================================
//  Primitive identifier types
// ========================================================================================

/** Stable workflow identifier. Format: short uppercase ID (e.g. `ANIMAL_STATUS`). */
export const WorkflowIdSchema = z
  .string()
  .min(1, "Workflow ID must be a non-empty string.")
  .regex(
    /^[A-Z][A-Z0-9_]*$/,
    "Workflow ID must be uppercase alphanumeric with underscores (e.g. ANIMAL_STATUS).",
  );

export type WorkflowId = string & { readonly __brand: "WorkflowId" };

/** Stable step identifier. Format: `WORKFLOW_ID-NN` (e.g. `ANIMAL_STATUS-01`). */
export const StepIdSchema = z
  .string()
  .min(1, "Step ID must be a non-empty string.")
  .regex(
    /^[A-Z][A-Z0-9_]*-\d{2}$/,
    "Step ID must match WORKFLOW_ID-NN format (e.g. ANIMAL_STATUS-01).",
  );

export type StepId = string & { readonly __brand: "StepId" };

/** Stable formula identifier. Format: `WORKFLOW_ID-FORMULA-NN`. */
export const FormulaIdSchema = z
  .string()
  .min(1, "Formula ID must be a non-empty string.")
  .regex(
    /^[A-Z][A-Z0-9_]*(-FORMULA-\d{2})?$/,
    "Formula ID must match WORKFLOW_ID or WORKFLOW_ID-FORMULA-NN format.",
  );

export type FormulaId = string & { readonly __brand: "FormulaId" };

/** Stable input identifier within a step. */
export const InputIdSchema = z.string().min(1).max(64);

/** Stable output identifier within a step. */
export const OutputIdSchema = z.string().min(1).max(64);

// ========================================================================================
//  Enums / discriminated values
// ========================================================================================

export const ProvenanceCategorySchema = z.enum([
  "canonical",
  "generated",
  "runtime",
  "derived",
]);

export type ProvenanceCategory = z.infer<typeof ProvenanceCategorySchema>;

export const OperationTypeSchema = z.enum([
  "validation",
  "lookup",
  "calculation",
  "orchestration",
  "transformation",
  "error",
]);

export type OperationType = z.infer<typeof OperationTypeSchema>;

export const WorkflowStatusSchema = z.enum([
  "draft",
  "incomplete",
  "verified",
  "deprecated",
]);

export type WorkflowStatus = z.infer<typeof WorkflowStatusSchema>;

// All seven project species.
export const SpeciesIdSchema = z.enum([
  "horse",
  "dairy",
  "beef",
  "goat",
  "sheep",
  "rabbit",
  "poultry",
]);

export type SpeciesId = z.infer<typeof SpeciesIdSchema>;

// ========================================================================================
//  Data provenance
// ========================================================================================

export const DataProvenanceSchema = z.object({
  /** Provenance category: canonical, generated, runtime, or derived. */
  category: ProvenanceCategorySchema,
  /** Human-readable source name (e.g. "@vetwo/feed-data-horse", "HorseConsumptionProvider"). */
  sourceName: z.string().min(1),
  /** File path or resource reference when known. Optional to allow partial documentation. */
  sourcePath: z.string().optional(),
  /** Dataset identifier when applicable. */
  datasetId: z.string().optional(),
  /** Provider or loader identifier when applicable. */
  provider: z.string().optional(),
  /** Lookup key used to retrieve the data. */
  lookupKey: z.string().optional(),
  /** Specific field or property reference. */
  field: z.string().optional(),
  /** Species the data applies to. */
  species: SpeciesIdSchema.optional(),
  /** Status the data applies to. */
  status: z.string().optional(),
  /** Unit of the data value. */
  unit: z.string().optional(),
  /** Description of the data source and its role. */
  description: z.string().min(1),
});

export type DataProvenance = z.infer<typeof DataProvenanceSchema>;

// ========================================================================================
//  Formula metadata
// ========================================================================================

export const FormulaVariableSchema = z.object({
  name: z.string().min(1),
  unit: z.string().optional(),
  description: z.string().min(1),
  source: z.string().optional(), // origin of the variable value
});

export type FormulaVariable = z.infer<typeof FormulaVariableSchema>;

export const FormulaConversionSchema = z.object({
  fromUnit: z.string().min(1),
  toUnit: z.string().min(1),
  operation: z.string().min(1), // e.g. "toBaseFactor 0.01", "divide by weight"
  description: z.string().min(1),
});

export type FormulaConversion = z.infer<typeof FormulaConversionSchema>;

export const FormulaMetadataSchema = z.object({
  formulaId: FormulaIdSchema,
  name: z.string().min(1),
  /** Textual mathematical expression (preserved for future rendering). */
  expression: z.string().min(1),
  variables: z.array(FormulaVariableSchema),
  /** Step input IDs that feed into this formula. */
  inputRefs: z.array(InputIdSchema),
  /** Step output IDs produced by this formula. */
  outputRefs: z.array(OutputIdSchema),
  unit: z.string().optional(),
  conversions: z.array(FormulaConversionSchema).default([]),
  precision: z.number().int().nonnegative().optional(),
  roundingPolicy: z.string().optional(),
  explanation: z.string().optional(),
});

export type FormulaMetadata = z.infer<typeof FormulaMetadataSchema>;

// ========================================================================================
//  Step input / output
// ========================================================================================

export const StepInputSchema = z.object({
  inputId: InputIdSchema,
  name: z.string().min(1),
  description: z.string().min(1),
  dataType: z.string().min(1), // e.g. "number", "string", "Record<string, unknown>"
  unit: z.string().optional(),
  required: z.boolean().default(true),
  /** Origin of the input (e.g. "caller", "previous-step", "resolved-status"). */
  source: z.string().min(1),
  validation: z.string().optional(),
});

export type StepInput = z.infer<typeof StepInputSchema>;

export const StepOutputSchema = z.object({
  outputId: OutputIdSchema,
  name: z.string().min(1),
  description: z.string().min(1),
  dataType: z.string().min(1),
  unit: z.string().optional(),
  /** Origin of the output (e.g. "computed", "looked-up", "passed-through"). */
  origin: z.string().min(1),
  /** Consumer step ID or next-step reference when known. */
  consumerStepId: StepIdSchema.optional(),
});

export type StepOutput = z.infer<typeof StepOutputSchema>;

// ========================================================================================
//  Implementation reference
// ========================================================================================

export const ImplementationReferenceSchema = z.object({
  /** Package name (e.g. "@vetwo/feed-core"). */
  package: z.string().min(1),
  /** Module path within the package (e.g. "calc/consumption/resolver.ts"). */
  module: z.string().min(1),
  /** File path (repository-relative). */
  filePath: z.string().min(1),
  /** Exported function or class name. */
  exportedName: z.string().min(1),
  /** Specific method when the export is a class. */
  methodName: z.string().optional(),
  /** Whether the reference has been statically verified against the repository. */
  verified: z.boolean().default(false),
});

export type ImplementationReference = z.infer<
  typeof ImplementationReferenceSchema
>;

// ========================================================================================
//  Workflow step
// ========================================================================================

export const WorkflowStepSchema = z.object({
  stepId: StepIdSchema,
  /** Explicit execution order (1-based). */
  order: z.number().int().positive(),
  title: z.string().min(1),
  description: z.string().min(1),
  operationType: OperationTypeSchema,
  /** Reference to the actual implementation responsible for this step. */
  implementationRef: ImplementationReferenceSchema,
  inputs: z.array(StepInputSchema).default([]),
  outputs: z.array(StepOutputSchema).default([]),
  /** Data sources accessed by this step. */
  dataSources: z.array(DataProvenanceSchema).default([]),
  /** Mathematical formulas applied by this step. */
  formulas: z.array(FormulaMetadataSchema).default([]),
  /** Validation rules enforced by this step. */
  validationRules: z.array(z.string()).default([]),
  /** Preconditions that must hold before this step executes. */
  preconditions: z.array(z.string()).default([]),
  /** Step IDs that follow on success. */
  successTransitions: z.array(StepIdSchema).default([]),
  /** Step IDs that follow on failure. */
  failureTransitions: z.array(StepIdSchema).default([]),
  /** Related step IDs (non-sequential relationships). */
  relatedSteps: z.array(StepIdSchema).default([]),
  /** Educational explanation for documentation generators. */
  educationalExplanation: z.string().optional(),
});

export type WorkflowStep = z.infer<typeof WorkflowStepSchema>;

// ========================================================================================
//  Workflow definition
// ========================================================================================

export const WorkflowDefinitionSchema = z.object({
  workflowId: WorkflowIdSchema,
  name: z.string().min(1),
  description: z.string().min(1),
  /** Domain or category (e.g. "animal-status", "nutrient-requirements", "consumption"). */
  domain: z.string().min(1),
  version: z.string().min(1).default("1.0.0"),
  /** Species this workflow supports. Empty array means species-agnostic. */
  supportedSpecies: z.array(SpeciesIdSchema).default([]),
  /** Completeness status of this definition. */
  status: WorkflowStatusSchema.default("draft"),
  /** Ordered steps of the workflow. */
  steps: z
    .array(WorkflowStepSchema)
    .min(1, "Workflow must have at least one step."),
  /** Entry point step IDs. */
  entryPoints: z.array(StepIdSchema).default([]),
  /** Terminal/exit step IDs. */
  exitPoints: z.array(StepIdSchema).default([]),
  /** Related workflow IDs. */
  relatedWorkflows: z.array(WorkflowIdSchema).default([]),
  /** Documentation metadata. */
  documentationMetadata: z
    .object({
      phase: z.string().optional(),
      reportPath: z.string().optional(),
      lastReviewed: z.string().optional(),
    })
    .optional(),
});

export type WorkflowDefinition = z.infer<typeof WorkflowDefinitionSchema>;

// ========================================================================================
//  Validation result
// ========================================================================================

export const ValidationErrorSchema = z.object({
  code: z.string().min(1),
  workflowId: z.string().optional(),
  stepId: z.string().optional(),
  field: z.string().optional(),
  message: z.string().min(1),
  severity: z.enum(["error", "warning"]).default("error"),
  context: z.record(z.string(), z.unknown()).optional(),
});

export type ValidationError = z.infer<typeof ValidationErrorSchema>;

export const ValidationResultSchema = z.object({
  valid: z.boolean(),
  errors: z.array(ValidationErrorSchema),
});

export type ValidationResult = z.infer<typeof ValidationResultSchema>;

// ========================================================================================
//  Exported validation helper functions
// ========================================================================================

export function validateWorkflowDefinition(
  unknownValue: unknown,
): ValidationResult {
  const result = WorkflowDefinitionSchema.safeParse(unknownValue);
  if (!result.success) {
    return {
      valid: false,
      errors: result.error.issues.map((issue) => ({
        code: "SCHEMA_VALIDATION_ERROR",
        field: issue.path.join(".") || undefined,
        message: issue.message,
        severity: "error",
      })),
    };
  }
  return { valid: true, errors: [] };
}

export function validateWorkflowStep(unknownValue: unknown): ValidationResult {
  const result = WorkflowStepSchema.safeParse(unknownValue);
  if (!result.success) {
    return {
      valid: false,
      errors: result.error.issues.map((issue) => ({
        code: "SCHEMA_VALIDATION_ERROR",
        stepId:
          typeof unknownValue === "object" &&
          unknownValue !== null &&
          "stepId" in unknownValue
            ? (unknownValue as { stepId?: string }).stepId
            : undefined,
        field: issue.path.join(".") || undefined,
        message: issue.message,
        severity: "error",
      })),
    };
  }
  return { valid: true, errors: [] };
}
