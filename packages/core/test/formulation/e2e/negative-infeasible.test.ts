import { describe, expect, it } from "vitest";
import {
  assembleFormulationRequest,
  buildFormulationPresentation,
  reconstructSolverResult,
  solveFormulationModel,
  validateFormulationModel,
} from "../../../calc/formulation";
import { validateFormulationRequest } from "../../../calc/formulation/validation";
import { buildModel } from "../model-validation/helpers";
import {
  TEST_POLICY,
  fakeBackend,
  solveFake,
  solveInfeasible,
} from "../resultReconstruction/helpers";
import { buildSyntheticPipeline, expectFailure } from "./e2e-helpers";
import { assembleRequest, syntheticFeedWith } from "../normalization/helpers";
import { normalizeFormulationRequest } from "../../../calc/formulation/normalization";
import {
  realClassifiedFeed,
  realHorseResult,
  realHorseResultMissingCp,
  realHorseResultFailed,
  selection,
} from "../request-assembly/helpers";
import type {
  FormulationModel,
  HorseRequirementsAdapterResult,
  SolverResult,
} from "../../../calc/formulation";
import { adaptHorseRequirementsFromStatusInput } from "../../../calc/formulation/horseRequirements";

type MutableAccepted = {
  variableValues: Record<string, number>;
  objectiveValue: number;
};

function corruptAccepted(
  solve: SolverResult,
  mutate: (accepted: NonNullable<SolverResult["accepted"]>) => void,
): SolverResult {
  const cloned = structuredClone(solve);
  const accepted = cloned.accepted;
  if (!accepted) throw new Error("expected an accepted solution");
  mutate(accepted as unknown as MutableAccepted);
  return cloned;
}

