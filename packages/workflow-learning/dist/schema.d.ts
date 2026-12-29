import { z } from 'zod';
/** Stable workflow identifier. Format: short uppercase ID (e.g. `ANIMAL_STATUS`). */
export declare const WorkflowIdSchema: z.ZodString;
export type WorkflowId = string & {
  readonly __brand: 'WorkflowId';
};
/** Stable step identifier. Format: `WORKFLOW_ID-NN` (e.g. `ANIMAL_STATUS-01`). */
export declare const StepIdSchema: z.ZodString;
export type StepId = string & {
  readonly __brand: 'StepId';
};
/** Stable formula identifier. Format: `WORKFLOW_ID-FORMULA-NN`. */
export declare const FormulaIdSchema: z.ZodString;
export type FormulaId = string & {
  readonly __brand: 'FormulaId';
};
/** Stable input identifier within a step. */
export declare const InputIdSchema: z.ZodString;
/** Stable output identifier within a step. */
export declare const OutputIdSchema: z.ZodString;
export declare const ProvenanceCategorySchema: z.ZodEnum<{
  canonical: 'canonical';
  generated: 'generated';
  runtime: 'runtime';
  derived: 'derived';
}>;
export type ProvenanceCategory = z.infer<typeof ProvenanceCategorySchema>;
export declare const OperationTypeSchema: z.ZodEnum<{
  error: 'error';
  validation: 'validation';
  lookup: 'lookup';
  calculation: 'calculation';
  orchestration: 'orchestration';
  transformation: 'transformation';
}>;
export type OperationType = z.infer<typeof OperationTypeSchema>;
export declare const WorkflowStatusSchema: z.ZodEnum<{
  draft: 'draft';
  incomplete: 'incomplete';
  verified: 'verified';
  deprecated: 'deprecated';
}>;
export type WorkflowStatus = z.infer<typeof WorkflowStatusSchema>;
export declare const SpeciesIdSchema: z.ZodEnum<{
  horse: 'horse';
  dairy: 'dairy';
  beef: 'beef';
  goat: 'goat';
  sheep: 'sheep';
  rabbit: 'rabbit';
  poultry: 'poultry';
}>;
export type SpeciesId = z.infer<typeof SpeciesIdSchema>;
export declare const DataProvenanceSchema: z.ZodObject<
  {
    category: z.ZodEnum<{
      canonical: 'canonical';
      generated: 'generated';
      runtime: 'runtime';
      derived: 'derived';
    }>;
    sourceName: z.ZodString;
    sourcePath: z.ZodOptional<z.ZodString>;
    datasetId: z.ZodOptional<z.ZodString>;
    provider: z.ZodOptional<z.ZodString>;
    lookupKey: z.ZodOptional<z.ZodString>;
    field: z.ZodOptional<z.ZodString>;
    species: z.ZodOptional<
      z.ZodEnum<{
        horse: 'horse';
        dairy: 'dairy';
        beef: 'beef';
        goat: 'goat';
        sheep: 'sheep';
        rabbit: 'rabbit';
        poultry: 'poultry';
      }>
    >;
    status: z.ZodOptional<z.ZodString>;
    unit: z.ZodOptional<z.ZodString>;
    description: z.ZodString;
  },
  z.core.$strip
>;
export type DataProvenance = z.infer<typeof DataProvenanceSchema>;
export declare const FormulaVariableSchema: z.ZodObject<
  {
    name: z.ZodString;
    unit: z.ZodOptional<z.ZodString>;
    description: z.ZodString;
    source: z.ZodOptional<z.ZodString>;
  },
  z.core.$strip
>;
export type FormulaVariable = z.infer<typeof FormulaVariableSchema>;
export declare const FormulaConversionSchema: z.ZodObject<
  {
    fromUnit: z.ZodString;
    toUnit: z.ZodString;
    operation: z.ZodString;
    description: z.ZodString;
  },
  z.core.$strip
>;
export type FormulaConversion = z.infer<typeof FormulaConversionSchema>;
export declare const FormulaMetadataSchema: z.ZodObject<
  {
    formulaId: z.ZodString;
    name: z.ZodString;
    expression: z.ZodString;
    variables: z.ZodArray<
      z.ZodObject<
        {
          name: z.ZodString;
          unit: z.ZodOptional<z.ZodString>;
          description: z.ZodString;
          source: z.ZodOptional<z.ZodString>;
        },
        z.core.$strip
      >
    >;
    inputRefs: z.ZodArray<z.ZodString>;
    outputRefs: z.ZodArray<z.ZodString>;
    unit: z.ZodOptional<z.ZodString>;
    conversions: z.ZodDefault<
      z.ZodArray<
        z.ZodObject<
          {
            fromUnit: z.ZodString;
            toUnit: z.ZodString;
            operation: z.ZodString;
            description: z.ZodString;
          },
          z.core.$strip
        >
      >
    >;
    precision: z.ZodOptional<z.ZodNumber>;
    roundingPolicy: z.ZodOptional<z.ZodString>;
    explanation: z.ZodOptional<z.ZodString>;
  },
  z.core.$strip
