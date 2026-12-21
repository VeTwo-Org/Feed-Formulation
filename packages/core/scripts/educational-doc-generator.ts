#!/usr/bin/env tsx
//==========================================================================================//
//  Educational Documentation Generator                                                     //
//  Converts canonical Workflow Definitions (W2) + educational explanation metadata         //
//  into structured Markdown educational documents.                                         //
//  Reuses the W3 shared design system conventions.                                         //
//==========================================================================================//

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { ANIMAL_STATUS_WORKFLOW } from "../calc/workflow/definitions/animal-status";
import { NUTRIENT_REQUIREMENTS_WORKFLOW } from "../calc/workflow/definitions/nutrient-requirements";
import { HORSE_DFI_WORKFLOW } from "../calc/workflow/definitions/horse-dfi";
import {
  getEducationalWorkflow,
  listEducationalWorkflows,
  hasEducationalWorkflow,
  type EducationalWorkflow,
  type ExplanationLevel,
} from "../calc/workflow/educational";
import { validateWorkflow } from "../calc/workflow/validator";

//==========================================================================================//
//  Configuration                                                                           //
//==========================================================================================//

const REPO_ROOT = path.resolve(import.meta.dirname, "..", "..", "..");
const OUTPUT_DIR = path.join(REPO_ROOT, "docs", "educational");

const CANONICAL_DEFINITIONS: Array<{
  workflowId: string;
  name: string;
  definition: typeof ANIMAL_STATUS_WORKFLOW;
}> = [
  {
    workflowId: "ANIMAL_STATUS",
    name: "Animal Status Resolution",
    definition: ANIMAL_STATUS_WORKFLOW,
  },
  {
    workflowId: "NUTRIENT_REQUIREMENTS",
    name: "Nutrient Requirements Resolution",
    definition: NUTRIENT_REQUIREMENTS_WORKFLOW,
  },
  {
    workflowId: "HORSE_DFI",
    name: "Horse Daily Feed Intake",
    definition: HORSE_DFI_WORKFLOW,
  },
];

const EXPLANATION_LEVELS: ExplanationLevel[] = [
  "overview",
  "standard",
  "deep-dive",
];

//==========================================================================================//
//  Markdown Helpers                                                                        //
//==========================================================================================//

function heading(level: number, text: string): string {
  return `${"#".repeat(level)} ${text}\n`;
}

function bold(text: string): string {
  return `**${text}**`;
}

function code(text: string): string {
  return `\`${text}\``;
}

function bullet(text: string): string {
  return `- ${text}\n`;
}

function numbered(index: number, text: string): string {
  return `${index}. ${text}\n`;
}

function hline(): string {
  return "\n---\n";
}

//==========================================================================================//
//  Content Integrity Validation                                                            //
//==========================================================================================//

interface IntegrityIssue {
  type: "warning" | "error";
  message: string;
}

