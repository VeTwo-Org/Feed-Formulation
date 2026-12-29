// src/svg/design-tokens.ts
var DESIGN_TOKENS = {
  // Typography
  fontFamily: 'sans-serif',
  fontSize: {
    title: 16,
    subtitle: 12,
    stepId: 10,
    boxText: 11,
    boxTextSmall: 10,
    caption: 9,
    label: 10,
    legend: 11,
    formula: 11,
  },
  lineHeight: {
    title: 20,
    boxText: 15,
    boxTextSmall: 13,
    caption: 12,
    formula: 16,
  },
  color: {
    text: '#000000',
    textMuted: '#555555',
    textStepId: '#666666',
    textFormula: '#333333',
    border: '#333333',
    // Node fills / strokes by type
    nodeInput: { fill: '#e6f3ff', stroke: '#0066cc' },
    nodeProcessing: { fill: '#e6f3ff', stroke: '#0066cc' },
    nodeLookup: { fill: '#e6ffe6', stroke: '#00aa00' },
    nodeCalculation: { fill: '#fff0e6', stroke: '#ff6600' },
    nodeValidation: { fill: '#fff9e6', stroke: '#ffaa00' },
    nodeDecision: { fill: '#fff9e6', stroke: '#ffaa00' },
    nodeOutput: { fill: '#e6ffe6', stroke: '#00aa00' },
    nodeError: { fill: '#ffe6e6', stroke: '#cc0000' },
    nodeTerminal: { fill: '#e6ffe6', stroke: '#00aa00' },
    // Edges
    edgeSuccess: '#333333',
    edgeFailure: '#cc0000',
    // Input/output labels
    inputLabel: '#0066cc',
    outputLabel: '#00aa00',
    // Legend
    legendBoxFill: '#f0f0f0',
    legendBoxStroke: '#666666',
    // Provenance category swatches
    provenance: {
      canonical: '#0066cc',
      generated: '#00aa00',
      runtime: '#ffaa00',
      derived: '#cc00cc',
    },
  },
  // Spacing / dimensions
  spacing: {
    margin: 60,
    nodeWidth: 220,
    nodeMinHeight: 70,
    nodePaddingX: 60,
    nodePaddingY: 80,
    levelHeight: 140,
    sideBranchOffset: 260,
    titleHeight: 40,
    legendHeight: 100,
    formulaLineHeight: 16,
    arrowheadMarkerWidth: 10,
    arrowheadMarkerHeight: 7,
    arrowheadRefX: 9,
    arrowheadRefY: 3.5,
  },
};
function nodeTypeToCssClass(nodeType) {
  switch (nodeType) {
    case 'error':
      return 'error';
    case 'lookup':
      return 'lookup';
    case 'calculation':
      return 'calculation';
    case 'validation':
    case 'decision':
      return 'validation';
    case 'terminal':
    case 'output':
      return 'terminal';
    default:
      return 'box';
  }
}
function nodeTypeToStyle(nodeType) {
  const map = {
    input: DESIGN_TOKENS.color.nodeInput,
    processing: DESIGN_TOKENS.color.nodeProcessing,
    lookup: DESIGN_TOKENS.color.nodeLookup,
    calculation: DESIGN_TOKENS.color.nodeCalculation,
    validation: DESIGN_TOKENS.color.nodeValidation,
    decision: DESIGN_TOKENS.color.nodeDecision,
    output: DESIGN_TOKENS.color.nodeOutput,
    error: DESIGN_TOKENS.color.nodeError,
    terminal: DESIGN_TOKENS.color.nodeTerminal,
  };
  return map[nodeType] ?? DESIGN_TOKENS.color.nodeProcessing;
}
function generateSvgStyleBlock() {
  const t = DESIGN_TOKENS;
  const c = t.color;
  const f = t.fontSize;
  return `
    <style>
      .box { fill: ${c.nodeInput.fill}; stroke: ${c.nodeInput.stroke}; stroke-width: 2; rx: 6; ry: 6; }
      .lookup { fill: ${c.nodeLookup.fill}; stroke: ${c.nodeLookup.stroke}; stroke-width: 2; rx: 6; ry: 6; }
      .calculation { fill: ${c.nodeCalculation.fill}; stroke: ${c.nodeCalculation.stroke}; stroke-width: 2; rx: 6; ry: 6; }
      .validation { fill: ${c.nodeValidation.fill}; stroke: ${c.nodeValidation.stroke}; stroke-width: 2; rx: 6; ry: 6; }
      .decision { fill: ${c.nodeDecision.fill}; stroke: ${c.nodeDecision.stroke}; stroke-width: 2; rx: 6; ry: 6; }
      .terminal { fill: ${c.nodeTerminal.fill}; stroke: ${c.nodeTerminal.stroke}; stroke-width: 2; rx: 6; ry: 6; }
      .error { fill: ${c.nodeError.fill}; stroke: ${c.nodeError.stroke}; stroke-width: 2; rx: 6; ry: 6; }
      .box-text { fill: ${c.text}; text-anchor: middle; dominant-baseline: middle; pointer-events: none; font-family: ${t.fontFamily}; }
      .line { stroke: ${c.edgeSuccess}; stroke-width: 2; fill: none; marker-end: url(#arrowhead); }
      .line-failure { stroke: ${c.edgeFailure}; stroke-width: 2; fill: none; marker-end: url(#arrowhead); }
      .label { fill: ${c.text}; font-size: ${f.label}px; text-anchor: middle; dominant-baseline: central; font-family: ${t.fontFamily}; }
      .title { fill: ${c.text}; font-size: ${f.title}px; font-weight: bold; text-anchor: middle; font-family: ${t.fontFamily}; }
      .subtitle { fill: ${c.textMuted}; font-size: ${f.subtitle}px; text-anchor: middle; font-family: ${t.fontFamily}; }
      .step-id { fill: ${c.textStepId}; font-size: ${f.stepId}px; font-weight: bold; text-anchor: start; font-family: ${t.fontFamily}; }
      .formula { fill: ${c.textFormula}; font-size: ${f.formula}px; font-family: monospace; text-anchor: start; }
      .legend-box { fill: ${c.legendBoxFill}; stroke: ${c.legendBoxStroke}; stroke-width: 1; rx: 4; ry: 4; }
      .legend-text { fill: ${c.text}; font-size: ${f.legend}px; font-family: ${t.fontFamily}; }
    </style>
  `;
}

// src/svg/diagram-generator.ts
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

// src/schema.ts
import { z } from 'zod';
var WorkflowIdSchema = z
  .string()
  .min(1, 'Workflow ID must be a non-empty string.')
  .regex(
    /^[A-Z][A-Z0-9_]*$/,
    'Workflow ID must be uppercase alphanumeric with underscores (e.g. ANIMAL_STATUS).'
  );
var StepIdSchema = z
  .string()
  .min(1, 'Step ID must be a non-empty string.')
  .regex(
    /^[A-Z][A-Z0-9_]*-\d{2}$/,
    'Step ID must match WORKFLOW_ID-NN format (e.g. ANIMAL_STATUS-01).'
  );
var FormulaIdSchema = z
  .string()
  .min(1, 'Formula ID must be a non-empty string.')
  .regex(
    /^[A-Z][A-Z0-9_]*(-FORMULA-\d{2})?$/,
    'Formula ID must match WORKFLOW_ID or WORKFLOW_ID-FORMULA-NN format.'
  );
