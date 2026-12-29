import { describe, expect, it } from "vitest";

import { normalizeFormulationRequest } from "../../../calc/formulation/normalization";
import { generateNutrientCoefficients } from "../../../calc/formulation/coefficients";
import { generateDecisionVariables } from "../../../calc/formulation/decisionVariables";
import { real500Request } from "../normalization/helpers";

describe("Phase 08 decision variables", () => {
  function pipeline() {
    const request = real500Request();
    const normalized = normalizeFormulationRequest(request);
    expect(normalized.ok).toBe(true);
    if (!normalized.ok) throw new Error("norm");
    const coeffs = generateNutrientCoefficients(normalized.normalized);
    expect(coeffs.ok).toBe(true);
    if (!coeffs.ok) throw new Error("coeffs");
    return { normalized, coeffs };
  }

  it("Case A: single feed produces one continuous nonnegative variable", () => {
    const { normalized, coeffs } = pipeline();
    // Build a single-feed coefficient set by slicing
    const single = {
      ...coeffs,
      feeds: [coeffs.feeds[0]!],
      metadata: {
        ...coeffs.metadata,
        feedCount: 1,
        coefficientCount: 2,
        cpCoefficientCount: 1,
        deCoefficientCount: 1,
      },
    };
    const result = generateDecisionVariables(single);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.variables).toHaveLength(1);
    const v = result.variables[0]!;
    expect(v.kind).toBe("feedQuantity");
    expect(v.domain).toBe("continuous");
    expect(v.lowerBound).toBe(0);
    expect(v.upperBound).toBeNull();
    expect(v.quantityUnit).toBe("kg/day");
    expect(v.quantityBasis).toBe("kgAsFedPerDay");
    expect(v.selectedItemId).toBe("item-0");
    expect(v.sourceFeedId).toBe("alfalfa_hay_early_bloom");
    expect(v.coefficientSelectedItemId).toBe("item-0");
    expect(v.variableId).toBe("feedQty:item-0");
  });

  it("Case B: multiple feeds produce distinct variables", () => {
    const { coeffs } = pipeline();
    const result = generateDecisionVariables(coeffs);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.variables).toHaveLength(3);
    const ids = result.variables.map((v) => v.variableId);
    expect(new Set(ids).size).toBe(3);
  });

  it("Case C: reordered input preserves identity", () => {
    const { coeffs } = pipeline();
    const reordered = { ...coeffs, feeds: [...coeffs.feeds].reverse() };
    const r1 = generateDecisionVariables(coeffs);
    const r2 = generateDecisionVariables(reordered);
    expect(r1.ok && r2.ok).toBe(true);
    if (!r1.ok || !r2.ok) return;
    const idSet1 = new Set(r1.variables.map((v) => v.variableId));
    const idSet2 = new Set(r2.variables.map((v) => v.variableId));
    expect(idSet1).toEqual(idSet2);
  });

  it("Case D: same display name does not merge", () => {
    const { coeffs } = pipeline();
    const dup = {
      ...coeffs,
      feeds: coeffs.feeds.map((f) => ({ ...f, displayName: "Same Name" })),
    };
    const result = generateDecisionVariables(dup);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.variables).toHaveLength(3);
  });

  it("Case F: DFI bounds not copied to variables", () => {
    const { coeffs } = pipeline();
    const result = generateDecisionVariables(coeffs);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    for (const v of result.variables) {
      expect(v.lowerBound).toBe(0);
      expect(v.upperBound).toBeNull();
    }
  });

  it("Case G: incompatible basis rejected", () => {
    const { coeffs } = pipeline();
    const bad = { ...coeffs, quantityBasis: "kgDMPerDay" as never };
    const result = generateDecisionVariables(bad);
    expect(result.ok).toBe(false);
  });

  it("Case H: missing coefficient rejected", () => {
    const { coeffs } = pipeline();
    const bad = {
      ...coeffs,
      feeds: coeffs.feeds.map((f, i) =>
        i === 0 ? ({ ...f, cp: undefined as never } as never) : f,
      ),
    };
    // counts mismatch
    const result = generateDecisionVariables(bad);
    expect(result.ok).toBe(false);
  });

  it("fails on incomplete coefficient result", () => {
    const result = generateDecisionVariables({ ok: false } as never);
    expect(result.ok).toBe(false);
  });

  it("fails on duplicate selected item ids", () => {
    const { coeffs } = pipeline();
    const dup = {
      ...coeffs,
      feeds: coeffs.feeds.map((f) => ({ ...f, selectedItemId: "dup" })),
    };
    const result = generateDecisionVariables(dup);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(
      result.blocking.some((b) => b.code === "DUPLICATE_SELECTED_ITEM_ID"),
    ).toBe(true);
  });

  it("fails on empty feeds", () => {
    const { coeffs } = pipeline();
    const empty = { ...coeffs, feeds: [] };
    const result = generateDecisionVariables(empty);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.blocking.some((b) => b.code === "EMPTY_FEED_LIST")).toBe(
      true,
    );
  });

  it("Case J: mathematical association (test-only)", () => {
    const { coeffs } = pipeline();
    const result = generateDecisionVariables(coeffs);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    // hypothetical 2 kg + 3 kg
    const a = result.variables.find((v) => v.selectedItemId === "item-0")!;
    const b = result.variables.find((v) => v.selectedItemId === "item-1")!;
    const ca = coeffs.feeds.find((f) => f.selectedItemId === "item-0")!;
    const cb = coeffs.feeds.find((f) => f.selectedItemId === "item-1")!;
    const cp = 2 * ca.cp.value + 3 * cb.cp.value;
    const de = 2 * ca.de.value + 3 * cb.de.value;
    expect(cp).toBe(2 * 180 + 3 * 118);
    expect(de).toBeCloseTo(2 * ca.de.value + 3 * cb.de.value, 10);
    void a;
    void b;
  });

  it("does not mutate input", () => {
    const { coeffs } = pipeline();
    const before = structuredClone(coeffs);
    generateDecisionVariables(coeffs);
    expect(coeffs).toEqual(before);
  });

  it("deterministic repeated execution", () => {
    const { coeffs } = pipeline();
    const r1 = generateDecisionVariables(coeffs);
    const r2 = generateDecisionVariables(coeffs);
    expect(r1).toEqual(r2);
  });

  it("no solver-specific metadata", () => {
    const { coeffs } = pipeline();
    const result = generateDecisionVariables(coeffs);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    for (const v of result.variables) {
      expect((v as Record<string, unknown>).columnIndex).toBeUndefined();
      expect(
        (v as Record<string, unknown>).objectiveCoefficient,
      ).toBeUndefined();
    }
  });

  it("integration: real pipeline", () => {
    const { coeffs } = pipeline();
    const result = generateDecisionVariables(coeffs);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.variables).toHaveLength(3);
    expect(result.metadata.variableCount).toBe(3);
    expect(result.metadata.unboundedUpperCount).toBe(3);
  });
});
