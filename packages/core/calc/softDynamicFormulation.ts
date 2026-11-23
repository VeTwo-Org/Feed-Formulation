// import { DietFormulationInput, DietFormulationResult} from "./forceDynamicFormulation";
import { formulate } from "./main";
import type {
  DietFormulationInput,
  DietFormulationResult,
} from "./types/Solver.types";

export async function softCalculateDietLP(
  input: DietFormulationInput,
): Promise<DietFormulationResult> {
  return formulate(input, {
    mode: "soft",
  });
}
