import { describe, expect, it } from "vitest";
import {
  reconstructSolverResult,
  type Missing,
  type Present,
} from "../../../calc/formulation";
import {
  buildModel,
  costObjective,
  realModel,
} from "../model-validation/helpers";
import { real500Request } from "../normalization/helpers";
import { TEST_POLICY, cloneResult, solveFake } from "./helpers";

function present(value: Present<number> | Missing): number | null {
  return value.kind === "present" ? value.value : null;
}

describe("Phase 14 objective reconstruction", () => {
  it("reconstructs an explicit test-only cost objective and totals", async () => {
    const model = buildModel({
      variableBounds: [
        { lower: 0, upper: 10 },
        { lower: 0, upper: 10 },
      ],
      objective: costObjective([
        { variableId: "feedQty:item-a", coefficient: 1 },
        { variableId: "feedQty:item-b", coefficient: 1 },
      ]),
    });
    const result = await solveFake(model, [8, 0], 8);

    const output = reconstructSolverResult(result, {
      model,
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("accepted");
    expect(output.objective?.policy).toBe("cost");
    expect(output.objective?.direction).toBe("minimize");
    expect(output.objective?.solverReportedValue).toBe(8);
    expect(output.objective?.reconstructedValue).toBe(8);
    expect(output.objective?.difference).toBe(0);
    expect(output.objective?.verification).toBe("verified");
    expect(output.totals?.cost.kind).toBe("present");
    expect(present(output.totals!.cost)).toBe(8);
    expect(output.totals?.costQuantityBasis).toBe("kgAsFedPerDay");
    expect(
      output.ingredients?.map((ingredient) =>
        present(ingredient.costContribution),
      ),
    ).toEqual([8, 0]);
    expect(
      output.ingredients?.map((ingredient) => ingredient.quantity),
    ).toEqual([8, 0]);
  });

  it("keeps feasibility-only cost not applicable and does not invent a cost", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);

    const output = reconstructSolverResult(result, {
      model,
      request: real500Request(),
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("accepted");
    expect(output.objective?.policy).toBe("feasibility");
    expect(output.objective?.reconstructedValue).toBe(0);
    expect(output.verification?.checks.objective).toBe("notApplicable");
    expect(output.verification?.checks.cost).toBe("notApplicable");
    expect(output.totals?.cost.kind).toBe("missing");
    expect(
      output.ingredients?.every(
        (ingredient) => ingredient.costContribution.kind === "missing",
      ),
    ).toBe(true);
  });

  it("rejects a corrupted solver-reported objective", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const corrupted = cloneResult(result);
    corrupted.accepted!.objectiveValue = 999;

    const output = reconstructSolverResult(corrupted, {
      model,
      request: real500Request(),
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("rejected_policy_violation");
    expect(output.ingredients).toBeNull();
    expect(output.totals).toBeNull();
    expect(output.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "RECONSTRUCTION_OBJECTIVE_MISMATCH",
    );
  });

  it("rejects a cost result whose reconstructed objective differs", async () => {
    const model = buildModel({
      variableBounds: [
        { lower: 0, upper: 10 },
        { lower: 0, upper: 10 },
      ],
      objective: costObjective([
        { variableId: "feedQty:item-a", coefficient: 1 },
        { variableId: "feedQty:item-b", coefficient: 1 },
      ]),
    });
    const valid = await solveFake(model, [8, 0], 8);
    const result = cloneResult(valid);
    result.accepted!.objectiveValue = 9;

    const output = reconstructSolverResult(result, {
      model,
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("rejected_policy_violation");
    expect(output.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "RECONSTRUCTION_OBJECTIVE_MISMATCH",
    );
  });
});
