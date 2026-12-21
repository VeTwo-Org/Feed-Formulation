// calc/workflow/schema.ts
import { z } from "zod";
var WorkflowIdSchema = z.string().min(1, "Workflow ID must be a non-empty string.").regex(
  /^[A-Z][A-Z0-9_]*$/,
  "Workflow ID must be uppercase alphanumeric with underscores (e.g. ANIMAL_STATUS)."
);
var StepIdSchema = z.string().min(1, "Step ID must be a non-empty string.").regex(
  /^[A-Z][A-Z0-9_]*-\d{2}$/,
  "Step ID must match WORKFLOW_ID-NN format (e.g. ANIMAL_STATUS-01)."
);
var FormulaIdSchema = z.string().min(1, "Formula ID must be a non-empty string.").regex(
  /^[A-Z][A-Z0-9_]*(-FORMULA-\d{2})?$/,
  "Formula ID must match WORKFLOW_ID or WORKFLOW_ID-FORMULA-NN format."
);
var InputIdSchema = z.string().min(1).max(64);
var OutputIdSchema = z.string().min(1).max(64);
var ProvenanceCategorySchema = z.enum([
  "canonical",
  "generated",
  "runtime",
  "derived"
]);
var OperationTypeSchema = z.enum([
  "validation",
  "lookup",
  "calculation",
  "orchestration",
  "transformation",
  "error"
]);
var WorkflowStatusSchema = z.enum([
  "draft",
  "incomplete",
  "verified",
  "deprecated"
]);
var SpeciesIdSchema = z.enum([
  "horse",
  "dairy",
  "beef",
  "goat",
  "sheep",
  "rabbit",
  "poultry"
]);
var DataProvenanceSchema = z.object({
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
  description: z.string().min(1)
});
var FormulaVariableSchema = z.object({
  name: z.string().min(1),
  unit: z.string().optional(),
  description: z.string().min(1),
  source: z.string().optional()
  // origin of the variable value
});
var FormulaConversionSchema = z.object({
  fromUnit: z.string().min(1),
  toUnit: z.string().min(1),
  operation: z.string().min(1),
  // e.g. "toBaseFactor 0.01", "divide by weight"
  description: z.string().min(1)
});
var FormulaMetadataSchema = z.object({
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
  explanation: z.string().optional()
});
var StepInputSchema = z.object({
  inputId: InputIdSchema,
  name: z.string().min(1),
  description: z.string().min(1),
  dataType: z.string().min(1),
  // e.g. "number", "string", "Record<string, unknown>"
  unit: z.string().optional(),
  required: z.boolean().default(true),
  /** Origin of the input (e.g. "caller", "previous-step", "resolved-status"). */
  source: z.string().min(1),
  validation: z.string().optional()
});
var StepOutputSchema = z.object({
  outputId: OutputIdSchema,
  name: z.string().min(1),
  description: z.string().min(1),
  dataType: z.string().min(1),
  unit: z.string().optional(),
  /** Origin of the output (e.g. "computed", "looked-up", "passed-through"). */
  origin: z.string().min(1),
  /** Consumer step ID or next-step reference when known. */
  consumerStepId: StepIdSchema.optional()
});
var ImplementationReferenceSchema = z.object({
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
  verified: z.boolean().default(false)
});
var WorkflowStepSchema = z.object({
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
  educationalExplanation: z.string().optional()
});
var WorkflowDefinitionSchema = z.object({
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
  steps: z.array(WorkflowStepSchema).min(1, "Workflow must have at least one step."),
  /** Entry point step IDs. */
  entryPoints: z.array(StepIdSchema).default([]),
  /** Terminal/exit step IDs. */
  exitPoints: z.array(StepIdSchema).default([]),
  /** Related workflow IDs. */
  relatedWorkflows: z.array(WorkflowIdSchema).default([]),
  /** Documentation metadata. */
  documentationMetadata: z.object({
    phase: z.string().optional(),
    reportPath: z.string().optional(),
    lastReviewed: z.string().optional()
  }).optional()
});
var ValidationErrorSchema = z.object({
  code: z.string().min(1),
  workflowId: z.string().optional(),
  stepId: z.string().optional(),
  field: z.string().optional(),
  message: z.string().min(1),
  severity: z.enum(["error", "warning"]).default("error"),
  context: z.record(z.string(), z.unknown()).optional()
});
var ValidationResultSchema = z.object({
  valid: z.boolean(),
  errors: z.array(ValidationErrorSchema)
});
function validateWorkflowDefinition(unknownValue) {
  const result = WorkflowDefinitionSchema.safeParse(unknownValue);
  if (!result.success) {
    return {
      valid: false,
      errors: result.error.issues.map((issue) => ({
        code: "SCHEMA_VALIDATION_ERROR",
        field: issue.path.join(".") || void 0,
        message: issue.message,
        severity: "error"
      }))
    };
  }
  return { valid: true, errors: [] };
}
function validateWorkflowStep(unknownValue) {
  const result = WorkflowStepSchema.safeParse(unknownValue);
  if (!result.success) {
    return {
      valid: false,
      errors: result.error.issues.map((issue) => ({
        code: "SCHEMA_VALIDATION_ERROR",
        stepId: typeof unknownValue === "object" && unknownValue !== null && "stepId" in unknownValue ? unknownValue.stepId : void 0,
        field: issue.path.join(".") || void 0,
        message: issue.message,
        severity: "error"
      }))
    };
  }
  return { valid: true, errors: [] };
}

