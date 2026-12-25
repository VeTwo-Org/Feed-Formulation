import type { ExecutionTrace } from "@vetwo/feed-core/workflow";
export interface TraceStepPresentation {
    readonly stepId: string;
    readonly stepNumber: number;
    readonly title: string;
    readonly category: string;
    readonly status: "started" | "completed" | "failed" | "skipped" | "rejected" | "cancelled" | "not-executed";
    readonly events: readonly TraceEventPresentation[];
    readonly inputs: readonly TraceValuePresentation[];
    readonly outputs: readonly TraceValuePresentation[];
    readonly actualValues: readonly TraceValuePresentation[];
    readonly errors: readonly TraceErrorPresentation[];
}
export interface TraceEventPresentation {
    readonly eventId: string;
    readonly sequence: number;
    readonly timestamp: string;
    readonly category: string;
    readonly type: string;
    readonly status: string;
    readonly data: Record<string, unknown>;
    readonly unmappedOperation: boolean;
    readonly diagnostic: string | undefined;
}
export interface TraceValuePresentation {
    readonly valueId: string;
    readonly actualValue: unknown;
    readonly type: string;
    readonly unit: string | undefined;
    readonly provenanceCategory: string;
    readonly sourceName: string;
    readonly lookupKey: string | undefined;
    readonly field: string | undefined;
    readonly producingStepId: string | undefined;
    readonly isActual: true;
}
export interface TraceErrorPresentation {
    readonly eventId: string;
    readonly code: string;
    readonly category: string;
    readonly message: string | undefined;
    readonly stepId: string | undefined;
    readonly terminated: boolean;
}
export interface TraceWorkflowPresentation {
    readonly traceId: string;
    readonly executionId: string;
    readonly parentExecutionId: string | undefined;
    readonly workflowId: string;
    readonly workflowName: string;
    readonly status: string;
    readonly truncated: boolean;
    readonly truncationDiagnostic: string | undefined;
    readonly steps: readonly TraceStepPresentation[];
    readonly values: readonly TraceValuePresentation[];
    readonly lineage: readonly TraceLineagePresentation[];
    readonly instrumentationErrors: readonly TraceErrorPresentation[];
    readonly isActualExecution: true;
}
export interface TraceLineagePresentation {
    readonly fromValueId: string;
    readonly toValueId: string;
    readonly relationship: string;
    readonly stepId: string | undefined;
    readonly fromValue: TraceValuePresentation | undefined;
    readonly toValue: TraceValuePresentation | undefined;
}
export declare class EducationalTraceAdapter {
    /** Convert an execution trace into a presentation model. All values are
     *  actual recorded runtime values (never synthetic). */
    toPresentation(trace: ExecutionTrace, workflowName?: string): TraceWorkflowPresentation;
    /** Build a lineage chain (source -> retrieved -> validated -> operand ->
     *  derived -> output) for a given final value, suitable for worked-example
     *  rendering. Returns links ordered from origin to final use. */
    lineageChainFor(trace: ExecutionTrace, finalValueId: string): TraceLineagePresentation[];
    /** Whether the trace represents an actual recorded execution (always true
     *  for this adapter) as opposed to a synthetic educational example. */
    isActual(_trace: ExecutionTrace): boolean;
    private stepNumberFromId;
    private stepTitleFromEvent;
    private inferStepStatus;
    private mergeStepStatus;
    private eventToPresentation;
    private valueToPresentation;
    private valuesToPresentations;
    private errorToPresentation;
}
//# sourceMappingURL=educational-trace-adapter.d.ts.map