var InputIdSchema = z.string().min(1).max(64);
var OutputIdSchema = z.string().min(1).max(64);
var ProvenanceCategorySchema = z.enum(['canonical', 'generated', 'runtime', 'derived']);
var OperationTypeSchema = z.enum([
  'validation',
  'lookup',
  'calculation',
  'orchestration',
  'transformation',
  'error',
]);
var WorkflowStatusSchema = z.enum(['draft', 'incomplete', 'verified', 'deprecated']);
var SpeciesIdSchema = z.enum(['horse', 'dairy', 'beef', 'goat', 'sheep', 'rabbit', 'poultry']);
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
  description: z.string().min(1),
});
var FormulaVariableSchema = z.object({
  name: z.string().min(1),
  unit: z.string().optional(),
  description: z.string().min(1),
  source: z.string().optional(),
  // origin of the variable value
});
var FormulaConversionSchema = z.object({
  fromUnit: z.string().min(1),
  toUnit: z.string().min(1),
  operation: z.string().min(1),
  // e.g. "toBaseFactor 0.01", "divide by weight"
  description: z.string().min(1),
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
  explanation: z.string().optional(),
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
  validation: z.string().optional(),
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
  consumerStepId: StepIdSchema.optional(),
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
  verified: z.boolean().default(false),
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
  educationalExplanation: z.string().optional(),
});
var WorkflowDefinitionSchema = z.object({
  workflowId: WorkflowIdSchema,
  name: z.string().min(1),
  description: z.string().min(1),
  /** Domain or category (e.g. "animal-status", "nutrient-requirements", "consumption"). */
  domain: z.string().min(1),
  version: z.string().min(1).default('1.0.0'),
  /** Species this workflow supports. Empty array means species-agnostic. */
  supportedSpecies: z.array(SpeciesIdSchema).default([]),
  /** Completeness status of this definition. */
  status: WorkflowStatusSchema.default('draft'),
  /** Ordered steps of the workflow. */
  steps: z.array(WorkflowStepSchema).min(1, 'Workflow must have at least one step.'),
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
var ValidationErrorSchema = z.object({
  code: z.string().min(1),
  workflowId: z.string().optional(),
  stepId: z.string().optional(),
  field: z.string().optional(),
  message: z.string().min(1),
  severity: z.enum(['error', 'warning']).default('error'),
  context: z.record(z.string(), z.unknown()).optional(),
});
var ValidationResultSchema = z.object({
  valid: z.boolean(),
  errors: z.array(ValidationErrorSchema),
});
function validateWorkflowDefinition(unknownValue) {
  const result = WorkflowDefinitionSchema.safeParse(unknownValue);
  if (!result.success) {
    return {
      valid: false,
      errors: result.error.issues.map((issue) => ({
        code: 'SCHEMA_VALIDATION_ERROR',
        field: issue.path.join('.') || void 0,
        message: issue.message,
        severity: 'error',
      })),
    };
  }
  return { valid: true, errors: [] };
}

// src/validation/validator.ts
function error(code, params) {
  return {
    code,
    workflowId: params.workflowId,
    stepId: params.stepId,
    field: params.field,
    message: params.message,
    severity: params.severity ?? 'error',
    context: params.context,
  };
}
function validateWorkflow(definition) {
  const errors = [];
  const workflowId = definition.workflowId;
  const structural = validateWorkflowDefinition(definition);
  for (const e of structural.errors) {
    errors.push(
      error('SCHEMA_VALIDATION_ERROR', {
        workflowId,
        field: e.field,
        message: e.message,
        severity: e.severity,
      })
    );
  }
  const stepIds = definition.steps.map((s) => s.stepId);
  const duplicateStepIds = stepIds.filter((id, index) => stepIds.indexOf(id) !== index);
  for (const dupId of new Set(duplicateStepIds)) {
    errors.push(
      error('DUPLICATE_STEP_ID', {
        workflowId,
        stepId: dupId,
        message: `Step ID "${dupId}" is declared more than once.`,
      })
    );
  }
  const orders = definition.steps.map((s) => s.order);
  const duplicateOrders = orders.filter((o, index) => orders.indexOf(o) !== index);
  for (const dupOrder of new Set(duplicateOrders)) {
    errors.push(
      error('STEP_ORDER_DUPLICATE', {
        workflowId,
        message: `Step order ${dupOrder} is assigned to multiple steps.`,
      })
    );
  }
  const sortedOrders = [...orders].sort((a, b) => a - b);
  for (let i = 0; i < sortedOrders.length; i++) {
    if (sortedOrders[i] !== i + 1) {
      errors.push(
        error('STEP_ORDER_GAP', {
          workflowId,
          message: `Step order gap: expected order ${i + 1}, found ${sortedOrders[i]}.`,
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
        error('MISSING_ENTRY_POINT', {
          workflowId,
          stepId: ep,
          message: `Entry point "${ep}" does not reference an existing step.`,
        })
      );
    }
  }
  for (const xp of definition.exitPoints) {
    if (!allStepIds.has(xp)) {
      errors.push(
        error('MISSING_EXIT_POINT', {
          workflowId,
          stepId: xp,
          message: `Exit point "${xp}" does not reference an existing step.`,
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
    'horse',
    'dairy',
    'beef',
    'goat',
    'sheep',
    'rabbit',
    'poultry',
  ]);
  for (const species of definition.supportedSpecies) {
    if (!validSpecies.has(species)) {
      errors.push(
        error('INVALID_SPECIES', {
          workflowId,
          message: `Species "${species}" is not a recognized species ID.`,
        })
      );
    }
  }
  const validStatuses = /* @__PURE__ */ new Set(['draft', 'incomplete', 'verified', 'deprecated']);
  if (!validStatuses.has(definition.status)) {
    errors.push(
      error('INVALID_WORKFLOW_STATUS', {
        workflowId,
        message: `Workflow status "${definition.status}" is not valid.`,
      })
    );
  }
  const errorCount = errors.filter((e) => e.severity === 'error').length;
  return {
    valid: errorCount === 0,
    errors,
  };
}
function validateStepReferences(step, workflowId, allStepIds, errors) {
  for (const target of step.successTransitions) {
    if (!allStepIds.has(target)) {
      errors.push(
        error('INVALID_SUCCESS_TRANSITION', {
          workflowId,
          stepId: step.stepId,
          field: 'successTransitions',
          message: `Success transition targets unknown step "${target}".`,
        })
      );
    }
  }
  for (const target of step.failureTransitions) {
    if (!allStepIds.has(target)) {
      errors.push(
        error('INVALID_FAILURE_TRANSITION', {
          workflowId,
          stepId: step.stepId,
          field: 'failureTransitions',
          message: `Failure transition targets unknown step "${target}".`,
        })
      );
    }
  }
  for (const target of step.relatedSteps) {
    if (!allStepIds.has(target)) {
      errors.push(
        error('INVALID_RELATED_STEP', {
          workflowId,
          stepId: step.stepId,
          field: 'relatedSteps',
          message: `Related step references unknown step "${target}".`,
        })
      );
    }
  }
  if (step.outputs.length > 0) {
    for (const output of step.outputs) {
      if (output.consumerStepId && !allStepIds.has(output.consumerStepId)) {
        errors.push(
          error('INVALID_CONSUMER_STEP', {
            workflowId,
            stepId: step.stepId,
            field: 'outputs',
            message: `Output "${output.outputId}" references unknown consumer step "${output.consumerStepId}".`,
          })
        );
      }
    }
  }
}
function validateStepInputsOutputs(step, errors) {
  const inputIds = step.inputs.map((i) => i.inputId);
  const duplicateInputs = inputIds.filter((id, index) => inputIds.indexOf(id) !== index);
  for (const dup of new Set(duplicateInputs)) {
    errors.push(
      error('DUPLICATE_INPUT_ID', {
        stepId: step.stepId,
        field: 'inputs',
        message: `Input ID "${dup}" is declared more than once in step "${step.stepId}".`,
      })
    );
  }
  const outputIds = step.outputs.map((o) => o.outputId);
  const duplicateOutputs = outputIds.filter((id, index) => outputIds.indexOf(id) !== index);
  for (const dup of new Set(duplicateOutputs)) {
    errors.push(
      error('DUPLICATE_OUTPUT_ID', {
        stepId: step.stepId,
        field: 'outputs',
        message: `Output ID "${dup}" is declared more than once in step "${step.stepId}".`,
      })
    );
  }
}
function validateStepFormulas(step, errors) {
  const stepInputIds = new Set(step.inputs.map((i) => i.inputId));
  const stepOutputIds = new Set(step.outputs.map((o) => o.outputId));
  const formulaIds = step.formulas.map((f) => f.formulaId);
  const duplicateFormulas = formulaIds.filter((id, index) => formulaIds.indexOf(id) !== index);
  for (const dup of new Set(duplicateFormulas)) {
    errors.push(
      error('DUPLICATE_FORMULA_ID', {
        stepId: step.stepId,
        field: 'formulas',
        message: `Formula ID "${dup}" is declared more than once in step "${step.stepId}".`,
      })
    );
  }
  for (const formula of step.formulas) {
    for (const inputRef of formula.inputRefs) {
      if (!stepInputIds.has(inputRef)) {
        errors.push(
          error('FORMULA_INPUT_NOT_DECLARED', {
            stepId: step.stepId,
            field: 'formulas',
            message: `Formula "${formula.formulaId}" references undeclared input "${inputRef}".`,
          })
        );
      }
    }
    for (const outputRef of formula.outputRefs) {
      if (!stepOutputIds.has(outputRef)) {
        errors.push(
          error('FORMULA_OUTPUT_NOT_DECLARED', {
            stepId: step.stepId,
            field: 'formulas',
            message: `Formula "${formula.formulaId}" references undeclared output "${outputRef}".`,
          })
        );
      }
    }
  }
}
function validateStepProvenance(step, errors) {
  const validCategories = /* @__PURE__ */ new Set(['canonical', 'generated', 'runtime', 'derived']);
  for (const source of step.dataSources) {
    if (!validCategories.has(source.category)) {
      errors.push(
        error('INVALID_PROVENANCE_CATEGORY', {
          stepId: step.stepId,
          field: 'dataSources',
          message: `Data source "${source.sourceName}" has invalid category "${source.category}".`,
        })
      );
    }
    if (!source.description || source.description.trim().length === 0) {
      errors.push(
        error('MISSING_PROVENANCE_DESCRIPTION', {
          stepId: step.stepId,
          field: 'dataSources',
          message: `Data source "${source.sourceName}" is missing a description.`,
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
  function dfs(nodeId, path2) {
    color.set(nodeId, GRAY);
    path2.push(nodeId);
    const step = stepById.get(nodeId);
    if (step) {
      for (const next of step.successTransitions) {
        const nextColor = color.get(next);
        if (nextColor === GRAY) {
          const cycleStart = path2.indexOf(next);
          const cycle = path2.slice(cycleStart).concat([next]);
          errors.push(
            error('CYCLE_DETECTED', {
              workflowId: definition.workflowId,
              stepId: nodeId,
              message: `Cycle detected in success transitions: ${cycle.join(' -> ')}.`,
            })
          );
          return true;
        }
        if (nextColor === WHITE) {
          dfs(next, path2);
        }
      }
    }
    path2.pop();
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
        error('UNREACHABLE_STEP', {
          workflowId: definition.workflowId,
          stepId: id,
          message: `Step "${id}" is not reachable from any entry point.`,
          severity: 'warning',
        })
      );
    }
  }
}

// src/svg/diagram-generator.ts
var {
  spacing: {
    margin: MARGIN,
    nodeWidth: NODE_WIDTH,
    nodeMinHeight: NODE_MIN_HEIGHT,
    nodePaddingX: NODE_PADDING_X,
    nodePaddingY: NODE_PADDING_Y,
    sideBranchOffset: SIDE_BRANCH_OFFSET,
    titleHeight: TITLE_HEIGHT,
    legendHeight: LEGEND_HEIGHT,
    formulaLineHeight: FORMULA_LINE_HEIGHT,
  },
  color: {
    provenance: PROVENANCE_COLORS,
    textMuted: TEXT_MUTED,
    inputLabel: INPUT_LABEL,
    outputLabel: OUTPUT_LABEL,
  },
  fontSize: { boxText: BOX_TEXT_SIZE, boxTextSmall: BOX_TEXT_SMALL_SIZE, caption: CAPTION_SIZE },
  lineHeight: {
    boxText: BOX_TEXT_LINE_HEIGHT,
    boxTextSmall: BOX_TEXT_SMALL_LINE_HEIGHT,
    caption: CAPTION_LINE_HEIGHT,
  },
} = DESIGN_TOKENS;
var INNER_PADDING_X = 8;
var INNER_PADDING_Y = 8;
var TITLE_LINE_GAP = 2;
var SECTION_GAP = 4;
var PROVENANCE_TAG_Y_OFFSET = 6;
function charWidth(fontSize) {
  return fontSize * 0.6;
}
function wrapText(text, maxWidth, fontSize) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  const cw = charWidth(fontSize);
  for (const word of words) {
    const trial = current ? `${current} ${word}` : word;
    if (trial.length * cw <= maxWidth) {
      current = trial;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}
function measureNodeContentHeight(node, width) {
  const innerWidth = width - INNER_PADDING_X * 2;
  let height = INNER_PADDING_Y;
  height += CAPTION_LINE_HEIGHT * 2;
  const titleLines = wrapText(node.title, innerWidth, BOX_TEXT_SIZE);
  height += titleLines.length * BOX_TEXT_LINE_HEIGHT + TITLE_LINE_GAP;
  const descLines = wrapText(node.description, innerWidth, BOX_TEXT_SMALL_SIZE);
  height += descLines.length * BOX_TEXT_SMALL_LINE_HEIGHT;
  if (node.inputs.length > 0 || node.outputs.length > 0) {
    height += SECTION_GAP;
    if (node.inputs.length > 0) {
      const inputText = node.inputs.map((i) => `IN: ${i.name}`).join(', ');
      const inputLines = wrapText(inputText, innerWidth, CAPTION_SIZE);
      height += inputLines.length * CAPTION_LINE_HEIGHT;
    }
    if (node.outputs.length > 0) {
      const outputText = node.outputs.map((o) => `OUT: ${o.name}`).join(', ');
      const outputLines = wrapText(outputText, innerWidth, CAPTION_SIZE);
      height += outputLines.length * CAPTION_LINE_HEIGHT;
    }
  }
  for (const formula of node.formulas) {
    height += SECTION_GAP;
    height += FORMULA_LINE_HEIGHT * 2;
    height += FORMULA_LINE_HEIGHT * formula.conversions.length;
  }
  if (node.dataSources.length > 0) {
    height += SECTION_GAP + CAPTION_LINE_HEIGHT;
  }
  height += INNER_PADDING_Y;
  return Math.max(height, NODE_MIN_HEIGHT);
}
function operationTypeToNodeType(operationType, step) {
  switch (operationType) {
    case 'validation':
      return step.successTransitions.length > 1 || step.failureTransitions.length > 0
        ? 'decision'
        : 'validation';
    case 'lookup':
      return 'lookup';
    case 'calculation':
      return 'calculation';
    case 'orchestration':
      return step.failureTransitions.length > 0 ? 'decision' : 'processing';
    case 'transformation':
      return 'processing';
    case 'error':
      return 'error';
    default:
      return 'processing';
  }
}
function buildDiagramModel(definition) {
  const stepsByOrder = /* @__PURE__ */ new Map();
  for (const step of definition.steps) {
    const existing = stepsByOrder.get(step.order) ?? [];
    existing.push(step);
    stepsByOrder.set(step.order, existing);
  }
  const sortedOrders = [...stepsByOrder.keys()].sort((a, b) => a - b);
  const nodes = [];
  const errorNodes = [];
  for (const step of definition.steps) {
    const nodeType = operationTypeToNodeType(step.operationType, step);
    const height2 = measureNodeContentHeight(
      {
        title: step.title,
        description: step.description,
        inputs: step.inputs,
        outputs: step.outputs,
        formulas: step.formulas,
        dataSources: step.dataSources,
      },
      NODE_WIDTH
    );
    nodes.push({
      stepId: step.stepId,
      order: step.order,
      title: step.title,
      description: step.description,
      operationType: step.operationType,
      nodeType,
      x: 0,
      y: 0,
      // assigned by layout
      width: NODE_WIDTH,
      height: height2,
      inputs: step.inputs,
      outputs: step.outputs,
      dataSources: step.dataSources,
      formulas: step.formulas,
      validationRules: step.validationRules,
      successTransitions: step.successTransitions,
      failureTransitions: step.failureTransitions,
    });
    if (step.failureTransitions.length > 0) {
      const errorHeight = measureNodeContentHeight(
        {
          title: `Error: ${step.stepId}`,
          description: 'Failure path from ' + step.title,
          inputs: [],
          outputs: [],
          formulas: [],
          dataSources: [],
        },
        NODE_WIDTH
      );
      errorNodes.push({
        stepId: `${step.stepId}-error`,
        order: step.order,
        title: `Error: ${step.stepId}`,
        description: 'Failure path from ' + step.title,
        operationType: 'error',
        nodeType: 'error',
        x: 0,
        y: 0,
        width: NODE_WIDTH,
        height: errorHeight,
        inputs: [],
        outputs: [],
        dataSources: [],
        formulas: [],
        validationRules: [],
        successTransitions: [],
        failureTransitions: [],
      });
    }
  }
  const levelY = /* @__PURE__ */ new Map();
  const levelHeight = /* @__PURE__ */ new Map();
  let currentY = TITLE_HEIGHT;
  for (const order of sortedOrders) {
    levelY.set(order, currentY);
    const levelNodes = nodes.filter((n) => n.order === order);
    const levelErrors = errorNodes.filter((n) => n.order === order);
    const maxNodeHeight = Math.max(
      0,
      ...levelNodes.map((n) => n.height),
      ...levelErrors.map((n) => n.height)
    );
    levelHeight.set(order, maxNodeHeight);
    currentY += maxNodeHeight + NODE_PADDING_Y;
  }
  layoutNodes(nodes, errorNodes, sortedOrders, stepsByOrder);
  for (const node of nodes) {
    node.y = levelY.get(node.order);
  }
  for (const node of errorNodes) {
    node.y = levelY.get(node.order);
  }
  const edges = [];
  const allNodes = /* @__PURE__ */ new Map();
  for (const n of nodes) allNodes.set(n.stepId, n);
  for (const n of errorNodes) allNodes.set(n.stepId, n);
  for (const node of nodes) {
    const sourceNode = allNodes.get(node.stepId);
    for (const targetId of node.successTransitions) {
      const target = allNodes.get(targetId);
      if (target) {
        edges.push(createEdge(node.stepId, targetId, 'success', sourceNode, target));
      }
    }
    for (const _targetId of node.failureTransitions) {
      const errorNode = allNodes.get(`${node.stepId}-error`);
      if (errorNode) {
        edges.push(createEdge(node.stepId, errorNode.stepId, 'failure', sourceNode, errorNode));
      }
    }
  }
  const formulas = [];
  for (const node of nodes) {
    for (const formula of node.formulas) {
      formulas.push({ stepId: node.stepId, formula });
    }
  }
  const provenanceCategories = /* @__PURE__ */ new Set();
  for (const node of nodes) {
    for (const ds of node.dataSources) {
      provenanceCategories.add(ds.category);
    }
  }
  let maxX = 0;
  let maxY = 0;
  for (const node of nodes) {
    maxX = Math.max(maxX, node.x + node.width);
    maxY = Math.max(maxY, node.y + node.height);
  }
  for (const node of errorNodes) {
    maxX = Math.max(maxX, node.x + node.width);
    maxY = Math.max(maxY, node.y + node.height);
  }
  const width = Math.max(800, maxX + MARGIN * 2);
  const height = Math.max(600, maxY + MARGIN * 2 + LEGEND_HEIGHT);
  return {
    workflowId: definition.workflowId,
    name: definition.name,
    description: definition.description,
    domain: definition.domain,
    version: definition.version,
    status: definition.status,
    supportedSpecies: definition.supportedSpecies,
    nodes: [...nodes, ...errorNodes],
    edges,
    formulas,
    provenanceCategories,
    width,
    height,
  };
}
function layoutNodes(nodes, errorNodes, sortedOrders, _stepsByOrder) {
  for (const order of sortedOrders) {
    const levelNodes = nodes.filter((n) => n.order === order);
    const levelErrorNodes = errorNodes.filter((n) => n.order === order);
    const totalCount = levelNodes.length + levelErrorNodes.length;
    if (totalCount === 0) continue;
    const totalWidth = totalCount * NODE_WIDTH + (totalCount - 1) * NODE_PADDING_X;
    const startX = MARGIN + (800 - totalWidth) / 2;
    let x = startX;
    for (const node of levelNodes) {
      node.x = x;
      x += NODE_WIDTH + NODE_PADDING_X;
    }
    for (const errorNode of levelErrorNodes) {
      errorNode.x = x + SIDE_BRANCH_OFFSET;
      x += NODE_WIDTH + NODE_PADDING_X + SIDE_BRANCH_OFFSET;
    }
  }
}
function createEdge(fromId, toId, label, from, to) {
  const fromBottomY = from.y + from.height;
  const toTopY = to.y;
  const fromCenterX = from.x + from.width / 2;
  const toCenterX = to.x + to.width / 2;
  return {
    fromStepId: fromId,
    toStepId: toId,
    label,
    x1: fromCenterX,
    y1: fromBottomY,
    x2: toCenterX,
    y2: toTopY,
  };
}
function renderSVG(model) {
  const lines = [];
  const t = DESIGN_TOKENS;
  const f = t.fontSize;
  lines.push(
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${model.width}" height="${model.height}" viewBox="0 0 ${model.width} ${model.height}" font-family="${t.fontFamily}" font-size="${f.boxText}">`
  );
  lines.push(`  <defs>`);
  lines.push(
    `    <marker id="arrowhead" markerWidth="${t.spacing.arrowheadMarkerWidth}" markerHeight="${t.spacing.arrowheadMarkerHeight}" refX="${t.spacing.arrowheadRefX}" refY="${t.spacing.arrowheadRefY}" orient="auto">`
  );
  lines.push(`      <polygon points="0 0, 10 3.5, 0 7" fill="#333"/>`);
  lines.push(`    </marker>`);
  lines.push(generateSvgStyleBlock());
  lines.push(`  </defs>`);
  lines.push(`  <text x="${model.width / 2}" y="25" class="title">${escapeXml(model.name)}</text>`);
  lines.push(
    `  <text x="${model.width / 2}" y="45" class="subtitle">${escapeXml(model.description)}</text>`
  );
  lines.push(
    `  <text x="${model.width / 2}" y="62" class="subtitle">Workflow: ${model.workflowId} v${model.version} | Status: ${model.status} | Species: ${model.supportedSpecies.join(', ') || 'none (species-agnostic)'}</text>`
  );
  for (const edge of model.edges) {
    const strokeClass = edge.label === 'failure' ? 'line-failure' : 'line';
    lines.push(
      `  <line x1="${edge.x1}" y1="${edge.y1}" x2="${edge.x2}" y2="${edge.y2}" class="${strokeClass}"/>`
    );
    const labelX = (edge.x1 + edge.x2) / 2;
    const labelY = (edge.y1 + edge.y2) / 2 - 6;
    lines.push(`  <text x="${labelX}" y="${labelY}" class="label">${edge.label}</text>`);
  }
  for (const node of model.nodes) {
    const cssClass = nodeTypeToCssClass(node.nodeType);
    lines.push(
      `  <rect x="${node.x}" y="${node.y}" width="${node.width}" height="${node.height}" class="${cssClass}"/>`
    );
    const stepNumber = node.stepId.split('-').pop() ?? '';
    lines.push(
      `  <text x="${node.x + INNER_PADDING_X}" y="${node.y + CAPTION_LINE_HEIGHT + 4}" class="step-id">Step ${stepNumber}</text>`
    );
    lines.push(
      `  <text x="${node.x + INNER_PADDING_X}" y="${node.y + CAPTION_LINE_HEIGHT * 2 + 6}" class="step-id" style="font-size:${CAPTION_SIZE}px; font-weight:normal;">${node.stepId}</text>`
    );
    let ty = node.y + INNER_PADDING_Y + CAPTION_LINE_HEIGHT * 2 + 12;
    const innerWidth = node.width - INNER_PADDING_X * 2;
    const titleLines = wrapText(node.title, innerWidth, BOX_TEXT_SIZE);
    for (const tline of titleLines) {
      lines.push(
        `  <text x="${node.x + node.width / 2}" y="${ty}" class="box-text">${escapeXml(tline)}</text>`
      );
      ty += BOX_TEXT_LINE_HEIGHT;
    }
    ty += TITLE_LINE_GAP;
    const descLines = wrapText(node.description, innerWidth, BOX_TEXT_SMALL_SIZE);
    for (const dline of descLines) {
      lines.push(
        `  <text x="${node.x + node.width / 2}" y="${ty}" class="box-text" style="font-size:${BOX_TEXT_SMALL_SIZE}px; fill:${TEXT_MUTED};">${escapeXml(dline)}</text>`
      );
      ty += BOX_TEXT_SMALL_LINE_HEIGHT;
    }
    if (node.inputs.length > 0) {
      ty += SECTION_GAP;
      const inputText = node.inputs.map((i) => `IN: ${i.name}`).join(', ');
      const inputLines = wrapText(inputText, innerWidth, CAPTION_SIZE);
      for (const iline of inputLines) {
        lines.push(
          `  <text x="${node.x + INNER_PADDING_X}" y="${ty}" class="box-text" style="font-size:${CAPTION_SIZE}px; fill:${INPUT_LABEL};">${escapeXml(iline)}</text>`
        );
        ty += CAPTION_LINE_HEIGHT;
      }
    }
    if (node.outputs.length > 0) {
      ty += SECTION_GAP;
      const outputText = node.outputs.map((o) => `OUT: ${o.name}`).join(', ');
      const outputLines = wrapText(outputText, innerWidth, CAPTION_SIZE);
      for (const oline of outputLines) {
        lines.push(
          `  <text x="${node.x + INNER_PADDING_X}" y="${ty}" class="box-text" style="font-size:${CAPTION_SIZE}px; fill:${OUTPUT_LABEL};">${escapeXml(oline)}</text>`
        );
        ty += CAPTION_LINE_HEIGHT;
      }
    }
    for (const formula of node.formulas) {
      ty += SECTION_GAP;
      lines.push(
        `  <text x="${node.x + INNER_PADDING_X}" y="${ty}" class="formula">F: ${escapeXml(formula.name)}</text>`
      );
      ty += FORMULA_LINE_HEIGHT;
      lines.push(
        `  <text x="${node.x + INNER_PADDING_X}" y="${ty}" class="formula">  ${escapeXml(formula.expression)}</text>`
      );
      ty += FORMULA_LINE_HEIGHT;
      for (const conv of formula.conversions) {
        lines.push(
          `  <text x="${node.x + INNER_PADDING_X * 2}" y="${ty}" class="formula">    ${escapeXml(conv.fromUnit)} \u2192 ${escapeXml(conv.toUnit)}: ${escapeXml(conv.operation)}</text>`
        );
        ty += FORMULA_LINE_HEIGHT;
      }
    }
    if (node.dataSources.length > 0) {
      const categories = [...new Set(node.dataSources.map((d) => d.category))].join(', ');
      lines.push(
        `  <text x="${node.x + node.width - INNER_PADDING_X}" y="${node.y + node.height - PROVENANCE_TAG_Y_OFFSET}" class="step-id" style="text-anchor:end; font-size:${CAPTION_SIZE}px;">[${categories}]</text>`
      );
    }
  }
  if (model.provenanceCategories.size > 0) {
    const legendY = model.height - LEGEND_HEIGHT + 10;
    lines.push(
      `  <rect x="${MARGIN}" y="${legendY}" width="${model.width - MARGIN * 2}" height="${LEGEND_HEIGHT - 10}" class="legend-box"/>`
    );
    lines.push(
      `  <text x="${MARGIN + 10}" y="${legendY + 20}" class="legend-text" style="font-weight:bold;">Data Provenance:</text>`
    );
    let legendX = MARGIN + 10;
    for (const category of [...model.provenanceCategories].sort()) {
      const color = PROVENANCE_COLORS[category] ?? '#666';
      lines.push(
        `  <rect x="${legendX}" y="${legendY + 30}" width="16" height="16" fill="${color}" stroke="#333"/>`
      );
      lines.push(
        `  <text x="${legendX + 20}" y="${legendY + 42}" class="legend-text">${category}</text>`
      );
      legendX += 20 + category.length * 7 + 40;
    }
  }
  lines.push(`</svg>`);
  return lines.join('\n');
}
function renderPNG(svgContent, outputPath, scale = 2) {
  const tmpSvg = outputPath.replace(/\.png$/, '.tmp.svg');
  fs.writeFileSync(tmpSvg, svgContent);
  try {
    execSync(
      `convert -density 150 -background none -define png:exclude-chunks=tIME -resize ${scale * 100}% "${tmpSvg}" "${outputPath}"`,
      {
        stdio: 'pipe',
      }
    );
  } finally {
    if (fs.existsSync(tmpSvg)) {
      fs.unlinkSync(tmpSvg);
    }
  }
}
function writeSVG(svgContent, outputPath) {
  fs.writeFileSync(outputPath, svgContent);
}
function escapeXml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
function generateDiagram(definition, options) {
  const validation = validateWorkflow(definition);
  const model = buildDiagramModel(definition);
  const svgContent = renderSVG(model);
  const svgPath = path.join(options.outputDir, `${options.baseName}.svg`);
  fs.mkdirSync(options.outputDir, { recursive: true });
  writeSVG(svgContent, svgPath);
  let pngPath;
  if (options.generatePNG) {
    pngPath = path.join(options.outputDir, `${options.baseName}.png`);
    try {
      renderPNG(svgContent, pngPath, options.pngScale);
    } catch (error2) {
      console.warn(`PNG generation failed for ${options.baseName}: ${error2}`);
    }
  }
  return { svgPath, pngPath, validation };
}

// src/definitions/animal-status.ts
var ANIMAL_STATUS_WORKFLOW = {
  workflowId: 'ANIMAL_STATUS',
  name: 'Animal Status Resolution',
  description:
    'Resolve a standardized feed-formulation status for an animal through a species-agnostic pipeline: validate generic input, resolve species, enforce minimum formulation age, delegate to species resolver, verify status against authoritative definitions, and return standardized output.',
  domain: 'animal-status',
  version: '1.0.0',
  supportedSpecies: ['horse'],
  status: 'verified',
  entryPoints: ['ANIMAL_STATUS-01'],
  exitPoints: ['ANIMAL_STATUS-07'],
  relatedWorkflows: ['NUTRIENT_REQUIREMENTS'],
  documentationMetadata: {
    phase: 'W2',
    reportPath: 'docs/workflows/animal-status-architecture.md',
  },
  steps: [
    {
      stepId: 'ANIMAL_STATUS-01',
      order: 1,
      title: 'Validate generic input structure',
      description:
        'Validate the incoming AnimalStatusInput against the shared Zod schema (species, season, weightKg). Reject malformed input with INVALID_PARAMETERS.',
      operationType: 'validation',
      implementationRef: {
        package: '@vetwo/feed-core',
        module: 'calc/animal-status/engine.ts',
        filePath: 'packages/core/calc/animal-status/engine.ts',
        exportedName: 'resolveAnimalStatus',
        verified: true,
      },
      inputs: [
        {
          inputId: 'animal-input',
          name: 'Animal Status Input',
          description:
            'Raw animal input (species, season, weightKg, plus species-specific params).',
          dataType: 'AnimalStatusInput',
          unit: void 0,
          required: true,
          source: 'caller',
          validation: 'SharedInputSchema (Zod)',
        },
      ],
      outputs: [
        {
          outputId: 'validated-input',
          name: 'Validated Animal Input',
          description: 'Input that passed generic schema validation.',
          dataType: 'AnimalStatusInput',
          unit: void 0,
          origin: 'validated',
          consumerStepId: 'ANIMAL_STATUS-02',
        },
      ],
      dataSources: [],
      formulas: [],
      validationRules: [
        'species must be a non-empty string',
        "season must be 'summer' or 'winter'",
        'weightKg must be a finite number greater than zero',
      ],
      preconditions: [],
      successTransitions: ['ANIMAL_STATUS-02'],
      failureTransitions: [],
      relatedSteps: [],
      educationalExplanation:
        'This is the entry point of the Animal Status workflow. All input validation is species-agnostic and performed before any species specific logic runs.',
    },
    {
      stepId: 'ANIMAL_STATUS-02',
      order: 2,
      title: 'Validate six-field contract fields',
      description:
        "When the six-field user contract is used (age, sex, working are present), validate age as non-negative finite number, sex as 'male' or 'female', and working as boolean.",
      operationType: 'validation',
      implementationRef: {
        package: '@vetwo/feed-core',
        module: 'calc/animal-status/engine.ts',
        filePath: 'packages/core/calc/animal-status/engine.ts',
        exportedName: 'resolveAnimalStatus',
        verified: true,
      },
      inputs: [
        {
          inputId: 'validated-input',
          name: 'Validated Animal Input',
          description: 'Output from ANIMAL_STATUS-01.',
          dataType: 'AnimalStatusInput',
          unit: void 0,
          required: true,
          source: 'previous-step',
          validation: 'Six-field contract validation',
        },
      ],
      outputs: [
        {
          outputId: 'species-params',
          name: 'Species Parameters',
          description: 'Extracted species-specific parameters (age, sex, working, etc.).',
          dataType: 'Record<string, unknown>',
          unit: void 0,
          origin: 'extracted',
          consumerStepId: 'ANIMAL_STATUS-04',
        },
      ],
      dataSources: [],
      formulas: [],
      validationRules: [
        'age must be non-negative finite number when present',
        "sex must be 'male' or 'female' when present",
        'working must be boolean when present',
      ],
      preconditions: ['ANIMAL_STATUS-01 succeeded'],
      successTransitions: ['ANIMAL_STATUS-03'],
      failureTransitions: [],
      relatedSteps: [],
    },
    {
      stepId: 'ANIMAL_STATUS-03',
      order: 3,
      title: 'Lookup species registration',
      description:
        'Look up the species resolver in the SpeciesResolverRegistry. Reject with UNREGISTERED_SPECIES if no resolver is registered.',
      operationType: 'lookup',
      implementationRef: {
        package: '@vetwo/feed-core',
        module: 'calc/animal-status/registry.ts',
        filePath: 'packages/core/calc/animal-status/registry.ts',
        exportedName: 'speciesResolverRegistry',
        verified: true,
      },
      inputs: [
        {
          inputId: 'species',
          name: 'Species Identifier',
          description: 'Species string from validated input.',
          dataType: 'string',
          unit: void 0,
          required: true,
          source: 'validated-input',
          validation: 'Must match a registered species',
        },
      ],
      outputs: [
        {
          outputId: 'resolver',
          name: 'Species Resolver',
          description: 'Registered SpeciesResolverConfig for the species.',
          dataType: 'SpeciesResolverConfig',
          unit: void 0,
          origin: 'looked-up',
          consumerStepId: 'ANIMAL_STATUS-04',
        },
      ],
      dataSources: [
        {
          category: 'canonical',
          sourceName: 'speciesResolverRegistry',
          sourcePath: 'packages/core/calc/animal-status/registry.ts',
          provider: 'SpeciesResolverRegistry',
          description:
            'Registry of species resolvers; Horse is registered explicitly via registerHorseResolver().',
        },
      ],
      formulas: [],
      validationRules: ['Species must have a registered resolver'],
      preconditions: ['ANIMAL_STATUS-02 succeeded'],
      successTransitions: ['ANIMAL_STATUS-04'],
      failureTransitions: [],
      relatedSteps: [],
    },
    {
      stepId: 'ANIMAL_STATUS-04',
      order: 4,
      title: 'Enforce minimum formulation age',
      description:
        'Reject animals younger than 4 months (AGE_BELOW_FORMULATION_MINIMUM) before any species-specific resolver hook runs. Age is never rounded.',
      operationType: 'validation',
      implementationRef: {
        package: '@vetwo/feed-core',
        module: 'calc/animal-status/engine.ts',
        filePath: 'packages/core/calc/animal-status/engine.ts',
        exportedName: 'resolveAnimalStatus',
        verified: true,
      },
      inputs: [
        {
          inputId: 'ageInMonths',
          name: 'Age in Months',
          description: 'Animal age extracted from species parameters.',
          dataType: 'number | undefined',
          unit: 'months',
          required: false,
          source: 'species-params',
          validation: 'Must be >= 4 if present and numeric',
        },
      ],
      outputs: [
        {
          outputId: 'age-cleared',
          name: 'Age Clearance',
          description: 'Confirmation that the animal meets the minimum formulation age.',
          dataType: 'boolean',
          unit: void 0,
          origin: 'validated',
          consumerStepId: 'ANIMAL_STATUS-05',
        },
      ],
      dataSources: [],
      formulas: [],
      validationRules: [
        'ageInMonths < 4 \u2192 reject with AGE_BELOW_FORMULATION_MINIMUM',
        'age exactly 4 \u2192 accepted',
        'Age is never rounded or modified',
      ],
      preconditions: ['ANIMAL_STATUS-03 succeeded'],
      successTransitions: ['ANIMAL_STATUS-05'],
      failureTransitions: [],
      relatedSteps: [],
    },
    {
      stepId: 'ANIMAL_STATUS-05',
      order: 5,
      title: 'Load authoritative definitions',
      description:
        "Load the species-specific authoritative status definitions via the resolver's loadDefinitions() method. Reject if definitions are missing or malformed.",
      operationType: 'lookup',
      implementationRef: {
        package: '@vetwo/feed-core',
        module: 'calc/animal-status/horse/definitions.ts',
        filePath: 'packages/core/calc/animal-status/horse/definitions.ts',
        exportedName: 'loadHorseStatusDefinitions',
        verified: true,
      },
      inputs: [
        {
          inputId: 'resolver',
          name: 'Species Resolver',
          description: 'Output from ANIMAL_STATUS-03.',
          dataType: 'SpeciesResolverConfig',
          unit: void 0,
          required: true,
          source: 'previous-step',
          validation: 'Must have loadDefinitions method',
        },
      ],
      outputs: [
        {
          outputId: 'definitions',
          name: 'Authoritative Definitions',
          description: 'Flat map of statusId \u2192 definition for the species.',
          dataType: 'Record<string, unknown>',
          unit: void 0,
          origin: 'looked-up',
          consumerStepId: 'ANIMAL_STATUS-07',
        },
      ],
      dataSources: [
        {
          category: 'canonical',
          sourceName: 'Horse status definitions',
          sourcePath: 'packages/core/calc/animal-status/horse/definitions.ts',
          provider: 'loadHorseStatusDefinitions',
          datasetId: 'HORSE_STATUS_IDS',
          description: 'Authoritative Horse status definitions (37 status IDs).',
        },
      ],
      formulas: [],
      validationRules: [
        'Definitions must be a non-empty object',
        'Each status ID must map to a definition',
      ],
      preconditions: ['ANIMAL_STATUS-04 succeeded'],
      successTransitions: ['ANIMAL_STATUS-06'],
      failureTransitions: [],
      relatedSteps: [],
    },
    {
      stepId: 'ANIMAL_STATUS-06',
      order: 6,
      title: 'Delegate to species resolver',
      description:
        "Validate species-specific parameters against the resolver's Zod schema, then call resolveStatusId() to calculate the status ID.",
      operationType: 'calculation',
      implementationRef: {
        package: '@vetwo/feed-core',
        module: 'calc/animal-status/horse/resolver.ts',
        filePath: 'packages/core/calc/animal-status/horse/resolver.ts',
        exportedName: 'horseResolverConfig',
        methodName: 'resolveStatusId',
        verified: true,
      },
      inputs: [
        {
          inputId: 'species-params',
          name: 'Species Parameters',
          description: 'Output from ANIMAL_STATUS-02.',
          dataType: 'Record<string, unknown>',
          unit: void 0,
          required: true,
          source: 'previous-step',
          validation: 'Must pass resolver parameterSchema',
        },
      ],
      outputs: [
        {
          outputId: 'status-id',
          name: 'Resolved Status ID',
          description: 'Calculated status identifier from the species resolver.',
          dataType: 'string',
          unit: void 0,
          origin: 'computed',
          consumerStepId: 'ANIMAL_STATUS-07',
        },
        {
          outputId: 'metadata',
          name: 'Resolver Metadata',
          description: 'Optional metadata from the resolver.',
          dataType: 'Record<string, unknown> | undefined',
          unit: void 0,
          origin: 'computed',
          consumerStepId: 'ANIMAL_STATUS-07',
        },
      ],
      dataSources: [],
      formulas: [],
      validationRules: [
        'All required parameters must be present',
        "Parameters must pass the resolver's Zod schema",
        'Calculated status ID must exist in authoritative definitions',
      ],
      preconditions: ['ANIMAL_STATUS-05 succeeded'],
      successTransitions: ['ANIMAL_STATUS-07'],
      failureTransitions: [],
      relatedSteps: [],
    },
    {
      stepId: 'ANIMAL_STATUS-07',
      order: 7,
      title: 'Verify status and return result',
      description:
        'Verify the calculated status ID exists in authoritative definitions and return a standardized success or error result.',
      operationType: 'orchestration',
      implementationRef: {
        package: '@vetwo/feed-core',
        module: 'calc/animal-status/engine.ts',
        filePath: 'packages/core/calc/animal-status/engine.ts',
        exportedName: 'resolveAnimalStatus',
        verified: true,
      },
      inputs: [
        {
          inputId: 'status-id',
          name: 'Resolved Status ID',
          description: 'Output from ANIMAL_STATUS-06.',
          dataType: 'string',
          unit: void 0,
          required: true,
          source: 'previous-step',
          validation: 'Must exist in authoritative definitions',
        },
        {
          inputId: 'definitions',
          name: 'Authoritative Definitions',
          description: 'Output from ANIMAL_STATUS-05.',
          dataType: 'Record<string, unknown>',
          unit: void 0,
          required: true,
          source: 'previous-step',
          validation: 'Must contain the status ID',
        },
      ],
      outputs: [
        {
          outputId: 'result',
          name: 'Animal Status Result',
          description: 'Standardized AnimalStatusResult (success or error).',
          dataType: 'AnimalStatusResult',
          unit: void 0,
          origin: 'constructed',
          consumerStepId: void 0,
        },
      ],
      dataSources: [],
      formulas: [],
      validationRules: [
        'Status ID must exist in definitions (INVALID_STATUS_RESULT if not)',
        'Return AnimalStatusResultSuccess or AnimalStatusResultError',
      ],
      preconditions: ['ANIMAL_STATUS-06 succeeded'],
      successTransitions: [],
      failureTransitions: [],
      relatedSteps: [],
      educationalExplanation:
        'Terminal step. Returns a discriminated union result. Callers (e.g. Nutrient Requirements workflow) inspect the success flag to decide whether to proceed.',
    },
  ],
};

// src/definitions/horse-dfi.ts
var HORSE_DFI_WORKFLOW = {
  workflowId: 'HORSE_DFI',
  name: 'Horse Daily Feed Intake',
  description:
    'Calculate the daily feed intake range for a horse with a resolved status. Orchestrates consumption range resolution and DFI calculation. Does NOT resolve animal status itself \u2014 the resolved status ID is received as input.',
  domain: 'consumption',
  version: '1.0.0',
  supportedSpecies: ['horse'],
  status: 'verified',
  entryPoints: ['HORSE_DFI-01'],
  exitPoints: ['HORSE_DFI-04'],
  relatedWorkflows: ['ANIMAL_STATUS'],
  documentationMetadata: {
    phase: 'W2',
    reportPath: 'docs/nutrients/phase-09-horse-dfi-public-api-and-e2e.md',
  },
  steps: [
    {
      stepId: 'HORSE_DFI-01',
      order: 1,
      title: 'Validate species',
      description:
        "Verify the species is 'horse'. Reject unsupported species with UNSUPPORTED_SPECIES.",
      operationType: 'validation',
      implementationRef: {
        package: '@vetwo/feed-core',
        module: 'calc/consumption/workflow.ts',
        filePath: 'packages/core/calc/consumption/workflow.ts',
        exportedName: 'dailyFeedIntake',
        verified: true,
      },
      inputs: [
        {
          inputId: 'species',
          name: 'Species Identifier',
          description: 'Species string from the caller.',
          dataType: 'string',
          unit: void 0,
          required: true,
          source: 'caller',
          validation: "Must equal 'horse'",
        },
      ],
      outputs: [
        {
          outputId: 'species-cleared',
          name: 'Species Clearance',
          description: 'Confirmation that the species is supported.',
          dataType: 'boolean',
          unit: void 0,
          origin: 'validated',
          consumerStepId: 'HORSE_DFI-02',
        },
      ],
      dataSources: [],
      formulas: [],
      validationRules: ["species must equal 'horse'"],
      preconditions: [],
      successTransitions: ['HORSE_DFI-02'],
      failureTransitions: [],
      relatedSteps: [],
    },
    {
      stepId: 'HORSE_DFI-02',
      order: 2,
      title: 'Resolve consumption range',
      description:
        'Retrieve the total consumption range (percentage of body weight) for the resolved Horse status from the HorseConsumptionProvider.',
      operationType: 'lookup',
      implementationRef: {
        package: '@vetwo/feed-core',
        module: 'calc/consumption/resolver.ts',
        filePath: 'packages/core/calc/consumption/resolver.ts',
        exportedName: 'resolveConsumptionRange',
        verified: true,
      },
      inputs: [
        {
          inputId: 'species',
          name: 'Species Identifier',
          description: 'Output from HORSE_DFI-01.',
          dataType: 'string',
          unit: void 0,
          required: true,
          source: 'previous-step',
          validation: "Must equal 'horse'",
        },
        {
          inputId: 'status',
          name: 'Resolved Status ID',
          description:
            'Animal status ID resolved by resolveAnimalStatus() (prerequisite, not called by this workflow).',
          dataType: 'string',
          unit: void 0,
          required: true,
          source: 'caller',
          validation: 'Must exist in Horse consumption data',
        },
      ],
      outputs: [
        {
          outputId: 'consumption-range',
          name: 'Consumption Range',
          description: "Total consumption range { lowEnd, highEnd, unit: '%' }.",
          dataType: 'ConsumptionRange',
          unit: '%',
          origin: 'looked-up',
          consumerStepId: 'HORSE_DFI-03',
        },
      ],
      dataSources: [
        {
          category: 'canonical',
          sourceName: 'data/horse/consumption.json',
          sourcePath: 'data/horse/consumption.json',
          description: 'Canonical Horse consumption dataset (37 statuses).',
        },
        {
          category: 'generated',
          sourceName: '@vetwo/feed-data-horse/consumption.json',
          sourcePath: 'packages/feed-data-horse/consumption.json',
          provider: 'HorseConsumptionProvider.fromCanonical',
          description: 'Generated Horse consumption data from pnpm data:generate.',
        },
      ],
      formulas: [],
      validationRules: [
        "Species must be 'horse' (UNSUPPORTED_SPECIES)",
        'Status must exist in provider data (HORSE_STATUS_NOT_FOUND)',
        'Range must be well-formed (two finite non-negative numbers, low \u2264 high)',
      ],
      preconditions: ['HORSE_DFI-01 succeeded'],
      successTransitions: ['HORSE_DFI-03'],
      failureTransitions: [],
      relatedSteps: [],
      educationalExplanation:
        "Only the 'total' range is used; 'forage' and 'concentrate' are intentionally ignored. Values are source percentages unconverted (no division by 100 in this step).",
    },
    {
      stepId: 'HORSE_DFI-03',
      order: 3,
      title: 'Calculate daily feed intake',
      description:
        "Calculate DFI bounds from the consumption range and actual animal weight using @vetwo/units '%' unit conversion (toBaseFactor 0.01).",
      operationType: 'calculation',
      implementationRef: {
        package: '@vetwo/feed-core',
        module: 'calc/consumption/calculator.ts',
        filePath: 'packages/core/calc/consumption/calculator.ts',
        exportedName: 'calculateDailyFeedIntake',
        verified: true,
      },
      inputs: [
        {
          inputId: 'consumption-range',
          name: 'Consumption Range',
          description: 'Output from HORSE_DFI-02.',
          dataType: 'ConsumptionRange',
          unit: '%',
          required: true,
          source: 'previous-step',
          validation: "Endpoints finite, non-negative, low \u2264 high, unit '%'",
        },
        {
          inputId: 'weightKg',
          name: 'Animal Weight',
          description: 'Actual animal weight in kilograms.',
          dataType: 'number',
          unit: 'kg',
          required: true,
          source: 'caller',
          validation: 'Must be finite and > 0',
        },
      ],
      outputs: [
        {
          outputId: 'dfi-calculation',
          name: 'DFI Calculation',
          description: "Daily feed intake range { lowEnd, highEnd, unit: 'kg/day' }.",
          dataType: 'DailyFeedIntakeCalculation',
          unit: 'kg/day',
          origin: 'computed',
          consumerStepId: 'HORSE_DFI-04',
        },
      ],
      dataSources: [],
      formulas: [
        {
          formulaId: 'HORSE_DFI-FORMULA-01',
          name: 'Daily Feed Intake Formula',
          expression: 'DFI = (consumption / 100) \xD7 weight',
          variables: [
            {
              name: 'consumption',
              unit: '%',
              description: 'Consumption percentage of body weight (e.g. 1.5 = 1.5%).',
              source: 'Horse consumption data (total range)',
            },
            {
              name: 'weight',
              unit: 'kg',
              description: 'Actual animal weight in kilograms.',
              source: 'Caller input',
            },
          ],
          inputRefs: ['consumption-range', 'weightKg'],
          outputRefs: ['dfi-calculation'],
          unit: 'kg/day',
          conversions: [
            {
              fromUnit: '%',
              toUnit: 'fraction',
              operation: "toBaseFactor 0.01 via @vetwo/units Quantity.of(value, '%').toBase()",
              description: 'Converts percentage points (1.5) to fraction (0.015).',
            },
          ],
          precision: void 0,
          roundingPolicy: 'Full precision preserved; no rounding applied.',
          explanation:
            "The division by 100 is performed through the @vetwo/units '%' unit (toBaseFactor 0.01), so no magic number appears in the calculation code.",
        },
      ],
      validationRules: [
        'Weight must be finite and > 0 (INVALID_CONSUMPTION_WEIGHT)',
        'Range endpoints must be finite and non-negative (INVALID_CONSUMPTION_RANGE)',
        'Low end must not exceed high end (INVALID_CONSUMPTION_RANGE)',
        "Range unit must be '%' (INVALID_CONSUMPTION_RANGE)",
      ],
      preconditions: ['HORSE_DFI-02 succeeded'],
      successTransitions: ['HORSE_DFI-04'],
      failureTransitions: [],
      relatedSteps: [],
    },
    {
      stepId: 'HORSE_DFI-04',
      order: 4,
      title: 'Return DFI result',
      description:
        'Construct and return the DailyFeedIntakeResult with species, status ID, weight, consumption range, and DFI range.',
      operationType: 'orchestration',
      implementationRef: {
        package: '@vetwo/feed-core',
        module: 'calc/consumption/workflow.ts',
        filePath: 'packages/core/calc/consumption/workflow.ts',
        exportedName: 'dailyFeedIntake',
        verified: true,
      },
      inputs: [
        {
          inputId: 'species',
          name: 'Species Identifier',
          description: 'Original caller input.',
          dataType: 'string',
          unit: void 0,
          required: true,
          source: 'caller',
          validation: "Equals 'horse'",
        },
        {
          inputId: 'status',
          name: 'Resolved Status ID',
          description: 'Original caller input (resolved by resolveAnimalStatus externally).',
          dataType: 'string',
          unit: void 0,
          required: true,
          source: 'caller',
          validation: 'Non-empty string',
        },
        {
          inputId: 'weightKg',
          name: 'Animal Weight',
          description: 'Original caller input.',
          dataType: 'number',
          unit: 'kg',
          required: true,
          source: 'caller',
          validation: 'Finite and > 0',
        },
        {
          inputId: 'consumption-range',
          name: 'Consumption Range',
          description: 'Output from HORSE_DFI-02.',
          dataType: 'ConsumptionRange',
          unit: '%',
          required: true,
          source: 'previous-step',
          validation: 'Valid range',
        },
        {
          inputId: 'dfi-calculation',
          name: 'DFI Calculation',
          description: 'Output from HORSE_DFI-03.',
          dataType: 'DailyFeedIntakeCalculation',
          unit: 'kg/day',
          required: true,
          source: 'previous-step',
          validation: 'Valid calculation',
        },
      ],
      outputs: [
        {
          outputId: 'dfi-result',
          name: 'Daily Feed Intake Result',
          description:
            'DailyFeedIntakeResult { species, statusId, weightKg, consumptionRange, dailyFeedIntake }.',
          dataType: 'DailyFeedIntakeResult',
          unit: void 0,
          origin: 'constructed',
          consumerStepId: void 0,
        },
      ],
      dataSources: [],
      formulas: [],
      validationRules: [
        'Result is Object.freeze()d',
        'Errors from HORSE_DFI-02/HORSE_DFI-03 propagate with original codes',
      ],
      preconditions: ['HORSE_DFI-03 succeeded'],
      successTransitions: [],
      failureTransitions: [],
      relatedSteps: [],
      educationalExplanation:
        'Terminal step. Does NOT call resolveAnimalStatus() \u2014 the resolved status ID is received as input. E2E integration calls resolveAnimalStatus() separately and passes the result here.',
    },
  ],
};

// src/definitions/nutrient-requirements.ts
var NUTRIENT_REQUIREMENTS_WORKFLOW = {
  workflowId: 'NUTRIENT_REQUIREMENTS',
  name: 'Nutrient Requirements Resolution',
  description:
    'Resolve nutritional requirements for an animal through a three-stage workflow: Animal Status Resolver \u2192 Nutrient Requirement Resolver \u2192 Result Construction. Returns a discriminated union with stage information for error propagation.',
  domain: 'nutrient-requirements',
  version: '1.0.0',
  supportedSpecies: ['horse', 'dairy', 'beef', 'goat', 'sheep', 'rabbit', 'poultry'],
  status: 'verified',
  entryPoints: ['NUTRIENT_REQUIREMENTS-01'],
  exitPoints: ['NUTRIENT_REQUIREMENTS-03'],
  relatedWorkflows: ['ANIMAL_STATUS'],
  documentationMetadata: {
    phase: 'W2',
    reportPath: 'docs/nutrients/phase-04-end-to-end-integration.md',
  },
  steps: [
    {
      stepId: 'NUTRIENT_REQUIREMENTS-01',
      order: 1,
      title: 'Animal Status Resolution',
      description:
        'Validate animal input and resolve the species-specific status using the registered species resolver. If this stage fails, the nutrient requirements stage is not called.',
      operationType: 'orchestration',
      implementationRef: {
        package: '@vetwo/feed-core',
        module: 'calc/requirements/workflow.ts',
        filePath: 'packages/core/calc/requirements/workflow.ts',
        exportedName: 'resolveNutrientRequirements',
        verified: true,
      },
      inputs: [
        {
          inputId: 'animal-input',
          name: 'Animal Status Input',
          description:
            'AnimalStatusInput (species, season, weightKg, plus species-specific params).',
          dataType: 'AnimalStatusInput',
          unit: void 0,
          required: true,
          source: 'caller',
          validation: 'Validated by resolveAnimalStatus shared input schema',
        },
        {
          inputId: 'provider',
          name: 'Requirements Provider',
          description:
            'Optional custom RequirementsProvider (defaults to built-in provider with all seven species).',
          dataType: 'RequirementsProvider | undefined',
          unit: void 0,
          required: false,
          source: 'caller',
          validation: 'Must implement RequirementsProvider interface',
        },
      ],
      outputs: [
        {
          outputId: 'animal-status-result',
          name: 'Animal Status Result',
          description:
            'Resolved species, status ID, and parameters from the Animal Status resolver.',
          dataType: 'AnimalStatusResultSuccess',
          unit: void 0,
          origin: 'resolved',
          consumerStepId: 'NUTRIENT_REQUIREMENTS-02',
        },
      ],
      dataSources: [
        {
          category: 'canonical',
          sourceName: 'speciesResolverRegistry',
          sourcePath: 'packages/core/calc/animal-status/registry.ts',
          provider: 'SpeciesResolverRegistry',
          description: 'Registry of species resolvers; only Horse ships a built-in resolver.',
        },
        {
          category: 'canonical',
          sourceName: 'Horse status definitions',
          sourcePath: 'packages/core/calc/animal-status/horse/definitions.ts',
          provider: 'loadHorseStatusDefinitions',
          description: 'Authoritative Horse status definitions used by the Horse resolver.',
        },
      ],
      formulas: [],
      validationRules: [
        'Animal input must pass shared schema validation',
        'Species must have a registered resolver',
        'Minimum formulation age (4 months) must be met',
        'All required species parameters must be present',
      ],
      preconditions: [],
      successTransitions: ['NUTRIENT_REQUIREMENTS-02'],
      failureTransitions: [],
      relatedSteps: [],
      educationalExplanation:
        "Stage 1 of the workflow. Delegates to resolveAnimalStatus(). If this stage fails, the workflow returns with stage 'animalStatus' and does not proceed to nutrient lookup.",
    },
    {
      stepId: 'NUTRIENT_REQUIREMENTS-02',
      order: 2,
      title: 'Nutrient Requirements Lookup',
      description:
        'Look up nutrient requirements for the resolved species, status, and weight using the RequirementsProvider. Normalizes CP to kg and DE to Mcal/kg where applicable. Preserves original source values.',
      operationType: 'lookup',
      implementationRef: {
        package: '@vetwo/feed-core',
        module: 'calc/requirements/resolver.ts',
        filePath: 'packages/core/calc/requirements/resolver.ts',
        exportedName: 'nutrientRequirement',
        verified: true,
      },
      inputs: [
        {
          inputId: 'species',
          name: 'Species Identifier',
          description: 'Resolved species from Animal Status result.',
          dataType: 'string',
          unit: void 0,
          required: true,
          source: 'previous-step',
          validation: 'Must be a registered species',
        },
        {
          inputId: 'status',
          name: 'Status Identifier',
          description: 'Resolved status ID from Animal Status result.',
          dataType: 'string',
          unit: void 0,
          required: true,
          source: 'previous-step',
          validation: 'Must exist for the species at the given weight',
        },
        {
          inputId: 'weightKg',
          name: 'Animal Weight',
          description: 'Animal weight in kilograms (ignored for weightless species like rabbit).',
          dataType: 'number',
          unit: 'kg',
          required: true,
          source: 'caller',
          validation: 'Must be finite and > 0 for weight-based species',
        },
      ],
      outputs: [
        {
          outputId: 'requirements',
          name: 'Nutrient Requirements',
          description: 'Map of nutrient key to NutrientRequirementEntry with normalized units.',
          dataType: 'ReadonlyMap<string, NutrientRequirementEntry>',
          unit: void 0,
          origin: 'looked-up',
          consumerStepId: 'NUTRIENT_REQUIREMENTS-03',
        },
        {
          outputId: 'source',
          name: 'Source Metadata',
          description: 'Source format, species, weight key, file, and data version.',
          dataType: 'RequirementsSource',
          unit: void 0,
          origin: 'looked-up',
          consumerStepId: 'NUTRIENT_REQUIREMENTS-03',
        },
        {
          outputId: 'warnings',
          name: 'Warnings',
          description: 'Non-blocking warnings (e.g. no nutrients found).',
          dataType: 'ReadonlyArray<string>',
          unit: void 0,
          origin: 'generated',
          consumerStepId: 'NUTRIENT_REQUIREMENTS-03',
        },
      ],
      dataSources: [
        {
          category: 'canonical',
          sourceName: '@vetwo/feed-data-horse',
          sourcePath: 'packages/feed-data-horse/src/requirements.ts',
          provider: 'RequirementsProvider.register',
          datasetId: 'requirements',
          species: 'horse',
          description: 'Canonical Horse nutrient requirements from generated package.',
        },
        {
          category: 'canonical',
          sourceName: '@vetwo/feed-data-dairy',
          sourcePath: 'packages/feed-data-dairy/src/requirements.ts',
          provider: 'RequirementsProvider.register',
          datasetId: 'requirements',
          species: 'dairy',
          description: 'Canonical Dairy nutrient requirements from generated package.',
        },
        {
          category: 'canonical',
          sourceName: '@vetwo/feed-data-beef',
          sourcePath: 'packages/feed-data-beef/src/requirements.ts',
          provider: 'RequirementsProvider.register',
          datasetId: 'requirements',
          species: 'beef',
          description: 'Canonical Beef nutrient requirements from generated package.',
        },
        {
          category: 'canonical',
          sourceName: '@vetwo/feed-data-goat',
          sourcePath: 'packages/feed-data-goat/src/requirements.ts',
          provider: 'RequirementsProvider.register',
          datasetId: 'requirements',
          species: 'goat',
          description: 'Canonical Goat nutrient requirements from generated package.',
        },
        {
          category: 'canonical',
          sourceName: '@vetwo/feed-data-sheep',
          sourcePath: 'packages/feed-data-sheep/src/requirements.ts',
          provider: 'RequirementsProvider.register',
          datasetId: 'requirements',
          species: 'sheep',
          description: 'Canonical Sheep nutrient requirements from generated package.',
        },
        {
          category: 'canonical',
          sourceName: '@vetwo/feed-data-rabbit',
          sourcePath: 'packages/feed-data-rabbit/src/requirements.ts',
          provider: 'RequirementsProvider.register',
          datasetId: 'requirements',
          species: 'rabbit',
          description:
            'Canonical Rabbit nutrient requirements from generated package (weightless).',
        },
        {
          category: 'canonical',
          sourceName: '@vetwo/feed-data-poultry',
          sourcePath: 'packages/feed-data-poultry/src/requirements.ts',
          provider: 'RequirementsProvider.register',
          datasetId: 'requirements',
          species: 'poultry',
          description: 'Canonical Poultry nutrient requirements from generated package (empty).',
        },
      ],
      formulas: [],
      validationRules: [
        'Species must be registered in the provider',
        'Status must exist for the species at the given weight',
        'Weight must be valid for weight-based species',
        'Unit must be supported by @vetwo/units',
        'Nutritional basis must be valid (Rabbit DE Kcal is rejected)',
      ],
      preconditions: ['NUTRIENT_REQUIREMENTS-01 succeeded'],
      successTransitions: ['NUTRIENT_REQUIREMENTS-03'],
      failureTransitions: [],
      relatedSteps: [],
    },
    {
      stepId: 'NUTRIENT_REQUIREMENTS-03',
      order: 3,
      title: 'Result Construction',
      description:
        "Construct the combined success result with stage 'complete', or return a structured error with the failing stage ('animalStatus' or 'nutrientRequirements').",
      operationType: 'orchestration',
      implementationRef: {
        package: '@vetwo/feed-core',
        module: 'calc/requirements/workflow.ts',
        filePath: 'packages/core/calc/requirements/workflow.ts',
        exportedName: 'resolveNutrientRequirements',
        verified: true,
      },
      inputs: [
        {
          inputId: 'animal-status-result',
          name: 'Animal Status Result',
          description: 'Output from NUTRIENT_REQUIREMENTS-01.',
          dataType: 'AnimalStatusResultSuccess',
          unit: void 0,
          required: true,
          source: 'previous-step',
          validation: 'Must be a success result',
        },
        {
          inputId: 'requirements',
          name: 'Nutrient Requirements',
          description: 'Output from NUTRIENT_REQUIREMENTS-02.',
          dataType: 'ReadonlyMap<string, NutrientRequirementEntry>',
          unit: void 0,
          required: true,
          source: 'previous-step',
          validation: 'Must contain entries for the lookup',
        },
      ],
      outputs: [
        {
          outputId: 'workflow-result',
          name: 'Workflow Result',
          description: 'ResolveNutrientRequirementsOutput (success or error with stage info).',
          dataType: 'ResolveNutrientRequirementsOutput',
          unit: void 0,
          origin: 'constructed',
          consumerStepId: void 0,
        },
      ],
      dataSources: [],
      formulas: [],
      validationRules: [
        "If Animal Status failed, return error with stage 'animalStatus'",
        "If Nutrient Requirements lookup failed, return error with stage 'nutrientRequirements'",
        "If both succeeded, return success with stage 'complete'",
      ],
      preconditions: ['NUTRIENT_REQUIREMENTS-02 succeeded'],
      successTransitions: [],
      failureTransitions: [],
      relatedSteps: [],
      educationalExplanation:
        'Terminal step. Returns a discriminated union. The stage field tells callers which stage of the workflow produced the result or error.',
    },
  ],
};

// src/svg/index.ts
var DEFAULT_DEFINITIONS = [
  ANIMAL_STATUS_WORKFLOW,
  HORSE_DFI_WORKFLOW,
  NUTRIENT_REQUIREMENTS_WORKFLOW,
];
function generateAllDiagrams(options) {
  const {
    outputDir,
    generatePNG = true,
    pngScale = 2,
    definitions = DEFAULT_DEFINITIONS,
  } = options;
  const results = [];
  let allValid = true;
  for (const definition of definitions) {
    const { svgPath, pngPath, validation } = generateDiagram(definition, {
      outputDir,
      baseName: definition.workflowId,
      generatePNG,
      pngScale,
    });
    results.push({
      workflowId: definition.workflowId,
      name: definition.name,
      svgPath,
      pngPath,
      valid: validation.valid,
    });
    allValid = allValid && validation.valid;
  }
  return { results, allValid };
}
export {
  DESIGN_TOKENS,
  buildDiagramModel,
  generateAllDiagrams,
  generateDiagram,
  generateSvgStyleBlock,
  nodeTypeToCssClass,
  nodeTypeToStyle,
  renderPNG,
  renderSVG,
  writeSVG,
};
//# sourceMappingURL=index.js.map
