//==========================================================================================//
//  Formulation Domain — Phase 10 CP/DE Requirement Bound Mapping                             //
//  Pure, read-only mapping from an approved Requirement<number> to explicit bounds.           //
//  No tolerance, clamping, reversal, target conversion, or unit conversion.                  //
//==========================================================================================//

import type { FormulationErrorEntry } from "../errors";
import { fatalError } from "../errors";
import type { NutrientId } from "../coefficients";
import type { Missing, Requirement, RequirementSemantics } from "../types";
import type {
  NutrientConstraintBounds,
  NutrientConstraintSemantics,
  NutrientConstraintNutrient,
} from "./types";

// -----------------------------------------------------------------------------
// Result
// -----------------------------------------------------------------------------

export interface BoundMappingResult {
  readonly ok: boolean;
  readonly bounds: NutrientConstraintBounds | null;
  readonly diagnostics: readonly FormulationErrorEntry[];
}

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const DAILY_UNIT_BY_NUTRIENT: Readonly<
  Record<NutrientConstraintNutrient, string>
> = Object.freeze({
  cp: "g/day",
  de: "Mcal/day",
});

const UNSUPPORTED_SEMANTICS: ReadonlySet<string> = new Set([
  "range",
  "target",
  "equality",
]);

function isMissing(value: unknown): value is Missing {
  return (
    value !== null &&
    typeof value === "object" &&
    (value as Missing).kind === "missing"
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function requireString(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

// -----------------------------------------------------------------------------
// Public mapping
// -----------------------------------------------------------------------------

/**
 * Map one approved CP/DE requirement to explicit logical bounds.
 *
 * Supported semantics:
 * - minimum: lower = value, upper = unbounded (null)
 * - maximum: lower = unbounded (null), upper = value
 *
 * `range`, `target`, and equality-like semantics are rejected: the approved
 * Requirement<number> contract carries a single value and no upper/lower pair,
 * so either bound would have to be invented. Real horse requirements are
 * minimum daily totals; maximum is supported for explicit synthetic inputs.
 */
export function mapRequirementToBounds(
  requirement: Requirement<number> | Missing | null | undefined,
  nutrient: NutrientConstraintNutrient,
  context: {
    readonly fieldPath: string;
    readonly animalId?: string;
    readonly feedId?: string;
  },
): BoundMappingResult {
  const entries: FormulationErrorEntry[] = [];
  const expectedUnit = DAILY_UNIT_BY_NUTRIENT[nutrient];
  const label = nutrient.toUpperCase();

  if (
    requirement === undefined ||
    requirement === null ||
    isMissing(requirement)
  ) {
    entries.push(
      fatalError(
        nutrient === "cp" ? "MISSING_CP_REQUIREMENT" : "MISSING_DE_REQUIREMENT",
        `${label} requirement is missing; it is not zero-filled.`,
        {
          fieldPath: context.fieldPath,
          animalId: context.animalId,
          feedId: context.feedId,
        },
      ),
    );
    return { ok: false, bounds: null, diagnostics: entries };
  }

  if (!isRecord(requirement)) {
    entries.push(
      fatalError(
        "INVALID_REQUEST_STRUCTURE",
        `${label} requirement must be a requirement object or the missing sentinel.`,
        { fieldPath: context.fieldPath },
      ),
    );
    return { ok: false, bounds: null, diagnostics: entries };
  }

  const semantics = requirement.semantics as RequirementSemantics;
  if (semantics !== "minimum" && semantics !== "maximum") {
    const code = UNSUPPORTED_SEMANTICS.has(semantics)
      ? "UNSUPPORTED_REQUIREMENT_SEMANTICS"
      : "UNKNOWN_REQUIREMENT_SEMANTICS";
    entries.push(
      fatalError(
        code,
        `${label} requirement semantics "${String(semantics)}" is not supported for formulation constraints. The approved Requirement<number> contract carries a single value and cannot represent a bound pair or a target; refusing to guess.`,
        {
          fieldPath: `${context.fieldPath}.semantics`,
          source: { value: semantics },
        },
      ),
    );
    return { ok: false, bounds: null, diagnostics: entries };
  }

  const value = requirement.value;
  if (typeof value !== "number" || !Number.isFinite(value)) {
    entries.push(
      fatalError(
        "NON_FINITE_NUMERIC_VALUE",
        `${label} requirement value must be a finite number; received ${JSON.stringify(value)}.`,
        { fieldPath: `${context.fieldPath}.value`, source: { value } },
      ),
    );
    return { ok: false, bounds: null, diagnostics: entries };
  }
  if (value < 0) {
    entries.push(
      fatalError(
        "NEGATIVE_QUANTITY_OR_ANALYSIS",
        `${label} requirement value must be non-negative; received ${value}.`,
        { fieldPath: `${context.fieldPath}.value`, source: { value } },
      ),
    );
    return { ok: false, bounds: null, diagnostics: entries };
  }

  const unit = requirement.unit;
  if (!requireString(unit)) {
    entries.push(
      fatalError(
        "INVALID_REQUEST_STRUCTURE",
        `${label} requirement unit is missing or blank.`,
        { fieldPath: `${context.fieldPath}.unit` },
      ),
    );
    return { ok: false, bounds: null, diagnostics: entries };
  }

  const hasDailyDimension = unit.includes("/day");
  if (!hasDailyDimension) {
    const concentration = unit.includes("/kg");
    entries.push(
      fatalError(
        "UNRESOLVED_REQUIREMENT_TIME_BASIS",
        `${label} requirement unit "${unit}" is not a daily total${
          concentration
            ? " (it is a concentration); refusing to treat it as a daily requirement."
            : " and its time dimension is unresolved."
        } Expected "${expectedUnit}".`,
        {
          fieldPath: `${context.fieldPath}.unit`,
          source: { value: unit },
        },
      ),
    );
    return { ok: false, bounds: null, diagnostics: entries };
  }

  if (unit !== expectedUnit) {
    entries.push(
      fatalError(
        "INCOMPATIBLE_UNIT_CONVERSION",
        `${label} requirement unit "${unit}" is not compatible with the ${expectedUnit} expression; no unit conversion is performed here. Expected "${expectedUnit}".`,
        {
          fieldPath: `${context.fieldPath}.unit`,
          source: { value: unit },
        },
      ),
    );
    return { ok: false, bounds: null, diagnostics: entries };
  }

  if (requirement.basis !== undefined && requirement.basis !== "asFed") {
    entries.push(
      fatalError(
        "UNRESOLVED_MEASUREMENT_BASIS",
        `${label} daily-total requirement basis must be "asFed" or undefined; received "${requirement.basis}".`,
        {
          fieldPath: `${context.fieldPath}.basis`,
          source: { value: requirement.basis },
        },
      ),
    );
    return { ok: false, bounds: null, diagnostics: entries };
  }

  const bounds: NutrientConstraintBounds =
    semantics === "minimum"
      ? {
          lower: value,
          upper: null,
          lowerInclusive: true,
          upperInclusive: true,
          semantics: "minimum",
        }
      : {
          lower: null,
          upper: value,
          lowerInclusive: true,
          upperInclusive: true,
          semantics: "maximum",
        };

  return { ok: true, bounds, diagnostics: [] };
}

// -----------------------------------------------------------------------------
// Internal convenience
// -----------------------------------------------------------------------------

export function isSupportedSemantics(
  semantics: RequirementSemantics,
): semantics is NutrientConstraintSemantics {
  return semantics === "minimum" || semantics === "maximum";
}

export function unsupportedSemanticsCode(
  semantics: RequirementSemantics,
): "UNSUPPORTED_REQUIREMENT_SEMANTICS" | "UNKNOWN_REQUIREMENT_SEMANTICS" {
  return UNSUPPORTED_SEMANTICS.has(semantics)
    ? "UNSUPPORTED_REQUIREMENT_SEMANTICS"
    : "UNKNOWN_REQUIREMENT_SEMANTICS";
}
