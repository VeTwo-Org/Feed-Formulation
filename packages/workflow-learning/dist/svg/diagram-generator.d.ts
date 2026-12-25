import { type DataProvenance, type FormulaMetadata, type OperationType, type StepInput, type StepOutput, type WorkflowDefinition } from "../schema";
import { validateWorkflow } from "../validation/validator";
import { type DiagramGeneratorNodeType } from "./design-tokens";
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
    formulas: Array<{
        stepId: string;
        formula: FormulaMetadata;
    }>;
    provenanceCategories: Set<string>;
    width: number;
    height: number;
}
export declare function buildDiagramModel(definition: WorkflowDefinition): DiagramModel;
export declare function renderSVG(model: DiagramModel): string;
export declare function renderPNG(svgContent: string, outputPath: string, scale?: number): void;
export declare function writeSVG(svgContent: string, outputPath: string): void;
export interface GenerateDiagramOptions {
    outputDir: string;
    baseName: string;
    generatePNG: boolean;
    pngScale: number;
}
export declare function generateDiagram(definition: WorkflowDefinition, options: GenerateDiagramOptions): {
    svgPath: string;
    pngPath?: string;
    validation: ReturnType<typeof validateWorkflow>;
};
//# sourceMappingURL=diagram-generator.d.ts.map