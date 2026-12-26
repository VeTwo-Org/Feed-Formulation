//==========================================================================================//
//  Formulation Domain — Phase 11 Public API Tests                                         //
//  Barrel exports, error codes, and the absence of solver-specific surface.               //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import * as formulation from "../../../calc/formulation";
import {
  assembleFormulationModel,
  resolveObjective,
} from "../../../calc/formulation/model";

describe("Phase 11 public API", () => {
  it("exports the model assembly entry point from the formulation barrel", () => {
    expect(typeof formulation.assembleFormulationModel).toBe("function");
    expect(formulation.assembleFormulationModel).toBe(assembleFormulationModel);
  });

  it("exports the objective resolver for internal wiring", () => {
    expect(typeof formulation.resolveObjective).toBe("function");
    expect(formulation.resolveObjective).toBe(resolveObjective);
  });

  it("registers the Phase 11 error codes", () => {
    expect(formulation.FormulationErrorCode.MISSING_OBJECTIVE_POLICY).toBe(
      "MISSING_OBJECTIVE_POLICY",
    );
    expect(formulation.FormulationErrorCode.OBJECTIVE_POLICY_UNRESOLVED).toBe(
      "OBJECTIVE_POLICY_UNRESOLVED",
    );
    expect(formulation.FormulationErrorCode.MISSING_COST_CONTRACT).toBe(
      "MISSING_COST_CONTRACT",
    );
    expect(formulation.FormulationErrorCode.INVALID_MODEL_BOUNDS).toBe(
      "INVALID_MODEL_BOUNDS",
    );
    expect(formulation.FormulationErrorCode.UNSUPPORTED_VARIABLE_QUANTITY).toBe(
      "UNSUPPORTED_VARIABLE_QUANTITY",
    );
  });

  it("resolves an explicit feasibility-only objective without terms", () => {
    const result = resolveObjective(
      { policy: "feasibility", approved: true, approvalSource: "test-only" },
      [],
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.objective.policy).toBe("feasibility");
    expect(result.objective.terms).toEqual([]);
    expect(result.objective.expressionUnit).toBe("none");
  });

  it("blocks an undecided objective through the resolver", () => {
    const result = resolveObjective({ policy: "undecided" }, []);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.objective).toBeNull();
    expect(result.diagnostics.map((entry) => entry.code)).toContain(
      "OBJECTIVE_POLICY_UNRESOLVED",
    );
  });

  it("blocks a cost objective without a contract through the resolver", () => {
    const result = resolveObjective(
      { policy: "cost", approvalSource: "test-only" },
      [],
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.diagnostics.map((entry) => entry.code)).toContain(
      "MISSING_COST_CONTRACT",
    );
  });
});
