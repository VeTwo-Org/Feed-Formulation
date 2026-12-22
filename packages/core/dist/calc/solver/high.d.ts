interface HighsColumnResult {
    Name?: string;
    Primal: number;
    Status?: string;
}
interface HighsSolveResult {
    Status: string;
    ObjectiveValue?: number;
    Columns: Record<string, HighsColumnResult>;
    Rows?: unknown[];
}
interface HighsInstance {
    solve: (lpModel: string, options?: Record<string, unknown>) => HighsSolveResult;
}
/** HiGHS/WASM init is async and non-trivial — do it once, cache the instance. */
export declare function getHighs(): Promise<HighsInstance>;
export {};
//# sourceMappingURL=high.d.ts.map