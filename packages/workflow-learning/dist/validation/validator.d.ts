import type { ValidationError, ValidationResult, WorkflowDefinition } from "../schema";
export declare const ValidationErrorCodeConst: {
    readonly DUPLICATE_WORKFLOW_ID: "DUPLICATE_WORKFLOW_ID";
    readonly DUPLICATE_STEP_ID: "DUPLICATE_STEP_ID";
    readonly INVALID_STEP_ID_FORMAT: "INVALID_STEP_ID_FORMAT";
    readonly INVALID_WORKFLOW_ID_FORMAT: "INVALID_WORKFLOW_ID_FORMAT";
    readonly INVALID_FORMULA_ID_FORMAT: "INVALID_FORMULA_ID_FORMAT";
    readonly STEP_ORDER_GAP: "STEP_ORDER_GAP";
    readonly STEP_ORDER_DUPLICATE: "STEP_ORDER_DUPLICATE";
    readonly MISSING_ENTRY_POINT: "MISSING_ENTRY_POINT";
    readonly MISSING_EXIT_POINT: "MISSING_EXIT_POINT";
    readonly INVALID_SUCCESS_TRANSITION: "INVALID_SUCCESS_TRANSITION";
    readonly INVALID_FAILURE_TRANSITION: "INVALID_FAILURE_TRANSITION";
    readonly INVALID_CONSUMER_STEP: "INVALID_CONSUMER_STEP";
    readonly INVALID_RELATED_STEP: "INVALID_RELATED_STEP";
    readonly UNREACHABLE_STEP: "UNREACHABLE_STEP";
    readonly CYCLE_DETECTED: "CYCLE_DETECTED";
    readonly DUPLICATE_INPUT_ID: "DUPLICATE_INPUT_ID";
    readonly DUPLICATE_OUTPUT_ID: "DUPLICATE_OUTPUT_ID";
    readonly UNREFERENCED_INPUT: "UNREFERENCED_INPUT";
    readonly UNREFERENCED_OUTPUT: "UNREFERENCED_OUTPUT";
    readonly DUPLICATE_FORMULA_ID: "DUPLICATE_FORMULA_ID";
    readonly FORMULA_INPUT_NOT_DECLARED: "FORMULA_INPUT_NOT_DECLARED";
    readonly FORMULA_OUTPUT_NOT_DECLARED: "FORMULA_OUTPUT_NOT_DECLARED";
    readonly INVALID_PROVENANCE_CATEGORY: "INVALID_PROVENANCE_CATEGORY";
    readonly MISSING_PROVENANCE_DESCRIPTION: "MISSING_PROVENANCE_DESCRIPTION";
    readonly INVALID_SPECIES: "INVALID_SPECIES";
    readonly INVALID_WORKFLOW_STATUS: "INVALID_WORKFLOW_STATUS";
    readonly SCHEMA_VALIDATION_ERROR: "SCHEMA_VALIDATION_ERROR";
};
export type ValidationErrorCode = keyof typeof ValidationErrorCodeConst;
/**
 * Validate a workflow definition structurally and semantically.
 *
 * Structural validation uses the Zod schema. Semantic validation checks:
 * - Unique workflow and step IDs
 * * Step order is sequential with no gaps
 * - All transition targets reference existing steps
 * - Entry/exit points reference existing steps
 * - Consumer step references are valid
 * - Formula input/output refs reference declared step inputs/outputs
 * - Data provenance declarations are well-formed
 * - No accidental cycles in the step graph
 *
 * Returns a ValidationResult with detailed diagnostics.
 */
export declare function validateWorkflow(definition: WorkflowDefinition): ValidationResult;
/**
 * Validate multiple workflow definitions and check for cross-definition
 * duplicate workflow IDs.
 */
export declare function validateWorkflowBatch(definitions: WorkflowDefinition[]): {
    valid: boolean;
    errors: ValidationError[];
    results: ValidationResult[];
};
export { ValidationErrorCodeConst as ValidationErrorCode };
//# sourceMappingURL=validator.d.ts.map