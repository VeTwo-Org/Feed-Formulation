//==========================================================================================//
//  Formulation Domain — Phase 11 Model Assembly Tests                                     //
//  Structural assembly, objective gate, failures, determinism, and immutability.         //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import {
  fatalError,
  type FormulationErrorCode,
} from "../../../calc/formulation/errors";
import type {
  DecisionVariable,
  DecisionVariableGenerationResult,
} from "../../../calc/formulation/decisionVariables";
import type {
  DailyFeedIntakeConstraint,
  DfiConstraintGenerationResult,
} from "../../../calc/formulation/dfiConstraint";
import type {
  NutrientConstraint,
  NutrientConstraintSetResult,
} from "../../../calc/formulation/nutrientConstraints";
import type {
  FeasibilityObjectiveApproval,
  ModelAssemblyInput,
  ModelAssemblyResult,
} from "../../../calc/formulation/model";
import { assembleFormulationModel } from "../../../calc/formulation/model";
import type {
  NormalizedDFIBound,
  Requirement,
} from "../../../calc/formulation/types";
import {
  buildSyntheticComponents,
  evaluateConstraint,
  evaluateObjective,
  quantitiesFor,
} from "./helpers";

const FEEDS = [
  {
    itemId: "item-a",
    feedId: "feed_a",
    displayName: "Shared display name",
    cp: 120,
    de: 3,
  },
  {
    itemId: "item-b",
    feedId: "feed_b",
    displayName: "Shared display name",
    cp: 80,
    de: 2,
  },
];

const CP_REQUIREMENT: Requirement<number> = {
  semantics: "minimum",
  value: 960,
  unit: "g/day",
  basis: "asFed",
  source: "synthetic fixture (clearly labeled)",
};

const DE_REQUIREMENT: Requirement<number> = {
  semantics: "minimum",
  value: 24,
  unit: "Mcal/day",
  basis: "asFed",
  source: "synthetic fixture (clearly labeled)",
};

const APPROVAL: FeasibilityObjectiveApproval = {
  policy: "feasibility",
  approved: true,
  approvalSource: "test-only explicit feasibility approval",
};