>;
export type FormulaMetadata = z.infer<typeof FormulaMetadataSchema>;
export declare const StepInputSchema: z.ZodObject<
  {
    inputId: z.ZodString;
    name: z.ZodString;
    description: z.ZodString;
    dataType: z.ZodString;
    unit: z.ZodOptional<z.ZodString>;
    required: z.ZodDefault<z.ZodBoolean>;
    source: z.ZodString;
    validation: z.ZodOptional<z.ZodString>;
  },
  z.core.$strip
>;
export type StepInput = z.infer<typeof StepInputSchema>;
export declare const StepOutputSchema: z.ZodObject<
  {
    outputId: z.ZodString;
    name: z.ZodString;
    description: z.ZodString;
    dataType: z.ZodString;
    unit: z.ZodOptional<z.ZodString>;
    origin: z.ZodString;
    consumerStepId: z.ZodOptional<z.ZodString>;
  },
  z.core.$strip
>;
export type StepOutput = z.infer<typeof StepOutputSchema>;
export declare const ImplementationReferenceSchema: z.ZodObject<
  {
    package: z.ZodString;
    module: z.ZodString;
    filePath: z.ZodString;
    exportedName: z.ZodString;
    methodName: z.ZodOptional<z.ZodString>;
    verified: z.ZodDefault<z.ZodBoolean>;
  },
  z.core.$strip
>;
export type ImplementationReference = z.infer<typeof ImplementationReferenceSchema>;
export declare const WorkflowStepSchema: z.ZodObject<
  {
    stepId: z.ZodString;
    order: z.ZodNumber;
    title: z.ZodString;
    description: z.ZodString;
    operationType: z.ZodEnum<{
      error: 'error';
      validation: 'validation';
      lookup: 'lookup';
      calculation: 'calculation';
      orchestration: 'orchestration';
      transformation: 'transformation';
    }>;
    implementationRef: z.ZodObject<
      {
        package: z.ZodString;
        module: z.ZodString;
        filePath: z.ZodString;
        exportedName: z.ZodString;
        methodName: z.ZodOptional<z.ZodString>;
        verified: z.ZodDefault<z.ZodBoolean>;
      },
      z.core.$strip
    >;
    inputs: z.ZodDefault<
      z.ZodArray<
        z.ZodObject<
          {
            inputId: z.ZodString;
            name: z.ZodString;
            description: z.ZodString;
            dataType: z.ZodString;
            unit: z.ZodOptional<z.ZodString>;
            required: z.ZodDefault<z.ZodBoolean>;
            source: z.ZodString;
            validation: z.ZodOptional<z.ZodString>;
          },
          z.core.$strip
        >
      >
    >;
    outputs: z.ZodDefault<
      z.ZodArray<
        z.ZodObject<
          {
            outputId: z.ZodString;
            name: z.ZodString;
            description: z.ZodString;
            dataType: z.ZodString;
            unit: z.ZodOptional<z.ZodString>;
            origin: z.ZodString;
            consumerStepId: z.ZodOptional<z.ZodString>;
          },
          z.core.$strip
        >
      >
    >;
    dataSources: z.ZodDefault<
      z.ZodArray<
        z.ZodObject<
          {
            category: z.ZodEnum<{
              canonical: 'canonical';
              generated: 'generated';
              runtime: 'runtime';
              derived: 'derived';
            }>;
            sourceName: z.ZodString;
            sourcePath: z.ZodOptional<z.ZodString>;
            datasetId: z.ZodOptional<z.ZodString>;
            provider: z.ZodOptional<z.ZodString>;
            lookupKey: z.ZodOptional<z.ZodString>;
            field: z.ZodOptional<z.ZodString>;
            species: z.ZodOptional<
              z.ZodEnum<{
                horse: 'horse';
                dairy: 'dairy';
                beef: 'beef';
                goat: 'goat';
                sheep: 'sheep';
                rabbit: 'rabbit';
                poultry: 'poultry';
              }>
            >;
            status: z.ZodOptional<z.ZodString>;
            unit: z.ZodOptional<z.ZodString>;
            description: z.ZodString;
          },
          z.core.$strip
        >
      >
    >;
    formulas: z.ZodDefault<
      z.ZodArray<
        z.ZodObject<
          {
            formulaId: z.ZodString;
            name: z.ZodString;
            expression: z.ZodString;
            variables: z.ZodArray<
              z.ZodObject<
                {
                  name: z.ZodString;
                  unit: z.ZodOptional<z.ZodString>;
                  description: z.ZodString;
                  source: z.ZodOptional<z.ZodString>;
                },
                z.core.$strip
              >
            >;
            inputRefs: z.ZodArray<z.ZodString>;
            outputRefs: z.ZodArray<z.ZodString>;
            unit: z.ZodOptional<z.ZodString>;
            conversions: z.ZodDefault<
              z.ZodArray<
                z.ZodObject<
                  {
                    fromUnit: z.ZodString;
                    toUnit: z.ZodString;
                    operation: z.ZodString;
                    description: z.ZodString;
                  },
                  z.core.$strip
                >
              >
            >;
            precision: z.ZodOptional<z.ZodNumber>;
            roundingPolicy: z.ZodOptional<z.ZodString>;
            explanation: z.ZodOptional<z.ZodString>;
          },
          z.core.$strip
        >
      >
    >;
    validationRules: z.ZodDefault<z.ZodArray<z.ZodString>>;
    preconditions: z.ZodDefault<z.ZodArray<z.ZodString>>;
    successTransitions: z.ZodDefault<z.ZodArray<z.ZodString>>;
    failureTransitions: z.ZodDefault<z.ZodArray<z.ZodString>>;
    relatedSteps: z.ZodDefault<z.ZodArray<z.ZodString>>;
    educationalExplanation: z.ZodOptional<z.ZodString>;
  },
  z.core.$strip
