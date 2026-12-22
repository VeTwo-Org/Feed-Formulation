import type { NutrientTotals, VarEntry, FeedDatabase } from "../types/Solver.types";
interface HighsSolution {
    Columns: Record<string, {
        Primal: number;
    }>;
}
export interface ExtractedSolution {
    feedAmounts: Record<string, number>;
    totals: NutrientTotals;
}
/**
 * Converts HiGHS primal variables into
 * feed amounts and nutrient totals.
 */
export declare function extractSolution(solution: HighsSolution, vars: VarEntry[], feedDatabase: FeedDatabase): ExtractedSolution;
export {};
//# sourceMappingURL=extractSolution.d.ts.map