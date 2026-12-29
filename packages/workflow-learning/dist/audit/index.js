// src/audit/workflow-audit.ts
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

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

// src/educational/horse-dfi.ts
var HORSE_DFI_EDUCATIONAL = {
  workflowId: 'HORSE_DFI',
  title: 'Horse Daily Feed Intake',
  domain: 'consumption',
  introduction:
    "The Horse Daily Feed Intake (DFI) workflow calculates how much feed a horse should eat each day, expressed as a range in kilograms per day. It takes a resolved horse status, the horse's weight, and a consumption range (percentage of body weight) from the canonical horse consumption data, then applies a unit conversion and multiplication to produce the daily feed intake range.",
  learningObjectives: [
    'Explain what daily feed intake (DFI) means and why it matters.',
    'Describe how the consumption range is retrieved from horse consumption data.',
    'Explain how percentage values are converted to fractions using @vetwo/units.',
    'Calculate the low-end and high-end DFI from a consumption range and weight.',
    'Interpret the DFI result as a range in kg/day.',
  ],
  prerequisites: [
    'Understanding of percentages and their conversion to fractions.',
    'Basic multiplication and unit handling (kg, %).',
    'Familiarity with the concept of body-weight-relative feed intake.',
  ],
  overview:
    "The workflow has four steps: (1) validate that the species is horse, (2) look up the total consumption range for the resolved horse status from canonical consumption data, (3) calculate the DFI range from the consumption range and the horse's weight using a percentage-to-fraction conversion, and (4) construct and return the DFI result. The workflow does not resolve animal status itself \u2014 it expects a resolved status ID as input.",
  diagramReference: 'docs/diagrams/HORSE_DFI.svg',
  steps: [
    {
      stepId: 'HORSE_DFI-01',
      stepNumber: 1,
      title: 'Validate species',
      learningObjective:
        'Understand why species validation is the first step and what happens when it fails.',
      purpose:
        'Confirm that the caller is requesting a horse DFI calculation. The DFI workflow is horse-specific and cannot be applied to other species.',
      whyNecessary:
        'DFI calculations are species-specific. Different species have different metabolism, digestive systems, and feed intake patterns. Running a horse DFI formula on a non-horse would produce scientifically invalid results.',
      inputs: [
        {
          inputId: 'species',
          name: 'Species Identifier',
          meaning: 'The species of the animal for which DFI is being calculated.',
          expectedType: 'string',
          required: true,
          source: 'user',
          validation: "Must equal 'horse'",
          usage:
            "Compared against the literal string 'horse'. If it does not match, the workflow rejects with UNSUPPORTED_SPECIES and stops.",
        },
      ],
      inputOrigins: ['Provided directly by the caller as a function argument.'],
      logicalExplanation:
        "The workflow receives a species string from the caller and checks whether it exactly equals 'horse'. This is a gatekeeping step: all subsequent steps assume horse-specific data and formulas. If the species is not 'horse', the workflow returns an error immediately without accessing any consumption data or performing calculations.",
      validationRules: ["species must equal 'horse'"],
      failureConditions: [
        "Species is not 'horse' \u2192 UNSUPPORTED_SPECIES error, workflow stops.",
      ],
      commonMistakes: [
        'Assuming the workflow works for all species \u2014 it is horse-only.',
        'Passing species as a number or object instead of a string.',
      ],
      relationshipWithNextStep:
        "If validation passes, the species value 'horse' is passed to HORSE_DFI-02 to look up horse-specific consumption data.",
      completeness: 'complete',
      missingFields: [],
    },
    {
      stepId: 'HORSE_DFI-02',
      stepNumber: 2,
      title: 'Resolve consumption range',
      learningObjective:
        'Understand how consumption data is retrieved from canonical sources and what the total range represents.',
      purpose:
        'Look up the total consumption range (percentage of body weight) for the resolved horse status from the canonical horse consumption dataset.',
      whyNecessary:
        'The DFI calculation needs to know what percentage of body weight a horse of a given status typically eats. This percentage comes from authoritative consumption data, not from the caller.',
      inputs: [
        {
          inputId: 'species',
          name: 'Species Identifier',
          meaning: 'Confirmed species from HORSE_DFI-01.',
          expectedType: 'string',
          required: true,
          source: 'previous-step',
          validation: "Must equal 'horse'",
          usage: 'Confirms the lookup is for horse data.',
        },
        {
          inputId: 'status',
          name: 'Resolved Status ID',
          meaning:
            'The horse status identifier resolved by resolveAnimalStatus() (a separate workflow called by the caller before this one).',
          expectedType: 'string',
          required: true,
          source: 'user',
          validation: 'Must exist in Horse consumption data',
          usage:
            'Used as the key to look up the consumption range in the canonical horse consumption dataset.',
        },
      ],
      inputOrigins: [
        'species: output from HORSE_DFI-01.',
        'status: provided by the caller (resolved externally by resolveAnimalStatus()).',
      ],
      logicalExplanation:
        "The workflow looks up the resolved status ID in the canonical horse consumption dataset (data/horse/consumption.json). It retrieves the 'total' consumption range \u2014 a low and high percentage of body weight. The 'forage' and 'concentrate' ranges are intentionally ignored; only the total range is used for DFI. If the status ID is not found in the dataset, the workflow rejects with HORSE_STATUS_NOT_FOUND.",
      dataSource: {
        category: 'canonical',
        sourceName: 'data/horse/consumption.json',
        sourcePath: 'data/horse/consumption.json',
        fields: ['statusId', 'total', 'unit'],
        description: 'Canonical Horse consumption dataset (37 statuses).',
      },
      retrievalExplanation:
        "The status ID is used as a key into the consumption dataset. For example, the status 'adult_average' maps to a total range of [1.5, 2] percent. The lookup returns both endpoints of the range as a { lowEnd, highEnd, unit: '%' } structure.",
      validationRules: [
        "Species must be 'horse' (UNSUPPORTED_SPECIES).",
        'Status must exist in provider data (HORSE_STATUS_NOT_FOUND).',
        'Range must be well-formed (two finite non-negative numbers, low \u2264 high).',
      ],
      failureConditions: [
        'Status not found in consumption data \u2192 HORSE_STATUS_NOT_FOUND error.',
        'Range malformed \u2192 INVALID_CONSUMPTION_RANGE error.',
      ],
      commonMistakes: [
        "Confusing 'total' with 'forage' or 'concentrate' \u2014 only total is used.",
        'Assuming the status ID can be any string \u2014 it must match a dataset key.',
      ],
      outputInterpretation:
        'The consumption range is a low-to-high percentage of body weight (e.g. 1.5\u20132% means the horse eats 1.5% to 2% of its body weight daily).',
      relationshipWithNextStep:
        "The consumption range and its unit ('%') are passed to HORSE_DFI-03 for the DFI calculation.",
      completeness: 'complete',
      missingFields: [],
    },
    {
      stepId: 'HORSE_DFI-03',
      stepNumber: 3,
      title: 'Calculate daily feed intake',
      learningObjective:
        'Understand how percentage values are converted to fractions and how the DFI range is calculated from consumption and weight.',
      purpose:
        "Calculate the daily feed intake range in kg/day from the consumption range and the horse's actual weight.",
      whyNecessary:
        "The consumption range is a percentage of body weight. To get the actual feed amount in kilograms, the percentage must be converted to a fraction and multiplied by the horse's weight.",
      inputs: [
        {
          inputId: 'consumption-range',
          name: 'Consumption Range',
          meaning: "Total consumption range { lowEnd, highEnd, unit: '%' } from HORSE_DFI-02.",
          expectedType: 'ConsumptionRange',
          unit: '%',
          required: true,
          source: 'previous-step',
          validation: "Endpoints finite, non-negative, low \u2264 high, unit '%'",
          usage:
            'Each endpoint is converted from percentage to fraction, then multiplied by the weight to produce the DFI range in kg/day.',
        },
        {
          inputId: 'weightKg',
          name: 'Animal Weight',
          meaning: "The horse's actual weight in kilograms.",
          expectedType: 'number',
          unit: 'kg',
          required: true,
          source: 'user',
          validation: 'Must be finite and > 0',
          usage:
            'Multiplied by each consumption fraction endpoint to produce the low-end and high-end DFI in kg/day.',
        },
      ],
      inputOrigins: [
        'consumption-range: output from HORSE_DFI-02.',
        'weightKg: provided directly by the caller as a function argument.',
      ],
      logicalExplanation:
        "The workflow applies the DFI formula to both endpoints of the consumption range. Each percentage endpoint is converted to a fraction (divided by 100) using @vetwo/units '%' unit handling (toBaseFactor 0.01), then multiplied by the weight. This preserves the range as a low-to-high pair in kg/day.",
      formula: {
        formulaId: 'HORSE_DFI-FORMULA-01',
        name: 'Daily Feed Intake Formula',
        purpose:
          'Convert a consumption percentage of body weight into a daily feed intake mass in kg/day.',
        expression: 'DFI = (consumption / 100) \xD7 weight',
        symbols: [
          {
            name: 'DFI',
            meaning: 'Daily feed intake',
            unit: 'kg/day',
          },
          {
            name: 'consumption',
            meaning: 'Consumption percentage of body weight',
            unit: '%',
          },
          {
            name: 'weight',
            meaning: 'Animal weight',
            unit: 'kg',
          },
        ],
        inputValues: [
          {
            symbol: 'consumption',
            value: '1.5\u20132 (example, % of body weight)',
            source: 'Example from canonical adult_average status total range',
          },
          {
            symbol: 'weight',
            value: '400 (example, kg)',
            source: 'Synthetic example value \u2014 not from runtime execution',
          },
        ],
        substitution:
          'DFI_low = (1.5 / 100) \xD7 400 = 6 kg/day\nDFI_high = (2.0 / 100) \xD7 400 = 8 kg/day',
        intermediateResults: [
          {
            step: 'Convert low end',
            expression: '1.5% \u2192 0.015',
            result: '0.015',
            unit: 'fraction',
          },
          {
            step: 'Convert high end',
            expression: '2.0% \u2192 0.020',
            result: '0.020',
            unit: 'fraction',
          },
          {
            step: 'Calculate low-end DFI',
            expression: '0.015 \xD7 400 kg',
            result: '6',
            unit: 'kg/day',
          },
          {
            step: 'Calculate high-end DFI',
            expression: '0.020 \xD7 400 kg',
            result: '8',
            unit: 'kg/day',
          },
        ],
        finalResult: '6\u20138',
        finalUnit: 'kg/day',
        interpretation:
          'A 400 kg horse with adult_average status eats between 6 and 8 kg of feed per day. The result is a range because the consumption data provides a low-to-high range, not a single value.',
        precision:
          "Full precision preserved; no rounding applied. The division by 100 is performed through @vetwo/units '%' unit (toBaseFactor 0.01).",
        ranges: ['1.5\u20132% consumption', '6\u20138 kg/day DFI (example)'],
      },
      validationRules: [
        'Weight must be finite and > 0 (INVALID_CONSUMPTION_WEIGHT).',
        'Range endpoints must be finite and non-negative (INVALID_CONSUMPTION_RANGE).',
        'Low end must not exceed high end (INVALID_CONSUMPTION_RANGE).',
        "Range unit must be '%' (INVALID_CONSUMPTION_RANGE).",
      ],
      failureConditions: [
        'Weight \u2264 0 or non-finite \u2192 INVALID_CONSUMPTION_WEIGHT error.',
        'Range endpoints invalid \u2192 INVALID_CONSUMPTION_RANGE error.',
      ],
      commonMistakes: [
        'Forgetting to convert percentage to fraction before multiplying.',
        'Treating the range as a single average value instead of low-to-high.',
        'Assuming the example weight (400 kg) is a required or default value.',
      ],
      outputInterpretation:
        'The DFI result is a range in kg/day, representing the minimum and maximum daily feed intake for the horse at the given status and weight.',
      relationshipWithNextStep:
        'The DFI calculation result is passed to HORSE_DFI-04 to construct the final DFI result object.',
      completeness: 'complete',
      missingFields: [],
    },
    {
      stepId: 'HORSE_DFI-04',
      stepNumber: 4,
      title: 'Return DFI result',
      learningObjective:
        'Understand how the final DFI result is structured and returned to the caller.',
      purpose:
        'Construct and return the DailyFeedIntakeResult with all relevant information: species, status ID, weight, consumption range, and DFI range.',
      whyNecessary:
        'The caller needs a structured result that includes not just the DFI range but also the context (species, status, weight, consumption range) needed to interpret and use the result downstream.',
      inputs: [
        {
          inputId: 'species',
          name: 'Species Identifier',
          meaning: 'Original caller input.',
          expectedType: 'string',
          unit: void 0,
          required: true,
          source: 'user',
          validation: "Equals 'horse'",
          usage: 'Included in the result for caller reference.',
        },
        {
          inputId: 'status',
          name: 'Resolved Status ID',
          meaning: 'Original caller input (resolved externally).',
          expectedType: 'string',
          unit: void 0,
          required: true,
          source: 'user',
          validation: 'Non-empty string',
          usage: 'Included in the result for caller reference.',
        },
        {
          inputId: 'weightKg',
          name: 'Animal Weight',
          meaning: 'Original caller input.',
          expectedType: 'number',
          unit: 'kg',
          required: true,
          source: 'user',
          validation: 'Finite and > 0',
          usage: 'Included in the result for caller reference.',
        },
        {
          inputId: 'consumption-range',
          name: 'Consumption Range',
          meaning: 'Output from HORSE_DFI-02.',
          expectedType: 'ConsumptionRange',
          unit: '%',
          required: true,
          source: 'previous-step',
          validation: 'Valid range',
          usage: 'Included in the result for caller reference.',
        },
        {
          inputId: 'dfi-calculation',
          name: 'DFI Calculation',
          meaning: 'Output from HORSE_DFI-03.',
          expectedType: 'DailyFeedIntakeCalculation',
          unit: 'kg/day',
          required: true,
          source: 'previous-step',
          validation: 'Valid calculation',
          usage: 'The daily feed intake range in kg/day.',
        },
      ],
      inputOrigins: [
        'species, status, weightKg: original caller inputs.',
        'consumption-range: output from HORSE_DFI-02.',
        'dfi-calculation: output from HORSE_DFI-03.',
      ],
      logicalExplanation:
        'The workflow constructs a DailyFeedIntakeResult object containing the species, status ID, weight, consumption range, and DFI range. The result is Object.freeze()d to prevent mutation. Errors from HORSE_DFI-02 or HORSE_DFI-03 propagate with their original error codes.',
      validationRules: [
        'Result is Object.freeze()d.',
        'Errors from HORSE_DFI-02/HORSE_DFI-03 propagate with original codes.',
      ],
      failureConditions: ['Errors from previous steps propagate unchanged.'],
      commonMistakes: [
        'Assuming this step recalculates DFI \u2014 it only assembles the result.',
        'Expecting this step to resolve animal status \u2014 it does not.',
      ],
      outputInterpretation:
        "The final DailyFeedIntakeResult contains all information needed to interpret the DFI: the horse's species, status, weight, the consumption range used, and the calculated DFI range in kg/day.",
      relationshipWithNextStep:
        'Terminal step \u2014 no next step. The result is returned to the caller.',
      completeness: 'complete',
      missingFields: [],
    },
  ],
  summary:
    "The Horse Daily Feed Intake workflow takes a resolved horse status, the horse's weight, and looks up the consumption range from canonical data. It converts the consumption percentage to a fraction, multiplies by weight, and returns the DFI range in kg/day. The result is a range because consumption data provides low-to-high endpoints.",
  glossary: [
    {
      term: 'DFI',
      definition: 'Daily Feed Intake \u2014 the amount of feed an animal eats per day, in kg/day.',
    },
    {
      term: 'Consumption range',
      definition:
        'A low-to-high percentage of body weight that an animal of a given status typically eats.',
    },
    {
      term: 'Resolved status ID',
      definition:
        'A status identifier resolved by resolveAnimalStatus() from the Animal Status workflow.',
    },
    {
      term: 'toBaseFactor',
      definition:
        "@vetwo/units conversion factor; for '%', 0.01 converts percentage points to a fraction.",
    },
  ],
  relatedWorkflows: ['ANIMAL_STATUS'],
  references: [
    'data/horse/consumption.json \u2014 Canonical horse consumption dataset.',
    '@vetwo/units \u2014 Unit handling library for percentage-to-fraction conversion.',
  ],
  completeness: 'complete',
  missingFields: [],
};

