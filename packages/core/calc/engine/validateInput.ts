// import type { DietFormulationInput } from "../forceDynamicFormulation";
import type { DietFormulationInput } from "../types/Solver.types";
import { DietInputSchema } from "../validation/schema/dietInput.schema";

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
export function validateDietInput(input: unknown): DietFormulationInput {
  const result = DietInputSchema.safeParse(input);

  if (!result.success) {
    const message = result.error.issues
      .map((issue) => {
        const path = issue.path.length > 0 ? issue.path.join(".") : "input";

        return `${path}: ${issue.message}`;
      })
      .join("\n");

    throw new Error(message);
  }

  return result.data;
}
