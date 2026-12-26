//==========================================================================================//
//  Formulation Domain — Phase 13 Solver Input Translation                                 //
//  Translates the validated Phase 11 model to a neutral solver input. No solve, no      //
//  mutation, no unit conversion, and no objective interpretation beyond explicit terms.  //
//==========================================================================================//

import type { FormulationErrorEntry } from "../errors";
import type { DailyFeedIntakeConstraint } from "../dfiConstraint";
import type { NutrientConstraint } from "../nutrientConstraints";
import type { FormulationModel } from "../model/types";
import type { SolverInput } from "./types";

export interface SolverTranslationSuccess {
  readonly ok: true;
  readonly input: SolverInput;
}

export interface SolverTranslationFailure {
  readonly ok: false;
  readonly diagnostics: readonly FormulationErrorEntry[];
}

export type SolverTranslationResult =
  SolverTranslationSuccess | SolverTranslationFailure;

class TranslationFailure extends Error {
  constructor(readonly diagnostics: readonly FormulationErrorEntry[]) {
    super(diagnostics[0]?.message ?? "Solver translation failed.");
    this.name = "TranslationFailure";
  }
}

function failure(
  fieldPath: string,
  message: string,
  expected?: unknown,
  actual?: unknown,
): never {
  throw new TranslationFailure([
    {
      code: "SOLVER_TRANSLATION_FAILED",
      severity: "fatal",
      fieldPath,
      message,
      blocksProgression: true,
      ...(expected !== undefined ? { expected } : {}),
      ...(actual !== undefined ? { actual } : {}),
    },
  ]);
}

function isBound(value: number | null): value is number | null {
  return (
    value === null || (typeof value === "number" && Number.isFinite(value))
  );
}

