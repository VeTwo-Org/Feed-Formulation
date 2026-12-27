import { expect } from "vitest";
import type { DailyFeedIntakeResult } from "../../../calc/consumption/workflow";
import { dailyFeedIntake } from "../../../calc/consumption/workflow";
import { resolveAnimalStatus } from "../../../calc/animal-status/engine";
import { nutrientRequirement } from "../../../calc/requirements/resolver";
import type { NutrientRequirementOutput } from "../../../calc/requirements/types";
import { adaptHorseRequirements } from "../../../calc/formulation/horseRequirements";
import type {
  ClassifiedFeedRecord,
  FormulationRequest,
  FormulationModel,
  HorseRequirementsAdapterResult,
  SolverBackendResult,
  SolverResult,
} from "../../../calc/formulation";
import {
  assembleFormulationModel,
  buildFormulationPresentation,
  reconstructSolverResult,
  solveFormulationModel,
} from "../../../calc/formulation";
import { assembleFormulationRequest } from "../../../calc/formulation/requestAssembly";
import { validateFormulationRequest } from "../../../calc/formulation/validation";
import { normalizeFormulationRequest } from "../../../calc/formulation/normalization";
import { generateNutrientCoefficients } from "../../../calc/formulation/coefficients";
import { generateDecisionVariables } from "../../../calc/formulation/decisionVariables";
import { buildDailyFeedIntakeConstraint } from "../../../calc/formulation/dfiConstraint";
import { buildHorseNutrientConstraints } from "../../../calc/formulation/nutrientConstraints";
import { approval, costObjective } from "../model-validation/helpers";
import { buildSyntheticComponents, assemble } from "../model/helpers";
import {
  TEST_POLICY,
  solveFake,
  solveInfeasible,
} from "../resultReconstruction/helpers";
import { real500Request } from "../normalization/helpers";
import {
  presentDescriptor,
  realHorseResult,
  selection,
  syntheticFeedWithIdentity,
} from "../request-assembly/helpers";

export interface SyntheticHorseOptions {
  readonly cp: number;
  readonly de: number;
  readonly dfiLower: number;
  readonly dfiUpper: number;
}

export interface E2EPipeline {
  readonly horse: HorseRequirementsAdapterResult;
  readonly request: FormulationRequest;
  readonly validation: ReturnType<typeof validateFormulationRequest>;
  readonly normalized: ReturnType<typeof normalizeFormulationRequest>;
  readonly coefficients: ReturnType<typeof generateNutrientCoefficients>;
  readonly variables: ReturnType<typeof generateDecisionVariables>;
  readonly dfi: ReturnType<typeof buildDailyFeedIntakeConstraint>;
  readonly nutrients: ReturnType<typeof buildHorseNutrientConstraints>;
  readonly model: FormulationModel;
}

export interface SyntheticPipelineOptions {
  readonly id: string;
  readonly cp: number;
  readonly de: number;
  readonly dfiLower: number;
  readonly dfiUpper: number;
  readonly costA: number;
  readonly costB: number;
  readonly feeds?: readonly [ClassifiedFeedRecord, ClassifiedFeedRecord];
}

export interface SolvedModel {
  readonly solve: SolverResult;
  readonly outcome: ReturnType<typeof reconstructSolverResult>;
  readonly presentation: ReturnType<typeof buildFormulationPresentation>;
}

export async function solveModel(
  model: FormulationModel,
): Promise<SolvedModel> {
  const solve = await solveFormulationModel(model, {});
  const outcome = reconstructSolverResult(solve, {
    model,
    numericalPolicy: TEST_POLICY,
  });
  const presentation = buildFormulationPresentation(outcome, { model });
  return { solve, outcome, presentation };
}

export interface SolvedPipeline {
  readonly pipeline: E2EPipeline;
  readonly solve: SolverResult;
  readonly outcome: ReturnType<typeof reconstructSolverResult>;
  readonly presentation: ReturnType<typeof buildFormulationPresentation>;
}

function syntheticFeed(
  feedId: string,
  displayName: string,
  cpPercent: number,
  deMcalPerKg: number,
): ClassifiedFeedRecord {
  return syntheticFeedWithIdentity(
    {
      feedId,
      displayName,
      speciesScope: "horse",
      sourceDataset: "data/horse/feeds.json",
      sourceRef: "data/horse/feeds.json",
    },
    {
      cp: presentDescriptor({ value: cpPercent, unit: "%", fieldPath: "cp" }),
      de: presentDescriptor({
        value: deMcalPerKg,
        unit: "Mcal/kg",
        fieldPath: "de",
      }),
      dryMatter: presentDescriptor({ value: 90, fieldPath: "dm" }),
    },
  );
}

