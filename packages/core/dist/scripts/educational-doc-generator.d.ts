#!/usr/bin/env tsx
import { type ExplanationLevel } from "../calc/workflow/educational";
interface IntegrityIssue {
    type: "warning" | "error";
    message: string;
}
export interface GenerateEducationalDocOptions {
    workflowId: string;
    level: ExplanationLevel;
    outputDir: string;
}
export declare function generateEducationalDocument(workflowId: string, level: ExplanationLevel, outputDir: string): {
    document: string;
    outputPath: string;
    workflowId: string;
    level: ExplanationLevel;
    integrityIssues: IntegrityIssue[];
    completeness: "complete" | "incomplete";
    missingFields: string[];
};
export interface GenerateAllOptions {
    outputDir: string;
    levels: ExplanationLevel[];
}
export declare function generateAllDocuments(options: GenerateAllOptions): Array<{
    workflowId: string;
    level: ExplanationLevel;
    outputPath: string;
    integrityIssues: IntegrityIssue[];
    completeness: "complete" | "incomplete";
    missingFields: string[];
}>;
export {};
//# sourceMappingURL=educational-doc-generator.d.ts.map