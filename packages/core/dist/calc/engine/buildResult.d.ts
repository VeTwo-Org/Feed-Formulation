import type { VarEntry, NutrientTotals, FeedWarning, DietFormulationResult } from "../types/Solver.types";
interface BuildResultInput {
    vars: VarEntry[];
    feedAmounts: Record<string, number>;
    totals: NutrientTotals;
    warnings: FeedWarning[];
    solution: {
        Status: string;
        ObjectiveValue?: number;
    };
    animal: any;
}
export declare function buildResult({ vars, feedAmounts, totals, warnings, solution, animal, }: BuildResultInput): DietFormulationResult;
export {};
//# sourceMappingURL=buildResult.d.ts.map