function syntheticHorse({
  cp,
  de,
  dfiLower,
  dfiUpper,
}: SyntheticHorseOptions): HorseRequirementsAdapterResult {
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
    value: cp,
    unit: "g/day",
    sourceValue: cp,
    sourceUnit: "g",
  });
  requirements.set("de", {
    ...deEntry,
    value: de,
    unit: "Mcal/day",
    sourceValue: de,
    sourceUnit: "Mcal",
  });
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
      lowEnd: dfiLower,
      highEnd: dfiUpper,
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

export function buildSyntheticPipeline(
  options: SyntheticPipelineOptions,
): E2EPipeline {
  const horse = syntheticHorse({
    cp: options.cp,
    de: options.de,
    dfiLower: options.dfiLower,
    dfiUpper: options.dfiUpper,
  });
  if (horse.state !== "complete") {
    throw new Error(
      `synthetic horse requirements incomplete: ${horse.diagnostics
        .map((diagnostic) => diagnostic.code)
        .join(", ")}`,
    );
  }

  const feedA =
    options.feeds?.[0] ?? syntheticFeed("synthetic_a", "Synthetic A", 10, 2);
  const feedB =
    options.feeds?.[1] ?? syntheticFeed("synthetic_b", "Synthetic B", 20, 3);
  const assembled = assembleFormulationRequest({
    identity: { id: options.id, schemaVersion: "1.0" },
    horse,
    selectedFeeds: [selection("item-a", feedA), selection("item-b", feedB)],
    settings: { quantityBasis: "kgAsFedPerDay" },
  });
  if (!assembled.ok) {
    throw new Error(
      `synthetic request assembly failed: ${assembled.diagnostics
        .map((diagnostic) => diagnostic.code)
        .join(", ")}`,
    );
  }

  const validation = validateFormulationRequest(assembled.request);
  if (!validation.ok) {
    throw new Error(
      `synthetic validation failed: ${validation.blocking
        .map((diagnostic) => diagnostic.code)
        .join(", ")}`,
    );
  }

  const normalized = normalizeFormulationRequest(assembled.request);
  if (!normalized.ok) {
    throw new Error(
      `synthetic normalization failed: ${normalized.blocking
        .map((diagnostic) => diagnostic.code)
        .join(", ")}`,
    );
  }

  const coefficients = generateNutrientCoefficients(normalized.normalized);
  if (!coefficients.ok) {
    throw new Error(
      `synthetic coefficients failed: ${coefficients.blocking
        .map((diagnostic) => diagnostic.code)
        .join(", ")}`,
    );
  }

  const variables = generateDecisionVariables(coefficients);
  if (!variables.ok) {
    throw new Error(
      `synthetic variables failed: ${variables.blocking
        .map((diagnostic) => diagnostic.code)
        .join(", ")}`,
    );
  }

  const dfi = buildDailyFeedIntakeConstraint({
    variables: variables.variables,
    dfiLower: normalized.normalized.dfiLower,
    dfiUpper: normalized.normalized.dfiUpper,
  });
  if (!dfi.ok) {
    throw new Error(
      `synthetic DFI failed: ${dfi.blocking
        .map((diagnostic) => diagnostic.code)
        .join(", ")}`,
    );
  }

  const nutrients = buildHorseNutrientConstraints({
    normalized: normalized.normalized,
    coefficients,
    variables,
  });
  if (!nutrients.ok) {
    throw new Error(
      `synthetic nutrients failed: ${nutrients.blocking
        .map((diagnostic) => diagnostic.code)
        .join(", ")}`,
    );
  }

  const assembledModel = assembleFormulationModel({
    variables,
    dfi,
    nutrients,
    objective: costObjective(
      variables.variables.map((variable, index) => ({
        variableId: variable.variableId,
        coefficient: index === 0 ? options.costA : options.costB,
      })),
      { currency: "TEST" },
    ),
  });
  if (!assembledModel.ok) {
    throw new Error(
      `synthetic model assembly failed: ${assembledModel.diagnostics
        .map((diagnostic) => diagnostic.code)
        .join(", ")}`,
    );
  }

  return {
    horse,
    request: assembled.request,
    validation,
    normalized,
    coefficients,
    variables,
    dfi,
    nutrients,
    model: assembledModel.model,
  };
}

