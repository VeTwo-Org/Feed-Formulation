//==========================================================================================//
//  Workflow — Validation Engine                                                            //
//  Structural and semantic validation of canonical workflow definitions.                   //
//  Produces structured diagnostics consumable by future generators and tooling.            //
//  Canonical home: @vetwo/feed-workflow-learning                                           //
//==========================================================================================//

import type {
  ValidationError,
  ValidationResult,
  WorkflowDefinition,
  WorkflowStep,
} from "../schema";
import { validateWorkflowDefinition } from "../schema";

// -----------------------------------------------------------------------------
// Error codes
// -----------------------------------------------------------------------------

export const ValidationErrorCodeConst = {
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
  SCHEMA_VALIDATION_ERROR: "SCHEMA_VALIDATION_ERROR",
} as const;

export type ValidationErrorCode = keyof typeof ValidationErrorCodeConst;

// -----------------------------------------------------------------------------
// Helper: create a validation error
// -----------------------------------------------------------------------------

function error(
  code: ValidationErrorCode,
  params: {
    workflowId?: string;
    stepId?: string;
    field?: string;
    message: string;
    severity?: "error" | "warning";
    context?: Record<string, unknown>;
  },
): ValidationError {
  return {
    code,
    workflowId: params.workflowId,
    stepId: params.stepId,
    field: params.field,
    message: params.message,
    severity: params.severity ?? "error",
    context: params.context,
  };
}

// -----------------------------------------------------------------------------
// Public validation entry point
// -----------------------------------------------------------------------------

/**
 * Validate a workflow definition structurally and semantically.
 *
 * Structural validation uses the Zod schema. Semantic validation checks:
 * - Unique workflow and step IDs
 * * Step order is sequential with no gaps
 * - All transition targets reference existing steps
 * - Entry/exit points reference existing steps
 * - Consumer step references are valid
 * - Formula input/output refs reference declared step inputs/outputs
 * - Data provenance declarations are well-formed
 * - No accidental cycles in the step graph
 *
 * Returns a ValidationResult with detailed diagnostics.
 */
export function validateWorkflow(
  definition: WorkflowDefinition,
): ValidationResult {
  const errors: ValidationError[] = [];
  const workflowId = definition.workflowId;

  // ---- Structural validation via Zod ----
  const structural = validateWorkflowDefinition(definition);
  for (const e of structural.errors) {
    errors.push(
      error("SCHEMA_VALIDATION_ERROR", {
        workflowId,
        field: e.field,
        message: e.message,
        severity: e.severity,
      }),
    );
  }

  // ---- Semantic validation ----

  // Step ID uniqueness
  const stepIds = definition.steps.map((s) => s.stepId);
  const duplicateStepIds = stepIds.filter(
    (id, index) => stepIds.indexOf(id) !== index,
  );
  for (const dupId of new Set(duplicateStepIds)) {
    errors.push(
      error("DUPLICATE_STEP_ID", {
        workflowId,
        stepId: dupId,
        message: `Step ID "${dupId}" is declared more than once.`,
      }),
    );
  }

  // Step order: must be positive integers, no duplicates, no gaps
  const orders = definition.steps.map((s) => s.order);
  const duplicateOrders = orders.filter(
    (o, index) => orders.indexOf(o) !== index,
  );
  for (const dupOrder of new Set(duplicateOrders)) {
    errors.push(
      error("STEP_ORDER_DUPLICATE", {
        workflowId,
        message: `Step order ${dupOrder} is assigned to multiple steps.`,
      }),
    );
  }

  const sortedOrders = [...orders].sort((a, b) => a - b);
  for (let i = 0; i < sortedOrders.length; i++) {
    if (sortedOrders[i] !== i + 1) {
      errors.push(
        error("STEP_ORDER_GAP", {
          workflowId,
          message: `Step order gap: expected order ${i + 1}, found ${sortedOrders[i]}.`,
        }),
      );
      break;
    }
  }

  // Build step lookup by ID
  const stepById = new Map<string, WorkflowStep>();
  for (const step of definition.steps) {
    stepById.set(step.stepId, step);
  }

  const allStepIds = new Set(stepIds);

  // Entry/exit points reference existing steps
  for (const ep of definition.entryPoints) {
    if (!allStepIds.has(ep)) {
      errors.push(
        error("MISSING_ENTRY_POINT", {
          workflowId,
          stepId: ep,
          message: `Entry point "${ep}" does not reference an existing step.`,
        }),
      );
    }
  }
  for (const xp of definition.exitPoints) {
    if (!allStepIds.has(xp)) {
      errors.push(
        error("MISSING_EXIT_POINT", {
          workflowId,
          stepId: xp,
          message: `Exit point "${xp}" does not reference an existing step.`,
        }),
      );
    }
  }

  // Per-step validation
  for (const step of definition.steps) {
    validateStepReferences(step, workflowId, allStepIds, errors);
    validateStepInputsOutputs(step, errors);
    validateStepFormulas(step, errors);
    validateStepProvenance(step, errors);
  }

  // Graph cycle detection (DFS)
  detectCycles(definition, allStepIds, errors);

  // Unreachable steps (from entry points)
  if (definition.entryPoints.length > 0) {
    detectUnreachableSteps(definition, allStepIds, errors);
  }

  // Species validation
  const validSpecies = new Set([
    "horse",
    "dairy",
    "beef",
    "goat",
    "sheep",
    "rabbit",
    "poultry",
  ]);
  for (const species of definition.supportedSpecies) {
    if (!validSpecies.has(species)) {
      errors.push(
        error("INVALID_SPECIES", {
          workflowId,
          message: `Species "${species}" is not a recognized species ID.`,
        }),
      );
    }
  }

  // Workflow status validity (already enforced by schema, but double-check)
  const validStatuses = new Set([
    "draft",
    "incomplete",
    "verified",
    "deprecated",
  ]);
  if (!validStatuses.has(definition.status)) {
    errors.push(
      error("INVALID_WORKFLOW_STATUS", {
        workflowId,
        message: `Workflow status "${definition.status}" is not valid.`,
      }),
    );
  }

  const errorCount = errors.filter((e) => e.severity === "error").length;

  return {
    valid: errorCount === 0,
    errors,
  };
}

