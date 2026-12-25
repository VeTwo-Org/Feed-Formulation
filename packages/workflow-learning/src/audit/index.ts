//==========================================================================================//
//  Workflow Audit — Public API                                                            //
//  Completeness & freshness validation extracted to                                       //
//  @vetwo/feed-workflow-learning (canonical home).                                         //
//==========================================================================================//

export {
  auditWorkflows,
  auditCrossDefinition,
  auditFreshness,
  computeCurrentHashes,
  getCanonicalDefinitions,
} from "./workflow-audit";
export type {
  AuditDiagnostic,
  AuditResult,
  AuditOptions,
  Manifest,
  Severity,
} from "./workflow-audit";
