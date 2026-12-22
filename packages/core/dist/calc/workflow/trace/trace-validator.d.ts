import type { ExecutionTrace } from "./trace-event";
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
export declare class TraceValidator {
    validate(trace: ExecutionTrace): TraceValidationResult;
    private checkTransition;
    private determineStatus;
}
export declare function validateExecutionTrace(trace: ExecutionTrace): TraceValidationResult;
//# sourceMappingURL=trace-validator.d.ts.map