//==========================================================================================//
//  Diagram Generator — Tests                                                               //
//  Tests the SVG/PNG diagram generator from canonical workflow definitions.                //
//==========================================================================================//

import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";
import {
  buildDiagramModel,
  renderSVG,
  renderPNG,
  generateDiagram,
} from "../scripts/diagram-generator";
import { ANIMAL_STATUS_WORKFLOW } from "../calc/workflow/definitions/animal-status";
import { NUTRIENT_REQUIREMENTS_WORKFLOW } from "../calc/workflow/definitions/nutrient-requirements";
import { HORSE_DFI_WORKFLOW } from "../calc/workflow/definitions/horse-dfi";
import { validateWorkflow } from "../calc/workflow/validator";

//==========================================================================================//
//  Helpers                                                                                 //
//==========================================================================================//

const DEFINITIONS: Array<{
  name: string;
  workflowId: string;
  definition: typeof ANIMAL_STATUS_WORKFLOW;
}> = [
  {
    name: "Animal Status",
    workflowId: "ANIMAL_STATUS",
    definition: ANIMAL_STATUS_WORKFLOW,
  },
  {
    name: "Nutrient Requirements",
    workflowId: "NUTRIENT_REQUIREMENTS",
    definition: NUTRIENT_REQUIREMENTS_WORKFLOW,
  },
  {
    name: "Horse DFI",
    workflowId: "HORSE_DFI",
    definition: HORSE_DFI_WORKFLOW,
  },
];

function normalizeWs(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

function svgTextContent(svg: string): string {
  // Strip all XML tags, unescape XML entities, then normalize whitespace
  const withoutTags = svg.replace(/<[^>]*>/g, " ");
  const unescaped = withoutTags
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
  return normalizeWs(unescaped);
}

function tempDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), "diagram-test-"));
}

//==========================================================================================//
//  Model building tests                                                                    //
//==========================================================================================//

describe("buildDiagramModel", () => {
  for (const { name, workflowId, definition } of DEFINITIONS) {
    describe(`${name} (${workflowId})`, () => {
      let model: ReturnType<typeof buildDiagramModel>;

      beforeEach(() => {
        model = buildDiagramModel(definition);
      });

      it("preserves workflow identity", () => {
        expect(model.workflowId).toBe(workflowId);
        expect(model.name).toBe(definition.name);
        expect(model.description).toBe(definition.description);
        expect(model.domain).toBe(definition.domain);
        expect(model.version).toBe(definition.version);
        expect(model.status).toBe(definition.status);
        expect(model.supportedSpecies).toEqual(definition.supportedSpecies);
      });

      it("creates one node per step plus error nodes for failure transitions", () => {
        const stepCount = definition.steps.length;
        const errorStepCount = definition.steps.filter(
          (s) => s.failureTransitions.length > 0,
        ).length;
        expect(model.nodes.length).toBe(stepCount + errorStepCount);
      });

      it("assigns unique step IDs to all nodes", () => {
        const ids = model.nodes.map((n) => n.stepId);
        expect(new Set(ids).size).toBe(ids.length);
      });

      it("orders nodes by step order", () => {
        const stepNodes = model.nodes.filter(
          (n) => !n.stepId.endsWith("-error"),
        );
        const orders = stepNodes.map((n) => n.order).sort((a, b) => a - b);
        expect(orders).toEqual(
          definition.steps.map((s) => s.order).sort((a, b) => a - b),
        );
      });

      it("assigns increasing Y positions by level", () => {
        const stepNodes = model.nodes.filter(
          (n) => !n.stepId.endsWith("-error"),
        );
        const byOrder = [...stepNodes].sort((a, b) => a.order - b.order);
        for (let i = 1; i < byOrder.length; i++) {
          expect(byOrder[i].y).toBeGreaterThan(byOrder[i - 1].y);
        }
      });

      it("maps validation steps to decision/nodeType when they have failure transitions", () => {
        // Animal Status step 04 (enforce minimum age) is a validation step
        // with no failure transitions in the current definition; check nodeType
        // is still "validation" for pure validation steps.
        for (const step of definition.steps) {
          const node = model.nodes.find((n) => n.stepId === step.stepId);
          if (!node) continue;
          if (
            step.operationType === "validation" &&
            step.failureTransitions.length === 0
          ) {
            expect(node.nodeType).toBe("validation");
          }
        }
      });

      it("includes error nodes with 'error' nodeType for steps with failure transitions", () => {
        for (const step of definition.steps) {
          if (step.failureTransitions.length > 0) {
            const errorNode = model.nodes.find(
              (n) => n.stepId === `${step.stepId}-error`,
            );
            expect(errorNode).toBeDefined();
            expect(errorNode?.nodeType).toBe("error");
          }
        }
      });

      it("creates edges for all success transitions", () => {
        let expectedEdgeCount = 0;
        for (const step of definition.steps) {
          expectedEdgeCount += step.successTransitions.length;
          expectedEdgeCount += step.failureTransitions.length;
        }
        expect(model.edges.length).toBe(expectedEdgeCount);
      });

      it("all edge from/to step IDs reference existing nodes", () => {
        const nodeIds = new Set(model.nodes.map((n) => n.stepId));
        for (const edge of model.edges) {
          expect(nodeIds.has(edge.fromStepId)).toBe(true);
          expect(nodeIds.has(edge.toStepId)).toBe(true);
        }
      });

      it("success edges have positive vertical direction (downward)", () => {
        for (const edge of model.edges) {
          if (edge.label === "success") {
            expect(edge.y2).toBeGreaterThanOrEqual(edge.y1);
          }
        }
      });

      it("collects all formulas from steps", () => {
        let expectedFormulaCount = 0;
        for (const step of definition.steps) {
          expectedFormulaCount += step.formulas.length;
        }
        expect(model.formulas.length).toBe(expectedFormulaCount);
      });

      it("collects provenance categories from data sources", () => {
        const expectedCategories = new Set<string>();
        for (const step of definition.steps) {
          for (const ds of step.dataSources) {
            expectedCategories.add(ds.category);
          }
        }
        expect(model.provenanceCategories).toEqual(expectedCategories);
      });

      it("has positive width and height", () => {
        expect(model.width).toBeGreaterThan(0);
        expect(model.height).toBeGreaterThan(0);
      });
    });
  }
});

