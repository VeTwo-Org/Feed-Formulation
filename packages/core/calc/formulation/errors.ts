//==========================================================================================//
//  Formulation Domain — Error Taxonomy (Phase 01)                                          //
//  Structured error model compatible with existing repository patterns.                    //
//==========================================================================================//

// -----------------------------------------------------------------------------
// Stable error codes.
// -----------------------------------------------------------------------------

export const FormulationErrorCode = {
  // Animal context
  MISSING_ANIMAL_CONTEXT: "MISSING_ANIMAL_CONTEXT",
  UNSUPPORTED_SPECIES: "UNSUPPORTED_SPECIES",
  // Requirements
  MISSING_CP_REQUIREMENT: "MISSING_CP_REQUIREMENT",
  MISSING_DE_REQUIREMENT: "MISSING_DE_REQUIREMENT",
  MISSING_DFI_LOWER: "MISSING_DFI_LOWER",
  MISSING_DFI_UPPER: "MISSING_DFI_UPPER",
  DFI_LOWER_GT_UPPER: "DFI_LOWER_GT_UPPER",
  // Feed selection
  EMPTY_FEED_LIST: "EMPTY_FEED_LIST",
  UNKNOWN_FEED_ID: "UNKNOWN_FEED_ID",
  DUPLICATE_FEED_ID: "DUPLICATE_FEED_ID",
  MISSING_CLASSIFICATION: "MISSING_CLASSIFICATION",
  // Feed analysis
  MISSING_CP_ANALYSIS: "MISSING_CP_ANALYSIS",
  MISSING_DE_ANALYSIS: "MISSING_DE_ANALYSIS",
  MISSING_DRY_MATTER: "MISSING_DRY_MATTER",
  // Units and bases
  UNKNOWN_UNIT: "UNKNOWN_UNIT",
  UNSUPPORTED_MEASUREMENT_BASIS: "UNSUPPORTED_MEASUREMENT_BASIS",
  INCOMPATIBLE_UNIT_CONVERSION: "INCOMPATIBLE_UNIT_CONVERSION",
  // Numeric validity
  NON_FINITE_NUMERIC_VALUE: "NON_FINITE_NUMERIC_VALUE",
  NEGATIVE_QUANTITY_OR_ANALYSIS: "NEGATIVE_QUANTITY_OR_ANALYSIS",
  INVALID_DRY_MATTER_FRACTION: "INVALID_DRY_MATTER_FRACTION",
  // Energy system
  ENERGY_SYSTEM_MISMATCH: "ENERGY_SYSTEM_MISMATCH",
  AMBIGUOUS_REQUIREMENT_SEMANTICS: "AMBIGUOUS_REQUIREMENT_SEMANTICS",
  // Capability
  UNSUPPORTED_CAPABILITY: "UNSUPPORTED_CAPABILITY",
  // Phase 03 — horse requirements / DFI adapter
  AMBIGUOUS_REQUIREMENT_SELECTION: "AMBIGUOUS_REQUIREMENT_SELECTION",
  NON_CANONICAL_REQUIREMENT_KEY: "NON_CANONICAL_REQUIREMENT_KEY",
  UNKNOWN_REQUIREMENT_SEMANTICS: "UNKNOWN_REQUIREMENT_SEMANTICS",
  INVALID_REQUIREMENT_VALUE: "INVALID_REQUIREMENT_VALUE",
  UNSUPPORTED_HORSE_SCENARIO: "UNSUPPORTED_HORSE_SCENARIO",
  UNRESOLVED_MEASUREMENT_BASIS: "UNRESOLVED_MEASUREMENT_BASIS",
  UPSTREAM_DOMAIN_FAILURE: "UPSTREAM_DOMAIN_FAILURE",
  UPSTREAM_STATUS_FAILURE: "UPSTREAM_STATUS_FAILURE",
  // Phase 04 — formulation request assembly
  MISSING_REQUEST_ID: "MISSING_REQUEST_ID",
  INVALID_REQUEST_ID: "INVALID_REQUEST_ID",
  UNSUPPORTED_REQUEST_SCHEMA_VERSION: "UNSUPPORTED_REQUEST_SCHEMA_VERSION",
  INVALID_SELECTED_ITEM_ID: "INVALID_SELECTED_ITEM_ID",
  INVALID_SOURCE_FEED_IDENTITY: "INVALID_SOURCE_FEED_IDENTITY",
  MISSING_FEED_SOURCE_REFERENCE: "MISSING_FEED_SOURCE_REFERENCE",
  DUPLICATE_SELECTED_ITEM_ID: "DUPLICATE_SELECTED_ITEM_ID",
  DUPLICATE_SOURCE_FEED_IDENTITY: "DUPLICATE_SOURCE_FEED_IDENTITY",
  CONFLICTING_SOURCE_FEED_IDENTITY: "CONFLICTING_SOURCE_FEED_IDENTITY",
  FEED_ID_SHARED_ACROSS_NAMESPACES: "FEED_ID_SHARED_ACROSS_NAMESPACES",
  UNRESOLVED_FEED_CLASSIFICATION: "UNRESOLVED_FEED_CLASSIFICATION",
  MISSING_FEED_CP_ANALYSIS: "MISSING_FEED_CP_ANALYSIS",
  MISSING_FEED_DE_ANALYSIS: "MISSING_FEED_DE_ANALYSIS",
  MISSING_FEED_DM_ANALYSIS: "MISSING_FEED_DM_ANALYSIS",
  INVALID_FEED_NUTRIENT_ANALYSIS: "INVALID_FEED_NUTRIENT_ANALYSIS",
  AMBIGUOUS_FEED_NUTRIENT_ANALYSIS: "AMBIGUOUS_FEED_NUTRIENT_ANALYSIS",
  UNKNOWN_FEED_NUTRIENT_UNIT: "UNKNOWN_FEED_NUTRIENT_UNIT",
  UNSUPPORTED_FEED_MEASUREMENT_BASIS: "UNSUPPORTED_FEED_MEASUREMENT_BASIS",
  MISSING_HORSE_SNAPSHOT: "MISSING_HORSE_SNAPSHOT",
  INCOMPLETE_HORSE_SNAPSHOT: "INCOMPLETE_HORSE_SNAPSHOT",
  UNRESOLVED_CP_REQUIREMENT: "UNRESOLVED_CP_REQUIREMENT",
  UNRESOLVED_DE_REQUIREMENT: "UNRESOLVED_DE_REQUIREMENT",
  UNRESOLVED_DFI_LOWER: "UNRESOLVED_DFI_LOWER",
  UNRESOLVED_DFI_UPPER: "UNRESOLVED_DFI_UPPER",
  UNSUPPORTED_FORMULATION_SETTING: "UNSUPPORTED_FORMULATION_SETTING",
  // Phase 05 — request validation
  INVALID_REQUEST_STRUCTURE: "INVALID_REQUEST_STRUCTURE",
  INCONSISTENT_REQUEST_COMPLETENESS: "INCONSISTENT_REQUEST_COMPLETENESS",
  INCONSISTENT_HORSE_REFERENCE: "INCONSISTENT_HORSE_REFERENCE",
  INCONSISTENT_REQUIREMENT_OBSERVATION: "INCONSISTENT_REQUIREMENT_OBSERVATION",
  FEED_INPUT_MUTATED: "FEED_INPUT_MUTATED",
  INVALID_FEED_DM_VALUE: "INVALID_FEED_DM_VALUE",
  MISSING_REQUIREMENT_OBSERVATIONS: "MISSING_REQUIREMENT_OBSERVATIONS",
  // Phase 06 — unit/basis normalization
  QUANTITY_BASIS_NOT_DECLARED: "QUANTITY_BASIS_NOT_DECLARED",
  UNSUPPORTED_QUANTITY_BASIS: "UNSUPPORTED_QUANTITY_BASIS",
  MISSING_DM_FOR_NORMALIZATION: "MISSING_DM_FOR_NORMALIZATION",
  NORMALIZATION_BASIS_CONFLICT: "NORMALIZATION_BASIS_CONFLICT",
  // Phase 10 — CP/DE nutrient constraints
  UNSUPPORTED_REQUIREMENT_SEMANTICS: "UNSUPPORTED_REQUIREMENT_SEMANTICS",
  UNRESOLVED_REQUIREMENT_TIME_BASIS: "UNRESOLVED_REQUIREMENT_TIME_BASIS",
  MISSING_COEFFICIENT_SET: "MISSING_COEFFICIENT_SET",
  MISSING_VARIABLE_SET: "MISSING_VARIABLE_SET",
  MISSING_NUTRIENT_COEFFICIENT: "MISSING_NUTRIENT_COEFFICIENT",
  UNKNOWN_NUTRIENT_ID: "UNKNOWN_NUTRIENT_ID",
  UNKNOWN_COEFFICIENT_ITEM_ID: "UNKNOWN_COEFFICIENT_ITEM_ID",
  MISSING_COEFFICIENT_VARIABLE_ASSOCIATION:
    "MISSING_COEFFICIENT_VARIABLE_ASSOCIATION",
  INCONSISTENT_SELECTED_ITEM_IDENTITY: "INCONSISTENT_SELECTED_ITEM_IDENTITY",
  UNSUPPORTED_VARIABLE_QUANTITY: "UNSUPPORTED_VARIABLE_QUANTITY",
  // Phase 11 — solver-independent model assembly
  INVALID_MODEL_INPUT: "INVALID_MODEL_INPUT",
  MISSING_DFI_CONSTRAINT: "MISSING_DFI_CONSTRAINT",
  MISSING_CP_CONSTRAINT: "MISSING_CP_CONSTRAINT",
  MISSING_DE_CONSTRAINT: "MISSING_DE_CONSTRAINT",
  DUPLICATE_MODEL_ID: "DUPLICATE_MODEL_ID",
  UNKNOWN_MODEL_VARIABLE: "UNKNOWN_MODEL_VARIABLE",
  MISSING_OBJECTIVE_POLICY: "MISSING_OBJECTIVE_POLICY",
  OBJECTIVE_POLICY_UNRESOLVED: "OBJECTIVE_POLICY_UNRESOLVED",
  UNSUPPORTED_OBJECTIVE_TYPE: "UNSUPPORTED_OBJECTIVE_TYPE",
  UNSUPPORTED_OBJECTIVE_DIRECTION: "UNSUPPORTED_OBJECTIVE_DIRECTION",
  MISSING_OBJECTIVE_COEFFICIENT: "MISSING_OBJECTIVE_COEFFICIENT",
  NON_FINITE_OBJECTIVE_COEFFICIENT: "NON_FINITE_OBJECTIVE_COEFFICIENT",
  INCOMPATIBLE_OBJECTIVE_CURRENCY: "INCOMPATIBLE_OBJECTIVE_CURRENCY",
  INCOMPATIBLE_OBJECTIVE_QUANTITY_BASIS:
    "INCOMPATIBLE_OBJECTIVE_QUANTITY_BASIS",
  MISSING_PRICE_CONVERSION: "MISSING_PRICE_CONVERSION",
  MISSING_COST_CONTRACT: "MISSING_COST_CONTRACT",
  INVALID_MODEL_BOUNDS: "INVALID_MODEL_BOUNDS",
  INCONSISTENT_MODEL_IDENTITY: "INCONSISTENT_MODEL_IDENTITY",
  UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY:
    "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
  // Phase 12 — solver-independent pre-solve validation
  MODEL_INFEASIBLE_PROVEN: "MODEL_INFEASIBLE_PROVEN",
  OBJECTIVE_UNBOUNDED: "OBJECTIVE_UNBOUNDED",
  // Phase 13 — HiGHS solver adapter and result contract
  SOLVER_INVALID_OPTIONS: "SOLVER_INVALID_OPTIONS",
  SOLVER_GATE_NOT_READY: "SOLVER_GATE_NOT_READY",
  SOLVER_TRANSLATION_FAILED: "SOLVER_TRANSLATION_FAILED",
  SOLVER_BACKEND_UNAVAILABLE: "SOLVER_BACKEND_UNAVAILABLE",
  SOLVER_RESULT_MALFORMED: "SOLVER_RESULT_MALFORMED",
  SOLVER_VERIFICATION_FAILED: "SOLVER_VERIFICATION_FAILED",
  SOLVER_STATUS_UNSUPPORTED: "SOLVER_STATUS_UNSUPPORTED",
  // Phase 14 — solver-independent result reconstruction and numerical verification
  MODEL_IDENTITY_UNAVAILABLE: "MODEL_IDENTITY_UNAVAILABLE",
  RECONSTRUCTION_CONSTRAINT_VIOLATION: "RECONSTRUCTION_CONSTRAINT_VIOLATION",
  RECONSTRUCTION_OBJECTIVE_MISMATCH: "RECONSTRUCTION_OBJECTIVE_MISMATCH",
  RECONSTRUCTION_POLICY_VIOLATION: "RECONSTRUCTION_POLICY_VIOLATION",
  RECONSTRUCTION_NUMERICAL_POLICY_UNAVAILABLE:
    "RECONSTRUCTION_NUMERICAL_POLICY_UNAVAILABLE",
  RECONSTRUCTION_NUMERICAL_VERIFICATION_FAILED:
    "RECONSTRUCTION_NUMERICAL_VERIFICATION_FAILED",
  RECONSTRUCTION_RESULT_UNAVAILABLE: "RECONSTRUCTION_RESULT_UNAVAILABLE",
} as const;

