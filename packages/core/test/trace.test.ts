//==========================================================================================//
//  Runtime Trace — Tests                                                                   //
//  Covers TraceContext, TraceCollector, TraceValidator, recordCalculation,               //
//  recordLineage, recordProvenanceValue, EducationalTraceAdapter, and serialization.     //
//==========================================================================================//

import { describe, it, expect, beforeEach } from "vitest";
import {
  createTraceContext,
  createChildContext,
  DEFAULT_RECORDING_POLICY,
  redactValue,
  isTracingEnabled,
  TraceCollector,
  TraceValidator,
  recordCalculation,
  recordLineage,
  recordLineageChain,
  canonicalProvenance,
  generatedProvenance,
  runtimeProvenance,
  derivedProvenance,
  EducationalTraceAdapter,
  serializeTrace,
  traceToJson,
  type TraceContext,
  type TraceRecordingPolicy,
} from "../calc/workflow/trace";

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

let eventSeq = 0;

function enabledContext(
  overrides: Partial<TraceRecordingPolicy> = {},
): TraceContext {
  return createTraceContext({
    workflowId: "TEST_WF",
    recordingPolicy: {
      ...DEFAULT_RECORDING_POLICY,
      enabled: true,
      ...overrides,
    },
  });
}

function disabledContext(): TraceContext {
  return createTraceContext({
    workflowId: "TEST_WF",
    recordingPolicy: { ...DEFAULT_RECORDING_POLICY, enabled: false },
  });
}

function makeEvent(overrides: Record<string, unknown> = {}) {
  eventSeq += 1;
  return {
    eventId: `evt-${crypto.randomUUID().slice(0, 8)}`,
    traceId: "trace-1",
    executionId: "exec-1",
    parentExecutionId: undefined,
    stepId: "TEST_WF-01",
    sequence: eventSeq,
    timestamp: "2026-01-01T00:00:00.000Z",
    category: "step" as const,
    type: "step.started" as const,
    status: "started" as const,
    data: {},
    ...overrides,
  };
}

// -----------------------------------------------------------------------------
// TraceContext & isTracingEnabled
// -----------------------------------------------------------------------------

describe("TraceContext / isTracingEnabled", () => {
  it("creates an enabled context with generated IDs", () => {
    const ctx = enabledContext({ enabled: true });
    expect(ctx.enabled).toBe(true);
    expect(typeof ctx.traceId).toBe("string");
    expect(typeof ctx.executionId).toBe("string");
    expect(ctx.workflowId).toBe("TEST_WF");
    expect(ctx.collector).toBeDefined();
  });

  it("creates a disabled context by default", () => {
    const ctx = disabledContext();
    expect(ctx.enabled).toBe(false);
  });

  it("isTracingEnabled narrows to TraceContext and returns false for undefined", () => {
    expect(isTracingEnabled(undefined)).toBe(false);
    expect(isTracingEnabled(null as unknown as TraceContext)).toBe(false);
    expect(isTracingEnabled(disabledContext())).toBe(false);
    expect(isTracingEnabled(enabledContext())).toBe(true);
  });

  it("createChildContext shares traceId and collector, new executionId", () => {
    const parent = enabledContext();
    const child = createChildContext(parent, "CHILD_WF");
    expect(child.traceId).toBe(parent.traceId);
    expect(child.collector).toBe(parent.collector);
    expect(child.workflowId).toBe("CHILD_WF");
    expect(child.parentExecutionId).toBe(parent.executionId);
    expect(child.executionId).not.toBe(parent.executionId);
  });

  it("redactValue redacts fields in redactFields", () => {
    const policy: TraceRecordingPolicy = {
      ...DEFAULT_RECORDING_POLICY,
      enabled: true,
      redactFields: new Set(["secret"]),
    };
    expect(redactValue(policy, "secret", "top-secret")).toBe("[REDACTED]");
    expect(redactValue(policy, "public", "visible")).toBe("visible");
  });

  it("redactValue redacts all values when redactValues is true and scientific not allowed", () => {
    const policy: TraceRecordingPolicy = {
      ...DEFAULT_RECORDING_POLICY,
      enabled: true,
      redactValues: true,
      allowScientificInputs: false,
    };
    expect(redactValue(policy, "anything", 42)).toBe("[REDACTED]");
  });

  it("redactValue allows scientific inputs when allowScientificInputs is true", () => {
    const policy: TraceRecordingPolicy = {
      ...DEFAULT_RECORDING_POLICY,
      enabled: true,
      redactValues: true,
      allowScientificInputs: true,
    };
    expect(redactValue(policy, "anything", 42)).toBe(42);
  });
});