function validateEducationalAgainstCanonical(
  educational: EducationalWorkflow,
  canonical: typeof ANIMAL_STATUS_WORKFLOW,
): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];

  // Workflow ID must match
  if (educational.workflowId !== canonical.workflowId) {
    issues.push({
      type: "error",
      message: `Workflow ID mismatch: educational="${educational.workflowId}" canonical="${canonical.workflowId}"`,
    });
  }

  // Canonical step IDs
  const canonicalStepIds = new Set(canonical.steps.map((s) => s.stepId));
  const educationalStepIds = new Set(educational.steps.map((s) => s.stepId));

  // Check for missing steps in educational
  for (const stepId of canonicalStepIds) {
    if (!educationalStepIds.has(stepId)) {
      issues.push({
        type: "error",
        message: `Missing educational explanation for canonical step: ${stepId}`,
      });
    }
  }

  // Check for extra steps in educational not in canonical
  for (const stepId of educationalStepIds) {
    if (!canonicalStepIds.has(stepId)) {
      issues.push({
        type: "error",
        message: `Educational step not in canonical definition: ${stepId}`,
      });
    }
  }

  // Check execution order agreement
  const canonicalOrders = new Map(
    canonical.steps.map((s) => [s.stepId, s.order]),
  );
  const educationalOrders = new Map(
    educational.steps.map((s) => [s.stepId, s.stepNumber]),
  );
  for (const [stepId, order] of canonicalOrders) {
    const eduOrder = educationalOrders.get(stepId);
    if (eduOrder !== undefined && eduOrder !== order) {
      issues.push({
        type: "error",
        message: `Execution order mismatch for ${stepId}: canonical=${order} educational=${eduOrder}`,
      });
    }
  }

  // Check formula metadata agreement
  for (const eduStep of educational.steps) {
    const canonStep = canonical.steps.find((s) => s.stepId === eduStep.stepId);
    if (!canonStep) continue;
    const formula = eduStep.formula;
    if (!formula) continue;
    const canonFormula = canonStep.formulas.find(
      (f) => f.formulaId === formula.formulaId,
    );
    if (!canonFormula) {
      issues.push({
        type: "warning",
        message: `Formula ${formula.formulaId} in educational step ${eduStep.stepId} not found in canonical definition`,
      });
    } else if (formula.expression !== canonFormula.expression) {
      issues.push({
        type: "warning",
        message: `Formula expression mismatch for ${formula.formulaId} in step ${eduStep.stepId}`,
      });
    }
  }

  return issues;
}

//==========================================================================================//
//  Markdown Generation                                                                     //
//==========================================================================================//