// src/educational/animal-status.ts
var ANIMAL_STATUS_EDUCATIONAL = {
  workflowId: 'ANIMAL_STATUS',
  title: 'Animal Status Resolution',
  domain: 'animal-status',
  introduction:
    "The Animal Status Resolution workflow determines a standardized feed-formulation status for an animal. It validates the animal's input, enforces a minimum formulation age, looks up the species resolver, loads authoritative status definitions, delegates to the species-specific resolver, and verifies the result. The workflow is species-agnostic in its core pipeline but delegates species-specific calculations to registered resolvers.",
  learningObjectives: [
    'Explain why animal status resolution is required before feed formulation.',
    'Describe the species-agnostic validation pipeline.',
    'Explain the minimum formulation age rule and its rationale.',
    'Describe how species resolvers are registered and looked up.',
    'Understand how the final standardized status result is produced.',
  ],
  prerequisites: [
    'Understanding of animal attributes: species, age, sex, weight, season.',
    'Familiarity with the concept of feed formulation status (e.g. growing, adult, senior).',
    'Basic understanding of validation pipelines and error handling.',
  ],
  overview:
    'The workflow has seven steps: (1) validate the generic input structure, (2) validate six-field contract fields if present, (3) look up the species resolver in the registry, (4) enforce the minimum formulation age of 4 months, (5) load authoritative status definitions, (6) delegate to the species resolver to calculate the status ID, and (7) verify the status and return the result. Only Horse has a built-in resolver; other species reject with UNREGISTERED_SPECIES.',
  diagramReference: 'docs/diagrams/ANIMAL_STATUS.svg',
  steps: [
    {
      stepId: 'ANIMAL_STATUS-01',
      stepNumber: 1,
      title: 'Validate generic input structure',
      learningObjective:
        'Understand what input the Animal Status workflow accepts and how it is validated.',
      purpose:
        'Validate the incoming AnimalStatusInput against the shared Zod schema (species, season, weightKg).',
      whyNecessary:
        'All downstream steps depend on well-formed input. Validating at the entry point fails fast with INVALID_PARAMETERS instead of propagating malformed data through the pipeline.',
      inputs: [
        {
          inputId: 'animal-input',
          name: 'Animal Status Input',
          meaning:
            'Raw animal data including species, season, weightKg, and species-specific parameters.',
          expectedType: 'AnimalStatusInput',
          required: true,
          source: 'user',
          validation:
            "SharedInputSchema (Zod): species non-empty string, season 'summer' or 'winter', weightKg finite > 0",
          usage: 'Validated against the Zod schema; if invalid, rejected with INVALID_PARAMETERS.',
        },
      ],
      inputOrigins: ['Provided directly by the caller as a function argument.'],
      logicalExplanation:
        "The workflow receives an AnimalStatusInput object and validates it against SharedInputSchema using Zod. This schema checks that species is a non-empty string, season is 'summer' or 'winter', and weightKg is a finite number greater than zero. Species-specific parameters are passed through without validation at this stage \u2014 they are validated later by the species resolver.",
      validationRules: [
        'species must be a non-empty string',
        "season must be 'summer' or 'winter'",
        'weightKg must be a finite number greater than zero',
      ],
      failureConditions: ['Malformed input \u2192 INVALID_PARAMETERS error, workflow stops.'],
      commonMistakes: [
        'Passing weightKg as a string instead of a number.',
        "Using an invalid season value (e.g. 'spring' instead of 'summer'/'winter').",
      ],
      relationshipWithNextStep:
        'Validated input is passed to ANIMAL_STATUS-02 for six-field contract validation.',
      completeness: 'complete',
      missingFields: [],
    },
    {
      stepId: 'ANIMAL_STATUS-02',
      stepNumber: 2,
      title: 'Validate six-field contract fields',
      learningObjective:
        'Understand the optional six-field user contract (age, sex, working) and how it is validated.',
      purpose:
        "When the six-field user contract is used (age, sex, working are present), validate age as a non-negative finite number, sex as 'male' or 'female', and working as boolean.",
      whyNecessary:
        'The six-field contract is an optional, simplified input format. When used, its fields must be validated before being passed to the species resolver to prevent invalid parameter values.',
      inputs: [
        {
          inputId: 'validated-input',
          name: 'Validated Animal Input',
          meaning: 'Output from ANIMAL_STATUS-01 that passed generic schema validation.',
          expectedType: 'AnimalStatusInput',
          required: true,
          source: 'previous-step',
          validation: 'Six-field contract validation',
          usage: 'Age, sex, and working fields are validated if present.',
        },
      ],
      inputOrigins: ['Output from ANIMAL_STATUS-01.'],
      logicalExplanation:
        "If the six-field contract fields (age, sex, working) are present in the input, they are validated: age must be a non-negative finite number, sex must be 'male' or 'female', and working must be boolean. Missing fields are acceptable \u2014 only present fields are validated.",
      validationRules: [
        'age must be non-negative finite number when present',
        "sex must be 'male' or 'female' when present",
        'working must be boolean when present',
      ],
      failureConditions: ['Invalid six-field field \u2192 validation error, workflow stops.'],
      commonMistakes: [
        'Assuming all six fields are required \u2014 they are optional.',
        'Passing age as a negative number.',
      ],
      relationshipWithNextStep:
        'Species-specific parameters (including age, sex, working) are passed to ANIMAL_STATUS-03 for species resolver lookup.',
      completeness: 'complete',
      missingFields: [],
    },
    {
      stepId: 'ANIMAL_STATUS-03',
      stepNumber: 3,
      title: 'Lookup species registration',
      learningObjective:
        'Understand how species resolvers are registered and looked up, and why unregistered species are rejected.',
      purpose:
        'Look up the species resolver in the SpeciesResolverRegistry. Reject with UNREGISTERED_SPECIES if no resolver is registered.',
      whyNecessary:
        'Each species has its own resolver with species-specific logic. The workflow must find the correct resolver before it can calculate the status. Unregistered species cannot be processed.',
      inputs: [
        {
          inputId: 'species',
          name: 'Species Identifier',
          meaning: 'Species string from the validated input.',
          expectedType: 'string',
          required: true,
          source: 'user',
          validation: 'Must match a registered species',
          usage: 'Used as the key to look up the species resolver in the registry.',
        },
      ],
      inputOrigins: ['Extracted from the validated input (output from ANIMAL_STATUS-01).'],
      logicalExplanation:
        'The workflow looks up the species in the SpeciesResolverRegistry. The registry maps species names to resolver configurations. Horse is registered explicitly via registerHorseResolver(). If the species is not registered, the workflow rejects with UNREGISTERED_SPECIES.',
      dataSource: {
        category: 'canonical',
        sourceName: 'speciesResolverRegistry',
        sourcePath: 'packages/core/calc/animal-status/registry.ts',
        fields: ['species', 'resolverConfig'],
        description:
          'Registry of species resolvers; Horse is registered explicitly via registerHorseResolver(). The provider is SpeciesResolverRegistry.',
      },
      retrievalExplanation:
        "The species string is used as a key into the registry. For 'horse', the lookup returns the HorseResolverConfig with its parameterSchema, loadDefinitions, and resolveStatusId method.",
      validationRules: ['Species must have a registered resolver'],
      failureConditions: ['Species not in registry \u2192 UNREGISTERED_SPECIES error.'],
      commonMistakes: [
        'Assuming all species are supported \u2014 only Horse has a built-in resolver.',
        'Passing a misspelled species name.',
      ],
      relationshipWithNextStep:
        'The resolver is passed to ANIMAL_STATUS-04 (age enforcement) and ANIMAL_STATUS-05 (load definitions).',
      completeness: 'complete',
      missingFields: [],
    },
    {
      stepId: 'ANIMAL_STATUS-04',
      stepNumber: 4,
      title: 'Enforce minimum formulation age',
      learningObjective:
        'Understand the 4-month minimum formulation age rule and why age is never rounded.',
      purpose:
        'Reject animals younger than 4 months (AGE_BELOW_FORMULATION_MINIMUM) before any species-specific resolver hook runs. Age is never rounded.',
      whyNecessary:
        'Feed formulation for animals below 4 months may not be scientifically valid. The minimum age protects against formulating rations for animals too young for the standard status categories.',
      inputs: [
        {
          inputId: 'ageInMonths',
          name: 'Age in Months',
          meaning: 'Animal age extracted from species-specific parameters.',
          expectedType: 'number | undefined',
          unit: 'months',
          required: false,
          source: 'previous-step',
          validation: 'Must be >= 4 if present and numeric',
          usage: 'Compared against the threshold of 4 months.',
        },
      ],
      inputOrigins: ['Extracted from species parameters (output from ANIMAL_STATUS-02).'],
      logicalExplanation:
        "The workflow extracts the animal's age in months from the species parameters. If age is present and less than 4 months, the workflow rejects with AGE_BELOW_FORMULATION_MINIMUM. Age exactly 4 months is accepted. Age is never rounded or modified \u2014 the raw value is used.",
      validationRules: [
        'ageInMonths < 4 \u2192 reject with AGE_BELOW_FORMULATION_MINIMUM',
        'age exactly 4 \u2192 accepted',
        'Age is never rounded or modified',
      ],
      failureConditions: ['Age < 4 months \u2192 AGE_BELOW_FORMULATION_MINIMUM error.'],
      commonMistakes: [
        'Assuming age is rounded up to 4 months \u2014 it is not.',
        'Assuming animals under 4 months get a default status \u2014 they are rejected.',
      ],
      relationshipWithNextStep:
        'If age passes, the workflow proceeds to ANIMAL_STATUS-05 to load authoritative status definitions.',
      completeness: 'complete',
      missingFields: [],
    },
    {
      stepId: 'ANIMAL_STATUS-05',
      stepNumber: 5,
      title: 'Load authoritative definitions',
      learningObjective:
        'Understand where authoritative status definitions come from and how they are loaded.',
      purpose:
        "Load the species-specific authoritative status definitions via the resolver's loadDefinitions() method. Reject if definitions are missing or malformed.",
      whyNecessary:
        "The workflow needs to know all valid status IDs for the species to verify the resolver's output later. Authoritative definitions are the source of truth for valid statuses.",
      inputs: [
        {
          inputId: 'resolver',
          name: 'Species Resolver',
          meaning: 'Registered species resolver from ANIMAL_STATUS-03.',
          expectedType: 'SpeciesResolverConfig',
          required: true,
          source: 'previous-step',
          validation: 'Must have loadDefinitions method',
          usage: 'Called to load the species-specific status definitions.',
        },
      ],
      inputOrigins: ['Output from ANIMAL_STATUS-03 (species resolver lookup).'],
      logicalExplanation:
        "The workflow calls the resolver's loadDefinitions() method to retrieve a flat map of status ID \u2192 definition for the species. For Horse, this returns 37 status IDs. The definitions must be a non-empty object where each status ID maps to a definition.",
      dataSource: {
        category: 'canonical',
        sourceName: 'Horse status definitions',
        sourcePath: 'packages/core/calc/animal-status/horse/definitions.ts',
        fields: ['statusId', 'definition'],
        datasetId: 'HORSE_STATUS_IDS',
        description:
          'Authoritative Horse status definitions (37 status IDs). The provider is loadHorseStatusDefinitions.',
      },
      retrievalExplanation:
        "The resolver's loadDefinitions() method returns all valid status IDs for the species. These are stored and used in ANIMAL_STATUS-07 to verify the resolver's output.",
      validationRules: [
        'Definitions must be a non-empty object',
        'Each status ID must map to a definition',
      ],
      failureConditions: ['Definitions missing or malformed \u2192 validation error.'],
      commonMistakes: [
        'Assuming definitions are loaded from a database \u2014 they are hardcoded in the resolver.',
        'Assuming all species share the same status IDs \u2014 each species has its own.',
      ],
      relationshipWithNextStep:
        'Definitions are passed to ANIMAL_STATUS-07 for status verification.',
      completeness: 'complete',
      missingFields: [],
    },
    {
      stepId: 'ANIMAL_STATUS-06',
      stepNumber: 6,
      title: 'Delegate to species resolver',
      learningObjective:
        'Understand how species-specific parameters are validated and how the status ID is calculated.',
      purpose:
        "Validate species-specific parameters against the resolver's Zod schema, then call resolveStatusId() to calculate the status ID.",
      whyNecessary:
        'Each species has unique parameters and calculation logic. The resolver encapsulates this species-specific behavior behind a common interface.',
      inputs: [
        {
          inputId: 'species-params',
          name: 'Species Parameters',
          meaning: 'Extracted species-specific parameters (age, sex, working, etc.).',
          expectedType: 'Record<string, unknown>',
          required: true,
          source: 'previous-step',
          validation: 'Must pass resolver parameterSchema',
          usage: "Validated against the resolver's Zod schema, then passed to resolveStatusId().",
        },
      ],
      inputOrigins: ['Output from ANIMAL_STATUS-02 (six-field contract validation).'],
      logicalExplanation:
        "The workflow validates the species-specific parameters against the resolver's Zod parameterSchema. If valid, it calls the resolver's resolveStatusId() method to calculate the status ID. For Horse, this uses age, sex, working, weight, season, and species to determine the appropriate status (e.g. growing, adult, senior).",
      validationRules: [
        'All required parameters must be present',
        "Parameters must pass the resolver's Zod schema",
        'Calculated status ID must exist in authoritative definitions',
      ],
      failureConditions: [
        'Parameters fail Zod schema \u2192 validation error.',
        'Calculated status ID not in definitions \u2192 INVALID_STATUS_RESULT.',
      ],
      commonMistakes: [
        'Assuming all species use the same parameters \u2014 each species has its own schema.',
        'Expecting the workflow to calculate the status itself \u2014 it delegates to the resolver.',
      ],
      relationshipWithNextStep:
        'The calculated status ID and optional metadata are passed to ANIMAL_STATUS-07 for verification.',
      completeness: 'complete',
      missingFields: [],
    },
    {
      stepId: 'ANIMAL_STATUS-07',
      stepNumber: 7,
      title: 'Verify status and return result',
      learningObjective:
        'Understand how the calculated status is verified and how the final result is structured.',
      purpose:
        'Verify the calculated status ID exists in authoritative definitions and return a standardized success or error result.',
      whyNecessary:
        "The resolver's output must be validated against the authoritative definitions before being returned. This ensures the status ID is legitimate for the species.",
      inputs: [
        {
          inputId: 'status-id',
          name: 'Resolved Status ID',
          meaning: 'Calculated status identifier from the species resolver.',
          expectedType: 'string',
          required: true,
          source: 'previous-step',
          validation: 'Must exist in authoritative definitions',
          usage: 'Checked against the definitions loaded in ANIMAL_STATUS-05.',
        },
        {
          inputId: 'definitions',
          name: 'Authoritative Definitions',
          meaning: 'Flat map of status ID \u2192 definition from ANIMAL_STATUS-05.',
          expectedType: 'Record<string, unknown>',
          required: true,
          source: 'previous-step',
          validation: 'Must contain the status ID',
          usage: 'Used to verify the status ID exists.',
        },
      ],
      inputOrigins: [
        'status-id: output from ANIMAL_STATUS-06.',
        'definitions: output from ANIMAL_STATUS-05.',
      ],
      logicalExplanation:
        'The workflow checks that the calculated status ID exists in the authoritative definitions loaded in ANIMAL_STATUS-05. If it exists, the workflow returns a standardized success result with the status ID. If not, it returns an error result with INVALID_STATUS_RESULT.',
      validationRules: [
        'Status ID must exist in definitions (INVALID_STATUS_RESULT if not)',
        'Return AnimalStatusResultSuccess or AnimalStatusResultError',
      ],
      failureConditions: ['Status ID not in definitions \u2192 INVALID_STATUS_RESULT error.'],
      commonMistakes: [
        'Assuming any status ID from the resolver is valid \u2014 it must be verified.',
        'Expecting a plain string result \u2014 the result is a discriminated union.',
      ],
      outputInterpretation:
        'The result is a standardized AnimalStatusResult \u2014 either success (with status ID) or error (with error code). Callers inspect the success flag to decide whether to proceed.',
      relationshipWithNextStep:
        'Terminal step \u2014 result is returned to the caller. Downstream workflows (e.g. Nutrient Requirements) use the resolved status ID.',
      completeness: 'complete',
      missingFields: [],
    },
  ],
  summary:
    'The Animal Status Resolution workflow validates animal input, enforces a 4-month minimum formulation age, looks up the species resolver, loads authoritative definitions, delegates to the species resolver, and returns a standardized status result. Only Horse has a built-in resolver.',
  glossary: [
    {
      term: 'Animal Status',
      definition:
        'A standardized feed-formulation status for an animal (e.g. growing, adult, senior).',
    },
    {
      term: 'Species Resolver',
      definition: 'A species-specific component that calculates status IDs from animal parameters.',
    },
    {
      term: 'Minimum Formulation Age',
      definition: 'The minimum age (4 months) below which feed formulation is not performed.',
    },
    {
      term: 'Authoritative Definitions',
      definition: 'The source of truth for valid status IDs for a species.',
    },
  ],
  relatedWorkflows: ['NUTRIENT_REQUIREMENTS'],
  references: [
    'packages/core/calc/animal-status/engine.ts \u2014 resolveAnimalStatus implementation.',
    'packages/core/calc/animal-status/registry.ts \u2014 SpeciesResolverRegistry.',
  ],
  completeness: 'complete',
  missingFields: [],
};

