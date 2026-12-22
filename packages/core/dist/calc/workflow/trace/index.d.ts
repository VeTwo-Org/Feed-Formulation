export { TraceEventSchema, TraceEventCategorySchema, TraceEventTypeSchema, TraceStatusSchema, ProvenanceRefSchema, ErrorInfoSchema, TraceValueSchema, LineageLinkSchema, ExecutionTraceSchema, validateTraceEvent, type TraceEvent, type TraceEventCategory, type TraceEventType, type TraceStatus, type ProvenanceRef, type ErrorInfo, type TraceValue, type LineageLink, type ExecutionTrace, type TraceStatusResult, } from "./trace-event";
export { createTraceContext, createChildContext, DEFAULT_RECORDING_POLICY, redactValue, isTracingEnabled, type TraceContext, type TraceRecordingPolicy, } from "./trace-context";
export { TraceCollector, type TraceCollectorOptions, type TraceEventInput, } from "./trace-collector";
export { recordProvenanceValue, canonicalProvenance, generatedProvenance, runtimeProvenance, derivedProvenance, incompleteProvenance, } from "./trace-provenance";
export { recordCalculation, recordCalculationFailure, } from "./trace-calculation";
export { recordLineage, recordLineageChain } from "./trace-lineage";
export { TraceValidator, validateExecutionTrace, type TraceValidationError, type TraceValidationResult, } from "./trace-validator";
export { serializeEvent, serializeTrace, traceToJson, } from "./trace-serializer";
export { EducationalTraceAdapter, type TraceWorkflowPresentation, type TraceStepPresentation, type TraceEventPresentation, type TraceValuePresentation, type TraceErrorPresentation, type TraceLineagePresentation, } from "./educational-trace-adapter";
//# sourceMappingURL=index.d.ts.map