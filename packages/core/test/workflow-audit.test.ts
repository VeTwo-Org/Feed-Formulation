//==========================================================================================//
//  Workflow Completeness & Freshness Validator — Tests (Phase W7)                           //
//  Tests the structured audit (ERROR/WARNING/INFO), freshness manifest logic, and          //
//  cross-definition duplicate detection.                                                    //
//==========================================================================================//

import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";
import {
  auditWorkflows,
  auditCrossDefinition,
  auditFreshness,
  auditEducationalCoverage,
  auditCrossFormatContent,
  computeCurrentHashes,
  getCanonicalDefinitions,
  type Manifest,
} from "../scripts/workflow-audit";
import { ANIMAL_STATUS_WORKFLOW } from "../calc/workflow/definitions/animal-status";
import { HORSE_DFI_WORKFLOW } from "../calc/workflow/definitions/horse-dfi";
import { NUTRIENT_REQUIREMENTS_WORKFLOW } from "../calc/workflow/definitions/nutrient-requirements";

const DEFINITIONS = [
  ANIMAL_STATUS_WORKFLOW,
  HORSE_DFI_WORKFLOW,
  NUTRIENT_REQUIREMENTS_WORKFLOW,
];

function makeTempManifest(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wf-audit-"));
  return path.join(dir, "manifest.json");
}

function writeManifestFile(
  manifestPath: string,
  entries: Manifest["entries"],
): void {
  fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
  fs.writeFileSync(
    manifestPath,
    JSON.stringify({ version: 1, entries }, null, 2) + "\n",
  );
}

