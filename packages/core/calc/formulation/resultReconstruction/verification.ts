//==========================================================================================//
//  Formulation Domain — Phase 14 Independent Verification                               //
//  Recomputes bounds, constraints, objective, quantities, and DM conversions.           //
//==========================================================================================//

import type { FormulationErrorEntry } from "../errors";
import type { FormulationModel } from "../model/types";
import type {
  ReconstructedIngredient,
  ReconstructedObjective,
  ReconstructedTotals,
  ReconstructionResidual,
  VerificationCheckStatus,
} from "./types";
import type { NumericalVerificationPolicy, OutputBasis } from "./types";
import type { MappedVariable } from "./mapping";
import { resolveDryMatter } from "./quantities";

export interface VerificationInput {
  readonly model: FormulationModel;
  readonly mapped: readonly MappedVariable[];
  readonly values: Readonly<Record<string, number>>;
  readonly ingredients: readonly ReconstructedIngredient[];
  readonly totals: ReconstructedTotals | null;
  readonly objective: ReconstructedObjective | null;
  readonly outputBasis: OutputBasis;
  readonly policy: NumericalVerificationPolicy;
  readonly modelIdentity: "verified" | "unavailable";
  readonly resultEligible: boolean;
  readonly mappingOk: boolean;
}

export interface VerificationResult {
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
  readonly residuals: readonly ReconstructionResidual[];
  readonly notes: readonly string[];
}

interface ResidualBuilder {
  residuals: ReconstructionResidual[];
  failed: boolean;
  inconclusive: boolean;
}

function makeResidual(
  builder: ResidualBuilder,
  check: string,
  status: VerificationCheckStatus,
  context: {
    readonly variableId?: string;
    readonly constraintId?: string;
    readonly expected?: unknown;
    readonly actual?: unknown;
    readonly tolerance?: number;
    readonly absoluteDifference?: number;
  } = {},
): void {
  builder.residuals.push({
    check,
    ...(context.variableId !== undefined
      ? { variableId: context.variableId }
      : {}),
    ...(context.constraintId !== undefined
      ? { constraintId: context.constraintId }
      : {}),
    ...(context.expected !== undefined ? { expected: context.expected } : {}),
    ...(context.actual !== undefined ? { actual: context.actual } : {}),
    ...(context.tolerance !== undefined
      ? { tolerance: context.tolerance }
      : {}),
    ...(context.absoluteDifference !== undefined
      ? { absoluteDifference: context.absoluteDifference }
      : {}),
    status,
  });
  if (status === "failed") builder.failed = true;
  if (status === "inconclusive") builder.inconclusive = true;
}

function checkBounds(
  builder: ResidualBuilder,
  check: string,
  value: number,
  lower: number | null,
  upper: number | null,
  lowerInclusive: boolean,
  upperInclusive: boolean,
  tolerance: number,
  context: {
    readonly variableId?: string;
    readonly constraintId?: string;
  } = {},
): void {
  if (!Number.isFinite(value)) {
    makeResidual(builder, check, "failed", {
      ...context,
      expected: "finite value",
      actual: value,
    });
    return;
  }

  if (lower !== null) {
    const difference = lower - value;
    if (difference > tolerance) {
      makeResidual(builder, check, "failed", {
        ...context,
        expected: lower,
        actual: value,
        tolerance,
        absoluteDifference: difference,
      });
      return;
    }
    if (difference === 0 && !lowerInclusive) {
      makeResidual(builder, check, "failed", {
        ...context,
        expected: `> ${lower}`,
        actual: value,
        tolerance,
        absoluteDifference: 0,
      });
      return;
    }
  }

  if (upper !== null) {
    const difference = value - upper;
    if (difference > tolerance) {
      makeResidual(builder, check, "failed", {
        ...context,
        expected: upper,
        actual: value,
        tolerance,
        absoluteDifference: difference,
      });
      return;
    }
    if (difference === 0 && !upperInclusive) {
      makeResidual(builder, check, "failed", {
        ...context,
        expected: `< ${upper}`,
        actual: value,
        tolerance,
        absoluteDifference: 0,
      });
      return;
    }
  }

  makeResidual(builder, check, "verified", {
    ...context,
    expected: lower ?? upper,
    actual: value,
    tolerance,
  });
}

