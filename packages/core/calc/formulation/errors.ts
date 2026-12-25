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
  };
}
