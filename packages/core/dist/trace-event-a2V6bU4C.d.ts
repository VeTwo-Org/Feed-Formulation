import { z } from 'zod';

type TraceId = string & {
    readonly __brand: "TraceId";
};
type ExecutionId = string & {
    readonly __brand: "ExecutionId";
};
declare const TraceEventCategorySchema: z.ZodEnum<{
    error: "error";
    validation: "validation";
    calculation: "calculation";
    output: "output";
    input: "input";
    workflow: "workflow";
    step: "step";
    dataRetrieval: "dataRetrieval";
}>;
type TraceEventCategory = z.infer<typeof TraceEventCategorySchema>;
declare const TraceEventTypeSchema: z.ZodEnum<{
    "workflow.started": "workflow.started";
    "workflow.completed": "workflow.completed";
    "workflow.failed": "workflow.failed";
    "workflow.stopped": "workflow.stopped";
    "step.started": "step.started";
    "step.completed": "step.completed";
    "step.failed": "step.failed";
    "step.skipped": "step.skipped";
    "step.rejected": "step.rejected";
    "input.received": "input.received";
    "input.validated": "input.validated";
    "dataRetrieval.started": "dataRetrieval.started";
    "dataRetrieval.completed": "dataRetrieval.completed";
    "dataRetrieval.failed": "dataRetrieval.failed";
    "validation.applied": "validation.applied";
    "validation.failed": "validation.failed";
    "calculation.started": "calculation.started";
    "calculation.completed": "calculation.completed";
    "calculation.failed": "calculation.failed";
    "output.produced": "output.produced";
    "error.occurred": "error.occurred";
}>;
type TraceEventType = z.infer<typeof TraceEventTypeSchema>;
declare const TraceStatusSchema: z.ZodEnum<{
    started: "started";
    completed: "completed";
    failed: "failed";
    skipped: "skipped";
    rejected: "rejected";
    cancelled: "cancelled";
}>;
type TraceStatus = z.infer<typeof TraceStatusSchema>;
declare const ProvenanceRefSchema: z.ZodObject<{
    category: z.ZodEnum<{
        canonical: "canonical";
        generated: "generated";
        runtime: "runtime";
        derived: "derived";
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
type ProvenanceRef = z.infer<typeof ProvenanceRefSchema>;
declare const ErrorInfoSchema: z.ZodObject<{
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
type ErrorInfo = z.infer<typeof ErrorInfoSchema>;
declare const TraceValueSchema: z.ZodObject<{
    valueId: z.ZodString;
    actualValue: z.ZodUnknown;
    type: z.ZodString;
    unit: z.ZodOptional<z.ZodString>;
    provenance: z.ZodObject<{
        category: z.ZodEnum<{
            canonical: "canonical";
            generated: "generated";
            runtime: "runtime";
            derived: "derived";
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
type TraceValue = z.infer<typeof TraceValueSchema>;
declare const LineageLinkSchema: z.ZodObject<{
    fromValueId: z.ZodString;
    toValueId: z.ZodString;
    relationship: z.ZodEnum<{
        derived: "derived";
        output: "output";
        retrieved: "retrieved";
        validated: "validated";
        operand: "operand";
        consumed: "consumed";
    }>;
    stepId: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type LineageLink = z.infer<typeof LineageLinkSchema>;
declare const TraceEventSchema: z.ZodObject<{
    eventId: z.ZodString;
    traceId: z.ZodString;
    executionId: z.ZodString;
    parentExecutionId: z.ZodOptional<z.ZodString>;
    stepId: z.ZodOptional<z.ZodString>;
    sequence: z.ZodNumber;
    timestamp: z.ZodString;
    category: z.ZodEnum<{
        error: "error";
        validation: "validation";
        calculation: "calculation";
        output: "output";
        input: "input";
        workflow: "workflow";
        step: "step";
        dataRetrieval: "dataRetrieval";
    }>;
    type: z.ZodEnum<{
        "workflow.started": "workflow.started";
        "workflow.completed": "workflow.completed";
        "workflow.failed": "workflow.failed";
        "workflow.stopped": "workflow.stopped";
        "step.started": "step.started";
        "step.completed": "step.completed";
        "step.failed": "step.failed";
        "step.skipped": "step.skipped";
        "step.rejected": "step.rejected";
        "input.received": "input.received";
        "input.validated": "input.validated";
        "dataRetrieval.started": "dataRetrieval.started";
        "dataRetrieval.completed": "dataRetrieval.completed";
        "dataRetrieval.failed": "dataRetrieval.failed";
        "validation.applied": "validation.applied";
        "validation.failed": "validation.failed";
        "calculation.started": "calculation.started";
        "calculation.completed": "calculation.completed";
        "calculation.failed": "calculation.failed";
        "output.produced": "output.produced";
        "error.occurred": "error.occurred";
    }>;
    status: z.ZodDefault<z.ZodEnum<{
        started: "started";
        completed: "completed";
        failed: "failed";
        skipped: "skipped";
        rejected: "rejected";
        cancelled: "cancelled";
    }>>;
    data: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    provenance: z.ZodOptional<z.ZodObject<{
        category: z.ZodEnum<{
            canonical: "canonical";
            generated: "generated";
            runtime: "runtime";
            derived: "derived";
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
                generated: "generated";
                runtime: "runtime";
                derived: "derived";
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
            derived: "derived";
            output: "output";
            retrieved: "retrieved";
            validated: "validated";
            operand: "operand";
            consumed: "consumed";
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
type TraceEvent = z.infer<typeof TraceEventSchema>;
declare const TraceStatusResultSchema: z.ZodEnum<{
    failed: "failed";
    complete: "complete";
    partial: "partial";
    interrupted: "interrupted";
    invalid: "invalid";
}>;
type TraceStatusResult = z.infer<typeof TraceStatusResultSchema>;
declare const ExecutionTraceSchema: z.ZodObject<{
    traceId: z.ZodString;
    executionId: z.ZodString;
    parentExecutionId: z.ZodOptional<z.ZodString>;
    workflowId: z.ZodString;
    status: z.ZodEnum<{
        failed: "failed";
        complete: "complete";
        partial: "partial";
        interrupted: "interrupted";
        invalid: "invalid";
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
            error: "error";
            validation: "validation";
            calculation: "calculation";
            output: "output";
            input: "input";
            workflow: "workflow";
            step: "step";
            dataRetrieval: "dataRetrieval";
        }>;
        type: z.ZodEnum<{
            "workflow.started": "workflow.started";
            "workflow.completed": "workflow.completed";
            "workflow.failed": "workflow.failed";
            "workflow.stopped": "workflow.stopped";
            "step.started": "step.started";
            "step.completed": "step.completed";
            "step.failed": "step.failed";
            "step.skipped": "step.skipped";
            "step.rejected": "step.rejected";
            "input.received": "input.received";
            "input.validated": "input.validated";
            "dataRetrieval.started": "dataRetrieval.started";
            "dataRetrieval.completed": "dataRetrieval.completed";
            "dataRetrieval.failed": "dataRetrieval.failed";
            "validation.applied": "validation.applied";
            "validation.failed": "validation.failed";
            "calculation.started": "calculation.started";
            "calculation.completed": "calculation.completed";
            "calculation.failed": "calculation.failed";
            "output.produced": "output.produced";
            "error.occurred": "error.occurred";
        }>;
        status: z.ZodDefault<z.ZodEnum<{
            started: "started";
            completed: "completed";
            failed: "failed";
            skipped: "skipped";
            rejected: "rejected";
            cancelled: "cancelled";
        }>>;
        data: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
        provenance: z.ZodOptional<z.ZodObject<{
            category: z.ZodEnum<{
                canonical: "canonical";
                generated: "generated";
                runtime: "runtime";
                derived: "derived";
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
                    generated: "generated";
                    runtime: "runtime";
                    derived: "derived";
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
                derived: "derived";
                output: "output";
                retrieved: "retrieved";
                validated: "validated";
                operand: "operand";
                consumed: "consumed";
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
                generated: "generated";
                runtime: "runtime";
                derived: "derived";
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
            derived: "derived";
            output: "output";
            retrieved: "retrieved";
            validated: "validated";
            operand: "operand";
            consumed: "consumed";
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
type ExecutionTrace = z.infer<typeof ExecutionTraceSchema>;

export type { ErrorInfo as E, LineageLink as L, ProvenanceRef as P, TraceEvent as T, TraceValue as a, TraceId as b, ExecutionId as c, ExecutionTrace as d, TraceEventCategory as e, TraceEventType as f, TraceStatus as g, TraceStatusResult as h };
