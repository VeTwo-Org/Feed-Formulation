import { buildRows } from "../solver/sum";
import type {
  VarEntry,
  NutrientTotals,
  FeedWarning,
  DietFormulationResult,
} from "../types/Solver.types";

interface BuildResultInput {
  vars: VarEntry[];

  feedAmounts: Record<string, number>;

  totals: NutrientTotals;

  warnings: FeedWarning[];

  solution: {
    Status: string;

    ObjectiveValue?: number;
  };

  animal: any;
}

export function buildResult({
  vars,

  feedAmounts,

  totals,

  warnings,

  solution,

  animal,
}: BuildResultInput): DietFormulationResult {
  const rows = buildRows(vars, feedAmounts, animal, totals);

  const roughageKg = vars
    .filter((v) => v.group === "roughage")
    .reduce((s, v) => s + (feedAmounts[v.feedName] ?? 0), 0);

  const concentrateKg = vars
    .filter((v) => v.group === "concentrate")
    .reduce((s, v) => s + (feedAmounts[v.feedName] ?? 0), 0);

  const mineralKg = vars
    .filter((v) => v.group === "mineral")
    .reduce((s, v) => s + (feedAmounts[v.feedName] ?? 0), 0);

  const mineralAmounts: Record<string, number> = {};

  for (const variable of vars) {
    if (
      variable.group === "mineral" &&
      (feedAmounts[variable.feedName] ?? 0) > 0
    ) {
      mineralAmounts[variable.feedName] =
        (feedAmounts[variable.feedName] ?? 0) * 1000;
    }
  }

  return {
    rows,

    feedAmounts,

    minerals: mineralAmounts,

    totals,

    status: solution.Status,

    objectiveValue: solution.ObjectiveValue,

    meta: {
      forageFraction: roughageKg / totals.dm_kg,

      concentrateFraction: concentrateKg / totals.dm_kg,

      mineralFraction: mineralKg / totals.dm_kg,

      warnings,
    },
  };
}