export type FormulationErrorCode =
  (typeof FormulationErrorCode)[keyof typeof FormulationErrorCode];

// -----------------------------------------------------------------------------
// Severity levels.
// -----------------------------------------------------------------------------

export type ErrorSeverity = "fatal" | "error" | "warning";

// -----------------------------------------------------------------------------
// Structured formulation error entry.
// -----------------------------------------------------------------------------

export interface FormulationErrorEntry {
  /** Stable error code. */
  readonly code: FormulationErrorCode;
  /** Severity of the error. */
  readonly severity: ErrorSeverity;
  /** Relevant feed identifier, when applicable. */
  readonly feedId?: string;
  /** Relevant animal identifier, when applicable. */
  readonly animalId?: string;
  /** Field path for locating the offending input (e.g. "analyses[0].cp"). */
  readonly fieldPath?: string;
  /** Human-readable message. */
  readonly message: string;
  /** Whether the error blocks progression to the next pipeline step. */
  readonly blocksProgression: boolean;
  /** Source information needed to investigate the error. */
  readonly source?: {
    readonly file?: string;
    readonly field?: string;
    readonly value?: unknown;
    readonly dataset?: string;
  };
  /** Phase 12: model identifier, when the diagnostic is model-scoped. */
  readonly modelId?: string;
  /** Phase 12: variable identifier, when the diagnostic is variable-scoped. */
  readonly variableId?: string;
  /** Phase 12: constraint identifier, when the diagnostic is constraint-scoped. */
  readonly constraintId?: string;
  /** Phase 12: objective identifier/context, when the diagnostic is objective-scoped. */
  readonly objectiveId?: string;
  /** Phase 12: expected value, when the diagnostic compares an expectation. */
  readonly expected?: unknown;
  /** Phase 12: actual value, when the diagnostic compares an observed value. */
  readonly actual?: unknown;
  /** Phase 12: expected unit, when applicable. */
  readonly expectedUnit?: string;
  /** Phase 12: actual unit, when applicable. */
  readonly actualUnit?: string;
  /** Phase 12: quantity basis, when applicable. */
  readonly basis?: string;
}

