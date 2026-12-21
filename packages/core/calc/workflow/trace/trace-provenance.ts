//==========================================================================================//
//  Runtime Trace — Data Provenance Recorder                                                //
//  Records where each traced value comes from, using the four-way provenance classification//
//  (Canonical / Generated / Runtime / Derived) established in W1. Never invents a source.  //
//==========================================================================================//

import { TraceCollector } from "./trace-collector";
import type { TraceContext } from "./trace-context";
import type { TraceValue, ProvenanceRef } from "./trace-event";
import { redactValue } from "./trace-context";

// -----------------------------------------------------------------------------
// Provenance helpers
// -----------------------------------------------------------------------------

export interface ProvenanceRecordOptions {
  readonly context: TraceContext;
  readonly valueId: string;
  readonly actualValue: unknown;
  readonly type: string;
  readonly provenance: ProvenanceRef;
  readonly unit?: string;
  readonly producingStepId?: string;
  readonly consumingStepIds?: readonly string[];
  readonly key?: string; // field key within event data, for redaction
}

/** Record a traced value and its provenance. The value is subject to the
 *  recording/redaction policy. */
export function recordProvenanceValue(
  options: ProvenanceRecordOptions,
): boolean {
  const { context } = options;
  if (!context.enabled) {
    return false;
  }
  const safeValue = redactValue(
    context.recordingPolicy,
    options.key ?? options.valueId,
    options.actualValue,
  );
  const value: TraceValue = {
    valueId: options.valueId,
    actualValue: safeValue,
    type: options.type,
    unit: options.unit,
    provenance: options.provenance,
    producingStepId: options.producingStepId,
    consumingStepIds: options.consumingStepIds
      ? Array.from(options.consumingStepIds)
      : [],
  };
  return context.collector.addValue(value);
}

/** Build a provenance reference for a canonical data source. */
export function canonicalProvenance(fields: {
  sourceName: string;
  sourcePath?: string;
  datasetId?: string;
  provider?: string;
  lookupKey?: string;
  field?: string;
  recordId?: string;
  species?: string;
  status?: string;
  unit?: string;
}): ProvenanceRef {
  return {
    category: "canonical",
    sourceName: fields.sourceName,
    sourcePath: fields.sourcePath,
    datasetId: fields.datasetId,
    provider: fields.provider,
    lookupKey: fields.lookupKey,
    field: fields.field,
    recordId: fields.recordId,
    species: fields.species,
    status: fields.status,
    unit: fields.unit,
  };
}

/** Build a provenance reference for a generated runtime artifact. */
export function generatedProvenance(fields: {
  sourceName: string;
  sourcePath?: string;
  datasetId?: string;
  provider?: string;
  lookupKey?: string;
  field?: string;
  recordId?: string;
  species?: string;
  status?: string;
  unit?: string;
}): ProvenanceRef {
  return {
    category: "generated",
    sourceName: fields.sourceName,
    sourcePath: fields.sourcePath,
    datasetId: fields.datasetId,
    provider: fields.provider,
    lookupKey: fields.lookupKey,
    field: fields.field,
    recordId: fields.recordId,
    species: fields.species,
    status: fields.status,
    unit: fields.unit,
  };
}

/** Build a provenance reference for a runtime value (observed during
 *  execution, e.g. a caller-supplied input). */
export function runtimeProvenance(fields: {
  sourceName: string;
  sourcePath?: string;
  lookupKey?: string;
  field?: string;
  recordId?: string;
  species?: string;
  status?: string;
  unit?: string;
}): ProvenanceRef {
  return {
    category: "runtime",
    sourceName: fields.sourceName,
    sourcePath: fields.sourcePath,
    lookupKey: fields.lookupKey,
    field: fields.field,
    recordId: fields.recordId,
    species: fields.species,
    status: fields.status,
    unit: fields.unit,
  };
}

/** Build a provenance reference for a derived value (computed/transformed). */
export function derivedProvenance(fields: {
  sourceName: string;
  sourcePath?: string;
  producingStepId?: string;
  lookupKey?: string;
  field?: string;
  recordId?: string;
  species?: string;
  status?: string;
  unit?: string;
}): ProvenanceRef {
  return {
    category: "derived",
    sourceName: fields.sourceName,
    sourcePath: fields.sourcePath,
    lookupKey: fields.lookupKey,
    field: fields.field,
    recordId: fields.recordId,
    species: fields.species,
    status: fields.status,
    unit: fields.unit,
  };
}

/** Mark a value's provenance as incomplete when the runtime implementation
 *  cannot provide sufficient source information. Never invents a source. */
export function incompleteProvenance(fields: {
  sourceName: string;
  reason: string;
  sourcePath?: string;
  unit?: string;
}): ProvenanceRef {
  return {
    category: "runtime",
    sourceName: fields.sourceName,
    sourcePath: fields.sourcePath,
    lookupKey: undefined,
    field: undefined,
    recordId: undefined,
    species: undefined,
    status: undefined,
    unit: fields.unit,
  };
}

export type { TraceCollector };
