//==========================================================================================//
//  @vetwo/feed-workflow-learning — Workflow Audit Tests                                   //
//  Verifies the migrated completeness/freshness audit: clean in-repo pass, duplicate ID    //
//  detection, freshness staleness/not-recorded/missing, and manifest update + re-audit.    //
//==========================================================================================//

import { describe, it, expect } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";
import {
  auditWorkflows,
  auditCrossDefinition,
  auditFreshness,
  computeCurrentHashes,
  getCanonicalDefinitions,
} from "../src/audit";
import { ANIMAL_STATUS_WORKFLOW, HORSE_DFI_WORKFLOW } from "../src/definitions";

describe("Workflow audit", () => {
  it("audits the canonical workflows with no errors in-repo", () => {
    const result = auditWorkflows();
    expect(result.summary.workflows).toBe(3);
    expect(result.errors).toEqual([]);
    expect(result.valid).toBe(true);
  });

  it("computes current source hashes for all workflows", () => {
    const hashes = computeCurrentHashes();
    expect(hashes.size).toBe(3);
    for (const def of getCanonicalDefinitions()) {
      expect(hashes.has(def.workflowId)).toBe(true);
      expect(hashes.get(def.workflowId)!.length).toBeGreaterThan(0);
    }
  });

  it("detects duplicate workflow IDs", () => {
    const dup = {
      ...ANIMAL_STATUS_WORKFLOW,
      workflowId: ANIMAL_STATUS_WORKFLOW.workflowId,
    } as typeof ANIMAL_STATUS_WORKFLOW;
    const diags = auditCrossDefinition([ANIMAL_STATUS_WORKFLOW, dup]);
    expect(diags.some((d) => d.code === "DUPLICATE_WORKFLOW_ID")).toBe(true);
  });

  it("detects duplicate step IDs across workflows", () => {
    const other = {
      ...HORSE_DFI_WORKFLOW,
      steps: [
        {
          ...HORSE_DFI_WORKFLOW.steps[0]!,
          stepId: ANIMAL_STATUS_WORKFLOW.steps[0]!.stepId,
        },
      ],
    } as typeof HORSE_DFI_WORKFLOW;
    const diags = auditCrossDefinition([ANIMAL_STATUS_WORKFLOW, other]);
    expect(diags.some((d) => d.code === "DUPLICATE_STEP_ID")).toBe(true);
  });

  it("reports FRESHNESS_STALE when the manifest hash differs", () => {
    const current = computeCurrentHashes();
    const stale = {
      version: 1 as const,
      entries: [
        {
          workflowId: "ANIMAL_STATUS",
          sourceHash: "deadbeef",
          updatedAt: new Date().toISOString(),
        },
      ],
    };
    const diags = auditFreshness(stale, current);
    expect(diags.some((d) => d.code === "FRESHNESS_STALE")).toBe(true);
  });

  it("reports FRESHNESS_NOT_RECORDED when an entry is missing", () => {
    const current = computeCurrentHashes();
    const partial = {
      version: 1 as const,
      entries: [
        {
          workflowId: "ANIMAL_STATUS",
          sourceHash: current.get("ANIMAL_STATUS")!,
          updatedAt: new Date().toISOString(),
        },
      ],
    };
    const diags = auditFreshness(partial, current);
    expect(diags.some((d) => d.code === "FRESHNESS_NOT_RECORDED")).toBe(true);
  });

  it("reports FRESHNESS_MANIFEST_MISSING when the manifest is null", () => {
    const diags = auditFreshness(null, computeCurrentHashes());
    expect(diags.some((d) => d.code === "FRESHNESS_MANIFEST_MISSING")).toBe(
      true,
    );
  });

  it("writes a manifest via updateManifest and re-audits as fresh (temp manifest)", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "audit-test-"));
    const manifestPath = path.join(tmp, "manifest.json");
    try {
      const written = auditWorkflows({ updateManifest: true, manifestPath });
      expect(written.summary.errors).toBe(0);
      expect(fs.existsSync(manifestPath)).toBe(true);
      const onDisk = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as {
        version: number;
        entries: Array<{ workflowId: string; sourceHash: string }>;
      };
      expect(onDisk.version).toBe(1);
      expect(onDisk.entries.length).toBe(3);

      const recheck = auditWorkflows({ manifestPath });
      expect(recheck.errors).toEqual([]);
      expect(
        recheck.warnings.filter((w) => w.code === "FRESHNESS_STALE"),
      ).toEqual([]);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it("honors a custom repoRoot for artifact resolution", () => {
    // Point at a temp repo with no artifacts: missing diagrams are ERRORs per the
    // audit contract, while definitions/publishing remain valid and fresh checks
    // still run. The audit must report the diagram errors and still process all 3.
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "audit-root-"));
    try {
      const result = auditWorkflows({ repoRoot: tmp });
      expect(result.summary.workflows).toBe(3);
      expect(result.errors.some((d) => d.code === "DIAGRAM_MISSING")).toBe(
        true,
      );
      expect(result.valid).toBe(false);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
