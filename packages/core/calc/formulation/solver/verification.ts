//==========================================================================================//
//  Formulation Domain — Phase 13 Solution Verification                                   //
//  Verifies an extracted primal against the translated model using the solver's own   //
//  tolerances. No relaxation, no retry, and no acceptance without a full check.        //
//==========================================================================================//

import type {
  BackendTolerances,
  SolutionVerification,
  SolverInput,
} from "./types";

export interface SolutionVerificationFailure {
  readonly ok: false;
  readonly code: "SOLVER_VERIFICATION_FAILED";
  readonly fieldPath: string;
  readonly variableId?: string;
  readonly constraintId?: string;
  readonly expected: number;
  readonly actual: number;
  readonly tolerance: number;
}

export type SolutionVerificationResult =
  | { readonly ok: true; readonly verification: SolutionVerification }
  | SolutionVerificationFailure;

function fail(
  fieldPath: string,
  expected: number,
  actual: number,
  tolerance: number,
  variableId?: string,
  constraintId?: string,
): SolutionVerificationFailure {
  return {
    ok: false,
    code: "SOLVER_VERIFICATION_FAILED",
    fieldPath,
    expected,
    actual,
    tolerance,
    ...(variableId !== undefined ? { variableId } : {}),
    ...(constraintId !== undefined ? { constraintId } : {}),
  };
}

function objectiveRecomputeTolerance(
  reported: number,
  recomputed: number,
  termCount: number,
): number {
  const scale = Math.max(1, Math.abs(reported), Math.abs(recomputed));
  return Math.max(
    Number.EPSILON,
    Number.EPSILON * Math.max(64, termCount + 2) * scale,
  );
}

function computeObjective(
  input: SolverInput,
  values: Readonly<Record<string, number>>,
): number {
  let total = 0;
  for (const term of input.objective.terms) {
    const variable = input.variables[term.variableIndex]!;
    total += term.coefficient * values[variable.variableId]!;
  }
  return total;
}

export function verifySolution(
  input: SolverInput,
  values: Readonly<Record<string, number>>,
  objectiveValue: number,
  tolerances: BackendTolerances,
): SolutionVerificationResult {
  if (
    !Number.isFinite(tolerances.primalFeasibility) ||
    tolerances.primalFeasibility < 0 ||
    !Number.isFinite(tolerances.dualFeasibility) ||
    tolerances.dualFeasibility < 0
  ) {
    return fail("tolerances", Number.NaN, Number.NaN, 0);
  }

  for (const variable of input.variables) {
    const value = values[variable.variableId];
    if (value === undefined || !Number.isFinite(value)) {
      return fail(
        `variables[${input.variables.indexOf(variable)}].value`,
        Number.NaN,
        Number.NaN,
        tolerances.primalFeasibility,
        variable.variableId,
      );
    }
    if (value < variable.lowerBound - tolerances.primalFeasibility) {
      return fail(
        `variables[${input.variables.indexOf(variable)}].lowerBound`,
        variable.lowerBound,
        value,
        tolerances.primalFeasibility,
        variable.variableId,
      );
    }
    if (
      variable.upperBound !== null &&
      value > variable.upperBound + tolerances.primalFeasibility
    ) {
      return fail(
        `variables[${input.variables.indexOf(variable)}].upperBound`,
        variable.upperBound,
        value,
        tolerances.primalFeasibility,
        variable.variableId,
      );
    }
  }

  for (const constraint of input.constraints) {
    let activity = 0;
    for (const term of constraint.terms) {
      const variable = input.variables[term.variableIndex]!;
      activity += term.coefficient * values[variable.variableId]!;
    }
    if (
      constraint.lowerBound !== null &&
      activity < constraint.lowerBound - tolerances.primalFeasibility
    ) {
      return fail(
        `constraints[${input.constraints.indexOf(constraint)}].lowerBound`,
        constraint.lowerBound,
        activity,
        tolerances.primalFeasibility,
        undefined,
        constraint.constraintId,
      );
    }
    if (
      constraint.upperBound !== null &&
      activity > constraint.upperBound + tolerances.primalFeasibility
    ) {
      return fail(
        `constraints[${input.constraints.indexOf(constraint)}].upperBound`,
        constraint.upperBound,
        activity,
        tolerances.primalFeasibility,
        undefined,
        constraint.constraintId,
      );
    }
  }

  const recomputed = computeObjective(input, values);
  if (!Number.isFinite(recomputed)) {
    return fail(
      "objective.recomputed",
      objectiveValue,
      recomputed,
      Number.EPSILON,
    );
  }
  if (!Number.isFinite(objectiveValue)) {
    return fail(
      "objective.recomputed",
      objectiveValue,
      recomputed,
      Number.EPSILON,
    );
  }
  const tolerance = objectiveRecomputeTolerance(
    objectiveValue,
    recomputed,
    input.objective.terms.length,
  );
  if (Math.abs(recomputed - objectiveValue) > tolerance) {
    return fail("objective.recomputed", objectiveValue, recomputed, tolerance);
  }

  const verification: SolutionVerification = {
    feasible: true,
    variableCount: input.variables.length,
    constraintCount: input.constraints.length,
    objectiveRecomputed: recomputed,
    objectiveReported: objectiveValue,
    bounds: "verified",
    constraints: "verified",
    tolerances: {
      primalFeasibility: tolerances.primalFeasibility,
      dualFeasibility: tolerances.dualFeasibility,
      objectiveRecompute: tolerance,
    },
  };
  return { ok: true, verification };
}