// src/educational/nutrient-requirements.ts
var NUTRIENT_REQUIREMENTS_EDUCATIONAL = {
  workflowId: 'NUTRIENT_REQUIREMENTS',
  title: 'Nutrient Requirements Resolution',
  domain: 'nutrient-requirements',
  introduction:
    "The Nutrient Requirements Resolution workflow determines an animal's nutritional requirements. It resolves the animal's status (via the Animal Status workflow), looks up nutrient requirements for the species, status, and weight, and returns a combined result. The workflow supports all seven project species: horse, dairy, beef, goat, sheep, rabbit, and poultry.",
  learningObjectives: [
    'Explain how nutrient requirements are resolved for different species.',
    'Describe the relationship between Animal Status and Nutrient Requirements workflows.',
    'Understand how CP (crude protein) is normalized to kg and DE (digestible energy) to Mcal/kg.',
    'Describe how requirements data is retrieved and structured.',
    'Understand what happens when data is missing or incompatible.',
  ],
  prerequisites: [
    'Understanding of animal nutritional requirements (protein, energy).',
    'Familiarity with units: kg, Mcal, %, and unit conversion.',
    'Understanding of the Animal Status Resolution workflow output.',
  ],
  overview:
    'The workflow has three steps: (1) Animal Status Resolution \u2014 delegates to resolveAnimalStatus() to get the resolved status, (2) Nutrient Requirements Lookup \u2014 looks up requirements for the species, status, and weight using the RequirementsProvider, normalizing CP to kg and DE to Mcal/kg where applicable, and (3) Result Construction \u2014 constructs the combined result or returns a structured error with the failing stage.',
  diagramReference: 'docs/diagrams/NUTRIENT_REQUIREMENTS.svg',
  steps: [
    {
      stepId: 'NUTRIENT_REQUIREMENTS-01',
      stepNumber: 1,
      title: 'Animal Status Resolution',
      learningObjective:
        'Understand how animal status resolution fits into the nutrient requirements workflow.',
      purpose:
        'Validate animal input and resolve the species-specific status using the registered species resolver. If this stage fails, the nutrient requirements stage is not called.',
      whyNecessary:
        "Nutrient requirements are species- and status-specific. The workflow must resolve the animal's status before it can look up the correct requirements data.",
      inputs: [
        {
          inputId: 'animal-input',
          name: 'Animal Status Input',
          meaning: 'AnimalStatusInput (species, season, weightKg, plus species-specific params).',
          expectedType: 'AnimalStatusInput',
          required: true,
          source: 'user',
          validation: 'Validated by resolveAnimalStatus shared input schema',
          usage: "Passed to resolveAnimalStatus() to resolve the animal's status.",
        },
        {
          inputId: 'provider',
          name: 'Requirements Provider',
          meaning:
            'Optional custom RequirementsProvider (defaults to built-in provider with all seven species).',
          expectedType: 'RequirementsProvider | undefined',
          required: false,
          source: 'user',
          validation: 'Must implement RequirementsProvider interface',
          usage: 'Used to look up nutrient requirements in step 02.',
        },
      ],
      inputOrigins: [
        'animal-input: provided directly by the caller.',
        'provider: optional caller input; defaults to built-in provider.',
      ],
      logicalExplanation:
        'The workflow delegates to resolveAnimalStatus() from the Animal Status workflow. If animal status resolution fails (e.g. invalid input, unregistered species, age below 4 months), the nutrient requirements stage is not called and the error is propagated. If successful, the resolved status ID and species are used for the requirements lookup.',
      dataSource: {
        category: 'canonical',
        sourceName: 'Animal Status Resolution (ANIMAL_STATUS workflow)',
        sourcePath: 'packages/core/calc/animal-status/engine.ts',
        fields: ['species', 'statusId'],
        description:
          'Species-agnostic status resolution pipeline. The provider is resolveAnimalStatus.',
      },
      retrievalExplanation:
        "resolveAnimalStatus() is called with the animal input. It returns a resolved status ID (e.g. 'adult_average' for horse) which is used as a lookup key in the next step.",
      validationRules: [
        'Animal input must be valid (validated by resolveAnimalStatus).',
        'Species must have a registered resolver.',
      ],
      failureConditions: [
        'Animal status resolution fails \u2192 error propagated, nutrient requirements not called.',
      ],
      commonMistakes: [
        'Assuming nutrient requirements can be looked up without resolving status first.',
        'Expecting all species to have the same status logic.',
      ],
      outputInterpretation:
        'The animal status result contains the resolved status ID, species, and other context needed for the requirements lookup.',
      relationshipWithNextStep:
        'The resolved status and species are passed to NUTRIENT_REQUIREMENTS-02 for nutrient requirements lookup.',
      completeness: 'complete',
      missingFields: [],
    },
    {
      stepId: 'NUTRIENT_REQUIREMENTS-02',
      stepNumber: 2,
      title: 'Nutrient Requirements Lookup',
      learningObjective:
        'Understand how nutrient requirements are retrieved, normalized, and structured for each species.',
      purpose:
        'Look up nutrient requirements for the resolved species, status, and weight using the RequirementsProvider. Normalizes CP to kg and DE to Mcal/kg where applicable. Preserves original source values.',
      whyNecessary:
        'Different species store nutrient requirements in different units and formats. The lookup must normalize to a canonical contract so that downstream consumers can compare requirements across species.',
      inputs: [
        {
          inputId: 'species',
          name: 'Species Identifier',
          meaning: 'Species string from the resolved animal status.',
          expectedType: 'string',
          required: true,
          source: 'previous-step',
          validation: 'Must match a registered species',
          usage: 'Used to select the correct species requirements dataset.',
        },
        {
          inputId: 'status',
          name: 'Status Identifier',
          meaning: 'Resolved status ID from step 01.',
          expectedType: 'string',
          required: true,
          source: 'previous-step',
          validation: 'Must exist in species requirements data',
          usage: 'Used to select the correct status-specific requirements.',
        },
        {
          inputId: 'weightKg',
          name: 'Animal Weight',
          meaning: 'Animal weight in kilograms.',
          expectedType: 'number',
          unit: 'kg',
          required: true,
          source: 'user',
          validation: 'Finite and > 0',
          usage: 'Used for weight-dependent requirements (e.g. DE per kg).',
        },
      ],
      inputOrigins: [
        'species: output from NUTRIENT_REQUIREMENTS-01.',
        'status: output from NUTRIENT_REQUIREMENTS-01.',
        'weightKg: original caller input.',
      ],
      logicalExplanation:
        "The workflow calls the RequirementsProvider to look up nutrient requirements for the species, status, and weight. The provider returns raw requirements data which is then normalized: CP is reported in kg, Horse DE is converted from Mcal/day to Mcal/kg using the actual animal weight, and original source values/units remain attached to each entry. Weightless species (rabbit) use status-only lookup. Some species/data combinations may be empty or unsupported (e.g. sheep dm_percent '% Body Weight' is unsupported, Beef/Goat cp/de absent, Poultry requirements empty).",
      dataSource: {
        category: 'canonical',
        sourceName: '@vetwo/feed-data-* packages',
        sourcePath: 'packages/feed-data-*/requirements.json',
        fields: ['species', 'statusId', 'weightKg'],
        description:
          'JSON and TypeScript sources normalize to a canonical contract for all seven species. The provider is RequirementsProvider.',
      },
      retrievalExplanation:
        'The provider looks up requirements by species, status, and weight key. For example, horse requirements use exact weight keys from the canonical dataset. Retrieved values are normalized: CP \u2192 kg, Horse DE \u2192 Mcal/kg (from Mcal/day using actual weight). Original values and units are preserved alongside normalized values.',
      validationRules: [
        'Species must have requirements data.',
        'Status must exist in species requirements.',
        'Weight must be finite and > 0.',
      ],
      failureConditions: [
        'Species/Status not found \u2192 lookup error.',
        "Unsupported unit (e.g. sheep dm_percent '% Body Weight') \u2192 blocked lookup.",
      ],
      commonMistakes: [
        'Assuming all species have complete requirements data.',
        'Expecting interpolated values between weight keys \u2014 exact keys only.',
        'Assuming rabbit requirements use weight \u2014 rabbit is weightless (status-only lookup).',
      ],
      outputInterpretation:
        'The nutrient requirements are returned as a structured set of entries, each with normalized values (CP in kg, Horse DE in Mcal/kg) and original source values/units preserved.',
      relationshipWithNextStep:
        'The nutrient requirements are passed to NUTRIENT_REQUIREMENTS-03 for result construction.',
      completeness: 'complete',
      missingFields: [],
    },
    {
      stepId: 'NUTRIENT_REQUIREMENTS-03',
      stepNumber: 3,
      title: 'Result Construction',
      learningObjective:
        'Understand how the final nutrient requirements result is constructed and how errors are represented.',
      purpose:
        "Construct the combined success result with stage 'complete', or return a structured error with the failing stage ('animalStatus' or 'nutrientRequirements').",
      whyNecessary:
        'The caller needs to know whether the complete workflow succeeded and, if not, which stage failed. The discriminated union result provides stage information for error propagation.',
      inputs: [
        {
          inputId: 'animal-status-result',
          name: 'Animal Status Result',
          meaning: 'Output from NUTRIENT_REQUIREMENTS-01.',
          expectedType: 'AnimalStatusResult',
          required: true,
          source: 'previous-step',
          validation: 'Valid status result',
          usage: "If failed, returned as-is with stage 'animalStatus'.",
        },
        {
          inputId: 'nutrient-requirements',
          name: 'Nutrient Requirements',
          meaning: 'Output from NUTRIENT_REQUIREMENTS-02.',
          expectedType: 'NutrientRequirementsResult',
          required: true,
          source: 'previous-step',
          validation: 'Valid requirements',
          usage: "Included in the success result with stage 'complete'.",
        },
      ],
      inputOrigins: [
        'animal-status-result: output from NUTRIENT_REQUIREMENTS-01.',
        'nutrient-requirements: output from NUTRIENT_REQUIREMENTS-02.',
      ],
      logicalExplanation:
        "The workflow constructs a discriminated union result. If step 01 failed, the error is returned with stage 'animalStatus'. If step 02 failed, the error is returned with stage 'nutrientRequirements'. If both succeeded, a success result with stage 'complete' is returned containing the nutrient requirements.",
      validationRules: [
        'Result is a discriminated union with stage information.',
        'Error propagation preserves original error codes.',
      ],
      failureConditions: [
        "Step 01 failed \u2192 error with stage 'animalStatus'.",
        "Step 02 failed \u2192 error with stage 'nutrientRequirements'.",
      ],
      commonMistakes: [
        'Assuming the result is always success \u2014 stage field indicates success or failure.',
        'Expecting a flat structure \u2014 the result is a discriminated union.',
      ],
      outputInterpretation:
        'The final result tells the caller whether nutrient requirements were successfully resolved and, if so, provides the normalized requirements data. If failed, the stage field identifies which step failed.',
      relationshipWithNextStep: 'Terminal step \u2014 result is returned to the caller.',
      completeness: 'complete',
      missingFields: [],
    },
  ],
  summary:
    'The Nutrient Requirements Resolution workflow resolves animal status, looks up nutrient requirements for the species/status/weight, normalizes units (CP to kg, Horse DE to Mcal/kg), and returns a combined result with stage information for error propagation. Supports all seven species.',
  glossary: [
    {
      term: 'CP',
      definition: 'Crude Protein \u2014 a measure of protein content in feed.',
    },
    {
      term: 'DE',
      definition: 'Digestible Energy \u2014 the energy available to the animal after digestion.',
    },
    {
      term: 'RequirementsProvider',
      definition: 'Interface for looking up nutrient requirements by species, status, and weight.',
    },
    {
      term: 'Discriminated Union',
      definition:
        "A result type that is either success or failure, distinguished by a 'stage' field.",
    },
  ],
  relatedWorkflows: ['ANIMAL_STATUS'],
  references: [
    'packages/core/calc/requirements/workflow.ts \u2014 resolveNutrientRequirements implementation.',
    'packages/feed-data-*/requirements.json \u2014 Canonical requirements data for all seven species.',
  ],
  completeness: 'complete',
  missingFields: [],
};

