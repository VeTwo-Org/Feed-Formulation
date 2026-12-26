import { describe, expect, it } from "vitest";
import { reconstructSolverResult } from "../../../calc/formulation";
import type { FormulationModel } from "../../../calc/formulation/model/types";
import { realModel } from "../model-validation/helpers";
import { real500Request } from "../normalization/helpers";
import { TEST_POLICY, cloneResult, solveFake } from "./helpers";

function withModifiedModel(
  result: ReturnType<typeof cloneResult>,
  mutate: (model: FormulationModel) => FormulationModel,
) {
  return {
    ...result,
    model: mutate(structuredClone(result.model)),
  };
}

describe("Phase 14 corrupted/incomplete result rejection", () => {
  it("rejects a model with duplicate selected item ids", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const corrupted = withModifiedModel(result, (modified) => {
      const variables = [...modified.variables];
      variables[1] = {
        ...variables[1]!,
        selectedItemId: variables[0]!.selectedItemId,
      };
      return { ...modified, variables };
    });

    const output = reconstructSolverResult(corrupted, {
      model: corrupted.model,
      request: real500Request(),
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("rejected_invalid_input");
    expect(output.ingredients).toBeNull();
    expect(output.totals).toBeNull();
  });

  it("rejects a model missing a dense CP coefficient", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const corrupted = withModifiedModel(result, (modified) => ({
      ...modified,
      constraints: modified.constraints.map((constraint) =>
        constraint.kind === "nutrient" && constraint.nutrient === "cp"
          ? {
              ...constraint,
              terms: constraint.terms.filter(
                (term) => term.variableId !== "feedQty:item-2",
              ),
            }
          : constraint,
      ),
    }));

    const output = reconstructSolverResult(corrupted, {
      model: corrupted.model,
      request: real500Request(),
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("rejected_invalid_input");
    expect(output.ingredients).toBeNull();
    expect(output.totals).toBeNull();
  });

  it("rejects a model containing an auxiliary variable absent from constraints", async () => {
    const model = realModel();
    const result = await solveFake(model, [6, 2, 1], 0);
    const corrupted = withModifiedModel(result, (modified) => ({
      ...modified,
      variables: [
        ...modified.variables,
        {
          ...modified.variables[0]!,
          variableId: "feedQty:auxiliary",
          selectedItemId: "item-aux",
          sourceFeedId: "alfalfa_hay_early_bloom",
        },
      ],
    }));

    const output = reconstructSolverResult(corrupted, {
      model: corrupted.model,
      request: real500Request(),
      numericalPolicy: TEST_POLICY,
    });

    expect(output.status).toBe("rejected_invalid_input");
    expect(output.ingredients).toBeNull();
    expect(output.totals).toBeNull();
  });
});
