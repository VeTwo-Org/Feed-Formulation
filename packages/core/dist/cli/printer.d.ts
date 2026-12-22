export type TableRow = Record<string, unknown>;
interface PrinterOptions {
    title?: string;
    rows: TableRow[];
    status?: string;
    runtime?: string;
    objective?: number;
    variables?: number;
    constraints?: number;
    feedAmounts?: Record<string, number>;
    meta?: {
        forageFraction?: number;
        concentrateFraction?: number;
        mineralFraction?: number;
        warnings?: string[];
    };
}
export declare function printResult({ title, rows, status, runtime, objective, variables, constraints, feedAmounts, meta, }: PrinterOptions): void;
export {};
//# sourceMappingURL=printer.d.ts.map