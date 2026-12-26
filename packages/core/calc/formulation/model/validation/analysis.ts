import type { DecisionVariable } from "../../decisionVariables";
import type { DailyFeedIntakeConstraint } from "../../dfiConstraint";
import type { NutrientConstraint } from "../../nutrientConstraints";
import type { LinearObjective, FormulationModel } from "../types";
import {
  rationalAdd,
  rationalDivide,
  rationalFromNumber,
  rationalIsNegative,
  rationalIsPositive,
  rationalIsZero,
  rationalGreaterThan,
  rationalLessThan,
  rationalMultiply,
  rationalZero,
  type Rational,
} from "./rational";
import type { PreSolveAnalysis, PreSolveObjectiveAnalysis } from "./types";

interface AnalysisVariable {
  readonly variableId: string;
  readonly lower: Rational;
  readonly upper: Rational | null;
}

interface AnalysisTerm {
  readonly variableIndex: number;
  readonly coefficient: Rational;
}

interface AnalysisConstraint {
  readonly id: string;
  readonly terms: readonly AnalysisTerm[];
  readonly lower: Rational | null;
  readonly upper: Rational | null;
}

interface AnalysisInput {
  readonly variables: readonly AnalysisVariable[];
  readonly constraints: readonly AnalysisConstraint[];
  readonly objective: LinearObjective;
}

interface TightenedBounds {
  readonly lowers: readonly Rational[];
  readonly uppers: readonly (Rational | null)[];
  readonly converged: boolean;
}

interface ConstraintRange {
  readonly min: Rational;
  readonly max: Rational | null;
  readonly supported: boolean;
}

export function unknownAnalysis(notes: readonly string[]): PreSolveAnalysis {
  return {
    feasibility: "unknown",
    objective: {
      status: "unknown",
      unboundedSides: [],
      boundedForDirection: "unknown",
    },
    regionBounded: "unknown",
    method: "exact-rational-interval-arithmetic",
    notes,
  };
}

function buildAnalysisInput(model: FormulationModel): AnalysisInput | null {
  const variables: AnalysisVariable[] = [];
  for (const variable of model.variables) {
    const lower = rationalFromNumber(variable.lowerBound);
    if (lower === null) return null;
    if (variable.upperBound === null) {
      variables.push({ variableId: variable.variableId, lower, upper: null });
      continue;
    }
    const upper = rationalFromNumber(variable.upperBound);
    if (upper === null) return null;
    variables.push({ variableId: variable.variableId, lower, upper });
  }

  const variableIndexes = new Map(
    variables.map((variable, index) => [variable.variableId, index] as const),
  );

  const constraints: AnalysisConstraint[] = [];
  for (const constraint of model.constraints) {
    const terms: AnalysisTerm[] = [];
    for (const term of constraint.terms) {
      const index = variableIndexes.get(term.variableId);
      const coefficient = rationalFromNumber(term.coefficient);
      if (index === undefined || coefficient === null) return null;
      terms.push({ variableIndex: index, coefficient });
    }

    if (constraint.kind === "daily-feed-intake") {
      const dfi = constraint as DailyFeedIntakeConstraint;
      const lower = rationalFromNumber(dfi.lowerBound);
      const upper = rationalFromNumber(dfi.upperBound);
      if (lower === null && upper === null) return null;
      constraints.push({
        id: dfi.id,
        terms,
        lower,
        upper,
      });
      continue;
    }

    const nutrient = constraint as NutrientConstraint;
    const lower =
      nutrient.bounds.lower === null
        ? null
        : rationalFromNumber(nutrient.bounds.lower);
    const upper =
      nutrient.bounds.upper === null
        ? null
        : rationalFromNumber(nutrient.bounds.upper);
    if (
      (nutrient.bounds.lower !== null && lower === null) ||
      (nutrient.bounds.upper !== null && upper === null)
    ) {
      return null;
    }
    constraints.push({ id: nutrient.id, terms, lower, upper });
  }

  return { variables, constraints, objective: model.objective };
}

