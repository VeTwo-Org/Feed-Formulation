import { describe, expect, it } from "vitest";

import type { FormulationModel } from "../../../calc/formulation/model";
import { validateFormulationModel } from "../../../calc/formulation";
import { approval, buildModel, cloneModel, costModel } from "./helpers";

function mutableCopy(model: FormulationModel): any {
  return structuredClone(model);
}

function expectFailure(
  result: ReturnType<typeof validateFormulationModel>,
  codes: readonly string[],
): void {
  if (result.ok) throw new Error("expected validation failure");
  for (const code of codes) {
    expect(result.blocking.map((entry) => entry.code)).toContain(code);
  }
}

describe("Phase 12 structural validation", () => {
  it("accepts a valid feasibility-only model without claiming feasibility", () => {
    const model = buildModel();
    const result = validateFormulationModel(model);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.valid).toBe(true);
    expect(result.model).toBe(model);
    expect(result.analysis.feasibility).toBe("unknown");
    expect(result.analysis.objective.status).toBe("bounded");
    expect(result.blocking).toHaveLength(0);
    expect(
      result.diagnostics.some(
        (entry) => entry.code === "MODEL_INFEASIBLE_PROVEN",
      ),
    ).toBe(false);
  });

  it("rejects an empty variable set", () => {
    const model = mutableCopy(buildModel());
    model.variables = [];
    expectFailure(validateFormulationModel(model), ["INVALID_MODEL_INPUT"]);
  });

  it("rejects duplicate variable ids and selected item ids", () => {
    const model = mutableCopy(buildModel());
    model.variables[1].variableId = model.variables[0]!.variableId;
    expectFailure(validateFormulationModel(model), ["DUPLICATE_MODEL_ID"]);

    const selected = mutableCopy(buildModel());
    selected.variables[1]!.selectedItemId =
      selected.variables[0]!.selectedItemId;
    selected.variables[1]!.coefficientSelectedItemId =
      selected.variables[0]!.selectedItemId;
    expectFailure(validateFormulationModel(selected), ["DUPLICATE_MODEL_ID"]);
  });

  it("rejects unknown variable references and missing dense coverage", () => {
    const model = mutableCopy(buildModel());
    model.constraints[0]!.terms[0]!.variableId = "missing-variable";
    expectFailure(validateFormulationModel(model), ["UNKNOWN_MODEL_VARIABLE"]);

    const missing = mutableCopy(buildModel());
    missing.constraints[1]!.terms.pop();
    expectFailure(validateFormulationModel(missing), ["INVALID_MODEL_INPUT"]);
  });

  it("rejects invalid variable bounds and non-finite values", () => {
    const negative = mutableCopy(buildModel());
    negative.variables[0]!.lowerBound = -1;
    expectFailure(validateFormulationModel(negative), ["INVALID_MODEL_BOUNDS"]);

    const nonFinite = mutableCopy(buildModel());
    nonFinite.variables[0]!.upperBound = Number.NaN;
    expectFailure(validateFormulationModel(nonFinite), [
      "NON_FINITE_NUMERIC_VALUE",
    ]);
  });

  it("rejects unsupported units, bases, and nutrient identities", () => {
    const unit = mutableCopy(buildModel());
    unit.constraints[0]!.quantityUnit = "kgDM/day";
    expectFailure(validateFormulationModel(unit), [
      "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
    ]);

    const nutrientUnit = mutableCopy(buildModel());
    nutrientUnit.constraints[1]!.terms[0]!.coefficientUnit = "Mcal/kg";
    expectFailure(validateFormulationModel(nutrientUnit), [
      "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
    ]);
  });

  it("rejects mismatched selected-item and source-feed identities", () => {
    const model = mutableCopy(buildModel());
    model.constraints[1]!.terms[0]!.selectedItemId = "different-item";
    expectFailure(validateFormulationModel(model), [
      "INCONSISTENT_MODEL_IDENTITY",
    ]);

    const source = mutableCopy(buildModel());
    source.constraints[1]!.terms[0]!.sourceFeedId = "different-feed";
    expectFailure(validateFormulationModel(source), [
      "INCONSISTENT_MODEL_IDENTITY",
    ]);
  });

  it("rejects metadata, counts, provenance, and constraint-order inconsistencies", () => {
    const counts = mutableCopy(buildModel());
    counts.metadata.variableCount = counts.variables.length + 1;
    expectFailure(validateFormulationModel(counts), [
      "INCONSISTENT_MODEL_IDENTITY",
    ]);

    const order = mutableCopy(buildModel());
    const [dfi, cp, de] = order.constraints;
    order.constraints = [dfi, de, cp];
    expectFailure(validateFormulationModel(order), ["INVALID_MODEL_INPUT"]);

    const policy = mutableCopy(buildModel());
    policy.metadata.objectivePolicy = "cost";
    expectFailure(validateFormulationModel(policy), [
      "INCONSISTENT_MODEL_IDENTITY",
    ]);
  });

  it("rejects malformed cost objectives", () => {
    const missing = mutableCopy(
      costModel([
        { variableId: "feedQty:item-a", coefficient: 1 },
        { variableId: "feedQty:item-b", coefficient: 2 },
      ]),
    );
    missing.objective.terms.pop();
    expectFailure(validateFormulationModel(missing), [
      "MISSING_OBJECTIVE_COEFFICIENT",
    ]);

    const duplicate = mutableCopy(
      costModel([
        { variableId: "feedQty:item-a", coefficient: 1 },
        { variableId: "feedQty:item-b", coefficient: 2 },
      ]),
    );
    duplicate.objective.terms.splice(
      1,
      0,
      structuredClone(duplicate.objective.terms[0]),
    );
    expectFailure(validateFormulationModel(duplicate), ["DUPLICATE_MODEL_ID"]);

    const unknown = mutableCopy(
      costModel([
        { variableId: "feedQty:item-a", coefficient: 1 },
        { variableId: "feedQty:item-b", coefficient: 2 },
      ]),
    );
    unknown.objective.terms[0]!.variableId = "missing-variable";
    expectFailure(validateFormulationModel(unknown), [
      "UNKNOWN_MODEL_VARIABLE",
    ]);

    const nonFinite = mutableCopy(
      costModel([
        { variableId: "feedQty:item-a", coefficient: 1 },
        { variableId: "feedQty:item-b", coefficient: 2 },
      ]),
    );
    nonFinite.objective.terms[0]!.coefficient = Number.NaN;
    expectFailure(validateFormulationModel(nonFinite), [
      "NON_FINITE_OBJECTIVE_COEFFICIENT",
    ]);

    const wrongUnit = mutableCopy(
      costModel([
        { variableId: "feedQty:item-a", coefficient: 1 },
        { variableId: "feedQty:item-b", coefficient: 2 },
      ]),
    );
    wrongUnit.objective.terms[0]!.unit = "USD";
    expectFailure(validateFormulationModel(wrongUnit), [
      "INCOMPATIBLE_OBJECTIVE_CURRENCY",
    ]);

    const reordered = mutableCopy(
      costModel([
        { variableId: "feedQty:item-a", coefficient: 1 },
        { variableId: "feedQty:item-b", coefficient: 2 },
      ]),
    );
    reordered.objective.terms.reverse();
    expectFailure(validateFormulationModel(reordered), ["INVALID_MODEL_INPUT"]);
  });

  it("rejects a non-empty or incorrectly directed feasibility-only objective", () => {
    const withTerms = mutableCopy(
      costModel([
        { variableId: "feedQty:item-a", coefficient: 1 },
        { variableId: "feedQty:item-b", coefficient: 2 },
      ]),
    );
    withTerms.objective.policy = "feasibility";
    withTerms.objective.direction = "minimize";
    withTerms.objective.expressionUnit = "none";
    withTerms.objective.provenance.policy = "feasibility";
    expectFailure(validateFormulationModel(withTerms), ["INVALID_MODEL_INPUT"]);

    const wrongDirection = mutableCopy(buildModel());
    wrongDirection.objective.direction = "maximize";
    expectFailure(validateFormulationModel(wrongDirection), [
      "UNSUPPORTED_OBJECTIVE_DIRECTION",
    ]);
  });

  it("rejects non-object and null models", () => {
    expectFailure(
      validateFormulationModel(null as unknown as FormulationModel),
      ["INVALID_MODEL_INPUT"],
    );
    expectFailure(validateFormulationModel([] as unknown as FormulationModel), [
      "INVALID_MODEL_INPUT",
    ]);
  });

  it("does not mutate or unfreeze a valid model", () => {
    const model = buildModel();
    const before = structuredClone(model);
    const result = validateFormulationModel(model);

    expect(result.ok).toBe(true);
    expect(model).toEqual(before);
    expect(Object.isFrozen(model)).toBe(true);
    expect(Object.isFrozen(model.variables)).toBe(true);
  });

  it("is deterministic for repeated validation", () => {
    const model = buildModel();
    expect(validateFormulationModel(model)).toEqual(
      validateFormulationModel(model),
    );
  });
});
