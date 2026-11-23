// import { DietFormulationInput, FeedDatabase } from "../forceDynamicFormulation";
import { getMineralLimits } from "../mineralLimitation";
import { collectVars } from "../solver/vars";
import type {
  AnimalRequirements,
  VarEntry,
  UserFeedInput,
  RoughageConcentrateRatio,
  FeedWarning,
  DietFormulationInput,
  FeedDatabase,
} from "../types/Solver.types";
import { validateBusinessRules } from "../validation/BusnissLogic/validateBusinessRules";
import { BusinessValidationError } from "../validation/errors/Business.error";

export interface SolverContext {
  validated: DietFormulationInput;

  feedDatabase: FeedDatabase;

  animal: AnimalRequirements;

  vars: VarEntry[];

  limits: NonNullable<ReturnType<typeof getMineralLimits>>;

  mineralInputs: UserFeedInput[];

  totalIntakeKg: number;

  cpTolerancePct: number;

  forageFractionOverride?: number;

  roughageConcentrateRatio?: RoughageConcentrateRatio;

  warnings: FeedWarning[];
}
/**
 * Builds every shared object required by both LP solvers.
 *
 * Nothing solver-specific happens here.
 * No LP model.
 * No objective.
 * No HiGHS.
 */
export function prepareContext(validated: DietFormulationInput): SolverContext {
  const { species, feedDatabase, roughages, concentrates, minerals } =
    validated;

  const limits = getMineralLimits(species);

  if (!limits) {
    throw new Error(`No mineral limits found for ${species}`);
  }

  const mineralInputs: UserFeedInput[] =
    minerals ??
    Object.entries(feedDatabase)
      .filter(([, fd]) => {
        if (Array.isArray(fd.type)) {
          return fd.type.some((type) => type.startsWith("mineral"));
        }

        return fd.type === "mineral" || fd.type.startsWith("mineral");
      })
      .map(([name]) => ({ name }));

  try {
    validateBusinessRules({
      ...validated,
      minerals: mineralInputs,
    });
    console.log("Business Validation Passed");
  } catch (err) {
    if (err instanceof BusinessValidationError) {
      throw new Error(
        err.errors
          .map((issue) => `${issue.field}: ${issue.message}`)
          .join("\n"),
      );
    }

    throw err;
  }

  const vars = collectVars(
    feedDatabase,
    roughages,
    concentrates,
    mineralInputs,
  );

  if (vars.length === 0) {
    throw new Error(
      "No feeds supplied — roughages, concentrates and minerals are all empty.",
    );
  }

  const totalIntakeKg =
    typeof validated.animal.totalIntakeKg === "number"
      ? validated.animal.totalIntakeKg
      : validated.animal.totalIntakeKg.max;

  return {
    validated,

    feedDatabase,

    animal: validated.animal,

    vars,

    limits,

    mineralInputs,

    totalIntakeKg,

    cpTolerancePct: validated.cpTolerancePct ?? 2,

    forageFractionOverride: validated.forageFractionOverride,

    roughageConcentrateRatio: validated.roughageConcentrateRatio,

    warnings: [],
  };
}
