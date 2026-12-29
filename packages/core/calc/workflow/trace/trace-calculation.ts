//==========================================================================================//
//  Runtime Trace — Calculation Recorder                                                    //
//  Records actual mathematical operations performed by domain code. Observational only:    //
//  records operands, substitutions, and results produced by the real calculation. Never    //
//  independently recalculates or presents a second result as the production result.        //
//==========================================================================================//

import type { TraceContext } from "./trace-context";
import type { TraceValue, ProvenanceRef } from "./trace-event";
import type { StepId } from "../schema";
import { redactValue } from "./trace-context";

// -----------------------------------------------------------------------------
// Calculation record
// -----------------------------------------------------------------------------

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
export function recordCalculation(options: CalculationRecordOptions): boolean {
  const { context } = options;
  if (!context.enabled) {
    return false;
  }

  const operandsData: Record<string, unknown> = {};
  const operandUnitsData: Record<string, string> = {};
  const substitutedData: Record<string, unknown> = {};
  const operandValueIds: string[] = [];

  for (const [symbol, value] of options.operands) {
    const valueId = `calc:${options.formulaId}:operand:${symbol}`;
    operandsData[symbol] = value;
    if (options.operandUnits?.has(symbol)) {
      operandUnitsData[symbol] = options.operandUnits.get(symbol)!;
    }
    substitutedData[symbol] = redactValue(
      context.recordingPolicy,
      valueId,
      options.substitutedValues.get(symbol) ?? value,
    );
    operandValueIds.push(valueId);

    context.collector.addValue({
      valueId,
      actualValue: redactValue(context.recordingPolicy, valueId, value),
      type: typeof value,
      unit: options.operandUnits?.get(symbol),
      provenance: {
        category: "runtime",
        sourceName: "domain-calculation-operand",
        field: symbol,
      },
      producingStepId: options.stepId,
      consumingStepIds: [options.stepId].filter(Boolean) as string[],
    });
  }

  const intermediateResultsData = options.intermediateResults?.map(
    (ir, idx) => {
      const valueId = `calc:${options.formulaId}:intermediate:${idx}`;
      context.collector.addValue({
        valueId,
        actualValue: redactValue(context.recordingPolicy, valueId, ir.result),
        type: typeof ir.result,
        unit: ir.unit,
        provenance: {
          category: "derived",
          sourceName: `calculation:${options.formulaId}`,
          field: ir.label,
        },
        producingStepId: options.stepId,
        consumingStepIds: [options.stepId].filter(Boolean) as string[],
      });
      return {
        label: ir.label,
        expression: ir.expression,
        result: redactValue(context.recordingPolicy, valueId, ir.result),
        unit: ir.unit,
      };
    },
  );

  const finalValueId = `calc:${options.formulaId}:result`;
  context.collector.addValue({
    valueId: finalValueId,
    actualValue: redactValue(
      context.recordingPolicy,
      finalValueId,
      options.finalResult,
    ),
    type: typeof options.finalResult,
    unit: options.outputUnit,
    provenance: {
      category: "derived",
      sourceName: `calculation:${options.formulaId}`,
      field: "result",
    },
    producingStepId: options.stepId,
    consumingStepIds: [options.stepId].filter(Boolean) as string[],
  });

  const data: Record<string, unknown> = {
    formulaId: options.formulaId,
    expression: options.expression,
    operands: operandsData,
    operandUnits: operandUnitsData,
    substitutedValues: substitutedData,
    intermediateResults: intermediateResultsData ?? [],
    finalResult: redactValue(
      context.recordingPolicy,
      finalValueId,
      options.finalResult,
    ),
    outputUnit: options.outputUnit,
  };

  return context.collector.add({
    eventId: crypto.randomUUID(),
    traceId: context.traceId,
    executionId: context.executionId,
    parentExecutionId: context.parentExecutionId,
    stepId: options.stepId,
    sequence: context.collector.getEventCount(),
    timestamp: new Date().toISOString(),
    category: "calculation",
    type: "calculation.completed",
    status: "completed",
    data,
    values: [],
    lineage: [],
  });
}

/** Record a calculation failure (observed error, not a recalculation). */
export function recordCalculationFailure(
  context: TraceContext,
  stepId: StepId | undefined,
  formulaId: string,
  expression: string | undefined,
  operands: ReadonlyMap<string, unknown>,
  error: { code: string; message: string; category?: string },
): boolean {
  if (!context.enabled) {
    return false;
  }
  const operandsData: Record<string, unknown> = {};
  for (const [symbol, value] of operands) {
    operandsData[symbol] = value;
  }
  return context.collector.add({
    eventId: crypto.randomUUID(),
    traceId: context.traceId,
    executionId: context.executionId,
    parentExecutionId: context.parentExecutionId,
    stepId,
    sequence: context.collector.getEventCount(),
    timestamp: new Date().toISOString(),
    category: "calculation",
    type: "calculation.failed",
    status: "failed",
    data: {
      formulaId,
      expression,
      operands: operandsData,
      errorCode: error.code,
      errorMessage: error.message,
    },
    error: {
      category: error.category ?? "calculation",
      code: error.code,
      message: error.message,
      stepId,
      executionId: context.executionId,
      terminated: true,
    },
  });
}
