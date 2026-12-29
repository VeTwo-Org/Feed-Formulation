//==========================================================================================//
//  Formulation Domain — Phase 06 Normalization Test Helpers                                //
//  Builds canonical requests from real upstream data and clearly labeled synthetic feeds.  //
//==========================================================================================//

import type { ClassifiedFeedRecord } from "../../../calc/formulation/classification";
import { assembleFormulationRequest } from "../../../calc/formulation/requestAssembly";
import type {
  FormulationRequest,
  FormulationSettings,
} from "../../../calc/formulation/types";
import {
  realClassifiedFeed,
  realHorseResult,
  selection,
} from "../request-assembly/helpers";

export { realClassifiedFeed, realHorseResult, selection };

/** Assemble a request from a horse result and feed selections, with optional settings. */
export function assembleRequest(
  horse: ReturnType<typeof realHorseResult>,
  feeds: ReadonlyArray<{ itemId: string; feed: ClassifiedFeedRecord }>,
  settings?: FormulationSettings,
  id = "req-normalization-test",
): FormulationRequest {
  const result = assembleFormulationRequest({
    identity: { id, schemaVersion: "1.0" },
    horse,
    selectedFeeds: feeds,
    settings,
  });
  if (!result.ok) {
    throw new Error(
      `failed to assemble request: ${result.diagnostics.map((d) => d.code).join(",")}`,
    );
  }
  return result.request;
}

/** The 500 kg adult_average request with alfalfa, oats, and limestone. */
export function real500Request(
  settings?: FormulationSettings,
): FormulationRequest {
  return assembleRequest(
    realHorseResult(500),
    [
      selection("item-0", realClassifiedFeed("alfalfa_hay_early_bloom")),
      selection("item-1", realClassifiedFeed("oats_grain")),
      selection("item-2", realClassifiedFeed("limestone")),
    ],
    settings,
  );
}

/** Replace the settings on an already-assembled request without changing data. */
export function withSettings(
  request: FormulationRequest,
  settings?: FormulationSettings,
): FormulationRequest {
  return settings === undefined
    ? request
    : ({ ...request, settings } as FormulationRequest);
}

/** A synthetic feed with explicit CP/DE/DM descriptors (clearly synthetic). */
export function syntheticFeedWith(
  overrides: {
    readonly cp?: Partial<ClassifiedFeedRecord["cp"]>;
    readonly de?: Partial<ClassifiedFeedRecord["de"]>;
    readonly dryMatter?: Partial<ClassifiedFeedRecord["dryMatter"]>;
    readonly classification?: Partial<ClassifiedFeedRecord["classification"]>;
  } = {},
): ClassifiedFeedRecord {
  const base = realClassifiedFeed("oats_grain");
  return {
    ...base,
    cp: { ...base.cp, ...overrides.cp },
    de: { ...base.de, ...overrides.de },
    dryMatter: { ...base.dryMatter, ...overrides.dryMatter },
    classification: { ...base.classification, ...overrides.classification },
  };
}
