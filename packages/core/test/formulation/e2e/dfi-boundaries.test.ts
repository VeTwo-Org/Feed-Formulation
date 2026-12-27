import { describe, expect, it } from "vitest";
import {
  buildSyntheticModelFixture,
  expectFormulation,
  expectTotals,
  solveModel,
} from "./e2e-helpers";

describe("Phase 16 DFI boundary fixtures", () => {
  it("sits on the lower DFI bound with a minimize objective", async () => {
    const assembled = buildSyntheticModelFixture({
      cp: 1200,
      de: 24,
      dfiLower: 4,
      dfiUpper: 10,
      costA: 1,
      costB: 10,
    });
    expect(assembled.ok).toBe(true);
    if (!assembled.ok) return;

    const { solve, presentation } = await solveModel(assembled.model);
    expect(solve.ok).toBe(true);
    expect(solve.outcome).toBe("optimal");

    const formulation = expectFormulation(presentation);
    expect(formulation.totals.dfi.actual).toBeCloseTo(4, 10);
    expect(formulation.totals.dfi.lower).toBe(4);
    expect(formulation.totals.dfi.upper).toBe(10);
    expectTotals(formulation, {
      quantity: 4,
      cp: 1200,
      de: 24,
      dfi: 4,
    });
    expect(
      formulation.ingredients.find(
        (ingredient) => ingredient.sourceFeedId === "feed_a",
      )?.quantity.value,
    ).toBeCloseTo(4, 10);
    expect(
      formulation.ingredients.find(
        (ingredient) => ingredient.sourceFeedId === "feed_b",
      )?.quantity.value,
    ).toBeCloseTo(0, 10);
    expect(
      formulation.constraints.find((c) => c.id === "dfi-total")?.residualLower,
    ).toBeCloseTo(0, 9);
  });

  it("sits on the upper DFI bound with a maximize objective", async () => {
    const assembled = buildSyntheticModelFixture({
      cp: 1200,
      de: 24,
      dfiLower: 4,
      dfiUpper: 10,
      costA: 1,
      costB: 0.0001,
      maximize: true,
    });
    expect(assembled.ok).toBe(true);
    if (!assembled.ok) return;

    const { solve, presentation } = await solveModel(assembled.model);
    expect(solve.ok).toBe(true);
    expect(solve.outcome).toBe("optimal");

    const formulation = expectFormulation(presentation);
    expect(formulation.totals.dfi.actual).toBeCloseTo(10, 10);
    expect(formulation.totals.dfi.lower).toBe(4);
    expect(formulation.totals.dfi.upper).toBe(10);
    expectTotals(formulation, {
      quantity: 10,
      cp: 3000,
      de: 60,
      dfi: 10,
    });
    expect(
      formulation.ingredients.find(
        (ingredient) => ingredient.sourceFeedId === "feed_a",
      )?.quantity.value,
    ).toBeCloseTo(10, 10);
    expect(
      formulation.ingredients.find(
        (ingredient) => ingredient.sourceFeedId === "feed_b",
      )?.quantity.value,
    ).toBeCloseTo(0, 10);
    expect(
      formulation.constraints.find((c) => c.id === "dfi-total")?.residualUpper,
    ).toBeCloseTo(0, 9);
  });
});
