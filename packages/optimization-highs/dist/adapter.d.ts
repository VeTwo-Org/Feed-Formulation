import type { SolverAdapter, SolveOptions, OptimizationModel } from "@vetwo/optimization-core";
export declare class HighsAdapter implements SolverAdapter {
    id: string;
    version: string;
    capabilities: {
        lp: boolean;
        mip: boolean;
        qp: boolean;
    };
    init(): Promise<void>;
    solve(model: OptimizationModel, options?: SolveOptions): Promise<any>;
    createSession(model: OptimizationModel): Promise<any>;
    dispose(): Promise<void>;
}
export declare function createHighsAdapter(): HighsAdapter;
//# sourceMappingURL=adapter.d.ts.map