//==========================================================================================//
//  Runtime Trace — Event Schema                                                            //
//  Typed and validated model for runtime execution trace events. Observational only:       //
//  events record what actually happened during workflow execution, never what should have  //
//  happened. Independent of the canonical Workflow Definition (W2) schema but references   //
//  its stable workflow/step IDs.                                                           //
//==========================================================================================//

import { z } from "zod";
import {
  StepIdSchema,
  WorkflowIdSchema,
  ProvenanceCategorySchema,
} from "../schema";

// -----------------------------------------------------------------------------
// Trace identity primitives
// -----------------------------------------------------------------------------

/** Globally unique execution trace identifier shared across related executions. */
export const TraceIdSchema = z
  .string()
  .min(1, "traceId must be a non-empty string.")
  .uuid("traceId must be a UUID.");

export type TraceId = string & { readonly __brand: "TraceId" };

/** Unique identifier for a single workflow operation execution. */
export const ExecutionIdSchema = z
  .string()
  .min(1, "executionId must be a non-empty string.")
  .uuid("executionId must be a UUID.");

export type ExecutionId = string & { readonly __brand: "ExecutionId" };

/** Unique identifier for a single trace event within an execution. */
export const EventIdSchema = z
  .string()
  .min(1, "eventId must be a non-empty string.")
  .uuid("eventId must be a UUID.");

export type EventId = string & { readonly __brand: "EventId" };

// -----------------------------------------------------------------------------
// Event categories and types
// -----------------------------------------------------------------------------

export const TraceEventCategorySchema = z.enum([
  "workflow",
  "step",
  "input",
  "dataRetrieval",
  "validation",
  "calculation",
  "output",
  "error",
]);

export type TraceEventCategory = z.infer<typeof TraceEventCategorySchema>;

export const TraceEventTypeSchema = z.enum([
  // Workflow lifecycle
  "workflow.started",
  "workflow.completed",
  "workflow.failed",
  "workflow.stopped",
  // Step lifecycle
  "step.started",
  "step.completed",
  "step.failed",
  "step.skipped",
  "step.rejected",
  // Input
  "input.received",
  "input.validated",
  // Data retrieval
  "dataRetrieval.started",
  "dataRetrieval.completed",
  "dataRetrieval.failed",
  // Validation
  "validation.applied",
  "validation.failed",
  // Calculation
  "calculation.started",
  "calculation.completed",
  "calculation.failed",
  // Output
  "output.produced",
  // Error
  "error.occurred",
]);

export type TraceEventType = z.infer<typeof TraceEventTypeSchema>;

export const TraceStatusSchema = z.enum([
  "started",
  "completed",
  "failed",
  "skipped",
  "rejected",
  "cancelled",
]);

export type TraceStatus = z.infer<typeof TraceStatusSchema>;

// -----------------------------------------------------------------------------
// Provenance reference (runtime counterpart of W2 DataProvenance)
// -----------------------------------------------------------------------------

export const ProvenanceRefSchema = z.object({
  category: ProvenanceCategorySchema,
  /** Human-readable source name. */
  sourceName: z.string().min(1),
  /** File path or resource reference when known. */
  sourcePath: z.string().optional(),
  /** Dataset identifier when applicable. */
  datasetId: z.string().optional(),
  /** Provider or loader identifier when applicable. */
  provider: z.string().optional(),
  /** Lookup key used to retrieve the data. */
  lookupKey: z.string().optional(),
  /** Specific record identifier retrieved. */
  recordId: z.string().optional(),
  /** Field or property reference. */
  field: z.string().optional(),
  /** Species the data applies to. */
  species: z.string().optional(),
  /** Status the data applies to. */
  status: z.string().optional(),
  /** Unit of the data value. */
  unit: z.string().optional(),
});

export type ProvenanceRef = z.infer<typeof ProvenanceRefSchema>;

// -----------------------------------------------------------------------------
// Error info (runtime error event payload)
// -----------------------------------------------------------------------------

export const ErrorInfoSchema = z.object({
  /** Error category (e.g. "validation", "lookup", "calculation", "orchestration"). */
  category: z.string().min(1),
  /** Actual error code produced by the domain operation. */
  code: z.string().min(1),
  /** Actual error message where safe to record. */
  message: z.string().optional(),
  /** Canonical step ID where the error occurred, if mapped. */
  stepId: StepIdSchema.optional(),
  /** Field associated with the error, when known. */
  field: z.string().optional(),
  /** Execution in which the error occurred. */
  executionId: ExecutionIdSchema.optional(),
  /** Whether execution terminated at this error. */
  terminated: z.boolean().default(true),
  /** Additional safe diagnostic context. */
  diagnosticContext: z.record(z.string(), z.unknown()).optional(),
  /** Structured parameter details when the error is parameter-related. */
  parameterDetails: z.record(z.string(), z.unknown()).optional(),
});

export type ErrorInfo = z.infer<typeof ErrorInfoSchema>;

// -----------------------------------------------------------------------------
// Traced value (for provenance and lineage)
// -----------------------------------------------------------------------------

