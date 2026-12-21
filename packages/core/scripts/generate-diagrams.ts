#!/usr/bin/env tsx
//==========================================================================================//
//  Diagram Generator CLI                                                                   //
//  Generates SVG (+ PNG via ImageMagick) diagrams for all canonical workflow definitions.  //
//  Follows the W3 diagram generator architecture.                                          //
//==========================================================================================//

import fs from "fs";
import path from "path";
import { ANIMAL_STATUS_WORKFLOW } from "../calc/workflow/definitions/animal-status";
import { NUTRIENT_REQUIREMENTS_WORKFLOW } from "../calc/workflow/definitions/nutrient-requirements";
import { HORSE_DFI_WORKFLOW } from "../calc/workflow/definitions/horse-dfi";
import { generateDiagram } from "./diagram-generator";

//==========================================================================================//
//  Configuration                                                                           //
//==========================================================================================//

const REPO_ROOT = path.resolve(import.meta.dirname, "..", "..", "..");
const OUTPUT_DIR = path.join(REPO_ROOT, "docs", "diagrams");
const PNG_SCALE = 2;

const DEFINITIONS: Array<{
  name: string;
  workflowId: string;
  definition: import("../calc/workflow/schema").WorkflowDefinition;
}> = [
  {
    name: "Animal Status Resolution",
    workflowId: "ANIMAL_STATUS",
    definition: ANIMAL_STATUS_WORKFLOW,
  },
  {
    name: "Nutrient Requirements Resolution",
    workflowId: "NUTRIENT_REQUIREMENTS",
    definition: NUTRIENT_REQUIREMENTS_WORKFLOW,
  },
  {
    name: "Horse Daily Feed Intake",
    workflowId: "HORSE_DFI",
    definition: HORSE_DFI_WORKFLOW,
  },
];

//==========================================================================================//
//  Main                                                                                    //
//==========================================================================================//

function main(): void {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  let allValid = true;
  const results: Array<{
    name: string;
    svgPath: string;
    pngPath?: string;
    valid: boolean;
  }> = [];

  for (const def of DEFINITIONS) {
    const { svgPath, pngPath, validation } = generateDiagram(def.definition, {
      outputDir: OUTPUT_DIR,
      baseName: def.workflowId,
      generatePNG: true,
      pngScale: PNG_SCALE,
    });

    const valid = validation.valid;
    allValid = allValid && valid;

    results.push({ name: def.name, svgPath, pngPath, valid });

    console.log(
      `Generated: ${def.workflowId} (${def.name})` +
        ` | valid=${valid}` +
        ` | svg=${path.relative(REPO_ROOT, svgPath)}` +
        (pngPath ? ` | png=${path.relative(REPO_ROOT, pngPath)}` : ""),
    );

    if (!valid) {
      console.error(`  Validation errors:`);
      for (const err of validation.errors) {
        console.error(`    - [${err.code}] ${err.message}`);
      }
    }
  }

  console.log(`\nOutput directory: ${path.relative(REPO_ROOT, OUTPUT_DIR)}`);
  console.log(`Total diagrams: ${results.length}`);
  console.log(`All valid: ${allValid}`);

  if (!allValid) {
    process.exit(1);
  }
}

main();
