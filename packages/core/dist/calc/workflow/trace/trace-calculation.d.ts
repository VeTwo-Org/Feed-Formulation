import type { TraceContext } from "./trace-context";
import type { StepId } from "../schema";
export interface CalculationRecordOptions {
    readonly context: TraceContext;
    readonly stepId?: StepId;
    readonly formulaId: string;
    /** Verified textual expression (e.g. "DFI = (consumption / 100) * weight"). */
    readonly expression: string;
    /** The actual operands observed, keyed by symbol name. */
    readonly operands: ReadonlyMap<string, unknown>;
    /** Operand units keyed by symbol name. */
    readonly operandUnits?: ReadonlyMap<string, string>;
    /** Substituted values actually used (mirrors operands, may be redacted). */
    readonly substitutedValues: ReadonlyMap<string, unknown>;
    /** Intermediate results actually produced, in logical order. */
    readonly intermediateResults?: ReadonlyArray<{
        readonly label: string;
        readonly expression: string;
        readonly result: unknown;
        readonly unit?: string;
    }>;
    /** The actual final result returned by the domain calculation. */
    readonly finalResult: unknown;
    readonly outputUnit?: string;
    readonly producingStepId?: StepId;
}
/** Record a calculation event plus its operand/result values and provenance. */
export declare function recordCalculation(options: CalculationRecordOptions): boolean;
/** Record a calculation failure (observed error, not a recalculation). */
export declare function recordCalculationFailure(context: TraceContext, stepId: StepId | undefined, formulaId: string, expression: string | undefined, operands: ReadonlyMap<string, unknown>, error: {
    code: string;
    message: string;
    category?: string;
}): boolean;
//# sourceMappingURL=trace-calculation.d.ts.map