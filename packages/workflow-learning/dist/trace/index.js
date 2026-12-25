// src/trace/educational-trace-adapter.ts
var EducationalTraceAdapter = class {
  /** Convert an execution trace into a presentation model. All values are
   *  actual recorded runtime values (never synthetic). */
  toPresentation(trace, workflowName) {
    const byStep = /* @__PURE__ */ new Map();
    const stepOrder = [];
    for (const event of trace.events) {
      if (event.stepId !== void 0) {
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
            errors: []
          });
          stepOrder.push(event.stepId);
        }
        const step = byStep.get(event.stepId);
        step.events.push(this.eventToPresentation(event));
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
    const steps = stepOrder.map((sid) => {
      const m = byStep.get(sid);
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
        errors: m.errors
      };
    });
    const values = trace.values.map((v) => this.valueToPresentation(v));
    const lineage = trace.lineage.map((l) => ({
      fromValueId: l.fromValueId,
      toValueId: l.toValueId,
      relationship: l.relationship,
      stepId: l.stepId,
      fromValue: values.find((v) => v.valueId === l.fromValueId),
      toValue: values.find((v) => v.valueId === l.toValueId)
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
        message: e.message ?? void 0,
        stepId: e.stepId ?? void 0,
        terminated: e.terminated
      })),
      isActualExecution: true
    };
  }
  /** Build a lineage chain (source -> retrieved -> validated -> operand ->
   *  derived -> output) for a given final value, suitable for worked-example
   *  rendering. Returns links ordered from origin to final use. */
  lineageChainFor(trace, finalValueId) {
    const valuePresentations = trace.values.map(
      (v) => this.valueToPresentation(v)
    );
    const getPres = (id) => valuePresentations.find((v) => v.valueId === id);
    const chain = [];
    const visited = /* @__PURE__ */ new Set();
    let current = finalValueId;
    while (current !== void 0 && !visited.has(current)) {
      visited.add(current);
      const incoming = trace.lineage.filter((l) => l.toValueId === current);
      if (incoming.length === 0) break;
      const link = incoming[0];
      if (!link) break;
      chain.push({
        fromValueId: link.fromValueId,
        toValueId: link.toValueId,
        relationship: link.relationship,
        stepId: link.stepId,
        fromValue: getPres(link.fromValueId),
        toValue: getPres(link.toValueId)
      });
      current = link.fromValueId;
    }
    chain.reverse();
    return chain;
  }
  /** Whether the trace represents an actual recorded execution (always true
   *  for this adapter) as opposed to a synthetic educational example. */
  isActual(_trace) {
    return true;
  }
  // -------------------------------------------------------------------------
  // Helpers
  // -------------------------------------------------------------------------
  stepNumberFromId(stepId) {
    const match = stepId.match(/(\d+)$/);
    return match ? parseInt(match[1], 10) : 0;
  }
  stepTitleFromEvent(event) {
    return String(event.data.title ?? event.type);
  }
  inferStepStatus(status) {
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
  mergeStepStatus(current, eventStatus) {
    const priority = {
      "not-executed": 0,
      started: 1,
      completed: 2,
      skipped: 2,
      rejected: 3,
      failed: 4,
      cancelled: 4
    };
    const currentPriority = priority[current] ?? 0;
    const eventPriority = priority[eventStatus] ?? 0;
    return eventPriority > currentPriority ? eventStatus : current;
  }
  eventToPresentation(event) {
    return {
      eventId: event.eventId,
      sequence: event.sequence,
      timestamp: event.timestamp,
      category: event.category,
      type: event.type,
      status: event.status,
      data: event.data,
      unmappedOperation: event.unmappedOperation,
      diagnostic: event.diagnostic
    };
  }
  valueToPresentation(value) {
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
      isActual: true
    };
  }
  valuesToPresentations(values) {
    return values.map((v) => this.valueToPresentation(v));
  }
  errorToPresentation(event) {
    return {
      eventId: event.eventId,
      code: event.error?.code ?? "UNKNOWN",
      category: event.error?.category ?? "error",
      message: event.error?.message,
      stepId: event.error?.stepId ?? event.stepId,
      terminated: event.error?.terminated ?? true
    };
  }
};
export {
  EducationalTraceAdapter
};
//# sourceMappingURL=index.js.map