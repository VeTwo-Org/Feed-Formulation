import { describe, expect, it } from "vitest";
import highs from "highs";
import { translateModel } from "../../../calc/formulation/solver/translator";
import { toHiGhsModelData } from "../../../calc/formulation/solver/highsBackend";
import type { FormulationModel } from "../../../calc/formulation/model/types";
import { buildModel, cloneModel, costModel } from "../model-validation/helpers";

function expectTranslationFailure(
  model: FormulationModel,
  fieldPathPart: string,
): void {
  const result = translateModel(model);
  expect(result.ok).toBe(false);
  if (result.ok) {
    throw new Error("expected translation failure");
  }
  expect(result.diagnostics).toHaveLength(1);
  expect(result.diagnostics[0]!.code).toBe("SOLVER_TRANSLATION_FAILED");
  expect(result.diagnostics[0]!.fieldPath).toContain(fieldPathPart);
}

describe("Phase 13 solver input translation", () => {
  it("translates a validated model into a neutral solver input with stable order", () => {
    const result = translateModel(buildModel());
    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("expected translation success");
    }

    expect(result.input.variables).toHaveLength(2);
    expect(
      result.input.variables.map((variable) => variable.variableId),
    ).toEqual(["feedQty:item-a", "feedQty:item-b"]);
    expect(result.input.constraints).toHaveLength(3);
    expect(
      result.input.constraints.map((constraint) => constraint.constraintId),
    ).toEqual(["dfi-total", "cp-daily-total", "de-daily-total"]);
    for (const constraint of result.input.constraints) {
      expect(constraint.terms).toHaveLength(2);
      expect(constraint.terms.map((term) => term.variableIndex)).toEqual([
        0, 1,
      ]);
    }
    expect(result.input.objective.direction).toBe("minimize");
    expect(result.input.objective.terms).toEqual([]);
  });

  it("translates explicit cost objective terms and direction", () => {
    const result = translateModel(
      costModel([
        { variableId: "feedQty:item-a", coefficient: 1 },
        { variableId: "feedQty:item-b", coefficient: 2 },
      ]),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("expected translation success");
    }
    expect(result.input.objective.direction).toBe("minimize");
    expect(result.input.objective.terms).toEqual([
      { variableIndex: 0, coefficient: 1 },
      { variableIndex: 1, coefficient: 2 },
    ]);
  });

  it("builds a finite CSC HiGHS model with names, bounds, and objective sense", async () => {
    const runtime = await highs();
    const translated = translateModel(buildModel());
    expect(translated.ok).toBe(true);
    if (!translated.ok) {
      throw new Error("expected translation success");
    }

    const data = toHiGhsModelData(translated.input, runtime);
    expect(data.numCols).toBe(2);
    expect(data.numRows).toBe(3);
    expect(data.colNames).toEqual(["feedQty:item-a", "feedQty:item-b"]);
    expect(data.rowNames).toEqual([
      "dfi-total",
      "cp-daily-total",
      "de-daily-total",
    ]);
    expect(data.sense).toBe(runtime.constants.objectiveSense.minimize);
    expect(Array.from(data.colLower)).toEqual([0, 0]);
    expect(Number.isFinite(data.colUpper[0]!)).toBe(false);
    expect(Number.isFinite(data.colUpper[1]!)).toBe(false);
    expect(Array.from(data.rowLower)).toEqual([0, 960, 24]);
    expect(Number.isFinite(data.rowLower[1]!)).toBe(true);
    expect(Number.isFinite(data.rowLower[2]!)).toBe(true);
    expect(Number.isFinite(data.rowUpper[0]!)).toBe(true);
    expect(Number.isFinite(data.rowUpper[1]!)).toBe(false);
    expect(Number.isFinite(data.rowUpper[2]!)).toBe(false);
    expect(Array.from(data.matrix.starts)).toEqual([0, 3, 6]);
    expect(Array.from(data.matrix.indices)).toEqual([0, 1, 2, 0, 1, 2]);
    expect(Array.from(data.matrix.values)).toEqual([1, 120, 3, 1, 80, 2]);
  });

  it("rejects a model with no variables", () => {
    const model = cloneModel(buildModel());
    const invalid = { ...model, variables: [] } as unknown as FormulationModel;
    expectTranslationFailure(invalid, "variables");
  });

  it("rejects a model with no constraints", () => {
    const model = cloneModel(buildModel());
    const invalid = {
      ...model,
      constraints: [],
    } as unknown as FormulationModel;
    expectTranslationFailure(invalid, "constraints");
  });

  it("rejects unknown constraint variables", () => {
    const model = cloneModel(buildModel());
    const constraints = model.constraints.map((constraint, index) => {
      if (index !== 1) {
        return constraint;
      }
      return {
        ...constraint,
        terms: constraint.terms.map((term, termIndex) =>
          termIndex === 0 ? { ...term, variableId: "missing-variable" } : term,
        ),
      };
    });
    expectTranslationFailure(
      { ...model, constraints } as unknown as FormulationModel,
      "terms[0].variableId",
    );
  });

  it("rejects duplicate constraint terms", () => {
    const model = cloneModel(buildModel());
    const constraints = model.constraints.map((constraint, index) => {
      if (index !== 1) {
        return constraint;
      }
      return {
        ...constraint,
        terms: constraint.terms.map((term, termIndex) =>
          termIndex === 1 ? { ...term, variableId: "item-a" } : term,
        ),
      };
    });
    expectTranslationFailure(
      { ...model, constraints } as unknown as FormulationModel,
      "constraints[1].terms[1].variableId",
    );
  });

  it("rejects invalid variable upper bounds", () => {
    const model = cloneModel(buildModel());
    const variables = model.variables.map((variable, index) =>
      index === 0 ? { ...variable, upperBound: -1 } : variable,
    );
    expectTranslationFailure(
      { ...model, variables } as unknown as FormulationModel,
      "variables[0].upperBound",
    );
  });

  it("rejects duplicate objective terms", () => {
    const model = cloneModel(
      costModel([
        { variableId: "feedQty:item-a", coefficient: 1 },
        { variableId: "feedQty:item-b", coefficient: 2 },
      ]),
    );
    const objective = {
      ...model.objective,
      terms: model.objective.terms.map((term, index) =>
        index === 1 ? { ...term, variableId: "feedQty:item-a" } : term,
      ),
    };
    expectTranslationFailure(
      { ...model, objective } as unknown as FormulationModel,
      "objective.terms[1].variableId",
    );
  });
});