// -----------------------------------------------------------------------------
// Formulation error class.
// -----------------------------------------------------------------------------

export class FormulationError extends Error {
  readonly code: FormulationErrorCode;
  readonly severity: ErrorSeverity;
  readonly feedId?: string;
  readonly animalId?: string;
  readonly fieldPath?: string;
  readonly blocksProgression: boolean;
  readonly source?: FormulationErrorEntry["source"];

  constructor(entry: FormulationErrorEntry) {
    super(entry.message);
    this.name = "FormulationError";
    this.code = entry.code;
    this.severity = entry.severity;
    this.feedId = entry.feedId;
    this.animalId = entry.animalId;
    this.fieldPath = entry.fieldPath;
    this.blocksProgression = entry.blocksProgression;
    this.source = entry.source;
  }
}

// -----------------------------------------------------------------------------
// Error collection result: whether validation collects multiple independent
// errors or stops at the first unsafe condition.
// -----------------------------------------------------------------------------

/** Outcome of a validation pass. */
export interface ValidationOutcome {
  readonly valid: boolean;
  readonly errors: ReadonlyArray<FormulationErrorEntry>;
  /** Whether collection stopped early at the first unsafe condition. */
  readonly stoppedEarly: boolean;
  readonly stoppedAtCode?: FormulationErrorCode;
}

