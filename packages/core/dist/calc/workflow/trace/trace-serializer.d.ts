import type { TraceEvent, ExecutionTrace } from "./trace-event";
/** Serialize a single trace event to a JSON-safe value. */
export declare function serializeEvent(event: TraceEvent): unknown;
/** Serialize an execution trace to a JSON-safe value. */
export declare function serializeTrace(trace: ExecutionTrace): unknown;
/** Serialize a trace to a JSON string. Throws only if the trace itself is
 *  malformed beyond safe serialization (should not happen with validated
 *  traces). */
export declare function traceToJson(trace: ExecutionTrace): string;
//# sourceMappingURL=trace-serializer.d.ts.map