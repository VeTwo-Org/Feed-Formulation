import { z } from 'zod';
export { E as ErrorInfo, d as ExecutionTrace, L as LineageLink, P as ProvenanceRef, T as TraceEvent, e as TraceEventCategory, f as TraceEventType, g as TraceStatus, h as TraceStatusResult, a as TraceValue } from '../trace-event-a2V6bU4C.js';

/** Stable workflow identifier. Format: short uppercase ID (e.g. `ANIMAL_STATUS`). */
declare const WorkflowIdSchema: z.ZodString;
type WorkflowId = string & {
    readonly __brand: "WorkflowId";
};
/** Stable step identifier. Format: `WORKFLOW_ID-NN` (e.g. `ANIMAL_STATUS-01`). */
declare const StepIdSchema: z.ZodString;
type StepId = string & {
    readonly __brand: "StepId";
};
/** Stable formula identifier. Format: `WORKFLOW_ID-FORMULA-NN`. */
declare const FormulaIdSchema: z.ZodString;
type FormulaId = string & {
    readonly __brand: "FormulaId";
};
/** Stable input identifier within a step. */
declare const InputIdSchema: z.ZodString;
/** Stable output identifier within a step. */
declare const OutputIdSchema: z.ZodString;
declare const ProvenanceCategorySchema: z.ZodEnum<{
    canonical: "canonical";
    generated: "generated";
    runtime: "runtime";
    derived: "derived";
}>;
type ProvenanceCategory = z.infer<typeof ProvenanceCategorySchema>;
declare const OperationTypeSchema: z.ZodEnum<{
    error: "error";
    validation: "validation";
    lookup: "lookup";
    calculation: "calculation";
    orchestration: "orchestration";
    transformation: "transformation";
}>;
type OperationType = z.infer<typeof OperationTypeSchema>;
declare const WorkflowStatusSchema: z.ZodEnum<{
    draft: "draft";
    incomplete: "incomplete";
    verified: "verified";
    deprecated: "deprecated";
}>;
type WorkflowStatus = z.infer<typeof WorkflowStatusSchema>;
declare const SpeciesIdSchema: z.ZodEnum<{
    horse: "horse";
    dairy: "dairy";
    beef: "beef";
    goat: "goat";
    sheep: "sheep";
    rabbit: "rabbit";
    poultry: "poultry";
}>;
type SpeciesId = z.infer<typeof SpeciesIdSchema>;
declare const DataProvenanceSchema: z.ZodObject<{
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
    field: z.ZodOptional<z.ZodString>;
    species: z.ZodOptional<z.ZodEnum<{
        horse: "horse";
        dairy: "dairy";
        beef: "beef";
        goat: "goat";
        sheep: "sheep";
        rabbit: "rabbit";
        poultry: "poultry";
    }>>;
    status: z.ZodOptional<z.ZodString>;
    unit: z.ZodOptional<z.ZodString>;
    description: z.ZodString;
}, z.core.$strip>;
type DataProvenance = z.infer<typeof DataProvenanceSchema>;
declare const FormulaVariableSchema: z.ZodObject<{
    name: z.ZodString;
    unit: z.ZodOptional<z.ZodString>;
    description: z.ZodString;
    source: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type FormulaVariable = z.infer<typeof FormulaVariableSchema>;
declare const FormulaConversionSchema: z.ZodObject<{
    fromUnit: z.ZodString;
    toUnit: z.ZodString;
    operation: z.ZodString;
    description: z.ZodString;
}, z.core.$strip>;
type FormulaConversion = z.infer<typeof FormulaConversionSchema>;
declare const FormulaMetadataSchema: z.ZodObject<{
    formulaId: z.ZodString;
    name: z.ZodString;
    expression: z.ZodString;
    variables: z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        unit: z.ZodOptional<z.ZodString>;
        description: z.ZodString;
        source: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    inputRefs: z.ZodArray<z.ZodString>;
    outputRefs: z.ZodArray<z.ZodString>;
    unit: z.ZodOptional<z.ZodString>;
    conversions: z.ZodDefault<z.ZodArray<z.ZodObject<{
        fromUnit: z.ZodString;
        toUnit: z.ZodString;
        operation: z.ZodString;
        description: z.ZodString;
    }, z.core.$strip>>>;
    precision: z.ZodOptional<z.ZodNumber>;
    roundingPolicy: z.ZodOptional<z.ZodString>;
    explanation: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type FormulaMetadata = z.infer<typeof FormulaMetadataSchema>;
declare const StepInputSchema: z.ZodObject<{
    inputId: z.ZodString;
    name: z.ZodString;
    description: z.ZodString;
    dataType: z.ZodString;
    unit: z.ZodOptional<z.ZodString>;
    required: z.ZodDefault<z.ZodBoolean>;
    source: z.ZodString;
    validation: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type StepInput = z.infer<typeof StepInputSchema>;
declare const StepOutputSchema: z.ZodObject<{
    outputId: z.ZodString;
    name: z.ZodString;
    description: z.ZodString;
    dataType: z.ZodString;
    unit: z.ZodOptional<z.ZodString>;
    origin: z.ZodString;
    consumerStepId: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type StepOutput = z.infer<typeof StepOutputSchema>;
declare const ImplementationReferenceSchema: z.ZodObject<{
    package: z.ZodString;
    module: z.ZodString;
    filePath: z.ZodString;
    exportedName: z.ZodString;
    methodName: z.ZodOptional<z.ZodString>;
    verified: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
type ImplementationReference = z.infer<typeof ImplementationReferenceSchema>;
declare const WorkflowStepSchema: z.ZodObject<{
    stepId: z.ZodString;
    order: z.ZodNumber;
    title: z.ZodString;
    description: z.ZodString;
    operationType: z.ZodEnum<{
        error: "error";
        validation: "validation";
        lookup: "lookup";
        calculation: "calculation";
        orchestration: "orchestration";
        transformation: "transformation";
    }>;
    implementationRef: z.ZodObject<{
        package: z.ZodString;
        module: z.ZodString;
        filePath: z.ZodString;
        exportedName: z.ZodString;
        methodName: z.ZodOptional<z.ZodString>;
        verified: z.ZodDefault<z.ZodBoolean>;
    }, z.core.$strip>;
    inputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
        inputId: z.ZodString;
        name: z.ZodString;
        description: z.ZodString;
        dataType: z.ZodString;
        unit: z.ZodOptional<z.ZodString>;
        required: z.ZodDefault<z.ZodBoolean>;
        source: z.ZodString;
        validation: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
    outputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
        outputId: z.ZodString;
        name: z.ZodString;
        description: z.ZodString;
        dataType: z.ZodString;
        unit: z.ZodOptional<z.ZodString>;
        origin: z.ZodString;
        consumerStepId: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
    dataSources: z.ZodDefault<z.ZodArray<z.ZodObject<{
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
        field: z.ZodOptional<z.ZodString>;
        species: z.ZodOptional<z.ZodEnum<{
            horse: "horse";
            dairy: "dairy";
            beef: "beef";
            goat: "goat";
            sheep: "sheep";
            rabbit: "rabbit";
            poultry: "poultry";
        }>>;
        status: z.ZodOptional<z.ZodString>;
        unit: z.ZodOptional<z.ZodString>;
        description: z.ZodString;
    }, z.core.$strip>>>;
    formulas: z.ZodDefault<z.ZodArray<z.ZodObject<{
        formulaId: z.ZodString;
        name: z.ZodString;
        expression: z.ZodString;
        variables: z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            unit: z.ZodOptional<z.ZodString>;
            description: z.ZodString;
            source: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>;
        inputRefs: z.ZodArray<z.ZodString>;
        outputRefs: z.ZodArray<z.ZodString>;
        unit: z.ZodOptional<z.ZodString>;
        conversions: z.ZodDefault<z.ZodArray<z.ZodObject<{
            fromUnit: z.ZodString;
            toUnit: z.ZodString;
            operation: z.ZodString;
            description: z.ZodString;
        }, z.core.$strip>>>;
        precision: z.ZodOptional<z.ZodNumber>;
        roundingPolicy: z.ZodOptional<z.ZodString>;
        explanation: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
    validationRules: z.ZodDefault<z.ZodArray<z.ZodString>>;
    preconditions: z.ZodDefault<z.ZodArray<z.ZodString>>;
    successTransitions: z.ZodDefault<z.ZodArray<z.ZodString>>;
    failureTransitions: z.ZodDefault<z.ZodArray<z.ZodString>>;
    relatedSteps: z.ZodDefault<z.ZodArray<z.ZodString>>;
    educationalExplanation: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type WorkflowStep = z.infer<typeof WorkflowStepSchema>;
declare const WorkflowDefinitionSchema: z.ZodObject<{
    workflowId: z.ZodString;
    name: z.ZodString;
    description: z.ZodString;
    domain: z.ZodString;
    version: z.ZodDefault<z.ZodString>;
    supportedSpecies: z.ZodDefault<z.ZodArray<z.ZodEnum<{
        horse: "horse";
        dairy: "dairy";
        beef: "beef";
        goat: "goat";
        sheep: "sheep";
        rabbit: "rabbit";
        poultry: "poultry";
    }>>>;
    status: z.ZodDefault<z.ZodEnum<{
        draft: "draft";
        incomplete: "incomplete";
        verified: "verified";
        deprecated: "deprecated";
    }>>;
    steps: z.ZodArray<z.ZodObject<{
        stepId: z.ZodString;
        order: z.ZodNumber;
        title: z.ZodString;
        description: z.ZodString;
        operationType: z.ZodEnum<{
            error: "error";
            validation: "validation";
            lookup: "lookup";
            calculation: "calculation";
            orchestration: "orchestration";
            transformation: "transformation";
        }>;
        implementationRef: z.ZodObject<{
            package: z.ZodString;
            module: z.ZodString;
            filePath: z.ZodString;
            exportedName: z.ZodString;
            methodName: z.ZodOptional<z.ZodString>;
            verified: z.ZodDefault<z.ZodBoolean>;
        }, z.core.$strip>;
        inputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
            inputId: z.ZodString;
            name: z.ZodString;
            description: z.ZodString;
            dataType: z.ZodString;
            unit: z.ZodOptional<z.ZodString>;
            required: z.ZodDefault<z.ZodBoolean>;
            source: z.ZodString;
            validation: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>>;
        outputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
            outputId: z.ZodString;
            name: z.ZodString;
            description: z.ZodString;
            dataType: z.ZodString;
            unit: z.ZodOptional<z.ZodString>;
            origin: z.ZodString;
            consumerStepId: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>>;
        dataSources: z.ZodDefault<z.ZodArray<z.ZodObject<{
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
            field: z.ZodOptional<z.ZodString>;
            species: z.ZodOptional<z.ZodEnum<{
                horse: "horse";
                dairy: "dairy";
                beef: "beef";
                goat: "goat";
                sheep: "sheep";
                rabbit: "rabbit";
                poultry: "poultry";
            }>>;
            status: z.ZodOptional<z.ZodString>;
            unit: z.ZodOptional<z.ZodString>;
            description: z.ZodString;
        }, z.core.$strip>>>;
        formulas: z.ZodDefault<z.ZodArray<z.ZodObject<{
            formulaId: z.ZodString;
            name: z.ZodString;
            expression: z.ZodString;
            variables: z.ZodArray<z.ZodObject<{
                name: z.ZodString;
                unit: z.ZodOptional<z.ZodString>;
                description: z.ZodString;
                source: z.ZodOptional<z.ZodString>;
            }, z.core.$strip>>;
            inputRefs: z.ZodArray<z.ZodString>;
            outputRefs: z.ZodArray<z.ZodString>;
            unit: z.ZodOptional<z.ZodString>;
            conversions: z.ZodDefault<z.ZodArray<z.ZodObject<{
                fromUnit: z.ZodString;
                toUnit: z.ZodString;
                operation: z.ZodString;
                description: z.ZodString;
            }, z.core.$strip>>>;
            precision: z.ZodOptional<z.ZodNumber>;
            roundingPolicy: z.ZodOptional<z.ZodString>;
            explanation: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>>;
        validationRules: z.ZodDefault<z.ZodArray<z.ZodString>>;
        preconditions: z.ZodDefault<z.ZodArray<z.ZodString>>;
        successTransitions: z.ZodDefault<z.ZodArray<z.ZodString>>;
        failureTransitions: z.ZodDefault<z.ZodArray<z.ZodString>>;
        relatedSteps: z.ZodDefault<z.ZodArray<z.ZodString>>;
        educationalExplanation: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    entryPoints: z.ZodDefault<z.ZodArray<z.ZodString>>;
    exitPoints: z.ZodDefault<z.ZodArray<z.ZodString>>;
    relatedWorkflows: z.ZodDefault<z.ZodArray<z.ZodString>>;
    documentationMetadata: z.ZodOptional<z.ZodObject<{
        phase: z.ZodOptional<z.ZodString>;
        reportPath: z.ZodOptional<z.ZodString>;
        lastReviewed: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type WorkflowDefinition = z.infer<typeof WorkflowDefinitionSchema>;
declare const ValidationErrorSchema: z.ZodObject<{
    code: z.ZodString;
    workflowId: z.ZodOptional<z.ZodString>;
    stepId: z.ZodOptional<z.ZodString>;
    field: z.ZodOptional<z.ZodString>;
    message: z.ZodString;
    severity: z.ZodDefault<z.ZodEnum<{
        error: "error";
        warning: "warning";
    }>>;
    context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, z.core.$strip>;
type ValidationError = z.infer<typeof ValidationErrorSchema>;
declare const ValidationResultSchema: z.ZodObject<{
    valid: z.ZodBoolean;
    errors: z.ZodArray<z.ZodObject<{
        code: z.ZodString;
        workflowId: z.ZodOptional<z.ZodString>;
        stepId: z.ZodOptional<z.ZodString>;
        field: z.ZodOptional<z.ZodString>;
        message: z.ZodString;
        severity: z.ZodDefault<z.ZodEnum<{
            error: "error";
            warning: "warning";
        }>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type ValidationResult = z.infer<typeof ValidationResultSchema>;
declare function validateWorkflowDefinition(unknownValue: unknown): ValidationResult;
declare function validateWorkflowStep(unknownValue: unknown): ValidationResult;

declare const ValidationErrorCodeConst: {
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
declare function validateWorkflow(definition: WorkflowDefinition): ValidationResult;
/**
 * Validate multiple workflow definitions and check for cross-definition
 * duplicate workflow IDs.
 */
declare function validateWorkflowBatch(definitions: WorkflowDefinition[]): {
    valid: boolean;
    errors: ValidationError[];
    results: ValidationResult[];
};

export { DataProvenanceSchema, FormulaIdSchema, FormulaMetadataSchema, ImplementationReferenceSchema, InputIdSchema, OperationTypeSchema, OutputIdSchema, ProvenanceCategorySchema, SpeciesIdSchema, StepIdSchema, StepInputSchema, StepOutputSchema, ValidationErrorCodeConst as ValidationErrorCode, ValidationErrorSchema, ValidationResultSchema, WorkflowDefinitionSchema, WorkflowIdSchema, WorkflowStatusSchema, WorkflowStepSchema, validateWorkflow, validateWorkflowBatch, validateWorkflowDefinition, validateWorkflowStep };
export type { DataProvenance, FormulaConversion, FormulaId, FormulaMetadata, FormulaVariable, ImplementationReference, OperationType, ProvenanceCategory, SpeciesId, StepId, StepInput, StepOutput, ValidationError, ValidationResult, WorkflowDefinition, WorkflowId, WorkflowStatus, WorkflowStep };
