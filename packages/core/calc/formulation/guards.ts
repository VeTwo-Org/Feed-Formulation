//==========================================================================================//
//  Formulation Domain — Contract Guards (Phase 01)                                         //
//  Minimal contract-level helpers only. No validation implementation beyond helpers.        //
//==========================================================================================//

import type { NutrientAnalysis } from "./types";
import {
  FormulationError,
  fatalError,
  FormulationErrorCode,
  type FormulationErrorEntry,
} from "./errors";

/** Source info type shared across guard options. */
type ErrorSource = FormulationErrorEntry["source"];

// -----------------------------------------------------------------------------
// Presence guards.
// -----------------------------------------------------------------------------

/** Assert a nutrient analysis is present; throw if missing or not available. */
export function assertPresent<ValueType extends number>(
  analysis: NutrientAnalysis<ValueType>,
  options?: {
    readonly feedId?: string;
    readonly fieldPath?: string;
    readonly source?: ErrorSource;
  },
): asserts analysis is Extract<
  NutrientAnalysis<ValueType>,
  { readonly kind: "present" }
> {
  if (analysis.kind !== "present") {
    throw new FormulationError(
      fatalError(
        FormulationErrorCode.MISSING_CP_ANALYSIS,
        `Expected a present numeric analysis, received ${analysis.kind}`,
        {
          feedId: options?.feedId,
          fieldPath: options?.fieldPath,
          source: options?.source,
        },
      ),
    );
  }
}

// -----------------------------------------------------------------------------
// Finite-number guards.
// -----------------------------------------------------------------------------

/** Assert a value is a finite number. */
export function assertFiniteNumber(
  value: unknown,
  options?: {
    readonly feedId?: string;
    readonly animalId?: string;
    readonly fieldPath?: string;
    readonly source?: ErrorSource;
  },
): asserts value is number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new FormulationError(
      fatalError(
        FormulationErrorCode.NON_FINITE_NUMERIC_VALUE,
        `Expected a finite number, received ${JSON.stringify(value)}`,
        {
          feedId: options?.feedId,
          animalId: options?.animalId,
          fieldPath: options?.fieldPath,
          source: options?.source,
        },
      ),
    );
  }
}

// -----------------------------------------------------------------------------
// Non-negative guard.
// -----------------------------------------------------------------------------

/** Assert a number is non-negative (>= 0). */
export function assertNonNegative(
  value: number,
  options?: {
    readonly feedId?: string;
    readonly animalId?: string;
    readonly fieldPath?: string;
    readonly source?: ErrorSource;
  },
): void {
  if (value < 0) {
    throw new FormulationError(
      fatalError(
        FormulationErrorCode.NEGATIVE_QUANTITY_OR_ANALYSIS,
        `Expected a non-negative number, received ${value}`,
        {
          feedId: options?.feedId,
          animalId: options?.animalId,
          fieldPath: options?.fieldPath,
          source: options?.source,
        },
      ),
    );
  }
}

// -----------------------------------------------------------------------------
// Dry matter fraction guard.
// -----------------------------------------------------------------------------

/** Assert a dry matter fraction is valid (0 < fraction <= 1). */
export function assertValidDryMatterFraction(
  fraction: number,
  options?: {
    readonly feedId?: string;
    readonly fieldPath?: string;
    readonly source?: ErrorSource;
  },
): void {
  assertFiniteNumber(fraction, options);
  if (fraction <= 0 || fraction > 1) {
    throw new FormulationError(
      fatalError(
        FormulationErrorCode.INVALID_DRY_MATTER_FRACTION,
        `Dry matter fraction must be in (0, 1], received ${fraction}`,
        {
          feedId: options?.feedId,
          fieldPath: options?.fieldPath,
          source: options?.source,
        },
      ),
    );
  }
}

// -----------------------------------------------------------------------------
// Unit support guard.
// -----------------------------------------------------------------------------

/** Set of units known to be supported for formulation contracts. */
export const SUPPORTED_UNITS: ReadonlySet<string> = new Set([
  "kg",
  "kg/day",
  "kg DM/day",
  "g",
  "g/day",
  "g/kg",
  "g/kg DM",
  "Mcal",
  "Mcal/day",
  "Mcal/kg",
  "Mcal/kg DM",
  "%",
]);

/** Assert a unit symbol is supported. */
export function assertUnitSupported(
  unit: string,
  options?: {
    readonly feedId?: string;
    readonly fieldPath?: string;
    readonly source?: ErrorSource;
  },
): void {
  if (!SUPPORTED_UNITS.has(unit)) {
    throw new FormulationError(
      fatalError(
        FormulationErrorCode.UNKNOWN_UNIT,
        `Unsupported unit symbol: "${unit}"`,
        {
          feedId: options?.feedId,
          fieldPath: options?.fieldPath,
          source: options?.source,
        },
      ),
    );
  }
}

// -----------------------------------------------------------------------------
// Measurement basis guard.
// -----------------------------------------------------------------------------

/** Set of supported measurement bases. */
export const SUPPORTED_BASES: ReadonlySet<"asFed" | "DM"> = new Set([
  "asFed",
  "DM",
]);

/** Assert a measurement basis is supported. */
export function assertBasisSupported(
  basis: "asFed" | "DM" | undefined,
  options?: {
    readonly feedId?: string;
    readonly fieldPath?: string;
    readonly source?: ErrorSource;
  },
): asserts basis is "asFed" | "DM" {
  if (basis === undefined || !SUPPORTED_BASES.has(basis)) {
    throw new FormulationError(
      fatalError(
        FormulationErrorCode.UNSUPPORTED_MEASUREMENT_BASIS,
        `Unsupported or missing measurement basis: ${String(basis)}`,
        {
          feedId: options?.feedId,
          fieldPath: options?.fieldPath,
          source: options?.source,
        },
      ),
    );
  }
}

// -----------------------------------------------------------------------------
// DFI bounds guard.
// -----------------------------------------------------------------------------

/** Assert DFI lower bound <= upper bound, both finite and non-negative. */
export function assertDfiBounds(
  lower: number,
  upper: number,
  options?: {
    readonly animalId?: string;
    readonly fieldPath?: string;
    readonly source?: ErrorSource;
  },
): void {
  assertFiniteNumber(lower, options);
  assertFiniteNumber(upper, options);
  assertNonNegative(lower, options);
  assertNonNegative(upper, options);
  if (lower > upper) {
    throw new FormulationError(
      fatalError(
        FormulationErrorCode.DFI_LOWER_GT_UPPER,
        `DFI lower bound ${lower} exceeds upper bound ${upper}`,
        {
          animalId: options?.animalId,
          fieldPath: options?.fieldPath,
          source: options?.source,
        },
      ),
    );
  }
}