export function buildRealPipeline(): E2EPipeline {
  const horse = realHorseResult(500);
  const request = real500Request({ quantityBasis: "kgAsFedPerDay" });

  const validation = validateFormulationRequest(request);
  if (!validation.ok) {
    throw new Error(
      `real validation failed: ${validation.blocking
        .map((diagnostic) => diagnostic.code)
        .join(", ")}`,
    );
  }

  const normalized = normalizeFormulationRequest(request);
  if (!normalized.ok) {
    throw new Error(
      `real normalization failed: ${normalized.blocking
        .map((diagnostic) => diagnostic.code)
        .join(", ")}`,
    );
  }

  const coefficients = generateNutrientCoefficients(normalized.normalized);
  if (!coefficients.ok) {
    throw new Error(
      `real coefficients failed: ${coefficients.blocking
        .map((diagnostic) => diagnostic.code)
        .join(", ")}`,
    );
  }

  const variables = generateDecisionVariables(coefficients);
  if (!variables.ok) {
    throw new Error(
      `real variables failed: ${variables.blocking
        .map((diagnostic) => diagnostic.code)
        .join(", ")}`,
    );
  }

  const dfi = buildDailyFeedIntakeConstraint({
    variables: variables.variables,
    dfiLower: normalized.normalized.dfiLower,
    dfiUpper: normalized.normalized.dfiUpper,
  });
  if (!dfi.ok) {
    throw new Error(
      `real DFI failed: ${dfi.blocking
        .map((diagnostic) => diagnostic.code)
        .join(", ")}`,
    );
  }

  const nutrients = buildHorseNutrientConstraints({
    normalized: normalized.normalized,
    coefficients,
    variables,
  });
  if (!nutrients.ok) {
    throw new Error(
      `real nutrients failed: ${nutrients.blocking
        .map((diagnostic) => diagnostic.code)
        .join(", ")}`,
    );
  }

  const assembledModel = assembleFormulationModel({
    variables,
    dfi,
    nutrients,
    objective: approval(),
  });
  if (!assembledModel.ok) {
    throw new Error(
      `real model assembly failed: ${assembledModel.diagnostics
        .map((diagnostic) => diagnostic.code)
        .join(", ")}`,
    );
  }

  return {
    horse,
    request,
    validation,
    normalized,
    coefficients,
    variables,
    dfi,
    nutrients,
    model: assembledModel.model,
  };
}

export async function solvePipeline(
  pipeline: E2EPipeline,
): Promise<SolvedPipeline> {
  const solve = await solveFormulationModel(pipeline.model, {});
  if (!solve.ok || !solve.accepted) {
    throw new Error(
      `solve failed: ${solve.outcome} / ${solve.failureStage ?? "unknown"}: ${solve.diagnostics
        .map((diagnostic) => diagnostic.code)
        .join(", ")}`,
    );
  }
  const outcome = reconstructSolverResult(solve, {
    model: pipeline.model,
    request: pipeline.request,
    numericalPolicy: TEST_POLICY,
  });
  if (outcome.status !== "accepted") {
    throw new Error(
      `reconstruction failed: ${outcome.status}: ${outcome.diagnostics
        .map((diagnostic) => diagnostic.code)
        .join(", ")}`,
    );
  }
  const presentation = buildFormulationPresentation(outcome, {
    model: pipeline.model,
  });
  return { pipeline, solve, outcome, presentation };
}

export function solveFakePipeline(
  pipeline: E2EPipeline,
  values: readonly number[],
  objectiveValue: number,
  overrides: Partial<SolverBackendResult> = {},
  calls: Array<{ readonly input: unknown; readonly options: unknown }> = [],
): Promise<SolvedPipeline> {
  return (async () => {
    const solve = await solveFake(
      pipeline.model,
      values,
      objectiveValue,
      overrides,
      calls,
    );
    const outcome = reconstructSolverResult(solve, {
      model: pipeline.model,
      request: pipeline.request,
      numericalPolicy: TEST_POLICY,
    });
    const presentation = buildFormulationPresentation(outcome, {
      model: pipeline.model,
    });
    return { pipeline, solve, outcome, presentation };
  })();
}

export function solveFakeInfeasible(
  pipeline: E2EPipeline,
  calls: Array<{ readonly input: unknown; readonly options: unknown }> = [],
): Promise<SolvedPipeline> {
  return (async () => {
    const solve = await solveInfeasible(pipeline.model, calls);
    const outcome = reconstructSolverResult(solve, {
      model: pipeline.model,
      request: pipeline.request,
      numericalPolicy: TEST_POLICY,
    });
    const presentation = buildFormulationPresentation(outcome, {
      model: pipeline.model,
    });
    return { pipeline, solve, outcome, presentation };
  })();
}

