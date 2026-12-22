import type { TraceContext } from "./trace-context";
export interface LineageRecordOptions {
    readonly context: TraceContext;
    readonly fromValueId: string;
    readonly toValueId: string;
    readonly relationship: "retrieved" | "validated" | "operand" | "derived" | "consumed" | "output";
    readonly stepId?: string;
}
/** Record a lineage link between two traced values, established from actual
 *  execution information. */
export declare function recordLineage(options: LineageRecordOptions): boolean;
/** Record a complete lineage chain: source -> retrieved -> validated -> operand -> derived. */
export declare function recordLineageChain(context: TraceContext, links: ReadonlyArray<{
    readonly fromValueId: string;
    readonly toValueId: string;
    readonly relationship: LineageRecordOptions["relationship"];
    readonly stepId?: string;
}>): number;
//# sourceMappingURL=trace-lineage.d.ts.map