import type { WorkflowDefinition } from "../schema";
export type Severity = "ERROR" | "WARNING" | "INFO";
export interface AuditDiagnostic {
    severity: Severity;
    code: string;
    workflowId?: string;
    stepId?: string;
    message: string;
    hint?: string;
}
export interface AuditResult {
    valid: boolean;
    errors: AuditDiagnostic[];
    warnings: AuditDiagnostic[];
    infos: AuditDiagnostic[];
    summary: {
        workflows: number;
        errors: number;
        warnings: number;
        infos: number;
    };
}
/** The canonical definitions that the audit covers. */
export declare function getCanonicalDefinitions(): WorkflowDefinition[];
interface ManifestEntry {
    workflowId: string;
    sourceHash: string;
    updatedAt: string;
}
export interface Manifest {
    version: 1;
    entries: ManifestEntry[];
}
export declare function auditEducationalCoverage(definition: WorkflowDefinition): AuditDiagnostic[];
export declare function auditCrossFormatContent(definition: WorkflowDefinition): AuditDiagnostic[];
export declare function auditCrossDefinition(definitions: WorkflowDefinition[]): AuditDiagnostic[];
export declare function computeCurrentHashes(): Map<string, string>;
export declare function auditFreshness(manifest: Manifest | null, currentHashes: Map<string, string>): AuditDiagnostic[];
export interface AuditOptions {
    updateManifest?: boolean;
    manifestPath?: string;
    /** Repository root used to resolve documentation artifacts and the freshness manifest. Defaults to the in-repo root. */
    repoRoot?: string;
}
/** Run a full completeness and freshness audit of all known workflows. */
export declare function auditWorkflows(options?: AuditOptions): AuditResult;
export {};
//# sourceMappingURL=workflow-audit.d.ts.map