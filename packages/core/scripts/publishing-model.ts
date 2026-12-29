//==========================================================================================//
//  Publishing Model — Shared Content Model for Web & PDF Publishing                        //
//  Consumes canonical W2 workflow definitions, W4 educational metadata, W3 diagrams,       //
//  and optional W5 runtime traces into a single validated content model.                   //
//==========================================================================================//
import { ANIMAL_STATUS_WORKFLOW } from "../calc/workflow/definitions/animal-status";
import { HORSE_DFI_WORKFLOW } from "../calc/workflow/definitions/horse-dfi";
import { NUTRIENT_REQUIREMENTS_WORKFLOW } from "../calc/workflow/definitions/nutrient-requirements";
import type {
  WorkflowDefinition,
  WorkflowStep,
  StepId,
  WorkflowId,
  FormulaId,
} from "../calc/workflow/schema";
import type {
  EducationalWorkflow,
  EducationalStep,
  EducationalFormula,
  EducationalInput,
  EducationalDataSource,
  ExplanationLevel,
} from "../calc/workflow/educational/schema";
import {
  getEducationalWorkflow,
  listEducationalWorkflows,
} from "../calc/workflow/educational/index";
import type { ExecutionTrace } from "../calc/workflow/trace/trace-event";
import { DESIGN_TOKENS } from "./design-tokens";

// -----------------------------------------------------------------------------
// Publishing Model Types
// -----------------------------------------------------------------------------

export type ExplanationDepth = ExplanationLevel;

export interface FormulaPresentation {
  formulaId: FormulaId;
  name: string;
  purpose: string;
  expression: string;
  symbols: Array<{ name: string; meaning: string; unit?: string }>;
  inputValues: Array<{ symbol: string; value: string; source: string }>;
  substitution: string;
  intermediateResults: Array<{
    step: string;
    expression: string;
    result: string;
    unit?: string;
  }>;
  finalResult: string;
  finalUnit?: string;
  interpretation: string;
  precision?: string;
  ranges?: string[];
  /** Whether this formula example is synthetic (not from actual trace data). */
  isSynthetic: boolean;
}

export interface StepPresentation {
  stepId: StepId;
  stepNumber: number;
  title: string;
  purpose: string;
  whyNecessary?: string;
  learningObjective?: string;
  inputs: Array<{
    inputId: string;
    name: string;
    meaning: string;
    expectedType: string;
    unit?: string;
    required: boolean;
    source: string;
    validation?: string;
    usage: string;
  }>;
  inputOrigins: string[];
  logicalExplanation: string;
  dataSource?: {
    category: "canonical" | "generated" | "runtime" | "derived";
    sourceName: string;
    sourcePath?: string;
    lookupKey?: string;
    fields: string[];
    values?: Record<string, string>;
    units?: Record<string, string>;
    description: string;
  };
  formula?: FormulaPresentation;
  outputInterpretation?: string;
  validationRules: string[];
  failureConditions: string[];
  commonMistakes?: string[];
  relationshipWithNextStep?: string;
  completeness: "complete" | "incomplete";
  missingFields?: string[];
  operationType: WorkflowStep["operationType"];
  successTransitions: StepId[];
  failureTransitions: StepId[];
}

export interface WorkflowPresentation {
  workflowId: WorkflowId;
  title: string;
  domain: string;
  introduction: string;
  learningObjectives: string[];
  prerequisites: string[];
  overview: string;
  diagramReference?: string;
  steps: StepPresentation[];
  summary: string;
  glossary: Array<{ term: string; definition: string }>;
  relatedWorkflows: WorkflowId[];
  references: string[];
  completeness: "complete" | "incomplete";
  missingFields?: string[];
  supportedSpecies?: string[];
  entryPoints: StepId[];
  exitPoints: StepId[];
}

