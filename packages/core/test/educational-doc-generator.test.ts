//==========================================================================================//
//  Educational Documentation Generator Tests                                               //
//  Tests for the W4 educational documentation generator: schema, registry, generation,     //
//  and content integrity against canonical W2 definitions.                                 //
//==========================================================================================//

import { describe, it, expect } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";
import { ANIMAL_STATUS_WORKFLOW } from "../calc/workflow/definitions/animal-status";
import { NUTRIENT_REQUIREMENTS_WORKFLOW } from "../calc/workflow/definitions/nutrient-requirements";
import { HORSE_DFI_WORKFLOW } from "../calc/workflow/definitions/horse-dfi";
import { validateWorkflow } from "../calc/workflow/validator";
import {
  getEducationalWorkflow,
  listEducationalWorkflows,
  hasEducationalWorkflow,
  type EducationalWorkflow,
} from "../calc/workflow/educational";
import {
  generateEducationalDocument,
  generateAllDocuments,
  type IntegrityIssue,
} from "../scripts/educational-doc-generator";

// Test-generated documents are written to a temporary directory (never the
// canonical docs/educational/ repo path) so the suite runs correctly both
// under pnpm (writable workspace) and inside Bazel's read-only test sandbox.
const OUTPUT_DIR = fs.mkdtempSync(
  path.join(os.tmpdir(), "educational-doc-test-"),
);

// -----------------------------------------------------------------------------
// Registry tests
// -----------------------------------------------------------------------------

describe("educational registry", () => {
  it("lists all three workflows", () => {
    expect(listEducationalWorkflows().sort()).toEqual([
      "ANIMAL_STATUS",
      "HORSE_DFI",
      "NUTRIENT_REQUIREMENTS",
    ]);
  });

  it("returns educational metadata for each workflow", () => {
    for (const workflowId of listEducationalWorkflows()) {
      expect(hasEducationalWorkflow(workflowId)).toBe(true);
      const edu = getEducationalWorkflow(workflowId);
      expect(edu).toBeDefined();
      expect(edu!.workflowId).toBe(workflowId);
    }
  });

  it("returns undefined for unknown workflow", () => {
    expect(getEducationalWorkflow("UNKNOWN_WORKFLOW")).toBeUndefined();
    expect(hasEducationalWorkflow("UNKNOWN_WORKFLOW")).toBe(false);
  });
});

// -----------------------------------------------------------------------------
// Canonical cross-reference integrity tests
// -----------------------------------------------------------------------------

const CANONICAL_DEFINITIONS: Array<{
  workflowId: string;
  definition: typeof ANIMAL_STATUS_WORKFLOW;
}> = [
  { workflowId: "ANIMAL_STATUS", definition: ANIMAL_STATUS_WORKFLOW },
  {
    workflowId: "NUTRIENT_REQUIREMENTS",
    definition: NUTRIENT_REQUIREMENTS_WORKFLOW,
  },
  { workflowId: "HORSE_DFI", definition: HORSE_DFI_WORKFLOW },
];

describe("content integrity against canonical definitions", () => {
  it("all canonical definitions pass validation", () => {
    for (const entry of CANONICAL_DEFINITIONS) {
      const result = validateWorkflow(entry.definition);
      expect(result.valid).toBe(true);
    }
  });

  it("educational workflow IDs match canonical workflow IDs", () => {
    for (const entry of CANONICAL_DEFINITIONS) {
      const edu = getEducationalWorkflow(entry.workflowId);
      expect(edu).toBeDefined();
      expect(edu!.workflowId).toBe(entry.definition.workflowId);
    }
  });

  it("educational step IDs match canonical step IDs exactly", () => {
    for (const entry of CANONICAL_DEFINITIONS) {
      const edu = getEducationalWorkflow(entry.workflowId)!;
      const canonicalStepIds = new Set(
        entry.definition.steps.map((s) => s.stepId),
      );
      const educationalStepIds = new Set(edu.steps.map((s) => s.stepId));
      expect([...educationalStepIds].sort()).toEqual(
        [...canonicalStepIds].sort(),
      );
    }
  });

  it("educational step numbers match canonical execution orders", () => {
    for (const entry of CANONICAL_DEFINITIONS) {
      const edu = getEducationalWorkflow(entry.workflowId)!;
      const canonicalOrders = new Map(
        entry.definition.steps.map((s) => [s.stepId, s.order]),
      );
      for (const eduStep of edu.steps) {
        const canonicalOrder = canonicalOrders.get(eduStep.stepId);
        expect(canonicalOrder).toBeDefined();
        expect(eduStep.stepNumber).toBe(canonicalOrder);
      }
    }
  });
});

// -----------------------------------------------------------------------------
// Document generation tests
// -----------------------------------------------------------------------------

