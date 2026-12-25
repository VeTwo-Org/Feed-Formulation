//==========================================================================================//
//  Workflow Completeness & Freshness Validator (Phase W7)                                  //
//  Structured diagnostics (ERROR/WARNING/INFO) that detect missing definitions,            //
//  duplicate IDs, missing educational metadata, missing/stale generated artifacts,          //
//  broken implementation references, and publishing-model inconsistencies.                  //
//  Canonical home: @vetwo/feed-workflow-learning (migrated from packages/core/scripts).    //
//==========================================================================================//

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import type { WorkflowDefinition } from "../schema";
import { validateWorkflow } from "../validation/validator";
import {
  ANIMAL_STATUS_WORKFLOW,
  HORSE_DFI_WORKFLOW,
  NUTRIENT_REQUIREMENTS_WORKFLOW,
} from "../definitions";
import {
  buildPublishingModel,
  validatePublishingModel,
} from "../publishing/publishing-model";
import {
  hasEducationalWorkflow,
  getEducationalWorkflow,
} from "../educational/index";

// Repository root — resolved from this module's location (src/audit → 4 levels up).
// Overridable per-call via AuditOptions.repoRoot for consumers outside the repo.
const DEFAULT_REPO_ROOT = path.resolve(
  import.meta.dirname,
  "..",
  "..",
  "..",
  "..",
);

function resolveArtifactPaths(repoRoot: string) {
  return {
    diagramDir: path.join(repoRoot, "docs", "diagrams"),
    educationalDir: path.join(repoRoot, "docs", "educational"),
    pdfDir: path.join(repoRoot, "packages", "core", "docs", "pdf"),
    manifestPath: path.join(
      repoRoot,
      "docs",
      "workflow-learning",
      "workflow-manifest.json",
    ),
  };
}

// Default artifact locations (in-repo).
const DIAGRAM_DIR = path.join(DEFAULT_REPO_ROOT, "docs", "diagrams");
const EDUCATIONAL_DIR = path.join(DEFAULT_REPO_ROOT, "docs", "educational");
const PDF_DIR = path.join(DEFAULT_REPO_ROOT, "packages", "core", "docs", "pdf");
const MANIFEST_PATH = path.join(
  DEFAULT_REPO_ROOT,
  "docs",
  "workflow-learning",
  "workflow-manifest.json",
);

const LEVELS = ["overview", "standard", "deep-dive"] as const;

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
  valid: boolean; // true when there are zero ERRORs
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
export function getCanonicalDefinitions(): WorkflowDefinition[] {
  return [
    ANIMAL_STATUS_WORKFLOW,
    HORSE_DFI_WORKFLOW,
    NUTRIENT_REQUIREMENTS_WORKFLOW,
  ];
}

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

function makeDiag(
  severity: Severity,
  code: string,
  message: string,
  opts: { workflowId?: string; stepId?: string; hint?: string } = {},
): AuditDiagnostic {
  return { severity, code, message, ...opts };
}

/** Extract exported names from a TypeScript source file via a lightweight scan. */
function exportedNames(filePath: string): Set<string> {
  try {
    const src = fs.readFileSync(filePath, "utf8");
    const names = new Set<string>();
    const re =
      /\bexport\s+(?:async\s+)?(?:function|const|let|var|class|interface|type|enum)\s+([A-Za-z0-9_]+)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(src)) !== null) {
      if (m[1] !== undefined) names.add(m[1]);
    }
    const re2 = /\bexport\s*\{([^}]+)\}/g;
    while ((m = re2.exec(src)) !== null) {
      if (m[1] === undefined) continue;
      for (const part of m[1].split(",")) {
        const asIdx = part.indexOf(" as ");
        const name = (asIdx >= 0 ? part.slice(asIdx + 4) : part).trim();
        if (name) names.add(name);
      }
    }
    return names;
  } catch {
    return new Set();
  }
}

// -----------------------------------------------------------------------------
// Manifest (freshness)
// -----------------------------------------------------------------------------

