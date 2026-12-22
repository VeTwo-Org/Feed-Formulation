import { RequirementsProvider } from "./provider";
import type { NutrientRequirementInput, NutrientRequirementOutput } from "./types";
import { type TraceContext } from "../workflow/trace";
/**
 * Retrieve the nutrient requirements for an animal.
 *
 * Looks up the species, weight, and status in the authoritative Requirements
 * definitions and returns the complete available nutrient requirements. CP
 * and supported DE entries are converted to their output units; other source
 * values remain unchanged.
 *
 * @param input — species, status, and weightKg
 * @param provider — optional RequirementsProvider (defaults to built-in provider
 *   with all seven species from generated packages)
 * @returns NutrientRequirementOutput — success or structured error
 */
export declare function nutrientRequirement(input: NutrientRequirementInput, provider?: RequirementsProvider, traceContext?: TraceContext): NutrientRequirementOutput;
/**
 * Build a NutrientRequirementInput from an Animal Status Resolver success result.
 * Throws if the status result is an error or if required fields are missing.
 */
export declare function inputFromAnimalStatus(statusResult: {
    success: true;
    species: string;
    statusId: string;
    weightKg: number;
    [key: string]: unknown;
}): NutrientRequirementInput;
//# sourceMappingURL=resolver.d.ts.map