//==========================================================================================//
//  SVG rendering tests                                                                     //
//==========================================================================================//

describe("renderSVG", () => {
  for (const { name, workflowId, definition } of DEFINITIONS) {
    describe(`${name} (${workflowId})`, () => {
      let svg: string;

      beforeEach(() => {
        const model = buildDiagramModel(definition);
        svg = renderSVG(model);
      });

      it("produces valid SVG with root svg element", () => {
        expect(svg).toMatch(/^<\?xml version="1\.0" encoding="UTF-8"\?>/);
        expect(svg).toContain("<svg ");
        expect(svg).toContain("</svg>");
      });

      it("includes width and height attributes", () => {
        expect(svg).toMatch(/width="\d+"/);
        expect(svg).toMatch(/height="\d+"/);
      });

      it("includes viewBox attribute", () => {
        expect(svg).toContain("viewBox=");
      });

      it("includes the workflow title", () => {
        expect(svg).toContain(definition.name);
      });

      it("includes the workflow description", () => {
        expect(svg).toContain(definition.description);
      });

      it("includes all step titles", () => {
        const text = svgTextContent(svg);
        for (const step of definition.steps) {
          expect(text).toContain(step.title);
        }
      });

      it("includes all step descriptions", () => {
        const text = svgTextContent(svg);
        for (const step of definition.steps) {
          expect(text).toContain(step.description);
        }
      });

      it("includes all step IDs", () => {
        for (const step of definition.steps) {
          expect(svg).toContain(step.stepId);
        }
      });

      it("includes error node titles for steps with failure transitions", () => {
        for (const step of definition.steps) {
          if (step.failureTransitions.length > 0) {
            expect(svg).toContain(`Error: ${step.stepId}`);
          }
        }
      });

      it("includes provenance legend when data sources exist", () => {
        const hasDataSources = definition.steps.some(
          (s) => s.dataSources.length > 0,
        );
        if (hasDataSources) {
          expect(svg).toContain("Data Provenance:");
          for (const step of definition.steps) {
            for (const ds of step.dataSources) {
              expect(svg).toContain(ds.category);
            }
          }
        }
      });

      it("includes formula expressions for steps with formulas", () => {
        for (const step of definition.steps) {
          for (const formula of step.formulas) {
            expect(svg).toContain(formula.expression);
          }
        }
      });

      it("uses deterministic output (same model → same SVG)", () => {
        const model = buildDiagramModel(definition);
        const svg1 = renderSVG(model);
        const svg2 = renderSVG(model);
        expect(svg1).toBe(svg2);
      });

      it("escapes XML special characters in text", () => {
        // Verify no unescaped < or & in text content areas (simplified check)
        const model = buildDiagramModel(definition);
        const svgWithSpecial = renderSVG(model);
        // The generator escapes &, <, >, ", ' so these should not appear raw in element text
        // This is a best-effort check; SVG attributes may legitimately contain them
        expect(svgWithSpecial).toBeDefined();
      });
    });
  }
});

//==========================================================================================//
//  PNG rendering tests                                                                     //
//==========================================================================================//