>;
export type WorkflowStep = z.infer<typeof WorkflowStepSchema>;
export declare const WorkflowDefinitionSchema: z.ZodObject<
  {
    workflowId: z.ZodString;
    name: z.ZodString;
    description: z.ZodString;
    domain: z.ZodString;
    version: z.ZodDefault<z.ZodString>;
    supportedSpecies: z.ZodDefault<
      z.ZodArray<
        z.ZodEnum<{
          horse: 'horse';
          dairy: 'dairy';
          beef: 'beef';
          goat: 'goat';
          sheep: 'sheep';
          rabbit: 'rabbit';
          poultry: 'poultry';
        }>
      >
    >;
    status: z.ZodDefault<
      z.ZodEnum<{
        draft: 'draft';
        incomplete: 'incomplete';
        verified: 'verified';
        deprecated: 'deprecated';
      }>
    >;
    steps: z.ZodArray<
      z.ZodObject<
        {
          stepId: z.ZodString;
          order: z.ZodNumber;
          title: z.ZodString;
          description: z.ZodString;
          operationType: z.ZodEnum<{
            error: 'error';
            validation: 'validation';
            lookup: 'lookup';
            calculation: 'calculation';
            orchestration: 'orchestration';
            transformation: 'transformation';
          }>;
          implementationRef: z.ZodObject<
            {
              package: z.ZodString;
              module: z.ZodString;
              filePath: z.ZodString;
              exportedName: z.ZodString;
              methodName: z.ZodOptional<z.ZodString>;
              verified: z.ZodDefault<z.ZodBoolean>;
            },
            z.core.$strip
          >;
          inputs: z.ZodDefault<
            z.ZodArray<
              z.ZodObject<
                {
                  inputId: z.ZodString;
                  name: z.ZodString;
                  description: z.ZodString;
                  dataType: z.ZodString;
                  unit: z.ZodOptional<z.ZodString>;
                  required: z.ZodDefault<z.ZodBoolean>;
                  source: z.ZodString;
                  validation: z.ZodOptional<z.ZodString>;
                },
                z.core.$strip
              >
            >
          >;
          outputs: z.ZodDefault<
            z.ZodArray<
              z.ZodObject<
                {
                  outputId: z.ZodString;
                  name: z.ZodString;
                  description: z.ZodString;
                  dataType: z.ZodString;
                  unit: z.ZodOptional<z.ZodString>;
                  origin: z.ZodString;
                  consumerStepId: z.ZodOptional<z.ZodString>;
                },
                z.core.$strip
              >
            >
          >;
          dataSources: z.ZodDefault<
            z.ZodArray<
              z.ZodObject<
                {
                  category: z.ZodEnum<{
                    canonical: 'canonical';
                    generated: 'generated';
                    runtime: 'runtime';
                    derived: 'derived';
                  }>;
                  sourceName: z.ZodString;
                  sourcePath: z.ZodOptional<z.ZodString>;
                  datasetId: z.ZodOptional<z.ZodString>;
                  provider: z.ZodOptional<z.ZodString>;
                  lookupKey: z.ZodOptional<z.ZodString>;
                  field: z.ZodOptional<z.ZodString>;
                  species: z.ZodOptional<
                    z.ZodEnum<{
                      horse: 'horse';
                      dairy: 'dairy';
                      beef: 'beef';
                      goat: 'goat';
                      sheep: 'sheep';
                      rabbit: 'rabbit';
                      poultry: 'poultry';
                    }>
                  >;
                  status: z.ZodOptional<z.ZodString>;
                  unit: z.ZodOptional<z.ZodString>;
                  description: z.ZodString;
                },
                z.core.$strip
              >
            >
          >;
          formulas: z.ZodDefault<
            z.ZodArray<
              z.ZodObject<
                {
                  formulaId: z.ZodString;
                  name: z.ZodString;
                  expression: z.ZodString;
                  variables: z.ZodArray<
                    z.ZodObject<
                      {
                        name: z.ZodString;
                        unit: z.ZodOptional<z.ZodString>;
                        description: z.ZodString;
                        source: z.ZodOptional<z.ZodString>;
                      },
                      z.core.$strip
                    >
                  >;
                  inputRefs: z.ZodArray<z.ZodString>;
                  outputRefs: z.ZodArray<z.ZodString>;
                  unit: z.ZodOptional<z.ZodString>;
                  conversions: z.ZodDefault<
                    z.ZodArray<
                      z.ZodObject<
                        {
                          fromUnit: z.ZodString;
                          toUnit: z.ZodString;
                          operation: z.ZodString;
                          description: z.ZodString;
                        },
                        z.core.$strip
                      >
                    >
                  >;
                  precision: z.ZodOptional<z.ZodNumber>;
                  roundingPolicy: z.ZodOptional<z.ZodString>;
                  explanation: z.ZodOptional<z.ZodString>;
                },
                z.core.$strip
              >
            >
          >;
          validationRules: z.ZodDefault<z.ZodArray<z.ZodString>>;
          preconditions: z.ZodDefault<z.ZodArray<z.ZodString>>;
          successTransitions: z.ZodDefault<z.ZodArray<z.ZodString>>;
          failureTransitions: z.ZodDefault<z.ZodArray<z.ZodString>>;
          relatedSteps: z.ZodDefault<z.ZodArray<z.ZodString>>;
          educationalExplanation: z.ZodOptional<z.ZodString>;
        },
        z.core.$strip
      >
    >;
    entryPoints: z.ZodDefault<z.ZodArray<z.ZodString>>;
    exitPoints: z.ZodDefault<z.ZodArray<z.ZodString>>;
    relatedWorkflows: z.ZodDefault<z.ZodArray<z.ZodString>>;
    documentationMetadata: z.ZodOptional<
      z.ZodObject<
        {
          phase: z.ZodOptional<z.ZodString>;
          reportPath: z.ZodOptional<z.ZodString>;
          lastReviewed: z.ZodOptional<z.ZodString>;
        },
        z.core.$strip
      >
    >;
  },
  z.core.$strip
