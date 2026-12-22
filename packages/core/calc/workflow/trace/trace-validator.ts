//==========================================================================================//
//  Runtime Trace — Trace Validator                                                         //
//  Validates an assembled execution trace: identity, workflow/step references, sequence,   //
//  event types, provenance, value references, units, lifecycle transitions, calculations,  //
//  lineage, and completion/failure consistency.                                            //
//==========================================================================================//

import { z } from "zod";
import {
  StepIdSchema,
  WorkflowIdSchema,
  ProvenanceCategorySchema,
} from "../schema";
import type {
  ExecutionTrace,
  TraceEvent,
  TraceValue,
  LineageLink,
  ErrorInfo,
  TraceStatusResult,
} from "./trace-event";

// -----------------------------------------------------------------------------
// Validation result
// -----------------------------------------------------------------------------

export interface TraceValidationError {
  code: string;
  eventId?: string;
  stepId?: string;
  field: string;
  message: string;
  severity: "error" | "warning";
}

export interface TraceValidationResult {
  valid: boolean;
  status: "complete" | "partial" | "failed" | "interrupted" | "invalid";
  errors: TraceValidationError[];
  warnings: TraceValidationError[];
  hasIncompleteProvenance: boolean;
  hasUnmappedOperation: boolean;
  interruptedByInstrumentation: boolean;
}

// -----------------------------------------------------------------------------
// Validator
// -----------------------------------------------------------------------------