function constraintActivity(
  constraint: FormulationModel["constraints"][number],
  values: ReadonlyMap<string, number>,
): { activity: number; missing: string[] } {
  let activity = 0;
  const missing: string[] = [];
  for (const term of constraint.terms) {
    const value = values.get(term.variableId);
    if (value === undefined) {
      missing.push(term.variableId);
      continue;
    }
    activity += term.coefficient * value;
  }
  return { activity, missing };
}

function checkConstraint(
  builder: ResidualBuilder,
  constraint: FormulationModel["constraints"][number],
  values: ReadonlyMap<string, number>,
  tolerance: number,
): void {
  const { activity, missing } = constraintActivity(constraint, values);
  if (missing.length > 0) {
    makeResidual(builder, "constraints", "failed", {
      constraintId: constraint.id,
      expected: "value for every term",
      actual: missing,
    });
    return;
  }

  if (constraint.kind === "daily-feed-intake") {
    checkBounds(
      builder,
      "constraints",
      activity,
      constraint.lowerBound,
      constraint.upperBound,
      true,
      true,
      tolerance,
      { constraintId: constraint.id },
    );
    return;
  }

  checkBounds(
    builder,
    "constraints",
    activity,
    constraint.bounds.lower,
    constraint.bounds.upper,
    constraint.bounds.lowerInclusive,
    constraint.bounds.upperInclusive,
    tolerance,
    { constraintId: constraint.id },
  );
}