function generateWorkflowDocument(
  educational: EducationalWorkflow,
  canonical: typeof ANIMAL_STATUS_WORKFLOW,
  level: ExplanationLevel,
): string {
  const lines: string[] = [];

  // Title
  lines.push(heading(1, educational.title));
  lines.push(
    `**Workflow ID:** ${code(educational.workflowId)}  |  **Domain:** ${educational.domain}  |  **Level:** ${level}\n`,
  );

  if (educational.diagramReference) {
    lines.push(
      `**Diagram:** [${educational.workflowId} workflow diagram](${educational.diagramReference})\n`,
    );
  }

  lines.push(hline());

  // Introduction
  lines.push(heading(2, "Introduction"));
  lines.push(`${educational.introduction}\n`);

  // Learning Objectives
  lines.push(heading(2, "Learning Objectives"));
  for (const obj of educational.learningObjectives) {
    lines.push(bullet(obj));
  }
  lines.push("");

  // Prerequisites
  lines.push(heading(2, "Prerequisites"));
  for (const prereq of educational.prerequisites) {
    lines.push(bullet(prereq));
  }
  lines.push("");

  // Workflow Overview
  lines.push(heading(2, "Workflow Overview"));
  lines.push(`${educational.overview}\n`);

  if (level !== "overview") {
    lines.push("### Steps at a Glance");
    for (const step of educational.steps) {
      lines.push(
        `**Step ${step.stepNumber} (${code(step.stepId)}):** ${step.title}\n`,
      );
    }
    lines.push("");
  }

  // Required Inputs (workflow level)
  if (level !== "overview") {
    lines.push(heading(2, "Workflow Inputs"));
    lines.push(
      "The following inputs are accepted at the workflow entry point:\n",
    );
    // Gather inputs from step 01 (entry point)
    const entryStep = canonical.steps.find((s) => s.order === 1);
    if (entryStep) {
      for (const input of entryStep.inputs) {
        lines.push(
          `- ${code(input.inputId)} — ${input.name} (${input.dataType}` +
            (input.unit ? `, unit: ${input.unit}` : "") +
            `, required: ${input.required}) — ${input.description}\n`,
        );
      }
    }
    lines.push("");
  }

  // Step-by-step explanation
  lines.push(heading(2, "Step-by-Step Explanation"));

  for (const step of educational.steps) {
    lines.push(heading(3, `Step ${step.stepNumber}: ${step.title}`));
    lines.push(`**Step ID:** ${code(step.stepId)}\n`);

    // Purpose
    lines.push(`**Purpose:** ${step.purpose}`);

    if (level !== "overview" && step.whyNecessary) {
      lines.push(`\n**Why this step is necessary:** ${step.whyNecessary}`);
    }

    // Learning objective
    if (step.learningObjective) {
      lines.push(`\n**Learning objective:** ${step.learningObjective}`);
    }

    // Inputs
    if (step.inputs.length > 0) {
      lines.push("\n### Inputs");
      for (const input of step.inputs) {
        lines.push(`#### ${input.name} (${code(input.inputId)})`);
        lines.push(`- **Meaning:** ${input.meaning}`);
        lines.push(`- **Type:** ${code(input.expectedType)}`);
        if (input.unit) {
          lines.push(`- **Unit:** ${code(input.unit)}`);
        }
        lines.push(`- **Required:** ${input.required}`);
        lines.push(`- **Source:** ${input.source}`);
        lines.push(`- **Usage:** ${input.usage}`);
        if (input.validation) {
          lines.push(`- **Validation:** ${input.validation}`);
        }
        lines.push(
          `- **Origin:** ${step.inputOrigins[step.inputs.indexOf(input)] || "not specified"}`,
        );
        lines.push("");
      }
    }

    // Logical explanation
    lines.push("### How It Works");
    lines.push(`${step.logicalExplanation}\n`);

    // Data source / provenance
    if (step.dataSource && level !== "overview") {
      lines.push("### Data Source");
      lines.push(
        `- **Category:** ${step.dataSource.category}\n` +
          `- **Source:** ${step.dataSource.sourceName}` +
          (step.dataSource.sourcePath
            ? ` (${code(step.dataSource.sourcePath)})`
            : "") +
          "\n" +
          (step.dataSource.lookupKey
            ? `- **Lookup key:** ${code(step.dataSource.lookupKey)}\n`
            : "") +
          (step.dataSource.recordId
            ? `- **Record:** ${code(step.dataSource.recordId)}\n`
            : "") +
          `- **Description:** ${step.dataSource.description}\n`,
      );
      if (step.retrievalExplanation && level === "deep-dive") {
        lines.push(`\n**Retrieval process:** ${step.retrievalExplanation}\n`);
      }
    }

    // Formula
    if (step.formula && level !== "overview") {
      lines.push("### Formula");
      lines.push(`- **Name:** ${step.formula.name}`);
      lines.push(`- **Purpose:** ${step.formula.purpose}`);
      lines.push(
        `- **General expression:** ${code(step.formula.expression)}\n`,
      );

      if (step.formula.symbols.length > 0) {
        lines.push("**Symbol definitions:**");
        for (const symbol of step.formula.symbols) {
          lines.push(
            `- ${code(symbol.name)}: ${symbol.meaning}` +
              (symbol.unit ? ` (unit: ${code(symbol.unit)})` : "") +
              "\n",
          );
        }
        lines.push("");
      }

      if (level === "deep-dive" && step.formula.inputValues.length > 0) {
        lines.push("**Input values:**");
        for (const val of step.formula.inputValues) {
          lines.push(
            `- ${code(val.symbol)} = ${code(val.value)} (source: ${val.source})\n`,
          );
        }
      }

      if (step.formula.substitution) {
        lines.push("**Substitution:**");
        lines.push("```");
        lines.push(step.formula.substitution);
        lines.push("```\n");
      }

      if (
        level === "deep-dive" &&
        step.formula.intermediateResults.length > 0
      ) {
        lines.push("**Intermediate calculations:**");
        for (const intermediate of step.formula.intermediateResults) {
          lines.push(
            `- ${intermediate.step}: ${intermediate.expression} = ${code(intermediate.result)}` +
              (intermediate.unit ? ` ${code(intermediate.unit)}` : "") +
              "\n",
          );
        }
        lines.push("");
      }

      lines.push(
        `**Final result:** ${code(step.formula.finalResult)}` +
          (step.formula.finalUnit ? ` ${code(step.formula.finalUnit)}` : "") +
          "\n",
      );
      lines.push(`**Interpretation:** ${step.formula.interpretation}\n`);

      if (step.formula.precision) {
        lines.push(`**Precision:** ${step.formula.precision}\n`);
      }
      if (step.formula.ranges && step.formula.ranges.length > 0) {
        lines.push(`**Ranges:** ${step.formula.ranges.join(", ")}\n`);
      }
    }

    // Output interpretation
    if (step.outputInterpretation) {
      lines.push("### Output");
      lines.push(`${step.outputInterpretation}\n`);
    }

    // Validation rules
    if (step.validationRules.length > 0) {
      lines.push("### Validation Rules");
      for (const rule of step.validationRules) {
        lines.push(bullet(rule));
      }
      lines.push("");
    }

    // Failure conditions
    if (step.failureConditions.length > 0) {
      lines.push("### Failure Conditions");
      for (const condition of step.failureConditions) {
        lines.push(bullet(condition));
      }
      lines.push("");
    }

    // Common mistakes
    if (
      step.commonMistakes &&
      step.commonMistakes.length > 0 &&
      level !== "overview"
    ) {
      lines.push("### Common Mistakes");
      for (const mistake of step.commonMistakes) {
        lines.push(bullet(mistake));
      }
      lines.push("");
    }

    // Relationship with next step
    if (step.relationshipWithNextStep) {
      lines.push(`**Next step:** ${step.relationshipWithNextStep}\n`);
    }

    // Completeness warning
    if (step.completeness === "incomplete" && step.missingFields) {
      lines.push(
        `> **Note:** This explanation is incomplete. Missing fields: ${step.missingFields.join(", ")}.\n`,
      );
    }

    lines.push(hline());
  }

  // Data sources and provenance
  if (level === "deep-dive") {
    lines.push(heading(2, "Data Sources and Provenance"));
    const categories = new Set<string>();
    for (const step of educational.steps) {
      if (step.dataSource) {
        categories.add(step.dataSource.category);
      }
    }
    for (const category of [...categories].sort()) {
      lines.push(`- **${category}**: steps using ${category} data sources`);
    }
    lines.push("");
  }

  // Summary
  lines.push(heading(2, "Summary"));
  lines.push(`${educational.summary}\n`);

  // Glossary
  if (educational.glossary.length > 0) {
    lines.push(heading(2, "Glossary"));
    for (const entry of educational.glossary) {
      lines.push(`- ${bold(entry.term)}: ${entry.definition}`);
    }
    lines.push("");
  }

  // Related workflows
  if (educational.relatedWorkflows.length > 0) {
    lines.push(heading(2, "Related Workflows"));
    for (const wf of educational.relatedWorkflows) {
      lines.push(bullet(`${code(wf)}`));
    }
    lines.push("");
  }

  // References
  if (educational.references.length > 0) {
    lines.push(heading(2, "References"));
    for (const ref of educational.references) {
      lines.push(bullet(ref));
    }
    lines.push("");
  }

  return lines.join("\n");
}

