//==========================================================================================//
//  Formulation Domain — Phase 12 Pre-Solve Validation Types                            //
//  Result contracts only: no calculation, no solver, no mutation, no presentation.     //
//==========================================================================================//

import type { FormulationErrorEntry } from "../../errors";
import type { FormulationModel } from "../types";

/** Feasibility is only ever proven-infeasible or unknown; never proven-feasible. */
export type PreSolveFeasibility = "proven-infeasible" | "unknown";

export interface PreSolveObjectiveAnalysis {
  readonly status: "bounded" | "unbounded" | "unknown";
  readonly unboundedSides: readonly ("below" | "above")[];
  /** Primary unbounded side, or the side problematic for the objective direction. */
  readonly unboundedSide?: "below" | "above";
  /**
   * Whether the objective is bounded in the optimization direction. An objective
   * unbounded only in the non-problematic direction can still be bounded for
   * minimization or maximization.
   */
  readonly boundedForDirection: boolean | "unknown";
  readonly notes?: readonly string[];
}

export interface PreSolveAnalysis {
  readonly feasibility: PreSolveFeasibility;
  readonly objective: PreSolveObjectiveAnalysis;
  /** Whether the variable region is bounded after safe bound tightening. */
  readonly regionBounded: boolean | "unknown";
  readonly method: "exact-rational-interval-arithmetic";
  readonly notes: readonly string[];
}

export interface PreSolveValidationSuccess {
  readonly ok: true;
  /** Structural/contract validity only; not a feasibility claim. */
  readonly valid: true;
  readonly model: FormulationModel;
  readonly diagnostics: readonly FormulationErrorEntry[];
  readonly blocking: readonly [];
  readonly warnings: readonly FormulationErrorEntry[];
  readonly analysis: PreSolveAnalysis;
}

export interface PreSolveValidationFailure {
  readonly ok: false;
  readonly valid: false;
  readonly model: null;
  readonly diagnostics: readonly FormulationErrorEntry[];
  readonly blocking: readonly FormulationErrorEntry[];
  readonly warnings: readonly FormulationErrorEntry[];
  readonly analysis: PreSolveAnalysis;
}

export type PreSolveValidationResult =
  PreSolveValidationSuccess | PreSolveValidationFailure;