function isFiniteNumber(value: number): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function translateUnchecked(model: FormulationModel): SolverTranslationSuccess {
  if (model.variables.length === 0) {
    failure("variables", "The model has no decision variables.");
  }
  if (model.constraints.length === 0) {
    failure("constraints", "The model has no constraints.");
  }

  const variableIndex = new Map<string, number>();
  model.variables.forEach((variable, index) => {
    if (variableIndex.has(variable.variableId)) {
      failure(
        `variables[${index}].variableId`,
        `Duplicate variable identifier "${variable.variableId}".`,
        variable.variableId,
        [...variableIndex.keys()].find((id) => id === variable.variableId),
      );
    }
    variableIndex.set(variable.variableId, index);
  });

  const translatedVariables = model.variables.map((variable, index) => {
    if (
      variable.kind !== "feedQuantity" ||
      variable.domain !== "continuous" ||
      variable.quantityUnit !== "kg/day" ||
      variable.quantityBasis !== "kgAsFedPerDay"
    ) {
      failure(
        `variables[${index}]`,
        "Only continuous feed-quantity variables on the kg/day as-fed basis are supported.",
        {
          kind: "feedQuantity",
          domain: "continuous",
          quantityUnit: "kg/day",
          quantityBasis: "kgAsFedPerDay",
        },
        {
          kind: variable.kind,
          domain: variable.domain,
          quantityUnit: variable.quantityUnit,
          quantityBasis: variable.quantityBasis,
        },
      );
    }
    if (!isFiniteNumber(variable.lowerBound) || variable.lowerBound < 0) {
      failure(
        `variables[${index}].lowerBound`,
        "Variable lower bounds must be finite and non-negative.",
        "finite non-negative number",
        variable.lowerBound,
      );
    }
    if (
      variable.upperBound !== null &&
      (!isFiniteNumber(variable.upperBound) ||
        variable.upperBound < variable.lowerBound)
    ) {
      failure(
        `variables[${index}].upperBound`,
        "Variable upper bounds must be finite and not below the lower bound.",
        `>= ${variable.lowerBound}`,
        variable.upperBound,
      );
    }
    return {
      variableId: variable.variableId,
      lowerBound: variable.lowerBound,
      upperBound: variable.upperBound,
    };
  });

  const constraintIndex = new Map<string, number>();
  const translatedConstraints = model.constraints.map((constraint, index) => {
    if (constraintIndex.has(constraint.id)) {
      failure(
        `constraints[${index}].id`,
        `Duplicate constraint identifier "${constraint.id}".`,
        constraint.id,
        [...constraintIndex.keys()].find((id) => id === constraint.id),
      );
    }
    constraintIndex.set(constraint.id, index);

    const constraintKind: string = constraint.kind;
    let lowerBound: number | null;
    let upperBound: number | null;
    if (constraintKind === "daily-feed-intake") {
      const daily = constraint as DailyFeedIntakeConstraint;
      lowerBound = daily.lowerBound;
      upperBound = daily.upperBound;
    } else if (constraintKind === "nutrient") {
      const nutrient = constraint as NutrientConstraint;
      lowerBound = nutrient.bounds.lower;
      upperBound = nutrient.bounds.upper;
    } else {
      failure(
        `constraints[${index}].kind`,
        "Unsupported constraint kind.",
        "daily-feed-intake or nutrient",
        constraintKind,
      );
    }

    if (!isBound(lowerBound) || !isBound(upperBound)) {
      failure(
        `constraints[${index}].bounds`,
        "Constraint bounds must be finite or explicitly null.",
        "finite number or null",
        { lowerBound, upperBound },
      );
    }
    if (lowerBound !== null && upperBound !== null && lowerBound > upperBound) {
      failure(
        `constraints[${index}].bounds`,
        "Constraint lower bound must not exceed its upper bound.",
        { lowerBound, upperBound },
        { lowerBound, upperBound },
      );
    }

    const termIndices = new Set<number>();
    const terms = constraint.terms.map((term, termIndex) => {
      const variableIndexValue = variableIndex.get(term.variableId);
      if (variableIndexValue === undefined) {
        failure(
          `constraints[${index}].terms[${termIndex}].variableId`,
          `Unknown variable identifier "${term.variableId}".`,
          [...variableIndex.keys()],
          term.variableId,
        );
      }
      if (termIndices.has(variableIndexValue)) {
        failure(
          `constraints[${index}].terms[${termIndex}].variableId`,
          `Duplicate term for variable "${term.variableId}" in constraint "${constraint.id}".`,
          term.variableId,
          term.variableId,
        );
      }
      termIndices.add(variableIndexValue);
      if (!isFiniteNumber(term.coefficient)) {
        failure(
          `constraints[${index}].terms[${termIndex}].coefficient`,
          "Constraint coefficients must be finite.",
          "finite number",
          term.coefficient,
        );
      }
      return {
        variableIndex: variableIndexValue,
        coefficient: term.coefficient,
      };
    });

    if (terms.length === 0) {
      failure(
        `constraints[${index}].terms`,
        `Constraint "${constraint.id}" has no terms.`,
        "at least one term",
        0,
      );
    }

    return {
      constraintId: constraint.id,
      lowerBound,
      upperBound,
      terms,
    };
  });

  const objectiveTermIndices = new Set<number>();
  const objectiveTerms = model.objective.terms.map((term, index) => {
    const variableIndexValue = variableIndex.get(term.variableId);
    if (variableIndexValue === undefined) {
      failure(
        `objective.terms[${index}].variableId`,
        `Unknown objective variable identifier "${term.variableId}".`,
        [...variableIndex.keys()],
        term.variableId,
      );
    }
    if (objectiveTermIndices.has(variableIndexValue)) {
      failure(
        `objective.terms[${index}].variableId`,
        `Duplicate objective term for variable "${term.variableId}".`,
        term.variableId,
        term.variableId,
      );
    }
    objectiveTermIndices.add(variableIndexValue);
    if (!isFiniteNumber(term.coefficient)) {
      failure(
        `objective.terms[${index}].coefficient`,
        "Objective coefficients must be finite.",
        "finite number",
        term.coefficient,
      );
    }
    return {
      variableIndex: variableIndexValue,
      coefficient: term.coefficient,
    };
  });

  if (
    model.objective.direction !== "minimize" &&
    model.objective.direction !== "maximize"
  ) {
    failure(
      "objective.direction",
      "Unsupported objective direction.",
      "minimize or maximize",
      model.objective.direction,
    );
  }

  return {
    ok: true,
    input: {
      variables: translatedVariables,
      constraints: translatedConstraints,
      objective: {
        direction: model.objective.direction,
        terms: objectiveTerms,
      },
    },
  };
}

export function translateModel(
  model: FormulationModel,
): SolverTranslationResult {
  try {
    return translateUnchecked(model);
  } catch (error) {
    if (error instanceof TranslationFailure) {
      return { ok: false, diagnostics: error.diagnostics };
    }
    throw error;
  }
}
