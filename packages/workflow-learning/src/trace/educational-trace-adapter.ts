//==========================================================================================//
//  Runtime Trace — Educational Trace Adapter                                               //
//  Converts a runtime execution trace into a presentation-friendly model consumable by     //
//  W6 (SVG annotations, Web timelines, PDF worked examples). Keeps expected workflow and   //
//  actual execution separate; clearly distinguishes actual runtime executions from           //
//  synthetic educational examples.                                                         //
//  Canonical home: @vetwo/feed-workflow-learning                                           //
//  Trace types (ExecutionTrace, TraceEvent, TraceValue, LineageLink) are imported from     //
//  @vetwo/feed-core — Core owns the neutral capture infrastructure.                        //
//==========================================================================================//

import type {
  ExecutionTrace,
  TraceEvent,
  TraceValue,
} from "@vetwo/feed-core/workflow";

// -----------------------------------------------------------------------------
// Presentation model
// -----------------------------------------------------------------------------

export interface TraceStepPresentation {
  readonly stepId: string;
  readonly stepNumber: number;
  readonly title: string;
  readonly category: string;
  readonly status:
    | "started"
    | "completed"
    | "failed"
    | "skipped"
    | "rejected"
    | "cancelled"
    | "not-executed";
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
  readonly isActual: true; // runtime traces always record actual values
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

// -----------------------------------------------------------------------------
// Adapter
// -----------------------------------------------------------------------------

export class EducationalTraceAdapter {
  /** Convert an execution trace into a presentation model. All values are
   *  actual recorded runtime values (never synthetic). */
  toPresentation(
    trace: ExecutionTrace,
    workflowName?: string,
  ): TraceWorkflowPresentation {
    interface MutableStep {
      readonly stepId: string;
      readonly stepNumber: number;
      readonly title: string;
      readonly category: string;
      status: TraceStepPresentation["status"];
      events: TraceEventPresentation[];
      inputs: TraceValuePresentation[];
      outputs: TraceValuePresentation[];
      actualValues: TraceValuePresentation[];
      errors: TraceErrorPresentation[];
    }

    const byStep = new Map<string, MutableStep>();
    const stepOrder: string[] = [];

    for (const event of trace.events) {
      if (event.stepId !== undefined) {
        if (!byStep.has(event.stepId)) {
          byStep.set(event.stepId, {
            stepId: event.stepId,
            stepNumber: this.stepNumberFromId(event.stepId),
            title: this.stepTitleFromEvent(event),
            category: event.category,
            status: this.inferStepStatus(event.status),
            events: [],
            inputs: [],
            outputs: [],
            actualValues: [],
            errors: [],
          });
          stepOrder.push(event.stepId);
        }
        const step = byStep.get(event.stepId)!;
        step.events.push(this.eventToPresentation(event));
        // Track latest status per step
        step.status = this.mergeStepStatus(step.status, event.status);
        if (event.type === "error.occurred" && event.error) {
          step.errors.push(this.errorToPresentation(event));
        }
        if (event.category === "input") {
          step.inputs.push(...this.valuesToPresentations(event.values));
        }
        if (event.category === "output") {
          step.outputs.push(...this.valuesToPresentations(event.values));
        }
      }
    }

    // Steps that have a definition but no events are "not-executed".
    // We only know steps from events here; canonical step definitions are
    // supplied by W2/W4 and merged at render time.

    const steps = stepOrder.map((sid) => {
      const m = byStep.get(sid)!;
      return {
        stepId: m.stepId,
        stepNumber: m.stepNumber,
        title: m.title,
        category: m.category,
        status: m.status,
        events: m.events,
        inputs: m.inputs,
        outputs: m.outputs,
        actualValues: m.actualValues,
        errors: m.errors,
      } as TraceStepPresentation;
    });

    const values = trace.values.map((v) => this.valueToPresentation(v));
    const lineage = trace.lineage.map((l) => ({
      fromValueId: l.fromValueId,
      toValueId: l.toValueId,
      relationship: l.relationship,
      stepId: l.stepId,
      fromValue: values.find((v) => v.valueId === l.fromValueId),
      toValue: values.find((v) => v.valueId === l.toValueId),
    }));

    return {
      traceId: trace.traceId,
      executionId: trace.executionId,
      parentExecutionId: trace.parentExecutionId,
      workflowId: trace.workflowId,
      workflowName: workflowName ?? trace.workflowId,
      status: trace.status,
      truncated: trace.truncated,
      truncationDiagnostic: trace.truncationDiagnostic,
      steps,
      values,
      lineage,
      instrumentationErrors: trace.instrumentationErrors.map((e) => ({
        eventId: "",
        code: e.code,
        category: e.category,
        message: e.message ?? undefined,
        stepId: e.stepId ?? undefined,
        terminated: e.terminated,
      })),
      isActualExecution: true,
    };
  }