// -----------------------------------------------------------------------------
// Helper: build a fatal error entry.
// -----------------------------------------------------------------------------

export function fatalError(
  code: FormulationErrorCode,
  message: string,
  options?: {
    readonly feedId?: string;
    readonly animalId?: string;
    readonly fieldPath?: string;
    readonly source?: FormulationErrorEntry["source"];
    readonly variableId?: string;
    readonly constraintId?: string;
    readonly objectiveId?: string;
    readonly expected?: unknown;
    readonly actual?: unknown;
    readonly expectedUnit?: string;
    readonly actualUnit?: string;
    readonly basis?: string;
  },
): FormulationErrorEntry {
  return {
    code,
    severity: "fatal",
    feedId: options?.feedId,
    animalId: options?.animalId,
    fieldPath: options?.fieldPath,
    message,
    blocksProgression: true,
    source: options?.source,
    ...(options?.variableId !== undefined
      ? { variableId: options.variableId }
      : {}),
    ...(options?.constraintId !== undefined
      ? { constraintId: options.constraintId }
      : {}),
    ...(options?.objectiveId !== undefined
      ? { objectiveId: options.objectiveId }
      : {}),
    ...(options?.expected !== undefined ? { expected: options.expected } : {}),
    ...(options?.actual !== undefined ? { actual: options.actual } : {}),
    ...(options?.expectedUnit !== undefined
      ? { expectedUnit: options.expectedUnit }
      : {}),
    ...(options?.actualUnit !== undefined
      ? { actualUnit: options.actualUnit }
      : {}),
    ...(options?.basis !== undefined ? { basis: options.basis } : {}),
  };
}

