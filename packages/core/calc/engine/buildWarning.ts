import type {
  VarEntry,
  NutrientTotals,
  AnimalRequirements,
  FeedWarning,
} from "../types/Solver.types";

interface BuildWarningsInput {
  vars: VarEntry[];
  feedAmounts: Record<string, number>;
  totals: NutrientTotals;
  animal: AnimalRequirements;
}
export function buildWarnings({
  vars,
  feedAmounts,
  totals,
  animal,
}: BuildWarningsInput): FeedWarning[] {
  const warnings: FeedWarning[] = [];

  for (const variable of vars) {
    const amount = feedAmounts[variable.feedName] ?? 0;

    const constraints = variable.fd.constraints;

    if (!constraints) continue;

    if (constraints.solver === "warning" || constraints.solver === "hard") {
      if (constraints.warningKg != null && amount > constraints.warningKg) {
        warnings.push({
          feed: variable.feedName,

          message:
            constraints.warningMessage ??
            `${variable.feedName} exceeded recommended amount.`,

          recommendation: constraints.recommendation,
        });
      }

      const fraction = totals.dm_kg === 0 ? 0 : amount / totals.dm_kg;

      if (
        constraints.warningFraction != null &&
        fraction > constraints.warningFraction
      ) {
        warnings.push({
          feed: variable.feedName,

          message:
            constraints.warningMessage ??
            `${variable.feedName} exceeded recommended percentage.`,

          recommendation: constraints.recommendation,
        });
      }
    }
  }

  if (totals.de_mcal < animal.reqDE_mcal * 0.98) {
    warnings.push({
      feed: "General",

      message: `Achieved DE (${totals.de_mcal.toFixed(2)}) is below target.`,
    });
  }

  return warnings;
}
