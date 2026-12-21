//==========================================================================================//
//  Runtime Trace — Public API                                                              //
//  Observational execution tracing for Feed Formulation workflows.                         //
//==========================================================================================//

// -----------------------------------------------------------------------------
// Event schema & types
// -----------------------------------------------------------------------------

export {
  TraceEventSchema,
  TraceEventCategorySchema,
  TraceEventTypeSchema,
  TraceStatusSchema,
  ProvenanceRefSchema,
  ErrorInfoSchema,
  TraceValueSchema,
  LineageLinkSchema,
  ExecutionTraceSchema,
  validateTraceEvent,
  type TraceEvent,
  type TraceEventCategory,
  type TraceEventType,
  type TraceStatus,
  type ProvenanceRef,
  type ErrorInfo,
  type TraceValue,
  type LineageLink,
  type ExecutionTrace,
  type TraceStatusResult,
} from "./trace-event";

// -----------------------------------------------------------------------------
// Trace context & recording policy
// -----------------------------------------------------------------------------

export {
  createTraceContext,
  createChildContext,
  DEFAULT_RECORDING_POLICY,
  redactValue,
  isTracingEnabled,
  type TraceContext,
  type TraceRecordingPolicy,
} from "./trace-context";

// -----------------------------------------------------------------------------
// Trace collector
// -----------------------------------------------------------------------------

export {
  TraceCollector,
  type TraceCollectorOptions,
  type TraceEventInput,
} from "./trace-collector";

// -----------------------------------------------------------------------------
// Data provenance
// -----------------------------------------------------------------------------

export {
  recordProvenanceValue,
  canonicalProvenance,
  generatedProvenance,
  runtimeProvenance,
  derivedProvenance,
  incompleteProvenance,
} from "./trace-provenance";

// -----------------------------------------------------------------------------
// Calculation recording
// -----------------------------------------------------------------------------

export {
  recordCalculation,
  recordCalculationFailure,
} from "./trace-calculation";

// -----------------------------------------------------------------------------
// Value lineage
// -----------------------------------------------------------------------------

export {
  recordLineage,
  recordLineageChain,
} from "./trace-lineage";

// -----------------------------------------------------------------------------
// Trace validation
// -----------------------------------------------------------------------------

export {
  TraceValidator,
  validateExecutionTrace,
  type TraceValidationError,
  type TraceValidationResult,
} from "./trace-validator";

// -----------------------------------------------------------------------------
// Trace serialization
// -----------------------------------------------------------------------------

export {
  serializeEvent,
  serializeTrace,
  traceToJson,
} from "./trace-serializer";

// -----------------------------------------------------------------------------
// Educational trace adapter
// -----------------------------------------------------------------------------

export {
  EducationalTraceAdapter,
  type TraceWorkflowPresentation,
  type TraceStepPresentation,
  type TraceEventPresentation,
  type TraceValuePresentation,
  type TraceErrorPresentation,
  type TraceLineagePresentation,
} from "./educational-trace-adapter";