// -----------------------------------------------------------------------------
// Helper: build a warning error entry (non-blocking).
// -----------------------------------------------------------------------------

export function warningError(
  code: FormulationErrorCode,
  message: string,
  options?: {
    readonly feedId?: string;
    readonly animalId?: string;
    readonly fieldPath?: string;
    readonly source?: FormulationErrorEntry["source"];
    readonly variableId?: string;
    readonly constraintId?: string;
    readonly objectiveId?: string;
    readonly expected?: unknown;
    readonly actual?: unknown;
    readonly expectedUnit?: string;
    readonly actualUnit?: string;
    readonly basis?: string;
  },
): FormulationErrorEntry {
  return {
    code,
    severity: "warning",
    feedId: options?.feedId,
    animalId: options?.animalId,
    fieldPath: options?.fieldPath,
    message,
    blocksProgression: false,
    source: options?.source,
    ...(options?.variableId !== undefined
      ? { variableId: options.variableId }
      : {}),
    ...(options?.constraintId !== undefined
      ? { constraintId: options.constraintId }
      : {}),
    ...(options?.objectiveId !== undefined
      ? { objectiveId: options.objectiveId }
      : {}),
    ...(options?.expected !== undefined ? { expected: options.expected } : {}),
    ...(options?.actual !== undefined ? { actual: options.actual } : {}),
    ...(options?.expectedUnit !== undefined
      ? { expectedUnit: options.expectedUnit }
      : {}),
    ...(options?.actualUnit !== undefined
      ? { actualUnit: options.actualUnit }
      : {}),
    ...(options?.basis !== undefined ? { basis: options.basis } : {}),
  };
}
