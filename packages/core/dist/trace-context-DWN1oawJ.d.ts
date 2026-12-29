import { T as TraceEvent, a as TraceValue, L as LineageLink, E as ErrorInfo, b as TraceId, c as ExecutionId } from './trace-event-a2V6bU4C.js';

interface TraceCollectorOptions {
    readonly maxEvents: number;
}
/** Input to `TraceCollector.add`. `values`, `lineage`, and `unmappedOperation`
 *  are optional and filled with defaults when absent. */
type TraceEventInput = Omit<TraceEvent, "values" | "lineage" | "unmappedOperation"> & {
    readonly values?: TraceEvent["values"];
    readonly lineage?: TraceEvent["lineage"];
    readonly unmappedOperation?: TraceEvent["unmappedOperation"];
};
declare class TraceCollector {
    private readonly events;
    private readonly values;
    private readonly lineage;
    private readonly instrumentationErrors;
    private readonly maxEvents;
    private truncated;
    private truncationDiagnostic;
    private closed;
    constructor(options: TraceCollectorOptions);
    /** Add an event to the collection. Returns true if stored, false if the
     *  collector is closed. When the event cap is reached, the event is not
     *  stored and truncation is recorded explicitly (never silently dropped). */
    add(event: TraceEventInput): boolean;
    /** Record a traced value (provenance/lineage). */
    addValue(value: TraceValue): boolean;
    /** Record a lineage link between traced values. */
    addLineage(link: LineageLink): boolean;
    /** Record an instrumentation error (trace-layer failure, not a domain
     *  error). These are kept separate from domain error events so trace
     *  failures never masquerade as domain failures. */
    addInstrumentationError(error: ErrorInfo): boolean;
    /** All events in insertion (execution) order. */
    getEvents(): readonly TraceEvent[];
    /** Events for a specific execution ID. */
    getEventsForExecution(executionId: string): readonly TraceEvent[];
    /** All traced values. */
    getValues(): readonly TraceValue[];
    /** All lineage links. */
    getLineage(): readonly LineageLink[];
    /** All instrumentation errors. */
    getInstrumentationErrors(): readonly ErrorInfo[];
    getMaxEvents(): number;
    getEventCount(): number;
    /** Whether the trace was truncated due to storage limits. */
    isTruncated(): boolean;
    getTruncationDiagnostic(): string | undefined;
    /** Whether the collector has been closed (no further writes accepted). */
    isClosed(): boolean;
    /** Close the collector, preventing further writes. */
    close(): void;
    /** Clear all stored data (used by tests). */
    clear(): void;
    /** Assemble a serializable trace snapshot for this collector's contents,
     *  scoped to an optional execution ID. */
    assembleTrace(options?: {
        readonly traceId?: string;
        readonly workflowId?: string;
        readonly executionId?: string;
        readonly status?: "complete" | "partial" | "failed" | "interrupted";
    }): {
        traceId: string;
        executionId: string | undefined;
        parentExecutionId: string | undefined;
        workflowId: string | undefined;
        status: "complete" | "partial" | "failed" | "interrupted";
        events: readonly TraceEvent[];
        values: readonly TraceValue[];
        lineage: readonly LineageLink[];
        truncated: boolean;
        truncationDiagnostic: string | undefined;
        instrumentationErrors: readonly ErrorInfo[];
    };
    /** Serialize the collector contents to a JSON-safe value. Non-serializable
     *  values are replaced with a safe placeholder rather than throwing. */
    toJSON(): unknown;
}

/** Configuration governing what may be recorded and how. */
interface TraceRecordingPolicy {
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
interface TraceContext {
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

export type { TraceContext as T };