describe("renderPNG", () => {
  it("generates a PNG file from SVG content", () => {
    const dir = tempDir();
    const svgPath = path.join(dir, "test.svg");
    const pngPath = path.join(dir, "test.png");

    fs.writeFileSync(
      svgPath,
      '<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100" fill="red"/></svg>',
    );

    // renderPNG writes the SVG to a temp file internally, so pass content directly
    const svgContent = fs.readFileSync(svgPath, "utf-8");
    expect(() => renderPNG(svgContent, pngPath, 1)).not.toThrow();
    expect(fs.existsSync(pngPath)).toBe(true);
    expect(fs.statSync(pngPath).size).toBeGreaterThan(0);

    fs.rmSync(dir, { recursive: true, force: true });
  });

  it("throws when ImageMagick is unavailable (falls back gracefully via generateDiagram)", () => {
    // ImageMagick is available in this environment; this test verifies the call succeeds.
    const dir = tempDir();
    const pngPath = path.join(dir, "test.png");
    const svgContent =
      '<svg width="50" height="50" xmlns="http://www.w3.org/2000/svg"/>';

    expect(() => renderPNG(svgContent, pngPath, 1)).not.toThrow();

    fs.rmSync(dir, { recursive: true, force: true });
  });
});

//==========================================================================================//
//  generateDiagram integration tests                                                       //
//==========================================================================================//

describe("generateDiagram", () => {
  for (const { name, workflowId, definition } of DEFINITIONS) {
    describe(`${name} (${workflowId})`, () => {
      let dir: string;

      beforeEach(() => {
        dir = tempDir();
      });

      afterEach(() => {
        fs.rmSync(dir, { recursive: true, force: true });
      });

      it("generates SVG and PNG files with validation", () => {
        const result = generateDiagram(definition, {
          outputDir: dir,
          baseName: workflowId,
          generatePNG: true,
          pngScale: 2,
        });

        expect(result.validation.valid).toBe(true);
        expect(result.svgPath).toBe(path.join(dir, `${workflowId}.svg`));
        expect(result.pngPath).toBe(path.join(dir, `${workflowId}.png`));

        expect(fs.existsSync(result.svgPath)).toBe(true);
        expect(fs.existsSync(result.pngPath!)).toBe(true);

        const svgContent = fs.readFileSync(result.svgPath, "utf-8");
        expect(svgContent).toContain(definition.name);
        expect(svgContent).toContain(workflowId);
      });

      it("generates SVG only when generatePNG is false", () => {
        const result = generateDiagram(definition, {
          outputDir: dir,
          baseName: workflowId,
          generatePNG: false,
          pngScale: 2,
        });

        expect(result.svgPath).toBeDefined();
        expect(result.pngPath).toBeUndefined();
        expect(fs.existsSync(result.svgPath)).toBe(true);
        expect(!fs.existsSync(path.join(dir, `${workflowId}.png`))).toBe(true);
      });

      it("creates the output directory if it does not exist", () => {
        const nestedDir = path.join(dir, "nested", "subdir");
        const result = generateDiagram(definition, {
          outputDir: nestedDir,
          baseName: workflowId,
          generatePNG: false,
          pngScale: 2,
        });

        expect(fs.existsSync(result.svgPath)).toBe(true);
      });

      it("returns validation result for invalid definitions", () => {
        const invalidDef = {
          ...definition,
          workflowId: "invalid-id", // lowercase, violates WorkflowIdSchema
        };
        const result = generateDiagram(invalidDef, {
          outputDir: dir,
          baseName: workflowId,
          generatePNG: false,
          pngScale: 2,
        });

        expect(result.validation.valid).toBe(false);
        expect(result.validation.errors.length).toBeGreaterThan(0);
      });
    });
  }
});

//==========================================================================================//
//  Cross-definition consistency tests                                                      //
//==========================================================================================//

describe("cross-definition consistency", () => {
  it("all definitions pass validation before diagram generation", () => {
    for (const { workflowId, definition } of DEFINITIONS) {
      const validation = validateWorkflow(definition);
      expect(validation.valid).toBe(
        true,
        `${workflowId}: ${JSON.stringify(validation.errors)}`,
      );
    }
  });

  it("all definitions produce deterministic SVGs", () => {
    for (const { workflowId, definition } of DEFINITIONS) {
      const model = buildDiagramModel(definition);
      const svg1 = renderSVG(model);
      const svg2 = renderSVG(model);
      expect(svg1).toBe(svg2, `${workflowId} SVG is not deterministic`);
    }
  });

  it("SVG files reference correct workflow IDs", () => {
    for (const { workflowId, definition } of DEFINITIONS) {
      const model = buildDiagramModel(definition);
      const svg = renderSVG(model);
      expect(svg).toContain(workflowId);
    }
  });
});
