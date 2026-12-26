import { describe, expect, it } from "vitest";

import type { FormulationModel } from "../../../calc/formulation/model";
import { validateFormulationModel } from "../../../calc/formulation";
import { analyzeFormulationModel } from "../../../calc/formulation/model/validation/analysis";
import { buildModel, costModel } from "./helpers";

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

describe("Phase 12 safe pre-solve analysis", () => {
  it("proves infeasibility from tightened upper bounds", () => {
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
        value: 0,
        unit: "Mcal/day",
        source: "synthetic fixture (clearly labeled)",
      },
    });

    const result = validateFormulationModel(model);
    expectFailure(result, ["MODEL_INFEASIBLE_PROVEN"]);
    if (result.ok) return;
    expect(result.analysis.feasibility).toBe("proven-infeasible");
    expect(result.model).toBeNull();
  });

  it("reports unknown feasibility without claiming feasibility", () => {
    const model = buildModel({ dfiLower: 0, dfiUpper: 100 });
    const result = validateFormulationModel(model);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.analysis.feasibility).toBe("unknown");
    expect(result.analysis.objective.status).toBe("bounded");
    expect(result.analysis.regionBounded).toBe(true);
  });

  it("uses exact rational arithmetic for decimal boundary equality", () => {
    const model = buildModel({
      dfiLower: 0,
      dfiUpper: 100,
      cpRequirement: {
        semantics: "minimum",
        value: 0.3,
        unit: "g/day",
        source: "synthetic fixture (clearly labeled)",
      },
      deRequirement: {
        semantics: "minimum",
        value: 0,
        unit: "Mcal/day",
        source: "synthetic fixture (clearly labeled)",
      },
      variableBounds: [
        { lower: 3, upper: null },
        { lower: 0, upper: null },
      ],
    });

    const result = validateFormulationModel(model);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.analysis.feasibility).toBe("unknown");
    expect(result.analysis.objective.status).toBe("bounded");
  });

  it("analyzes objective unboundedness defensively when a DFI upper is absent", () => {
    const model = mutableCopy(
      costModel(
        [
          { variableId: "feedQty:item-a", coefficient: 1 },
          { variableId: "feedQty:item-b", coefficient: 2 },
        ],
        { direction: "maximize" },
      ),
    );
    model.constraints[0]!.upperBound = null;

    const analysis = analyzeFormulationModel(model);
    expect(analysis.feasibility).toBe("unknown");
    expect(analysis.objective.status).toBe("unbounded");
    expect(analysis.objective.unboundedSides).toContain("above");
    expect(analysis.objective.boundedForDirection).toBe(false);
    expect(analysis.regionBounded).toBe(false);
  });

  it("distinguishes unbounded above from bounded for minimization", () => {
    const model = mutableCopy(
      costModel(
        [
          { variableId: "feedQty:item-a", coefficient: 1 },
          { variableId: "feedQty:item-b", coefficient: 2 },
        ],
        { direction: "minimize" },
      ),
    );
    model.constraints[0]!.upperBound = null;

    const analysis = analyzeFormulationModel(model);
    expect(analysis.objective.status).toBe("unbounded");
    expect(analysis.objective.unboundedSides).toContain("above");
    expect(analysis.objective.boundedForDirection).toBe(true);
  });

  it("handles negative coefficients with null uppers", () => {
    const model = mutableCopy(
      costModel(
        [
          { variableId: "feedQty:item-a", coefficient: 1 },
          { variableId: "feedQty:item-b", coefficient: 2 },
        ],
        { direction: "minimize" },
      ),
    );
    model.objective.terms[0]!.coefficient = -1;
    model.constraints[0]!.upperBound = null;

    const analysis = analyzeFormulationModel(model);
    expect(analysis.objective.status).toBe("unbounded");
    expect(analysis.objective.unboundedSides).toContain("below");
    expect(analysis.objective.boundedForDirection).toBe(false);
  });
});
