export {
  DESIGN_TOKENS,
  generateSvgStyleBlock,
  nodeTypeToCssClass,
  nodeTypeToStyle,
  type DiagramGeneratorNodeType,
} from './design-tokens';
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
} from './diagram-generator';
import type { WorkflowDefinition } from '../schema';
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
export declare function generateAllDiagrams(options: GenerateAllDiagramsOptions): {
  results: GeneratedDiagramResult[];
  allValid: boolean;
};
//# sourceMappingURL=index.d.ts.map
