//==========================================================================================//
//  Diagram Generator — Core Module                                                         //
//  Converts canonical Workflow Definitions (W2) into SVG diagrams.                         //
//  SVG is the primary output; PNG is generated from SVG via ImageMagick.                   //
//  All styling consumes the shared design tokens in ./design-tokens.ts.                    //
//==========================================================================================//

import { execSync } from "child_process";
import fs from "fs";
import path from "path";
import {
  type DataProvenance,
  type FormulaMetadata,
  type OperationType,
  type StepInput,
  type StepOutput,
  type WorkflowDefinition,
  type WorkflowStep,
  validateWorkflow,
} from "../calc/workflow";
import {
  DESIGN_TOKENS,
  generateSvgStyleBlock,
  nodeTypeToCssClass,
  nodeTypeToStyle,
  type DiagramGeneratorNodeType,
} from "./design-tokens";

// -----------------------------------------------------------------------------
// Diagram model types
// -----------------------------------------------------------------------------

export interface DiagramNode {
  stepId: string;
  order: number;
  title: string;
  description: string;
  operationType: OperationType;
  nodeType: DiagramGeneratorNodeType;
  x: number;
  y: number;
  width: number;
  height: number;
  inputs: StepInput[];
  outputs: StepOutput[];
  dataSources: DataProvenance[];
  formulas: FormulaMetadata[];
  validationRules: string[];
  successTransitions: string[];
  failureTransitions: string[];
}

