import { describe, expect, it } from "vitest";
import { translateModel } from "../../../calc/formulation/solver/translator";
import { verifySolution } from "../../../calc/formulation/solver/verification";
import type { SolverInput } from "../../../calc/formulation/solver/types";
import {
  buildModel,
  costModel,
  CP_REQUIREMENT,
} from "../model-validation/helpers";

const TOLERANCES = {
  primalFeasibility: 1e-7,
  dualFeasibility: 1e-7,
};

function translated(model: ReturnType<typeof buildModel>): SolverInput {
  const result = translateModel(model);
  expect(result.ok).toBe(true);
  if (!result.ok) {
    throw new Error("expected translation success");
  }
  return result.input;
}

describe("Phase 13 solution verification", () => {
  it("accepts a verified primal with bounds and constraints", () => {
    const input = translated(buildModel());
    const result = verifySolution(
      input,
      { "feedQty:item-a": 8, "feedQty:item-b": 0 },
      0,
      TOLERANCES,
    );

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("expected verification success");
    }
    expect(result.verification.feasible).toBe(true);
    expect(result.verification.variableCount).toBe(2);
    expect(result.verification.constraintCount).toBe(3);
    expect(result.verification.objectiveRecomputed).toBe(0);
    expect(result.verification.objectiveReported).toBe(0);
    expect(result.verification.tolerances.primalFeasibility).toBe(
      TOLERANCES.primalFeasibility,
    );
    expect(result.verification.tolerances.objectiveRecompute).toBeGreaterThan(
      0,
    );
  });

  it("accepts a cost objective with a nonzero recomputed value", () => {
    const input = translated(
      costModel([
        { variableId: "feedQty:item-a", coefficient: 1 },
        { variableId: "feedQty:item-b", coefficient: 2 },
      ]),
    );
    const result = verifySolution(
      input,
      { "feedQty:item-a": 8, "feedQty:item-b": 0 },
      8,
      TOLERANCES,
    );

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("expected verification success");
    }
    expect(result.verification.objectiveRecomputed).toBe(8);
    expect(result.verification.objectiveReported).toBe(8);
  });

  it("fails a variable upper-bound violation with the variable id", () => {
    const model = buildModel({
      variableBounds: [
        { lower: 0, upper: 5 },
        { lower: 0, upper: 5 },
      ],
    });
    const result = verifySolution(
      translated(model),
      { "feedQty:item-a": 999, "feedQty:item-b": 0 },
      0,
      TOLERANCES,
    );

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("expected verification failure");
    }
    expect(result.code).toBe("SOLVER_VERIFICATION_FAILED");
    expect(result.fieldPath).toContain("upperBound");
    expect(result.variableId).toBe("feedQty:item-a");
    expect(result.expected).toBe(5);
    expect(result.actual).toBe(999);
    expect(result.tolerance).toBe(TOLERANCES.primalFeasibility);
  });

  it("fails a constraint lower-bound violation with the constraint id", () => {
    const model = buildModel({
      cpRequirement: { ...CP_REQUIREMENT, value: 2000 },
    });
    const result = verifySolution(
      translated(model),
      { "feedQty:item-a": 8, "feedQty:item-b": 0 },
      0,
      TOLERANCES,
    );

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("expected verification failure");
    }
    expect(result.fieldPath).toContain("lowerBound");
    expect(result.constraintId).toBe("cp-daily-total");
    expect(result.expected).toBe(2000);
    expect(result.actual).toBe(960);
  });

  it("fails an objective recomputation mismatch", () => {
    const result = verifySolution(
      translated(buildModel()),
      { "feedQty:item-a": 8, "feedQty:item-b": 0 },
      999,
      TOLERANCES,
    );

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("expected verification failure");
    }
    expect(result.fieldPath).toBe("objective.recomputed");
    expect(result.expected).toBe(999);
    expect(result.actual).toBe(0);
  });

  it("fails a missing variable value without zero-filling", () => {
    const result = verifySolution(
      translated(buildModel()),
      { "feedQty:item-a": 8 },
      0,
      TOLERANCES,
    );

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("expected verification failure");
    }
    expect(result.fieldPath).toBe("variables[1].value");
    expect(Number.isNaN(result.expected)).toBe(true);
    expect(Number.isNaN(result.actual)).toBe(true);
  });

  it("fails a non-finite variable value without zero-filling", () => {
    const result = verifySolution(
      translated(buildModel()),
      { "feedQty:item-a": 8, "feedQty:item-b": Number.NaN },
      0,
      TOLERANCES,
    );

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("expected verification failure");
    }
    expect(result.fieldPath).toBe("variables[1].value");
  });

  it("fails closed when the solver tolerance is invalid", () => {
    const result = verifySolution(
      translated(buildModel()),
      { "feedQty:item-a": 8, "feedQty:item-b": 0 },
      0,
      { primalFeasibility: -1, dualFeasibility: TOLERANCES.dualFeasibility },
    );

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("expected verification failure");
    }
    expect(result.fieldPath).toBe("tolerances");
  });

  it("fails a non-finite reported objective", () => {
    const result = verifySolution(
      translated(buildModel()),
      { "feedQty:item-a": 8, "feedQty:item-b": 0 },
      Number.POSITIVE_INFINITY,
      TOLERANCES,
    );

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("expected verification failure");
    }
    expect(result.fieldPath).toBe("objective.recomputed");
  });
});