  /** Build a lineage chain (source -> retrieved -> validated -> operand ->
   *  derived -> output) for a given final value, suitable for worked-example
   *  rendering. Returns links ordered from origin to final use. */
  lineageChainFor(
    trace: ExecutionTrace,
    finalValueId: string,
  ): TraceLineagePresentation[] {
    const valuePresentations = trace.values.map((v) =>
      this.valueToPresentation(v),
    );
    const getPres = (id: string) =>
      valuePresentations.find((v) => v.valueId === id);

    // Walk backwards from the final value following incoming links.
    const chain: TraceLineagePresentation[] = [];
    const visited = new Set<string>();
    let current: string | undefined = finalValueId;

    while (current !== undefined && !visited.has(current)) {
      visited.add(current);
      const incoming = trace.lineage.filter((l) => l.toValueId === current);
      if (incoming.length === 0) break;
      // Prefer the most recent link (highest sequence via event order is not
      // stored on links; use first match).
      const link = incoming[0];
      if (!link) break;
      chain.push({
        fromValueId: link.fromValueId,
        toValueId: link.toValueId,
        relationship: link.relationship,
        stepId: link.stepId,
        fromValue: getPres(link.fromValueId),
        toValue: getPres(link.toValueId),
      });
      current = link.fromValueId;
    }

    chain.reverse();
    return chain;
  }

  /** Whether the trace represents an actual recorded execution (always true
   *  for this adapter) as opposed to a synthetic educational example. */
  isActual(_trace: ExecutionTrace): boolean {
    return true;
  }

  // -------------------------------------------------------------------------
  // Helpers
  // -------------------------------------------------------------------------

  private stepNumberFromId(stepId: string): number {
    const match = stepId.match(/(\d+)$/);
    return match ? parseInt(match[1]!, 10) : 0;
  }

  private stepTitleFromEvent(event: TraceEvent): string {
    return String(event.data.title ?? event.type);
  }

  private inferStepStatus(status: string): TraceStepPresentation["status"] {
    switch (status) {
      case "started":
        return "started";
      case "completed":
        return "completed";
      case "failed":
        return "failed";
      case "skipped":
        return "skipped";
      case "rejected":
        return "rejected";
      case "cancelled":
        return "cancelled";
      default:
        return "not-executed";
    }
  }

  private mergeStepStatus(
    current: TraceStepPresentation["status"],
    eventStatus: string,
  ): TraceStepPresentation["status"] {
    const priority: Record<string, number> = {
      "not-executed": 0,
      started: 1,
      completed: 2,
      skipped: 2,
      rejected: 3,
      failed: 4,
      cancelled: 4,
    };
    const currentPriority = priority[current] ?? 0;
    const eventPriority = priority[eventStatus] ?? 0;
    return eventPriority > currentPriority
      ? (eventStatus as TraceStepPresentation["status"])
      : current;
  }

  private eventToPresentation(event: TraceEvent): TraceEventPresentation {
    return {
      eventId: event.eventId,
      sequence: event.sequence,
      timestamp: event.timestamp,
      category: event.category,
      type: event.type,
      status: event.status,
      data: event.data,
      unmappedOperation: event.unmappedOperation,
      diagnostic: event.diagnostic,
    };
  }

  private valueToPresentation(value: TraceValue): TraceValuePresentation {
    return {
      valueId: value.valueId,
      actualValue: value.actualValue,
      type: value.type,
      unit: value.unit,
      provenanceCategory: value.provenance.category,
      sourceName: value.provenance.sourceName,
      lookupKey: value.provenance.lookupKey,
      field: value.provenance.field,
      producingStepId: value.producingStepId,
      isActual: true,
    };
  }

  private valuesToPresentations(
    values: readonly TraceValue[],
  ): TraceValuePresentation[] {
    return values.map((v) => this.valueToPresentation(v));
  }

  private errorToPresentation(event: TraceEvent): TraceErrorPresentation {
    return {
      eventId: event.eventId,
      code: event.error?.code ?? "UNKNOWN",
      category: event.error?.category ?? "error",
      message: event.error?.message,
      stepId: event.error?.stepId ?? event.stepId,
      terminated: event.error?.terminated ?? true,
    };
  }
}