// calc/workflow/validator.ts
var ValidationErrorCodeConst = {
  // Structural
  DUPLICATE_WORKFLOW_ID: "DUPLICATE_WORKFLOW_ID",
  DUPLICATE_STEP_ID: "DUPLICATE_STEP_ID",
  INVALID_STEP_ID_FORMAT: "INVALID_STEP_ID_FORMAT",
  INVALID_WORKFLOW_ID_FORMAT: "INVALID_WORKFLOW_ID_FORMAT",
  INVALID_FORMULA_ID_FORMAT: "INVALID_FORMULA_ID_FORMAT",
  // Semantic — step order / references
  STEP_ORDER_GAP: "STEP_ORDER_GAP",
  STEP_ORDER_DUPLICATE: "STEP_ORDER_DUPLICATE",
  MISSING_ENTRY_POINT: "MISSING_ENTRY_POINT",
  MISSING_EXIT_POINT: "MISSING_EXIT_POINT",
  INVALID_SUCCESS_TRANSITION: "INVALID_SUCCESS_TRANSITION",
  INVALID_FAILURE_TRANSITION: "INVALID_FAILURE_TRANSITION",
  INVALID_CONSUMER_STEP: "INVALID_CONSUMER_STEP",
  INVALID_RELATED_STEP: "INVALID_RELATED_STEP",
  UNREACHABLE_STEP: "UNREACHABLE_STEP",
  CYCLE_DETECTED: "CYCLE_DETECTED",
  // Semantic — inputs / outputs / formulas
  DUPLICATE_INPUT_ID: "DUPLICATE_INPUT_ID",
  DUPLICATE_OUTPUT_ID: "DUPLICATE_OUTPUT_ID",
  UNREFERENCED_INPUT: "UNREFERENCED_INPUT",
  UNREFERENCED_OUTPUT: "UNREFERENCED_OUTPUT",
  DUPLICATE_FORMULA_ID: "DUPLICATE_FORMULA_ID",
  FORMULA_INPUT_NOT_DECLARED: "FORMULA_INPUT_NOT_DECLARED",
  FORMULA_OUTPUT_NOT_DECLARED: "FORMULA_OUTPUT_NOT_DECLARED",
  // Semantic — data provenance
  INVALID_PROVENANCE_CATEGORY: "INVALID_PROVENANCE_CATEGORY",
  MISSING_PROVENANCE_DESCRIPTION: "MISSING_PROVENANCE_DESCRIPTION",
  // Semantic — species
  INVALID_SPECIES: "INVALID_SPECIES",
  // Semantic — status
  INVALID_WORKFLOW_STATUS: "INVALID_WORKFLOW_STATUS",
  // Schema
  SCHEMA_VALIDATION_ERROR: "SCHEMA_VALIDATION_ERROR"
};
function error(code, params) {
  return {
    code,
    workflowId: params.workflowId,
    stepId: params.stepId,
    field: params.field,
    message: params.message,
    severity: params.severity ?? "error",
    context: params.context
  };
}
function validateWorkflow(definition) {
  const errors = [];
  const workflowId = definition.workflowId;
  const structural = validateWorkflowDefinition(definition);
  for (const e of structural.errors) {
    errors.push(
      error("SCHEMA_VALIDATION_ERROR", {
        workflowId,
        field: e.field,
        message: e.message,
        severity: e.severity
      })
    );
  }
  const stepIds = definition.steps.map((s) => s.stepId);
  const duplicateStepIds = stepIds.filter(
    (id, index) => stepIds.indexOf(id) !== index
  );
  for (const dupId of new Set(duplicateStepIds)) {
    errors.push(
      error("DUPLICATE_STEP_ID", {
        workflowId,
        stepId: dupId,
        message: `Step ID "${dupId}" is declared more than once.`
      })
    );
  }
  const orders = definition.steps.map((s) => s.order);
  const duplicateOrders = orders.filter(
    (o, index) => orders.indexOf(o) !== index
  );
  for (const dupOrder of new Set(duplicateOrders)) {
    errors.push(
      error("STEP_ORDER_DUPLICATE", {
        workflowId,
        message: `Step order ${dupOrder} is assigned to multiple steps.`
      })
    );
  }
  const sortedOrders = [...orders].sort((a, b) => a - b);
  for (let i = 0; i < sortedOrders.length; i++) {
    if (sortedOrders[i] !== i + 1) {
      errors.push(
        error("STEP_ORDER_GAP", {
          workflowId,
          message: `Step order gap: expected order ${i + 1}, found ${sortedOrders[i]}.`
        })
      );
      break;
    }
  }
  const stepById = /* @__PURE__ */ new Map();
  for (const step of definition.steps) {
    stepById.set(step.stepId, step);
  }
  const allStepIds = new Set(stepIds);
  for (const ep of definition.entryPoints) {
    if (!allStepIds.has(ep)) {
      errors.push(
        error("MISSING_ENTRY_POINT", {
          workflowId,
          stepId: ep,
          message: `Entry point "${ep}" does not reference an existing step.`
        })
      );
    }
  }
  for (const xp of definition.exitPoints) {
    if (!allStepIds.has(xp)) {
      errors.push(
        error("MISSING_EXIT_POINT", {
          workflowId,
          stepId: xp,
          message: `Exit point "${xp}" does not reference an existing step.`
        })
      );
    }
  }
  for (const step of definition.steps) {
    validateStepReferences(step, workflowId, allStepIds, errors);
    validateStepInputsOutputs(step, errors);
    validateStepFormulas(step, errors);
    validateStepProvenance(step, errors);
  }
  detectCycles(definition, allStepIds, errors);
  if (definition.entryPoints.length > 0) {
    detectUnreachableSteps(definition, allStepIds, errors);
  }
  const validSpecies = /* @__PURE__ */ new Set([
    "horse",
    "dairy",
    "beef",
    "goat",
    "sheep",
    "rabbit",
    "poultry"
  ]);
  for (const species of definition.supportedSpecies) {
    if (!validSpecies.has(species)) {
      errors.push(
        error("INVALID_SPECIES", {
          workflowId,
          message: `Species "${species}" is not a recognized species ID.`
        })
      );
    }
  }
  const validStatuses = /* @__PURE__ */ new Set([
    "draft",
    "incomplete",
    "verified",
    "deprecated"
  ]);
  if (!validStatuses.has(definition.status)) {
    errors.push(
      error("INVALID_WORKFLOW_STATUS", {
        workflowId,
        message: `Workflow status "${definition.status}" is not valid.`
      })
    );
  }
  const errorCount = errors.filter((e) => e.severity === "error").length;
  return {
    valid: errorCount === 0,
    errors
  };
}
function validateStepReferences(step, workflowId, allStepIds, errors) {
  for (const target of step.successTransitions) {
    if (!allStepIds.has(target)) {
      errors.push(
        error("INVALID_SUCCESS_TRANSITION", {
          workflowId,
          stepId: step.stepId,
          field: "successTransitions",
          message: `Success transition targets unknown step "${target}".`
        })
      );
    }
  }
  for (const target of step.failureTransitions) {
    if (!allStepIds.has(target)) {
      errors.push(
        error("INVALID_FAILURE_TRANSITION", {
          workflowId,
          stepId: step.stepId,
          field: "failureTransitions",
          message: `Failure transition targets unknown step "${target}".`
        })
      );
    }
  }
  for (const target of step.relatedSteps) {
    if (!allStepIds.has(target)) {
      errors.push(
        error("INVALID_RELATED_STEP", {
          workflowId,
          stepId: step.stepId,
          field: "relatedSteps",
          message: `Related step references unknown step "${target}".`
        })
      );
    }
  }
  if (step.outputs.length > 0) {
    for (const output of step.outputs) {
      if (output.consumerStepId && !allStepIds.has(output.consumerStepId)) {
        errors.push(
          error("INVALID_CONSUMER_STEP", {
            workflowId,
            stepId: step.stepId,
            field: "outputs",
            message: `Output "${output.outputId}" references unknown consumer step "${output.consumerStepId}".`
          })
        );
      }
    }
  }
}
function validateStepInputsOutputs(step, errors) {
  const inputIds = step.inputs.map((i) => i.inputId);
  const duplicateInputs = inputIds.filter(
    (id, index) => inputIds.indexOf(id) !== index
  );
  for (const dup of new Set(duplicateInputs)) {
    errors.push(
      error("DUPLICATE_INPUT_ID", {
        stepId: step.stepId,
        field: "inputs",
        message: `Input ID "${dup}" is declared more than once in step "${step.stepId}".`
      })
    );
  }
  const outputIds = step.outputs.map((o) => o.outputId);
  const duplicateOutputs = outputIds.filter(
    (id, index) => outputIds.indexOf(id) !== index
  );
  for (const dup of new Set(duplicateOutputs)) {
    errors.push(
      error("DUPLICATE_OUTPUT_ID", {
        stepId: step.stepId,
        field: "outputs",
        message: `Output ID "${dup}" is declared more than once in step "${step.stepId}".`
      })
    );
  }
}
function validateStepFormulas(step, errors) {
  const stepInputIds = new Set(step.inputs.map((i) => i.inputId));
  const stepOutputIds = new Set(step.outputs.map((o) => o.outputId));
  const formulaIds = step.formulas.map((f) => f.formulaId);
  const duplicateFormulas = formulaIds.filter(
    (id, index) => formulaIds.indexOf(id) !== index
  );
  for (const dup of new Set(duplicateFormulas)) {
    errors.push(
      error("DUPLICATE_FORMULA_ID", {
        stepId: step.stepId,
        field: "formulas",
        message: `Formula ID "${dup}" is declared more than once in step "${step.stepId}".`
      })
    );
  }
  for (const formula of step.formulas) {
    for (const inputRef of formula.inputRefs) {
      if (!stepInputIds.has(inputRef)) {
        errors.push(
          error("FORMULA_INPUT_NOT_DECLARED", {
            stepId: step.stepId,
            field: "formulas",
            message: `Formula "${formula.formulaId}" references undeclared input "${inputRef}".`
          })
        );
      }
    }
    for (const outputRef of formula.outputRefs) {
      if (!stepOutputIds.has(outputRef)) {
        errors.push(
          error("FORMULA_OUTPUT_NOT_DECLARED", {
            stepId: step.stepId,
            field: "formulas",
            message: `Formula "${formula.formulaId}" references undeclared output "${outputRef}".`
          })
        );
      }
    }
  }
}
function validateStepProvenance(step, errors) {
  const validCategories = /* @__PURE__ */ new Set([
    "canonical",
    "generated",
    "runtime",
    "derived"
  ]);
  for (const source of step.dataSources) {
    if (!validCategories.has(source.category)) {
      errors.push(
        error("INVALID_PROVENANCE_CATEGORY", {
          stepId: step.stepId,
          field: "dataSources",
          message: `Data source "${source.sourceName}" has invalid category "${source.category}".`
        })
      );
    }
    if (!source.description || source.description.trim().length === 0) {
      errors.push(
        error("MISSING_PROVENANCE_DESCRIPTION", {
          stepId: step.stepId,
          field: "dataSources",
          message: `Data source "${source.sourceName}" is missing a description.`
        })
      );
    }
  }
}
function detectCycles(definition, allStepIds, errors) {
  const WHITE = 0;
  const GRAY = 1;
  const BLACK = 2;
  const color = /* @__PURE__ */ new Map();
  for (const id of allStepIds) {
    color.set(id, WHITE);
  }
  const stepById = /* @__PURE__ */ new Map();
  for (const step of definition.steps) {
    stepById.set(step.stepId, step);
  }
  function dfs(nodeId, path) {
    color.set(nodeId, GRAY);
    path.push(nodeId);
    const step = stepById.get(nodeId);
    if (step) {
      for (const next of step.successTransitions) {
        const nextColor = color.get(next);
        if (nextColor === GRAY) {
          const cycleStart = path.indexOf(next);
          const cycle = path.slice(cycleStart).concat([next]);
          errors.push(
            error("CYCLE_DETECTED", {
              workflowId: definition.workflowId,
              stepId: nodeId,
              message: `Cycle detected in success transitions: ${cycle.join(" -> ")}.`
            })
          );
          return true;
        }
        if (nextColor === WHITE) {
          dfs(next, path);
        }
      }
    }
    path.pop();
    color.set(nodeId, BLACK);
    return false;
  }
  for (const id of allStepIds) {
    if (color.get(id) === WHITE) {
      dfs(id, []);
    }
  }
}
function detectUnreachableSteps(definition, allStepIds, errors) {
  const reachable = /* @__PURE__ */ new Set();
  const queue = [...definition.entryPoints];
  while (queue.length > 0) {
    const current = queue.shift();
    if (reachable.has(current)) continue;
    reachable.add(current);
    const step = definition.steps.find((s) => s.stepId === current);
    if (step) {
      for (const next of step.successTransitions) {
        if (!reachable.has(next)) queue.push(next);
      }
      for (const next of step.failureTransitions) {
        if (!reachable.has(next)) queue.push(next);
      }
    }
  }
  for (const id of allStepIds) {
    if (!reachable.has(id)) {
      errors.push(
        error("UNREACHABLE_STEP", {
          workflowId: definition.workflowId,
          stepId: id,
          message: `Step "${id}" is not reachable from any entry point.`,
          severity: "warning"
        })
      );
    }
  }
}
function validateWorkflowBatch(definitions) {
  const allErrors = [];
  const results = [];
  const workflowIds = /* @__PURE__ */ new Set();
  for (const def of definitions) {
    const result = validateWorkflow(def);
    results.push(result);
    for (const e of result.errors) {
      allErrors.push(e);
    }
    if (workflowIds.has(def.workflowId)) {
      allErrors.push(
        error("DUPLICATE_WORKFLOW_ID", {
          workflowId: def.workflowId,
          message: `Workflow ID "${def.workflowId}" is defined more than once.`
        })
      );
    } else {
      workflowIds.add(def.workflowId);
    }
  }
  const errorCount = allErrors.filter((e) => e.severity === "error").length;
  return {
    valid: errorCount === 0,
    errors: allErrors,
    results
  };
}
export {
  DataProvenanceSchema,
  FormulaIdSchema,
  FormulaMetadataSchema,
  ImplementationReferenceSchema,
  OperationTypeSchema,
  ProvenanceCategorySchema,
  SpeciesIdSchema,
  StepIdSchema,
  StepInputSchema,
  StepOutputSchema,
  ValidationErrorCodeConst as ValidationErrorCode,
  ValidationErrorSchema,
  ValidationResultSchema,
  WorkflowDefinitionSchema,
  WorkflowIdSchema,
  WorkflowStatusSchema,
  WorkflowStepSchema,
  validateWorkflow,
  validateWorkflowBatch,
  validateWorkflowDefinition,
  validateWorkflowStep
};
//# sourceMappingURL=index.js.map