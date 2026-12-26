//==========================================================================================//
//  Formulation Domain — Phase 05 Validation Diagnostics                                    //
//  Merge, dedupe, escalate, and order validation entries. No calculation, no solver.       //
//==========================================================================================//

import type {
  ErrorSeverity,
  FormulationErrorCode,
  FormulationErrorEntry,
} from "../errors";
import { fatalError } from "../errors";

// -----------------------------------------------------------------------------
// Severity ranking (lower is more severe).
// -----------------------------------------------------------------------------

const SEVERITY_RANK: ReadonlyMap<ErrorSeverity, number> = new Map([
  ["fatal", 0],
  ["error", 1],
  ["warning", 2],
]);

function rank(severity: ErrorSeverity): number {
  return SEVERITY_RANK.get(severity)!;
}

// -----------------------------------------------------------------------------
// Codes that must block readiness regardless of the severity an upstream
// assembler or adapter assigned them. Phase 05 owns readiness policy.
// -----------------------------------------------------------------------------

export const BLOCKING_CODES: ReadonlySet<FormulationErrorCode> = new Set([
  "INCONSISTENT_REQUEST_COMPLETENESS",
  "INCONSISTENT_HORSE_REFERENCE",
  "INCONSISTENT_REQUIREMENT_OBSERVATION",
  "INVALID_FEED_DM_VALUE",
  "INCOMPATIBLE_UNIT_CONVERSION",
  "MISSING_HORSE_SNAPSHOT",
  "INCOMPLETE_HORSE_SNAPSHOT",
  "UNRESOLVED_CP_REQUIREMENT",
  "UNRESOLVED_DE_REQUIREMENT",
  "UNRESOLVED_DFI_LOWER",
  "UNRESOLVED_DFI_UPPER",
  "UNRESOLVED_FEED_CLASSIFICATION",
  "MISSING_FEED_CP_ANALYSIS",
  "MISSING_FEED_DE_ANALYSIS",
  "INVALID_FEED_NUTRIENT_ANALYSIS",
  "AMBIGUOUS_FEED_NUTRIENT_ANALYSIS",
  "UNKNOWN_FEED_NUTRIENT_UNIT",
  "UNSUPPORTED_FEED_MEASUREMENT_BASIS",
  "FEED_INPUT_MUTATED",
  // Phase 10 — CP/DE nutrient constraints
  "UNSUPPORTED_REQUIREMENT_SEMANTICS",
  "UNKNOWN_REQUIREMENT_SEMANTICS",
  "UNRESOLVED_REQUIREMENT_TIME_BASIS",
  "UNRESOLVED_MEASUREMENT_BASIS",
  "MISSING_COEFFICIENT_SET",
  "MISSING_VARIABLE_SET",
  "MISSING_NUTRIENT_COEFFICIENT",
  "UNKNOWN_NUTRIENT_ID",
  "UNKNOWN_COEFFICIENT_ITEM_ID",
  "MISSING_COEFFICIENT_VARIABLE_ASSOCIATION",
  "INCONSISTENT_SELECTED_ITEM_IDENTITY",
  "UNSUPPORTED_VARIABLE_QUANTITY",
  // Phase 11 — solver-independent model assembly
  "INVALID_MODEL_INPUT",
  "MISSING_DFI_CONSTRAINT",
  "MISSING_CP_CONSTRAINT",
  "MISSING_DE_CONSTRAINT",
  "DUPLICATE_MODEL_ID",
  "UNKNOWN_MODEL_VARIABLE",
  "MISSING_OBJECTIVE_POLICY",
  "OBJECTIVE_POLICY_UNRESOLVED",
  "UNSUPPORTED_OBJECTIVE_TYPE",
  "UNSUPPORTED_OBJECTIVE_DIRECTION",
  "MISSING_OBJECTIVE_COEFFICIENT",
  "NON_FINITE_OBJECTIVE_COEFFICIENT",
  "INCOMPATIBLE_OBJECTIVE_CURRENCY",
  "INCOMPATIBLE_OBJECTIVE_QUANTITY_BASIS",
  "MISSING_PRICE_CONVERSION",
  "MISSING_COST_CONTRACT",
  "INVALID_MODEL_BOUNDS",
  "INCONSISTENT_MODEL_IDENTITY",
  "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
  // Phase 12 — solver-independent pre-solve validation
  "MODEL_INFEASIBLE_PROVEN",
  // Phase 13 — HiGHS solver adapter and result contract
  "SOLVER_INVALID_OPTIONS",
  "SOLVER_GATE_NOT_READY",
  "SOLVER_TRANSLATION_FAILED",
  "SOLVER_BACKEND_UNAVAILABLE",
  "SOLVER_RESULT_MALFORMED",
  "SOLVER_VERIFICATION_FAILED",
  "SOLVER_STATUS_UNSUPPORTED",
  // Phase 14 — solver-independent result reconstruction and numerical verification
  "MODEL_IDENTITY_UNAVAILABLE",
  "RECONSTRUCTION_CONSTRAINT_VIOLATION",
  "RECONSTRUCTION_OBJECTIVE_MISMATCH",
  "RECONSTRUCTION_POLICY_VIOLATION",
  "RECONSTRUCTION_NUMERICAL_POLICY_UNAVAILABLE",
  "RECONSTRUCTION_NUMERICAL_VERIFICATION_FAILED",
  "RECONSTRUCTION_RESULT_UNAVAILABLE",
]);

