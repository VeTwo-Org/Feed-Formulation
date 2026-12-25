//==========================================================================================//
//  Educational — Public API                                                                //
//  Educational explanation metadata linked to canonical Workflow Definitions.              //
//  Canonical home: @vetwo/feed-workflow-learning                                           //
//==========================================================================================//

export type {
  EducationalWorkflow,
  EducationalStep,
  EducationalInput,
  EducationalFormula,
  EducationalDataSource,
  ExplanationLevel,
  GenerationResult,
} from "./schema";
export { HORSE_DFI_EDUCATIONAL } from "./horse-dfi";
export { ANIMAL_STATUS_EDUCATIONAL } from "./animal-status";
export { NUTRIENT_REQUIREMENTS_EDUCATIONAL } from "./nutrient-requirements";

//==========================================================================================//
//  Workflow → Educational Metadata Registry                                                //
//==========================================================================================//

import type { EducationalWorkflow } from "./schema";
import { HORSE_DFI_EDUCATIONAL } from "./horse-dfi";
import { ANIMAL_STATUS_EDUCATIONAL } from "./animal-status";
import { NUTRIENT_REQUIREMENTS_EDUCATIONAL } from "./nutrient-requirements";

const REGISTRY: Map<string, EducationalWorkflow> = new Map([
  ["HORSE_DFI", HORSE_DFI_EDUCATIONAL],
  ["ANIMAL_STATUS", ANIMAL_STATUS_EDUCATIONAL],
  ["NUTRIENT_REQUIREMENTS", NUTRIENT_REQUIREMENTS_EDUCATIONAL],
]);

export function getEducationalWorkflow(
  workflowId: string,
): EducationalWorkflow | undefined {
  return REGISTRY.get(workflowId);
}

export function listEducationalWorkflows(): string[] {
  return [...REGISTRY.keys()];
}

export function hasEducationalWorkflow(workflowId: string): boolean {
  return REGISTRY.has(workflowId);
}
