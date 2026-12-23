//==========================================================================================//
//  SVG / Diagrams — Public API                                                             //
//  SVG diagram generation extracted to @vetwo/feed-workflow-learning.                      //
//  Consumes canonical workflow definitions (src/schema, src/definitions).                  //
//==========================================================================================//

export {
  DESIGN_TOKENS,
  generateSvgStyleBlock,
  nodeTypeToCssClass,
  nodeTypeToStyle,
  type DiagramGeneratorNodeType,
} from "./design-tokens";

export {
  buildDiagramModel,
  renderSVG,
  renderPNG,
  writeSVG,
  generateDiagram,
  type DiagramNode,
  type DiagramEdge,
  type DiagramModel,
  type GenerateDiagramOptions,
} from "./diagram-generator";

import {
  ANIMAL_STATUS_WORKFLOW,
  HORSE_DFI_WORKFLOW,
  NUTRIENT_REQUIREMENTS_WORKFLOW,
} from "../definitions";
import type { WorkflowDefinition } from "../schema";
import { generateDiagram } from "./diagram-generator";

const DEFAULT_DEFINITIONS: WorkflowDefinition[] = [
  ANIMAL_STATUS_WORKFLOW,
  HORSE_DFI_WORKFLOW,
  NUTRIENT_REQUIREMENTS_WORKFLOW,
];

export interface GenerateAllDiagramsOptions {
  outputDir: string;
  generatePNG?: boolean;
  pngScale?: number;
  definitions?: WorkflowDefinition[];
}

export interface GeneratedDiagramResult {
  workflowId: string;
  name: string;
  svgPath: string;
  pngPath?: string;
  valid: boolean;
}

/**
 * Generate SVG (+ optionally PNG) diagrams for all canonical workflow definitions.
 * Preserves definition-only publishing; no runtime trace required.
 */
export function generateAllDiagrams(options: GenerateAllDiagramsOptions): {
  results: GeneratedDiagramResult[];
  allValid: boolean;
} {
  const {
    outputDir,
    generatePNG = true,
    pngScale = 2,
    definitions = DEFAULT_DEFINITIONS,
  } = options;

  const results: GeneratedDiagramResult[] = [];
  let allValid = true;

  for (const definition of definitions) {
    const { svgPath, pngPath, validation } = generateDiagram(definition, {
      outputDir,
      baseName: definition.workflowId,
      generatePNG,
      pngScale,
    });
    results.push({
      workflowId: definition.workflowId,
      name: definition.name,
      svgPath,
      pngPath,
      valid: validation.valid,
    });
    allValid = allValid && validation.valid;
  }

  return { results, allValid };
}