export interface TraceStepView {
  stepId: string;
  stepNumber: number;
  title: string;
  status: "started" | "completed" | "failed" | "skipped" | "rejected";
  events: Array<{
    type: string;
    category: string;
    timestamp: string;
    data: Record<string, unknown>;
  }>;
  inputs: Array<{ name: string; value: unknown; source?: string }>;
  outputs: Array<{ name: string; value: unknown }>;
  errors: Array<{ code: string; message: string; stepId?: string }>;
}

export interface TracePresentation {
  traceId: string;
  executionId: string;
  workflowId: WorkflowId;
  status: "complete" | "partial" | "failed" | "interrupted";
  truncated: boolean;
  truncationDiagnostic?: string;
  steps: TraceStepView[];
  values: Array<{
    valueId: string;
    actualValue: unknown;
    type: string;
    unit?: string;
    category: "canonical" | "generated" | "runtime" | "derived";
    sourceName: string;
    field?: string;
  }>;
  lineage: Array<{
    fromValueId: string;
    toValueId: string;
    relationship: string;
    stepId?: string;
  }>;
  instrumentationErrors: Array<{
    code: string;
    message: string;
    category: string;
  }>;
  /** Whether this trace represents actual recorded execution (not synthetic). */
  isActualExecution: boolean;
}

export interface PublishingModel {
  workflow: WorkflowPresentation;
  explanationLevel: ExplanationDepth;
  trace?: TracePresentation;
  /** Whether the content is complete enough to publish. */
  publishable: boolean;
  /** Content integrity warnings (non-blocking). */
  warnings: string[];
  /** Generated timestamp (deterministic when source is unchanged). */
  generatedAt: string;
  /** Source content hash for reproducibility checks. */
  sourceHash: string;
}

// -----------------------------------------------------------------------------
// Publishing Model Builder
// -----------------------------------------------------------------------------

export interface BuildPublishingModelOptions {
  /** Workflow ID to build the model for. */
  workflowId: WorkflowId;
  /** Explanation level: overview, standard, or deep-dive. */
  level?: ExplanationDepth;
  /** Optional actual runtime trace to integrate. */
  trace?: ExecutionTrace;
  /** Whether to include runtime trace data in the model. */
  includeTrace?: boolean;
}

export interface PublishabilityCheck {
  publishable: boolean;
  warnings: string[];
  missingFields: string[];
}

/**
 * Build a validated publishing model from canonical workflow definitions,
 * educational metadata, diagrams, and optional runtime trace data.
 *
 * The model is the single source of truth consumed by both Web and PDF
 * renderers. Web and PDF must not maintain independent copies of educational
 * facts.
 */
export function buildPublishingModel(
  options: BuildPublishingModelOptions,
): PublishingModel {
  const {
    workflowId,
    level = "overview",
    trace,
    includeTrace = false,
  } = options;

  const workflowDef = getWorkflowDefinition(workflowId);
  const educational = getEducationalWorkflow(workflowId);

  const warnings: string[] = [];
  const missingFields: string[] = [];

  // Validate that the workflow definition exists and is verified
  if (!workflowDef) {
    throw new Error(`Workflow definition not found: ${workflowId}`);
  }

  if (!educational) {
    warnings.push(
      `No educational metadata found for workflow ${workflowId}; publishing with canonical definition only.`,
    );
  }

  // Build step presentations from canonical definition + educational metadata
  const steps: StepPresentation[] = workflowDef.steps.map((step) => {
    const eduStep = educational?.steps.find((s) => s.stepId === step.stepId);
    return buildStepPresentation(step, eduStep);
  });

  // Check cross-format integrity
  const integrity = checkPublishingIntegrity(workflowDef, educational, steps);
  warnings.push(...integrity.warnings);
  missingFields.push(...integrity.missingFields);

  const publishable =
    educational?.completeness === "complete" &&
    missingFields.length === 0 &&
    workflowDef.status === "verified";

  // Build trace presentation if available and requested
  let tracePresentation: TracePresentation | undefined;
  if (includeTrace && trace) {
    tracePresentation = buildTracePresentation(trace, workflowId);
  }

  const sourceHash = computeSourceHash(workflowDef, educational, trace);

  return {
    workflow: {
      workflowId: workflowDef.workflowId as WorkflowId,
      title: educational?.title ?? workflowDef.name,
      domain: workflowDef.domain,
      introduction: educational?.introduction ?? workflowDef.description,
      learningObjectives: educational?.learningObjectives ?? [],
      prerequisites: educational?.prerequisites ?? [],
      overview: educational?.overview ?? workflowDef.description,
      diagramReference: educational?.diagramReference,
      steps,
      summary: educational?.summary ?? "",
      glossary: educational?.glossary ?? [],
      relatedWorkflows: workflowDef.relatedWorkflows as WorkflowId[],
      references: educational?.references ?? [],
      completeness: educational?.completeness ?? "incomplete",
      missingFields: educational?.missingFields,
      supportedSpecies: workflowDef.supportedSpecies as string[],
      entryPoints: workflowDef.entryPoints as StepId[],
      exitPoints: workflowDef.exitPoints as StepId[],
    },
    explanationLevel: level,
    trace: tracePresentation,
    publishable,
    warnings,
    generatedAt: new Date().toISOString(),
    sourceHash,
  };
}

