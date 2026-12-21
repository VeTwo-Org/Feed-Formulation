//==========================================================================================//
//  Design Tokens — Shared Visual Design System                                             //
//  Single source of truth for colors, typography, spacing, and node dimensions used by     //
//  all workflow diagram generators. Prevents independent, inconsistent styling.            //
//==========================================================================================//

// -----------------------------------------------------------------------------
// Color palette (semantic)
// -----------------------------------------------------------------------------

export const DESIGN_TOKENS = {
  // Typography
  fontFamily: "sans-serif",
  fontSize: {
    title: 16,
    subtitle: 12,
    stepId: 10,
    boxText: 11,
    boxTextSmall: 10,
    caption: 9,
    label: 10,
    legend: 11,
    formula: 11,
  },
  lineHeight: {
    title: 20,
    boxText: 15,
    boxTextSmall: 13,
    caption: 12,
    formula: 16,
  },
  color: {
    text: "#000000",
    textMuted: "#555555",
    textStepId: "#666666",
    textFormula: "#333333",
    border: "#333333",

    // Node fills / strokes by type
    nodeInput: { fill: "#e6f3ff", stroke: "#0066cc" },
    nodeProcessing: { fill: "#e6f3ff", stroke: "#0066cc" },
    nodeLookup: { fill: "#e6ffe6", stroke: "#00aa00" },
    nodeCalculation: { fill: "#fff0e6", stroke: "#ff6600" },
    nodeValidation: { fill: "#fff9e6", stroke: "#ffaa00" },
    nodeDecision: { fill: "#fff9e6", stroke: "#ffaa00" },
    nodeOutput: { fill: "#e6ffe6", stroke: "#00aa00" },
    nodeError: { fill: "#ffe6e6", stroke: "#cc0000" },
    nodeTerminal: { fill: "#e6ffe6", stroke: "#00aa00" },

    // Edges
    edgeSuccess: "#333333",
    edgeFailure: "#cc0000",

    // Input/output labels
    inputLabel: "#0066cc",
    outputLabel: "#00aa00",

    // Legend
    legendBoxFill: "#f0f0f0",
    legendBoxStroke: "#666666",

    // Provenance category swatches
    provenance: {
      canonical: "#0066cc",
      generated: "#00aa00",
      runtime: "#ffaa00",
      derived: "#cc00cc",
    },
  },

  // Spacing / dimensions
  spacing: {
    margin: 60,
    nodeWidth: 220,
    nodeMinHeight: 70,
    nodePaddingX: 60,
    nodePaddingY: 80,
    levelHeight: 140,
    sideBranchOffset: 260,
    titleHeight: 40,
    legendHeight: 100,
    formulaLineHeight: 16,
    arrowheadMarkerWidth: 10,
    arrowheadMarkerHeight: 7,
    arrowheadRefX: 9,
    arrowheadRefY: 3.5,
  },
} as const;

// -----------------------------------------------------------------------------
// Node type → CSS class mapping (centralized, shared)
// -----------------------------------------------------------------------------

export function nodeTypeToCssClass(nodeType: DiagramGeneratorNodeType): string {
  switch (nodeType) {
    case "error":
      return "error";
    case "lookup":
      return "lookup";
    case "calculation":
      return "calculation";
    case "validation":
    case "decision":
      return "validation";
    case "terminal":
    case "output":
      return "terminal";
    default:
      return "box";
  }
}

// -----------------------------------------------------------------------------
// Node type → style (fill/stroke)
// -----------------------------------------------------------------------------

export function nodeTypeToStyle(nodeType: DiagramGeneratorNodeType): {
  fill: string;
  stroke: string;
} {
  const map: Record<string, { fill: string; stroke: string }> = {
    input: DESIGN_TOKENS.color.nodeInput,
    processing: DESIGN_TOKENS.color.nodeProcessing,
    lookup: DESIGN_TOKENS.color.nodeLookup,
    calculation: DESIGN_TOKENS.color.nodeCalculation,
    validation: DESIGN_TOKENS.color.nodeValidation,
    decision: DESIGN_TOKENS.color.nodeDecision,
    output: DESIGN_TOKENS.color.nodeOutput,
    error: DESIGN_TOKENS.color.nodeError,
    terminal: DESIGN_TOKENS.color.nodeTerminal,
  };
  return map[nodeType] ?? DESIGN_TOKENS.color.nodeProcessing;
}

// -----------------------------------------------------------------------------
// SVG style block generation (shared)
// -----------------------------------------------------------------------------

export function generateSvgStyleBlock(): string {
  const t = DESIGN_TOKENS;
  const c = t.color;
  const s = t.spacing;
  const f = t.fontSize;
  return `
    <style>
      .box { fill: ${c.nodeInput.fill}; stroke: ${c.nodeInput.stroke}; stroke-width: 2; rx: 6; ry: 6; }
      .lookup { fill: ${c.nodeLookup.fill}; stroke: ${c.nodeLookup.stroke}; stroke-width: 2; rx: 6; ry: 6; }
      .calculation { fill: ${c.nodeCalculation.fill}; stroke: ${c.nodeCalculation.stroke}; stroke-width: 2; rx: 6; ry: 6; }
      .validation { fill: ${c.nodeValidation.fill}; stroke: ${c.nodeValidation.stroke}; stroke-width: 2; rx: 6; ry: 6; }
      .decision { fill: ${c.nodeDecision.fill}; stroke: ${c.nodeDecision.stroke}; stroke-width: 2; rx: 6; ry: 6; }
      .terminal { fill: ${c.nodeTerminal.fill}; stroke: ${c.nodeTerminal.stroke}; stroke-width: 2; rx: 6; ry: 6; }
      .error { fill: ${c.nodeError.fill}; stroke: ${c.nodeError.stroke}; stroke-width: 2; rx: 6; ry: 6; }
      .box-text { fill: ${c.text}; text-anchor: middle; dominant-baseline: middle; pointer-events: none; font-family: ${t.fontFamily}; }
      .line { stroke: ${c.edgeSuccess}; stroke-width: 2; fill: none; marker-end: url(#arrowhead); }
      .line-failure { stroke: ${c.edgeFailure}; stroke-width: 2; fill: none; marker-end: url(#arrowhead); }
      .label { fill: ${c.text}; font-size: ${f.label}px; text-anchor: middle; dominant-baseline: central; font-family: ${t.fontFamily}; }
      .title { fill: ${c.text}; font-size: ${f.title}px; font-weight: bold; text-anchor: middle; font-family: ${t.fontFamily}; }
      .subtitle { fill: ${c.textMuted}; font-size: ${f.subtitle}px; text-anchor: middle; font-family: ${t.fontFamily}; }
      .step-id { fill: ${c.textStepId}; font-size: ${f.stepId}px; font-weight: bold; text-anchor: start; font-family: ${t.fontFamily}; }
      .formula { fill: ${c.textFormula}; font-size: ${f.formula}px; font-family: monospace; text-anchor: start; }
      .legend-box { fill: ${c.legendBoxFill}; stroke: ${c.legendBoxStroke}; stroke-width: 1; rx: 4; ry: 4; }
      .legend-text { fill: ${c.text}; font-size: ${f.legend}px; font-family: ${t.fontFamily}; }
    </style>
  `;
}

// -----------------------------------------------------------------------------
// Types (local, not exported from workflow schema)
// -----------------------------------------------------------------------------

export type DiagramGeneratorNodeType =
  | "input"
  | "processing"
  | "lookup"
  | "calculation"
  | "validation"
  | "decision"
  | "output"
  | "error"
  | "terminal";
