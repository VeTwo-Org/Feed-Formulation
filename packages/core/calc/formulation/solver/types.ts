//==========================================================================================//
//  Formulation Domain — Phase 13 HiGHS Solver Adapter Types                              //
//  Result contracts only: no calculation, no solver execution, no mutation.               //
//==========================================================================================//

import type { FormulationErrorEntry } from "../errors";
import type { FormulationModel } from "../model/types";
import type { PreSolveValidationResult } from "../model/validation/types";

/** Optional execution settings. Every value is explicit; no defaults are applied. */
export interface SolveFormulationModelOptions {
  /** HiGHS `time_limit` in seconds. Omit for no explicit limit. */
  readonly timeLimitSeconds?: number;
}

/** Neutral, solver-independent model representation produced by the adapter. */
export interface SolverInput {
  readonly variables: ReadonlyArray<{
    readonly variableId: string;
    readonly lowerBound: number;
    readonly upperBound: number | null;
  }>;
  readonly constraints: ReadonlyArray<{
    readonly constraintId: string;
    readonly lowerBound: number | null;
    readonly upperBound: number | null;
    readonly terms: ReadonlyArray<{
      readonly variableIndex: number;
      readonly coefficient: number;
    }>;
  }>;
  readonly objective: {
    readonly direction: "minimize" | "maximize";
    readonly terms: ReadonlyArray<{
      readonly variableIndex: number;
      readonly coefficient: number;
    }>;
  };
}

/** Neutral terminal states reported by a backend before adapter-specific mapping. */
export type SolverBackendStatus =
  | "optimal"
  | "infeasible"
  | "unbounded"
  | "infeasibleOrUnbounded"
  | "boundReached"
  | "targetReached"
  | "timeLimit"
  | "iterationLimit"
  | "solutionCountLimit"
  | "interrupted"
  | "unknown"
  | "notSet"
  | "empty"
  | "loadError"
  | "modelError"
  | "presolveError"
  | "solveError"
  | "postsolveError"
  | "error";

export interface BackendTolerances {
  readonly primalFeasibility: number;
  readonly dualFeasibility: number;
}

export interface SolverBackendResult {
  readonly status: SolverBackendStatus;
  readonly objectiveValue: number | null;
  readonly variableValues?: readonly number[];
  readonly primalAvailable: boolean;
  readonly tolerances: BackendTolerances;
  readonly backendVersion?: string;
  readonly message?: string;
}

export interface SolverBackend {
  readonly id: string;
  readonly version: string;
  solve(
    input: SolverInput,
    options: SolveFormulationModelOptions,
  ): Promise<SolverBackendResult>;
}

/** Normalized adapter outcome. `ok` is true only for an accepted optimal solution. */
export type SolverOutcome =
  | "optimal"
  | "infeasible"
  | "unbounded"
  | "infeasibleOrUnbounded"
  | "limitReached"
  | "interrupted"
  | "unknown"
  | "verificationFailed"
  | "gateFailed"
  | "translationFailed"
  | "backendUnavailable"
  | "malformedResult"
  | "error";

/** Stage that produced a non-optimal/non-success result, when applicable. */
export type SolverFailureStage =
  | "options"
  | "gate"
  | "translation"
  | "backend"
  | "result"
  | "verification"
  | null;

export interface SolverCandidateSolution {
  readonly status: "candidate";
  readonly variableValues: Readonly<Record<string, number>>;
  readonly objectiveValue: number;
}

export interface SolutionVerificationTolerances {
  readonly primalFeasibility: number;
  readonly dualFeasibility: number;
  readonly objectiveRecompute: number;
}

export interface SolutionVerification {
  readonly feasible: true;
  readonly variableCount: number;
  readonly constraintCount: number;
  readonly objectiveRecomputed: number;
  readonly objectiveReported: number;
  readonly bounds: "verified";
  readonly constraints: "verified";
  readonly tolerances: SolutionVerificationTolerances;
}

export interface SolverAcceptedSolution {
  readonly status: "accepted";
  readonly variableValues: Readonly<Record<string, number>>;
  readonly objectiveValue: number;
  readonly verification: SolutionVerification;
}

export interface SolverResult {
  /** True only when `outcome` is `optimal` and `accepted` is present. */
  readonly ok: boolean;
  readonly outcome: SolverOutcome;
  /** Unverified primal, when the backend supplied one and it can be mapped safely. */
  readonly candidate: SolverCandidateSolution | null;
  /** Present only for an optimal solution that passed verification. */
  readonly accepted: SolverAcceptedSolution | null;
  /** Deep-frozen validated snapshot when validation passed; otherwise null. */
  readonly model: FormulationModel | null;
  /** Internal Phase 12 validation result, including gate diagnostics. */
  readonly validation: PreSolveValidationResult | null;
  readonly diagnostics: readonly FormulationErrorEntry[];
  readonly backend: { readonly id: string; readonly version: string } | null;
  readonly options: { readonly timeLimitSeconds: number | null };
  readonly failureStage: SolverFailureStage;
}