function dfiBound(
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

interface FixtureOptions {
  readonly dfi?: readonly [number, number];
  readonly variableBounds?: ReadonlyArray<{
    readonly lower: number;
    readonly upper: number | null;
  }>;
}

function fixture(options: FixtureOptions = {}) {
  return buildSyntheticComponents(FEEDS, CP_REQUIREMENT, DE_REQUIREMENT, {
    dfiLower: dfiBound(options.dfi?.[0] ?? 0, "minimum"),
    dfiUpper: dfiBound(options.dfi?.[1] ?? 100, "maximum"),
    variableBounds: options.variableBounds,
  });
}

function baseInput(components = fixture()): ModelAssemblyInput {
  return {
    variables: components.variables,
    dfi: components.dfi,
    nutrients: components.nutrients,
    objective: APPROVAL,
  };
}

function successfulVariables(
  components: ReturnType<typeof fixture>,
): Extract<DecisionVariableGenerationResult, { ok: true }> {
  const result = components.variables;
  if (result.ok !== true || result.variables === null) {
    throw new Error("expected successful variable generation");
  }
  return result;
}

function withVariables(
  components: ReturnType<typeof fixture>,
  mutate: (variables: DecisionVariable[]) => DecisionVariable[],
): ModelAssemblyInput {
  const result = successfulVariables(components);
  return {
    variables: { ...result, variables: mutate([...result.variables]) },
    dfi: components.dfi,
    nutrients: components.nutrients,
    objective: APPROVAL,
  };
}

function withDfi(
  components: ReturnType<typeof fixture>,
  mutate: (constraint: DailyFeedIntakeConstraint) => DailyFeedIntakeConstraint,
): ModelAssemblyInput {
  const dfi = components.dfi;
  if (dfi.ok !== true || dfi.constraint === null) {
    throw new Error("expected successful DFI generation");
  }
  return {
    variables: components.variables,
    dfi: { ...dfi, constraint: mutate(dfi.constraint) },
    nutrients: components.nutrients,
    objective: APPROVAL,
  };
}

interface NutrientConstraints {
  readonly cp: NutrientConstraint;
  readonly de: NutrientConstraint;
}

function successfulNutrients(
  components: ReturnType<typeof fixture>,
): Extract<NutrientConstraintSetResult, { ok: true }> {
  const result = components.nutrients;
  if (result.ok !== true || result.constraints === null) {
    throw new Error("expected successful nutrient constraints");
  }
  return result;
}

function withNutrients(
  components: ReturnType<typeof fixture>,
  mutate: (constraints: NutrientConstraints) => NutrientConstraints,
): ModelAssemblyInput {
  const nutrients = successfulNutrients(components);
  return {
    variables: components.variables,
    dfi: components.dfi,
    nutrients: { ...nutrients, constraints: mutate(nutrients.constraints) },
    objective: APPROVAL,
  };
}

function failureResult(
  code: FormulationErrorCode,
  message: string,
): NutrientConstraintSetResult {
  const entry = fatalError(code, message);
  return {
    ok: false,
    constraints: null,
    diagnostics: [entry],
    blocking: [entry],
    warnings: [],
    metadata: null,
  };
}

function expectBlocked(
  result: ModelAssemblyResult,
  codes: readonly string[],
): void {
  expect(result.ok).toBe(false);
  if (result.ok) return;
  expect(result.model).toBeNull();
  expect(result.metadata).toBeNull();
  for (const code of codes) {
    expect(result.blocking.map((entry) => entry.code)).toContain(code);
  }
}

describe("Phase 11 model assembly — structural success", () => {
  it("assembles a frozen, deterministic model with preserved bounds and expressions", () => {
    const components = fixture({
      dfi: [10, 10],
      variableBounds: [
        { lower: 0, upper: 8 },
        { lower: 0, upper: 10 },
      ],
    });
    const before = structuredClone(components);
    const result = assembleFormulationModel(baseInput(components));

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(
      result.model.variables.map((variable) => variable.variableId),
    ).toEqual(["feedQty:item-a", "feedQty:item-b"]);
    expect(
      result.model.variables.map((variable) => variable.upperBound),
    ).toEqual([8, 10]);
    expect(result.model.constraints.map((constraint) => constraint.id)).toEqual(
      ["dfi-total", "cp-daily-total", "de-daily-total"],
    );

    const [dfi, cp, de] = result.model.constraints;
    expect(dfi.lowerBound).toBe(10);
    expect(dfi.upperBound).toBe(10);
    expect(cp.bounds.lower).toBe(960);
    expect(cp.bounds.upper).toBeNull();
    expect(de.bounds.lower).toBe(24);
    expect(de.bounds.upper).toBeNull();
    expect(cp.expressionUnit).toBe("g/day");
    expect(de.expressionUnit).toBe("Mcal/day");
    expect(cp.quantityBasis).toBe("kgAsFedPerDay");
    expect(de.quantityBasis).toBe("kgAsFedPerDay");
    expect(dfi.quantityUnit).toBe("kg/day");
    expect(dfi.quantityBasis).toBe("kgAsFedPerDay");

    expect(cp.provenance.requirement.value).toBe(960);
    expect(cp.provenance.requirement.semantics).toBe("minimum");
    expect(cp.provenance.requirement.unit).toBe("g/day");
    expect(cp.provenance.requirement.basis).toBe("asFed");
    expect(de.provenance.requirement.value).toBe(24);
    expect(de.provenance.requirement.semantics).toBe("minimum");
    expect(de.provenance.requirement.unit).toBe("Mcal/day");

    expect(cp.terms).toHaveLength(2);
    expect(de.terms).toHaveLength(2);
    expect(dfi.terms).toHaveLength(2);
    expect(cp.terms.every((term) => term.coefficientBasis === "asFed")).toBe(
      true,
    );
    expect(de.terms.every((term) => term.coefficientBasis === "asFed")).toBe(
      true,
    );
    expect(dfi.terms.every((term) => term.coefficient === 1)).toBe(true);

    expect(result.model.objective.policy).toBe("feasibility");
    expect(result.model.objective.terms).toHaveLength(0);
    expect(result.model.objective.expressionUnit).toBe("none");
    expect(result.metadata.variableCount).toBe(2);
    expect(result.metadata.constraintCount).toBe(3);
    expect(result.metadata.objectivePolicy).toBe("feasibility");

    expect(Object.isFrozen(result.model)).toBe(true);
    expect(Object.isFrozen(result.model.variables)).toBe(true);
    expect(Object.isFrozen(result.model.variables[0])).toBe(true);
    expect(Object.isFrozen(result.model.constraints)).toBe(true);
    expect(Object.isFrozen(result.model.constraints[0]!.terms)).toBe(true);
    expect(Object.isFrozen(result.model.constraints[0]!.terms[0])).toBe(true);
    expect(Object.isFrozen(result.model.objective)).toBe(true);
    expect(Object.isFrozen(result.metadata)).toBe(true);

    const quantities = quantitiesFor(result.model.variables, [4, 6]);
    expect(evaluateConstraint(dfi, quantities)).toBe(10);
    expect(evaluateConstraint(cp, quantities)).toBe(960);
    expect(evaluateConstraint(de, quantities)).toBe(24);
    expect(evaluateObjective(result.model, quantities)).toBe(0);

    expect(components).toEqual(before);
  });

  it("accepts reordered variables/coefficients and preserves totals by stable id", () => {
    const components = buildSyntheticComponents(
      FEEDS,
      CP_REQUIREMENT,
      DE_REQUIREMENT,
      {
        dfiLower: dfiBound(10, "minimum"),
        dfiUpper: dfiBound(10, "maximum"),
        reverseVariables: true,
        reverseCoefficients: true,
      },
    );
    const result = assembleFormulationModel(baseInput(components));
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(
      result.model.variables.map((variable) => variable.variableId),
    ).toEqual(["feedQty:item-b", "feedQty:item-a"]);
    expect(result.model.constraints.map((constraint) => constraint.id)).toEqual(
      ["dfi-total", "cp-daily-total", "de-daily-total"],
    );

    const quantities = new Map<string, number>([
      ["feedQty:item-a", 4],
      ["feedQty:item-b", 6],
    ]);
    expect(evaluateConstraint(result.model.constraints[0]!, quantities)).toBe(
      10,
    );
    expect(evaluateConstraint(result.model.constraints[1]!, quantities)).toBe(
      960,
    );
    expect(evaluateConstraint(result.model.constraints[2]!, quantities)).toBe(
      24,
    );
  });

  it("keeps distinct variables and term identities when display names match", () => {
    const result = assembleFormulationModel(baseInput(fixture()));
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const ids = result.model.variables.map((variable) => variable.variableId);
    expect(new Set(ids).size).toBe(2);
    expect(ids).toEqual(["feedQty:item-a", "feedQty:item-b"]);

    for (const constraint of result.model.constraints) {
      const selectedItemIds = constraint.terms.map(
        (term) => term.selectedItemId,
      );
      const sourceFeedIds = constraint.terms.map((term) =>
        "sourceFeedId" in term ? term.sourceFeedId : undefined,
      );
      expect(new Set(selectedItemIds).size).toBe(2);
      if ("sourceFeedId" in constraint.terms[0]!) {
        expect(
          new Set(sourceFeedIds.filter((id): id is string => id !== undefined))
            .size,
        ).toBe(2);
      }
    }

    const quantities = new Map<string, number>([
      ["feedQty:item-a", 4],
      ["feedQty:item-b", 6],
    ]);
    expect(evaluateConstraint(result.model.constraints[1]!, quantities)).toBe(
      960,
    );
  });

  it("is deterministic across repeated calls", () => {
    const components = fixture();
    const first = assembleFormulationModel(baseInput(components));
    const second = assembleFormulationModel(baseInput(components));
    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    if (!first.ok || !second.ok) return;
    expect(second.model).toEqual(first.model);
  });

  it("exposes no solver-specific fields or solution values", () => {
    const result = assembleFormulationModel(baseInput(fixture()));
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(Object.keys(result.model).sort()).toEqual([
      "constraints",
      "metadata",
      "objective",
      "variables",
    ]);
    expect(result.model).not.toHaveProperty("solverStatus");
    expect(result.model).not.toHaveProperty("solution");
    expect(result.model.objective).not.toHaveProperty("objectiveValue");
    for (const constraint of result.model.constraints) {
      expect(constraint).not.toHaveProperty("index");
      expect(constraint).not.toHaveProperty("solverMatrix");
    }
  });
});

describe("Phase 11 model assembly — blocked upstream components", () => {
  it("rejects a failed variable set", () => {
    const components = fixture();
    const variables: DecisionVariableGenerationResult = {
      ok: false,
      quantityBasis: "kgAsFedPerDay",
      variables: null,
      diagnostics: [fatalError("MISSING_VARIABLE_SET", "injected")],
      blocking: [fatalError("MISSING_VARIABLE_SET", "injected")],
      warnings: [],
      metadata: null,
    };
    expectBlocked(
      assembleFormulationModel({ ...baseInput(components), variables }),
      ["MISSING_VARIABLE_SET"],
    );
  });

  it("rejects a failed DFI result", () => {
    const components = fixture();
    const dfi = components.dfi;
    if (dfi.ok !== true) throw new Error("expected successful DFI");
    const failedDfi: DfiConstraintGenerationResult = {
      ok: false,
      constraint: null,
      diagnostics: [fatalError("MISSING_DFI_CONSTRAINT", "injected")],
      blocking: [fatalError("MISSING_DFI_CONSTRAINT", "injected")],
      warnings: [],
      metadata: null,
    };
    expectBlocked(
      assembleFormulationModel({ ...baseInput(components), dfi: failedDfi }),
      ["MISSING_DFI_CONSTRAINT"],
    );
  });

  it("rejects a failed nutrient set and missing CP/DE constraints", () => {
    const components = fixture();
    expectBlocked(
      assembleFormulationModel({
        ...baseInput(components),
        nutrients: failureResult("MISSING_CP_CONSTRAINT", "injected"),
      }),
      ["MISSING_CP_CONSTRAINT"],
    );

    const nutrients = successfulNutrients(components);
    expectBlocked(
      assembleFormulationModel({
        ...baseInput(components),
        nutrients: {
          ...nutrients,
          constraints: { cp: null, de: nutrients.constraints.de },
        } as unknown as NutrientConstraintSetResult,
      }),
      ["MISSING_CP_CONSTRAINT"],
    );
    expectBlocked(
      assembleFormulationModel({
        ...baseInput(components),
        nutrients: {
          ...nutrients,
          constraints: { cp: nutrients.constraints.cp, de: null },
        } as unknown as NutrientConstraintSetResult,
      }),
      ["MISSING_DE_CONSTRAINT"],
    );
  });

  it("rejects a successful-looking upstream with blocking diagnostics", () => {
    const components = fixture();
    const variables = successfulVariables(components);
    const blocking = fatalError(
      "INVALID_MODEL_BOUNDS",
      "injected blocking diagnostic",
    );
    expectBlocked(
      assembleFormulationModel({
        ...baseInput(components),
        variables: { ...variables, blocking: [blocking] },
      }),
      ["INVALID_MODEL_BOUNDS"],
    );
  });
});

describe("Phase 11 model assembly — structural failures", () => {
  it("rejects duplicate variable ids and selected item ids", () => {
    const components = fixture();
    expectBlocked(
      assembleFormulationModel(
        withVariables(components, (variables) =>
          variables.map((variable, index) =>
            index === 1
              ? { ...variable, variableId: variables[0]!.variableId }
              : variable,
          ),
        ),
      ),
      ["DUPLICATE_MODEL_ID"],
    );

    expectBlocked(
      assembleFormulationModel(
        withVariables(components, (variables) =>
          variables.map((variable, index) =>
            index === 1
              ? {
                  ...variable,
                  selectedItemId: variables[0]!.selectedItemId,
                  coefficientSelectedItemId: variables[0]!.selectedItemId,
                }
              : variable,
          ),
        ),
      ),
      ["DUPLICATE_MODEL_ID"],
    );
  });

  it("rejects invalid variable bounds, identities, quantities, and kinds", () => {
    const components = fixture();

    expectBlocked(
      assembleFormulationModel(
        withVariables(components, (variables) =>
          variables.map((variable, index) =>
            index === 0 ? { ...variable, lowerBound: -1 } : variable,
          ),
        ),
      ),
      ["INVALID_MODEL_BOUNDS"],
    );

    expectBlocked(
      assembleFormulationModel(
        withVariables(components, (variables) =>
          variables.map((variable, index) =>
            index === 0
              ? { ...variable, lowerBound: 10, upperBound: 5 }
              : variable,
          ),
        ),
      ),
      ["INVALID_MODEL_BOUNDS"],
    );

    expectBlocked(
      assembleFormulationModel(
        withVariables(components, (variables) =>
          variables.map((variable, index) =>
            index === 0
              ? { ...variable, coefficientSelectedItemId: "other" }
              : variable,
          ),
        ),
      ),
      ["INCONSISTENT_MODEL_IDENTITY"],
    );

    expectBlocked(
      assembleFormulationModel(
        withVariables(components, (variables) =>
          variables.map((variable, index) =>
            index === 0
              ? ({
                  ...variable,
                  quantityBasis: "kgDMPerDay",
                } as unknown as DecisionVariable)
              : variable,
          ),
        ),
      ),
      ["UNSUPPORTED_VARIABLE_QUANTITY"],
    );

    expectBlocked(
      assembleFormulationModel(
        withVariables(components, (variables) =>
          variables.map((variable, index) =>
            index === 0
              ? ({
                  ...variable,
                  kind: "feedMass",
                } as unknown as DecisionVariable)
              : variable,
          ),
        ),
      ),
      ["INVALID_MODEL_INPUT"],
    );
  });

  it("rejects malformed DFI constraints", () => {
    const components = fixture();

    expectBlocked(
      assembleFormulationModel(
        withDfi(components, (constraint) => ({
          ...constraint,
          id: "dfi-other",
        })),
      ),
      ["INVALID_MODEL_INPUT"],
    );

    expectBlocked(
      assembleFormulationModel(
        withDfi(
          components,
          (constraint) =>
            ({
              ...constraint,
              kind: "nutrient",
            }) as unknown as DailyFeedIntakeConstraint,
        ),
      ),
      ["INVALID_MODEL_INPUT"],
    );

    expectBlocked(
      assembleFormulationModel(
        withDfi(components, (constraint) => ({
          ...constraint,
          quantityBasis: "kgDMPerDay",
        })),
      ),
      ["UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY"],
    );

    expectBlocked(
      assembleFormulationModel(
        withDfi(components, (constraint) => ({
          ...constraint,
          lowerBound: 20,
          upperBound: 10,
        })),
      ),
      ["INVALID_MODEL_BOUNDS"],
    );

    expectBlocked(
      assembleFormulationModel(
        withDfi(components, (constraint) => ({
          ...constraint,
          terms: constraint.terms.map((term) => ({ ...term, coefficient: 2 })),
        })),
      ),
      ["INVALID_MODEL_INPUT"],
    );

    expectBlocked(
      assembleFormulationModel(
        withDfi(components, (constraint) => ({
          ...constraint,
          terms: constraint.terms.slice(0, -1),
        })),
      ),
      ["INVALID_MODEL_INPUT"],
    );

    expectBlocked(
      assembleFormulationModel(
        withDfi(components, (constraint) => ({
          ...constraint,
          terms: [...constraint.terms, constraint.terms[0]!],
        })),
      ),
      ["DUPLICATE_MODEL_ID"],
    );

    expectBlocked(
      assembleFormulationModel(
        withDfi(components, (constraint) => ({
          ...constraint,
          terms: constraint.terms.map((term, index) =>
            index === 0 ? { ...term, variableId: "feedQty:unknown" } : term,
          ),
        })),
      ),
      ["UNKNOWN_MODEL_VARIABLE"],
    );

    expectBlocked(
      assembleFormulationModel(
        withDfi(components, (constraint) => ({
          ...constraint,
          terms: constraint.terms.map((term, index) =>
            index === 0 ? { ...term, selectedItemId: "other" } : term,
          ),
        })),
      ),
      ["INCONSISTENT_MODEL_IDENTITY"],
    );
  });

  it("rejects duplicated constraint ids", () => {
    const components = fixture();
    expectBlocked(
      assembleFormulationModel(
        withNutrients(components, (constraints) => ({
          cp: { ...constraints.cp, id: "dfi-total" },
          de: { ...constraints.de, id: "dfi-total" },
        })),
      ),
      ["INVALID_MODEL_INPUT"],
    );
  });

  it("rejects malformed CP/DE constraints", () => {
    const components = fixture();

    expectBlocked(
      assembleFormulationModel(
        withNutrients(components, (constraints) => ({
          ...constraints,
          cp: { ...constraints.cp, id: "cp-other" },
        })),
      ),
      ["INVALID_MODEL_INPUT"],
    );

    expectBlocked(
      assembleFormulationModel(
        withNutrients(components, (constraints) => ({
          ...constraints,
          cp: {
            ...constraints.cp,
            kind: "daily-feed-intake",
          } as unknown as NutrientConstraint,
        })),
      ),
      ["INVALID_MODEL_INPUT"],
    );

    expectBlocked(
      assembleFormulationModel(
        withNutrients(components, (constraints) => ({
          ...constraints,
          cp: {
            ...constraints.cp,
            nutrient: "de",
            id: "de-daily-total",
            expressionUnit: "Mcal/day",
          },
        })),
      ),
      ["UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY"],
    );

    expectBlocked(
      assembleFormulationModel(
        withNutrients(components, (constraints) => ({
          ...constraints,
          cp: { ...constraints.cp, expressionUnit: "kg/day" },
        })),
      ),
      ["UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY"],
    );

    expectBlocked(
      assembleFormulationModel(
        withNutrients(components, (constraints) => ({
          ...constraints,
          cp: {
            ...constraints.cp,
            quantityBasis: "kgDMPerDay",
          },
        })),
      ),
      ["UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY"],
    );

    expectBlocked(
      assembleFormulationModel(
        withNutrients(components, (constraints) => ({
          ...constraints,
          cp: {
            ...constraints.cp,
            provenance: {
              ...constraints.cp.provenance,
              canonicalQuantityBasis: "kgDMPerDay",
            },
          },
        })),
      ),
      ["UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY"],
    );

    expectBlocked(
      assembleFormulationModel(
        withNutrients(components, (constraints) => ({
          ...constraints,
          cp: {
            ...constraints.cp,
            bounds: { ...constraints.cp.bounds, lower: 1000, upper: 960 },
          },
        })),
      ),
      ["INVALID_MODEL_BOUNDS"],
    );

    expectBlocked(
      assembleFormulationModel(
        withNutrients(components, (constraints) => ({
          ...constraints,
          cp: { ...constraints.cp, terms: constraints.cp.terms.slice(0, -1) },
        })),
      ),
      ["INVALID_MODEL_INPUT"],
    );

    expectBlocked(
      assembleFormulationModel(
        withNutrients(components, (constraints) => ({
          ...constraints,
          cp: {
            ...constraints.cp,
            terms: [...constraints.cp.terms, constraints.cp.terms[0]!],
          },
        })),
      ),
      ["DUPLICATE_MODEL_ID"],
    );

    expectBlocked(
      assembleFormulationModel(
        withNutrients(components, (constraints) => ({
          ...constraints,
          cp: {
            ...constraints.cp,
            terms: constraints.cp.terms.map((term) => ({
              ...term,
              coefficient: -1,
            })),
          },
        })),
      ),
      ["INVALID_MODEL_INPUT"],
    );

    expectBlocked(
      assembleFormulationModel(
        withNutrients(components, (constraints) => ({
          ...constraints,
          cp: {
            ...constraints.cp,
            terms: constraints.cp.terms.map((term) => ({
              ...term,
              coefficient: Number.NaN,
            })),
          },
        })),
      ),
      ["INVALID_MODEL_INPUT"],
    );

    expectBlocked(
      assembleFormulationModel(
        withNutrients(components, (constraints) => ({
          ...constraints,
          cp: {
            ...constraints.cp,
            terms: constraints.cp.terms.map((term, index) =>
              index === 0 ? { ...term, selectedItemId: "other" } : term,
            ),
          },
        })),
      ),
      ["INCONSISTENT_MODEL_IDENTITY"],
    );

    expectBlocked(
      assembleFormulationModel(
        withNutrients(components, (constraints) => ({
          ...constraints,
          cp: {
            ...constraints.cp,
            terms: constraints.cp.terms.map((term, index) =>
              index === 0 ? { ...term, sourceFeedId: "other" } : term,
            ),
          },
        })),
      ),
      ["INCONSISTENT_MODEL_IDENTITY"],
    );
  });
});