interface ManifestEntry {
  workflowId: string;
  sourceHash: string;
  updatedAt: string;
}

export interface Manifest {
  version: 1;
  entries: ManifestEntry[];
}

function readManifest(manifestPath: string = MANIFEST_PATH): Manifest | null {
  if (!fs.existsSync(manifestPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(manifestPath, "utf8")) as Manifest;
  } catch {
    return null;
  }
}

function writeManifest(
  entries: ManifestEntry[],
  manifestPath: string = MANIFEST_PATH,
): void {
  fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
  fs.writeFileSync(
    manifestPath,
    JSON.stringify({ version: 1, entries }, null, 2) + "\n",
  );
}

// -----------------------------------------------------------------------------
// Per-workflow audits
// -----------------------------------------------------------------------------

function auditImplementationRefs(
  definition: WorkflowDefinition,
): AuditDiagnostic[] {
  const out: AuditDiagnostic[] = [];
  for (const step of definition.steps) {
    const ref = step.implementationRef;
    const absPath = path.join(DEFAULT_REPO_ROOT, ref.filePath);

    if (!fs.existsSync(absPath)) {
      out.push(
        makeDiag(
          "ERROR",
          "IMPLEMENTATION_FILE_MISSING",
          `Step ${step.stepId} references implementation file "${ref.filePath}" which does not exist.`,
          { workflowId: definition.workflowId, stepId: step.stepId },
        ),
      );
      continue;
    }

    const names = exportedNames(absPath);
    if (!names.has(ref.exportedName)) {
      out.push(
        makeDiag(
          "WARNING",
          "IMPLEMENTATION_EXPORT_NOT_FOUND",
          `Step ${step.stepId} implementation "${ref.exportedName}" not found in "${ref.filePath}" (scan is heuristic; verify manually).`,
          { workflowId: definition.workflowId, stepId: step.stepId },
        ),
      );
    } else if (!ref.verified) {
      out.push(
        makeDiag(
          "INFO",
          "IMPLEMENTATION_NOT_VERIFIED",
          `Step ${step.stepId} implementation "${ref.exportedName}" exists in "${ref.filePath}" but is not marked verified.`,
          { workflowId: definition.workflowId, stepId: step.stepId },
        ),
      );
    }
  }
  return out;
}

function auditProvenance(definition: WorkflowDefinition): AuditDiagnostic[] {
  const out: AuditDiagnostic[] = [];
  for (const step of definition.steps) {
    for (const ds of step.dataSources ?? []) {
      if (!ds.category || !ds.sourceName) {
        out.push(
          makeDiag(
            "ERROR",
            "PROVENANCE_INCOMPLETE",
            `Step ${step.stepId} data source missing category or sourceName.`,
            { workflowId: definition.workflowId, stepId: step.stepId },
          ),
        );
      }
      if (!ds.description || ds.description.trim() === "") {
        out.push(
          makeDiag(
            "ERROR",
            "PROVENANCE_MISSING_DESCRIPTION",
            `Step ${step.stepId} declares a data source with no description.`,
            { workflowId: definition.workflowId, stepId: step.stepId },
          ),
        );
      }
    }
  }
  return out;
}

export function auditEducationalCoverage(
  definition: WorkflowDefinition,
): AuditDiagnostic[] {
  const out: AuditDiagnostic[] = [];
  const edu = getEducationalWorkflow(definition.workflowId);
  if (!edu) return out;
  const eduStepIds = new Set((edu.steps ?? []).map((s) => s.stepId));
  for (const step of definition.steps) {
    if (!eduStepIds.has(step.stepId)) {
      out.push(
        makeDiag(
          "WARNING",
          "EDUCATIONAL_STEP_COVERAGE_MISSING",
          `Step ${step.stepId} has no corresponding entry in the educational metadata for ${definition.workflowId}.`,
          { workflowId: definition.workflowId, stepId: step.stepId },
        ),
      );
    }
  }
  return out;
}

