import { describe, expect, it } from "vitest";
import {
  buildFormulationPresentation,
  reconstructSolverResult,
} from "../../../calc/formulation";
import {
  buildModel,
  realModel,
  costObjective,
} from "../model-validation/helpers";
import { real500Request } from "../normalization/helpers";
import {
  TEST_POLICY,
  solveFake,
  solveInfeasible,
} from "../resultReconstruction/helpers";

async function acceptedFeasibility() {
  const model = realModel();
  const result = await solveFake(model, [6, 2, 1], 0);
  const outcome = reconstructSolverResult(result, {
    model,
    request: real500Request(),
    numericalPolicy: TEST_POLICY,
  });
  return { outcome, model };
}

async function acceptedCost() {
  const base = realModel();
  const model = realModel(
    costObjective(
      base.variables.map((variable, index) => ({
        variableId: variable.variableId,
        coefficient: index + 1,
      })),
      { currency: "TEST" },
    ),
  );
  const result = await solveFake(model, [6, 2, 1], 13);
  const outcome = reconstructSolverResult(result, {
    model,
    request: real500Request(),
    numericalPolicy: TEST_POLICY,
  });
  return { outcome, model };
}

describe("Phase 15 formulation presentation", () => {
  it("builds an accepted formulation with raw and display values", async () => {
    const { outcome, model } = await acceptedFeasibility();
    const presentation = buildFormulationPresentation(outcome, { model });

    expect(presentation.kind).toBe("formulation");
    if (presentation.kind !== "formulation") return;
    expect(presentation.status).toBe("accepted");
    expect(presentation.ingredients).toHaveLength(3);
    expect(
      presentation.ingredients.map((ingredient) => ingredient.quantity.value),
    ).toEqual([6, 2, 1]);
    expect(presentation.totals.quantity.value).toBe(9);
    expect(presentation.totals.asFedQuantity.value).toBe(9);
    expect(presentation.totals.cp.value).toBe(1316);
    expect(presentation.totals.de.value).toBeCloseTo(19.14, 10);
    expect(presentation.totals.dfi.actual).toBe(9);
    expect(presentation.totals.dfi.lower).toBe(7.5);
    expect(presentation.totals.dfi.upper).toBe(10);
    expect(presentation.totals.cost.kind).toBe("missing");
    expect(presentation.objective.type).toBe("feasibility-only");
    expect(presentation.objective.summary).toContain("not a least-cost result");
    expect(presentation.constraints).toHaveLength(3);
    expect(presentation.constraints.map((constraint) => constraint.id)).toEqual(
      ["dfi-total", "cp-daily-total", "de-daily-total"],
    );
    expect(
      presentation.constraints.every(
        (constraint) => constraint.status === "verified",
      ),
    ).toBe(true);
    expect(presentation.totals.partial).toBe(false);
    expect(presentation.totals.missingFields).toContain("cost");
    expect(presentation.totals.missingFields).toContain("dmQuantity");
  });

  it("derives DFI/CP/DE constraint review when model metadata is not supplied", async () => {
    const { outcome } = await acceptedFeasibility();
    const presentation = buildFormulationPresentation(outcome);

    expect(presentation.kind).toBe("formulation");
    if (presentation.kind !== "formulation") return;
    expect(presentation.constraints).toHaveLength(3);
    const dfi = presentation.constraints.find(
      (constraint) => constraint.id === "dfi-total",
    );
    expect(dfi?.lowerBound).toBe(7.5);
    expect(dfi?.upperBound).toBe(10);
    expect(dfi?.actual).toBe(9);
    const cp = presentation.constraints.find(
      (constraint) => constraint.id === "cp-daily-total",
    );
    expect(cp?.lowerBound).toBeNull();
    expect(cp?.upperBound).toBeNull();
    expect(cp?.actual).toBe(1316);
  });

  it("keeps raw values separate from display formatting", async () => {
    const { outcome, model } = await acceptedFeasibility();
    const presentation = buildFormulationPresentation(outcome, {
      model,
      format: {
        locale: "en-US",
        rounding: { quantity: 0, nutrient: 0, currency: 0 },
      },
    });

    expect(presentation.kind).toBe("formulation");
    if (presentation.kind !== "formulation") return;
    expect(presentation.totals.quantity.value).toBe(9);
    expect(presentation.totals.quantityDisplay).toBe("9");
    expect(presentation.totals.cp.value).toBe(1316);
    expect(presentation.totals.cpDisplay).toBe("1,316");
    expect(presentation.ingredients[0].quantity.value).toBe(6);
    expect(presentation.ingredients[0].quantityDisplay).toBe("6");
  });

  it("preserves zero-quantity rows by default and can hide them for display", async () => {
    const model = buildModel();
    const result = await solveFake(model, [8, 0], 0);
    const outcome = reconstructSolverResult(result, {
      model,
      numericalPolicy: TEST_POLICY,
    });

    const defaultPresentation = buildFormulationPresentation(outcome, {
      model,
    });
    expect(defaultPresentation.kind).toBe("formulation");
    if (defaultPresentation.kind !== "formulation") return;
    expect(defaultPresentation.ingredients).toHaveLength(2);
    expect(
      defaultPresentation.ingredients.some(
        (ingredient) => ingredient.quantity.value === 0,
      ),
    ).toBe(true);
    expect(defaultPresentation.totals.quantity.value).toBe(8);

    const hiddenPresentation = buildFormulationPresentation(outcome, {
      model,
      format: { showZeroQuantityRows: false },
    });
    expect(hiddenPresentation.kind).toBe("formulation");
    if (hiddenPresentation.kind !== "formulation") return;
    expect(hiddenPresentation.ingredients).toHaveLength(1);
    expect(hiddenPresentation.totals.quantity.value).toBe(8);
  });

  it("represents missing DM and cost without zero-filling them", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const outcome = reconstructSolverResult(result, {
      model,
      numericalPolicy: TEST_POLICY,
    });

    const presentation = buildFormulationPresentation(outcome, { model });
    expect(presentation.kind).toBe("formulation");
    if (presentation.kind !== "formulation") return;
    expect(presentation.totals.dmQuantity.kind).toBe("missing");
    expect(presentation.totals.dmQuantityDisplay).toBeNull();
    expect(presentation.totals.missingFields).toContain("dmQuantity");
    expect(presentation.totals.partial).toBe(false);
  });

  it("builds a least-cost objective with per-feed cost contributions", async () => {
    const { outcome, model } = await acceptedCost();
    const presentation = buildFormulationPresentation(outcome, { model });

    expect(presentation.kind).toBe("formulation");
    if (presentation.kind !== "formulation") return;
    expect(presentation.objective.type).toBe("least-cost");
    expect(presentation.objective.reconstructedValue).toBe(13);
    expect(presentation.totals.cost.kind).toBe("present");
    expect(presentation.totals.cost.value).toBe(13);
    expect(
      presentation.ingredients.map(
        (ingredient) => ingredient.costContribution.value,
      ),
    ).toEqual([6, 4, 3]);
    expect(presentation.ingredients[0].costContributionDisplay).toContain("6");
  });

  it("omits the objective when the presentation policy requests it", async () => {
    const { outcome, model } = await acceptedFeasibility();
    const presentation = buildFormulationPresentation(outcome, {
      model,
      includeObjective: false,
    });

    expect(presentation.kind).toBe("formulation");
    if (presentation.kind !== "formulation") return;
    expect(presentation.objective.summary).toBe(
      "Objective omitted by presentation policy.",
    );
    expect(presentation.objective.reconstructedValue).toBeNull();
  });

  it("is deterministic and does not mutate the reconstruction outcome", async () => {
    const outcome = await acceptedFeasibility();
    const snapshot = structuredClone(outcome);
    Object.freeze(outcome);

    const first = buildFormulationPresentation(outcome, { model: realModel() });
    const second = buildFormulationPresentation(outcome, {
      model: realModel(),
    });

    expect(first).toEqual(second);
    expect(outcome).toEqual(snapshot);
  });

  it("returns an inconclusive failure when an accepted outcome is incomplete", async () => {
    const { outcome, model } = await acceptedFeasibility();
    const incomplete = {
      ...outcome,
      ingredients: null,
      totals: null,
      objective: null,
      verification: null,
    } as typeof outcome;
    const presentation = buildFormulationPresentation(incomplete, { model });

    expect(presentation.kind).toBe("failure");
    if (presentation.kind !== "failure") return;
    expect(presentation.status).toBe("inconclusive_missing_verification");
    expect(presentation.reason).toBe("missing_verification");
    expect("ingredients" in presentation).toBe(false);
    expect("totals" in presentation).toBe(false);
  });

  it("returns a failure without ingredient or total tables when policy is missing", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const outcome = reconstructSolverResult(result, {
      model,
      request: real500Request(),
    });
    const presentation = buildFormulationPresentation(outcome, { model });

    expect(presentation.kind).toBe("failure");
    if (presentation.kind !== "failure") return;
    expect(presentation.status).toBe("inconclusive_missing_verification");
    expect(presentation.reason).toBe("numerical_policy_unavailable");
    expect("ingredients" in presentation).toBe(false);
    expect("totals" in presentation).toBe(false);
    expect(presentation.diagnostics.length).toBeGreaterThan(0);
  });

  it("returns a failure without tables for an infeasible solver outcome", async () => {
    const model = realModel();
    const result = await solveInfeasible(model);
    const outcome = reconstructSolverResult(result, {
      model,
      request: real500Request(),
      numericalPolicy: TEST_POLICY,
    });
    const presentation = buildFormulationPresentation(outcome, { model });

    expect(presentation.kind).toBe("failure");
    if (presentation.kind !== "failure") return;
    expect(presentation.status).toBe("unavailable_non_eligible_result");
    expect(presentation.reason).toBe("infeasible");
    expect(presentation.solverOutcome).toBe("infeasible");
    expect("ingredients" in presentation).toBe(false);
    expect("totals" in presentation).toBe(false);
  });

  it("returns a timeout failure without claiming infeasibility", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0, {
      status: "timeLimit",
    });
    const outcome = reconstructSolverResult(result, {
      model,
      request: real500Request(),
      numericalPolicy: TEST_POLICY,
    });
    const presentation = buildFormulationPresentation(outcome, { model });

    expect(presentation.kind).toBe("failure");
    if (presentation.kind !== "failure") return;
    expect(presentation.status).toBe("unavailable_non_eligible_result");
    expect(presentation.reason).toBe("timeout_or_iteration_limit");
    expect("ingredients" in presentation).toBe(false);
    expect("totals" in presentation).toBe(false);
  });

  it("returns a model mismatch failure without tables", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const outcome = reconstructSolverResult(result, {
      model,
      request: real500Request(),
      expectedModelFingerprint: "0".repeat(64),
      numericalPolicy: TEST_POLICY,
    });
    const presentation = buildFormulationPresentation(outcome, { model });

    expect(presentation.kind).toBe("failure");
    if (presentation.kind !== "failure") return;
    expect(presentation.status).toBe("rejected_policy_violation");
    expect(presentation.reason).toBe("model_identity_mismatch");
    expect("ingredients" in presentation).toBe(false);
    expect("totals" in presentation).toBe(false);
  });

  it("returns a missing verification failure without tables", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const incomplete = structuredClone(result);
    incomplete.model = null;
    const outcome = reconstructSolverResult(incomplete, {
      request: real500Request(),
      numericalPolicy: TEST_POLICY,
    });
    const presentation = buildFormulationPresentation(outcome, { model });

    expect(presentation.kind).toBe("failure");
    if (presentation.kind !== "failure") return;
    expect(presentation.status).toBe("inconclusive_missing_verification");
    expect(presentation.reason).toBe("missing_verification");
    expect("ingredients" in presentation).toBe(false);
    expect("totals" in presentation).toBe(false);
  });

  it("handles invalid presentation input without inventing a table", () => {
    const presentation = buildFormulationPresentation(null as never);

    expect(presentation.kind).toBe("failure");
    if (presentation.kind !== "failure") return;
    expect(presentation.status).toBe("rejected_invalid_input");
    expect(presentation.reason).toBe("invalid_input");
    expect("ingredients" in presentation).toBe(false);
    expect("totals" in presentation).toBe(false);
  });
});