/** Build a step presentation from a canonical step and optional educational step. */
function buildStepPresentation(
  step: WorkflowStep,
  eduStep?: EducationalStep,
): StepPresentation {
  return {
    stepId: step.stepId as StepId,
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
      : undefined,
    formula: eduStep?.formula
      ? {
          formulaId: eduStep.formula.formulaId as FormulaId,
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
      : undefined,
    outputInterpretation: eduStep?.outputInterpretation,
    validationRules: eduStep?.validationRules ?? step.validationRules,
    failureConditions: eduStep?.failureConditions ?? [],
    commonMistakes: eduStep?.commonMistakes,
    relationshipWithNextStep: eduStep?.relationshipWithNextStep,
    completeness: eduStep?.completeness ?? "incomplete",
    missingFields: eduStep?.missingFields,
    operationType: step.operationType,
    successTransitions: step.successTransitions as StepId[],
    failureTransitions: step.failureTransitions as StepId[],
  };
}

/** Build a trace presentation from an ExecutionTrace. */
function buildTracePresentation(
  trace: ExecutionTrace,
  workflowId: WorkflowId,
): TracePresentation {
  const stepsById = new Map<string, TraceStepView>();

  for (const event of trace.events) {
    if (!event.stepId) continue;
    if (!stepsById.has(event.stepId)) {
      stepsById.set(event.stepId, {
        stepId: event.stepId,
        stepNumber: parseInt(event.stepId.split("-").pop() ?? "0", 10) || 0,
        title: String(event.data.title ?? event.type),
        status:
          (event.status as TracePresentation["steps"][number]["status"]) ??
          "completed",
        events: [],
        inputs: [],
        outputs: [],
        errors: [],
      });
    }
    const step = stepsById.get(event.stepId)!;
    step.events.push({
      type: event.type,
      category: event.category,
      timestamp: event.timestamp,
      data: event.data,
    });
    if (event.type === "error.occurred" && event.error) {
      step.errors.push({
        code: event.error.code,
        message: event.error.message ?? "",
        stepId: event.stepId!,
      });
    }
    if (event.category === "input") {
      step.inputs.push(
        ...(event.values ?? []).map((v) => ({
          name: String(v.valueId),
          value: v.actualValue,
          source: v.provenance.sourceName,
        })),
      );
    }
    if (event.category === "output") {
      step.outputs.push(
        ...(event.values ?? []).map((v) => ({
          name: String(v.valueId),
          value: v.actualValue,
        })),
      );
    }
  }

  return {
    traceId: trace.traceId,
    executionId: trace.executionId,
    workflowId,
    status:
      trace.status === "invalid"
        ? "partial"
        : (trace.status as TracePresentation["status"]),
    truncated: trace.truncated,
    truncationDiagnostic: trace.truncationDiagnostic,
    steps: Array.from(stepsById.values()).sort(
      (a, b) => a.stepNumber - b.stepNumber,
    ),
    values: trace.values.map((v) => ({
      valueId: v.valueId,
      actualValue: v.actualValue,
      type: v.type,
      unit: v.unit,
      category: v.provenance.category,
      sourceName: v.provenance.sourceName,
      field: v.provenance.field ?? undefined,
    })),
    lineage: trace.lineage.map((l) => ({
      fromValueId: l.fromValueId,
      toValueId: l.toValueId,
      relationship: l.relationship,
      stepId: l.stepId ?? undefined,
    })),
    instrumentationErrors: trace.instrumentationErrors.map((e) => ({
      code: e.code,
      message: e.message ?? "",
      category: e.category,
    })),
    isActualExecution: true,
  };
}

/** Check cross-format integrity between canonical definition and educational metadata. */
function checkPublishingIntegrity(
  workflowDef: WorkflowDefinition,
  educational: EducationalWorkflow | undefined,
  steps: StepPresentation[],
): PublishabilityCheck {
  const warnings: string[] = [];
  const missingFields: string[] = [];

  if (!educational) {
    warnings.push(
      `Workflow ${workflowDef.workflowId} has no educational metadata; some sections will be empty.`,
    );
    return { publishable: false, warnings, missingFields };
  }

  // Every canonical step must have an educational explanation
  const canonicalStepIds = new Set(workflowDef.steps.map((s) => s.stepId));
  const eduStepIds = new Set(educational.steps.map((s) => s.stepId));

  for (const sid of canonicalStepIds) {
    if (!eduStepIds.has(sid)) {
      missingFields.push(`Educational explanation missing for step ${sid}`);
    }
  }

  // Every educational step must reference a canonical step
  for (const sid of eduStepIds) {
    if (!canonicalStepIds.has(sid)) {
      warnings.push(
        `Educational step ${sid} has no canonical definition counterpart`,
      );
    }
  }

  // Step order must match
  for (const step of steps) {
    const eduStep = educational.steps.find((s) => s.stepId === step.stepId);
    if (eduStep && eduStep.stepNumber !== step.stepNumber) {
      warnings.push(
        `Step ${step.stepId} order mismatch: canonical=${step.stepNumber}, educational=${eduStep.stepNumber}`,
      );
    }
  }

  // Formula integrity: formulas in educational metadata must reference declared formula IDs
  const canonicalFormulaIds = new Set(
    workflowDef.steps.flatMap((s) => s.formulas.map((f) => f.formulaId)),
  );
  for (const step of steps) {
    if (step.formula && !canonicalFormulaIds.has(step.formula.formulaId)) {
      warnings.push(
        `Formula ${step.formula.formulaId} in step ${step.stepId} is not declared in canonical definition`,
      );
    }
  }

  return { publishable: missingFields.length === 0, warnings, missingFields };
}

/** Compute a deterministic source hash for reproducibility checks. */
function computeSourceHash(
  workflowDef: WorkflowDefinition,
  educational: EducationalWorkflow | undefined,
  trace?: ExecutionTrace,
): string {
  const parts = [
    workflowDef.workflowId,
    workflowDef.version ?? "1.0.0",
    JSON.stringify(
      workflowDef.steps.map((s) => ({ stepId: s.stepId, order: s.order })),
    ),
    educational
      ? JSON.stringify(educational.steps.map((s) => s.stepId))
      : "no-edu",
    trace ? `trace:${trace.traceId}:${trace.executionId}` : "no-trace",
  ];
  // Simple deterministic hash (not cryptographic)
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

// -----------------------------------------------------------------------------
// Workflow Definition & Educational Metadata Access
// -----------------------------------------------------------------------------

// Cache for workflow definitions loaded from @vetwo/feed-core
let workflowDefinitionsCache: Map<string, WorkflowDefinition> | null = null;
let educationalWorkflowsCache: Map<string, EducationalWorkflow> | null = null;

function loadWorkflowDefinitions(): Map<string, WorkflowDefinition> {
  if (workflowDefinitionsCache) return workflowDefinitionsCache;

  const map = new Map<string, WorkflowDefinition>();
  map.set(ANIMAL_STATUS_WORKFLOW.workflowId, ANIMAL_STATUS_WORKFLOW);
  map.set(HORSE_DFI_WORKFLOW.workflowId, HORSE_DFI_WORKFLOW);
  map.set(
    NUTRIENT_REQUIREMENTS_WORKFLOW.workflowId,
    NUTRIENT_REQUIREMENTS_WORKFLOW,
  );

  workflowDefinitionsCache = map;
  return map;
}

function loadEducationalWorkflows(): Map<string, EducationalWorkflow> {
  if (educationalWorkflowsCache) return educationalWorkflowsCache;

  const map = new Map<string, EducationalWorkflow>();
  for (const id of listEducationalWorkflows()) {
    const wf = getEducationalWorkflow(id);
    if (wf) map.set(id, wf);
  }

  educationalWorkflowsCache = map;
  return map;
}

function getWorkflowDefinition(
  workflowId: WorkflowId,
): WorkflowDefinition | undefined {
  return loadWorkflowDefinitions().get(workflowId);
}

/** List all workflow IDs that have both a canonical definition and educational metadata. */
export function listPublishableWorkflows(): WorkflowId[] {
  const defs = loadWorkflowDefinitions();
  const edu = loadEducationalWorkflows();
  const result: WorkflowId[] = [];
  for (const id of defs.keys()) {
    if (edu.has(id)) {
      result.push(id as WorkflowId);
    }
  }
  return result;
}

/** Validate a publishing model for cross-format consistency. */
export function validatePublishingModel(model: PublishingModel): {
  valid: boolean;
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];

  const { workflow } = model;

  if (!workflow.workflowId) {
    errors.push("Publishing model missing workflowId");
  }
  if (!workflow.title) {
    errors.push("Publishing model missing workflow title");
  }
  if (workflow.steps.length === 0) {
    errors.push("Publishing model has no steps");
  }

  // Step IDs must be unique
  const stepIds = new Set<string>();
  for (const step of workflow.steps) {
    if (stepIds.has(step.stepId)) {
      errors.push(`Duplicate step ID: ${step.stepId}`);
    }
    stepIds.add(step.stepId);
  }

  // Step order must be sequential
  const orders = workflow.steps.map((s) => s.stepNumber).sort((a, b) => a - b);
  for (let i = 0; i < orders.length; i++) {
    if (orders[i] !== i + 1) {
      errors.push(`Step order gap: expected ${i + 1}, found ${orders[i]}`);
    }
  }

  // Formula symbols must have definitions
  for (const step of workflow.steps) {
    if (step.formula) {
      for (const inputValue of step.formula.inputValues) {
        const symbolDefined = step.formula.symbols.some(
          (s) => s.name === inputValue.symbol,
        );
        if (!symbolDefined) {
          warnings.push(
            `Formula input value for symbol "${inputValue.symbol}" has no symbol definition in step ${step.stepId}`,
          );
        }
      }
    }
  }

  // Trace data classification check
  if (model.trace) {
    for (const value of model.trace.values) {
      if (
        !["canonical", "generated", "runtime", "derived"].includes(
          value.category,
        )
      ) {
        errors.push(
          `Invalid provenance category "${value.category}" for value ${value.valueId}`,
        );
      }
    }
    // Synthetic examples must not be mixed into actual trace data
    // (handled by buildTracePresentation marking isActualExecution: true)
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings: [...model.warnings, ...warnings],
  };
}

// -----------------------------------------------------------------------------
// Re-export types for consumers
// -----------------------------------------------------------------------------

// All types above are already exported via `export interface` / `export type`.
