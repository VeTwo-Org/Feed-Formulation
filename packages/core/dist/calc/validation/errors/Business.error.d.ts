export interface ValidationIssue {
    field: string;
    code: string;
    message: string;
}
/**
 * Single-field validation error. Kept for cases where a validator wants to
 * throw immediately rather than accumulate a batch of ValidationIssue[].
 */
export declare class ValidationError extends Error {
    field: string;
    code: string;
    constructor(field: string, code: string, message: string);
}
/**
 * The canonical error type for Stage 2 (Business Validation). Every
 * validator in this layer throws this, carrying a batch of ValidationIssue
 * so the frontend can display all problems at once instead of one-by-one.
 */
export declare class BusinessValidationError extends Error {
    errors: ValidationIssue[];
    constructor(errors: ValidationIssue[]);
}
//# sourceMappingURL=Business.error.d.ts.map