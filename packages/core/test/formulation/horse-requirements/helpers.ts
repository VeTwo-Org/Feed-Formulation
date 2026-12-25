//==========================================================================================//
//  Formulation Domain — Phase 03 Test Helpers                                             //
//  Synthetic fixtures are clearly labeled; real values come from the upstream APIs.       //
//==========================================================================================//

import { nutrientRequirement } from "../../../calc/requirements";
import type {
  NutrientRequirementEntry,
  NutrientRequirementOutput,
} from "../../../calc/requirements";
import type { AnimalStatusResultSuccess } from "../../../calc/animal-status/types";

export function realRequirementsMap(
  statusId = "adult_average",
  weightKg = 500,
): Map<string, NutrientRequirementEntry> {
  const output = nutrientRequirement({
    species: "horse",
    status: statusId,
    weightKg,
  });
  if (!output.ok)
    throw new Error(`unexpected upstream failure: ${output.code}`);
  return output.result.requirements;
}

export function outputWithRequirements(
  requirements: ReadonlyMap<string, NutrientRequirementEntry>,
): NutrientRequirementOutput {
  const base = nutrientRequirement({
    species: "horse",
    status: "adult_average",
    weightKg: 500,
  });
  if (!base.ok) throw new Error("base requirements unavailable");
  return { ok: true, result: { ...base.result, requirements } };
}

export function failureOutput(
  code: string,
  message = "upstream failure",
): NutrientRequirementOutput {
  return { ok: false, code, message, details: {} };
}

export function cloneEntry(
  entry: NutrientRequirementEntry,
  overrides: Partial<NutrientRequirementEntry> = {},
): NutrientRequirementEntry {
  return { ...entry, ...overrides };
}

export function statusSuccess(
  statusId: string,
  species = "horse",
): AnimalStatusResultSuccess {
  return {
    success: true,
    species,
    statusId,
    statusDefinition: { statusId },
    parametersUsed: {},
  };
}