describe("workflow-audit", () => {
  describe("auditCrossDefinition", () => {
    it("reports no duplicate IDs for the canonical definitions", () => {
      const diags = auditCrossDefinition(DEFINITIONS);
      expect(diags.filter((d) => d.severity === "ERROR")).toHaveLength(0);
    });

    it("detects a duplicate step ID across workflows", () => {
      // Append an ANIMAL_STATUS step to a HORSE_DFI clone so the step ID collides.
      const collision = {
        ...HORSE_DFI_WORKFLOW,
        steps: [
          ...HORSE_DFI_WORKFLOW.steps,
          { ...ANIMAL_STATUS_WORKFLOW.steps[0] },
        ],
      };
      const diags = auditCrossDefinition([ANIMAL_STATUS_WORKFLOW, collision]);
      const dupErrors = diags.filter(
        (d) => d.code === "DUPLICATE_STEP_ID" && d.severity === "ERROR",
      );
      expect(dupErrors.length).toBeGreaterThan(0);
      expect(dupErrors[0].stepId).toBe(ANIMAL_STATUS_WORKFLOW.steps[0].stepId);
      expect(dupErrors[0].workflowId).toBe(HORSE_DFI_WORKFLOW.workflowId);
    });

    it("detects a duplicate workflow ID", () => {
      const dup = { ...ANIMAL_STATUS_WORKFLOW };
      const diags = auditCrossDefinition([ANIMAL_STATUS_WORKFLOW, dup]);
      const wfErrors = diags.filter((d) => d.code === "DUPLICATE_WORKFLOW_ID");
      expect(wfErrors.length).toBeGreaterThan(0);
    });
  });

  describe("auditFreshness", () => {
    it("flags a missing manifest as INFO", () => {
      const hashes = computeCurrentHashes();
      const diags = auditFreshness(null, hashes);
      expect(diags).toHaveLength(hashes.size);
      expect(diags.every((d) => d.code === "FRESHNESS_MANIFEST_MISSING")).toBe(
        true,
      );
    });

    it("flags unrecorded workflows as WARNING", () => {
      const hashes = computeCurrentHashes();
      const manifest: Manifest = { version: 1, entries: [] };
      const diags = auditFreshness(manifest, hashes);
      expect(diags.every((d) => d.code === "FRESHNESS_NOT_RECORDED")).toBe(
        true,
      );
      expect(diags.every((d) => d.severity === "WARNING")).toBe(true);
    });

    it("flags a stale hash as WARNING FRESHNESS_STALE", () => {
      const hashes = computeCurrentHashes();
      const entries = [...hashes.entries()].map(([workflowId, sourceHash]) => ({
        workflowId,
        sourceHash: `${sourceHash}-stale`,
        updatedAt: new Date().toISOString(),
      }));
      const manifest: Manifest = { version: 1, entries };
      const diags = auditFreshness(manifest, hashes);
      expect(
        diags.some(
          (d) => d.code === "FRESHNESS_STALE" && d.severity === "WARNING",
        ),
      ).toBe(true);
    });

    it("reports nothing when the manifest is current", () => {
      const hashes = computeCurrentHashes();
      const entries = [...hashes.entries()].map(([workflowId, sourceHash]) => ({
        workflowId,
        sourceHash,
        updatedAt: new Date().toISOString(),
      }));
      const manifest: Manifest = { version: 1, entries };
      const diags = auditFreshness(manifest, hashes);
      expect(diags).toHaveLength(0);
    });
  });

  describe("auditEducationalCoverage", () => {
    it("reports full step coverage for the canonical definitions", () => {
      for (const def of DEFINITIONS) {
        const diags = auditEducationalCoverage(def);
        expect(diags.filter((d) => d.severity === "WARNING")).toHaveLength(0);
      }
    });

    it("flags a canonical step missing from educational metadata", () => {
      // Append a step whose ID is absent from the educational metadata.
      const extra = {
        ...ANIMAL_STATUS_WORKFLOW,
        steps: [
          ...ANIMAL_STATUS_WORKFLOW.steps,
          { stepId: "ANIMAL_STATUS-999" } as never,
        ],
      };
      const diags = auditEducationalCoverage(extra);
      const missing = diags.filter(
        (d) =>
          d.code === "EDUCATIONAL_STEP_COVERAGE_MISSING" &&
          d.severity === "WARNING",
      );
      expect(missing.length).toBe(1);
      expect(missing[0].stepId).toBe("ANIMAL_STATUS-999");
    });
  });

  describe("auditCrossFormatContent", () => {
    it("reports consistent step order/IDs across canonical, model, and educational metadata", () => {
      for (const def of DEFINITIONS) {
        const diags = auditCrossFormatContent(def);
        expect(
          diags.filter(
            (d) => d.severity === "ERROR" || d.severity === "WARNING",
          ),
        ).toHaveLength(0);
      }
    });

    it("flags an educational step order mismatch when canonical steps are reordered", () => {
      // The model is built from the definition (so it matches), but the educational
      // metadata retains the original order, producing a cross-format inconsistency.
      const reordered = {
        ...ANIMAL_STATUS_WORKFLOW,
        steps: [...ANIMAL_STATUS_WORKFLOW.steps].reverse(),
      };
      const diags = auditCrossFormatContent(reordered);
      expect(
        diags.some(
          (d) =>
            d.code === "EDUCATIONAL_STEP_ORDER_MISMATCH" &&
            d.severity === "WARNING",
        ),
      ).toBe(true);
    });
  });

  describe("auditWorkflows (integration)", () => {
    let manifestPath: string;

    beforeEach(() => {
      manifestPath = makeTempManifest();
      // Seed the temp manifest with current hashes so freshness is clean.
      const hashes = computeCurrentHashes();
      writeManifestFile(
        manifestPath,
        [...hashes.entries()].map(([workflowId, sourceHash]) => ({
          workflowId,
          sourceHash,
          updatedAt: new Date().toISOString(),
        })),
      );
    });

    afterEach(() => {
      fs.rmSync(path.dirname(manifestPath), { recursive: true, force: true });
    });

    it("passes cleanly for the canonical set with a current manifest", () => {
      const result = auditWorkflows({ manifestPath });
      expect(result.summary.workflows).toBe(3);
      expect(result.errors).toHaveLength(0);
      expect(result.warnings).toHaveLength(0);
      expect(result.valid).toBe(true);
    });

    it("reports errors when the manifest is stale", () => {
      // Tamper with one hash to force a stale warning.
      const hashes = computeCurrentHashes();
      const entries = [...hashes.entries()].map(([workflowId, sourceHash]) => ({
        workflowId,
        sourceHash:
          workflowId === "HORSE_DFI" ? `${sourceHash}-tampered` : sourceHash,
        updatedAt: new Date().toISOString(),
      }));
      writeManifestFile(manifestPath, entries);

      const result = auditWorkflows({ manifestPath });
      expect(
        result.warnings.some(
          (d) => d.code === "FRESHNESS_STALE" && d.workflowId === "HORSE_DFI",
        ),
      ).toBe(true);
    });

    it("writes a manifest on update and then passes", () => {
      const result = auditWorkflows({ manifestPath, updateManifest: true });
      expect(fs.existsSync(manifestPath)).toBe(true);
      const reloaded: Manifest = JSON.parse(
        fs.readFileSync(manifestPath, "utf8"),
      );
      expect(reloaded.entries).toHaveLength(3);
      // After update, re-audit with the same manifest should be clean.
      const reaudit = auditWorkflows({ manifestPath });
      expect(reaudit.errors).toHaveLength(0);
      expect(reaudit.warnings).toHaveLength(0);
    });
  });
});
