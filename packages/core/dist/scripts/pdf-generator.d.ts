export interface GeneratePdfOptions {
    workflowId: string;
    level?: "overview" | "standard" | "deep-dive";
    outputPath: string;
    includeTrace?: boolean;
}
export declare function generatePdf(options: GeneratePdfOptions): Promise<void>;
//# sourceMappingURL=pdf-generator.d.ts.map