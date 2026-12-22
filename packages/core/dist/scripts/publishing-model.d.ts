import type { WorkflowStep, StepId, WorkflowId, FormulaId } from "../calc/workflow/schema";
import type { ExplanationLevel } from "../calc/workflow/educational/schema";
import type { ExecutionTrace } from "../calc/workflow/trace/trace-event";
export type ExplanationDepth = ExplanationLevel;
export interface FormulaPresentation {
    formulaId: FormulaId;
    name: string;
    purpose: string;
    expression: string;
    symbols: Array<{
        name: string;
        meaning: string;
        unit?: string;
    }>;
    inputValues: Array<{
        symbol: string;
        value: string;
        source: string;
    }>;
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
    glossary: Array<{
        term: string;
        definition: string;
    }>;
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
    inputs: Array<{
        name: string;
        value: unknown;
        source?: string;
    }>;
    outputs: Array<{
        name: string;
        value: unknown;
    }>;
    errors: Array<{
        code: string;
        message: string;
        stepId?: string;
    }>;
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
export declare function buildPublishingModel(options: BuildPublishingModelOptions): PublishingModel;
/** List all workflow IDs that have both a canonical definition and educational metadata. */
export declare function listPublishableWorkflows(): WorkflowId[];
/** Validate a publishing model for cross-format consistency. */
export declare function validatePublishingModel(model: PublishingModel): {
    valid: boolean;
    errors: string[];
    warnings: string[];
};
//# sourceMappingURL=publishing-model.d.ts.map