export class TraceValidator {
  validate(trace: ExecutionTrace): TraceValidationResult {
    const errors: TraceValidationError[] = [];
    const warnings: TraceValidationError[] = [];
    let hasIncompleteProvenance = false;
    let hasUnmappedOperation = false;
    let interruptedByInstrumentation = false;

    // --- Trace identity ---
    if (!trace.traceId || typeof trace.traceId !== "string") {
      errors.push({
        code: "INVALID_TRACE_ID",
        field: "traceId",
        message: "traceId must be a non-empty string.",
        severity: "error",
      });
    }
    if (!trace.executionId || typeof trace.executionId !== "string") {
      errors.push({
        code: "INVALID_EXECUTION_ID",
        field: "executionId",
        message: "executionId must be a non-empty string.",
        severity: "error",
      });
    }
    if (!trace.workflowId || typeof trace.workflowId !== "string") {
      errors.push({
        code: "INVALID_WORKFLOW_ID",
        field: "workflowId",
        message: "workflowId must be a non-empty string.",
        severity: "error",
      });
    } else {
      const workflowParse = WorkflowIdSchema.safeParse(trace.workflowId);
      if (!workflowParse.success) {
        errors.push({
          code: "INVALID_WORKFLOW_ID_FORMAT",
          field: "workflowId",
          message: `workflowId "${trace.workflowId}" does not match canonical workflow ID format.`,
          severity: "error",
        });
      }
    }

    // --- Truncation / instrumentation ---
    if (trace.truncated) {
      warnings.push({
        code: "TRACE_TRUNCATED",
        field: "truncated",
        message:
          trace.truncationDiagnostic ??
          "Trace was truncated due to storage limits; not all events are present.",
        severity: "warning",
      });
    }
    if (trace.instrumentationErrors.length > 0) {
      interruptedByInstrumentation = true;
      errors.push({
        code: "INSTRUMENTATION_ERROR",
        field: "instrumentationErrors",
        message: `${trace.instrumentationErrors.length} instrumentation error(s) recorded; trace may be incomplete.`,
        severity: "error",
      });
    }

    // --- Event validation ---
    const stepIdsSeen = new Set<string>();
    const valueIds = new Set<string>();
    const eventIds = new Set<string>();
    let previousSequence: number | undefined;
    let lastEvent: TraceEvent | undefined;
    let hasCompleted = false;
    let hasFailed = false;

    for (const event of trace.events) {
      const eventIndex = trace.events.indexOf(event);

      // Event ID uniqueness
      if (eventIds.has(event.eventId)) {
        errors.push({
          code: "DUPLICATE_EVENT_ID",
          eventId: event.eventId,
          field: "events.eventId",
          message: `Duplicate event ID "${event.eventId}".`,
          severity: "error",
        });
      }
      eventIds.add(event.eventId);

      // Trace/execution identity consistency
      if (event.traceId !== trace.traceId) {
        errors.push({
          code: "TRACE_ID_MISMATCH",
          eventId: event.eventId,
          field: "events.traceId",
          message: `Event traceId "${event.traceId}" does not match trace traceId "${trace.traceId}".`,
          severity: "error",
        });
      }
      if (
        event.executionId !== trace.executionId &&
        event.executionId !== trace.parentExecutionId
      ) {
        // Allow nested execution IDs but flag if unrelated
        errors.push({
          code: "EXECUTION_ID_MISMATCH",
          eventId: event.eventId,
          field: "events.executionId",
          message: `Event executionId "${event.executionId}" does not match trace executionId "${trace.executionId}".`,
          severity: "error",
        });
      }

      // Step ID format validity when present
      if (event.stepId !== undefined) {
        const stepParse = StepIdSchema.safeParse(event.stepId);
        if (!stepParse.success) {
          errors.push({
            code: "INVALID_STEP_ID_FORMAT",
            eventId: event.eventId,
            stepId: event.stepId,
            field: "events.stepId",
            message: `stepId "${event.stepId}" does not match canonical step ID format.`,
            severity: "error",
          });
        } else {
          stepIdsSeen.add(event.stepId);
        }
      }

      // Sequence ordering
      if (
        previousSequence !== undefined &&
        event.sequence <= previousSequence
      ) {
        errors.push({
          code: "INVALID_EVENT_SEQUENCE",
          eventId: event.eventId,
          field: "events.sequence",
          message: `Event sequence ${event.sequence} is not strictly greater than previous sequence ${previousSequence}.`,
          severity: "error",
        });
      }
      previousSequence = event.sequence;

      // Category/type pairing
      const validPairings: Record<string, string[]> = {
        workflow: [
          "workflow.started",
          "workflow.completed",
          "workflow.failed",
          "workflow.stopped",
        ],
        step: [
          "step.started",
          "step.completed",
          "step.failed",
          "step.skipped",
          "step.rejected",
        ],
        input: ["input.received", "input.validated"],
        dataRetrieval: [
          "dataRetrieval.started",
          "dataRetrieval.completed",
          "dataRetrieval.failed",
        ],
        validation: ["validation.applied", "validation.failed"],
        calculation: [
          "calculation.started",
          "calculation.completed",
          "calculation.failed",
        ],
        output: ["output.produced"],
        error: ["error.occurred"],
      };
      const expected = validPairings[event.category];
      if (expected && !expected.includes(event.type)) {
        errors.push({
          code: "INVALID_EVENT_TYPE_FOR_CATEGORY",
          eventId: event.eventId,
          field: "events.type",
          message: `Event type "${event.type}" is not valid for category "${event.category}".`,
          severity: "error",
        });
      }

      // Lifecycle transitions
      if (lastEvent !== undefined) {
        this.checkTransition(lastEvent, event, errors, warnings, event.eventId);
      }

      // Unmapped operation diagnostic
      if (event.unmappedOperation === true) {
        hasUnmappedOperation = true;
        warnings.push({
          code: "UNMAPPED_OPERATION",
          eventId: event.eventId,
          stepId: event.stepId,
          field: "events.unmappedOperation",
          message: `Event "${event.type}" records an operation that could not be mapped to a canonical step.${event.diagnostic ? " " + event.diagnostic : ""}`,
          severity: "warning",
        });
      }

      // Provenance completeness
      if (event.provenance) {
        if (!event.provenance.sourceName) {
          hasIncompleteProvenance = true;
          errors.push({
            code: "INCOMPLETE_PROVENANCE",
            eventId: event.eventId,
            field: "events.provenance.sourceName",
            message: "Provenance sourceName is required but missing.",
            severity: "error",
          });
        }
      }

      // Error event consistency
      if (event.type === "error.occurred" && event.error) {
        hasFailed = true;
        if (event.error.terminated) {
          hasFailed = true;
        }
      }
      if (event.status === "failed" || event.status === "rejected") {
        hasFailed = true;
      }
      if (event.status === "completed") {
        hasCompleted = true;
      }

      lastEvent = event;
    }

    // --- Value reference validity ---
    for (const value of trace.values) {
      if (!value.valueId) {
        errors.push({
          code: "INVALID_VALUE_ID",
          field: "values.valueId",
          message: "Traced value is missing valueId.",
          severity: "error",
        });
        continue;
      }
      if (valueIds.has(value.valueId)) {
        errors.push({
          code: "DUPLICATE_VALUE_ID",
          field: "values.valueId",
          message: `Duplicate traced value ID "${value.valueId}".`,
          severity: "error",
        });
      }
      valueIds.add(value.valueId);

      // Provenance category validity
      const provParse = ProvenanceCategorySchema.safeParse(
        value.provenance.category,
      );
      if (!provParse.success) {
        errors.push({
          code: "INVALID_PROVENANCE_CATEGORY",
          field: `values.${value.valueId}.provenance.category`,
          message: `Invalid provenance category "${value.provenance.category}".`,
          severity: "error",
        });
      }

      // Producing step reference validity
      if (value.producingStepId !== undefined) {
        const parse = StepIdSchema.safeParse(value.producingStepId);
        if (!parse.success) {
          errors.push({
            code: "INVALID_PRODUCING_STEP_ID",
            field: `values.${value.valueId}.producingStepId`,
            message: `producingStepId "${value.producingStepId}" is not a valid step ID.`,
            severity: "error",
          });
        }
      }
      for (const consumer of value.consumingStepIds) {
        const parse = StepIdSchema.safeParse(consumer);
        if (!parse.success) {
          errors.push({
            code: "INVALID_CONSUMING_STEP_ID",
            field: `values.${value.valueId}.consumingStepIds`,
            message: `consumingStepId "${consumer}" is not a valid step ID.`,
            severity: "error",
          });
        }
      }
    }

    // --- Lineage validity ---
    for (const link of trace.lineage) {
      if (!valueIds.has(link.fromValueId)) {
        errors.push({
          code: "LINEAGE_UNKNOWN_SOURCE_VALUE",
          field: "lineage.fromValueId",
          message: `Lineage references unknown fromValueId "${link.fromValueId}".`,
          severity: "error",
        });
      }
      if (!valueIds.has(link.toValueId)) {
        errors.push({
          code: "LINEAGE_UNKNOWN_TARGET_VALUE",
          field: "lineage.toValueId",
          message: `Lineage references unknown toValueId "${link.toValueId}".`,
          severity: "error",
        });
      }
      if (link.stepId !== undefined) {
        const parse = StepIdSchema.safeParse(link.stepId);
        if (!parse.success) {
          errors.push({
            code: "INVALID_LINEAGE_STEP_ID",
            field: "lineage.stepId",
            message: `Lineage stepId "${link.stepId}" is not a valid step ID.`,
            severity: "error",
          });
        }
      }
    }

    // --- Completion / failure consistency ---
    const status = this.determineStatus({
      hasCompleted,
      hasFailed,
      truncated: trace.truncated,
      interruptedByInstrumentation,
      errors,
    });

    let valid = errors.length === 0;
    // A partial trace is still "valid" (structurally sound) but not complete.
    // Do not label partial as complete.
    const resultStatus: TraceValidationResult["status"] =
      errors.length > 0
        ? "invalid"
        : interruptedByInstrumentation
          ? "interrupted"
          : trace.truncated
            ? "partial"
            : hasFailed
              ? "failed"
              : hasCompleted
                ? "complete"
                : "partial";

    return {
      valid,
      status: resultStatus,
      errors,
      warnings,
      hasIncompleteProvenance,
      hasUnmappedOperation,
      interruptedByInstrumentation,
    };
  }

