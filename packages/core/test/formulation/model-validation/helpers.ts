import type {
  CostObjectivePolicy,
  FeasibilityObjectiveApproval,
  FormulationModel,
  ObjectiveInput,
} from "../../../calc/formulation/model";
import type {
  NormalizedDFIBound,
  Requirement,
} from "../../../calc/formulation/types";
import {
  assemble,
  buildRealComponents,
  buildSyntheticComponents,
} from "../model/helpers";

export const FEEDS = [
  { itemId: "item-a", feedId: "feed_a", cp: 120, de: 3 },
  { itemId: "item-b", feedId: "feed_b", cp: 80, de: 2 },
];

export const CP_REQUIREMENT: Requirement<number> = {
  semantics: "minimum",
  value: 960,
  unit: "g/day",
  source: "synthetic fixture (clearly labeled)",
};

export const DE_REQUIREMENT: Requirement<number> = {
  semantics: "minimum",
  value: 24,
  unit: "Mcal/day",
  source: "synthetic fixture (clearly labeled)",
};

export function dfiBound(
  value: number,
  semantics: "minimum" | "maximum",
): NormalizedDFIBound {
  return {
    value,
    unit: "kg/day",
    basis: "asFed",
    semantics,
    traceability: {
      originalValue: value,
      originalUnit: "kg/day",
      originalBasis: "asFed",
      normalizedValue: value,
      normalizedUnit: "kg/day",
      normalizedBasis: "asFed",
      feedId: "horse",
      itemId: "dfi",
      fieldPath: "synthetic.dfi",
      source: "synthetic fixture (clearly labeled)",
      transform: "none",
    },
  };
}

export function approval(
  source = "test-only explicit feasibility approval",
): FeasibilityObjectiveApproval {
  return { policy: "feasibility", approved: true, approvalSource: source };
}

export function costObjective(
  terms: ReadonlyArray<{
    readonly variableId: string;
    readonly coefficient: number;
  }>,
  options: {
    readonly currency?: string;
    readonly direction?: "minimize" | "maximize";
  } = {},
): CostObjectivePolicy {
  const currency = options.currency ?? "TEST";
  const contract: CostObjectivePolicy["contract"] = {
    currency,
    quantityBasis: "kgAsFedPerDay",
    direction: options.direction ?? "minimize",
    terms: terms.map((term) => ({
      variableId: term.variableId,
      coefficient: term.coefficient,
      currency,
      quantityBasis: "kgAsFedPerDay",
    })),
  };
  return {
    policy: "cost",
    approvalSource:
      "test-only synthetic cost contract (clearly labeled, not a production policy)",
    contract,
  };
}

export function costModel(
  terms: ReadonlyArray<{
    readonly variableId: string;
    readonly coefficient: number;
  }>,
  options: {
    readonly currency?: string;
    readonly direction?: "minimize" | "maximize";
  } = {},
): FormulationModel {
  return buildModel({ objective: costObjective(terms, options) });
}

export function buildModel(
  options: {
    readonly dfiLower?: number;
    readonly dfiUpper?: number;
    readonly variableBounds?: ReadonlyArray<{
      readonly lower: number;
      readonly upper: number | null;
    }>;
    readonly cpRequirement?: Requirement<number>;
    readonly deRequirement?: Requirement<number>;
    readonly objective?: ObjectiveInput;
  } = {},
): FormulationModel {
  const components = buildSyntheticComponents(
    FEEDS,
    options.cpRequirement ?? CP_REQUIREMENT,
    options.deRequirement ?? DE_REQUIREMENT,
    {
      dfiLower: dfiBound(options.dfiLower ?? 0, "minimum"),
      dfiUpper: dfiBound(options.dfiUpper ?? 100, "maximum"),
      variableBounds: options.variableBounds,
    },
  );
  const result = assemble(components, options.objective ?? approval());
  if (!result.ok) {
    throw new Error(
      `failed to assemble Phase 12 fixture: ${result.diagnostics
        .map((diagnostic) => diagnostic.code)
        .join(", ")}`,
    );
  }
  return result.model;
}

export function realModel(
  objective: ObjectiveInput = approval(),
): FormulationModel {
  const result = assemble(buildRealComponents(), objective);
  if (!result.ok) {
    throw new Error(
      `failed to assemble real 500 kg fixture: ${result.diagnostics
        .map((diagnostic) => diagnostic.code)
        .join(", ")}`,
    );
  }
  return result.model;
}

export function cloneModel(model: FormulationModel): FormulationModel {
  return structuredClone(model);
}
