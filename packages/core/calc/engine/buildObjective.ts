// import { VarEntry } from "../forceDynamicFormulation";
import { buildLinearExpr } from "../solver/buildLPModel";
import type { VarEntry } from "../types/Solver.types";

/**
 * The LP objective. Without any cost objective in the model, the solver
 * minimizes the deviation of achieved CP from the exact target weight
 * (`reqCP_kg`) via a pair of slack variables — the "minimize deviation
 * from exact target weight" fallback the CP requirement literally is
 * (reqCP_kg is a target *weight*, in kg).
 */
export function buildObjective(vars: VarEntry[], mode: "force" | "soft") {
  if (mode === "force") {
    return {
      objectiveExpr: "cp_dev_pos + cp_dev_neg",
    };
  }

  //-------------------------------------------------
  // SOFT
  //-------------------------------------------------

  return {
    objectiveExpr: buildLinearExpr([
      {
        coef: 1,
        varName: "cp_dev_pos",
      },

      {
        coef: 1,
        varName: "cp_dev_neg",
      },

      ...vars.map((v) => ({
        coef: 0.000001,
        varName: v.varName,
      })),
    ]),
  };
}
