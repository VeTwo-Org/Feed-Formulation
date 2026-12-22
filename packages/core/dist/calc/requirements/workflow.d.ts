import { type AnimalStatusInput, type AnimalStatusResultSuccess } from "../animal-status/index";
import type { RequirementsProvider } from "./provider";
import type { NutrientRequirementEntry, RequirementsSource } from "./types";
import { type TraceContext } from "../workflow/trace";
/** Successful end-to-end workflow result. */
export interface NutrientWorkflowSuccess {
    readonly ok: true;
    readonly stage: "complete";
    readonly species: string;
    readonly status: string;
    readonly weightKg: number | undefined;
    readonly requirements: ReadonlyMap<string, NutrientRequirementEntry>;
    readonly source: RequirementsSource;
    readonly warnings: ReadonlyArray<string>;
    readonly animalStatus: AnimalStatusResultSuccess;
}
/** Failed end-to-end workflow result. */
export interface NutrientWorkflowError {
    readonly ok: false;
    readonly stage: "animalStatus" | "nutrientRequirements";
    readonly code: string;
    readonly message: string;
    readonly details: Record<string, unknown>;
}
/** End-to-end workflow output — success or structured error. */
export type ResolveNutrientRequirementsOutput = NutrientWorkflowSuccess | NutrientWorkflowError;
/**
 * Resolve nutritional requirements for an animal through the complete workflow:
 *
 *   Animal Input → Animal Status Resolver → Nutrient Requirement Resolver
 *
 * 1. Validates animal input via the Animal Status Resolver's shared input schema.
 * 2. Resolves the species-specific status using the registered species resolver.
 * 3. Passes the resolved species, status, and weight to nutrientRequirement().
 * 4. Returns the validated, unit-aware nutritional requirement result.
 *
 * If Animal Status resolution fails, the nutrient requirements stage is not
 * called and the error is returned with stage "animalStatus".
 * If Nutrient Requirements lookup fails, the error is returned with
 * stage "nutrientRequirements".
 *
 * @param input — AnimalStatusInput (species, season, weightKg, plus species-specific params)
 * @param provider — optional custom RequirementsProvider (defaults to built-in provider)
 * @returns ResolveNutrientRequirementsOutput — success or structured error with stage info
 */
export declare function resolveNutrientRequirements(input: AnimalStatusInput, provider?: RequirementsProvider, traceContext?: TraceContext): ResolveNutrientRequirementsOutput;
//# sourceMappingURL=workflow.d.ts.map