export function verifyReconstruction(
  input: VerificationInput,
): VerificationResult {
  const {
    model,
    mapped,
    values,
    ingredients,
    totals,
    objective,
    outputBasis,
    policy,
    modelIdentity,
    resultEligible,
    mappingOk,
  } = input;

  const builder: ResidualBuilder = {
    residuals: [],
    failed: false,
    inconclusive: false,
  };
  const notes: string[] = [];

  makeResidual(
    builder,
    "modelIdentity",
    modelIdentity === "verified" ? "verified" : "inconclusive",
    { expected: "verified pre-solve model identity", actual: modelIdentity },
  );
  makeResidual(
    builder,
    "resultEligibility",
    resultEligible ? "verified" : "failed",
    { expected: "eligible accepted optimal result", actual: resultEligible },
  );
  makeResidual(builder, "mapping", mappingOk ? "verified" : "failed", {
    expected: "stable variable/selection/feed mapping",
    actual: mappingOk,
  });

  let numericOk = true;
  for (const [variableId, value] of Object.entries(values)) {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      numericOk = false;
      makeResidual(builder, "numericValidity", "failed", {
        variableId,
        expected: "finite number",
        actual: value,
      });
    }
  }
  for (const ingredient of ingredients) {
    if (!Number.isFinite(ingredient.quantity)) numericOk = false;
    if (!Number.isFinite(ingredient.cpContribution)) numericOk = false;
    if (!Number.isFinite(ingredient.deContribution)) numericOk = false;
    if (
      ingredient.costContribution.kind === "present" &&
      !Number.isFinite(ingredient.costContribution.value)
    ) {
      numericOk = false;
    }
    if (
      ingredient.asFedQuantity.kind === "present" &&
      !Number.isFinite(ingredient.asFedQuantity.value)
    ) {
      numericOk = false;
    }
    if (
      ingredient.dmQuantity.kind === "present" &&
      !Number.isFinite(ingredient.dmQuantity.value)
    ) {
      numericOk = false;
    }
  }
  if (totals !== null) {
    if (!Number.isFinite(totals.quantity.value)) numericOk = false;
    if (!Number.isFinite(totals.cp.value)) numericOk = false;
    if (!Number.isFinite(totals.de.value)) numericOk = false;
    if (
      totals.asFedQuantity.kind === "present" &&
      !Number.isFinite(totals.asFedQuantity.value)
    )
      numericOk = false;
    if (
      totals.dmQuantity.kind === "present" &&
      !Number.isFinite(totals.dmQuantity.value)
    )
      numericOk = false;
    if (totals.cost.kind === "present" && !Number.isFinite(totals.cost.value))
      numericOk = false;
  }
  if (objective !== null) {
    if (
      objective.solverReportedValue !== null &&
      !Number.isFinite(objective.solverReportedValue)
    )
      numericOk = false;
    if (
      objective.reconstructedValue !== null &&
      !Number.isFinite(objective.reconstructedValue)
    )
      numericOk = false;
  }
  if (!numericOk) {
    makeResidual(builder, "numericValidity", "failed", {
      expected: "all reconstructed values finite",
      actual: "non-finite value",
    });
  } else {
    makeResidual(builder, "numericValidity", "verified", {
      expected: "all reconstructed values finite",
      actual: "finite",
    });
  }

  const valuesByVariable = new Map(
    mapped.map((item) => [item.variable.variableId, item.value] as const),
  );

  for (const variable of model.variables) {
    const value = valuesByVariable.get(variable.variableId);
    if (value === undefined) {
      makeResidual(builder, "variableBounds", "failed", {
        variableId: variable.variableId,
        expected: "value for every model variable",
        actual: null,
      });
      continue;
    }
    checkBounds(
      builder,
      "variableBounds",
      value,
      variable.lowerBound,
      variable.upperBound,
      true,
      variable.upperBound === null,
      policy.variableTolerance,
      { variableId: variable.variableId },
    );
  }

  for (const constraint of model.constraints) {
    checkConstraint(
      builder,
      constraint,
      valuesByVariable,
      policy.constraintTolerance,
    );
  }

  // Objective: feasibility is structural/trivial; cost is independently recomputed.
  if (model.objective.policy === "feasibility") {
    makeResidual(builder, "objective", "notApplicable", {
      expected: "feasibility-only zero objective",
      actual: "not applicable",
    });
  } else {
    let reconstructed = 0;
    let missing = false;
    for (const term of model.objective.terms) {
      const value = valuesByVariable.get(term.variableId);
      if (value === undefined) {
        missing = true;
        break;
      }
      reconstructed += term.coefficient * value;
    }
    if (
      missing ||
      objective === null ||
      objective.reconstructedValue === null
    ) {
      makeResidual(builder, "objective", "failed", {
        expected: "reconstructed cost objective",
        actual: null,
      });
    } else {
      const difference = Math.abs(reconstructed - objective.reconstructedValue);
      if (difference > policy.objectiveTolerance) {
        makeResidual(builder, "objective", "failed", {
          expected: objective.reconstructedValue,
          actual: reconstructed,
          tolerance: policy.objectiveTolerance,
          absoluteDifference: difference,
        });
      } else {
        makeResidual(builder, "objective", "verified", {
          expected: objective.reconstructedValue,
          actual: reconstructed,
          tolerance: policy.objectiveTolerance,
          absoluteDifference: difference,
        });
      }
    }
  }

  // DM conversion: required for DM output, optional for as-fed output.
  if (outputBasis === "kgDMPerDay") {
    let dmOk = totals !== null && totals.dmQuantity.kind === "present";
    for (const ingredient of ingredients) {
      if (ingredient.dmQuantity.kind !== "present") {
        dmOk = false;
        break;
      }
      const mappedFeed = mapped.find(
        (item) => item.variable.variableId === ingredient.variableId,
      )?.feed;
      if (mappedFeed === undefined) {
        dmOk = false;
        break;
      }
      const dm = resolveDryMatter(mappedFeed);
      if (dm.kind !== "present" || dm.fraction === undefined) {
        dmOk = false;
        break;
      }
      if (ingredient.asFedQuantity.kind !== "present") {
        dmOk = false;
        break;
      }
      const expected = ingredient.asFedQuantity.value * dm.fraction;
      if (
        Math.abs(expected - ingredient.dmQuantity.value) >
        policy.variableTolerance
      ) {
        dmOk = false;
        break;
      }
      if (ingredient.quantity !== ingredient.dmQuantity.value) {
        dmOk = false;
        break;
      }
    }
    if (totals !== null) {
      if (totals.dmQuantity.kind !== "present") dmOk = false;
      else if (totals.quantity.value !== totals.dmQuantity.value) dmOk = false;
    }
    makeResidual(builder, "dmConversion", dmOk ? "verified" : "failed", {
      expected: outputBasis,
      actual: dmOk ? "DM totals consistent" : "missing/inconsistent DM",
    });
  } else {
    makeResidual(builder, "dmConversion", "notApplicable", {
      expected: "as-fed output (DM optional)",
      actual: "not required",
    });
  }

  // Cost totals and consistency.
  if (model.objective.policy === "cost") {
    let costOk = totals !== null && totals.cost.kind === "present";
    let sumCost = 0;
    for (const ingredient of ingredients) {
      if (ingredient.costContribution.kind !== "present") {
        costOk = false;
        break;
      }
      sumCost += ingredient.costContribution.value;
    }
    if (
      costOk &&
      totals !== null &&
      totals.cost.kind === "present" &&
      Math.abs(sumCost - totals.cost.value) > policy.variableTolerance
    ) {
      costOk = false;
    }
    if (
      costOk &&
      objective !== null &&
      objective.reconstructedValue !== null &&
      Math.abs(sumCost - objective.reconstructedValue) >
        policy.objectiveTolerance
    ) {
      costOk = false;
    }
    makeResidual(builder, "cost", costOk ? "verified" : "failed", {
      expected: "cost objective totals",
      actual: costOk ? "consistent" : "missing/inconsistent",
    });
  } else {
    makeResidual(builder, "cost", "notApplicable", {
      expected: "feasibility-only objective",
      actual: "not applicable",
    });
  }

  if (totals !== null) {
    let quantityOk = true;
    let cpOk = true;
    let deOk = true;
    let sumQuantity = 0;
    let sumCp = 0;
    let sumDe = 0;
    for (const ingredient of ingredients) {
      sumQuantity += ingredient.quantity;
      sumCp += ingredient.cpContribution;
      sumDe += ingredient.deContribution;
      if (
        !Number.isFinite(ingredient.quantity) ||
        !Number.isFinite(ingredient.cpContribution) ||
        !Number.isFinite(ingredient.deContribution)
      ) {
        quantityOk = false;
        cpOk = false;
        deOk = false;
      }
    }
    if (
      Math.abs(sumQuantity - totals.quantity.value) > policy.variableTolerance
    )
      quantityOk = false;
    if (Math.abs(sumCp - totals.cp.value) > policy.variableTolerance)
      cpOk = false;
    if (Math.abs(sumDe - totals.de.value) > policy.variableTolerance)
      deOk = false;
    if (!quantityOk || !cpOk || !deOk) {
      makeResidual(builder, "numericValidity", "failed", {
        expected: "ingredient sums equal totals",
        actual: { quantity: sumQuantity, cp: sumCp, de: sumDe },
      });
    }
  }

  const status: VerificationResult["status"] = builder.failed
    ? "failed"
    : builder.inconclusive
      ? "inconclusive"
      : "verified";

  const statusFor = (check: string): VerificationCheckStatus => {
    const relevant = builder.residuals.filter(
      (residual) => residual.check === check,
    );
    if (relevant.some((residual) => residual.status === "failed"))
      return "failed";
    if (relevant.some((residual) => residual.status === "inconclusive"))
      return "inconclusive";
    if (relevant.some((residual) => residual.status === "verified"))
      return "verified";
    return "notApplicable";
  };

  return {
    status,
    checks: {
      modelIdentity: statusFor("modelIdentity"),
      resultEligibility: statusFor("resultEligibility"),
      mapping: statusFor("mapping"),
      numericValidity: statusFor("numericValidity"),
      variableBounds: statusFor("variableBounds"),
      constraints: statusFor("constraints"),
      objective: statusFor("objective"),
      dmConversion: statusFor("dmConversion"),
      cost: statusFor("cost"),
    },
    residuals: builder.residuals,
    notes,
  };
}