export interface DiagramEdge {
  fromStepId: string;
  toStepId: string;
  label: "success" | "failure";
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface DiagramModel {
  workflowId: string;
  name: string;
  description: string;
  domain: string;
  version: string;
  status: string;
  supportedSpecies: string[];
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  formulas: Array<{ stepId: string; formula: FormulaMetadata }>;
  provenanceCategories: Set<string>;
  width: number;
  height: number;
}

// -----------------------------------------------------------------------------
// Sizing constants (from design tokens)
// -----------------------------------------------------------------------------

const {
  spacing: {
    margin: MARGIN,
    nodeWidth: NODE_WIDTH,
    nodeMinHeight: NODE_MIN_HEIGHT,
    nodePaddingX: NODE_PADDING_X,
    nodePaddingY: NODE_PADDING_Y,
    levelHeight: BASE_LEVEL_HEIGHT,
    sideBranchOffset: SIDE_BRANCH_OFFSET,
    titleHeight: TITLE_HEIGHT,
    legendHeight: LEGEND_HEIGHT,
    formulaLineHeight: FORMULA_LINE_HEIGHT,
  },
  color: {
    provenance: PROVENANCE_COLORS,
    textMuted: TEXT_MUTED,
    inputLabel: INPUT_LABEL,
    outputLabel: OUTPUT_LABEL,
  },
  fontSize: {
    stepId: STEP_ID_SIZE,
    boxText: BOX_TEXT_SIZE,
    boxTextSmall: BOX_TEXT_SMALL_SIZE,
    caption: CAPTION_SIZE,
  },
  lineHeight: {
    boxText: BOX_TEXT_LINE_HEIGHT,
    boxTextSmall: BOX_TEXT_SMALL_LINE_HEIGHT,
    caption: CAPTION_LINE_HEIGHT,
  },
} = DESIGN_TOKENS;

const INNER_PADDING_X = 8;
const INNER_PADDING_Y = 8;
const TITLE_LINE_GAP = 2;
const SECTION_GAP = 4;
const PROVENANCE_TAG_Y_OFFSET = 6;

// -----------------------------------------------------------------------------
// Content measurement helpers
// -----------------------------------------------------------------------------

function charWidth(fontSize: number): number {
  return fontSize * 0.6;
}

function wrapText(text: string, maxWidth: number, fontSize: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";
  const cw = charWidth(fontSize);

  for (const word of words) {
    const trial = current ? `${current} ${word}` : word;
    if (trial.length * cw <= maxWidth) {
      current = trial;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);

  return lines.length > 0 ? lines : [""];
}

function measureNodeContentHeight(
  node: Pick<
    DiagramNode,
    "title" | "description" | "inputs" | "outputs" | "formulas" | "dataSources"
  >,
  width: number,
): number {
  const innerWidth = width - INNER_PADDING_X * 2;

  // Step number line + step ID line
  let height = INNER_PADDING_Y;
  height += CAPTION_LINE_HEIGHT * 2;

  // Title lines (wrapped at box width, larger font)
  const titleLines = wrapText(node.title, innerWidth, BOX_TEXT_SIZE);
  height += titleLines.length * BOX_TEXT_LINE_HEIGHT + TITLE_LINE_GAP;

  // Description lines (wrapped, smaller font)
  const descLines = wrapText(node.description, innerWidth, BOX_TEXT_SMALL_SIZE);
  height += descLines.length * BOX_TEXT_SMALL_LINE_HEIGHT;

  // Inputs / outputs lines
  if (node.inputs.length > 0 || node.outputs.length > 0) {
    height += SECTION_GAP;
    if (node.inputs.length > 0) {
      const inputText = node.inputs.map((i) => `IN: ${i.name}`).join(", ");
      const inputLines = wrapText(inputText, innerWidth, CAPTION_SIZE);
      height += inputLines.length * CAPTION_LINE_HEIGHT;
    }
    if (node.outputs.length > 0) {
      const outputText = node.outputs.map((o) => `OUT: ${o.name}`).join(", ");
      const outputLines = wrapText(outputText, innerWidth, CAPTION_SIZE);
      height += outputLines.length * CAPTION_LINE_HEIGHT;
    }
  }

  // Formulas (name + expression)
  for (const formula of node.formulas) {
    height += SECTION_GAP;
    height += FORMULA_LINE_HEIGHT * 2; // name + expression
    for (const conv of formula.conversions) {
      height += FORMULA_LINE_HEIGHT;
    }
  }

  // Provenance tag (bottom right)
  if (node.dataSources.length > 0) {
    height += SECTION_GAP + CAPTION_LINE_HEIGHT;
  }

  height += INNER_PADDING_Y;

  return Math.max(height, NODE_MIN_HEIGHT);
}

// -----------------------------------------------------------------------------
// Node type mapping from operationType
// -----------------------------------------------------------------------------

function operationTypeToNodeType(
  operationType: OperationType,
  step: WorkflowStep,
): DiagramGeneratorNodeType {
  switch (operationType) {
    case "validation":
      return step.successTransitions.length > 1 ||
        step.failureTransitions.length > 0
        ? "decision"
        : "validation";
    case "lookup":
      return "lookup";
    case "calculation":
      return "calculation";
    case "orchestration":
      return step.failureTransitions.length > 0 ? "decision" : "processing";
    case "transformation":
      return "processing";
    case "error":
      return "error";
    default:
      return "processing";
  }
}

// -----------------------------------------------------------------------------
// Build diagram model from validated workflow definition
// -----------------------------------------------------------------------------

export function buildDiagramModel(
  definition: WorkflowDefinition,
): DiagramModel {
  // Group steps by order for layout
  const stepsByOrder = new Map<number, WorkflowStep[]>();
  for (const step of definition.steps) {
    const existing = stepsByOrder.get(step.order) ?? [];
    existing.push(step);
    stepsByOrder.set(step.order, existing);
  }

  const sortedOrders = [...stepsByOrder.keys()].sort((a, b) => a - b);

  // Build nodes with content-measured heights
  const nodes: DiagramNode[] = [];
  const errorNodes: DiagramNode[] = [];

  for (const step of definition.steps) {
    const nodeType = operationTypeToNodeType(step.operationType, step);
    const height = measureNodeContentHeight(
      {
        title: step.title,
        description: step.description,
        inputs: step.inputs,
        outputs: step.outputs,
        formulas: step.formulas,
        dataSources: step.dataSources,
      },
      NODE_WIDTH,
    );

    nodes.push({
      stepId: step.stepId,
      order: step.order,
      title: step.title,
      description: step.description,
      operationType: step.operationType,
      nodeType,
      x: 0,
      y: 0, // assigned by layout
      width: NODE_WIDTH,
      height,
      inputs: step.inputs,
      outputs: step.outputs,
      dataSources: step.dataSources,
      formulas: step.formulas,
      validationRules: step.validationRules,
      successTransitions: step.successTransitions,
      failureTransitions: step.failureTransitions,
    });

    // Error node for failure transitions
    if (step.failureTransitions.length > 0) {
      const errorHeight = measureNodeContentHeight(
        {
          title: `Error: ${step.stepId}`,
          description: "Failure path from " + step.title,
          inputs: [],
          outputs: [],
          formulas: [],
          dataSources: [],
        },
        NODE_WIDTH,
      );
      errorNodes.push({
        stepId: `${step.stepId}-error`,
        order: step.order,
        title: `Error: ${step.stepId}`,
        description: "Failure path from " + step.title,
        operationType: "error",
        nodeType: "error",
        x: 0,
        y: 0,
        width: NODE_WIDTH,
        height: errorHeight,
        inputs: [],
        outputs: [],
        dataSources: [],
        formulas: [],
        validationRules: [],
        successTransitions: [],
        failureTransitions: [],
      });
    }
  }

  // Assign Y positions per level: each level's height is the max node height + padding
  const levelY = new Map<number, number>();
  const levelHeight = new Map<number, number>();
  let currentY = TITLE_HEIGHT;
  for (const order of sortedOrders) {
    levelY.set(order, currentY);
    const levelNodes = nodes.filter((n) => n.order === order);
    const levelErrors = errorNodes.filter((n) => n.order === order);
    const maxNodeHeight = Math.max(
      0,
      ...levelNodes.map((n) => n.height),
      ...levelErrors.map((n) => n.height),
    );
    levelHeight.set(order, maxNodeHeight);
    currentY += maxNodeHeight + NODE_PADDING_Y;
  }

  // Assign X positions per level
  layoutNodes(nodes, errorNodes, sortedOrders, stepsByOrder);

  // Set Y positions from level map
  for (const node of nodes) {
    node.y = levelY.get(node.order)!;
  }
  for (const node of errorNodes) {
    node.y = levelY.get(node.order)!;
  }

  // Build edges
  const edges: DiagramEdge[] = [];
  const allNodes = new Map<string, DiagramNode>();
  for (const n of nodes) allNodes.set(n.stepId, n);
  for (const n of errorNodes) allNodes.set(n.stepId, n);

  for (const node of nodes) {
    const sourceNode = allNodes.get(node.stepId)!;

    for (const targetId of node.successTransitions) {
      const target = allNodes.get(targetId);
      if (target) {
        edges.push(
          createEdge(node.stepId, targetId, "success", sourceNode, target),
        );
      }
    }

    for (const targetId of node.failureTransitions) {
      const errorNode = allNodes.get(`${node.stepId}-error`);
      if (errorNode) {
        edges.push(
          createEdge(
            node.stepId,
            errorNode.stepId,
            "failure",
            sourceNode,
            errorNode,
          ),
        );
      }
    }
  }

  // Collect formulas
  const formulas: Array<{ stepId: string; formula: FormulaMetadata }> = [];
  for (const node of nodes) {
    for (const formula of node.formulas) {
      formulas.push({ stepId: node.stepId, formula });
    }
  }

  // Collect provenance categories
  const provenanceCategories = new Set<string>();
  for (const node of nodes) {
    for (const ds of node.dataSources) {
      provenanceCategories.add(ds.category);
    }
  }

  // Calculate dimensions
  let maxX = 0;
  let maxY = 0;
  for (const node of nodes) {
    maxX = Math.max(maxX, node.x + node.width);
    maxY = Math.max(maxY, node.y + node.height);
  }
  for (const node of errorNodes) {
    maxX = Math.max(maxX, node.x + node.width);
    maxY = Math.max(maxY, node.y + node.height);
  }

  const width = Math.max(800, maxX + MARGIN * 2);
  const height = Math.max(600, maxY + MARGIN * 2 + LEGEND_HEIGHT);

  return {
    workflowId: definition.workflowId,
    name: definition.name,
    description: definition.description,
    domain: definition.domain,
    version: definition.version,
    status: definition.status,
    supportedSpecies: definition.supportedSpecies,
    nodes: [...nodes, ...errorNodes],
    edges,
    formulas,
    provenanceCategories,
    width,
    height,
  };
}

function layoutNodes(
  nodes: DiagramNode[],
  errorNodes: DiagramNode[],
  sortedOrders: number[],
  stepsByOrder: Map<number, WorkflowStep[]>,
): void {
  for (const order of sortedOrders) {
    const levelNodes = nodes.filter((n) => n.order === order);
    const levelErrorNodes = errorNodes.filter((n) => n.order === order);

    const totalCount = levelNodes.length + levelErrorNodes.length;
    if (totalCount === 0) continue;

    const totalWidth =
      totalCount * NODE_WIDTH + (totalCount - 1) * NODE_PADDING_X;
    const startX = MARGIN + (800 - totalWidth) / 2;

    let x = startX;
    for (const node of levelNodes) {
      node.x = x;
      x += NODE_WIDTH + NODE_PADDING_X;
    }
    for (const errorNode of levelErrorNodes) {
      errorNode.x = x + SIDE_BRANCH_OFFSET;
      x += NODE_WIDTH + NODE_PADDING_X + SIDE_BRANCH_OFFSET;
    }
  }
}

function createEdge(
  fromId: string,
  toId: string,
  label: "success" | "failure",
  from: DiagramNode,
  to: DiagramNode,
): DiagramEdge {
  const fromBottomY = from.y + from.height;
  const toTopY = to.y;
  const fromCenterX = from.x + from.width / 2;
  const toCenterX = to.x + to.width / 2;

  return {
    fromStepId: fromId,
    toStepId: toId,
    label,
    x1: fromCenterX,
    y1: fromBottomY,
    x2: toCenterX,
    y2: toTopY,
  };
}

// -----------------------------------------------------------------------------
// SVG rendering
// -----------------------------------------------------------------------------

export function renderSVG(model: DiagramModel): string {
  const lines: string[] = [];
  const t = DESIGN_TOKENS;
  const c = t.color;
  const f = t.fontSize;

  lines.push(
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${model.width}" height="${model.height}" viewBox="0 0 ${model.width} ${model.height}" font-family="${t.fontFamily}" font-size="${f.boxText}">`,
  );

  // Defs
  lines.push(`  <defs>`);
  lines.push(
    `    <marker id="arrowhead" markerWidth="${t.spacing.arrowheadMarkerWidth}" markerHeight="${t.spacing.arrowheadMarkerHeight}" refX="${t.spacing.arrowheadRefX}" refY="${t.spacing.arrowheadRefY}" orient="auto">`,
  );
  lines.push(`      <polygon points="0 0, 10 3.5, 0 7" fill="#333"/>`);
  lines.push(`    </marker>`);
  lines.push(generateSvgStyleBlock());
  lines.push(`  </defs>`);

  // Title
  lines.push(
    `  <text x="${model.width / 2}" y="25" class="title">${escapeXml(model.name)}</text>`,
  );
  lines.push(
    `  <text x="${model.width / 2}" y="45" class="subtitle">${escapeXml(model.description)}</text>`,
  );
  lines.push(
    `  <text x="${model.width / 2}" y="62" class="subtitle">Workflow: ${model.workflowId} v${model.version} | Status: ${model.status} | Species: ${model.supportedSpecies.join(", ") || "none (species-agnostic)"}</text>`,
  );

  // Edges (render first so they appear behind nodes)
  for (const edge of model.edges) {
    const strokeClass = edge.label === "failure" ? "line-failure" : "line";
    lines.push(
      `  <line x1="${edge.x1}" y1="${edge.y1}" x2="${edge.x2}" y2="${edge.y2}" class="${strokeClass}"/>`,
    );
    const labelX = (edge.x1 + edge.x2) / 2;
    const labelY = (edge.y1 + edge.y2) / 2 - 6;
    lines.push(
      `  <text x="${labelX}" y="${labelY}" class="label">${edge.label}</text>`,
    );
  }

  // Nodes
  for (const node of model.nodes) {
    const style = nodeTypeToStyle(node.nodeType);
    const cssClass = nodeTypeToCssClass(node.nodeType);

    lines.push(
      `  <rect x="${node.x}" y="${node.y}" width="${node.width}" height="${node.height}" class="${cssClass}"/>`,
    );

    // Step number (extracted from stepId, e.g. "HORSE_DFI-01" → "01")
    const stepNumber = node.stepId.split("-").pop() ?? "";
    lines.push(
      `  <text x="${node.x + INNER_PADDING_X}" y="${node.y + CAPTION_LINE_HEIGHT + 4}" class="step-id">Step ${stepNumber}</text>`,
    );

    // Step ID (smaller, below step number)
    lines.push(
      `  <text x="${node.x + INNER_PADDING_X}" y="${node.y + CAPTION_LINE_HEIGHT * 2 + 6}" class="step-id" style="font-size:${CAPTION_SIZE}px; font-weight:normal;">${node.stepId}</text>`,
    );

    // Title (wrapped, prominent)
    let ty = node.y + INNER_PADDING_Y + CAPTION_LINE_HEIGHT * 2 + 12;
    const innerWidth = node.width - INNER_PADDING_X * 2;
    const titleLines = wrapText(node.title, innerWidth, BOX_TEXT_SIZE);
    for (const tline of titleLines) {
      lines.push(
        `  <text x="${node.x + node.width / 2}" y="${ty}" class="box-text">${escapeXml(tline)}</text>`,
      );
      ty += BOX_TEXT_LINE_HEIGHT;
    }
    ty += TITLE_LINE_GAP;

    // Description (wrapped, smaller)
    const descLines = wrapText(
      node.description,
      innerWidth,
      BOX_TEXT_SMALL_SIZE,
    );
    for (const dline of descLines) {
      lines.push(
        `  <text x="${node.x + node.width / 2}" y="${ty}" class="box-text" style="font-size:${BOX_TEXT_SMALL_SIZE}px; fill:${TEXT_MUTED};">${escapeXml(dline)}</text>`,
      );
      ty += BOX_TEXT_SMALL_LINE_HEIGHT;
    }

    // Inputs
    if (node.inputs.length > 0) {
      ty += SECTION_GAP;
      const inputText = node.inputs.map((i) => `IN: ${i.name}`).join(", ");
      const inputLines = wrapText(inputText, innerWidth, CAPTION_SIZE);
      for (const iline of inputLines) {
        lines.push(
          `  <text x="${node.x + INNER_PADDING_X}" y="${ty}" class="box-text" style="font-size:${CAPTION_SIZE}px; fill:${INPUT_LABEL};">${escapeXml(iline)}</text>`,
        );
        ty += CAPTION_LINE_HEIGHT;
      }
    }

    // Outputs
    if (node.outputs.length > 0) {
      ty += SECTION_GAP;
      const outputText = node.outputs.map((o) => `OUT: ${o.name}`).join(", ");
      const outputLines = wrapText(outputText, innerWidth, CAPTION_SIZE);
      for (const oline of outputLines) {
        lines.push(
          `  <text x="${node.x + INNER_PADDING_X}" y="${ty}" class="box-text" style="font-size:${CAPTION_SIZE}px; fill:${OUTPUT_LABEL};">${escapeXml(oline)}</text>`,
        );
        ty += CAPTION_LINE_HEIGHT;
      }
    }

    // Formulas (show name + expression)
    for (const formula of node.formulas) {
      ty += SECTION_GAP;
      lines.push(
        `  <text x="${node.x + INNER_PADDING_X}" y="${ty}" class="formula">F: ${escapeXml(formula.name)}</text>`,
      );
      ty += FORMULA_LINE_HEIGHT;
      lines.push(
        `  <text x="${node.x + INNER_PADDING_X}" y="${ty}" class="formula">  ${escapeXml(formula.expression)}</text>`,
      );
      ty += FORMULA_LINE_HEIGHT;
      for (const conv of formula.conversions) {
        lines.push(
          `  <text x="${node.x + INNER_PADDING_X * 2}" y="${ty}" class="formula">    ${escapeXml(conv.fromUnit)} → ${escapeXml(conv.toUnit)}: ${escapeXml(conv.operation)}</text>`,
        );
        ty += FORMULA_LINE_HEIGHT;
      }
    }

    // Data provenance indicator
    if (node.dataSources.length > 0) {
      const categories = [
        ...new Set(node.dataSources.map((d) => d.category)),
      ].join(", ");
      lines.push(
        `  <text x="${node.x + node.width - INNER_PADDING_X}" y="${node.y + node.height - PROVENANCE_TAG_Y_OFFSET}" class="step-id" style="text-anchor:end; font-size:${CAPTION_SIZE}px;">[${categories}]</text>`,
      );
    }
  }

  // Provenance legend
  if (model.provenanceCategories.size > 0) {
    const legendY = model.height - LEGEND_HEIGHT + 10;
    lines.push(
      `  <rect x="${MARGIN}" y="${legendY}" width="${model.width - MARGIN * 2}" height="${LEGEND_HEIGHT - 10}" class="legend-box"/>`,
    );
    lines.push(
      `  <text x="${MARGIN + 10}" y="${legendY + 20}" class="legend-text" style="font-weight:bold;">Data Provenance:</text>`,
    );

    let legendX = MARGIN + 10;
    for (const category of [...model.provenanceCategories].sort()) {
      const color =
        (PROVENANCE_COLORS as Record<string, string>)[category] ?? "#666";
      lines.push(
        `  <rect x="${legendX}" y="${legendY + 30}" width="16" height="16" fill="${color}" stroke="#333"/>`,
      );
      lines.push(
        `  <text x="${legendX + 20}" y="${legendY + 42}" class="legend-text">${category}</text>`,
      );
      legendX += 20 + category.length * 7 + 40;
    }
  }

  lines.push(`</svg>`);

  return lines.join("\n");
}

// -----------------------------------------------------------------------------
// PNG generation
// -----------------------------------------------------------------------------

export function renderPNG(
  svgContent: string,
  outputPath: string,
  scale: number = 2,
): void {
  const tmpSvg = outputPath.replace(/\.png$/, ".tmp.svg");
  fs.writeFileSync(tmpSvg, svgContent);

  try {
    // Use `-density` alone to control output resolution instead of the
    // slower two-step `-density` + `-resize` pipeline. Rendering once at
    // the target resolution is significantly faster than rendering at a
    // lower density then upscaling with `-resize`. The `png:exclude-chunks=tIME`
    // define keeps repeated renders byte-identical (no modification-time chunk).
    const density = Math.round(96 * scale);
    execSync(
      `convert -density ${density} -background none -define png:exclude-chunks=tIME "${tmpSvg}" "${outputPath}"`,
      {
        stdio: "pipe",
      },
    );
  } finally {
    if (fs.existsSync(tmpSvg)) {
      fs.unlinkSync(tmpSvg);
    }
  }
}

// -----------------------------------------------------------------------------
// File output
// -----------------------------------------------------------------------------

export function writeSVG(svgContent: string, outputPath: string): void {
  fs.writeFileSync(outputPath, svgContent);
}

// -----------------------------------------------------------------------------
// Utility functions
// -----------------------------------------------------------------------------

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// -----------------------------------------------------------------------------
// High-level generation
// -----------------------------------------------------------------------------

export interface GenerateDiagramOptions {
  outputDir: string;
  baseName: string;
  generatePNG: boolean;
  pngScale: number;
}

export function generateDiagram(
  definition: WorkflowDefinition,
  options: GenerateDiagramOptions,
): {
  svgPath: string;
  pngPath?: string;
  validation: ReturnType<typeof validateWorkflow>;
} {
  const validation = validateWorkflow(definition);

  const model = buildDiagramModel(definition);
  const svgContent = renderSVG(model);

  const svgPath = path.join(options.outputDir, `${options.baseName}.svg`);
  fs.mkdirSync(options.outputDir, { recursive: true });
  writeSVG(svgContent, svgPath);

  let pngPath: string | undefined;
  if (options.generatePNG) {
    pngPath = path.join(options.outputDir, `${options.baseName}.png`);
    try {
      renderPNG(svgContent, pngPath, options.pngScale);
    } catch (error) {
      console.warn(`PNG generation failed for ${options.baseName}: ${error}`);
    }
  }

  return { svgPath, pngPath, validation };
}
