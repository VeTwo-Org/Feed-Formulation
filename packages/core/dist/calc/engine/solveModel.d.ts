export interface SolverResult {
    Status: string;
    ObjectiveValue?: number;
    Columns: Record<string, {
        Primal: number;
        Name?: string;
        Status?: string;
    }>;
}
/**
 * Executes HiGHS on the generated LP model.
 *
 * Throws a detailed error if no optimal solution exists.
 */
export declare function solveModel(lpModel: string): Promise<SolverResult>;
//# sourceMappingURL=solveModel.d.ts.map