import { describe, expect, it } from "vitest";

import {
  assembleFormulationModel,
  assembleFormulationRequest,
  buildFormulationPresentation,
  normalizeFormulationRequest,
  reconstructSolverResult,
  solveFormulationModel,
  validateFormulationRequest,
  type ClassifiedFeedRecord,
  type DailyFeedIntakeResult,
  type FormulationRequest,
  type HorseRequirementsAdapterResult,
  type NutrientRequirementEntry,
  type NormalizedFormulationInput,
  type NumericalVerificationPolicy,
  type SolverResult,
} from "../../../calc/formulation";
import { generateNutrientCoefficients } from "../../../calc/formulation/coefficients";
import { generateDecisionVariables } from "../../../calc/formulation/decisionVariables";
import { buildDailyFeedIntakeConstraint } from "../../../calc/formulation/dfiConstraint";
import { buildHorseNutrientConstraints } from "../../../calc/formulation/nutrientConstraints";
import { resolveAnimalStatus } from "../../../calc/animal-status/engine";
import { nutrientRequirement } from "../../../calc/requirements/resolver";
import { dailyFeedIntake } from "../../../calc/consumption/workflow";
import { adaptHorseRequirements } from "../../../calc/formulation/horseRequirements";
import { approval } from "../model-validation/helpers";
import { TEST_POLICY } from "../resultReconstruction/helpers";
import {
  presentDescriptor,
  selection,
  syntheticFeedWithIdentity,
} from "../request-assembly/helpers";
import {
  expectFormulation,
  expectQuantities,
  expectTotals,
} from "./e2e-helpers";

//==============================================================================//
//  Independent mathematical oracle — feasibility-only                       //
//==============================================================================//
// This test verifies the solver's mathematics against values that are derived
// entirely by hand in this file. It does NOT import the engine's nutrient
// contribution, total, or reconstruction functions for its expected values.
//
// All fixture data is clearly labeled synthetic test data. It is isolated from
// production datasets and must not be treated as authoritative animal nutrition
// data.
//
// Case design (small, deterministic, feasible):
//
//   Feed A ("oracle_a"): CP 10% as-fed (= 100 g/kg), DE 2 Mcal/kg as-fed, DM 90%
//   Feed B ("oracle_b"): CP 20% as-fed (= 200 g/kg), DE 3 Mcal/kg as-fed, DM 85%
//   DFI bounds:          10 - 10 kg/day as-fed (exactly 10)
//   CP requirement:      1400 g/day minimum
//   DE requirement:      24 Mcal/day minimum
//   Variables:           feedQty:A, feedQty:B; lower 0; upper unbounded (null)
//   Objective:           feasibility-only (no cost; constraints fix the solution)
//
// Independent hand calculation (documented BEFORE running the solver):
//
//   Let x = kg/day of A, y = kg/day of B.
//
//   DFI:    x + y = 10                                          (kg/day)
//   CP:   100x + 200y = 1400     (g/day)  ->  x + 2y = 14
//   DE:    2x + 3y = 24          (Mcal/day)
//
//   Substitute y = 10 - x into the CP equation:
//       x + 2(10 - x) = 14  ->  x + 20 - 2x = 14  ->  x = 6,  y = 4.
//
//   Check DE: 2(6) + 3(4) = 12 + 12 = 24 Mcal/day  (binding, satisfied)
//
//   Expected result:
//     A = 6 kg/day, B = 4 kg/day, DFI = 10 kg/day,
//     CP = 6*100 + 4*200 = 600 + 800 = 1400 g/day,
//     DE = 6*2 + 4*3 = 12 + 12 = 24 Mcal/day.
//
//   Both CP and DE constraints bind exactly (residual ≈ 0). The solution is
//   unique: the three equations in two unknowns are consistent only at (6, 4).
//------------------------------------------------------------------------------//

