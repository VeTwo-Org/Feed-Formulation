//==========================================================================================//
//  Runtime Trace — Trace Serializer                                                        //
//  Serializes traces to JSON-safe values. Never serializes arbitrary objects or entire     //
//  application state; non-serializable values are replaced with safe placeholders.         //
//==========================================================================================//

import type {
  TraceEvent,
  ExecutionTrace,
  ErrorInfo,
  TraceValue,
} from "./trace-event";

// Placeholder used for values that cannot be safely serialized.
const SERIALIZATION_PLACEHOLDER = "[SERIALIZATION_PLACEHOLDER]";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function safeSerialize(value: unknown, depth: number): unknown {
  if (depth > 10) {
    return SERIALIZATION_PLACEHOLDER;
  }
  if (value === null || value === undefined) {
    return value;
  }
  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((v) => safeSerialize(v, depth + 1));
  }
  if (isPlainObject(value)) {
    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value)) {
      result[key] = safeSerialize(val, depth + 1);
    }
    return result;
  }
  // Errors, Quantity instances, Dates, and other objects: serialize safely or
  // replace with placeholder. Never throw.
  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message,
      ...("code" in value && { code: (value as { code?: unknown }).code }),
    };
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  // toJSON fallback (e.g. Quantity, ConsumptionError) when it produces plain data.
  if (typeof (value as { toJSON?: () => unknown }).toJSON === "function") {
    try {
      return safeSerialize(
        (value as { toJSON: () => unknown }).toJSON(),
        depth + 1,
      );
    } catch {
      return SERIALIZATION_PLACEHOLDER;
    }
  }
  return SERIALIZATION_PLACEHOLDER;
}

/** Serialize a single trace event to a JSON-safe value. */
export function serializeEvent(event: TraceEvent): unknown {
  return safeSerialize(event, 0);
}

/** Serialize an execution trace to a JSON-safe value. */
export function serializeTrace(trace: ExecutionTrace): unknown {
  return {
    traceId: trace.traceId,
    executionId: trace.executionId,
    parentExecutionId: trace.parentExecutionId,
    workflowId: trace.workflowId,
    status: trace.status,
    events: trace.events.map((e) => serializeEvent(e)),
    values: trace.values.map((v) => serializeEventValue(v)),
    lineage: trace.lineage,
    truncated: trace.truncated,
    truncationDiagnostic: trace.truncationDiagnostic,
    instrumentationErrors: trace.instrumentationErrors.map((e) =>
      serializeError(e),
    ),
  };
}

function serializeEventValue(value: TraceValue): unknown {
  return {
    valueId: value.valueId,
    actualValue: safeSerialize(value.actualValue, 0),
    type: value.type,
    unit: value.unit,
    provenance: safeSerialize(value.provenance, 0),
    producingStepId: value.producingStepId,
    consumingStepIds: value.consumingStepIds,
  };
}

function serializeError(error: ErrorInfo): unknown {
  return {
    category: error.category,
    code: error.code,
    message: error.message,
    stepId: error.stepId,
    executionId: error.executionId,
    terminated: error.terminated,
    diagnosticContext: safeSerialize(error.diagnosticContext, 0),
  };
}

/** Serialize a trace to a JSON string. Throws only if the trace itself is
 *  malformed beyond safe serialization (should not happen with validated
 *  traces). */
export function traceToJson(trace: ExecutionTrace): string {
  return JSON.stringify(serializeTrace(trace), null, 2);
}