export function auditCrossFormatContent(
  definition: WorkflowDefinition,
): AuditDiagnostic[] {
  const out: AuditDiagnostic[] = [];
  const canonicalIds = definition.steps.map((s) => s.stepId);

  // Publishing model step order/IDs must match the canonical definition.
  try {
    const model = buildPublishingModel({
      workflowId: definition.workflowId as never,
      level: "overview",
    });
    const modelIds = model.workflow.steps.map((s) => s.stepId);
    if (modelIds.join("\u0000") !== canonicalIds.join("\u0000")) {
      out.push(
        makeDiag(
          "ERROR",
          "CROSS_FORMAT_STEP_ORDER_MISMATCH",
          `Publishing model step order/IDs do not match the canonical definition for ${definition.workflowId}.`,
          { workflowId: definition.workflowId },
        ),
      );
    }
  } catch (err) {
    out.push(
      makeDiag(
        "ERROR",
        "CROSS_FORMAT_MODEL_BUILD_FAILED",
        `Failed to build publishing model for ${definition.workflowId}: ${(err as Error).message}`,
        {
          workflowId: definition.workflowId,
        },
      ),
    );
  }

  // Educational metadata step order/IDs must match the canonical definition.
  const edu = getEducationalWorkflow(definition.workflowId);
  if (edu) {
    const eduIds = (edu.steps ?? []).map((s) => s.stepId);
    if (eduIds.join("\u0000") !== canonicalIds.join("\u0000")) {
      out.push(
        makeDiag(
          "WARNING",
          "EDUCATIONAL_STEP_ORDER_MISMATCH",
          `Educational metadata step order/IDs do not match the canonical definition for ${definition.workflowId}.`,
          { workflowId: definition.workflowId },
        ),
      );
    }
  }
  return out;
}

function auditArtifacts(
  definition: WorkflowDefinition,
  paths: { diagramDir: string; educationalDir: string; pdfDir: string } = {
    diagramDir: DIAGRAM_DIR,
    educationalDir: EDUCATIONAL_DIR,
    pdfDir: PDF_DIR,
  },
): AuditDiagnostic[] {
  const out: AuditDiagnostic[] = [];
  const id = definition.workflowId;

  for (const ext of ["svg", "png"] as const) {
    if (!fs.existsSync(path.join(paths.diagramDir, `${id}.${ext}`))) {
      out.push(
        makeDiag(
          "ERROR",
          "DIAGRAM_MISSING",
          `Required diagram ${id}.${ext} is missing from docs/diagrams/.`,
          {
            workflowId: id,
          },
        ),
      );
    }
  }

  for (const level of LEVELS) {
    if (!fs.existsSync(path.join(paths.educationalDir, `${id}-${level}.md`))) {
      out.push(
        makeDiag(
          "WARNING",
          "EDUCATIONAL_DOC_MISSING",
          `Educational doc ${id}-${level}.md is missing from docs/educational/.`,
          {
            workflowId: id,
          },
        ),
      );
    }
    if (!fs.existsSync(path.join(paths.pdfDir, `${id}-${level}.pdf`))) {
      out.push(
        makeDiag(
          "WARNING",
          "PDF_MISSING",
          `PDF ${id}-${level}.pdf is missing from packages/core/docs/pdf/.`,
          {
            workflowId: id,
          },
        ),
      );
    }
  }
  return out;
}

export function auditCrossDefinition(
  definitions: WorkflowDefinition[],
): AuditDiagnostic[] {
  const out: AuditDiagnostic[] = [];
  const workflowCounts = new Map<string, number>();
  const stepOwner = new Map<string, string>();

  for (const def of definitions) {
    workflowCounts.set(
      def.workflowId,
      (workflowCounts.get(def.workflowId) ?? 0) + 1,
    );
    for (const step of def.steps) {
      const owner = stepOwner.get(step.stepId);
      if (owner) {
        out.push(
          makeDiag(
            "ERROR",
            "DUPLICATE_STEP_ID",
            `Step ID ${step.stepId} is defined in both ${owner} and ${def.workflowId}.`,
            {
              workflowId: def.workflowId,
              stepId: step.stepId,
            },
          ),
        );
      } else {
        stepOwner.set(step.stepId, def.workflowId);
      }
    }
  }
  for (const [id, count] of workflowCounts) {
    if (count > 1) {
      out.push(
        makeDiag(
          "ERROR",
          "DUPLICATE_WORKFLOW_ID",
          `Workflow ID ${id} is defined more than once.`,
          { workflowId: id },
        ),
      );
    }
  }
  return out;
}