function tightenBounds(
  variables: readonly AnalysisVariable[],
  constraints: readonly AnalysisConstraint[],
): TightenedBounds {
  const lowers = variables.map((variable) => variable.lower);
  const uppers = variables.map((variable) => variable.upper);
  const maxIterations = Math.max(
    100,
    variables.length * Math.max(1, constraints.length) * 4,
  );
  let converged = false;

  for (let iteration = 0; iteration < maxIterations; iteration += 1) {
    let changed = false;

    for (const constraint of constraints) {
      for (const term of constraint.terms) {
        const coefficient = term.coefficient;
        if (rationalIsZero(coefficient)) continue;
        if (rationalIsNegative(coefficient)) {
          continue;
        }
        if (constraint.upper === null) continue;

        const candidate = rationalDivide(constraint.upper, coefficient);
        if (candidate === null) continue;
        const current = uppers[term.variableIndex];
        if (
          current === undefined ||
          current === null ||
          rationalLessThan(candidate, current)
        ) {
          uppers[term.variableIndex] = candidate;
          changed = true;
        }
      }
    }

    if (!changed) {
      converged = true;
      break;
    }
  }

  return { lowers, uppers, converged };
}

function constraintRange(
  constraint: AnalysisConstraint,
  bounds: TightenedBounds,
): ConstraintRange {
  let min = rationalZero();
  let max = rationalZero();
  let supported = true;
  let unboundedAbove = false;

  for (const term of constraint.terms) {
    const coefficient = term.coefficient;
    if (rationalIsZero(coefficient)) continue;
    if (rationalIsNegative(coefficient)) {
      supported = false;
      continue;
    }

    const lower = bounds.lowers[term.variableIndex];
    if (lower === undefined) {
      supported = false;
      continue;
    }
    min = rationalAdd(min, rationalMultiply(coefficient, lower));

    const upper = bounds.uppers[term.variableIndex];
    if (upper === undefined) {
      supported = false;
      continue;
    }
    if (upper === null) {
      if (rationalIsPositive(coefficient)) unboundedAbove = true;
    } else {
      max = rationalAdd(max, rationalMultiply(coefficient, upper));
    }
  }

  return { min, max: unboundedAbove ? null : max, supported };
}

interface FeasibilityAnalysis {
  readonly status: "proven-infeasible" | "unknown";
  readonly notes: readonly string[];
}

function analyzeFeasibility(
  constraints: readonly AnalysisConstraint[],
  bounds: TightenedBounds,
): FeasibilityAnalysis {
  const notes: string[] = [];

  for (let index = 0; index < bounds.lowers.length; index += 1) {
    const lower = bounds.lowers[index];
    const upper = bounds.uppers[index];
    if (
      lower !== undefined &&
      upper !== undefined &&
      upper !== null &&
      rationalGreaterThan(lower, upper)
    ) {
      return {
        status: "proven-infeasible",
        notes: [
          `Variable "${index}" has a lower bound greater than its tightened upper bound.`,
        ],
      };
    }
  }

  for (const constraint of constraints) {
    const range = constraintRange(constraint, bounds);
    if (!range.supported) {
      notes.push(
        `Constraint "${constraint.id}" contains an unsupported coefficient sign; feasibility is unknown.`,
      );
      continue;
    }
    if (
      constraint.upper !== null &&
      rationalGreaterThan(range.min, constraint.upper)
    ) {
      return {
        status: "proven-infeasible",
        notes: [
          `Constraint "${constraint.id}" has a minimum possible expression greater than its upper bound.`,
        ],
      };
    }
    if (
      constraint.lower !== null &&
      range.max !== null &&
      rationalLessThan(range.max, constraint.lower)
    ) {
      return {
        status: "proven-infeasible",
        notes: [
          `Constraint "${constraint.id}" has a maximum possible expression less than its lower bound.`,
        ],
      };
    }
  }

  if (!bounds.converged) {
    notes.push(
      "Bound tightening did not converge; feasibility is unknown, not proven feasible.",
    );
  } else {
    notes.push(
      "No contradiction was proven; feasibility is unknown, not proven feasible.",
    );
  }

  return { status: "unknown", notes };
}

