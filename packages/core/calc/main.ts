import { buildObjective } from "./engine/buildObjective";
import { buildResult } from "./engine/buildResult";
import { buildWarnings } from "./engine/buildWarning";
import { extractSolution } from "./engine/extractSolution";
import { prepareContext } from "./engine/prepareContext";
import { solveModel } from "./engine/solveModel";
import { validateDietInput } from "./engine/validateInput";
// import { DietFormulationInput, DietFormulationResult } from "./forceDynamicFormulation";
import { buildLPModel } from "./solver/buildLPModel";
import type {
  DietFormulationInput,
  DietFormulationResult,
} from "./types/Solver.types";

export interface FormulationOptions {
  mode: "force" | "soft";
}

export async function formulate(
  input: DietFormulationInput,
  options: FormulationOptions,
): Promise<DietFormulationResult> {
  const validated = validateDietInput(input);

  const context = prepareContext(validated);

  const objective = buildObjective(context.vars, options.mode);

  const lpModel = buildLPModel({
    vars: context.vars,
    animal: context.animal,
    totalIntakeKg: context.totalIntakeKg,
    limits: context.limits,
    cpTolerancePct: context.cpTolerancePct,
    roughageConcentrateRatio: context.roughageConcentrateRatio,
    forageFractionOverride: context.forageFractionOverride,
    objectiveExpr: objective.objectiveExpr,
  });

  const solution = await solveModel(lpModel);
  const extracted = extractSolution(
    solution,
    context.vars,
    context.feedDatabase,
  );

  const warnings = buildWarnings({
    vars: context.vars,
    feedAmounts: extracted.feedAmounts,
    totals: extracted.totals,
    animal: context.animal,
  });

  return buildResult({
    vars: context.vars,
    feedAmounts: extracted.feedAmounts,
    totals: extracted.totals,
    warnings,
    solution,
    animal: context.animal,
  });
}
