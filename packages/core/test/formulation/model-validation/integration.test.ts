import { describe, expect, it } from "vitest";

import { validateFormulationModel } from "../../../calc/formulation";
import { costObjective, realModel } from "./helpers";

describe("Phase 12 real-data integration", () => {
  it("validates the real 500 kg feasibility-only model", () => {
    const model = realModel();
    const result = validateFormulationModel(model);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.model).toBe(model);
    expect(result.analysis.feasibility).toBe("unknown");
    expect(result.analysis.objective.status).toBe("bounded");
    expect(result.analysis.regionBounded).toBe(true);
    expect(result.blocking).toHaveLength(0);
  });

  it("validates the real 500 kg cost model and bounds variables via the DFI upper", () => {
    const model = realModel(
      costObjective(
        [
          { variableId: "feedQty:item-0", coefficient: 1 },
          { variableId: "feedQty:item-1", coefficient: 2 },
          { variableId: "feedQty:item-2", coefficient: 3 },
        ],
        { direction: "minimize" },
      ),
    );
    const result = validateFormulationModel(model);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.analysis.objective.status).toBe("bounded");
    expect(result.analysis.regionBounded).toBe(true);
    expect(result.analysis.feasibility).toBe("unknown");
  });

  it("keeps a maximized real 500 kg cost objective bounded by the DFI upper", () => {
    const model = realModel(
      costObjective(
        [
          { variableId: "feedQty:item-0", coefficient: 1 },
          { variableId: "feedQty:item-1", coefficient: 2 },
          { variableId: "feedQty:item-2", coefficient: 3 },
        ],
        { direction: "maximize" },
      ),
    );
    const result = validateFormulationModel(model);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.analysis.objective.status).toBe("bounded");
    expect(result.analysis.objective.boundedForDirection).toBe(true);
  });

  it("does not expose solver, solution, or solver-matrix fields", () => {
    const model = realModel();
    const result = validateFormulationModel(model);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.model).not.toHaveProperty("solverStatus");
    expect(result.model).not.toHaveProperty("solution");
    for (const constraint of result.model.constraints) {
      expect(constraint).not.toHaveProperty("solverMatrix");
    }
  });
});
