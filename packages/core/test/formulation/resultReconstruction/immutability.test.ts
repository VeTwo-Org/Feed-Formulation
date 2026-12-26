import { describe, expect, it } from "vitest";
import {
  computeModelFingerprint,
  reconstructSolverResult,
} from "../../../calc/formulation";
import { realModel } from "../model-validation/helpers";
import { real500Request } from "../normalization/helpers";
import { normalizeFormulationRequest } from "../../../calc/formulation";
import { TEST_POLICY, solveFake } from "./helpers";

describe("Phase 14 immutability and real integration", () => {
  it("does not mutate request, model, normalized snapshot, or solver result", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const request = real500Request();
    const normalized = normalizeFormulationRequest(request).normalized;
    if (!normalized) throw new Error("normalization failed");

    const modelBefore = structuredClone(model);
    const resultBefore = structuredClone(result);
    const requestBefore = structuredClone(request);
    const normalizedBefore = structuredClone(normalized);

    const output = reconstructSolverResult(result, {
      model,
      request,
      normalized,
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("accepted");
    expect(model).toEqual(modelBefore);
    expect(result).toEqual(resultBefore);
    expect(request).toEqual(requestBefore);
    expect(normalized).toEqual(normalizedBefore);
  });

  it("returns a deeply frozen accepted result with a stable fingerprint", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);

    const output = reconstructSolverResult(result, {
      model,
      request: real500Request(),
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("accepted");
    expect(Object.isFrozen(output)).toBe(true);
    expect(Object.isFrozen(output.ingredients)).toBe(true);
    expect(Object.isFrozen(output.ingredients![0])).toBe(true);
    expect(Object.isFrozen(output.ingredients![0]!.provenance)).toBe(true);
    expect(Object.isFrozen(output.totals)).toBe(true);
    expect(Object.isFrozen(output.objective)).toBe(true);
    expect(Object.isFrozen(output.verification)).toBe(true);
    expect(output.modelFingerprint).toBe(computeModelFingerprint(model));
  });

  it("uses the result model when no pre-solve model is supplied", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);

    const output = reconstructSolverResult(result, {
      request: real500Request(),
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("accepted");
    expect(output.modelFingerprint).toBe(computeModelFingerprint(model));
  });

  it("accepts a matching explicit expected fingerprint", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);

    const output = reconstructSolverResult(result, {
      model,
      request: real500Request(),
      expectedModelFingerprint: computeModelFingerprint(model),
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("accepted");
  });

  it("accepts when the normalized pipeline cross-check matches", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const request = real500Request();
    const normalized = normalizeFormulationRequest(request).normalized;
    if (!normalized) throw new Error("normalization failed");

    const output = reconstructSolverResult(result, {
      model,
      request,
      normalized,
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("accepted");
    expect(output.totals?.cp.value).toBe(1316);
    expect(output.totals?.de.value).toBeCloseTo(19.14, 10);
  });
});