  private checkTransition(
    previous: TraceEvent,
    current: TraceEvent,
    errors: TraceValidationError[],
    warnings: TraceValidationError[],
    currentEventId: string,
  ): void {
    // A failed step should not be followed by a completed step of the same ID
    // without an intervening restart (which would be a new execution).
    if (
      previous.stepId !== undefined &&
      previous.stepId === current.stepId &&
      (previous.status === "failed" || previous.status === "rejected") &&
      current.status === "completed"
    ) {
      errors.push({
        code: "INVALID_LIFECYCLE_TRANSITION",
        eventId: currentEventId,
        stepId: current.stepId,
        field: "events.status",
        message: `Step "${current.stepId}" transitioned from "${previous.status}" to "completed" without a restart.`,
        severity: "error",
      });
    }
    // A completed workflow should not be followed by further step events.
    if (
      previous.category === "workflow" &&
      previous.type === "workflow.completed" &&
      current.category !== "workflow"
    ) {
      warnings.push({
        code: "EVENT_AFTER_WORKFLOW_COMPLETED",
        eventId: currentEventId,
        field: "events.category",
        message: "Non-workflow event recorded after workflow.completed.",
        severity: "warning",
      });
    }
  }

  private determineStatus(params: {
    hasCompleted: boolean;
    hasFailed: boolean;
    truncated: boolean;
    interruptedByInstrumentation: boolean;
    errors: TraceValidationError[];
  }): TraceStatusResult {
    if (params.errors.length > 0) return "invalid";
    if (params.interruptedByInstrumentation) return "interrupted";
    if (params.truncated) return "partial";
    if (params.hasFailed) return "failed";
    if (params.hasCompleted) return "complete";
    return "partial";
  }
}

export function validateExecutionTrace(
  trace: ExecutionTrace,
): TraceValidationResult {
  return new TraceValidator().validate(trace);
}
