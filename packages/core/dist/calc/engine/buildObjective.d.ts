import type { VarEntry } from "../types/Solver.types";
/**
 * The LP objective. Without any cost objective in the model, the solver
 * minimizes the deviation of achieved CP from the exact target weight
 * (`reqCP_kg`) via a pair of slack variables — the "minimize deviation
 * from exact target weight" fallback the CP requirement literally is
 * (reqCP_kg is a target *weight*, in kg).
 */
export declare function buildObjective(vars: VarEntry[], mode: "force" | "soft"): {
    objectiveExpr: string;
};
//# sourceMappingURL=buildObjective.d.ts.map