import { describe, expect, it } from "vitest";
import {
  buildSyntheticPipeline,
  expectFormulation,
  expectQuantities,
  expectTotals,
  solvePipeline,
} from "./e2e-helpers";

describe("Phase 16 synthetic optimum end-to-end", () => {
  it("finds the unique 6/4 optimum with real HiGHS", async () => {
    const pipeline = buildSyntheticPipeline({
      id: "e2e-unique",
      cp: 1400,
      de: 24,
      dfiLower: 10,
      dfiUpper: 10,
      costA: 1,
      costB: 2,
    });
    const { solve, presentation } = await solvePipeline(pipeline);

    expect(solve.ok).toBe(true);
    expect(solve.outcome).toBe("optimal");
    expect(solve.accepted?.objectiveValue).toBe(14);

    const formulation = expectFormulation(presentation);
    expectQuantities(formulation, {
      synthetic_a: 6,
      synthetic_b: 4,
    });
    expectTotals(formulation, {
      quantity: 10,
      cp: 1400,
      de: 24,
      dfi: 10,
    });
    expect(formulation.objective.type).toBe("least-cost");
    expect(formulation.objective.reconstructedValue).toBe(14);
    expect(formulation.totals.cost.kind).toBe("present");
    expect(formulation.totals.cost.value).toBe(14);
    expect(formulation.constraints.every((c) => c.status === "verified")).toBe(
      true,
    );
    expect(
      formulation.constraints.find((c) => c.id === "cp-daily-total")
        ?.residualLower,
    ).toBeCloseTo(0, 9);
    expect(
      formulation.constraints.find((c) => c.id === "de-daily-total")
        ?.residualLower,
    ).toBeCloseTo(0, 9);
  });

  it("stops at the CP-limited 6/4 solution with DE slack", async () => {
    const pipeline = buildSyntheticPipeline({
      id: "e2e-cp-limited",
      cp: 1400,
      de: 20,
      dfiLower: 10,
      dfiUpper: 10,
      costA: 1,
      costB: 2,
    });
    const { presentation } = await solvePipeline(pipeline);

    const formulation = expectFormulation(presentation);
    expectQuantities(formulation, { synthetic_a: 6, synthetic_b: 4 });
    expectTotals(formulation, {
      quantity: 10,
      cp: 1400,
      de: 24,
      dfi: 10,
    });
    const cp = formulation.constraints.find((c) => c.id === "cp-daily-total");
    const de = formulation.constraints.find((c) => c.id === "de-daily-total");
    expect(cp?.residualLower).toBeCloseTo(0, 9);
    expect(de?.residualLower).toBeGreaterThan(1);
  });

  it("stops at the DE-limited 6/4 solution with CP slack", async () => {
    const pipeline = buildSyntheticPipeline({
      id: "e2e-de-limited",
      cp: 1200,
      de: 24,
      dfiLower: 10,
      dfiUpper: 10,
      costA: 1,
      costB: 2,
    });
    const { presentation } = await solvePipeline(pipeline);

    const formulation = expectFormulation(presentation);
    expectQuantities(formulation, { synthetic_a: 6, synthetic_b: 4 });
    expectTotals(formulation, {
      quantity: 10,
      cp: 1400,
      de: 24,
      dfi: 10,
    });
    const cp = formulation.constraints.find((c) => c.id === "cp-daily-total");
    const de = formulation.constraints.find((c) => c.id === "de-daily-total");
    expect(de?.residualLower).toBeCloseTo(0, 9);
    expect(cp?.residualLower).toBeGreaterThan(1);
  });

  it("does not assert a split for multiple optima", async () => {
    const pipeline = buildSyntheticPipeline({
      id: "e2e-ambiguous",
      cp: 1400,
      de: 24,
      dfiLower: 10,
      dfiUpper: 10,
      costA: 1,
      costB: 1,
    });
    const { presentation } = await solvePipeline(pipeline);

    const formulation = expectFormulation(presentation);
    expect(formulation.totals.quantity.value).toBeCloseTo(10, 10);
    expect(formulation.totals.cp.value).toBeGreaterThanOrEqual(1400 - 1e-9);
    expect(formulation.totals.de.value).toBeGreaterThanOrEqual(24 - 1e-9);
    expect(formulation.objective.reconstructedValue).toBeCloseTo(10, 9);
    const quantities = formulation.ingredients.map(
      (ingredient) => ingredient.quantity.value,
    );
    expect(quantities.reduce((sum, value) => sum + value, 0)).toBeCloseTo(
      10,
      9,
    );
    expect(
      quantities.every((value) => value >= -1e-9 && value <= 10 + 1e-9),
    ).toBe(true);
  });
});
