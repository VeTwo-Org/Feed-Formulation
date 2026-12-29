//==========================================================================================//
//  Formulation Domain — Phase 06 Immutability and Determinism Tests                        //
//  Input preservation, output freezing/independence, and deterministic repetition.         //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import { normalizeFormulationRequest } from "../../../calc/formulation/normalization";
import { real500Request } from "./helpers";

function expectDeepFrozen(value: unknown): void {
  if (value === null || typeof value !== "object") return;
  expect(Object.isFrozen(value)).toBe(true);
  for (const nested of Object.values(value as Record<string, unknown>)) {
    expectDeepFrozen(nested);
  }
}

describe("Phase 06 immutability and determinism", () => {
  it("does not mutate or unfreeze the input", () => {
    const request = real500Request();
    const before = structuredClone(request);
    expect(Object.isFrozen(request)).toBe(true);
    expect(Object.isFrozen(request.selectedFeeds[0]!)).toBe(true);
    expect(Object.isFrozen(request.selectedFeeds[0]!.feed)).toBe(true);

    const result = normalizeFormulationRequest(request);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(request).toEqual(before);
    expect(Object.isFrozen(request)).toBe(true);
  });

  it("returns a deeply frozen output independent of input nested references", () => {
    const request = real500Request();
    const result = normalizeFormulationRequest(request);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const normalized = result.normalized;

    expect(normalized).not.toBe(request);
    expect(normalized.horse).not.toBe(request.horse.horse);
    expect(normalized.feeds).not.toBe(request.selectedFeeds);
    expect(normalized.cpCoefficients).not.toBe(request.selectedFeeds);
    expect(normalized.dfiLower).not.toBe(request.horse.snapshot.dfiLower);
    expect(normalized.dfiUpper).not.toBe(request.horse.snapshot.dfiUpper);
    expect(normalized.cpRequirement).not.toBe(request.horse.snapshot.cp);
    expect(normalized.deRequirement).not.toBe(request.horse.snapshot.de);
    for (const coefficient of normalized.cpCoefficients) {
      expect(coefficient.traceability).not.toBe(
        request.selectedFeeds.find(
          (entry) => entry.itemId === coefficient.itemId,
        )!.feed.cp,
      );
    }

    expectDeepFrozen(normalized);
    expectDeepFrozen(normalized.horse);
    expectDeepFrozen(normalized.feeds);
    expectDeepFrozen(normalized.cpCoefficients);
    expectDeepFrozen(normalized.deCoefficients);
    expectDeepFrozen(normalized.dfiLower);
    expectDeepFrozen(normalized.dfiUpper);
    expectDeepFrozen(normalized.cpRequirement);
    expectDeepFrozen(normalized.deRequirement);
    expectDeepFrozen(normalized.traceability);
  });

  it("is deterministic across repeated calls", () => {
    const request = real500Request();
    const first = normalizeFormulationRequest(request);
    const second = normalizeFormulationRequest(request);
    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    if (!first.ok || !second.ok) return;
    expect(second.normalized).toEqual(first.normalized);
    expect(second.metadata).toEqual(first.metadata);
    expect(JSON.stringify(second.normalized)).toBe(
      JSON.stringify(first.normalized),
    );
  });

  it("contains no clock, randomness, or generated identifiers", () => {
    const request = real500Request();
    const first = normalizeFormulationRequest(request);
    const second = normalizeFormulationRequest(request);
    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    if (!first.ok || !second.ok) return;
    expect(second.metadata).toEqual(first.metadata);
    expect(second.normalized).toEqual(first.normalized);
    expect(JSON.stringify(second.metadata)).not.toMatch(
      /(20\d\d-|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i,
    );
  });
});