// -----------------------------------------------------------------------------
// Entry key: dedupe on code plus the identifiers that locate the offending
// value. Two entries with the same key describe the same problem.
// -----------------------------------------------------------------------------

export function entryKey(entry: FormulationErrorEntry): string {
  return [
    entry.code,
    entry.modelId ?? "",
    entry.variableId ?? "",
    entry.constraintId ?? "",
    entry.objectiveId ?? "",
    entry.feedId ?? "",
    entry.animalId ?? "",
    entry.fieldPath ?? "",
  ].join("\u0000");
}

// -----------------------------------------------------------------------------
// Normalization: apply Phase 05 readiness policy to a single entry.
// -----------------------------------------------------------------------------

function normalizeEntry(entry: FormulationErrorEntry): FormulationErrorEntry {
  const blocking = BLOCKING_CODES.has(entry.code);
  const severity =
    entry.severity === "fatal"
      ? "fatal"
      : blocking || entry.severity === "error"
        ? "error"
        : "warning";
  return {
    ...entry,
    severity,
    blocksProgression: blocking || severity === "fatal" || severity === "error",
  };
}

// -----------------------------------------------------------------------------
// Merge: dedupe by key, keeping the highest severity. Mutates `entries`.
// -----------------------------------------------------------------------------

export function mergeDiagnostic(
  entries: FormulationErrorEntry[],
  entry: FormulationErrorEntry,
): void {
  const normalized = normalizeEntry(entry);
  const key = entryKey(normalized);
  const existingIndex = entries.findIndex(
    (existing) => entryKey(existing) === key,
  );
  if (existingIndex === -1) {
    entries.push(normalized);
    return;
  }
  const existing = entries[existingIndex]!;
  if (rank(normalized.severity) < rank(existing.severity)) {
    (existing as { severity: ErrorSeverity }).severity = normalized.severity;
  }
  if (normalized.blocksProgression) {
    (existing as { blocksProgression: boolean }).blocksProgression = true;
  }
}

// -----------------------------------------------------------------------------
// Collect: merge many batches and return a deterministically sorted copy.
// Sort order: severity, code, feedId, animalId, fieldPath, message.
// -----------------------------------------------------------------------------

export function collectDiagnostics(
  ...batches: ReadonlyArray<ReadonlyArray<FormulationErrorEntry>>
): FormulationErrorEntry[] {
  const merged: FormulationErrorEntry[] = [];
  for (const batch of batches) {
    for (const entry of batch) {
      mergeDiagnostic(merged, entry);
    }
  }
  return merged.slice().sort((a, b) => {
    const ra = rank(a.severity);
    const rb = rank(b.severity);
    if (ra !== rb) return ra - rb;
    if (a.code !== b.code) return a.code < b.code ? -1 : 1;
    const fa = a.feedId ?? "";
    const fb = b.feedId ?? "";
    if (fa !== fb) return fa < fb ? -1 : 1;
    const aa = a.animalId ?? "";
    const ba = b.animalId ?? "";
    if (aa !== ba) return aa < ba ? -1 : 1;
    const pa = a.fieldPath ?? "";
    const pb = b.fieldPath ?? "";
    if (pa !== pb) return pa < pb ? -1 : 1;
    return a.message < b.message ? -1 : 1;
  });
}

// -----------------------------------------------------------------------------
// Builder: fatal structural/identity entry.
// -----------------------------------------------------------------------------

export function structuralError(
  code: FormulationErrorCode,
  message: string,
  options?: {
    readonly feedId?: string;
    readonly animalId?: string;
    readonly fieldPath?: string;
    readonly source?: FormulationErrorEntry["source"];
  },
): FormulationErrorEntry {
  return fatalError(code, message, {
    feedId: options?.feedId,
    animalId: options?.animalId,
    fieldPath: options?.fieldPath,
    source: options?.source,
  });
}
