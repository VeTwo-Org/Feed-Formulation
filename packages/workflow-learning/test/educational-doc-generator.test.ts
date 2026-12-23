//==========================================================================================//
//  @vetwo/feed-workflow-learning — Educational Documents (Markdown) Extraction Tests       //
//  Verifies Markdown educational document generation and content integrity.                 //
//==========================================================================================//

import { describe, it, expect, beforeAll } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";
import {
  generateEducationalDocument,
  generateAllDocuments,
} from "../src/educational-docs/educational-doc-generator";

const WORKFLOW_IDS = [
  "ANIMAL_STATUS",
  "HORSE_DFI",
  "NUTRIENT_REQUIREMENTS",
] as const;

const LEVEL_COUNT = 3;

// -----------------------------------------------------------------------------
// Single document generation
// -----------------------------------------------------------------------------

describe("Educational document — single generation", () => {
  let tmpDir: string;

  beforeAll(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "edu-doc-test-"));
  });

  it("generates a document for each workflow and level", () => {
    for (const wf of WORKFLOW_IDS) {
      for (const level of ["overview", "standard", "deep-dive"] as const) {
        const result = generateEducationalDocument(wf, level, tmpDir);
        expect(fs.existsSync(result.outputPath)).toBe(true);
        expect(result.completeness).toBe("complete");
        expect(result.integrityIssues).toEqual([]);
        const content = fs.readFileSync(result.outputPath, "utf-8");
        expect(content).toContain("Workflow ID");
        expect(content).toContain(`\`${wf}\``); // workflow ID in code formatting
        expect(content).toContain("## Introduction");
        expect(content).toContain("## Summary");
        // Step headings appear for all levels
        expect(content).toContain("Step-by-Step Explanation");
      }
    }
  });

  it("overview level omits 'Why this step is necessary'", () => {
    const result = generateEducationalDocument(
      "ANIMAL_STATUS",
      "overview",
      tmpDir,
    );
    const content = fs.readFileSync(result.outputPath, "utf-8");
    // overview omits whyNecessary and formula input values
    expect(content).toContain("## Step-by-Step Explanation");
    expect(content).not.toContain("**Why this step is necessary:**");
  });

  it("deep-dive level includes formula details for HORSE_DFI", () => {
    const result = generateEducationalDocument(
      "HORSE_DFI",
      "deep-dive",
      tmpDir,
    );
    const content = fs.readFileSync(result.outputPath, "utf-8");
    // HORSE_DFI has a formula in step 03, rendered as a per-step ### Formula section
    expect(content).toContain("### Formula");
    expect(content).toContain("DFI = (consumption / 100) × weight");
    expect(content).toContain("**Substitution:**");
  });

  it("throws for unknown workflow", () => {
    expect(() =>
      generateEducationalDocument("UNKNOWN_WF", "overview", tmpDir),
    ).toThrow("No educational metadata found for workflow");
  });
});

// -----------------------------------------------------------------------------
// All documents generation
// -----------------------------------------------------------------------------

describe("Educational document — all generation", () => {
  let tmpDir: string;

  beforeAll(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "edu-doc-all-test-"));
  });

  it("generates all workflows x all levels with no integrity issues", () => {
    const results = generateAllDocuments({
      outputDir: tmpDir,
      levels: ["overview", "standard", "deep-dive"],
    });
    expect(results).toHaveLength(WORKFLOW_IDS.length * LEVEL_COUNT);
    for (const r of results) {
      expect(r.completeness).toBe("complete");
      expect(r.integrityIssues).toEqual([]);
      expect(fs.existsSync(r.outputPath)).toBe(true);
    }
    const ids = new Set(results.map((r) => r.workflowId));
    for (const wf of WORKFLOW_IDS) expect(ids.has(wf)).toBe(true);
  });

  it("generated documents are deterministic (same input -> same content)", () => {
    const tmpDir2 = fs.mkdtempSync(path.join(os.tmpdir(), "edu-doc-det-test-"));
    const r1 = generateEducationalDocument("ANIMAL_STATUS", "standard", tmpDir);
    const r2 = generateEducationalDocument(
      "ANIMAL_STATUS",
      "standard",
      tmpDir2,
    );
    expect(r1.document).toBe(r2.document);
    fs.rmSync(tmpDir2, { recursive: true, force: true });
  });
});