describe("Phase 16 negative, infeasible, and corrupted results", () => {
  it("proves infeasibility before calling a backend", async () => {
    const model = buildModel({
      dfiLower: 0,
      dfiUpper: 2,
      cpRequirement: {
        semantics: "minimum",
        value: 500,
        unit: "g/day",
        source: "synthetic fixture (clearly labeled)",
      },
      deRequirement: {
        semantics: "minimum",
        value: 10,
        unit: "Mcal/day",
        source: "synthetic fixture (clearly labeled)",
      },
    });
    const validation = validateFormulationModel(model);
    expect(validation.ok).toBe(false);
    if (validation.ok) return;
    expect(validation.analysis.feasibility).toBe("proven-infeasible");
    expect(
      validation.blocking.some((d) => d.code === "MODEL_INFEASIBLE_PROVEN"),
    ).toBe(true);

    const calls: Array<{ readonly input: unknown; readonly options: unknown }> =
      [];
    const backend = fakeBackend(() => {
      throw new Error("backend must not run for a proven-infeasible model");
    }, calls);
    const solve = await solveFormulationModel(model, {}, backend);

    expect(solve.outcome).toBe("infeasible");
    expect(solve.failureStage).toBeNull();
    expect(calls).toHaveLength(0);
  });

  it("maps a controlled infeasible backend outcome to a table-free failure", async () => {
    const model = buildModel();
    const solve = await solveInfeasible(model);
    const outcome = reconstructSolverResult(solve, {
      model,
      numericalPolicy: TEST_POLICY,
    });
    const presentation = buildFormulationPresentation(outcome, { model });

    expectFailure(presentation);
    expect(presentation.reason).toBe("infeasible");
    expect(presentation.solverOutcome).toBe("infeasible");
  });

  it("rejects corrupted accepted results without zero-filling or tables", async () => {
    const pipeline = buildSyntheticPipeline({
      id: "e2e-corrupted",
      cp: 1400,
      de: 24,
      dfiLower: 10,
      dfiUpper: 10,
      costA: 1,
      costB: 2,
    });
    const cases: Array<{
      readonly name: string;
      readonly mutate: (accepted: MutableAccepted) => void;
      readonly objectiveValue: number;
    }> = [
      {
        name: "negative",
        mutate: (accepted) => {
          accepted.variableValues["feedQty:item-a"] = -1;
        },
        objectiveValue: 14,
      },
      {
        name: "NaN",
        mutate: (accepted) => {
          accepted.variableValues["feedQty:item-a"] = Number.NaN;
        },
        objectiveValue: 14,
      },
      {
        name: "infinite",
        mutate: (accepted) => {
          accepted.variableValues["feedQty:item-a"] = Number.POSITIVE_INFINITY;
        },
        objectiveValue: 14,
      },
      {
        name: "missing variable",
        mutate: (accepted) => {
          delete accepted.variableValues["feedQty:item-a"];
        },
        objectiveValue: 14,
      },
      {
        name: "constraint violation",
        mutate: (accepted) => {
          accepted.variableValues["feedQty:item-a"] = 20;
          accepted.variableValues["feedQty:item-b"] = 20;
        },
        objectiveValue: 60,
      },
      {
        name: "objective mismatch",
        mutate: () => {},
        objectiveValue: 999,
      },
    ];

    for (const testCase of cases) {
      const valid = await solveFake(pipeline.model, [6, 4], 14);
      const corrupted = corruptAccepted(valid, testCase.mutate);
      if (testCase.name === "objective mismatch") {
        corrupted.accepted!.objectiveValue = testCase.objectiveValue;
      }
      const outcome = reconstructSolverResult(corrupted, {
        model: pipeline.model,
        request: pipeline.request,
        numericalPolicy: TEST_POLICY,
      });
      const presentation = buildFormulationPresentation(outcome, {
        model: pipeline.model,
      });

      expectFailure(presentation);
      expect(presentation.status).not.toBe("accepted");
    }
  });

  it("maps timeout and unbounded outcomes without claiming feasibility", async () => {
    const pipeline = buildSyntheticPipeline({
      id: "e2e-outcomes",
      cp: 1400,
      de: 24,
      dfiLower: 10,
      dfiUpper: 10,
      costA: 1,
      costB: 2,
    });
    const timeout = await solveFake(pipeline.model, [6, 4], 14, {
      status: "timeLimit",
    });
    const timeoutOutcome = reconstructSolverResult(timeout, {
      model: pipeline.model,
      request: pipeline.request,
      numericalPolicy: TEST_POLICY,
    });
    const timeoutPresentation = buildFormulationPresentation(timeoutOutcome, {
      model: pipeline.model,
    });
    expectFailure(timeoutPresentation);
    expect(timeoutPresentation.reason).toBe("timeout_or_iteration_limit");

    const unbounded = await solveFake(pipeline.model, [6, 4], 14, {
      status: "unbounded",
    });
    const unboundedOutcome = reconstructSolverResult(unbounded, {
      model: pipeline.model,
      request: pipeline.request,
      numericalPolicy: TEST_POLICY,
    });
    const unboundedPresentation = buildFormulationPresentation(
      unboundedOutcome,
      {
        model: pipeline.model,
      },
    );
    expectFailure(unboundedPresentation);
    expect(unboundedPresentation.reason).toBe("unbounded");
  });

  it("rejects duplicate selected item ids and missing requirement observations", async () => {
    const duplicate = assembleFormulationRequest({
      identity: { id: "e2e-duplicate", schemaVersion: "1.0" },
      horse: realHorseResult(500),
      selectedFeeds: [
        selection("same", realClassifiedFeed("alfalfa_hay_early_bloom")),
        selection("same", realClassifiedFeed("oats_grain")),
      ],
      settings: { quantityBasis: "kgAsFedPerDay" },
    });
    expect(duplicate.ok).toBe(false);
    if (duplicate.ok) return;
    expect(
      duplicate.diagnostics.some(
        (diagnostic) => diagnostic.code === "DUPLICATE_SELECTED_ITEM_ID",
      ),
    ).toBe(true);

    const missing = assembleFormulationRequest({
      identity: { id: "e2e-missing-requirement", schemaVersion: "1.0" },
      horse: realHorseResultMissingCp(500),
      selectedFeeds: [
        selection("item-0", realClassifiedFeed("alfalfa_hay_early_bloom")),
        selection("item-1", realClassifiedFeed("oats_grain")),
      ],
      settings: { quantityBasis: "kgAsFedPerDay" },
    });
    expect(missing.ok).toBe(true);
    if (!missing.ok) return;
    const validation = validateFormulationRequest(missing.request);
    expect(validation.ok).toBe(false);
    if (validation.ok) return;
    expect(
      validation.blocking.map((d) => d.code),
      `missing CP validation codes: ${validation.blocking.map((d) => d.code).join(", ")}`,
    ).toContain("UNRESOLVED_CP_REQUIREMENT");
  });

  it("rejects empty selections, unresolved classifications, unsupported units, and species", async () => {
    const empty = assembleFormulationRequest({
      identity: { id: "e2e-empty", schemaVersion: "1.0" },
      horse: realHorseResult(500),
      selectedFeeds: [],
      settings: { quantityBasis: "kgAsFedPerDay" },
    });
    expect(empty.ok).toBe(false);
    if (empty.ok) return;
    expect(empty.diagnostics.map((d) => d.code)).toContain("EMPTY_FEED_LIST");

    const unknown = assembleRequest(realHorseResult(500), [
      selection(
        "item-0",
        syntheticFeedWith({ classification: { status: "unknown" } }),
      ),
    ]);
    const unknownNormalized = normalizeFormulationRequest(unknown);
    expect(unknownNormalized.ok).toBe(false);
    if (unknownNormalized.ok) return;
    expect(
      unknownNormalized.blocking.some(
        (diagnostic) => diagnostic.code === "UNRESOLVED_FEED_CLASSIFICATION",
      ),
    ).toBe(true);

    const badUnit = assembleRequest(realHorseResult(500), [
      selection("item-0", syntheticFeedWith({ cp: { unit: "Mcal" } })),
    ]);
    const badUnitNormalized = normalizeFormulationRequest(badUnit);
    expect(badUnitNormalized.ok).toBe(false);
    if (badUnitNormalized.ok) return;
    expect(
      badUnitNormalized.blocking.some(
        (diagnostic) => diagnostic.code === "INCOMPATIBLE_UNIT_CONVERSION",
      ),
    ).toBe(true);

    const unsupportedSpecies = structuredClone(
      realHorseResult(500),
    ) as HorseRequirementsAdapterResult & {
      horse: { species: string };
    };
    unsupportedSpecies.horse.species = "cow";
    const species = assembleFormulationRequest({
      identity: { id: "e2e-species", schemaVersion: "1.0" },
      horse: unsupportedSpecies,
      selectedFeeds: [
        selection("item-0", realClassifiedFeed("alfalfa_hay_early_bloom")),
      ],
      settings: { quantityBasis: "kgAsFedPerDay" },
    });
    expect(species.ok).toBe(false);
    if (species.ok) return;
    expect(
      species.diagnostics.some(
        (diagnostic) => diagnostic.code === "UNSUPPORTED_SPECIES",
      ),
    ).toBe(true);
  });

  it("rejects an invalid animal status before solving", () => {
    const result = adaptHorseRequirementsFromStatusInput({
      species: "horse",
      season: "summer",
      ageInMonths: 1,
      sex: "female",
      productionCategory: "maintained",
      maintenanceLevel: "average",
      weightKg: 500,
    });
    expect(result.state).toBe("failed");
    expect(
      result.diagnostics.map((d) => d.code),
      `invalid status codes: ${result.diagnostics.map((d) => d.code).join(", ")}`,
    ).toContain("UPSTREAM_STATUS_FAILURE");
  });

  it("rejects a failed horse requirement adapter before solving", () => {
    const failed = realHorseResultFailed();
    expect(failed.state).toBe("failed");
    expect(
      failed.diagnostics.some((d) => d.code === "INVALID_REQUIREMENT_VALUE"),
    ).toBe(true);
  });

  it("rejects malformed model structures before solving", async () => {
    const cases: Array<{
      readonly name: string;
      readonly mutate: (model: FormulationModel) => void;
      readonly code: string;
    }> = [
      {
        name: "negative variable bound",
        mutate: (model) => {
          model.variables[0].lowerBound = -1;
        },
        code: "INVALID_MODEL_BOUNDS",
      },
      {
        name: "non-finite variable bound",
        mutate: (model) => {
          model.variables[0].lowerBound = Number.NaN;
        },
        code: "NON_FINITE_NUMERIC_VALUE",
      },
      {
        name: "reversed DFI bounds",
        mutate: (model) => {
          model.constraints[0].lowerBound = 20;
          model.constraints[0].upperBound = 10;
        },
        code: "INVALID_MODEL_BOUNDS",
      },
      {
        name: "duplicate model id",
        mutate: (model) => {
          model.variables[1].variableId = model.variables[0].variableId;
        },
        code: "DUPLICATE_MODEL_ID",
      },
    ];

    for (const testCase of cases) {
      const model = buildModel();
      const clone = structuredClone(model) as FormulationModel;
      testCase.mutate(clone);
      const validation = validateFormulationModel(clone);
      expect(validation.ok).toBe(false);
      if (validation.ok) continue;
      expect(
        validation.blocking.map((d) => d.code),
        `${testCase.name} expected ${testCase.code}, got ${validation.blocking
          .map((d) => d.code)
          .join(", ")}`,
      ).toContain(testCase.code);
    }
  });
});
