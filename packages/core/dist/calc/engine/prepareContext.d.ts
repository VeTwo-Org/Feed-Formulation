import { getMineralLimits } from "../mineralLimitation";
import type { AnimalRequirements, VarEntry, UserFeedInput, RoughageConcentrateRatio, FeedWarning, DietFormulationInput, FeedDatabase } from "../types/Solver.types";
export interface SolverContext {
    validated: DietFormulationInput;
    feedDatabase: FeedDatabase;
    animal: AnimalRequirements;
    vars: VarEntry[];
    limits: NonNullable<ReturnType<typeof getMineralLimits>>;
    mineralInputs: UserFeedInput[];
    totalIntakeKg: number;
    cpTolerancePct: number;
    forageFractionOverride?: number;
    roughageConcentrateRatio?: RoughageConcentrateRatio;
    warnings: FeedWarning[];
}
/**
 * Builds every shared object required by both LP solvers.
 *
 * Nothing solver-specific happens here.
 * No LP model.
 * No objective.
 * No HiGHS.
 */
export declare function prepareContext(validated: DietFormulationInput): SolverContext;
//# sourceMappingURL=prepareContext.d.ts.map