function buildOracleHorse(): HorseRequirementsAdapterResult {
  const status = resolveAnimalStatus({
    species: "horse",
    season: "summer",
    ageInMonths: 60,
    sex: "female",
    productionCategory: "maintained",
    maintenanceLevel: "average",
    weightKg: 500,
  });
  if (!status.success) throw new Error(status.message);

  const base = nutrientRequirement({
    species: "horse",
    status: status.statusId,
    weightKg: 500,
  });
  if (!base.ok) throw new Error(base.message);

  const requirements = new Map(base.result.requirements);
  const cpEntry = requirements.get("cp");
  const deEntry = requirements.get("de");
  if (!cpEntry || !deEntry) throw new Error("synthetic CP/DE missing");

  requirements.set("cp", {
    ...cpEntry,
    value: 1400,
    unit: "g/day",
    sourceValue: 1400,
    sourceUnit: "g",
  } as NutrientRequirementEntry);
  requirements.set("de", {
    ...deEntry,
    value: 24,
    unit: "Mcal/day",
    sourceValue: 24,
    sourceUnit: "Mcal",
  } as NutrientRequirementEntry);

  const requirementsOutput: NutrientRequirementOutput = {
    ok: true,
    result: { ...base.result, requirements },
  };

  const baseDfi = dailyFeedIntake({
    species: "horse",
    status: status.statusId,
    weightKg: 500,
  });
  const dfiResult: DailyFeedIntakeResult = {
    ...baseDfi,
    dailyFeedIntake: {
      ...baseDfi.dailyFeedIntake,
      lowEnd: 10,
      highEnd: 10,
    },
  };

  return adaptHorseRequirements(
    { statusResult: status, weightKg: 500 },
    {
      nutrientRequirementFn: () => requirementsOutput,
      dailyFeedIntakeFn: () => dfiResult,
    },
  );
}

function buildOracleFeeds(): ReadonlyArray<ClassifiedFeedRecord> {
  return [
    syntheticFeedWithIdentity(
      {
        feedId: "oracle_a",
        displayName: "Oracle Feed A",
        speciesScope: "horse",
        sourceDataset: "synthetic fixture (clearly labeled)",
        sourceRef: "synthetic fixture (clearly labeled)",
      },
      {
        cp: presentDescriptor({
          value: 10,
          unit: "%",
          fieldPath: "cp",
          source: "synthetic fixture (clearly labeled)",
        }),
        de: presentDescriptor({
          value: 2,
          unit: "Mcal/kg",
          fieldPath: "de",
          source: "synthetic fixture (clearly labeled)",
        }),
        dryMatter: presentDescriptor({
          value: 90,
          fieldPath: "dm",
          source: "synthetic fixture (clearly labeled)",
        }),
      },
    ),
    syntheticFeedWithIdentity(
      {
        feedId: "oracle_b",
        displayName: "Oracle Feed B",
        speciesScope: "horse",
        sourceDataset: "synthetic fixture (clearly labeled)",
        sourceRef: "synthetic fixture (clearly labeled)",
      },
      {
        cp: presentDescriptor({
          value: 20,
          unit: "%",
          fieldPath: "cp",
          source: "synthetic fixture (clearly labeled)",
        }),
        de: presentDescriptor({
          value: 3,
          unit: "Mcal/kg",
          fieldPath: "de",
          source: "synthetic fixture (clearly labeled)",
        }),
        dryMatter: presentDescriptor({
          value: 85,
          fieldPath: "dm",
          source: "synthetic fixture (clearly labeled)",
        }),
      },
    ),
  ];
}

function buildOraclePipeline(): {
  readonly horse: HorseRequirementsAdapterResult;
  readonly request: FormulationRequest;
} {
  const horse = buildOracleHorse();
  if (horse.state !== "complete") {
    throw new Error(
      `oracle horse incomplete: ${horse.diagnostics
        .map((d) => d.code)
        .join(", ")}`,
    );
  }

  const assembled = assembleFormulationRequest({
    identity: { id: "oracle-independent-6-4", schemaVersion: "1.0" },
    horse,
    selectedFeeds: [
      selection("item-a", buildOracleFeeds()[0]),
      selection("item-b", buildOracleFeeds()[1]),
    ],
    settings: { quantityBasis: "kgAsFedPerDay", objectivePolicy: "feasibility" },
  });
  if (!assembled.ok) {
    throw new Error(
      `oracle assembly failed: ${assembled.diagnostics.map((d) => d.code).join(", ")}`,
    );
  }

  return { horse, request: assembled.request };
}