// -----------------------------------------------------------------------------
// Freshness (manifest vs current sourceHash)
// -----------------------------------------------------------------------------

export function computeCurrentHashes(): Map<string, string> {
  const hashes = new Map<string, string>();
  for (const def of getCanonicalDefinitions()) {
    try {
      const model = buildPublishingModel({
        workflowId: def.workflowId as never,
        level: "overview",
      });
      hashes.set(def.workflowId, model.sourceHash);
    } catch {
      // skip; reported elsewhere
    }
  }
  return hashes;
}

export function auditFreshness(
  manifest: Manifest | null,
  currentHashes: Map<string, string>,
): AuditDiagnostic[] {
  const out: AuditDiagnostic[] = [];
  for (const [workflowId, sourceHash] of currentHashes) {
    if (!manifest) {
      out.push(
        makeDiag(
          "INFO",
          "FRESHNESS_MANIFEST_MISSING",
          `No freshness manifest at docs/workflow-learning/workflow-manifest.json; run the manifest command to record current source hashes.`,
          { workflowId },
        ),
      );
      continue;
    }
    const entry = manifest.entries.find((e) => e.workflowId === workflowId);
    if (!entry) {
      out.push(
        makeDiag(
          "WARNING",
          "FRESHNESS_NOT_RECORDED",
          `Workflow ${workflowId} has no freshness manifest entry; run the manifest command to record it.`,
          { workflowId },
        ),
      );
    } else if (entry.sourceHash !== sourceHash) {
      out.push(
        makeDiag(
          "WARNING",
          "FRESHNESS_STALE",
          `Workflow ${workflowId} source changed (manifest=${entry.sourceHash}, current=${sourceHash}); regenerate outputs and refresh the manifest.`,
          { workflowId },
        ),
      );
    }
  }
  return out;
}

// -----------------------------------------------------------------------------
// Public audit
// -----------------------------------------------------------------------------

export interface AuditOptions {
  updateManifest?: boolean;
  manifestPath?: string;
  /** Repository root used to resolve documentation artifacts and the freshness manifest. Defaults to the in-repo root. */
  repoRoot?: string;
}

