export declare const DESIGN_TOKENS: {
    readonly fontFamily: "sans-serif";
    readonly fontSize: {
        readonly title: 16;
        readonly subtitle: 12;
        readonly stepId: 10;
        readonly boxText: 11;
        readonly boxTextSmall: 10;
        readonly caption: 9;
        readonly label: 10;
        readonly legend: 11;
        readonly formula: 11;
    };
    readonly lineHeight: {
        readonly title: 20;
        readonly boxText: 15;
        readonly boxTextSmall: 13;
        readonly caption: 12;
        readonly formula: 16;
    };
    readonly color: {
        readonly text: "#000000";
        readonly textMuted: "#555555";
        readonly textStepId: "#666666";
        readonly textFormula: "#333333";
        readonly border: "#333333";
        readonly nodeInput: {
            readonly fill: "#e6f3ff";
            readonly stroke: "#0066cc";
        };
        readonly nodeProcessing: {
            readonly fill: "#e6f3ff";
            readonly stroke: "#0066cc";
        };
        readonly nodeLookup: {
            readonly fill: "#e6ffe6";
            readonly stroke: "#00aa00";
        };
        readonly nodeCalculation: {
            readonly fill: "#fff0e6";
            readonly stroke: "#ff6600";
        };
        readonly nodeValidation: {
            readonly fill: "#fff9e6";
            readonly stroke: "#ffaa00";
        };
        readonly nodeDecision: {
            readonly fill: "#fff9e6";
            readonly stroke: "#ffaa00";
        };
        readonly nodeOutput: {
            readonly fill: "#e6ffe6";
            readonly stroke: "#00aa00";
        };
        readonly nodeError: {
            readonly fill: "#ffe6e6";
            readonly stroke: "#cc0000";
        };
        readonly nodeTerminal: {
            readonly fill: "#e6ffe6";
            readonly stroke: "#00aa00";
        };
        readonly edgeSuccess: "#333333";
        readonly edgeFailure: "#cc0000";
        readonly inputLabel: "#0066cc";
        readonly outputLabel: "#00aa00";
        readonly legendBoxFill: "#f0f0f0";
        readonly legendBoxStroke: "#666666";
        readonly provenance: {
            readonly canonical: "#0066cc";
            readonly generated: "#00aa00";
            readonly runtime: "#ffaa00";
            readonly derived: "#cc00cc";
        };
    };
    readonly spacing: {
        readonly margin: 60;
        readonly nodeWidth: 220;
        readonly nodeMinHeight: 70;
        readonly nodePaddingX: 60;
        readonly nodePaddingY: 80;
        readonly levelHeight: 140;
        readonly sideBranchOffset: 260;
        readonly titleHeight: 40;
        readonly legendHeight: 100;
        readonly formulaLineHeight: 16;
        readonly arrowheadMarkerWidth: 10;
        readonly arrowheadMarkerHeight: 7;
        readonly arrowheadRefX: 9;
        readonly arrowheadRefY: 3.5;
    };
};
export declare function nodeTypeToCssClass(nodeType: DiagramGeneratorNodeType): string;
export declare function nodeTypeToStyle(nodeType: DiagramGeneratorNodeType): {
    fill: string;
    stroke: string;
};
export declare function generateSvgStyleBlock(): string;
export type DiagramGeneratorNodeType = "input" | "processing" | "lookup" | "calculation" | "validation" | "decision" | "output" | "error" | "terminal";
//# sourceMappingURL=design-tokens.d.ts.map