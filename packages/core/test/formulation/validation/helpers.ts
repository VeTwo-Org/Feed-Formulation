//==========================================================================================//
//  Formulation Domain — Phase 05 Validation Test Helpers                                   //
//  Builds a valid canonical request from real upstream data.                               //
//==========================================================================================//

import type { ClassifiedFeedRecord } from "../../../calc/formulation/classification";
import type { FormulationRequest } from "../../../calc/formulation/requestAssembly";
import type { HorseRequirementsAdapterResult } from "../../../calc/formulation/types";
import { assembleFormulationRequest } from "../../../calc/formulation/requestAssembly";
import {
  realClassifiedFeed,
  realHorseResult,
  requestInput,
  selection,
} from "../request-assembly/helpers";

const HORSE: HorseRequirementsAdapterResult = realHorseResult(500);

const FEEDS: ReadonlyArray<{
  readonly itemId: string;
  readonly feed: ClassifiedFeedRecord;
}> = [
  selection("item-0", realClassifiedFeed("alfalfa_hay_early_bloom")),
  selection("item-1", realClassifiedFeed("oats_grain")),
  selection("item-2", realClassifiedFeed("limestone")),
];

/** Assemble the canonical valid request used across validation tests. */
export function assembleValidRequest(
  overrides: Parameters<typeof requestInput>[2] = {},
): { readonly ok: true; readonly request: FormulationRequest } {
  const result = assembleFormulationRequest(
    requestInput(HORSE, FEEDS, overrides),
  );
  if (!result.ok) {
    throw new Error(
      `failed to assemble valid request: ${result.diagnostics.map((d) => d.code).join(",")}`,
    );
  }
  return result;
}

export { HORSE, FEEDS };