export function expectFormulation(
  presentation: ReturnType<typeof buildFormulationPresentation>,
): NonNullable<
  Extract<
    ReturnType<typeof buildFormulationPresentation>,
    { kind: "formulation" }
  >
> {
  expect(presentation.kind).toBe("formulation");
  if (presentation.kind !== "formulation")
    throw new Error("expected formulation");
  return presentation;
}

export function expectFailure(
  presentation: ReturnType<typeof buildFormulationPresentation>,
): NonNullable<
  Extract<ReturnType<typeof buildFormulationPresentation>, { kind: "failure" }>
> {
  expect(presentation.kind).toBe("failure");
  if (presentation.kind !== "failure") throw new Error("expected failure");
  expect(presentation).not.toHaveProperty("ingredients");
  expect(presentation).not.toHaveProperty("totals");
  return presentation;
}

export function expectTotals(
  presentation: ReturnType<typeof buildFormulationPresentation>,
  expected: {
    readonly quantity: number;
    readonly cp: number;
    readonly de: number;
    readonly dfi: number;
  },
): void {
  const formulation = expectFormulation(presentation);
  expect(formulation.totals.quantity.value).toBeCloseTo(expected.quantity, 10);
  expect(formulation.totals.cp.value).toBeCloseTo(expected.cp, 10);
  expect(formulation.totals.de.value).toBeCloseTo(expected.de, 10);
  expect(formulation.totals.dfi.actual).toBeCloseTo(expected.dfi, 10);
}

export function expectQuantities(
  presentation: ReturnType<typeof buildFormulationPresentation>,
  expected: Readonly<Record<string, number>>,
): void {
  const formulation = expectFormulation(presentation);
  const actual = Object.fromEntries(
    formulation.ingredients.map((ingredient) => [
      ingredient.sourceFeedId,
      ingredient.quantity.value,
    ]),
  );
  for (const [feedId, value] of Object.entries(expected)) {
    expect(actual[feedId]).toBeCloseTo(value, 10);
  }
}

export function buildSyntheticModelFixture(options: {
  readonly cp: number;
  readonly de: number;
  readonly dfiLower: number;
  readonly dfiUpper: number;
  readonly costA: number;
  readonly costB: number;
  readonly maximize?: boolean;
}) {
  const feeds = [
    { itemId: "item-a", feedId: "feed_a", cp: 300, de: 6 },
    { itemId: "item-b", feedId: "feed_b", cp: 10, de: 1 },
  ];
  const components = buildSyntheticComponents(
    feeds,
    {
      semantics: "minimum",
      value: options.cp,
      unit: "g/day",
      source: "synthetic fixture (clearly labeled)",
    },
    {
      semantics: "minimum",
      value: options.de,
      unit: "Mcal/day",
      source: "synthetic fixture (clearly labeled)",
    },
    {
      dfiLower: {
        value: options.dfiLower,
        unit: "kg/day",
        basis: "asFed",
        semantics: "minimum",
        traceability: {
          originalValue: options.dfiLower,
          originalUnit: "kg/day",
          originalBasis: "asFed",
          normalizedValue: options.dfiLower,
          normalizedUnit: "kg/day",
          normalizedBasis: "asFed",
          feedId: "horse",
          itemId: "dfi",
          fieldPath: "synthetic.dfi",
          source: "synthetic fixture (clearly labeled)",
          transform: "none",
        },
      },
      dfiUpper: {
        value: options.dfiUpper,
        unit: "kg/day",
        basis: "asFed",
        semantics: "maximum",
        traceability: {
          originalValue: options.dfiUpper,
          originalUnit: "kg/day",
          originalBasis: "asFed",
          normalizedValue: options.dfiUpper,
          normalizedUnit: "kg/day",
          normalizedBasis: "asFed",
          feedId: "horse",
          itemId: "dfi",
          fieldPath: "synthetic.dfi",
          source: "synthetic fixture (clearly labeled)",
          transform: "none",
        },
      },
    },
  );
  return assemble(
    components,
    costObjective(
      components.variables.variables.map((variable, index) => ({
        variableId: variable.variableId,
        coefficient: index === 0 ? options.costA : options.costB,
      })),
      {
        currency: "TEST",
        direction: options.maximize ? "maximize" : "minimize",
      },
    ),
  );
}