function analyzeObjective(
  objective: LinearObjective,
  variables: readonly AnalysisVariable[],
  bounds: TightenedBounds,
): PreSolveObjectiveAnalysis {
  const notes: string[] = [];
  const indexes = new Map(
    variables.map((variable, index) => [variable.variableId, index] as const),
  );

  if (objective.policy === "feasibility") {
    if (objective.terms.length === 0) {
      return {
        status: "bounded",
        unboundedSides: [],
        boundedForDirection: true,
      };
    }
    notes.push(
      "A feasibility-only objective contains terms; boundedness is unknown.",
    );
    return {
      status: "unknown",
      unboundedSides: [],
      boundedForDirection: "unknown",
    };
  }

  const sides = new Set<"below" | "above">();
  let possiblyUnbounded = false;
  let hasNonzeroTerm = false;

  for (const term of objective.terms) {
    const index = indexes.get(term.variableId);
    const coefficient = rationalFromNumber(term.coefficient);
    if (index === undefined || coefficient === null) {
      notes.push(
        "An objective term references an unknown variable or a non-finite coefficient; boundedness is unknown.",
      );
      return {
        status: "unknown",
        unboundedSides: [],
        boundedForDirection: "unknown",
      };
    }
    if (rationalIsZero(coefficient)) continue;
    hasNonzeroTerm = true;

    const upper = bounds.uppers[index];
    if (upper === null) {
      if (bounds.converged) {
        sides.add(rationalIsPositive(coefficient) ? "above" : "below");
      } else {
        possiblyUnbounded = true;
      }
    }
  }

  if (!hasNonzeroTerm) {
    return {
      status: "bounded",
      unboundedSides: [],
      boundedForDirection: true,
      notes: [
        "The objective has no nonzero terms; it is constant and bounded.",
      ],
    };
  }

  if (sides.size > 0) {
    const problematic = objective.direction === "minimize" ? "below" : "above";
    const unboundedSide = sides.has(problematic)
      ? problematic
      : sides.values().next().value;
    const sideList = [...sides];
    return {
      status: "unbounded",
      unboundedSides: sideList,
      unboundedSide,
      boundedForDirection: sides.has(problematic) ? false : true,
      notes: [
        `The objective is unbounded ${sideList
          .map((side) => (side === "below" ? "below" : "above"))
          .join(" and ")}; this does not by itself fail validation.`,
      ],
    };
  }

  if (possiblyUnbounded) {
    notes.push(
      "Bound tightening did not converge and an objective variable has an unbounded upper bound; boundedness is unknown.",
    );
    return {
      status: "unknown",
      unboundedSides: [],
      boundedForDirection: "unknown",
    };
  }

  return {
    status: "bounded",
    unboundedSides: [],
    boundedForDirection: true,
    notes: ["The objective is bounded over the tightened variable bounds."],
  };
}

export function analyzeFormulationModel(
  model: FormulationModel,
): PreSolveAnalysis {
  const input = buildAnalysisInput(model);
  if (input === null) {
    return unknownAnalysis([
      "Model data could not be represented in exact rational arithmetic.",
    ]);
  }

  const bounds = tightenBounds(input.variables, input.constraints);
  const feasibility = analyzeFeasibility(input.constraints, bounds);
  const objective = analyzeObjective(input.objective, input.variables, bounds);
  const regionBounded: boolean | "unknown" = bounds.converged
    ? bounds.uppers.every((upper) => upper !== null)
    : "unknown";

  const notes = [
    ...feasibility.notes,
    ...(objective.notes ?? []),
    bounds.converged
      ? "Bound tightening used constraint upper bounds with non-negative coefficients."
      : "Bound tightening was incomplete; analysis results may be unknown.",
  ];

  return {
    feasibility: feasibility.status,
    objective,
    regionBounded,
    method: "exact-rational-interval-arithmetic",
    notes,
  };
}