/** Run a full completeness and freshness audit of all known workflows. */
export function auditWorkflows(options: AuditOptions = {}): AuditResult {
  const repoRoot = options.repoRoot ?? DEFAULT_REPO_ROOT;
  const artifactPaths = resolveArtifactPaths(repoRoot);
  const manifestPath = options.manifestPath ?? artifactPaths.manifestPath;
  const defs = getCanonicalDefinitions();
  const errors: AuditDiagnostic[] = [];
  const warnings: AuditDiagnostic[] = [];
  const infos: AuditDiagnostic[] = [];
  const push = (d: AuditDiagnostic) => {
    if (d.severity === "ERROR") errors.push(d);
    else if (d.severity === "WARNING") warnings.push(d);
    else infos.push(d);
  };

  // Cross-workflow duplicate IDs.
  for (const d of auditCrossDefinition(defs)) push(d);

  // Per-workflow audits.
  for (const def of defs) {
    // Structural + semantic validation of the canonical definition.
    const report = validateWorkflow(def);
    if (!report.valid) {
      for (const e of report.errors) {
        push(
          makeDiag(
            "ERROR",
            e.code ?? "WORKFLOW_INVALID",
            `Workflow ${def.workflowId} failed validation: ${e.message}`,
            { workflowId: def.workflowId, stepId: e.stepId },
          ),
        );
      }
    }

    // Publishing model validation (formula IDs vs canonical, symbols, provenance).
    try {
      const model = buildPublishingModel({
        workflowId: def.workflowId as never,
        level: "deep-dive",
      });
      const modelReport = validatePublishingModel(model);
      for (const e of modelReport.errors) {
        push(
          makeDiag(
            "ERROR",
            "PUBLISHING_MODEL_INVALID",
            `Workflow ${def.workflowId} publishing model invalid: ${e}`,
            { workflowId: def.workflowId },
          ),
        );
      }
      for (const w of modelReport.warnings) {
        push(
          makeDiag(
            "WARNING",
            "PUBLISHING_MODEL_WARNING",
            `Workflow ${def.workflowId} publishing model warning: ${w}`,
            { workflowId: def.workflowId },
          ),
        );
      }
    } catch (err) {
      push(
        makeDiag(
          "ERROR",
          "PUBLISHING_MODEL_BUILD_FAILED",
          `Workflow ${def.workflowId} failed to build publishing model: ${(err as Error).message}`,
          { workflowId: def.workflowId },
        ),
      );
    }

    // Per-step audits.
    for (const d of auditImplementationRefs(def)) push(d);
    for (const d of auditProvenance(def)) push(d);
    if (!hasEducationalWorkflow(def.workflowId)) {
      push(
        makeDiag(
          "WARNING",
          "EDUCATIONAL_METADATA_MISSING",
          `No educational metadata registered for workflow ${def.workflowId}.`,
          { workflowId: def.workflowId },
        ),
      );
    }
    for (const d of auditEducationalCoverage(def)) push(d);
    for (const d of auditCrossFormatContent(def)) push(d);
    for (const d of auditArtifacts(def, artifactPaths)) push(d);
  }

  // Freshness.
  for (const d of auditFreshness(
    readManifest(manifestPath),
    computeCurrentHashes(),
  ))
    push(d);

  const result: AuditResult = {
    valid: errors.length === 0,
    errors,
    warnings,
    infos,
    summary: {
      workflows: defs.length,
      errors: errors.length,
      warnings: warnings.length,
      infos: infos.length,
    },
  };

  if (options.updateManifest) {
    const entries = [...computeCurrentHashes().entries()].map(
      ([workflowId, sourceHash]) => ({
        workflowId,
        sourceHash,
        updatedAt: new Date().toISOString(),
      }),
    );
    writeManifest(entries, manifestPath);
  }

  return result;
}

// -----------------------------------------------------------------------------
// CLI
// -----------------------------------------------------------------------------

function main(): void {
  const args = process.argv.slice(2);
  const updateManifest = args.includes("--update-manifest");
  const result = auditWorkflows({ updateManifest });

  console.log("=== Workflow Completeness & Freshness Audit ===");
  console.log(`Workflows audited: ${result.summary.workflows}`);
  console.log(
    `ERRORs: ${result.summary.errors}  WARNINGs: ${result.summary.warnings}  INFOs: ${result.summary.infos}`,
  );
  console.log(`Status: ${result.valid ? "PASS" : "FAIL"}`);
  console.log("");

  for (const [title, items] of [
    ["ERRORS", result.errors],
    ["WARNINGS", result.warnings],
    ["INFOs", result.infos],
  ] as Array<[string, AuditDiagnostic[]]>) {
    if (items.length === 0) continue;
    console.log(`--- ${title} (${items.length}) ---`);
    for (const d of items) {
      const loc = d.workflowId
        ? ` [${d.workflowId}${d.stepId ? `/${d.stepId}` : ""}]`
        : "";
      console.log(`  (${d.code})${loc} ${d.message}`);
      if (d.hint) console.log(`      hint: ${d.hint}`);
    }
    console.log("");
  }

  if (updateManifest)
    console.log(
      `Manifest updated: ${path.relative(DEFAULT_REPO_ROOT, MANIFEST_PATH)}`,
    );

  process.exit(result.valid ? 0 : 1);
}

const isDirectRun =
  typeof process !== "undefined" &&
  process.argv[1] !== undefined &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isDirectRun) {
  main();
}
