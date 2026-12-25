import { type PublishingModel } from "../publishing/publishing-model";
import type { WorkflowId } from "../schema";
export interface GeneratePdfOptions {
    workflowId: WorkflowId;
    level?: "overview" | "standard" | "deep-dive";
    outputPath: string;
    includeTrace?: boolean;
    /** Font directory containing NotoSans-{Regular,Bold,Italic,BoldItalic}.ttf. */
    fontDir?: string;
    /** Override the base publishing model (optional; defaults to building from workflowId). */
    model?: PublishingModel;
}
/**
 * Generate a PDF study guide from the publishing model. Definition-only
 * publishing is supported (omit `model` and pass `workflowId`); include
 * runtime-trace documents by passing a model with a trace and `includeTrace`.
 */
export declare function generatePdf(options: GeneratePdfOptions): Promise<void>;
//# sourceMappingURL=pdf-generator.d.ts.map