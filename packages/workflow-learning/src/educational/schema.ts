//==========================================================================================//
//  Educational Content Schema                                                              //
//  Structured educational explanation metadata linked to canonical Workflow Definitions.   //
//  Separate from canonical W2 definitions; references stable workflow and step IDs.        //
//  Canonical home: @vetwo/feed-workflow-learning                                           //
//==========================================================================================//

// -----------------------------------------------------------------------------
// Explanation depth levels
// -----------------------------------------------------------------------------

export type ExplanationLevel = "overview" | "standard" | "deep-dive";

// -----------------------------------------------------------------------------
// Input explanation
// -----------------------------------------------------------------------------

export interface EducationalInput {
  /** Stable input ID from the canonical workflow definition. */
  inputId: string;
  /** Human-readable name of the input. */
  name: string;
  /** Plain-language meaning of the input. */
  meaning: string;
  /** Expected data type (e.g. "string", "number", "Record<string, unknown>"). */
  expectedType: string;
  /** Unit of the input value when applicable (e.g. "kg", "%"). */
  unit?: string;
  /** Whether the input is required. */
  required: boolean;
  /** Origin of the input value. */
  source:
    | "user"
    | "previous-step"
    | "canonical-data"
    | "generated-data"
    | "runtime-data"
    | "derived-data";
  /** Validation constraints on the input. */
  validation?: string;
  /** How the input is used in this step's operation. */
  usage: string;
}

// -----------------------------------------------------------------------------
// Formula explanation (educational)
// -----------------------------------------------------------------------------

export interface FormulaSymbol {
  /** Symbol name used in the formula. */
  name: string;
  /** Plain-language meaning of the symbol. */
  meaning: string;
  /** Unit of the symbol value when applicable. */
  unit?: string;
}

export interface FormulaInputValue {
  /** Symbol this value substitutes for. */
  symbol: string;
  /** Actual value (as a string to preserve ranges and precision). */
  value: string;
  /** Source of the value (step ID, data source, user input, etc.). */
  source: string;
}

export interface IntermediateResult {
  /** Label for this intermediate step. */
  step: string;
  /** Expression evaluated. */
  expression: string;
  /** Result of the expression. */
  result: string;
  /** Unit of the result when applicable. */
  unit?: string;
}

export interface EducationalFormula {
  /** Stable formula ID from the canonical workflow definition. */
  formulaId: string;
  /** Formula name. */
  name: string;
  /** Plain-language purpose of the formula. */
  purpose: string;
  /** General mathematical expression. */
  expression: string;
  /** Definitions of every symbol in the formula. */
  symbols: FormulaSymbol[];
  /** Actual input values substituted into the formula. */
  inputValues: FormulaInputValue[];
  /** Substitution showing actual values in the expression. */
  substitution: string;
  /** Intermediate calculation results in logical order. */
  intermediateResults: IntermediateResult[];
  /** Final result of the formula. */
  finalResult: string;
  /** Unit of the final result when applicable. */
  finalUnit?: string;
  /** Plain-language interpretation of the result. */
  interpretation: string;
  /** Precision or rounding policy applied. */
  precision?: string;
  /** Range boundaries when the result is a range. */
  ranges?: string[];
}

// -----------------------------------------------------------------------------
// Data source explanation (educational)
// -----------------------------------------------------------------------------

export interface EducationalDataSource {
  /** Provenance category. */
  category: "canonical" | "generated" | "runtime" | "derived";
  /** Human-readable source name. */
  sourceName: string;
  /** File path or resource reference when known. */
  sourcePath?: string;
  /** Dataset identifier when applicable. */
  datasetId?: string;
  /** Lookup key used to retrieve the data. */
  lookupKey?: string;
  /** Specific record identifier retrieved. */
  recordId?: string;
  /** Field names used from the record. */
  fields: string[];
  /** Retrieved values keyed by field name (as strings to preserve precision). */
  values?: Record<string, string>;
  /** Units accompanying retrieved values keyed by field name. */
  units?: Record<string, string>;
  /** Plain-language description of the data source and its role. */
  description: string;
}

// -----------------------------------------------------------------------------
// Step-level educational explanation
// -----------------------------------------------------------------------------

export interface EducationalStep {
  /** Stable step ID from the canonical workflow definition. */
  stepId: string;
  /** 1-based step number. */
  stepNumber: number;
  /** Step title. */
  title: string;
  /** What the student should learn from this step. */
  learningObjective?: string;
  /** Plain-language purpose of this step. */
  purpose: string;
  /** Why this step is necessary in the workflow. */
  whyNecessary?: string;
  /** Inputs to this step with educational explanations. */
  inputs: EducationalInput[];
  /** Origins of each input (e.g. "returned by step 01", "provided by caller"). */
  inputOrigins: string[];
  /** Detailed logical explanation of what the step does. */
  logicalExplanation: string;
  /** Data source accessed by this step, if any. */
  dataSource?: EducationalDataSource;
  /** Explanation of how data is retrieved from the source. */
  retrievalExplanation?: string;
  /** Formula applied by this step, if any. */
  formula?: EducationalFormula;
  /** Plain-language interpretation of the step's output. */
  outputInterpretation?: string;
  /** Validation rules enforced by this step. */
  validationRules: string[];
  /** Conditions under which this step fails. */
  failureConditions: string[];
  /** Common mistakes students might make about this step. */
  commonMistakes?: string[];
  /** How this step's output feeds into the next step. */
  relationshipWithNextStep?: string;
  /** Whether the explanation is complete or missing information. */
  completeness: "complete" | "incomplete";
  /** Fields that are missing when completeness is "incomplete". */
  missingFields?: string[];
}

// -----------------------------------------------------------------------------
// Workflow-level educational explanation
// -----------------------------------------------------------------------------

export interface EducationalWorkflow {
  /** Stable workflow ID from the canonical workflow definition. */
  workflowId: string;
  /** Human-readable workflow title. */
  title: string;
  /** Domain or category. */
  domain: string;
  /** Plain-language introduction to the workflow. */
  introduction: string;
  /** Learning objectives for the complete workflow. */
  learningObjectives: string[];
  /** Required prior knowledge before studying this workflow. */
  prerequisites: string[];
  /** High-level overview of the complete workflow. */
  overview: string;
  /** Reference to the generated diagram file. */
  diagramReference?: string;
  /** Step-by-step educational explanations. */
  steps: EducationalStep[];
  /** Summary of the complete workflow. */
  summary: string;
  /** Glossary of terms used in the workflow. */
  glossary: Array<{ term: string; definition: string }>;
  /** Related workflow IDs. */
  relatedWorkflows: string[];
  /** References for further reading. */
  references: string[];
  /** Whether the workflow explanation is complete. */
  completeness: "complete" | "incomplete";
  /** Fields missing when completeness is "incomplete". */
  missingFields?: string[];
}

// -----------------------------------------------------------------------------
// Generation result
// -----------------------------------------------------------------------------

export interface GenerationResult {
  workflowId: string;
  level: ExplanationLevel;
  document: string;
  completeness: "complete" | "incomplete";
  missingFields: string[];
  warnings: string[];
}
