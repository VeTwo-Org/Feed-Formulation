import { TraceCollector } from "./trace-collector";
import type { TraceContext } from "./trace-context";
import type { ProvenanceRef } from "./trace-event";
export interface ProvenanceRecordOptions {
    readonly context: TraceContext;
    readonly valueId: string;
    readonly actualValue: unknown;
    readonly type: string;
    readonly provenance: ProvenanceRef;
    readonly unit?: string;
    readonly producingStepId?: string;
    readonly consumingStepIds?: readonly string[];
    readonly key?: string;
}
/** Record a traced value and its provenance. The value is subject to the
 *  recording/redaction policy. */
export declare function recordProvenanceValue(options: ProvenanceRecordOptions): boolean;
/** Build a provenance reference for a canonical data source. */
export declare function canonicalProvenance(fields: {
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
}): ProvenanceRef;
/** Build a provenance reference for a generated runtime artifact. */
export declare function generatedProvenance(fields: {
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
}): ProvenanceRef;
/** Build a provenance reference for a runtime value (observed during
 *  execution, e.g. a caller-supplied input). */
export declare function runtimeProvenance(fields: {
    sourceName: string;
    sourcePath?: string;
    lookupKey?: string;
    field?: string;
    recordId?: string;
    species?: string;
    status?: string;
    unit?: string;
}): ProvenanceRef;
/** Build a provenance reference for a derived value (computed/transformed). */
export declare function derivedProvenance(fields: {
    sourceName: string;
    sourcePath?: string;
    producingStepId?: string;
    lookupKey?: string;
    field?: string;
    recordId?: string;
    species?: string;
    status?: string;
    unit?: string;
}): ProvenanceRef;
/** Mark a value's provenance as incomplete when the runtime implementation
 *  cannot provide sufficient source information. Never invents a source. */
export declare function incompleteProvenance(fields: {
    sourceName: string;
    reason: string;
    sourcePath?: string;
    unit?: string;
}): ProvenanceRef;
export type { TraceCollector };
//# sourceMappingURL=trace-provenance.d.ts.map