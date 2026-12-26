import { describe, expect, it } from "vitest";
import { reconstructSolverResult } from "../../../calc/formulation";
import { realModel } from "../model-validation/helpers";
import { real500Request } from "../normalization/helpers";
import {
  TEST_POLICY,
  cloneResult,
  solveFake,
  solveInfeasible,
} from "./helpers";

describe("Phase 14 verification and corruption rejection", () => {
  it("rejects a variable solution that violates the DFI constraint", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const corrupted = cloneResult(result);
    corrupted.accepted!.variableValues = {
      "feedQty:item-0": 0,
      "feedQty:item-1": 0,
      "feedQty:item-2": 0,
    };

    const output = reconstructSolverResult(corrupted, {
      model,
      request: real500Request(),
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("rejected_policy_violation");
    expect(output.ingredients).toBeNull();
    expect(output.totals).toBeNull();
    expect(output.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "RECONSTRUCTION_CONSTRAINT_VIOLATION",
    );
  });

  it("rejects a solution outside an explicit tight numerical policy", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 2.00000005], 0);

    const output = reconstructSolverResult(result, {
      model,
      request: real500Request(),
      numericalPolicy: {
        id: "tight-test-policy",
        source: "test-only tight tolerance policy",
        variableTolerance: 1e-12,
        constraintTolerance: 1e-12,
        objectiveTolerance: 1e-12,
      },
    });

    expect(output.status).toBe("rejected_policy_violation");
    expect(output.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "RECONSTRUCTION_CONSTRAINT_VIOLATION",
    );
  });

  it("returns unavailable for a non-eligible infeasible solver outcome", async () => {
    const model = realModel();
    const result = await solveInfeasible(model);

    const output = reconstructSolverResult(result, {
      model,
      request: real500Request(),
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("unavailable_non_eligible_result");
    expect(output.ingredients).toBeNull();
    expect(output.totals).toBeNull();
    expect(output.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "RECONSTRUCTION_RESULT_UNAVAILABLE",
    );
  });

  it("does not accept a candidate-only or limit outcome", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0, {
      status: "limit",
      objectiveValue: null,
      primalAvailable: false,
    });

    const output = reconstructSolverResult(result, {
      model,
      request: real500Request(),
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("unavailable_non_eligible_result");
  });
});