function runOracleStages(request: FormulationRequest) {
  const validated = validateFormulationRequest(request);
  if (!validated.ok) {
    throw new Error(
      `oracle validation failed: ${validated.blocking.map((d) => d.code).join(", ")}`,
    );
  }

  const normalized = normalizeFormulationRequest(validated.request);
  if (!normalized.ok) {
    throw new Error(
      `oracle normalization failed: ${normalized.blocking.map((d) => d.code).join(", ")}`,
    );
  }

  const coefficients = generateNutrientCoefficients(normalized.normalized);
  if (!coefficients.ok) {
    throw new Error(
      `oracle coefficients failed: ${coefficients.blocking.map((d) => d.code).join(", ")}`,
    );
  }

  const variables = generateDecisionVariables(coefficients);
  if (!variables.ok) {
    throw new Error(
      `oracle variables failed: ${variables.blocking.map((d) => d.code).join(", ")}`,
    );
  }

  const dfi = buildDailyFeedIntakeConstraint({
    variables: variables.variables,
    dfiLower: normalized.normalized.dfiLower,
    dfiUpper: normalized.normalized.dfiUpper,
  });
  if (!dfi.ok) {
    throw new Error(`oracle DFI failed: ${dfi.blocking.map((d) => d.code).join(", ")}`);
  }

  const nutrients = buildHorseNutrientConstraints({
    normalized: normalized.normalized,
    coefficients,
    variables,
  });
  if (!nutrients.ok) {
    throw new Error(
      `oracle nutrients failed: ${nutrients.blocking.map((d) => d.code).join(", ")}`,
    );
  }

  const model = assembleFormulationModel({
    variables,
    dfi,
    nutrients,
    objective: approval(),
  });
  if (!model.ok) {
    throw new Error(
      `oracle model assembly failed: ${model.blocking.map((d) => d.code).join(", ")}`,
    );
  }

  return { normalized, coefficients, variables, dfi, nutrients, model: model.model };
}

async function solveOracle(model: {
  readonly model: ReturnType<typeof runOracleStages>["model"];
  readonly normalized: NormalizedFormulationInput;
  readonly request: FormulationRequest;
}): Promise<{
  readonly solve: SolverResult;
  readonly outcome: ReturnType<typeof reconstructSolverResult>;
  readonly presentation: ReturnType<typeof buildFormulationPresentation>;
}> {
  const solve = await solveFormulationModel(model.model, {});
  const outcome = reconstructSolverResult(solve, {
    model: model.model,
    request: model.request,
    normalized: model.normalized,
    numericalPolicy: TEST_POLICY as NumericalVerificationPolicy,
  });
  const presentation = buildFormulationPresentation(outcome, { model: model.model });
  return { solve, outcome, presentation };
}

describe("Independent mathematical oracle — feasibility-only (hand-calculated)", () => {
  it("produces the hand-calculated 6/4 solution with real HiGHS", async () => {
    const { horse, request } = buildOraclePipeline();
    const stages = runOracleStages(request);
    const { solve, outcome, presentation } = await solveOracle({
      model: stages.model,
      normalized: stages.normalized.normalized,
      request,
    });

    expect(solve.ok).toBe(true);
    expect(outcome.status).toBe("accepted");

    const formulation = expectFormulation(presentation);

    // Quantities: hand-calculated A = 6, B = 4 (constraints fix the solution;
    // feasibility-only objective does not influence the allocation).
    expectQuantities(formulation, { oracle_a: 6, oracle_b: 4 });

    // Totals: hand-calculated DFI = 10, CP = 1400 g/day, DE = 24 Mcal/day.
    expectTotals(formulation, { quantity: 10, cp: 1400, de: 24, dfi: 10 });

    // Constraint statuses: all three verified and binding.
    expect(formulation.constraints.every((c) => c.status === "verified")).toBe(
      true,
    );
    const dfi = formulation.constraints.find((c) => c.id === "dfi-total");
    const cp = formulation.constraints.find((c) => c.id === "cp-daily-total");
    const de = formulation.constraints.find((c) => c.id === "de-daily-total");
    expect(dfi?.actual).toBeCloseTo(10, 9);
    expect(cp?.residualLower).toBeCloseTo(0, 9);
    expect(de?.residualLower).toBeCloseTo(0, 9);

    // Feasibility-only objective (not least-cost; no cost total).
    expect(formulation.objective.type).toBe("feasibility-only");
    expect(formulation.totals.cost.kind).toBe("missing");

    // Basis and units on every ingredient row (as-fed, kg/day).
    for (const ingredient of formulation.ingredients) {
      expect(ingredient.quantityBasis).toBe("kgAsFedPerDay");
      expect(ingredient.quantityUnit).toBe("kg/day");
    }

    // Ingredient-to-result mapping: source IDs match the submitted fixture IDs.
    expect(
      formulation.ingredients.map((i) => i.sourceFeedId),
    ).toEqual(["oracle_a", "oracle_b"]);

    // DM quantities are computed from feed DM values (90% and 85%);
    // the engine uses feed DM when available (no defaulting when missing).
    expect(formulation.totals.dmQuantity.kind).toBe("present");
  });
});
