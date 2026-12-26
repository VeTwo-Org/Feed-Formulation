//==========================================================================================//
//  Formulation Domain — Phase 10 CP/DE Nutrient Constraint Types                            //
//  Solver-independent, deterministic constraints on the kg/day as-fed basis.                 //
//==========================================================================================//

import type {
  DecisionVariable,
  DecisionVariableGenerationResult,
} from "../decisionVariables";
import type { NutrientCoefficientGenerationResult } from "../coefficients";
import type { NormalizedFormulationInput, Requirement } from "../types";
import type { FormulationErrorEntry } from "../errors";

// -----------------------------------------------------------------------------
// Canonical nutrient/expression identity
// -----------------------------------------------------------------------------

export type NutrientConstraintNutrient = "cp" | "de";
export type NutrientConstraintSemantics = "minimum" | "maximum";
export type NutrientExpressionUnit = "g/day" | "Mcal/day";
export type NutrientCoefficientUnit = "g/kg" | "Mcal/kg";
export type NutrientConstraintQuantityBasis = "kgAsFedPerDay";

// -----------------------------------------------------------------------------
// Bound representation
//
// `null` means explicitly unbounded. It is never used for zero, a missing
// value, or a defaulted bound. Lower/upper inclusivity are explicit because
// inequality direction is part of the requirement semantics.
// -----------------------------------------------------------------------------

export interface NutrientConstraintBounds {
  readonly lower: number | null;
  readonly upper: number | null;
  readonly lowerInclusive: boolean;
  readonly upperInclusive: boolean;
  readonly semantics: NutrientConstraintSemantics;
}

// -----------------------------------------------------------------------------
// Linear terms
// -----------------------------------------------------------------------------

export interface NutrientConstraintTerm {
  readonly variableId: string;
  readonly selectedItemId: string;
  readonly sourceFeedId: string;
  readonly coefficient: number;
  readonly coefficientUnit: NutrientCoefficientUnit;
  readonly coefficientBasis: "asFed";
  readonly sourceNormalizedValue: number;
  readonly sourceNormalizedUnit: string;
  readonly sourceNormalizedBasis: "asFed";
}

// -----------------------------------------------------------------------------
// Provenance
// -----------------------------------------------------------------------------

export interface NutrientConstraintRequirementProvenance {
  readonly nutrient: NutrientConstraintNutrient;
  readonly semantics: NutrientConstraintSemantics;
  readonly value: number;
  readonly unit: string;
  readonly timeBasis: "dailyTotal";
  readonly basis: "asFed" | undefined;
  readonly source: string | undefined;
  readonly horse: NormalizedFormulationInput["horse"] | undefined;
}

export interface NutrientConstraintProvenance {
  readonly generatorVersion: "1.0";
  readonly canonicalQuantityBasis: NutrientConstraintQuantityBasis;
  readonly requirement: NutrientConstraintRequirementProvenance;
  readonly coefficientCount: number;
}

// -----------------------------------------------------------------------------
// Constraint
// -----------------------------------------------------------------------------

export interface NutrientConstraint {
  readonly id: string;
  readonly kind: "nutrient";
  readonly nutrient: NutrientConstraintNutrient;
  readonly bounds: NutrientConstraintBounds;
  readonly expressionUnit: NutrientExpressionUnit;
  readonly quantityBasis: NutrientConstraintQuantityBasis;
  readonly terms: ReadonlyArray<NutrientConstraintTerm>;
  readonly provenance: NutrientConstraintProvenance;
}

// -----------------------------------------------------------------------------
// Input
// -----------------------------------------------------------------------------

export interface NutrientConstraintGenerationInput {
  /**
   * Phase 06 normalized snapshot. Supplies the CP/DE requirements, horse
   * context, and feed identity context. It is not recalculated or mutated.
   */
  readonly normalized: NormalizedFormulationInput;
  /** Phase 07 coefficient generation result. */
  readonly coefficients: NutrientCoefficientGenerationResult;
  /** Phase 08 decision variable generation result. */
  readonly variables: DecisionVariableGenerationResult;
}

// -----------------------------------------------------------------------------
// Individual constraint result
// -----------------------------------------------------------------------------

export interface NutrientConstraintBuildMetadata {
  readonly generatorVersion: "1.0";
  readonly nutrient: NutrientConstraintNutrient;
  readonly semantics: NutrientConstraintSemantics;
  readonly lowerBound: number | null;
  readonly upperBound: number | null;
  readonly expressionUnit: NutrientExpressionUnit;
  readonly quantityBasis: NutrientConstraintQuantityBasis;
  readonly termCount: number;
  readonly coefficientCount: number;
}

export interface NutrientConstraintBuildSuccess {
  readonly ok: true;
  readonly constraint: NutrientConstraint;
  readonly diagnostics: readonly FormulationErrorEntry[];
  readonly blocking: readonly FormulationErrorEntry[];
  readonly warnings: readonly FormulationErrorEntry[];
  readonly metadata: NutrientConstraintBuildMetadata;
}

export interface NutrientConstraintBuildFailure {
  readonly ok: false;
  readonly constraint: null;
  readonly diagnostics: readonly FormulationErrorEntry[];
  readonly blocking: readonly FormulationErrorEntry[];
  readonly warnings: readonly FormulationErrorEntry[];
  readonly metadata: null;
}

export type NutrientConstraintBuildResult =
  NutrientConstraintBuildSuccess | NutrientConstraintBuildFailure;

// -----------------------------------------------------------------------------
// Aggregate result (atomic: both nutrients or neither)
// -----------------------------------------------------------------------------

export interface NutrientConstraintSetMetadata {
  readonly generatorVersion: "1.0";
  readonly quantityBasis: NutrientConstraintQuantityBasis;
  readonly constraintCount: 2;
  readonly cpTermCount: number;
  readonly deTermCount: number;
}

export interface NutrientConstraintSetSuccess {
  readonly ok: true;
  readonly constraints: {
    readonly cp: NutrientConstraint;
    readonly de: NutrientConstraint;
  };
  readonly diagnostics: readonly FormulationErrorEntry[];
  readonly blocking: readonly FormulationErrorEntry[];
  readonly warnings: readonly FormulationErrorEntry[];
  readonly metadata: NutrientConstraintSetMetadata;
}

export interface NutrientConstraintSetFailure {
  readonly ok: false;
  readonly constraints: null;
  readonly diagnostics: readonly FormulationErrorEntry[];
  readonly blocking: readonly FormulationErrorEntry[];
  readonly warnings: readonly FormulationErrorEntry[];
  readonly metadata: null;
}

export type NutrientConstraintSetResult =
  NutrientConstraintSetSuccess | NutrientConstraintSetFailure;

// Re-exported for consumers that need the aggregate requirement shape without
// importing the Phase 06 types directly.
export type NutrientConstraintRequirement = Requirement<number>;
