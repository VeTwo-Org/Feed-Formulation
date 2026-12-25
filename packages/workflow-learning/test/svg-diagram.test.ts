//==========================================================================================//
//  @vetwo/feed-workflow-learning — SVG / Diagram Extraction Tests                          //
//  Verifies SVG diagram generation parity and validity.                                    //
//==========================================================================================//

import { describe, it, expect } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";
import {
  buildDiagramModel,
  renderSVG,
  generateDiagram,
  generateAllDiagrams,
  DESIGN_TOKENS,
} from "../src/svg";

const WORKFLOW_IDS = [
  "ANIMAL_STATUS",
  "HORSE_DFI",
  "NUTRIENT_REQUIREMENTS",
] as const;

// -----------------------------------------------------------------------------
// Diagram model construction
// -----------------------------------------------------------------------------

describe("Diagram model — extraction preserved", () => {
  it("builds models with correct edges for success transitions", async () => {
    const { ANIMAL_STATUS_WORKFLOW } = await import("../src/definitions");
    const model = buildDiagramModel(ANIMAL_STATUS_WORKFLOW);
    // ANIMAL_STATUS has 7 steps with single success transitions
    // step 1 -> 2, 2 -> 3, 3 -> 4, 4 -> 5, 5 -> 6, 6 -> 7 = 6 success edges
    expect(model.edges.filter((e) => e.label === "success")).toHaveLength(6);
    expect(model.edges.filter((e) => e.label === "failure")).toHaveLength(0);
    expect(model.nodes.length).toBe(7);
  });

  it("HORSE_DFI includes the DFI formula in the model", async () => {
    const { HORSE_DFI_WORKFLOW } = await import("../src/definitions");
    const model = buildDiagramModel(HORSE_DFI_WORKFLOW);
    const formulaSteps = model.formulas.filter(
      (f) => f.formula.formulaId === "HORSE_DFI-FORMULA-01",
    );
    expect(formulaSteps.length).toBe(1);
    expect(formulaSteps[0]!.formula.expression).toBe(
      "DFI = (consumption / 100) × weight",
    );
  });

  it("NUTRIENT_REQUIREMENTS has 3 nodes and 2 success edges", async () => {
    const { NUTRIENT_REQUIREMENTS_WORKFLOW } =
      await import("../src/definitions");
    const model = buildDiagramModel(NUTRIENT_REQUIREMENTS_WORKFLOW);
    expect(model.nodes.length).toBe(3);
    expect(model.edges.filter((e) => e.label === "success")).toHaveLength(2);
  });
});

// -----------------------------------------------------------------------------
// SVG rendering — validity and structure
// -----------------------------------------------------------------------------

describe("SVG rendering — valid output", () => {
  it("renders valid XML with SVG namespace for ANIMAL_STATUS", async () => {
    const { ANIMAL_STATUS_WORKFLOW } = await import("../src/definitions");
    const svg = renderSVG(buildDiagramModel(ANIMAL_STATUS_WORKFLOW));
    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(svg.trimStart().startsWith("<?xml")).toBe(true);
    expect(svg.trimEnd().endsWith("</svg>")).toBe(true);
    expect(svg).toContain("ANIMAL_STATUS");
    // Should contain all 7 step IDs
    for (const step of ["01", "02", "03", "04", "05", "06", "07"]) {
      expect(svg).toContain(`ANIMAL_STATUS-${step}`);
    }
    // Should contain a provenance legend (ANIMAL_STATUS-03 has dataSources)
    expect(svg).toContain("Data Provenance");
  });

  it("renders HORSE_DFI SVG containing the DFI formula", async () => {
    const { HORSE_DFI_WORKFLOW } = await import("../src/definitions");
    const svg = renderSVG(buildDiagramModel(HORSE_DFI_WORKFLOW));
    expect(svg).toContain("HORSE_DFI");
    expect(svg).toContain("DFI = (consumption / 100) × weight");
    // Formula label
    expect(svg).toContain("F: Daily Feed Intake Formula");
  });

  it("generates deterministic SVG output (identical bytes)", async () => {
    const { ANIMAL_STATUS_WORKFLOW } = await import("../src/definitions");
    const model = buildDiagramModel(ANIMAL_STATUS_WORKFLOW);
    const svg1 = renderSVG(model);
    const svg2 = renderSVG(buildDiagramModel(ANIMAL_STATUS_WORKFLOW));
    expect(svg1).toBe(svg2);
  });

  it("uses design tokens for styling", async () => {
    const { ANIMAL_STATUS_WORKFLOW } = await import("../src/definitions");
    const svg = renderSVG(buildDiagramModel(ANIMAL_STATUS_WORKFLOW));
    expect(svg).toContain(DESIGN_TOKENS.fontFamily);
    expect(svg).toContain("arrowhead"); // marker definition
  });
});

// -----------------------------------------------------------------------------
// File generation
// -----------------------------------------------------------------------------

describe("Diagram file generation", () => {
  let tmpDir: string;

  it("generates SVG (and optionally PNG) files via generateDiagram", async () => {
    const { ANIMAL_STATUS_WORKFLOW } = await import("../src/definitions");
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "diagram-test-"));
    const { svgPath, pngPath, validation } = generateDiagram(
      ANIMAL_STATUS_WORKFLOW,
      {
        outputDir: tmpDir,
        baseName: "ANIMAL_STATUS",
        generatePNG: false,
        pngScale: 2,
      },
    );
    expect(validation.valid).toBe(true);
    expect(fs.existsSync(svgPath)).toBe(true);
    expect(fs.readFileSync(svgPath, "utf-8")).toContain("<svg");
    expect(pngPath).toBeUndefined();
  });

  it("generateAllDiagrams produces SVGs for all 3 workflows", async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "diagram-all-test-"));
    const { results, allValid } = generateAllDiagrams({
      outputDir: tmpDir,
      generatePNG: false,
    });
    expect(allValid).toBe(true);
    expect(results).toHaveLength(3);
    for (const r of results) {
      expect(r.workflowId).toBeDefined();
      expect(fs.existsSync(r.svgPath)).toBe(true);
    }
    const ids = results.map((r) => r.workflowId).sort();
    expect(ids).toEqual([...WORKFLOW_IDS].sort());
  });

  it("generateDiagram with PNG writes a valid PNG (non-fatal path)", async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "diagram-png-test-"));
    const { ANIMAL_STATUS_WORKFLOW } = await import("../src/definitions");
    const { pngPath, validation } = generateDiagram(ANIMAL_STATUS_WORKFLOW, {
      outputDir: tmpDir,
      baseName: "ANIMAL_STATUS",
      generatePNG: true,
      pngScale: 1,
    });
    expect(validation.valid).toBe(true);
    expect(fs.existsSync(pngPath!)).toBe(true);
    expect(fs.statSync(pngPath!).size).toBeGreaterThan(0);
  });

  it("generateAllDiagrams writes SVGs and returns undefined pngPath when PNG disabled", async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "diagram-all-png-test-"));
    const { results, allValid } = generateAllDiagrams({
      outputDir: tmpDir,
      generatePNG: false,
    });
    expect(allValid).toBe(true);
    for (const r of results) {
      expect(fs.existsSync(r.svgPath)).toBe(true);
      expect(r.pngPath).toBeUndefined();
    }
  });
});
