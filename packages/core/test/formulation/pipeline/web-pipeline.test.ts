import { describe, expect, it } from "vitest";

import {
  runFormulationPipeline,
  type FeasibilityObjectiveApproval,
  type SolverBackend,
  type SolverBackendResult,
} from "../../../calc/formulation";
import horseFeeds from "../../../../feed-data-horse/feeds.json";

const APPROVAL: FeasibilityObjectiveApproval = {
  policy: "feasibility",
  approved: true,
  approvalSource: "test-only explicit feasibility approval",
};

const ADULT_AVERAGE_PARAMETERS = {
  ageInMonths: 60,
  sex: "female",
  productionCategory: "maintained",
  maintenanceLevel: "average",
} as const;

const REAL_FEEDS = [
  "alfalfa_hay_early_bloom",
  "oats_grain",
  "limestone",
] as const;

describe("server-side formulation pipeline", () => {
  it("runs the real 500 kg adult_average feasibility-only scenario", async () => {
    const result = await runFormulationPipeline({
      parameters: { ...ADULT_AVERAGE_PARAMETERS },
      weightKg: 500,
      season: "summer",
      feedIds: [...REAL_FEEDS],
      expectedStatusId: "adult_average",
      requestId: "pipeline-real-500",
      approval: APPROVAL,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error(result.message);

    expect(result.presentation.kind).toBe("formulation");
    if (result.presentation.kind !== "formulation") return;
    const formulation = result.presentation;

    expect(formulation.totals.dfi.lower).toBe(7.5);
    expect(formulation.totals.dfi.upper).toBe(10);
    expect(formulation.totals.cp.value).toBeGreaterThanOrEqual(630 - 1e-9);
    expect(formulation.totals.de.value).toBeGreaterThanOrEqual(16.7 - 1e-9);
    expect(formulation.objective.type).toBe("feasibility-only");
    expect(formulation.objective.summary).toContain("not a least-cost result");
    expect(formulation.totals.cost.kind).toBe("missing");
    expect(formulation.totals.missingFields).toContain("cost");
    expect(formulation.totals.missingFields).toContain("dmQuantity");
    expect(formulation.constraints.every((c) => c.status === "verified")).toBe(
      true,
    );

    let quantity = 0;
    let cp = 0;
    let de = 0;
    for (const ingredient of formulation.ingredients) {
      quantity += ingredient.quantity.value;
      cp += ingredient.cpContribution;
      de += ingredient.deContribution;
    }
    expect(quantity).toBeCloseTo(formulation.totals.quantity.value, 9);
    expect(cp).toBeCloseTo(formulation.totals.cp.value, 9);
    expect(de).toBeCloseTo(formulation.totals.de.value, 9);

    // Independent hand calculation from canonical feed analyses: CP is reported
    // as % as-fed, so g/kg as-fed = % * 10; DE is already Mcal/kg as-fed.
    const canonical = horseFeeds as Record<string, { cp: number; de: number }>;
    let handCp = 0;
    let handDe = 0;
    for (const ingredient of formulation.ingredients) {
      const feed = canonical[ingredient.sourceFeedId];
      expect(feed).toBeDefined();
      const cpPerKg = feed.cp * 10;
      const dePerKg = feed.de;
      expect(ingredient.cpContribution).toBeCloseTo(
        ingredient.quantity.value * cpPerKg,
        9,
      );
      expect(ingredient.deContribution).toBeCloseTo(
        ingredient.quantity.value * dePerKg,
        9,
      );
      handCp += ingredient.quantity.value * cpPerKg;
      handDe += ingredient.quantity.value * dePerKg;
    }
    expect(formulation.totals.cp.value).toBeCloseTo(handCp, 9);
    expect(formulation.totals.de.value).toBeCloseTo(handDe, 9);
    expect(formulation.totals.asFedQuantity.value).toBeCloseTo(quantity, 9);
    expect(formulation.totals.dmQuantity.kind).toBe("missing");
  });

  it("verifies a small hand-calculated feasible ration end to end", async () => {
    // Test-only backend returns a fixed feasible primal for the real catalog:
    // 6 kg alfalfa + 2 kg oats + 1 kg limestone = 9 kg as-fed DFI.
    // Hand calculation from canonical feeds.json:
    //   CP = 6*18*10 + 2*11.8*10 + 1*0*10 = 1080 + 236 + 0 = 1316 g/day
    //   DE = 6*2.24 + 2*2.85 + 1*0 = 13.44 + 5.7 = 19.14 Mcal/day
    const fixedBackend: SolverBackend = {
      id: "hand-calculated-fixture",
      version: "test",
      solve: async (): Promise<SolverBackendResult> => ({
        status: "optimal",
        variableValues: [6, 2, 1],
        objectiveValue: 0,
        primalAvailable: true,
        tolerances: { primalFeasibility: 1e-7, dualFeasibility: 1e-7 },
        backendVersion: "hand-calculated-fixture-1",
      }),
    };

    const result = await runFormulationPipeline({
      parameters: { ...ADULT_AVERAGE_PARAMETERS },
      weightKg: 500,
      season: "summer",
      feedIds: [...REAL_FEEDS],
      expectedStatusId: "adult_average",
      requestId: "pipeline-hand-calculated",
      approval: APPROVAL,
      backend: fixedBackend,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error(result.message);
    expect(result.presentation.kind).toBe("formulation");
    if (result.presentation.kind !== "formulation") return;
    const formulation = result.presentation;

    expect(
      formulation.ingredients.map((ingredient) => [
        ingredient.sourceFeedId,
        ingredient.quantity.value,
        ingredient.quantityUnit,
        ingredient.quantityBasis,
      ]),
    ).toEqual([
      ["alfalfa_hay_early_bloom", 6, "kg/day", "kgAsFedPerDay"],
      ["oats_grain", 2, "kg/day", "kgAsFedPerDay"],
      ["limestone", 1, "kg/day", "kgAsFedPerDay"],
    ]);
    expect(formulation.totals.quantity.value).toBeCloseTo(9, 9);
    expect(formulation.totals.asFedQuantity).toEqual({
      kind: "present",
      value: 9,
    });
    expect(formulation.totals.cp.value).toBeCloseTo(1316, 9);
    expect(formulation.totals.de.value).toBeCloseTo(19.14, 9);
    expect(
      formulation.ingredients.map((ingredient) => ingredient.cpContribution),
    ).toEqual([1080, 236, 0]);
    const deContributions = formulation.ingredients.map(
      (ingredient) => ingredient.deContribution,
    );
    expect(deContributions[0]).toBeCloseTo(13.44, 9);
    expect(deContributions[1]).toBeCloseTo(5.7, 9);
    expect(deContributions[2]).toBe(0);
    expect(formulation.constraints.every((c) => c.status === "verified")).toBe(
      true,
    );
    expect(
      formulation.constraints.find((c) => c.id === "dfi-total")?.displays
        .actual,
    ).toBe("9");
    expect(formulation.totals.dmQuantity.kind).toBe("missing");
  });

  it("rejects a selected status that does not match the derived status", async () => {
    const result = await runFormulationPipeline({
      parameters: { ...ADULT_AVERAGE_PARAMETERS },
      weightKg: 500,
      season: "summer",
      feedIds: [...REAL_FEEDS],
      expectedStatusId: "growing_6m",
      requestId: "pipeline-status-mismatch",
      approval: APPROVAL,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.stage).toBe("status");
    expect(result.code).toBe("STATUS_PARAMETER_MISMATCH");
  });

  it("rejects invalid weight and season without defaulting", async () => {
    const zeroWeight = await runFormulationPipeline({
      parameters: { ...ADULT_AVERAGE_PARAMETERS },
      weightKg: 0,
      season: "summer",
      feedIds: [...REAL_FEEDS],
      requestId: "pipeline-zero-weight",
      approval: APPROVAL,
    });
    expect(zeroWeight.ok).toBe(false);
    if (zeroWeight.ok) return;
    expect(zeroWeight.stage).toBe("input");
    expect(zeroWeight.code).toBe("INVALID_REQUEST_STRUCTURE");

    const badSeason = await runFormulationPipeline({
      parameters: { ...ADULT_AVERAGE_PARAMETERS },
      weightKg: 500,
      season: "spring" as never,
      feedIds: [...REAL_FEEDS],
      requestId: "pipeline-bad-season",
      approval: APPROVAL,
    });
    expect(badSeason.ok).toBe(false);
    if (badSeason.ok) return;
    expect(badSeason.stage).toBe("input");
    expect(badSeason.code).toBe("INVALID_REQUEST_STRUCTURE");
  });

  it("rejects an unknown feed without inventing a record", async () => {
    const result = await runFormulationPipeline({
      parameters: { ...ADULT_AVERAGE_PARAMETERS },
      weightKg: 500,
      season: "summer",
      feedIds: ["definitely_not_a_feed"],
      requestId: "pipeline-unknown-feed",
      approval: APPROVAL,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.stage).toBe("feeds");
    expect(result.code).toBe("UNKNOWN_FEED_ID");
  });

  it("returns a table-free infeasible presentation for an unmeetable ration", async () => {
    const result = await runFormulationPipeline({
      parameters: { ...ADULT_AVERAGE_PARAMETERS },
      weightKg: 500,
      season: "summer",
      feedIds: ["limestone"],
      requestId: "pipeline-infeasible",
      approval: APPROVAL,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.presentation?.kind).toBe("failure");
    if (result.presentation?.kind !== "failure") return;
    expect(result.presentation.reason).toBe("infeasible");
    expect(result.presentation).not.toHaveProperty("ingredients");
    expect(result.presentation).not.toHaveProperty("totals");
  });

  it("fails closed without a valid feasibility approval", async () => {
    const result = await runFormulationPipeline({
      parameters: { ...ADULT_AVERAGE_PARAMETERS },
      weightKg: 500,
      season: "summer",
      feedIds: [...REAL_FEEDS],
      requestId: "pipeline-no-approval",
      approval: {
        policy: "feasibility",
        approved: false,
        approvalSource: "",
      },
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.stage).toBe("model");
    expect(
      ["MISSING_OBJECTIVE_POLICY", "OBJECTIVE_POLICY_UNRESOLVED"].includes(
        result.code,
      ),
    ).toBe(true);
  });

  it("surfaces solver backend failures without partial results", async () => {
    const failingBackend: SolverBackend = {
      id: "fake-failing",
      version: "test",
      solve: async (): Promise<SolverBackendResult> => ({
        status: "error",
        objectiveValue: null,
        primalAvailable: false,
        tolerances: { primalFeasibility: 1e-7, dualFeasibility: 1e-7 },
        message: "test backend failure",
      }),
    };

    const result = await runFormulationPipeline({
      parameters: { ...ADULT_AVERAGE_PARAMETERS },
      weightKg: 500,
      season: "summer",
      feedIds: [...REAL_FEEDS],
      requestId: "pipeline-backend-failure",
      approval: APPROVAL,
      backend: failingBackend,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.stage).toBe("solver");
    expect(result.presentation?.kind).toBe("failure");
    if (result.presentation?.kind !== "failure") return;
    // A solver failure is distinct from a proven constraint conflict.
    expect(result.presentation.reason).toBe("solver_error");
    expect(result.presentation.reason).not.toBe("infeasible");
    expect(result.presentation).not.toHaveProperty("ingredients");
    expect(result.presentation).not.toHaveProperty("totals");
  });
});