>;
export type WorkflowDefinition = z.infer<typeof WorkflowDefinitionSchema>;
export declare const ValidationErrorSchema: z.ZodObject<
  {
    code: z.ZodString;
    workflowId: z.ZodOptional<z.ZodString>;
    stepId: z.ZodOptional<z.ZodString>;
    field: z.ZodOptional<z.ZodString>;
    message: z.ZodString;
    severity: z.ZodDefault<
      z.ZodEnum<{
        error: 'error';
        warning: 'warning';
      }>
    >;
    context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
  },
  z.core.$strip
>;
export type ValidationError = z.infer<typeof ValidationErrorSchema>;
export declare const ValidationResultSchema: z.ZodObject<
  {
    valid: z.ZodBoolean;
    errors: z.ZodArray<
      z.ZodObject<
        {
          code: z.ZodString;
          workflowId: z.ZodOptional<z.ZodString>;
          stepId: z.ZodOptional<z.ZodString>;
          field: z.ZodOptional<z.ZodString>;
          message: z.ZodString;
          severity: z.ZodDefault<
            z.ZodEnum<{
              error: 'error';
              warning: 'warning';
            }>
          >;
          context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
        },
        z.core.$strip
      >
    >;
  },
  z.core.$strip
>;
export type ValidationResult = z.infer<typeof ValidationResultSchema>;
export declare function validateWorkflowDefinition(unknownValue: unknown): ValidationResult;
export declare function validateWorkflowStep(unknownValue: unknown): ValidationResult;
//# sourceMappingURL=schema.d.ts.map
