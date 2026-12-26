import { describe, expect, it } from "vitest";
import { solveFormulationModel } from "../../../calc/formulation";
import type { FormulationModel } from "../../../calc/formulation/model/types";
import {
  buildModel,
  cloneModel,
  costModel,
  realModel,
} from "../model-validation/helpers";
import { evaluateConstraint, evaluateObjective } from "../model/helpers";

function quantities(
  model: FormulationModel,
  values: Readonly<Record<string, number>>,
): Map<string, number> {
  return new Map(
    model.variables.map((variable) => [
      variable.variableId,
      values[variable.variableId]!,
    ]),
  );
}

function expectFeasible(
  model: FormulationModel,
  values: Readonly<Record<string, number>>,
): void {
  const quantitiesMap = quantities(model, values);
  for (const constraint of model.constraints) {
    const activity = evaluateConstraint(constraint, quantitiesMap);
    if (constraint.kind === "daily-feed-intake") {
      expect(activity).toBeGreaterThanOrEqual(constraint.lowerBound - 1e-7);
      expect(activity).toBeLessThanOrEqual(constraint.upperBound + 1e-7);
    } else {
      if (constraint.bounds.lower !== null) {
        expect(activity).toBeGreaterThanOrEqual(constraint.bounds.lower - 1e-7);
      }
      if (constraint.bounds.upper !== null) {
        expect(activity).toBeLessThanOrEqual(constraint.bounds.upper + 1e-7);
      }
    }
  }
}

describe("Phase 13 real HiGHS integration", () => {
  it("solves the real 500 kg feasibility model with the default backend", async () => {
    const original = cloneModel(realModel());
    const before = cloneModel(original);
    const result = await solveFormulationModel(original);

    expect(result.ok).toBe(true);
    expect(result.outcome).toBe("optimal");
    expect(result.accepted).not.toBeNull();
    expect(result.accepted!.verification.variableCount).toBe(3);
    expect(result.accepted!.verification.constraintCount).toBe(3);
    expect(result.accepted!.objectiveValue).toBe(0);
    expect(result.accepted!.verification.objectiveRecomputed).toBe(0);
    expectFeasible(original, result.accepted!.variableValues);
    expect(
      evaluateObjective(
        original,
        quantities(original, result.accepted!.variableValues),
      ),
    ).toBe(result.accepted!.objectiveValue);
    expect(Object.isFrozen(original)).toBe(false);
    expect(original).toEqual(before);
    expect(result.model).not.toBe(original);
    expect(Object.isFrozen(result.model)).toBe(true);
    expect(result.backend).not.toBeNull();
    expect(result.backend!.version).toBeTruthy();
  });

  it("solves a test-only cost model to the documented optimum", async () => {
    const model = costModel([
      { variableId: "feedQty:item-a", coefficient: 1 },
      { variableId: "feedQty:item-b", coefficient: 2 },
    ]);
    const result = await solveFormulationModel(model);

    expect(result.ok).toBe(true);
    expect(result.outcome).toBe("optimal");
    expect(result.accepted!.objectiveValue).toBe(8);
    expect(result.accepted!.verification.objectiveRecomputed).toBe(8);
    expectFeasible(model, result.accepted!.variableValues);
    expect(result.accepted!.variableValues["feedQty:item-a"]).toBe(8);
    expect(result.accepted!.variableValues["feedQty:item-b"]).toBe(0);
  });

  it("is deterministic for a unique-optimum cost model across repeated solves", async () => {
    const model = costModel([
      { variableId: "feedQty:item-a", coefficient: 1 },
      { variableId: "feedQty:item-b", coefficient: 2 },
    ]);
    const first = await solveFormulationModel(model);
    const second = await solveFormulationModel(model);

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    expect(first.accepted!.objectiveValue).toBe(
      second.accepted!.objectiveValue,
    );
    expect(first.accepted!.variableValues).toEqual(
      second.accepted!.variableValues,
    );
  });

  it("does not add solver metadata to the validated model", async () => {
    const model = buildModel();
    const result = await solveFormulationModel(model);
    expect(result.model).toEqual(model);
    expect("solver" in model).toBe(false);
    expect("solver" in result.model!).toBe(false);
  });
});