// src/educational/index.ts
var REGISTRY = /* @__PURE__ */ new Map([
  ['HORSE_DFI', HORSE_DFI_EDUCATIONAL],
  ['ANIMAL_STATUS', ANIMAL_STATUS_EDUCATIONAL],
  ['NUTRIENT_REQUIREMENTS', NUTRIENT_REQUIREMENTS_EDUCATIONAL],
]);
function getEducationalWorkflow(workflowId) {
  return REGISTRY.get(workflowId);
}
function hasEducationalWorkflow(workflowId) {
  return REGISTRY.has(workflowId);
}

// src/publishing/publishing-model.ts
function buildPublishingModel(options) {
  const { workflowId, level = 'overview', trace, includeTrace = false } = options;
  const workflowDef = getWorkflowDefinition(workflowId);
  const educational = getEducationalWorkflow(workflowId);
  const warnings = [];
  const missingFields = [];
  if (!workflowDef) {
    throw new Error(`Workflow definition not found: ${workflowId}`);
  }
  if (!educational) {
    warnings.push(
      `No educational metadata found for workflow ${workflowId}; publishing with canonical definition only.`
    );
  }
  const steps = workflowDef.steps.map((step) => {
    const eduStep = educational?.steps.find((s) => s.stepId === step.stepId);
    return buildStepPresentation(step, eduStep);
  });
  const integrity = checkPublishingIntegrity(workflowDef, educational, steps);
  warnings.push(...integrity.warnings);
  missingFields.push(...integrity.missingFields);
  const publishable =
    educational?.completeness === 'complete' &&
    missingFields.length === 0 &&
    workflowDef.status === 'verified';
  let tracePresentation;
  if (includeTrace && trace) {
    tracePresentation = buildTracePresentation(trace, workflowId);
  }
  const sourceHash = computeSourceHash(workflowDef, educational, trace);
  return {
    workflow: {
      workflowId: workflowDef.workflowId,
      title: educational?.title ?? workflowDef.name,
      domain: workflowDef.domain,
      introduction: educational?.introduction ?? workflowDef.description,
      learningObjectives: educational?.learningObjectives ?? [],
      prerequisites: educational?.prerequisites ?? [],
      overview: educational?.overview ?? workflowDef.description,
      diagramReference: educational?.diagramReference,
      steps,
      summary: educational?.summary ?? '',
      glossary: educational?.glossary ?? [],
      relatedWorkflows: workflowDef.relatedWorkflows,
      references: educational?.references ?? [],
      completeness: educational?.completeness ?? 'incomplete',
      missingFields: educational?.missingFields,
      supportedSpecies: workflowDef.supportedSpecies,
      entryPoints: workflowDef.entryPoints,
      exitPoints: workflowDef.exitPoints,
    },
    explanationLevel: level,
    trace: tracePresentation,
    publishable,
    warnings,
    generatedAt: /* @__PURE__ */ new Date().toISOString(),
    sourceHash,
  };
}
function buildStepPresentation(step, eduStep) {
  return {
    stepId: step.stepId,
    stepNumber: step.order,
    title: eduStep?.title ?? step.title,
    purpose: eduStep?.purpose ?? step.description,
    whyNecessary: eduStep?.whyNecessary,
    learningObjective: eduStep?.learningObjective,
    inputs: (eduStep?.inputs ?? []).map((inp) => ({
      inputId: inp.inputId,
      name: inp.name,
      meaning: inp.meaning,
      expectedType: inp.expectedType,
      unit: inp.unit,
      required: inp.required,
      source: inp.source,
      validation: inp.validation,
      usage: inp.usage,
    })),
    inputOrigins: eduStep?.inputOrigins ?? [],
    logicalExplanation: eduStep?.logicalExplanation ?? step.description,
    dataSource: eduStep?.dataSource
      ? {
          category: eduStep.dataSource.category,
          sourceName: eduStep.dataSource.sourceName,
          sourcePath: eduStep.dataSource.sourcePath,
          lookupKey: eduStep.dataSource.lookupKey,
          fields: eduStep.dataSource.fields,
          values: eduStep.dataSource.values,
          units: eduStep.dataSource.units,
          description: eduStep.dataSource.description,
        }
      : void 0,
    formula: eduStep?.formula
      ? {
          formulaId: eduStep.formula.formulaId,
          name: eduStep.formula.name,
          purpose: eduStep.formula.purpose,
          expression: eduStep.formula.expression,
          symbols: eduStep.formula.symbols,
          inputValues: eduStep.formula.inputValues,
          substitution: eduStep.formula.substitution,
          intermediateResults: eduStep.formula.intermediateResults,
          finalResult: eduStep.formula.finalResult,
          finalUnit: eduStep.formula.finalUnit,
          interpretation: eduStep.formula.interpretation,
          precision: eduStep.formula.precision,
          ranges: eduStep.formula.ranges,
          isSynthetic: true,
        }
      : void 0,
    outputInterpretation: eduStep?.outputInterpretation,
    validationRules: eduStep?.validationRules ?? step.validationRules,
    failureConditions: eduStep?.failureConditions ?? [],
    commonMistakes: eduStep?.commonMistakes,
    relationshipWithNextStep: eduStep?.relationshipWithNextStep,
    completeness: eduStep?.completeness ?? 'incomplete',
    missingFields: eduStep?.missingFields,
    operationType: step.operationType,
    successTransitions: step.successTransitions,
    failureTransitions: step.failureTransitions,
  };
}
function buildTracePresentation(trace, workflowId) {
  const stepsById = /* @__PURE__ */ new Map();
  for (const event of trace.events) {
    if (!event.stepId) continue;
    if (!stepsById.has(event.stepId)) {
      stepsById.set(event.stepId, {
        stepId: event.stepId,
        stepNumber: parseInt(event.stepId.split('-').pop() ?? '0', 10) || 0,
        title: String(event.data.title ?? event.type),
        status: event.status ?? 'completed',
        events: [],
        inputs: [],
        outputs: [],
        errors: [],
      });
    }
    const step = stepsById.get(event.stepId);
    step.events.push({
      type: event.type,
      category: event.category,
      timestamp: event.timestamp,
      data: event.data,
    });
    if (event.type === 'error.occurred' && event.error) {
      step.errors.push({
        code: event.error.code,
        message: event.error.message ?? '',
        stepId: event.stepId,
      });
    }
    if (event.category === 'input') {
      step.inputs.push(
        ...(event.values ?? []).map((v) => ({
          name: String(v.valueId),
          value: v.actualValue,
          source: v.provenance.sourceName,
        }))
      );
    }
    if (event.category === 'output') {
      step.outputs.push(
        ...(event.values ?? []).map((v) => ({
          name: String(v.valueId),
          value: v.actualValue,
        }))
      );
    }
  }
  return {
    traceId: trace.traceId,
    executionId: trace.executionId,
    workflowId,
    status: trace.status === 'invalid' ? 'partial' : trace.status,
    truncated: trace.truncated,
    truncationDiagnostic: trace.truncationDiagnostic,
    steps: Array.from(stepsById.values()).sort((a, b) => a.stepNumber - b.stepNumber),
    values: trace.values.map((v) => ({
      valueId: v.valueId,
      actualValue: v.actualValue,
      type: v.type,
      unit: v.unit,
      category: v.provenance.category,
      sourceName: v.provenance.sourceName,
      field: v.provenance.field ?? void 0,
    })),
    lineage: trace.lineage.map((l) => ({
      fromValueId: l.fromValueId,
      toValueId: l.toValueId,
      relationship: l.relationship,
      stepId: l.stepId ?? void 0,
    })),
    instrumentationErrors: trace.instrumentationErrors.map((e) => ({
      code: e.code,
      message: e.message ?? '',
      category: e.category,
    })),
    isActualExecution: true,
  };
}
function checkPublishingIntegrity(workflowDef, educational, steps) {
  const warnings = [];
  const missingFields = [];
  if (!educational) {
    warnings.push(
      `Workflow ${workflowDef.workflowId} has no educational metadata; some sections will be empty.`
    );
    return { publishable: false, warnings, missingFields };
  }
  const canonicalStepIds = new Set(workflowDef.steps.map((s) => s.stepId));
  const eduStepIds = new Set(educational.steps.map((s) => s.stepId));
  for (const sid of canonicalStepIds) {
    if (!eduStepIds.has(sid)) {
      missingFields.push(`Educational explanation missing for step ${sid}`);
    }
  }
  for (const sid of eduStepIds) {
    if (!canonicalStepIds.has(sid)) {
      warnings.push(`Educational step ${sid} has no canonical definition counterpart`);
    }
  }
  for (const step of steps) {
    const eduStep = educational.steps.find((s) => s.stepId === step.stepId);
    if (eduStep && eduStep.stepNumber !== step.stepNumber) {
      warnings.push(
        `Step ${step.stepId} order mismatch: canonical=${step.stepNumber}, educational=${eduStep.stepNumber}`
      );
    }
  }
  const canonicalFormulaIds = new Set(
    workflowDef.steps.flatMap((s) => s.formulas.map((f) => f.formulaId))
  );
  for (const step of steps) {
    if (step.formula && !canonicalFormulaIds.has(step.formula.formulaId)) {
      warnings.push(
        `Formula ${step.formula.formulaId} in step ${step.stepId} is not declared in canonical definition`
      );
    }
  }
  return { publishable: missingFields.length === 0, warnings, missingFields };
}
function computeSourceHash(workflowDef, educational, trace) {
  const parts = [
    workflowDef.workflowId,
    workflowDef.version ?? '1.0.0',
    JSON.stringify(workflowDef.steps.map((s) => ({ stepId: s.stepId, order: s.order }))),
    educational ? JSON.stringify(educational.steps.map((s) => s.stepId)) : 'no-edu',
    trace ? `trace:${trace.traceId}:${trace.executionId}` : 'no-trace',
  ];
  let hash = 0;
  for (const part of parts) {
    for (let i = 0; i < part.length; i++) {
      const char = part.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
  }
  return `v1:${Math.abs(hash).toString(16)}`;
}
var workflowDefinitionsCache = null;
function loadWorkflowDefinitions() {
  if (workflowDefinitionsCache) return workflowDefinitionsCache;
  const map = /* @__PURE__ */ new Map();
  map.set(ANIMAL_STATUS_WORKFLOW.workflowId, ANIMAL_STATUS_WORKFLOW);
  map.set(HORSE_DFI_WORKFLOW.workflowId, HORSE_DFI_WORKFLOW);
  map.set(NUTRIENT_REQUIREMENTS_WORKFLOW.workflowId, NUTRIENT_REQUIREMENTS_WORKFLOW);
  workflowDefinitionsCache = map;
  return map;
}
function getWorkflowDefinition(workflowId) {
  return loadWorkflowDefinitions().get(workflowId);
}
function validatePublishingModel(model) {
  const errors = [];
  const warnings = [];
  const { workflow } = model;
  if (!workflow.workflowId) {
    errors.push('Publishing model missing workflowId');
  }
  if (!workflow.title) {
    errors.push('Publishing model missing workflow title');
  }
  if (workflow.steps.length === 0) {
    errors.push('Publishing model has no steps');
  }
  const stepIds = /* @__PURE__ */ new Set();
  for (const step of workflow.steps) {
    if (stepIds.has(step.stepId)) {
      errors.push(`Duplicate step ID: ${step.stepId}`);
    }
    stepIds.add(step.stepId);
  }
  const orders = workflow.steps.map((s) => s.stepNumber).sort((a, b) => a - b);
  for (let i = 0; i < orders.length; i++) {
    if (orders[i] !== i + 1) {
      errors.push(`Step order gap: expected ${i + 1}, found ${orders[i]}`);
    }
  }
  for (const step of workflow.steps) {
    if (step.formula) {
      for (const inputValue of step.formula.inputValues) {
        const symbolDefined = step.formula.symbols.some((s) => s.name === inputValue.symbol);
        if (!symbolDefined) {
          warnings.push(
            `Formula input value for symbol "${inputValue.symbol}" has no symbol definition in step ${step.stepId}`
          );
        }
      }
    }
  }
  if (model.trace) {
    for (const value of model.trace.values) {
      if (!['canonical', 'generated', 'runtime', 'derived'].includes(value.category)) {
        errors.push(`Invalid provenance category "${value.category}" for value ${value.valueId}`);
      }
    }
  }
  return {
    valid: errors.length === 0,
    errors,
    warnings: [...model.warnings, ...warnings],
  };
}

// src/audit/workflow-audit.ts
var DEFAULT_REPO_ROOT = path.resolve(import.meta.dirname, '..', '..', '..', '..');
function resolveArtifactPaths(repoRoot) {
  return {
    diagramDir: path.join(repoRoot, 'docs', 'diagrams'),
    educationalDir: path.join(repoRoot, 'docs', 'educational'),
    pdfDir: path.join(repoRoot, 'packages', 'core', 'docs', 'pdf'),
    manifestPath: path.join(repoRoot, 'docs', 'workflow-learning', 'workflow-manifest.json'),
  };
}
var DIAGRAM_DIR = path.join(DEFAULT_REPO_ROOT, 'docs', 'diagrams');
var EDUCATIONAL_DIR = path.join(DEFAULT_REPO_ROOT, 'docs', 'educational');
var PDF_DIR = path.join(DEFAULT_REPO_ROOT, 'packages', 'core', 'docs', 'pdf');
var MANIFEST_PATH = path.join(
  DEFAULT_REPO_ROOT,
  'docs',
  'workflow-learning',
  'workflow-manifest.json'
);
var LEVELS = ['overview', 'standard', 'deep-dive'];
function getCanonicalDefinitions() {
  return [ANIMAL_STATUS_WORKFLOW, HORSE_DFI_WORKFLOW, NUTRIENT_REQUIREMENTS_WORKFLOW];
}
function makeDiag(severity, code, message, opts = {}) {
  return { severity, code, message, ...opts };
}
function exportedNames(filePath) {
  try {
    const src = fs.readFileSync(filePath, 'utf8');
    const names = /* @__PURE__ */ new Set();
    const re =
      /\bexport\s+(?:async\s+)?(?:function|const|let|var|class|interface|type|enum)\s+([A-Za-z0-9_]+)/g;
    let m;
    while ((m = re.exec(src)) !== null) {
      if (m[1] !== void 0) names.add(m[1]);
    }
    const re2 = /\bexport\s*\{([^}]+)\}/g;
    while ((m = re2.exec(src)) !== null) {
      if (m[1] === void 0) continue;
      for (const part of m[1].split(',')) {
        const asIdx = part.indexOf(' as ');
        const name = (asIdx >= 0 ? part.slice(asIdx + 4) : part).trim();
        if (name) names.add(name);
      }
    }
    return names;
  } catch {
    return /* @__PURE__ */ new Set();
  }
}
function readManifest(manifestPath = MANIFEST_PATH) {
  if (!fs.existsSync(manifestPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch {
    return null;
  }
}
function writeManifest(entries, manifestPath = MANIFEST_PATH) {
  fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
  fs.writeFileSync(manifestPath, JSON.stringify({ version: 1, entries }, null, 2) + '\n');
}
function auditImplementationRefs(definition) {
  const out = [];
  for (const step of definition.steps) {
    const ref = step.implementationRef;
    const absPath = path.join(DEFAULT_REPO_ROOT, ref.filePath);
    if (!fs.existsSync(absPath)) {
      out.push(
        makeDiag(
          'ERROR',
          'IMPLEMENTATION_FILE_MISSING',
          `Step ${step.stepId} references implementation file "${ref.filePath}" which does not exist.`,
          { workflowId: definition.workflowId, stepId: step.stepId }
        )
      );
      continue;
    }
    const names = exportedNames(absPath);
    if (!names.has(ref.exportedName)) {
      out.push(
        makeDiag(
          'WARNING',
          'IMPLEMENTATION_EXPORT_NOT_FOUND',
          `Step ${step.stepId} implementation "${ref.exportedName}" not found in "${ref.filePath}" (scan is heuristic; verify manually).`,
          { workflowId: definition.workflowId, stepId: step.stepId }
        )
      );
    } else if (!ref.verified) {
      out.push(
        makeDiag(
          'INFO',
          'IMPLEMENTATION_NOT_VERIFIED',
          `Step ${step.stepId} implementation "${ref.exportedName}" exists in "${ref.filePath}" but is not marked verified.`,
          { workflowId: definition.workflowId, stepId: step.stepId }
        )
      );
    }
  }
  return out;
}
function auditProvenance(definition) {
  const out = [];
  for (const step of definition.steps) {
    for (const ds of step.dataSources ?? []) {
      if (!ds.category || !ds.sourceName) {
        out.push(
          makeDiag(
            'ERROR',
            'PROVENANCE_INCOMPLETE',
            `Step ${step.stepId} data source missing category or sourceName.`,
            { workflowId: definition.workflowId, stepId: step.stepId }
          )
        );
      }
      if (!ds.description || ds.description.trim() === '') {
        out.push(
          makeDiag(
            'ERROR',
            'PROVENANCE_MISSING_DESCRIPTION',
            `Step ${step.stepId} declares a data source with no description.`,
            { workflowId: definition.workflowId, stepId: step.stepId }
          )
        );
      }
    }
  }
  return out;
}
function auditEducationalCoverage(definition) {
  const out = [];
  const edu = getEducationalWorkflow(definition.workflowId);
  if (!edu) return out;
  const eduStepIds = new Set((edu.steps ?? []).map((s) => s.stepId));
  for (const step of definition.steps) {
    if (!eduStepIds.has(step.stepId)) {
      out.push(
        makeDiag(
          'WARNING',
          'EDUCATIONAL_STEP_COVERAGE_MISSING',
          `Step ${step.stepId} has no corresponding entry in the educational metadata for ${definition.workflowId}.`,
          { workflowId: definition.workflowId, stepId: step.stepId }
        )
      );
    }
  }
  return out;
}
function auditCrossFormatContent(definition) {
  const out = [];
  const canonicalIds = definition.steps.map((s) => s.stepId);
  try {
    const model = buildPublishingModel({
      workflowId: definition.workflowId,
      level: 'overview',
    });
    const modelIds = model.workflow.steps.map((s) => s.stepId);
    if (modelIds.join('\0') !== canonicalIds.join('\0')) {
      out.push(
        makeDiag(
          'ERROR',
          'CROSS_FORMAT_STEP_ORDER_MISMATCH',
          `Publishing model step order/IDs do not match the canonical definition for ${definition.workflowId}.`,
          { workflowId: definition.workflowId }
        )
      );
    }
  } catch (err) {
    out.push(
      makeDiag(
        'ERROR',
        'CROSS_FORMAT_MODEL_BUILD_FAILED',
        `Failed to build publishing model for ${definition.workflowId}: ${err.message}`,
        {
          workflowId: definition.workflowId,
        }
      )
    );
  }
  const edu = getEducationalWorkflow(definition.workflowId);
  if (edu) {
    const eduIds = (edu.steps ?? []).map((s) => s.stepId);
    if (eduIds.join('\0') !== canonicalIds.join('\0')) {
      out.push(
        makeDiag(
          'WARNING',
          'EDUCATIONAL_STEP_ORDER_MISMATCH',
          `Educational metadata step order/IDs do not match the canonical definition for ${definition.workflowId}.`,
          { workflowId: definition.workflowId }
        )
      );
    }
  }
  return out;
}
function auditArtifacts(
  definition,
  paths = {
    diagramDir: DIAGRAM_DIR,
    educationalDir: EDUCATIONAL_DIR,
    pdfDir: PDF_DIR,
  }
) {
  const out = [];
  const id = definition.workflowId;
  for (const ext of ['svg', 'png']) {
    if (!fs.existsSync(path.join(paths.diagramDir, `${id}.${ext}`))) {
      out.push(
        makeDiag(
          'ERROR',
          'DIAGRAM_MISSING',
          `Required diagram ${id}.${ext} is missing from docs/diagrams/.`,
          {
            workflowId: id,
          }
        )
      );
    }
  }
  for (const level of LEVELS) {
    if (!fs.existsSync(path.join(paths.educationalDir, `${id}-${level}.md`))) {
      out.push(
        makeDiag(
          'WARNING',
          'EDUCATIONAL_DOC_MISSING',
          `Educational doc ${id}-${level}.md is missing from docs/educational/.`,
          {
            workflowId: id,
          }
        )
      );
    }
    if (!fs.existsSync(path.join(paths.pdfDir, `${id}-${level}.pdf`))) {
      out.push(
        makeDiag(
          'WARNING',
          'PDF_MISSING',
          `PDF ${id}-${level}.pdf is missing from packages/core/docs/pdf/.`,
          {
            workflowId: id,
          }
        )
      );
    }
  }
  return out;
}
function auditCrossDefinition(definitions) {
  const out = [];
  const workflowCounts = /* @__PURE__ */ new Map();
  const stepOwner = /* @__PURE__ */ new Map();
  for (const def of definitions) {
    workflowCounts.set(def.workflowId, (workflowCounts.get(def.workflowId) ?? 0) + 1);
    for (const step of def.steps) {
      const owner = stepOwner.get(step.stepId);
      if (owner) {
        out.push(
          makeDiag(
            'ERROR',
            'DUPLICATE_STEP_ID',
            `Step ID ${step.stepId} is defined in both ${owner} and ${def.workflowId}.`,
            {
              workflowId: def.workflowId,
              stepId: step.stepId,
            }
          )
        );
      } else {
        stepOwner.set(step.stepId, def.workflowId);
      }
    }
  }
  for (const [id, count] of workflowCounts) {
    if (count > 1) {
      out.push(
        makeDiag('ERROR', 'DUPLICATE_WORKFLOW_ID', `Workflow ID ${id} is defined more than once.`, {
          workflowId: id,
        })
      );
    }
  }
  return out;
}
function computeCurrentHashes() {
  const hashes = /* @__PURE__ */ new Map();
  for (const def of getCanonicalDefinitions()) {
    try {
      const model = buildPublishingModel({
        workflowId: def.workflowId,
        level: 'overview',
      });
      hashes.set(def.workflowId, model.sourceHash);
    } catch {}
  }
  return hashes;
}
function auditFreshness(manifest, currentHashes) {
  const out = [];
  for (const [workflowId, sourceHash] of currentHashes) {
    if (!manifest) {
      out.push(
        makeDiag(
          'INFO',
          'FRESHNESS_MANIFEST_MISSING',
          `No freshness manifest at docs/workflow-learning/workflow-manifest.json; run the manifest command to record current source hashes.`,
          { workflowId }
        )
      );
      continue;
    }
    const entry = manifest.entries.find((e) => e.workflowId === workflowId);
    if (!entry) {
      out.push(
        makeDiag(
          'WARNING',
          'FRESHNESS_NOT_RECORDED',
          `Workflow ${workflowId} has no freshness manifest entry; run the manifest command to record it.`,
          { workflowId }
        )
      );
    } else if (entry.sourceHash !== sourceHash) {
      out.push(
        makeDiag(
          'WARNING',
          'FRESHNESS_STALE',
          `Workflow ${workflowId} source changed (manifest=${entry.sourceHash}, current=${sourceHash}); regenerate outputs and refresh the manifest.`,
          { workflowId }
        )
      );
    }
  }
  return out;
}
function auditWorkflows(options = {}) {
  const repoRoot = options.repoRoot ?? DEFAULT_REPO_ROOT;
  const artifactPaths = resolveArtifactPaths(repoRoot);
  const manifestPath = options.manifestPath ?? artifactPaths.manifestPath;
  const defs = getCanonicalDefinitions();
  const errors = [];
  const warnings = [];
  const infos = [];
  const push = (d) => {
    if (d.severity === 'ERROR') errors.push(d);
    else if (d.severity === 'WARNING') warnings.push(d);
    else infos.push(d);
  };
  for (const d of auditCrossDefinition(defs)) push(d);
  for (const def of defs) {
    const report = validateWorkflow(def);
    if (!report.valid) {
      for (const e of report.errors) {
        push(
          makeDiag(
            'ERROR',
            e.code ?? 'WORKFLOW_INVALID',
            `Workflow ${def.workflowId} failed validation: ${e.message}`,
            { workflowId: def.workflowId, stepId: e.stepId }
          )
        );
      }
    }
    try {
      const model = buildPublishingModel({
        workflowId: def.workflowId,
        level: 'deep-dive',
      });
      const modelReport = validatePublishingModel(model);
      for (const e of modelReport.errors) {
        push(
          makeDiag(
            'ERROR',
            'PUBLISHING_MODEL_INVALID',
            `Workflow ${def.workflowId} publishing model invalid: ${e}`,
            { workflowId: def.workflowId }
          )
        );
      }
      for (const w of modelReport.warnings) {
        push(
          makeDiag(
            'WARNING',
            'PUBLISHING_MODEL_WARNING',
            `Workflow ${def.workflowId} publishing model warning: ${w}`,
            { workflowId: def.workflowId }
          )
        );
      }
    } catch (err) {
      push(
        makeDiag(
          'ERROR',
          'PUBLISHING_MODEL_BUILD_FAILED',
          `Workflow ${def.workflowId} failed to build publishing model: ${err.message}`,
          { workflowId: def.workflowId }
        )
      );
    }
    for (const d of auditImplementationRefs(def)) push(d);
    for (const d of auditProvenance(def)) push(d);
    if (!hasEducationalWorkflow(def.workflowId)) {
      push(
        makeDiag(
          'WARNING',
          'EDUCATIONAL_METADATA_MISSING',
          `No educational metadata registered for workflow ${def.workflowId}.`,
          { workflowId: def.workflowId }
        )
      );
    }
    for (const d of auditEducationalCoverage(def)) push(d);
    for (const d of auditCrossFormatContent(def)) push(d);
    for (const d of auditArtifacts(def, artifactPaths)) push(d);
  }
  for (const d of auditFreshness(readManifest(manifestPath), computeCurrentHashes())) push(d);
  const result = {
    valid: errors.length === 0,
    errors,
    warnings,
    infos,
    summary: {
      workflows: defs.length,
      errors: errors.length,
      warnings: warnings.length,
      infos: infos.length,
    },
  };
  if (options.updateManifest) {
    const entries = [...computeCurrentHashes().entries()].map(([workflowId, sourceHash]) => ({
      workflowId,
      sourceHash,
      updatedAt: /* @__PURE__ */ new Date().toISOString(),
    }));
    writeManifest(entries, manifestPath);
  }
  return result;
}
function main() {
  const args = process.argv.slice(2);
  const updateManifest = args.includes('--update-manifest');
  const result = auditWorkflows({ updateManifest });
  console.log('=== Workflow Completeness & Freshness Audit ===');
  console.log(`Workflows audited: ${result.summary.workflows}`);
  console.log(
    `ERRORs: ${result.summary.errors}  WARNINGs: ${result.summary.warnings}  INFOs: ${result.summary.infos}`
  );
  console.log(`Status: ${result.valid ? 'PASS' : 'FAIL'}`);
  console.log('');
  for (const [title, items] of [
    ['ERRORS', result.errors],
    ['WARNINGS', result.warnings],
    ['INFOs', result.infos],
  ]) {
    if (items.length === 0) continue;
    console.log(`--- ${title} (${items.length}) ---`);
    for (const d of items) {
      const loc = d.workflowId ? ` [${d.workflowId}${d.stepId ? `/${d.stepId}` : ''}]` : '';
      console.log(`  (${d.code})${loc} ${d.message}`);
      if (d.hint) console.log(`      hint: ${d.hint}`);
    }
    console.log('');
  }
  if (updateManifest)
    console.log(`Manifest updated: ${path.relative(DEFAULT_REPO_ROOT, MANIFEST_PATH)}`);
  process.exit(result.valid ? 0 : 1);
}
var isDirectRun =
  typeof process !== 'undefined' &&
  process.argv[1] !== void 0 &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isDirectRun) {
  main();
}
export {
  auditCrossDefinition,
  auditFreshness,
  auditWorkflows,
  computeCurrentHashes,
  getCanonicalDefinitions,
};
//# sourceMappingURL=index.js.map
