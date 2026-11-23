import { sumNutrients } from "../solver/sum";
import type {
  NutrientTotals,
  VarEntry,
  FeedDatabase,
} from "../types/Solver.types";

interface HighsSolution {
  Columns: Record<
    string,
    {
      Primal: number;
    }
  >;
}

export interface ExtractedSolution {
  feedAmounts: Record<string, number>;

  totals: NutrientTotals;
}

/**
 * Converts HiGHS primal variables into
 * feed amounts and nutrient totals.
 */
export function extractSolution(
  solution: HighsSolution,

  vars: VarEntry[],

  feedDatabase: FeedDatabase,
): ExtractedSolution {
  const feedAmounts: Record<string, number> = {};

  for (const variable of vars) {
    const primal = solution.Columns[variable.varName]?.Primal ?? 0;

    feedAmounts[variable.feedName] = Math.abs(primal) < 1e-6 ? 0 : primal;
  }

  const totals = sumNutrients(feedAmounts, feedDatabase);

  return {
    feedAmounts,

    totals,
  };
}