// -----------------------------------------------------------------------------
// TraceCollector
// -----------------------------------------------------------------------------

describe("TraceCollector", () => {
  let ctx: TraceContext;

  beforeEach(() => {
    ctx = enabledContext();
  });

  it("adds events and retrieves them in order", () => {
    const c = ctx.collector;
    expect(c.add(makeEvent({ sequence: 0, type: "step.started" }))).toBe(true);
    expect(c.add(makeEvent({ sequence: 1, type: "step.completed" }))).toBe(
      true,
    );
    const events = c.getEvents();
    expect(events).toHaveLength(2);
    expect(events[0].type).toBe("step.started");
    expect(events[1].type).toBe("step.completed");
  });

  it("normalizes missing optional fields", () => {
    const c = ctx.collector;
    c.add({
      eventId: "evt-norm",
      traceId: "trace-1",
      executionId: "exec-1",
      sequence: 0,
      timestamp: "2026-01-01T00:00:00.000Z",
      category: "step",
      type: "step.started",
    });
    const events = c.getEvents();
    expect(events[0].values).toEqual([]);
    expect(events[0].lineage).toEqual([]);
    expect(events[0].unmappedOperation).toBe(false);
  });

  it("adds values and lineage", () => {
    const c = ctx.collector;
    expect(
      c.addValue({
        valueId: "val-1",
        actualValue: 42,
        type: "number",
        provenance: canonicalProvenance("source", "field"),
      }),
    ).toBe(true);
    expect(
      c.addLineage({
        fromValueId: "val-1",
        toValueId: "val-2",
        relationship: "derived",
      }),
    ).toBe(true);
    expect(c.getValues()).toHaveLength(1);
    expect(c.getLineage()).toHaveLength(1);
  });

  it("records instrumentation errors", () => {
    const c = ctx.collector;
    expect(
      c.addInstrumentationError({
        code: "TRACE_ERR",
        category: "collection",
        message: "boom",
      }),
    ).toBe(true);
    expect(c.getInstrumentationErrors()).toHaveLength(1);
  });

  it("truncates when max events reached", () => {
    const truncCtx = createTraceContext({
      workflowId: "TEST_WF",
      recordingPolicy: {
        ...DEFAULT_RECORDING_POLICY,
        enabled: true,
        maxEvents: 2,
      },
    });
    const c = truncCtx.collector;
    expect(c.add(makeEvent({ sequence: 0 }))).toBe(true);
    expect(c.add(makeEvent({ sequence: 1 }))).toBe(true);
    expect(c.add(makeEvent({ sequence: 2 }))).toBe(false);
    expect(c.isTruncated()).toBe(true);
    expect(c.getTruncationDiagnostic()).toBeDefined();
    expect(c.getEvents()).toHaveLength(2);
  });

  it("rejects writes after close", () => {
    const c = ctx.collector;
    c.close();
    expect(c.add(makeEvent({ sequence: 0 }))).toBe(false);
    expect(c.isClosed()).toBe(true);
  });

  it("assembleTrace returns scoped snapshot", () => {
    ctx.collector.add(makeEvent({ sequence: 0 }));
    ctx.collector.add(makeEvent({ sequence: 1, executionId: "exec-2" }));
    const trace = ctx.collector.assembleTrace({
      traceId: "trace-1",
      workflowId: "TEST_WF",
      executionId: "exec-1",
    });
    expect(trace.traceId).toBe("trace-1");
    expect(trace.workflowId).toBe("TEST_WF");
    expect(trace.executionId).toBe("exec-1");
    expect(trace.events).toHaveLength(1);
    expect(trace.status).toBe("complete");
  });

  it("clear resets all state", () => {
    ctx.collector.add(makeEvent({ sequence: 0 }));
    ctx.collector.clear();
    expect(ctx.collector.getEvents()).toHaveLength(0);
    expect(ctx.collector.isTruncated()).toBe(false);
    expect(ctx.collector.isClosed()).toBe(false);
  });

  it("toJSON produces JSON-safe output", () => {
    ctx.collector.add(makeEvent({ sequence: 0 }));
    const json = ctx.collector.toJSON();
    expect(json).toHaveProperty("events");
    expect(json).toHaveProperty("truncated");
  });
});

// -----------------------------------------------------------------------------
// TraceValidator
// -----------------------------------------------------------------------------

