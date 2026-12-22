import type { DietFormulationInput, DietFormulationResult } from "./types/Solver.types";
export interface FormulationOptions {
    mode: "force" | "soft";
}
export declare function formulate(input: DietFormulationInput, options: FormulationOptions): Promise<DietFormulationResult>;
//# sourceMappingURL=main.d.ts.map