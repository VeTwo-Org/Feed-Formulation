//==========================================================================================//
//  Formulation Domain — Phase 14 Result Reconstruction Contracts                            //
//  Contracts only: no calculation, no solver, no mutation, no presentation.                  //
//==========================================================================================//

import type { FormulationErrorEntry, FormulationErrorCode } from "../errors";
import type { FormulationRequest } from "../requestAssembly";
import type { FormulationModel } from "../model/types";
import type { Missing, NormalizedFormulationInput, Present } from "../types";
import type { SolverOutcome, SolverResult } from "../solver/types";

export type OutputBasis = "kgAsFedPerDay" | "kgDMPerDay";

export type ReconstructionStatus =
  | "accepted"
  | "rejected_invalid_input"
  | "rejected_policy_violation"
  | "unavailable_non_eligible_result"
  | "inconclusive_missing_verification";

export type VerificationCheckStatus =
  "verified" | "failed" | "inconclusive" | "notApplicable";

export interface NumericalVerificationPolicy {
  /** Stable caller-supplied policy identifier. */
  readonly id: string;
  /** Human-readable provenance/source for the policy. */
  readonly source: string;
  /** Absolute tolerance for variable bounds and primal values. */
  readonly variableTolerance: number;
  /** Absolute tolerance for constraint activity and bounds. */
  readonly constraintTolerance: number;
  /** Absolute tolerance for the reconstructed objective versus the solver. */
  readonly objectiveTolerance: number;
}

export interface ReconstructionContext {
  /** Validated pre-solve model. If omitted, `result.model` may be used as the sole model. */
  readonly model?: FormulationModel;
  /** Optional explicit content fingerprint for the pre-solve model. */
  readonly expectedModelFingerprint?: string;
  /** Phase 04 request supplying selected-item ids, feed identity, and dry matter. */
  readonly request?: FormulationRequest;
  /** Optional Phase 06 normalized pipeline snapshot for coefficient/bound cross-checks. */
  readonly normalized?: NormalizedFormulationInput;
  /** Output reporting basis. Defaults to the model's canonical basis. */
  readonly outputBasis?: OutputBasis;
  /** Required for acceptance. Omit/null to test missing-policy behavior. */
  readonly numericalPolicy?: NumericalVerificationPolicy | null;
  /** Explicitly approve reusing Phase 13 accepted tolerances as the reconstruction policy. */
  readonly allowSolverToleranceReuse?: boolean;
}

export interface ReconstructionIngredientProvenance {
  readonly variableId: string;
  readonly selectedItemId: string;
  readonly sourceFeedId: string;
  /** Zero-based model variable order. */
  readonly modelIndex: number;
  readonly solverValue: number;
  readonly asFedQuantity: Present<number> | Missing;
  readonly dmQuantity: Present<number> | Missing;
  readonly dmSource?: string;
  readonly costContract?: string;
}

export interface ReconstructedIngredient {
  readonly variableId: string;
  readonly selectedItemId: string;
  readonly sourceFeedId: string;
  readonly feedId?: string;
  readonly displayName?: string;
  /** Quantity in the requested output basis (kg/day). */
  readonly quantity: number;
  readonly quantityUnit: "kg/day";
  readonly quantityBasis: OutputBasis;
  readonly asFedQuantity: Present<number> | Missing;
  readonly dmQuantity: Present<number> | Missing;
  /** CP contribution in g/day, from model constraint coefficients. */
  readonly cpContribution: number;
  /** DE contribution in Mcal/day, from model constraint coefficients. */
  readonly deContribution: number;
  /** Cost contribution in the objective currency, when the objective is cost. */
  readonly costContribution: Present<number> | Missing;
  readonly provenance: ReconstructionIngredientProvenance;
}

export interface ReconstructedDfi {
  /** Original DFI lower bound (kg/day as-fed). */
  readonly lower: number;
  /** Original DFI upper bound (kg/day as-fed). */
  readonly upper: number;
  /** Reconstructed DFI activity in kg/day as-fed. */
  readonly actual: number;
  readonly unit: "kg/day";
  readonly basis: "kgAsFedPerDay";
  readonly residualLower: number | null;
  readonly residualUpper: number | null;
  readonly verification: VerificationCheckStatus;
}

export interface ReconstructedTotals {
  /** Total quantity in the requested output basis. */
  readonly quantity: Present<number>;
  readonly quantityUnit: "kg/day";
  readonly quantityBasis: OutputBasis;
  readonly asFedQuantity: Present<number> | Missing;
  readonly dmQuantity: Present<number> | Missing;
  readonly cp: Present<number>;
  readonly de: Present<number>;
  readonly dfi: ReconstructedDfi;
  readonly cost: Present<number> | Missing;
  readonly costCurrency?: string;
  readonly costQuantityBasis?: OutputBasis;
}

export interface ReconstructedObjective {
  readonly policy: "feasibility" | "cost";
  readonly direction: "minimize" | "maximize";
  readonly unit: string;
  readonly solverReportedValue: number | null;
  readonly reconstructedValue: number | null;
  readonly difference: number | null;
  readonly verification: VerificationCheckStatus;
  readonly approvalSource?: string;
  readonly costCurrency?: string;
  readonly costQuantityBasis?: OutputBasis;
}

export interface ReconstructionResidual {
  readonly check: string;
  readonly variableId?: string;
  readonly constraintId?: string;
  readonly expected?: unknown;
  readonly actual?: unknown;
  readonly tolerance?: number;
  readonly absoluteDifference?: number;
  readonly status: VerificationCheckStatus;
}

export interface ReconstructionVerification {
  readonly status: "verified" | "failed" | "inconclusive";
  readonly checks: {
    readonly modelIdentity: VerificationCheckStatus;
    readonly resultEligibility: VerificationCheckStatus;
    readonly mapping: VerificationCheckStatus;
    readonly numericValidity: VerificationCheckStatus;
    readonly variableBounds: VerificationCheckStatus;
    readonly constraints: VerificationCheckStatus;
    readonly objective: VerificationCheckStatus;
    readonly dmConversion: VerificationCheckStatus;
    readonly cost: VerificationCheckStatus;
  };
  readonly policy?: NumericalVerificationPolicy;
  readonly residuals: readonly ReconstructionResidual[];
  readonly notes?: readonly string[];
}

export interface ReconstructionResult {
  readonly status: ReconstructionStatus;
  readonly modelFingerprint?: string;
  readonly modelIdentity: "verified" | "unavailable";
  readonly solverOutcome: SolverOutcome;
  /** Always null unless status is accepted. */
  readonly ingredients: readonly ReconstructedIngredient[] | null;
  /** Always null unless status is accepted. */
  readonly totals: ReconstructedTotals | null;
  /** Always null unless status is accepted. */
  readonly objective: ReconstructedObjective | null;
  readonly verification: ReconstructionVerification | null;
  readonly diagnostics: readonly FormulationErrorEntry[];
  readonly warnings: readonly FormulationErrorEntry[];
}

export type {
  FormulationErrorEntry,
  FormulationErrorCode,
  Missing,
  Present,
  SolverResult,
  SolverOutcome,
};
