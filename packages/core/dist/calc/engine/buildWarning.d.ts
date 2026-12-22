import type { VarEntry, NutrientTotals, AnimalRequirements, FeedWarning } from "../types/Solver.types";
interface BuildWarningsInput {
    vars: VarEntry[];
    feedAmounts: Record<string, number>;
    totals: NutrientTotals;
    animal: AnimalRequirements;
}
export declare function buildWarnings({ vars, feedAmounts, totals, animal, }: BuildWarningsInput): FeedWarning[];
export {};
//# sourceMappingURL=buildWarning.d.ts.map