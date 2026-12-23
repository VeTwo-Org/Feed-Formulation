//==========================================================================================//
//  @vetwo/feed-workflow-learning — Trace Adapter Tests                                    //
//  Verifies EducationalTraceAdapter converts a real ExecutionTrace (from Core) into a      //
//  presentation model: step grouping, inputs/outputs, errors, lineage chains, and the      //
//  actual-execution flag.                                                                   //
//==========================================================================================//

import { describe, it, expect } from "vitest";
import { EducationalTraceAdapter } from "../src/trace";
import type { ExecutionTrace } from "@vetwo/feed-core/workflow";

const adapter = new EducationalTraceAdapter();

const prov = (sourceName: string) => ({
  category: "runtime" as const,
  sourceName,
});

function makeTrace(overrides: Partial<ExecutionTrace> = {}): ExecutionTrace {
  const base = {
    traceId: "trace-1",
    executionId: "exec-1",
    workflowId: "ANIMAL_STATUS",
    status: "partial",
    events: [
      {
        eventId: "e1",
        traceId: "trace-1",
        executionId: "exec-1",
        stepId: "ANIMAL_STATUS-01",
        sequence: 0,
        timestamp: "2026-12-22T00:00:00.000Z",
        category: "input",
        type: "input.received",
        status: "completed",
        data: {},
        values: [
          {
            valueId: "v1",
            actualValue: 6,
            type: "number",
            unit: "months",
            provenance: prov("test-input"),
          },
        ],
        lineage: [],
      },
      {
        eventId: "e2",
        traceId: "trace-1",
        executionId: "exec-1",
        stepId: "ANIMAL_STATUS-01",
        sequence: 1,
        timestamp: "2026-12-22T00:00:01.000Z",
        category: "output",
        type: "output.produced",
        status: "completed",
        data: {},
        values: [
          {
            valueId: "v2",
            actualValue: "growing",
            type: "string",
            provenance: prov("test-output"),
          },
        ],
        lineage: [],
      },
      {
        eventId: "e3",
        traceId: "trace-1",
        executionId: "exec-1",
        stepId: "ANIMAL_STATUS-02",
        sequence: 2,
        timestamp: "2026-12-22T00:00:02.000Z",
        category: "error",
        type: "error.occurred",
        status: "failed",
        data: {},
        error: {
          category: "validation",
          code: "AGE_BELOW_FORMULATION_MINIMUM",
          message: "age below 4 months",
        },
      },
    ],
    values: [
      {
        valueId: "v1",
        actualValue: 6,
        type: "number",
        unit: "months",
        provenance: prov("test-input"),
      },
      {
        valueId: "v2",
        actualValue: "growing",
        type: "string",
        provenance: prov("test-output"),
      },
    ],
    lineage: [
      {
        fromValueId: "v1",
        toValueId: "v2",
        relationship: "derived",
        stepId: "ANIMAL_STATUS-01",
      },
    ],
    instrumentationErrors: [],
    ...overrides,
  } as unknown as ExecutionTrace;
  return base;
}

describe("EducationalTraceAdapter", () => {
  it("adapts a trace into a presentation with steps grouped by stepId", () => {
    const p = adapter.toPresentation(makeTrace(), "Animal Status");
    expect(p.workflowId).toBe("ANIMAL_STATUS");
    expect(p.workflowName).toBe("Animal Status");
    expect(p.status).toBe("partial");
    expect(p.steps.length).toBe(2);
    expect(p.steps[0]!.stepId).toBe("ANIMAL_STATUS-01");
    expect(p.steps[0]!.stepNumber).toBe(1);
    expect(p.steps[0]!.status).toBe("completed");
    expect(p.steps[1]!.stepId).toBe("ANIMAL_STATUS-02");
    expect(p.steps[1]!.stepNumber).toBe(2);
    expect(p.steps[1]!.status).toBe("failed");
  });

  it("maps input/output values with provenance and actual flags", () => {
    const p = adapter.toPresentation(makeTrace());
    const step1 = p.steps.find((s) => s.stepId === "ANIMAL_STATUS-01")!;
    expect(step1.inputs.length).toBe(1);
    expect(step1.inputs[0]!.valueId).toBe("v1");
    expect(step1.inputs[0]!.actualValue).toBe(6);
    expect(step1.inputs[0]!.unit).toBe("months");
    expect(step1.inputs[0]!.provenanceCategory).toBe("runtime");
    expect(step1.inputs[0]!.sourceName).toBe("test-input");
    expect(step1.inputs[0]!.isActual).toBe(true);
    expect(step1.outputs.length).toBe(1);
    expect(step1.outputs[0]!.valueId).toBe("v2");
    expect(step1.outputs[0]!.actualValue).toBe("growing");
  });

  it("captures errors with code and step fallback", () => {
    const p = adapter.toPresentation(makeTrace());
    const step2 = p.steps.find((s) => s.stepId === "ANIMAL_STATUS-02")!;
    expect(step2.errors.length).toBe(1);
    expect(step2.errors[0]!.code).toBe("AGE_BELOW_FORMULATION_MINIMUM");
    expect(step2.errors[0]!.category).toBe("validation");
    expect(step2.errors[0]!.stepId).toBe("ANIMAL_STATUS-02");
    expect(step2.errors[0]!.terminated).toBe(true);
  });

  it("exposes values, lineage, and a lineage chain for a final value", () => {
    const trace = makeTrace();
    const p = adapter.toPresentation(trace);
    expect(p.values.length).toBe(2);
    expect(p.lineage.length).toBe(1);
    expect(p.lineage[0]!.fromValueId).toBe("v1");
    expect(p.lineage[0]!.toValueId).toBe("v2");
    expect(p.lineage[0]!.relationship).toBe("derived");

    const chain = adapter.lineageChainFor(trace, "v2");
    expect(chain.length).toBe(1);
    expect(chain[0]!.fromValueId).toBe("v1");
    expect(chain[0]!.toValueId).toBe("v2");
  });

  it("marks the presentation as an actual execution", () => {
    expect(adapter.isActual(makeTrace())).toBe(true);
    expect(adapter.toPresentation(makeTrace()).isActualExecution).toBe(true);
  });

  it("returns zero steps for a trace with no events", () => {
    const p = adapter.toPresentation(
      makeTrace({ events: [], values: [], lineage: [] }),
    );
    expect(p.steps.length).toBe(0);
  });
});
