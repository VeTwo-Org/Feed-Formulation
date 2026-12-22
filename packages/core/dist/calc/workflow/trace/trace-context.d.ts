import { TraceCollector } from "./trace-collector";
import type { TraceId, ExecutionId } from "./trace-event";
/** Configuration governing what may be recorded and how. */
export interface TraceRecordingPolicy {
    /** Whether trace collection is active. Opt-in; defaults to false. */
    readonly enabled: boolean;
    /** Field names whose values must be redacted in trace data. */
    readonly redactFields: ReadonlySet<string>;
    /** Whether to redact sensitive values generally (scientific inputs require
     *  explicit opt-in via `allowScientificInputs`). */
    readonly redactValues: boolean;
    /** Whether scientific inputs required to explain calculations may be
     *  recorded. Defaults to false. */
    readonly allowScientificInputs: boolean;
    /** Maximum number of events stored before truncation. */
    readonly maxEvents: number;
    /** Whether trace failures must change domain results (strict integrity). */
    readonly strictIntegrity: boolean;
}
/** Default recording policy: collection disabled, scientific inputs not
 *  allowed, generous event cap, lenient integrity. */
export declare const DEFAULT_RECORDING_POLICY: TraceRecordingPolicy;
export interface TraceContext {
    readonly traceId: TraceId;
    readonly workflowId: string;
    readonly executionId: ExecutionId;
    readonly parentExecutionId?: ExecutionId;
    readonly enabled: boolean;
    readonly recordingPolicy: TraceRecordingPolicy;
    /** Collector bound to this context. Shared across nested executions of the
     *  same trace so events can be queried per-execution or per-trace. */
    readonly collector: TraceCollector;
}
export interface CreateTraceContextOptions {
    /** Workflow ID this context belongs to (canonical W2 workflow ID). */
    readonly workflowId: string;
    /** Optional explicit trace ID; generated when omitted. */
    readonly traceId?: TraceId;
    /** Optional explicit execution ID; generated when omitted. */
    readonly executionId?: ExecutionId;
    readonly parentExecutionId?: ExecutionId;
    readonly recordingPolicy?: Partial<TraceRecordingPolicy>;
}
export declare function createTraceContext(options: CreateTraceContextOptions): TraceContext;
/** Create a child execution context for a nested workflow invoked within a
 *  parent execution. Shares the traceId and collector, assigns a new
 *  executionId, and records the parent link. */
export declare function createChildContext(parent: TraceContext, childWorkflowId: string, overrides?: Partial<CreateTraceContextOptions & {
    recordingPolicy?: Partial<TraceRecordingPolicy>;
}>): TraceContext;
/** Redact a value according to the recording policy. Returns a sentinel when
 *  the value must not be recorded as-is. Never returns the original when
 *  redacted. */
export declare function redactValue(policy: TraceRecordingPolicy, key: string, value: unknown): unknown;
/** Check whether tracing is meaningfully active (enabled and collecting).
 *  Type guard: narrows `TraceContext | undefined` to `TraceContext`. */
export declare function isTracingEnabled(context: TraceContext | undefined): context is TraceContext;
//# sourceMappingURL=trace-context.d.ts.map