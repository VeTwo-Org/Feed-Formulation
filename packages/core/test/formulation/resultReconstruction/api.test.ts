import { describe, expect, it } from "vitest";
import {
  computeModelFingerprint,
  reconstructSolverResult,
  type Missing,
  type Present,
} from "../../../calc/formulation";
import { buildModel, realModel } from "../model-validation/helpers";
import { real500Request } from "../normalization/helpers";
import { TEST_POLICY, cloneResult, solveFake } from "./helpers";

function presentValue(value: Present<number> | Missing): number | null {
  return value.kind === "present" ? value.value : null;
}

describe("Phase 14 reconstruction API", () => {
  it("accepts a verified real feasibility result and reconstructs totals", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const output = reconstructSolverResult(result, {
      model,
      request: real500Request(),
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("accepted");
    expect(output.modelIdentity).toBe("verified");
    expect(output.ingredients).not.toBeNull();
    expect(output.totals).not.toBeNull();
    expect(
      output.ingredients!.map((ingredient) => ingredient.quantity),
    ).toEqual([6, 2, 1]);
    expect(output.totals!.quantity.value).toBe(9);
    expect(output.totals!.asFedQuantity.value).toBe(9);
    expect(output.totals!.cp.value).toBe(1316);
    expect(output.totals!.de.value).toBeCloseTo(19.14, 10);
    expect(output.totals!.dfi.lower).toBe(7.5);
    expect(output.totals!.dfi.upper).toBe(10);
    expect(output.totals!.dfi.actual).toBe(9);
    expect(output.totals!.dfi.verification).toBe("verified");
    expect(output.totals!.cost.kind).toBe("missing");
    expect(output.verification?.status).toBe("verified");
    expect(output.diagnostics).toEqual([]);
  });

  it("returns inconclusive when no numerical policy is supplied", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const output = reconstructSolverResult(result, {
      model,
      request: real500Request(),
    });

    expect(output.status).toBe("inconclusive_missing_verification");
    expect(output.ingredients).toBeNull();
    expect(output.totals).toBeNull();
    expect(output.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "RECONSTRUCTION_NUMERICAL_POLICY_UNAVAILABLE",
    );
  });

  it("returns inconclusive for an invalid numerical policy", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const output = reconstructSolverResult(result, {
      model,
      request: real500Request(),
      numericalPolicy: {
        ...TEST_POLICY,
        variableTolerance: -1,
      },
    });

    expect(output.status).toBe("inconclusive_missing_verification");
    expect(output.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "RECONSTRUCTION_NUMERICAL_POLICY_UNAVAILABLE",
    );
  });

  it("rejects an unexpected model fingerprint", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const output = reconstructSolverResult(result, {
      model,
      request: real500Request(),
      expectedModelFingerprint: "0".repeat(64),
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("rejected_policy_violation");
    expect(output.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "INCONSISTENT_MODEL_IDENTITY",
    );
  });

  it("rejects a supplied model that differs from the result model", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const output = reconstructSolverResult(result, {
      model: buildModel(),
      request: real500Request(),
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("rejected_policy_violation");
    expect(output.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "INCONSISTENT_MODEL_IDENTITY",
    );
  });

  it("returns unavailable for a missing or non-eligible result", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const missingModel = cloneResult(result);
    missingModel.model = null;

    const noModel = reconstructSolverResult(missingModel, {
      request: real500Request(),
      numericalPolicy: TEST_POLICY,
    });
    expect(noModel.status).toBe("inconclusive_missing_verification");
    expect(noModel.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "MODEL_IDENTITY_UNAVAILABLE",
    );

    const ineligible = reconstructSolverResult(null as never, {
      model,
      numericalPolicy: TEST_POLICY,
    });
    expect(ineligible.status).toBe("unavailable_non_eligible_result");
    expect(ineligible.ingredients).toBeNull();
    expect(ineligible.totals).toBeNull();
  });

  it("accepts exact values with an explicit zero-tolerance policy", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const output = reconstructSolverResult(result, {
      model,
      request: real500Request(),
      numericalPolicy: {
        id: "exact-test-policy",
        source: "test-only exact tolerance policy",
        variableTolerance: 0,
        constraintTolerance: 0,
        objectiveTolerance: 0,
      },
    });

    expect(output.status).toBe("accepted");
    expect(output.totals?.dfi.actual).toBe(9);
  });

  it("is deterministic for identical model content", async () => {
    const model = realModel();
    const reordered = structuredClone(model);
    reordered.variables = [...model.variables].reverse();

    expect(computeModelFingerprint(model)).toBe(computeModelFingerprint(model));
    expect(computeModelFingerprint(model)).not.toBe(
      computeModelFingerprint(reordered),
    );
  });
});