//==========================================================================================//
//  High-level generation                                                                   //
//==========================================================================================//

export interface GenerateEducationalDocOptions {
  workflowId: string;
  level: ExplanationLevel;
  outputDir: string;
}

export function generateEducationalDocument(
  workflowId: string,
  level: ExplanationLevel,
  outputDir: string,
): {
  document: string;
  outputPath: string;
  workflowId: string;
  level: ExplanationLevel;
  integrityIssues: IntegrityIssue[];
  completeness: "complete" | "incomplete";
  missingFields: string[];
} {
  const educational = getEducationalWorkflow(workflowId);
  if (!educational) {
    throw new Error(
      `No educational metadata found for workflow: ${workflowId}`,
    );
  }

  const canonicalEntry = CANONICAL_DEFINITIONS.find(
    (d) => d.workflowId === workflowId,
  );
  if (!canonicalEntry) {
    throw new Error(
      `No canonical definition found for workflow: ${workflowId}`,
    );
  }

  // Validate canonical definition
  const canonicalValidation = validateWorkflow(canonicalEntry.definition);
  if (!canonicalValidation.valid) {
    throw new Error(
      `Canonical definition for ${workflowId} failed validation: ${JSON.stringify(canonicalValidation.errors)}`,
    );
  }

  // Cross-reference integrity
  const integrityIssues = validateEducationalAgainstCanonical(
    educational,
    canonicalEntry.definition,
  );

  const document = generateWorkflowDocument(
    educational,
    canonicalEntry.definition,
    level,
  );

  const outputPath = path.join(outputDir, `${workflowId}-${level}.md`);
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(outputPath, document);

  return {
    document,
    outputPath,
    workflowId,
    level,
    integrityIssues,
    completeness: educational.completeness,
    missingFields: educational.missingFields ?? [],
  };
}