describe("document generation", () => {
  const levels = ["overview", "standard", "deep-dive"] as const;

  it("generates documents for all workflows at all levels", () => {
    const results = generateAllDocuments({
      outputDir: OUTPUT_DIR,
      levels,
    });
    expect(results.length).toBe(3 * 3); // 3 workflows × 3 levels

    for (const result of results) {
      expect(fs.existsSync(result.outputPath)).toBe(true);
      expect(result.completeness).toBe("complete");
      expect(result.missingFields).toEqual([]);
      expect(result.integrityIssues).toEqual([]);
    }
  });

  it("generates individual document for a specific workflow and level", () => {
    const result = generateEducationalDocument(
      "HORSE_DFI",
      "standard",
      OUTPUT_DIR,
    );
    expect(fs.existsSync(result.outputPath)).toBe(true);
    expect(result.workflowId).toBe("HORSE_DFI");
    expect(result.level).toBe("standard");
  });

  it("throws for unknown workflow", () => {
    expect(() =>
      generateEducationalDocument("UNKNOWN", "standard", OUTPUT_DIR),
    ).toThrow(/No educational metadata found/);
  });

  it("generated document contains expected sections", () => {
    const result = generateEducationalDocument(
      "HORSE_DFI",
      "standard",
      OUTPUT_DIR,
    );
    const content = fs.readFileSync(result.outputPath, "utf8");

    expect(content).toContain("# Horse Daily Feed Intake");
    expect(content).toContain("## Introduction");
    expect(content).toContain("## Learning Objectives");
    expect(content).toContain("## Prerequisites");
    expect(content).toContain("## Workflow Overview");
    expect(content).toContain("## Step-by-Step Explanation");
    expect(content).toContain("## Summary");
  });

  it("deep-dive document contains formula and data source sections", () => {
    const result = generateEducationalDocument(
      "HORSE_DFI",
      "deep-dive",
      OUTPUT_DIR,
    );
    const content = fs.readFileSync(result.outputPath, "utf8");

    expect(content).toContain("## Formula");
    expect(content).toContain("## Data Source");
    expect(content).toContain("**Symbol definitions:**");
    expect(content).toContain("**Input values:**");
  });

  it("overview document does not contain formula details", () => {
    const result = generateEducationalDocument(
      "HORSE_DFI",
      "overview",
      OUTPUT_DIR,
    );
    const content = fs.readFileSync(result.outputPath, "utf8");

    expect(content).not.toContain("### Symbol definitions:");
    expect(content).not.toContain("### Input values:");
  });
});

// -----------------------------------------------------------------------------
// Integrity issue detection tests
// -----------------------------------------------------------------------------

describe("integrity issue detection", () => {
  it("reports no integrity issues for valid educational metadata", () => {
    for (const entry of CANONICAL_DEFINITIONS) {
      const edu = getEducationalWorkflow(entry.workflowId)!;
      const issues: IntegrityIssue[] = [];

      // Workflow ID match
      if (edu.workflowId !== entry.definition.workflowId) {
        issues.push({ type: "error", message: "workflow ID mismatch" });
      }

      // Step IDs match
      const canonicalStepIds = new Set(
        entry.definition.steps.map((s) => s.stepId),
      );
      const educationalStepIds = new Set(edu.steps.map((s) => s.stepId));
      for (const stepId of canonicalStepIds) {
        if (!educationalStepIds.has(stepId)) {
          issues.push({
            type: "error",
            message: `Missing educational explanation for canonical step: ${stepId}`,
          });
        }
      }

      expect(issues).toEqual([]);
    }
  });
});

// -----------------------------------------------------------------------------
// Educational schema type tests
// -----------------------------------------------------------------------------

describe("educational schema types", () => {
  it("ExplanationLevel type accepts the three levels", () => {
    const levels: Array<"overview" | "standard" | "deep-dive"> = [
      "overview",
      "standard",
      "deep-dive",
    ];
    expect(levels).toHaveLength(3);
  });

  it("educational workflow has all required fields", () => {
    const edu = getEducationalWorkflow("HORSE_DFI")!;
    expect(typeof edu.workflowId).toBe("string");
    expect(typeof edu.title).toBe("string");
    expect(typeof edu.domain).toBe("string");
    expect(typeof edu.introduction).toBe("string");
    expect(Array.isArray(edu.learningObjectives)).toBe(true);
    expect(Array.isArray(edu.prerequisites)).toBe(true);
    expect(typeof edu.overview).toBe("string");
    expect(Array.isArray(edu.steps)).toBe(true);
    expect(typeof edu.summary).toBe("string");
    expect(Array.isArray(edu.glossary)).toBe(true);
    expect(Array.isArray(edu.relatedWorkflows)).toBe(true);
    expect(Array.isArray(edu.references)).toBe(true);
    expect(edu.completeness).toBe("complete");
  });

  it("each educational step has all required fields", () => {
    const edu = getEducationalWorkflow("HORSE_DFI")!;
    for (const step of edu.steps) {
      expect(typeof step.stepId).toBe("string");
      expect(typeof step.stepNumber).toBe("number");
      expect(typeof step.title).toBe("string");
      expect(typeof step.purpose).toBe("string");
      expect(typeof step.logicalExplanation).toBe("string");
      expect(Array.isArray(step.inputs)).toBe(true);
      expect(Array.isArray(step.inputOrigins)).toBe(true);
      expect(Array.isArray(step.validationRules)).toBe(true);
      expect(Array.isArray(step.failureConditions)).toBe(true);
      expect(step.completeness).toBe("complete");
    }
  });
});