describe("TraceValidator", () => {
  it("validates a well-formed trace", () => {
    const ctx = enabledContext();
    ctx.collector.add(makeEvent({ sequence: 0, type: "step.started" }));
    ctx.collector.add(makeEvent({ sequence: 1, type: "step.completed" }));
    const trace = ctx.collector.assembleTrace({
      traceId: "trace-1",
      workflowId: "TEST_WF",
      executionId: "exec-1",
      status: "complete",
    });
    const v = new TraceValidator();
    const result = v.validate(trace);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it("rejects a trace with missing traceId", () => {
    const v = new TraceValidator();
    const result = v.validate({
      traceId: "",
      executionId: "exec-1",
      workflowId: "TEST_WF",
      events: [],
      values: [],
      lineage: [],
      truncated: false,
      instrumentationErrors: [],
      status: "partial",
    } as never);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.code === "INVALID_TRACE_ID")).toBe(true);
  });

  it("reports warnings for truncated traces but remains valid", () => {
    const truncCtx = createTraceContext({
      workflowId: "TEST_WF",
      recordingPolicy: {
        ...DEFAULT_RECORDING_POLICY,
        enabled: true,
        maxEvents: 1,
      },
    });
    truncCtx.collector.add(makeEvent({ sequence: 0, type: "step.started" }));
    // Second add triggers truncation
    truncCtx.collector.add(makeEvent({ sequence: 1, type: "step.completed" }));
    const trace = truncCtx.collector.assembleTrace({
      traceId: "trace-1",
      workflowId: "TEST_WF",
      executionId: "exec-1",
      status: "partial",
    });
    const v = new TraceValidator();
    const result = v.validate(trace);
    expect(result.valid).toBe(true);
    expect(result.warnings.some((w) => w.code === "TRACE_TRUNCATED")).toBe(
      true,
    );
  });
});

// -----------------------------------------------------------------------------
// recordCalculation
// -----------------------------------------------------------------------------

describe("recordCalculation", () => {
  it("returns false when tracing is disabled", () => {
    const ctx = disabledContext();
    expect(
      recordCalculation({
        context: ctx,
        stepId: "TEST_WF-01" as any,
        formulaId: "FORMULA-01",
        expression: "x + y",
        operands: new Map([["x", 1]]),
        substitutedValues: new Map([["x", 1]]),
        finalResult: 2,
      }),
    ).toBe(false);
  });

  it("records calculation values and lineage when enabled", () => {
    const ctx = enabledContext();
    const result = recordCalculation({
      context: ctx,
      stepId: "TEST_WF-01" as any,
      formulaId: "FORMULA-01",
      expression: "x * 2",
      operands: new Map([["x", 5]]),
      operandUnits: new Map([["x", "kg"]]),
      substitutedValues: new Map([["x", 5]]),
      intermediateResults: [
        { label: "doubled", expression: "x * 2", result: 10, unit: "kg" },
      ],
      finalResult: 10,
      outputUnit: "kg",
      producingStepId: "TEST_WF-01" as any,
    });
    expect(result).toBe(true);
    expect(ctx.collector.getValues().length).toBeGreaterThan(0);
    const events = ctx.collector.getEvents();
    expect(events.some((e) => e.type === "calculation.completed")).toBe(true);
  });

  it("records calculation failure", () => {
    const ctx = enabledContext();
    const result = recordCalculation({
      context: ctx,
      stepId: "TEST_WF-01" as any,
      formulaId: "FORMULA-01",
      expression: "x / 0",
      operands: new Map([["x", 5]]),
      substitutedValues: new Map([["x", 5]]),
      finalResult: undefined,
      outputUnit: undefined,
    });
    expect(result).toBe(true);
  });
});

// -----------------------------------------------------------------------------
// recordLineage / recordLineageChain
// -----------------------------------------------------------------------------

describe("recordLineage", () => {
  it("records lineage links", () => {
    const ctx = enabledContext();
    const r1 = recordLineage({
      context: ctx,
      fromValueId: "val-a",
      toValueId: "val-b",
      relationship: "operand",
      stepId: "TEST_WF-01",
    });
    expect(r1).toBe(true);
    expect(ctx.collector.getLineage()).toHaveLength(1);

    const r2 = recordLineageChain(ctx, [
      { fromValueId: "val-b", toValueId: "val-c", relationship: "derived" },
    ]);
    expect(r2).toBe(1);
    expect(ctx.collector.getLineage()).toHaveLength(2);
  });

  it("returns false when tracing disabled", () => {
    const ctx = disabledContext();
    expect(
      recordLineage({
        context: ctx,
        fromValueId: "a",
        toValueId: "b",
        relationship: "derived",
      }),
    ).toBe(false);
  });
});

// -----------------------------------------------------------------------------
// Provenance helpers
// -----------------------------------------------------------------------------

