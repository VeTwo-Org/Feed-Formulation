import { describe, expect, it } from "vitest";
import {
  buildFormulationPresentation,
  reconstructSolverResult,
} from "../../../calc/formulation";
import { buildModel } from "../model-validation/helpers";
import { TEST_POLICY, solveFake } from "../resultReconstruction/helpers";
import {
  buildSyntheticPipeline,
  expectFormulation,
  solvePipeline,
} from "./e2e-helpers";

describe("Phase 16 presentation consistency", () => {
  it("reconciles ingredient rows, totals, objective, and constraints independently", async () => {
    const pipeline = buildSyntheticPipeline({
      id: "e2e-presentation",
      cp: 1400,
      de: 24,
      dfiLower: 10,
      dfiUpper: 10,
      costA: 1,
      costB: 2,
    });
    const { presentation } = await solvePipeline(pipeline);
    const formulation = expectFormulation(presentation);
    const expected = {
      synthetic_a: { quantity: 6, cp: 100, de: 2, cost: 1 },
      synthetic_b: { quantity: 4, cp: 200, de: 3, cost: 2 },
    };

    let sumQuantity = 0;
    let sumCp = 0;
    let sumDe = 0;
    let sumCost = 0;
    for (const ingredient of formulation.ingredients) {
      const item = expected[ingredient.sourceFeedId as keyof typeof expected];
      expect(item).toBeDefined();
      if (!item) continue;
      expect(ingredient.quantity.value).toBeCloseTo(item.quantity, 10);
      expect(ingredient.cpContribution).toBeCloseTo(
        item.quantity * item.cp,
        10,
      );
      expect(ingredient.deContribution).toBeCloseTo(
        item.quantity * item.de,
        10,
      );
      expect(ingredient.costContribution.kind).toBe("present");
      if (ingredient.costContribution.kind === "present") {
        expect(ingredient.costContribution.value).toBeCloseTo(
          item.quantity * item.cost,
          10,
        );
      }
      sumQuantity += ingredient.quantity.value;
      sumCp += ingredient.cpContribution;
      sumDe += ingredient.deContribution;
      if (ingredient.costContribution.kind === "present") {
        sumCost += ingredient.costContribution.value;
      }
    }

    expect(sumQuantity).toBeCloseTo(formulation.totals.quantity.value, 10);
    expect(sumCp).toBeCloseTo(formulation.totals.cp.value, 10);
    expect(sumDe).toBeCloseTo(formulation.totals.de.value, 10);
    expect(sumCost).toBeCloseTo(
      formulation.totals.cost.kind === "present"
        ? formulation.totals.cost.value
        : 0,
      10,
    );
    expect(formulation.totals.cost.value).toBe(14);
    expect(formulation.objective.reconstructedValue).toBe(14);
    expect(formulation.objective.solverReportedValue).toBe(14);
    expect(formulation.objective.difference).toBeCloseTo(0, 10);

    const dfi = formulation.constraints.find((c) => c.id === "dfi-total");
    const cp = formulation.constraints.find((c) => c.id === "cp-daily-total");
    const de = formulation.constraints.find((c) => c.id === "de-daily-total");
    expect(dfi?.actual).toBeCloseTo(sumQuantity, 10);
    expect(dfi?.lowerBound).toBe(10);
    expect(dfi?.upperBound).toBe(10);
    expect(cp?.actual).toBeCloseTo(sumCp, 10);
    expect(cp?.lowerBound).toBe(1400);
    expect(de?.actual).toBeCloseTo(sumDe, 10);
    expect(de?.lowerBound).toBe(24);
    expect(
      formulation.constraints.every(
        (constraint) => constraint.status === "verified",
      ),
    ).toBe(true);
  });

  it("keeps raw values and display rounding separate", async () => {
    const pipeline = buildSyntheticPipeline({
      id: "e2e-rounding",
      cp: 1400,
      de: 24,
      dfiLower: 10,
      dfiUpper: 10,
      costA: 1,
      costB: 2,
    });
    const { presentation } = await solvePipeline(pipeline);
    const formulation = expectFormulation(presentation);

    expect(formulation.totals.quantity.value).toBe(10);
    expect(formulation.totals.quantityDisplay).toBe("10");
    expect(formulation.totals.cp.value).toBe(1400);
    expect(formulation.totals.cpDisplay).toBe("1,400");
    expect(formulation.ingredients[0]?.quantity.value).toBe(6);
    expect(formulation.ingredients[0]?.quantityDisplay).toBe("6");
  });

  it("preserves and can hide zero-quantity rows without changing totals", async () => {
    const model = buildModel();
    const solve = await solveFake(model, [8, 0], 0);
    const outcome = reconstructSolverResult(solve, {
      model,
      numericalPolicy: TEST_POLICY,
    });

    const withZero = buildFormulationPresentation(outcome, { model });
    const withoutZero = buildFormulationPresentation(outcome, {
      model,
      format: { showZeroQuantityRows: false },
    });

    expect(withZero.kind).toBe("formulation");
    expect(withoutZero.kind).toBe("formulation");
    if (withZero.kind !== "formulation" || withoutZero.kind !== "formulation") {
      return;
    }
    expect(withZero.ingredients).toHaveLength(2);
    expect(withZero.ingredients.some((i) => i.quantity.value === 0)).toBe(true);
    expect(withZero.totals.quantity.value).toBe(8);
    expect(withZero.totals.cp.value).toBe(960);
    expect(withZero.totals.de.value).toBe(24);
    expect(withoutZero.ingredients).toHaveLength(1);
    expect(withoutZero.totals.quantity.value).toBe(8);
    expect(withoutZero.totals.cp.value).toBe(960);
    expect(withoutZero.totals.de.value).toBe(24);
  });
});