export const TraceValueSchema = z.object({
  /** Stable identifier for this traced value within the trace. */
  valueId: z.string().min(1),
  /** The actual value observed at runtime (subject to redaction policy). */
  actualValue: z.unknown(),
  /** Runtime type name of the value. */
  type: z.string().min(1),
  /** Unit of the value when applicable. */
  unit: z.string().optional(),
  /** Provenance of the value. */
  provenance: ProvenanceRefSchema,
  /** Step that produced this value, if derived. */
  producingStepId: StepIdSchema.optional(),
  /** Steps that consumed this value, where known. */
  consumingStepIds: z.array(StepIdSchema).default([]),
});

export type TraceValue = z.infer<typeof TraceValueSchema>;

// -----------------------------------------------------------------------------
// Value lineage link
// -----------------------------------------------------------------------------

export const LineageRelationshipSchema = z.enum([
  "retrieved", // source record -> retrieved value
  "validated", // retrieved value -> validated input
  "operand", // validated input -> calculation operand
  "derived", // calculation operand(s) -> derived result
  "consumed", // derived result -> consuming step
  "output", // result -> workflow output
]);

export type LineageRelationship = z.infer<typeof LineageRelationshipSchema>;

export const LineageLinkSchema = z.object({
  /** Source value identifier. */
  fromValueId: z.string().min(1),
  /** Target value identifier. */
  toValueId: z.string().min(1),
  /** Nature of the relationship, established from actual execution. */
  relationship: LineageRelationshipSchema,
  /** Step in which the relationship was established, if any. */
  stepId: StepIdSchema.optional(),
});

export type LineageLink = z.infer<typeof LineageLinkSchema>;

// -----------------------------------------------------------------------------
// Main trace event
// -----------------------------------------------------------------------------

export const TraceEventSchema = z.object({
  eventId: EventIdSchema,
  traceId: TraceIdSchema,
  executionId: ExecutionIdSchema,
  /** Parent execution when this event belongs to a nested workflow. */
  parentExecutionId: ExecutionIdSchema.optional(),
  /** Canonical workflow step ID, if the operation maps to one. Absent for
   *  unmapped operations (see `unmappedOperation`). */
  stepId: StepIdSchema.optional(),
  /** 0-based sequence number within the execution. */
  sequence: z.number().int().nonnegative(),
  timestamp: z.string().datetime(),
  category: TraceEventCategorySchema,
  type: TraceEventTypeSchema,
  status: TraceStatusSchema.default("completed"),
  /** Event payload. Keys are field names; values are actual runtime values
   *  subject to the recording/redaction policy. */
  data: z.record(z.string(), z.unknown()).default({}),
  /** Provenance of a primary value carried by this event, if any. */
  provenance: ProvenanceRefSchema.optional(),
  /** Traced values introduced or referenced by this event. */
  values: z.array(TraceValueSchema).default([]),
  /** Lineage links established by this event. */
  lineage: z.array(LineageLinkSchema).default([]),
  /** Error information when the event records a failure. */
  error: ErrorInfoSchema.optional(),
  /** True when the operation could not be mapped to a canonical step. */
  unmappedOperation: z.boolean().default(false),
  /** Human-readable diagnostic when the event is partial, truncated, or
   *  unmapped. */
  diagnostic: z.string().optional(),
});

export type TraceEvent = z.infer<typeof TraceEventSchema>;

// -----------------------------------------------------------------------------
// Assembled execution trace
// -----------------------------------------------------------------------------

export const TraceStatusResultSchema = z.enum([
  "complete",
  "partial",
  "failed",
  "interrupted",
  "invalid",
]);

export type TraceStatusResult = z.infer<typeof TraceStatusResultSchema>;

export const ExecutionTraceSchema = z.object({
  traceId: TraceIdSchema,
  executionId: ExecutionIdSchema,
  parentExecutionId: ExecutionIdSchema.optional(),
  workflowId: WorkflowIdSchema,
  status: TraceStatusResultSchema,
  events: z.array(TraceEventSchema),
  values: z.array(TraceValueSchema).default([]),
  lineage: z.array(LineageLinkSchema).default([]),
  /** True when storage limits forced event truncation. */
  truncated: z.boolean().default(false),
  /** Diagnostic explaining truncation or incompleteness, when applicable. */
  truncationDiagnostic: z.string().optional(),
  instrumentationErrors: z
    .array(ErrorInfoSchema)
    .default([]),
});

export type ExecutionTrace = z.infer<typeof ExecutionTraceSchema>;

export function createTraceEvent(
  input: Omit<TraceEvent, "eventId" | "sequence" | "timestamp"> & {
    eventId?: string;
    sequence?: number;
    timestamp?: string;
  },
): TraceEvent {
  return {
    eventId: input.eventId ?? crypto.randomUUID(),
    sequence: input.sequence ?? 0,
    timestamp: input.timestamp ?? new Date().toISOString(),
    ...input,
  };
}

export function validateTraceEvent(unknownValue: unknown): {
  valid: boolean;
  event?: TraceEvent;
  errors: z.ZodIssue[];
} {
  const result = TraceEventSchema.safeParse(unknownValue);
  if (!result.success) {
    return { valid: false, errors: result.error.issues };
  }
  return { valid: true, event: result.data, errors: [] };
}
