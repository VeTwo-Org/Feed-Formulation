//==========================================================================================//
//  Runtime Trace — Value Lineage Recorder                                                  //
//  Establishes lineage relationships from actual execution information (Source Record →    //
//  Retrieved Value → Validated Input → Calculation Operand → Derived Result). Never        //
//  infers lineage merely because two values have the same numeric value.                   //
//==========================================================================================//

import type { TraceContext } from "./trace-context";
import type { LineageLink } from "./trace-event";

// -----------------------------------------------------------------------------
// Lineage helpers
// -----------------------------------------------------------------------------

export interface LineageRecordOptions {
  readonly context: TraceContext;
  readonly fromValueId: string;
  readonly toValueId: string;
  readonly relationship:
    "retrieved" | "validated" | "operand" | "derived" | "consumed" | "output";
  readonly stepId?: string;
}

/** Record a lineage link between two traced values, established from actual
 *  execution information. */
export function recordLineage(options: LineageRecordOptions): boolean {
  const { context } = options;
  if (!context.enabled) {
    return false;
  }
  const link: LineageLink = {
    fromValueId: options.fromValueId,
    toValueId: options.toValueId,
    relationship: options.relationship,
    stepId: options.stepId,
  };
  return context.collector.addLineage(link);
}

/** Record a complete lineage chain: source -> retrieved -> validated -> operand -> derived. */
export function recordLineageChain(
  context: TraceContext,
  links: ReadonlyArray<{
    readonly fromValueId: string;
    readonly toValueId: string;
    readonly relationship: LineageRecordOptions["relationship"];
    readonly stepId?: string;
  }>,
): number {
  let recorded = 0;
  for (const link of links) {
    if (recordLineage({ context, ...link })) {
      recorded += 1;
    }
  }
  return recorded;
}
