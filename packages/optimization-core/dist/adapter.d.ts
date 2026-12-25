import type { OptimizationModel } from "./model.js";
import type { SolveResult } from "./result.js";
export interface SolverCapabilities {
    lp: boolean;
    mip: boolean;
    qp: boolean;
}
export interface SolveOptions {
    timeLimit?: number;
}
export interface SolverSession {
    solve(options?: SolveOptions): Promise<SolveResult>;
    dispose(): Promise<void> | void;
}
export interface SolverAdapter {
    id: string;
    version: string;
    capabilities: SolverCapabilities;
    init(): Promise<void>;
    solve(model: OptimizationModel, options?: SolveOptions): Promise<SolveResult>;
    createSession?(model: OptimizationModel): Promise<SolverSession>;
    dispose(): Promise<void> | void;
}
//# sourceMappingURL=adapter.d.ts.map