// -----------------------------------------------------------------------------
// Per-step reference validation
// -----------------------------------------------------------------------------

function validateStepReferences(
  step: WorkflowStep,
  workflowId: string,
  allStepIds: Set<string>,
  errors: ValidationError[],
): void {
  for (const target of step.successTransitions) {
    if (!allStepIds.has(target)) {
      errors.push(
        error("INVALID_SUCCESS_TRANSITION", {
          workflowId,
          stepId: step.stepId,
          field: "successTransitions",
          message: `Success transition targets unknown step "${target}".`,
        }),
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
          message: `Failure transition targets unknown step "${target}".`,
        }),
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
          message: `Related step references unknown step "${target}".`,
        }),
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
            message: `Output "${output.outputId}" references unknown consumer step "${output.consumerStepId}".`,
          }),
        );
      }
    }
  }
}

// -----------------------------------------------------------------------------
// Per-step input/output validation
// -----------------------------------------------------------------------------

function validateStepInputsOutputs(
  step: WorkflowStep,
  errors: ValidationError[],
): void {
  const inputIds = step.inputs.map((i) => i.inputId);
  const duplicateInputs = inputIds.filter(
    (id, index) => inputIds.indexOf(id) !== index,
  );
  for (const dup of new Set(duplicateInputs)) {
    errors.push(
      error("DUPLICATE_INPUT_ID", {
        stepId: step.stepId,
        field: "inputs",
        message: `Input ID "${dup}" is declared more than once in step "${step.stepId}".`,
      }),
    );
  }

  const outputIds = step.outputs.map((o) => o.outputId);
  const duplicateOutputs = outputIds.filter(
    (id, index) => outputIds.indexOf(id) !== index,
  );
  for (const dup of new Set(duplicateOutputs)) {
    errors.push(
      error("DUPLICATE_OUTPUT_ID", {
        stepId: step.stepId,
        field: "outputs",
        message: `Output ID "${dup}" is declared more than once in step "${step.stepId}".`,
      }),
    );
  }
}

// -----------------------------------------------------------------------------
// Per-step formula validation
// -----------------------------------------------------------------------------

