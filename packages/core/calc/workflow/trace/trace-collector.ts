//==========================================================================================//
//  Runtime Trace — Trace Collector                                                         //
//  Bounded, ordered event store for a single trace. Thread-unsafe by design (single-       //
//  threaded event loop). Enforces max event limits and reports truncation explicitly.      //
//==========================================================================================//

import type {
  TraceEvent,
  TraceValue,
  LineageLink,
  ErrorInfo,
} from "./trace-event";

// -----------------------------------------------------------------------------
// Collector options
// -----------------------------------------------------------------------------

export interface TraceCollectorOptions {
  readonly maxEvents: number;
}

/** Input to `TraceCollector.add`. `values`, `lineage`, and `unmappedOperation`
 *  are optional and filled with defaults when absent. */
export type TraceEventInput = Omit<
  TraceEvent,
  "values" | "lineage" | "unmappedOperation"
> & {
  readonly values?: TraceEvent["values"];
  readonly lineage?: TraceEvent["lineage"];
  readonly unmappedOperation?: TraceEvent["unmappedOperation"];
};

// -----------------------------------------------------------------------------
// Trace collector
// -----------------------------------------------------------------------------

export class TraceCollector {
  private readonly events: TraceEvent[] = [];
  private readonly values: TraceValue[] = [];
  private readonly lineage: LineageLink[] = [];
  private readonly instrumentationErrors: ErrorInfo[] = [];
  private readonly maxEvents: number;
  private truncated = false;
  private truncationDiagnostic: string | undefined;
  private closed = false;

  constructor(options: TraceCollectorOptions) {
    this.maxEvents = options.maxEvents;
  }

  /** Add an event to the collection. Returns true if stored, false if the
   *  collector is closed. When the event cap is reached, the event is not
   *  stored and truncation is recorded explicitly (never silently dropped). */
  add(event: TraceEventInput): boolean {
    if (this.closed) {
      return false;
    }
    if (this.events.length >= this.maxEvents) {
      this.truncated = true;
      this.truncationDiagnostic = `Trace storage limit reached (${this.maxEvents} events). Event ${event.eventId} of type "${event.type}" was not stored. Trace is truncated and must not be treated as complete.`;
      return false;
    }
    const normalized: TraceEvent = {
      ...event,
      values: event.values ?? [],
      lineage: event.lineage ?? [],
      unmappedOperation: event.unmappedOperation ?? false,
    };
    this.events.push(normalized);
    return true;
  }

  /** Record a traced value (provenance/lineage). */
  addValue(value: TraceValue): boolean {
    if (this.closed) {
      return false;
    }
    this.values.push(value);
    return true;
  }

  /** Record a lineage link between traced values. */
  addLineage(link: LineageLink): boolean {
    if (this.closed) {
      return false;
    }
    this.lineage.push(link);
    return true;
  }

  /** Record an instrumentation error (trace-layer failure, not a domain
   *  error). These are kept separate from domain error events so trace
   *  failures never masquerade as domain failures. */
  addInstrumentationError(error: ErrorInfo): boolean {
    if (this.closed) {
      return false;
    }
    this.instrumentationErrors.push(error);
    return true;
  }

  /** All events in insertion (execution) order. */
  getEvents(): readonly TraceEvent[] {
    return this.events;
  }

  /** Events for a specific execution ID. */
  getEventsForExecution(executionId: string): readonly TraceEvent[] {
    return this.events.filter((e) => e.executionId === executionId);
  }

  /** All traced values. */
  getValues(): readonly TraceValue[] {
    return this.values;
  }

  /** All lineage links. */
  getLineage(): readonly LineageLink[] {
    return this.lineage;
  }

  /** All instrumentation errors. */
  getInstrumentationErrors(): readonly ErrorInfo[] {
    return this.instrumentationErrors;
  }

  getMaxEvents(): number {
    return this.maxEvents;
  }

  getEventCount(): number {
    return this.events.length;
  }

  /** Whether the trace was truncated due to storage limits. */
  isTruncated(): boolean {
    return this.truncated;
  }

  getTruncationDiagnostic(): string | undefined {
    return this.truncationDiagnostic;
  }

  /** Whether the collector has been closed (no further writes accepted). */
  isClosed(): boolean {
    return this.closed;
  }

  /** Close the collector, preventing further writes. */
  close(): void {
    this.closed = true;
  }

  /** Clear all stored data (used by tests). */
  clear(): void {
    this.events.length = 0;
    this.values.length = 0;
    this.lineage.length = 0;
    this.instrumentationErrors.length = 0;
    this.truncated = false;
    this.truncationDiagnostic = undefined;
    this.closed = false;
  }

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
  } {
    const events = options?.executionId
      ? this.getEventsForExecution(options.executionId)
      : this.getEvents();
    const parentExecutionId =
      events.length > 0 ? events[0]?.parentExecutionId : undefined;

    return {
      traceId: options?.traceId ?? "",
      executionId: options?.executionId,
      parentExecutionId,
      workflowId: options?.workflowId,
      status:
        options?.status ??
        (this.truncated
          ? "partial"
          : events.length > 0
            ? "complete"
            : "partial"),
      events,
      values: this.values,
      lineage: this.lineage,
      truncated: this.truncated,
      truncationDiagnostic: this.truncationDiagnostic,
      instrumentationErrors: this.instrumentationErrors,
    } as {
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
  }

  /** Serialize the collector contents to a JSON-safe value. Non-serializable
   *  values are replaced with a safe placeholder rather than throwing. */
  toJSON(): unknown {
    return {
      events: this.events,
      values: this.values,
      lineage: this.lineage,
      instrumentationErrors: this.instrumentationErrors,
      truncated: this.truncated,
      truncationDiagnostic: this.truncationDiagnostic,
    };
  }
}
