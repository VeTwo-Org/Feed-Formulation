import { describe, expect, it } from "vitest";
import {
  buildRealPipeline,
  expectFormulation,
  solvePipeline,
} from "./e2e-helpers";
import { realClassifiedFeed } from "../request-assembly/helpers";

function sourceCoefficients(): Map<string, { cp: number; de: number }> {
  const feeds = ["alfalfa_hay_early_bloom", "oats_grain", "limestone"] as const;
  const coefficients = new Map<string, { cp: number; de: number }>();
  for (const feedId of feeds) {
    const feed = realClassifiedFeed(feedId);
    if (feed.cp.status !== "present" || feed.de.status !== "present") {
      throw new Error(`missing source analysis for ${feedId}`);
    }
    const cp = feed.cp.unit === "%" ? feed.cp.value * 10 : feed.cp.value;
    coefficients.set(feedId, { cp, de: feed.de.value });
  }
  return coefficients;
}

describe("Phase 16 real 500 kg horse scenario", () => {
  it("solves with real HiGHS and verifies presentation totals independently", async () => {
    const pipeline = buildRealPipeline();
    const { solve, presentation } = await solvePipeline(pipeline);

    expect(solve.ok).toBe(true);
    expect(solve.outcome).toBe("optimal");
    expect(solve.accepted?.verification.variableCount).toBe(3);
    expect(solve.accepted?.verification.constraintCount).toBe(3);

    const formulation = expectFormulation(presentation);
    expect(formulation.totals.dfi.lower).toBe(7.5);
    expect(formulation.totals.dfi.upper).toBe(10);
    expect(formulation.totals.dfi.actual).toBeGreaterThanOrEqual(7.5 - 1e-9);
    expect(formulation.totals.dfi.actual).toBeLessThanOrEqual(10 + 1e-9);
    expect(formulation.totals.cp.value).toBeGreaterThanOrEqual(630 - 1e-9);
    expect(formulation.totals.de.value).toBeGreaterThanOrEqual(16.7 - 1e-9);
    expect(Number.isFinite(formulation.totals.quantity.value)).toBe(true);
    expect(formulation.totals.quantity.value).toBeCloseTo(
      formulation.totals.asFedQuantity.value,
      10,
    );
    expect(formulation.objective.type).toBe("feasibility-only");
    expect(formulation.objective.summary).toContain("not a least-cost result");
    expect(formulation.totals.cost.kind).toBe("missing");
    expect(formulation.totals.missingFields).toContain("cost");
    expect(formulation.totals.missingFields).toContain("dmQuantity");

    const coefficients = sourceCoefficients();
    const expectedCp = formulation.ingredients.reduce(
      (sum, ingredient) =>
        sum +
        ingredient.quantity.value *
          (coefficients.get(ingredient.sourceFeedId)?.cp ?? 0),
      0,
    );
    const expectedDe = formulation.ingredients.reduce(
      (sum, ingredient) =>
        sum +
        ingredient.quantity.value *
          (coefficients.get(ingredient.sourceFeedId)?.de ?? 0),
      0,
    );
    expect(formulation.totals.cp.value).toBeCloseTo(expectedCp, 9);
    expect(formulation.totals.de.value).toBeCloseTo(expectedDe, 9);
    expect(formulation.constraints.every((c) => c.status === "verified")).toBe(
      true,
    );
  });
});