function validateStepFormulas(
  step: WorkflowStep,
  errors: ValidationError[],
): void {
  const stepInputIds = new Set(step.inputs.map((i) => i.inputId));
  const stepOutputIds = new Set(step.outputs.map((o) => o.outputId));

  const formulaIds = step.formulas.map((f) => f.formulaId);
  const duplicateFormulas = formulaIds.filter(
    (id, index) => formulaIds.indexOf(id) !== index,
  );
  for (const dup of new Set(duplicateFormulas)) {
    errors.push(
      error("DUPLICATE_FORMULA_ID", {
        stepId: step.stepId,
        field: "formulas",
        message: `Formula ID "${dup}" is declared more than once in step "${step.stepId}".`,
      }),
    );
  }

  for (const formula of step.formulas) {
    for (const inputRef of formula.inputRefs) {
      if (!stepInputIds.has(inputRef)) {
        errors.push(
          error("FORMULA_INPUT_NOT_DECLARED", {
            stepId: step.stepId,
            field: "formulas",
            message: `Formula "${formula.formulaId}" references undeclared input "${inputRef}".`,
          }),
        );
      }
    }
    for (const outputRef of formula.outputRefs) {
      if (!stepOutputIds.has(outputRef)) {
        errors.push(
          error("FORMULA_OUTPUT_NOT_DECLARED", {
            stepId: step.stepId,
            field: "formulas",
            message: `Formula "${formula.formulaId}" references undeclared output "${outputRef}".`,
          }),
        );
      }
    }
  }
}

// -----------------------------------------------------------------------------
// Per-step provenance validation
// -----------------------------------------------------------------------------

function validateStepProvenance(
  step: WorkflowStep,
  errors: ValidationError[],
): void {
  const validCategories = new Set([
    "canonical",
    "generated",
    "runtime",
    "derived",
  ]);
  for (const source of step.dataSources) {
    if (!validCategories.has(source.category)) {
      errors.push(
        error("INVALID_PROVENANCE_CATEGORY", {
          stepId: step.stepId,
          field: "dataSources",
          message: `Data source "${source.sourceName}" has invalid category "${source.category}".`,
        }),
      );
    }
    if (!source.description || source.description.trim().length === 0) {
      errors.push(
        error("MISSING_PROVENANCE_DESCRIPTION", {
          stepId: step.stepId,
          field: "dataSources",
          message: `Data source "${source.sourceName}" is missing a description.`,
        }),
      );
    }
  }
}

// -----------------------------------------------------------------------------
// Cycle detection (DFS on success transitions only)
// -----------------------------------------------------------------------------

function detectCycles(
  definition: WorkflowDefinition,
  allStepIds: Set<string>,
  errors: ValidationError[],
): void {
  const WHITE = 0;
  const GRAY = 1;
  const BLACK = 2;
  const color = new Map<string, number>();
  for (const id of allStepIds) {
    color.set(id, WHITE);
  }

  const stepById = new Map<string, WorkflowStep>();
  for (const step of definition.steps) {
    stepById.set(step.stepId, step);
  }

  function dfs(nodeId: string, path: string[]): boolean {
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
              message: `Cycle detected in success transitions: ${cycle.join(" -> ")}.`,
            }),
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

// -----------------------------------------------------------------------------
// Unreachable step detection
// -----------------------------------------------------------------------------

function detectUnreachableSteps(
  definition: WorkflowDefinition,
  allStepIds: Set<string>,
  errors: ValidationError[],
): void {
  const reachable = new Set<string>();
  const queue: string[] = [...definition.entryPoints];
  while (queue.length > 0) {
    const current = queue.shift()!;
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
          severity: "warning",
        }),
      );
    }
  }
}

// -----------------------------------------------------------------------------
// Batch validation
// -----------------------------------------------------------------------------

/**
 * Validate multiple workflow definitions and check for cross-definition
 * duplicate workflow IDs.
 */
export function validateWorkflowBatch(definitions: WorkflowDefinition[]): {
  valid: boolean;
  errors: ValidationError[];
  results: ValidationResult[];
} {
  const allErrors: ValidationError[] = [];
  const results: ValidationResult[] = [];
  const workflowIds = new Set<string>();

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
          message: `Workflow ID "${def.workflowId}" is defined more than once.`,
        }),
      );
    } else {
      workflowIds.add(def.workflowId);
    }
  }

  const errorCount = allErrors.filter((e) => e.severity === "error").length;

  return {
    valid: errorCount === 0,
    errors: allErrors,
    results,
  };
}

export { ValidationErrorCodeConst as ValidationErrorCode };