export interface GenerateAllOptions {
  outputDir: string;
  levels: ExplanationLevel[];
}

export function generateAllDocuments(options: GenerateAllOptions): Array<{
  workflowId: string;
  level: ExplanationLevel;
  outputPath: string;
  integrityIssues: IntegrityIssue[];
  completeness: "complete" | "incomplete";
  missingFields: string[];
}> {
  const results: Array<{
    workflowId: string;
    level: ExplanationLevel;
    outputPath: string;
    integrityIssues: IntegrityIssue[];
    completeness: "complete" | "incomplete";
    missingFields: string[];
  }> = [];

  const workflowIds = listEducationalWorkflows();

  for (const workflowId of workflowIds) {
    if (!hasEducationalWorkflow(workflowId)) continue;

    for (const level of options.levels) {
      const result = generateEducationalDocument(
        workflowId,
        level,
        options.outputDir,
      );
      results.push({
        workflowId,
        level,
        outputPath: result.outputPath,
        integrityIssues: result.integrityIssues,
        completeness: result.completeness,
        missingFields: result.missingFields,
      });
    }
  }

  return results;
}

//==========================================================================================//
//  CLI                                                                                     //
//==========================================================================================//

function main(): void {
  const args = process.argv.slice(2);
  const workflowIdArg = args
    .find((a) => a.startsWith("--workflow="))
    ?.split("=")[1];
  const levelArg =
    (args
      .find((a) => a.startsWith("--level="))
      ?.split("=")[1] as ExplanationLevel) ?? "standard";
  const outputDirArg =
    args.find((a) => a.startsWith("--output="))?.split("=")[1] ?? OUTPUT_DIR;

  if (workflowIdArg) {
    if (!hasEducationalWorkflow(workflowIdArg)) {
      console.error(`Unknown workflow ID: ${workflowIdArg}`);
      console.error(`Available: ${listEducationalWorkflows().join(", ")}`);
      process.exit(1);
    }
    if (!EXPLANATION_LEVELS.includes(levelArg)) {
      console.error(
        `Unknown level: ${levelArg}. Available: ${EXPLANATION_LEVELS.join(", ")}`,
      );
      process.exit(1);
    }

    const result = generateEducationalDocument(
      workflowIdArg,
      levelArg,
      outputDirArg,
    );
    console.log(`Generated: ${workflowIdArg} (${levelArg})`);
    console.log(`  Output: ${path.relative(REPO_ROOT, result.outputPath)}`);
    console.log(`  Completeness: ${result.completeness}`);
    if (result.integrityIssues.length > 0) {
      console.log(`  Integrity issues: ${result.integrityIssues.length}`);
      for (const issue of result.integrityIssues) {
        console.log(`    [${issue.type}] ${issue.message}`);
      }
    }
    if (result.missingFields.length > 0) {
      console.log(`  Missing fields: ${result.missingFields.join(", ")}`);
    }
  } else {
    const results = generateAllDocuments({
      outputDir: outputDirArg,
      levels: EXPLANATION_LEVELS,
    });
    console.log(
      `Generated ${results.length} educational documents in ${path.relative(REPO_ROOT, outputDirArg)}`,
    );
    for (const result of results) {
      console.log(
        `  ${result.workflowId} (${result.level}): ${result.completeness}`,
      );
      if (result.integrityIssues.length > 0) {
        for (const issue of result.integrityIssues) {
          console.log(`    [${issue.type}] ${issue.message}`);
        }
      }
    }
  }
}

// Only run the CLI when this module is executed directly, not when imported
// by tests (which call generateAllDocuments/generateEducationalDocument with
// their own output directories).
const isDirectRun =
  typeof process !== "undefined" &&
  process.argv[1] !== undefined &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isDirectRun) {
  main();
}
