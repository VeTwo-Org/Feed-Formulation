//==========================================================================================//
//  Formulation Domain — Phase 11 Model Assembly Test Helpers                             //
//  Builds upstream components through the real Phase 07–10 generators and assembles.    //
//==========================================================================================//

import type { DecisionVariableGenerationResult } from "../../../calc/formulation/decisionVariables";
import type { DailyFeedIntakeConstraint } from "../../../calc/formulation/dfiConstraint";
import type {
  NutrientConstraint,
  NutrientConstraintSetResult,
} from "../../../calc/formulation/nutrientConstraints";
import type {
  FormulationModel,
  ModelAssemblyInput,
  ModelAssemblyResult,
  ObjectiveInput,
} from "../../../calc/formulation/model";
import { assembleFormulationModel } from "../../../calc/formulation/model";
import { buildDailyFeedIntakeConstraint } from "../../../calc/formulation/dfiConstraint";
import { buildHorseNutrientConstraints } from "../../../calc/formulation/nutrientConstraints";
import type { Requirement } from "../../../calc/formulation/types";
import {
  makeSyntheticInput,
  type SyntheticFeed,
  type SyntheticInputOptions,
} from "../nutrientConstraints/helpers";
import { real500Request } from "../normalization/helpers";
import { generateDecisionVariables } from "../../../calc/formulation/decisionVariables";
import { generateNutrientCoefficients } from "../../../calc/formulation/coefficients";
import { normalizeFormulationRequest } from "../../../calc/formulation/normalization";
import { validateFormulationRequest } from "../../../calc/formulation/validation";

export interface SyntheticComponents {
  readonly variables: DecisionVariableGenerationResult;
  readonly dfi: ReturnType<typeof buildDailyFeedIntakeConstraint>;
  readonly nutrients: NutrientConstraintSetResult;
}

export function buildSyntheticComponents(
  feeds: readonly SyntheticFeed[],
  cpRequirement: Requirement<number>,
  deRequirement: Requirement<number>,
  options: SyntheticInputOptions = {},
): SyntheticComponents {
  const base = makeSyntheticInput(feeds, cpRequirement, deRequirement, options);
  const dfi = buildDailyFeedIntakeConstraint({
    variables: base.variables.variables,
    dfiLower: base.normalized.dfiLower,
    dfiUpper: base.normalized.dfiUpper,
  });
  if (!dfi.ok) {
    throw new Error(
      `synthetic DFI build failed: ${dfi.diagnostics.map((d) => d.code).join(", ")}`,
    );
  }
  const nutrients = buildHorseNutrientConstraints(base);
  if (!nutrients.ok) {
    throw new Error(
      `synthetic nutrient build failed: ${nutrients.diagnostics.map((d) => d.code).join(", ")}`,
    );
  }
  return { variables: base.variables, dfi, nutrients };
}

export interface RealComponents {
  readonly variables: DecisionVariableGenerationResult;
  readonly dfi: ReturnType<typeof buildDailyFeedIntakeConstraint>;
  readonly nutrients: NutrientConstraintSetResult;
}

export function buildRealComponents(
  request = real500Request(),
): RealComponents {
  const validation = validateFormulationRequest(request);
  if (!validation.ok) {
    throw new Error(
      `real request validation failed: ${validation.diagnostics.map((d) => d.code).join(", ")}`,
    );
  }
  const normalized = normalizeFormulationRequest(request);
  if (!normalized.ok) {
    throw new Error(
      `real normalization failed: ${normalized.diagnostics.map((d) => d.code).join(", ")}`,
    );
  }
  const coefficients = generateNutrientCoefficients(normalized.normalized);
  if (!coefficients.ok) {
    throw new Error(
      `real coefficient generation failed: ${coefficients.diagnostics.map((d) => d.code).join(", ")}`,
    );
  }
  const variables = generateDecisionVariables(coefficients);
  if (!variables.ok) {
    throw new Error(
      `real variable generation failed: ${variables.diagnostics.map((d) => d.code).join(", ")}`,
    );
  }
  const dfi = buildDailyFeedIntakeConstraint({
    variables: variables.variables,
    dfiLower: normalized.normalized.dfiLower,
    dfiUpper: normalized.normalized.dfiUpper,
  });
  if (!dfi.ok) {
    throw new Error(
      `real DFI build failed: ${dfi.diagnostics.map((d) => d.code).join(", ")}`,
    );
  }
  const nutrients = buildHorseNutrientConstraints({
    normalized: normalized.normalized,
    coefficients,
    variables,
  });
  if (!nutrients.ok) {
    throw new Error(
      `real nutrient build failed: ${nutrients.diagnostics.map((d) => d.code).join(", ")}`,
    );
  }
  return { variables, dfi, nutrients };
}

export function assemble(
  components: SyntheticComponents | RealComponents,
  objective: ObjectiveInput,
): ModelAssemblyResult {
  return assembleFormulationModel({
    variables: components.variables,
    dfi: components.dfi,
    nutrients: components.nutrients,
    objective,
  });
}

export function evaluateConstraint(
  constraint: DailyFeedIntakeConstraint | NutrientConstraint,
  quantities: ReadonlyMap<string, number>,
): number {
  let total = 0;
  for (const term of constraint.terms) {
    const quantity = quantities.get(term.variableId);
    if (quantity === undefined) {
      throw new Error(`missing quantity for variable "${term.variableId}"`);
    }
    total += term.coefficient * quantity;
  }
  return total;
}

export function evaluateObjective(
  model: FormulationModel,
  quantities: ReadonlyMap<string, number>,
): number {
  let total = 0;
  for (const term of model.objective.terms) {
    const quantity = quantities.get(term.variableId);
    if (quantity === undefined) {
      throw new Error(
        `missing quantity for objective variable "${term.variableId}"`,
      );
    }
    total += term.coefficient * quantity;
  }
  return total;
}

export function quantitiesFor(
  variables: ReadonlyArray<{ readonly variableId: string }>,
  values: ReadonlyArray<number>,
): Map<string, number> {
  if (values.length !== variables.length) {
    throw new Error(
      `expected ${variables.length} quantities, received ${values.length}`,
    );
  }
  const quantities = new Map<string, number>();
  variables.forEach((variable, index) => {
    const value = values[index];
    if (value === undefined)
      throw new Error(`missing quantity at index ${index}`);
    quantities.set(variable.variableId, value);
  });
  return quantities;
}
