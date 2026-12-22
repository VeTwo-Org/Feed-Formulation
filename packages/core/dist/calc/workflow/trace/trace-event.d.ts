import { z } from "zod";
/** Globally unique execution trace identifier shared across related executions. */
export declare const TraceIdSchema: z.ZodString;
export type TraceId = string & {
    readonly __brand: "TraceId";
};
/** Unique identifier for a single workflow operation execution. */
export declare const ExecutionIdSchema: z.ZodString;
export type ExecutionId = string & {
    readonly __brand: "ExecutionId";
};
/** Unique identifier for a single trace event within an execution. */
export declare const EventIdSchema: z.ZodString;
export type EventId = string & {
    readonly __brand: "EventId";
};
export declare const TraceEventCategorySchema: z.ZodEnum<{
    calculation: "calculation";
    dataRetrieval: "dataRetrieval";
    error: "error";
    input: "input";
    output: "output";
    step: "step";
    validation: "validation";
    workflow: "workflow";
}>;
export type TraceEventCategory = z.infer<typeof TraceEventCategorySchema>;
export declare const TraceEventTypeSchema: z.ZodEnum<{
    "calculation.completed": "calculation.completed";
    "calculation.failed": "calculation.failed";
    "calculation.started": "calculation.started";
    "dataRetrieval.completed": "dataRetrieval.completed";
    "dataRetrieval.failed": "dataRetrieval.failed";
    "dataRetrieval.started": "dataRetrieval.started";
    "error.occurred": "error.occurred";
    "input.received": "input.received";
    "input.validated": "input.validated";
    "output.produced": "output.produced";
    "step.completed": "step.completed";
    "step.failed": "step.failed";
    "step.rejected": "step.rejected";
    "step.skipped": "step.skipped";
    "step.started": "step.started";
    "validation.applied": "validation.applied";
    "validation.failed": "validation.failed";
    "workflow.completed": "workflow.completed";
    "workflow.failed": "workflow.failed";
    "workflow.started": "workflow.started";
    "workflow.stopped": "workflow.stopped";
}>;
export type TraceEventType = z.infer<typeof TraceEventTypeSchema>;
export declare const TraceStatusSchema: z.ZodEnum<{
    cancelled: "cancelled";
    completed: "completed";
    failed: "failed";
    rejected: "rejected";
    skipped: "skipped";
    started: "started";
}>;
export type TraceStatus = z.infer<typeof TraceStatusSchema>;
export declare const ProvenanceRefSchema: z.ZodObject<{
    category: z.ZodEnum<{
        canonical: "canonical";
        derived: "derived";
        generated: "generated";
        runtime: "runtime";
    }>;
    sourceName: z.ZodString;
    sourcePath: z.ZodOptional<z.ZodString>;
    datasetId: z.ZodOptional<z.ZodString>;
    provider: z.ZodOptional<z.ZodString>;
    lookupKey: z.ZodOptional<z.ZodString>;
    recordId: z.ZodOptional<z.ZodString>;
    field: z.ZodOptional<z.ZodString>;
    species: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodString>;
    unit: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type ProvenanceRef = z.infer<typeof ProvenanceRefSchema>;
export declare const ErrorInfoSchema: z.ZodObject<{
    category: z.ZodString;
    code: z.ZodString;
    message: z.ZodOptional<z.ZodString>;
    stepId: z.ZodOptional<z.ZodString>;
    field: z.ZodOptional<z.ZodString>;
    executionId: z.ZodOptional<z.ZodString>;
    terminated: z.ZodDefault<z.ZodBoolean>;
    diagnosticContext: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    parameterDetails: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, z.core.$strip>;
export type ErrorInfo = z.infer<typeof ErrorInfoSchema>;
export declare const TraceValueSchema: z.ZodObject<{
    valueId: z.ZodString;
    actualValue: z.ZodUnknown;
    type: z.ZodString;
    unit: z.ZodOptional<z.ZodString>;
    provenance: z.ZodObject<{
        category: z.ZodEnum<{
            canonical: "canonical";
            derived: "derived";
            generated: "generated";
            runtime: "runtime";
        }>;
        sourceName: z.ZodString;
        sourcePath: z.ZodOptional<z.ZodString>;
        datasetId: z.ZodOptional<z.ZodString>;
        provider: z.ZodOptional<z.ZodString>;
        lookupKey: z.ZodOptional<z.ZodString>;
        recordId: z.ZodOptional<z.ZodString>;
        field: z.ZodOptional<z.ZodString>;
        species: z.ZodOptional<z.ZodString>;
        status: z.ZodOptional<z.ZodString>;
        unit: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    producingStepId: z.ZodOptional<z.ZodString>;
    consumingStepIds: z.ZodDefault<z.ZodArray<z.ZodString>>;
}, z.core.$strip>;
export type TraceValue = z.infer<typeof TraceValueSchema>;
export declare const LineageRelationshipSchema: z.ZodEnum<{
    consumed: "consumed";
    derived: "derived";
    operand: "operand";
    output: "output";
    retrieved: "retrieved";
    validated: "validated";
}>;
export type LineageRelationship = z.infer<typeof LineageRelationshipSchema>;
export declare const LineageLinkSchema: z.ZodObject<{
    fromValueId: z.ZodString;
    toValueId: z.ZodString;
    relationship: z.ZodEnum<{
        consumed: "consumed";
        derived: "derived";
        operand: "operand";
        output: "output";
        retrieved: "retrieved";
        validated: "validated";
    }>;
    stepId: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type LineageLink = z.infer<typeof LineageLinkSchema>;
export declare const TraceEventSchema: z.ZodObject<{
    eventId: z.ZodString;
    traceId: z.ZodString;
    executionId: z.ZodString;
    parentExecutionId: z.ZodOptional<z.ZodString>;
    stepId: z.ZodOptional<z.ZodString>;
    sequence: z.ZodNumber;
    timestamp: z.ZodString;
    category: z.ZodEnum<{
        calculation: "calculation";
        dataRetrieval: "dataRetrieval";
        error: "error";
        input: "input";
        output: "output";
        step: "step";
        validation: "validation";
        workflow: "workflow";
    }>;
    type: z.ZodEnum<{
        "calculation.completed": "calculation.completed";
        "calculation.failed": "calculation.failed";
        "calculation.started": "calculation.started";
        "dataRetrieval.completed": "dataRetrieval.completed";
        "dataRetrieval.failed": "dataRetrieval.failed";
        "dataRetrieval.started": "dataRetrieval.started";
        "error.occurred": "error.occurred";
        "input.received": "input.received";
        "input.validated": "input.validated";
        "output.produced": "output.produced";
        "step.completed": "step.completed";
        "step.failed": "step.failed";
        "step.rejected": "step.rejected";
        "step.skipped": "step.skipped";
        "step.started": "step.started";
        "validation.applied": "validation.applied";
        "validation.failed": "validation.failed";
        "workflow.completed": "workflow.completed";
        "workflow.failed": "workflow.failed";
        "workflow.started": "workflow.started";
        "workflow.stopped": "workflow.stopped";
    }>;
    status: z.ZodDefault<z.ZodEnum<{
        cancelled: "cancelled";
        completed: "completed";
        failed: "failed";
        rejected: "rejected";
        skipped: "skipped";
        started: "started";
    }>>;
    data: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    provenance: z.ZodOptional<z.ZodObject<{
        category: z.ZodEnum<{
            canonical: "canonical";
            derived: "derived";
            generated: "generated";
            runtime: "runtime";
        }>;
        sourceName: z.ZodString;
        sourcePath: z.ZodOptional<z.ZodString>;
        datasetId: z.ZodOptional<z.ZodString>;
        provider: z.ZodOptional<z.ZodString>;
        lookupKey: z.ZodOptional<z.ZodString>;
        recordId: z.ZodOptional<z.ZodString>;
        field: z.ZodOptional<z.ZodString>;
        species: z.ZodOptional<z.ZodString>;
        status: z.ZodOptional<z.ZodString>;
        unit: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    values: z.ZodDefault<z.ZodArray<z.ZodObject<{
        valueId: z.ZodString;
        actualValue: z.ZodUnknown;
        type: z.ZodString;
        unit: z.ZodOptional<z.ZodString>;
        provenance: z.ZodObject<{
            category: z.ZodEnum<{
                canonical: "canonical";
                derived: "derived";
                generated: "generated";
                runtime: "runtime";
            }>;
            sourceName: z.ZodString;
            sourcePath: z.ZodOptional<z.ZodString>;
            datasetId: z.ZodOptional<z.ZodString>;
            provider: z.ZodOptional<z.ZodString>;
            lookupKey: z.ZodOptional<z.ZodString>;
            recordId: z.ZodOptional<z.ZodString>;
            field: z.ZodOptional<z.ZodString>;
            species: z.ZodOptional<z.ZodString>;
            status: z.ZodOptional<z.ZodString>;
            unit: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>;
        producingStepId: z.ZodOptional<z.ZodString>;
        consumingStepIds: z.ZodDefault<z.ZodArray<z.ZodString>>;
    }, z.core.$strip>>>;
    lineage: z.ZodDefault<z.ZodArray<z.ZodObject<{
        fromValueId: z.ZodString;
        toValueId: z.ZodString;
        relationship: z.ZodEnum<{
            consumed: "consumed";
            derived: "derived";
            operand: "operand";
            output: "output";
            retrieved: "retrieved";
            validated: "validated";
        }>;
        stepId: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
    error: z.ZodOptional<z.ZodObject<{
        category: z.ZodString;
        code: z.ZodString;
        message: z.ZodOptional<z.ZodString>;
        stepId: z.ZodOptional<z.ZodString>;
        field: z.ZodOptional<z.ZodString>;
        executionId: z.ZodOptional<z.ZodString>;
        terminated: z.ZodDefault<z.ZodBoolean>;
        diagnosticContext: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
        parameterDetails: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    }, z.core.$strip>>;
    unmappedOperation: z.ZodDefault<z.ZodBoolean>;
    diagnostic: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type TraceEvent = z.infer<typeof TraceEventSchema>;
export declare const TraceStatusResultSchema: z.ZodEnum<{
    complete: "complete";
    failed: "failed";
    interrupted: "interrupted";
    invalid: "invalid";
    partial: "partial";
}>;
export type TraceStatusResult = z.infer<typeof TraceStatusResultSchema>;
export declare const ExecutionTraceSchema: z.ZodObject<{
    traceId: z.ZodString;
    executionId: z.ZodString;
    parentExecutionId: z.ZodOptional<z.ZodString>;
    workflowId: z.ZodString;
    status: z.ZodEnum<{
        complete: "complete";
        failed: "failed";
        interrupted: "interrupted";
        invalid: "invalid";
        partial: "partial";
    }>;
    events: z.ZodArray<z.ZodObject<{
        eventId: z.ZodString;
        traceId: z.ZodString;
        executionId: z.ZodString;
        parentExecutionId: z.ZodOptional<z.ZodString>;
        stepId: z.ZodOptional<z.ZodString>;
        sequence: z.ZodNumber;
        timestamp: z.ZodString;
        category: z.ZodEnum<{
            calculation: "calculation";
            dataRetrieval: "dataRetrieval";
            error: "error";
            input: "input";
            output: "output";
            step: "step";
            validation: "validation";
            workflow: "workflow";
        }>;
        type: z.ZodEnum<{
            "calculation.completed": "calculation.completed";
            "calculation.failed": "calculation.failed";
            "calculation.started": "calculation.started";
            "dataRetrieval.completed": "dataRetrieval.completed";
            "dataRetrieval.failed": "dataRetrieval.failed";
            "dataRetrieval.started": "dataRetrieval.started";
            "error.occurred": "error.occurred";
            "input.received": "input.received";
            "input.validated": "input.validated";
            "output.produced": "output.produced";
            "step.completed": "step.completed";
            "step.failed": "step.failed";
            "step.rejected": "step.rejected";
            "step.skipped": "step.skipped";
            "step.started": "step.started";
            "validation.applied": "validation.applied";
            "validation.failed": "validation.failed";
            "workflow.completed": "workflow.completed";
            "workflow.failed": "workflow.failed";
            "workflow.started": "workflow.started";
            "workflow.stopped": "workflow.stopped";
        }>;
        status: z.ZodDefault<z.ZodEnum<{
            cancelled: "cancelled";
            completed: "completed";
            failed: "failed";
            rejected: "rejected";
            skipped: "skipped";
            started: "started";
        }>>;
        data: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
        provenance: z.ZodOptional<z.ZodObject<{
            category: z.ZodEnum<{
                canonical: "canonical";
                derived: "derived";
                generated: "generated";
                runtime: "runtime";
            }>;
            sourceName: z.ZodString;
            sourcePath: z.ZodOptional<z.ZodString>;
            datasetId: z.ZodOptional<z.ZodString>;
            provider: z.ZodOptional<z.ZodString>;
            lookupKey: z.ZodOptional<z.ZodString>;
            recordId: z.ZodOptional<z.ZodString>;
            field: z.ZodOptional<z.ZodString>;
            species: z.ZodOptional<z.ZodString>;
            status: z.ZodOptional<z.ZodString>;
            unit: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>;
        values: z.ZodDefault<z.ZodArray<z.ZodObject<{
            valueId: z.ZodString;
            actualValue: z.ZodUnknown;
            type: z.ZodString;
            unit: z.ZodOptional<z.ZodString>;
            provenance: z.ZodObject<{
                category: z.ZodEnum<{
                    canonical: "canonical";
                    derived: "derived";
                    generated: "generated";
                    runtime: "runtime";
                }>;
                sourceName: z.ZodString;
                sourcePath: z.ZodOptional<z.ZodString>;
                datasetId: z.ZodOptional<z.ZodString>;
                provider: z.ZodOptional<z.ZodString>;
                lookupKey: z.ZodOptional<z.ZodString>;
                recordId: z.ZodOptional<z.ZodString>;
                field: z.ZodOptional<z.ZodString>;
                species: z.ZodOptional<z.ZodString>;
                status: z.ZodOptional<z.ZodString>;
                unit: z.ZodOptional<z.ZodString>;
            }, z.core.$strip>;
            producingStepId: z.ZodOptional<z.ZodString>;
            consumingStepIds: z.ZodDefault<z.ZodArray<z.ZodString>>;
        }, z.core.$strip>>>;
        lineage: z.ZodDefault<z.ZodArray<z.ZodObject<{
            fromValueId: z.ZodString;
            toValueId: z.ZodString;
            relationship: z.ZodEnum<{
                consumed: "consumed";
                derived: "derived";
                operand: "operand";
                output: "output";
                retrieved: "retrieved";
                validated: "validated";
            }>;
            stepId: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>>;
        error: z.ZodOptional<z.ZodObject<{
            category: z.ZodString;
            code: z.ZodString;
            message: z.ZodOptional<z.ZodString>;
            stepId: z.ZodOptional<z.ZodString>;
            field: z.ZodOptional<z.ZodString>;
            executionId: z.ZodOptional<z.ZodString>;
            terminated: z.ZodDefault<z.ZodBoolean>;
            diagnosticContext: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
            parameterDetails: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
        }, z.core.$strip>>;
        unmappedOperation: z.ZodDefault<z.ZodBoolean>;
        diagnostic: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    values: z.ZodDefault<z.ZodArray<z.ZodObject<{
        valueId: z.ZodString;
        actualValue: z.ZodUnknown;
        type: z.ZodString;
        unit: z.ZodOptional<z.ZodString>;
        provenance: z.ZodObject<{
            category: z.ZodEnum<{
                canonical: "canonical";
                derived: "derived";
                generated: "generated";
                runtime: "runtime";
            }>;
            sourceName: z.ZodString;
            sourcePath: z.ZodOptional<z.ZodString>;
            datasetId: z.ZodOptional<z.ZodString>;
            provider: z.ZodOptional<z.ZodString>;
            lookupKey: z.ZodOptional<z.ZodString>;
            recordId: z.ZodOptional<z.ZodString>;
            field: z.ZodOptional<z.ZodString>;
            species: z.ZodOptional<z.ZodString>;
            status: z.ZodOptional<z.ZodString>;
            unit: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>;
        producingStepId: z.ZodOptional<z.ZodString>;
        consumingStepIds: z.ZodDefault<z.ZodArray<z.ZodString>>;
    }, z.core.$strip>>>;
    lineage: z.ZodDefault<z.ZodArray<z.ZodObject<{
        fromValueId: z.ZodString;
        toValueId: z.ZodString;
        relationship: z.ZodEnum<{
            consumed: "consumed";
            derived: "derived";
            operand: "operand";
            output: "output";
            retrieved: "retrieved";
            validated: "validated";
        }>;
        stepId: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
    truncated: z.ZodDefault<z.ZodBoolean>;
    truncationDiagnostic: z.ZodOptional<z.ZodString>;
    instrumentationErrors: z.ZodDefault<z.ZodArray<z.ZodObject<{
        category: z.ZodString;
        code: z.ZodString;
        message: z.ZodOptional<z.ZodString>;
        stepId: z.ZodOptional<z.ZodString>;
        field: z.ZodOptional<z.ZodString>;
        executionId: z.ZodOptional<z.ZodString>;
        terminated: z.ZodDefault<z.ZodBoolean>;
        diagnosticContext: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
        parameterDetails: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export type ExecutionTrace = z.infer<typeof ExecutionTraceSchema>;
export declare function createTraceEvent(input: Omit<TraceEvent, "eventId" | "sequence" | "timestamp"> & {
    eventId?: string;
    sequence?: number;
    timestamp?: string;
}): TraceEvent;
export declare function validateTraceEvent(unknownValue: unknown): {
    valid: boolean;
    event?: TraceEvent;
    errors: z.ZodIssue[];
};
//# sourceMappingURL=trace-event.d.ts.map