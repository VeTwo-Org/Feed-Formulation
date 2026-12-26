//==========================================================================================//
//  Formulation Domain — Phase 05 Validation Public API Tests                               //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import { validateFormulationRequest } from "../../../calc/formulation/validation";
import { assembleValidRequest } from "./helpers";

function snapshotOf<T>(value: T): T {
  return structuredClone(value);
}

describe("Phase 05 — validateFormulationRequest public API", () => {
  it("marks a complete valid request as ready with no diagnostics", () => {
    const { request } = assembleValidRequest();
    const result = validateFormulationRequest(request);

    expect(result.ok).toBe(true);
    expect(result.completeness).toBe("complete");
    expect(result.diagnostics).toEqual([]);
    expect(result.blocking).toEqual([]);
    expect(result.warnings).toEqual([]);
    expect(result.stoppedEarly).toBe(false);
    expect(result.stoppedAtCode).toBeUndefined();
  });

  it("reports metadata without clocks or randomness", () => {
    const { request } = assembleValidRequest();
    const result = validateFormulationRequest(request);

    expect(result.metadata.validatorVersion).toBe("1.0");
    expect(result.metadata.requestId).toBe(request.id);
    expect(result.metadata.schemaVersion).toBe("1.0");
    expect(result.metadata.completeness).toBe("complete");
    expect(result.metadata.horseState).toBe("complete");
    expect(result.metadata.statusId).toBe("adult_average");
    expect(result.metadata.weightKg).toBe(500);
    expect(result.metadata.feedCount).toBe(3);
    expect(result.metadata.quantityBasis).toBeUndefined();
    expect(result.metadata.objectivePolicy).toBeUndefined();
  });

  it("returns the original request reference and does not mutate it", () => {
    const { request } = assembleValidRequest();
    const before = snapshotOf(request);
    const result = validateFormulationRequest(request);

    expect(result.request).toBe(request);
    expect(request).toEqual(before);
    expect(Object.isFrozen(request)).toBe(true);
  });

  it("is deterministic across repeated calls", () => {
    const { request } = assembleValidRequest();
    const a = validateFormulationRequest(request);
    const b = validateFormulationRequest(request);

    expect(JSON.stringify(a)).toEqual(JSON.stringify(b));
    expect(a.diagnostics).toEqual(b.diagnostics);
    expect(a.blocking).toEqual(b.blocking);
    expect(a.warnings).toEqual(b.warnings);
  });

  it("rejects a non-object request without throwing", () => {
    const result = validateFormulationRequest(null as unknown);
    expect(result.ok).toBe(false);
    expect(result.completeness).toBe("partial");
    expect(result.blocking.length).toBeGreaterThan(0);
    expect(result.blocking[0]!.code).toBe("INVALID_REQUEST_STRUCTURE");
  });

  it("treats a partial request as not ready even with warnings only", () => {
    const { request } = assembleValidRequest();
    const partial = {
      ...request,
      completeness: "partial",
      diagnostics: [
        {
          code: "DUPLICATE_SOURCE_FEED_IDENTITY",
          severity: "warning",
          message: "duplicate",
          blocksProgression: false,
        },
      ],
    } as unknown;
    const result = validateFormulationRequest(partial);

    // The underlying data is complete, so computed completeness is "complete";
    // the declared "partial" flag is inconsistent and blocks readiness.
    expect(result.ok).toBe(false);
    expect(result.completeness).toBe("complete");
    expect(
      result.blocking.some(
        (d) => d.code === "INCONSISTENT_REQUEST_COMPLETENESS",
      ),
    ).toBe(true);
  });
});