describe("provenance helpers", () => {
  it("canonicalProvenance", () => {
    const p = canonicalProvenance({ sourceName: "feed-data", field: "cp" });
    expect(p.category).toBe("canonical");
    expect(p.sourceName).toBe("feed-data");
    expect(p.field).toBe("cp");
  });

  it("generatedProvenance", () => {
    const p = generatedProvenance({
      sourceName: "generated-json",
      field: "value",
    });
    expect(p.category).toBe("generated");
  });

  it("runtimeProvenance", () => {
    const p = runtimeProvenance({ sourceName: "domain-calc", field: "result" });
    expect(p.category).toBe("runtime");
  });

  it("derivedProvenance", () => {
    const p = derivedProvenance({
      sourceName: "calculation:formula",
      field: "result",
    });
    expect(p.category).toBe("derived");
    expect(p.field).toBe("result");
  });
});

// -----------------------------------------------------------------------------
// EducationalTraceAdapter
// -----------------------------------------------------------------------------

describe("EducationalTraceAdapter", () => {
  it("builds a presentation model from a trace", () => {
    const ctx = enabledContext();
    ctx.collector.add(
      makeEvent({
        sequence: 0,
        category: "step",
        type: "step.started",
        status: "started",
        stepId: "TEST_WF-01",
        data: { stepId: "TEST_WF-01", title: "First Step" },
      }),
    );
    ctx.collector.add(
      makeEvent({
        sequence: 1,
        category: "step",
        type: "step.completed",
        status: "completed",
        stepId: "TEST_WF-01",
        data: { stepId: "TEST_WF-01", title: "First Step" },
      }),
    );
    const trace = ctx.collector.assembleTrace({
      traceId: "trace-1",
      workflowId: "TEST_WF",
      executionId: "exec-1",
      status: "complete",
    });
    const adapter = new EducationalTraceAdapter();
    const pres = adapter.toPresentation(trace, "Test Workflow");
    expect(pres.workflowName).toBe("Test Workflow");
    expect(pres.steps).toHaveLength(1);
    expect(pres.steps[0].stepId).toBe("TEST_WF-01");
    expect(pres.steps[0].status).toBe("completed");
    expect(pres.isActualExecution).toBe(true);
  });

  it("lineageChainFor returns ordered chain", () => {
    const ctx = enabledContext();
    ctx.collector.addValue({
      valueId: "val-src",
      actualValue: 10,
      type: "number",
      provenance: canonicalProvenance("src", "field"),
    });
    ctx.collector.addValue({
      valueId: "val-dst",
      actualValue: 20,
      type: "number",
      provenance: derivedProvenance("calc", "result"),
    });
    ctx.collector.addLineage({
      fromValueId: "val-src",
      toValueId: "val-dst",
      relationship: "derived",
    });
    const trace = ctx.collector.assembleTrace({
      traceId: "trace-1",
      workflowId: "TEST_WF",
      executionId: "exec-1",
      status: "complete",
    });
    const adapter = new EducationalTraceAdapter();
    const chain = adapter.lineageChainFor(trace, "val-dst");
    expect(chain).toHaveLength(1);
    expect(chain[0].fromValueId).toBe("val-src");
    expect(chain[0].toValueId).toBe("val-dst");
  });

  it("isActual returns true", () => {
    const adapter = new EducationalTraceAdapter();
    const trace = {
      traceId: "t",
      executionId: "e",
      workflowId: "w",
      events: [],
      values: [],
      lineage: [],
      instrumentationErrors: [],
      truncated: false,
      status: "complete",
    } as never;
    expect(adapter.isActual(trace)).toBe(true);
  });
});

// -----------------------------------------------------------------------------
// Serialization
// -----------------------------------------------------------------------------

describe("serializeTrace / traceToJson", () => {
  it("serializes a trace to JSON-safe value", () => {
    const ctx = enabledContext();
    ctx.collector.add(makeEvent({ sequence: 0 }));
    const trace = ctx.collector.assembleTrace({
      traceId: "trace-1",
      workflowId: "TEST_WF",
      executionId: "exec-1",
      status: "complete",
    });
    const json = serializeTrace(trace);
    expect(json).toHaveProperty("traceId");
    expect(json).toHaveProperty("events");
    expect(json).toHaveProperty("values");
    expect(json).toHaveProperty("lineage");
  });

  it("traceToJson returns a string", () => {
    const ctx = enabledContext();
    ctx.collector.add(makeEvent({ sequence: 0 }));
    const trace = ctx.collector.assembleTrace({
      traceId: "trace-1",
      workflowId: "TEST_WF",
      executionId: "exec-1",
      status: "complete",
    });
    const str = traceToJson(trace);
    expect(typeof str).toBe("string");
    const parsed = JSON.parse(str);
    expect(parsed.traceId).toBe("trace-1");
  });
});
