//==========================================================================================//
//  Formulation Domain — Phase 05 Request Structure & Identity Tests                        //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import { validateFormulationRequest } from "../../../calc/formulation/validation";
import { assembleValidRequest } from "./helpers";

const BASE_FIELDS = {
  id: "req-1",
  schemaVersion: "1.0" as const,
};

function invalidRequest(overrides: Record<string, unknown>): unknown {
  return { ...BASE_FIELDS, ...overrides };
}

describe("Phase 05 — request structure and identity", () => {
  it("accepts a well-formed request", () => {
    const { request } = assembleValidRequest();
    expect(validateFormulationRequest(request).ok).toBe(true);
  });

  it("rejects a missing id", () => {
    const result = validateFormulationRequest(
      invalidRequest({ id: undefined }) as unknown,
    );
    expect(result.ok).toBe(false);
    expect(result.blocking.some((d) => d.code === "INVALID_REQUEST_ID")).toBe(
      true,
    );
  });

  it("rejects a blank id", () => {
    const result = validateFormulationRequest(
      invalidRequest({ id: "   " }) as unknown,
    );
    expect(result.ok).toBe(false);
    expect(result.blocking.some((d) => d.code === "INVALID_REQUEST_ID")).toBe(
      true,
    );
  });

  it("rejects an id with control characters", () => {
    const result = validateFormulationRequest(
      invalidRequest({ id: "req\u0001id" }) as unknown,
    );
    expect(result.ok).toBe(false);
    expect(result.blocking.some((d) => d.code === "INVALID_REQUEST_ID")).toBe(
      true,
    );
  });

  it("rejects a non-string id", () => {
    const result = validateFormulationRequest(
      invalidRequest({ id: 123 }) as unknown,
    );
    expect(result.ok).toBe(false);
    expect(result.blocking.some((d) => d.code === "INVALID_REQUEST_ID")).toBe(
      true,
    );
  });

  it("rejects an unsupported schema version", () => {
    const result = validateFormulationRequest(
      invalidRequest({ schemaVersion: "0.9" }) as unknown,
    );
    expect(result.ok).toBe(false);
    expect(
      result.blocking.some(
        (d) => d.code === "UNSUPPORTED_REQUEST_SCHEMA_VERSION",
      ),
    ).toBe(true);
  });

  it("accepts a valid correlation id on a complete request", () => {
    const { request } = assembleValidRequest();
    const ok = validateFormulationRequest({
      ...request,
      correlationId: "corr-1",
    } as unknown);
    expect(ok.ok).toBe(true);
    expect(ok.metadata.requestId).toBe(request.id);
  });

  it("rejects an invalid correlation id", () => {
    const { request } = assembleValidRequest();
    const bad = validateFormulationRequest({
      ...request,
      correlationId: "",
    } as unknown);
    expect(bad.ok).toBe(false);
    expect(bad.blocking.some((d) => d.code === "INVALID_REQUEST_ID")).toBe(
      true,
    );
  });

  it("rejects a non-object root", () => {
    const result = validateFormulationRequest("not-a-request" as unknown);
    expect(result.ok).toBe(false);
    expect(
      result.blocking.some((d) => d.code === "INVALID_REQUEST_STRUCTURE"),
    ).toBe(true);
  });
});
