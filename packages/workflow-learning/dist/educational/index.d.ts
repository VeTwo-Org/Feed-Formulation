export type {
  EducationalWorkflow,
  EducationalStep,
  EducationalInput,
  EducationalFormula,
  EducationalDataSource,
  ExplanationLevel,
  GenerationResult,
} from './schema';
export { HORSE_DFI_EDUCATIONAL } from './horse-dfi';
export { ANIMAL_STATUS_EDUCATIONAL } from './animal-status';
export { NUTRIENT_REQUIREMENTS_EDUCATIONAL } from './nutrient-requirements';
import type { EducationalWorkflow } from './schema';
export declare function getEducationalWorkflow(workflowId: string): EducationalWorkflow | undefined;
export declare function listEducationalWorkflows(): string[];
export declare function hasEducationalWorkflow(workflowId: string): boolean;
//# sourceMappingURL=index.d.ts.map
