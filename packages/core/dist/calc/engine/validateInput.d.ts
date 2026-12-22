import type { DietFormulationInput } from "../types/Solver.types";
/**
 * Validates user input using the canonical Zod schema.
 *
 * Throws a readable Error containing all validation issues if the
 * supplied input is invalid.
 *
 * This function is shared by both:
 *  - forceCalculateDietLP()
 *  - softCalculateDietLP()
 */
export declare function validateDietInput(input: unknown): DietFormulationInput;
//# sourceMappingURL=validateInput.d.ts.map