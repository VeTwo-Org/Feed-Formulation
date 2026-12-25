//==========================================================================================//
//  Formulation Domain — Phase 04 Test Helpers                                            //
//  Real upstream data for integration cases; synthetic fixtures are clearly labeled.     //
//==========================================================================================//

import { resolveAnimalStatus } from "../../../calc/animal-status/engine";
import { nutrientRequirement } from "../../../calc/requirements";
import type { AnimalStatusResultSuccess } from "../../../calc/animal-status/types";
import { adaptHorseRequirements } from "../../../calc/formulation/horseRequirements";
import {
  classifyFeedRecord,
  getFeedById,
  loadFeeds,
} from "../../../calc/formulation/classification";
import type {
  ClassifiedFeedRecord,
  NutrientSourceDescriptor,
} from "../../../calc/formulation/classification";
import type { FormulationSettings } from "../../../calc/formulation/types";
import type { HorseRequirementsAdapterResult } from "../../../calc/formulation/types";
import type { FormulationRequestAssemblyInput } from "../../../calc/formulation/requestAssembly";

const BASE_STATUS = {
  species: "horse",
  season: "summer" as const,
  ageInMonths: 60,
  sex: "female" as const,
  productionCategory: "maintained" as const,
  maintenanceLevel: "average" as const,
};

export function resolveHorseStatus(
  weightKg = 500,
  overrides: Record<string, unknown> = {},
): AnimalStatusResultSuccess {
  const status = resolveAnimalStatus({
    ...BASE_STATUS,
    weightKg,
    ...overrides,
  });
  if (!status.success)
    throw new Error(`status resolution failed: ${status.message}`);
  return status;
}

export function realHorseResult(
  weightKg = 500,
  options: Parameters<typeof adaptHorseRequirements>[1] = {},
): HorseRequirementsAdapterResult {
  return adaptHorseRequirements(
    {
      statusResult: resolveHorseStatus(weightKg),
      weightKg,
    },
    options,
  );
}

/** Real horse result with CP removed from the upstream requirement map (partial). */
export function realHorseResultMissingCp(
  weightKg = 500,
): HorseRequirementsAdapterResult {
  const status = resolveHorseStatus(weightKg);
  const requirements = nutrientRequirement({
    species: "horse",
    status: status.statusId,
    weightKg,
  });
  if (!requirements.ok) throw new Error("base requirements unavailable");
  const remaining = new Map(
    [...requirements.result.requirements].filter(([key]) => key !== "cp"),
  );
  return adaptHorseRequirements(
    { statusResult: status, weightKg },
    {
      nutrientRequirementFn: () => ({
        ok: true,
        result: { ...requirements.result, requirements: remaining },
      }),
    },
  );
}

/** Real horse result with CP and DE removed (partial). */
export function realHorseResultMissingCpAndDe(
  weightKg = 500,
): HorseRequirementsAdapterResult {
  const status = resolveHorseStatus(weightKg);
  const requirements = nutrientRequirement({
    species: "horse",
    status: status.statusId,
    weightKg,
  });
  if (!requirements.ok) throw new Error("base requirements unavailable");
  const remaining = new Map(
    [...requirements.result.requirements].filter(
      ([key]) => key !== "cp" && key !== "de",
    ),
  );
  return adaptHorseRequirements(
    { statusResult: status, weightKg },
    {
      nutrientRequirementFn: () => ({
        ok: true,
        result: { ...requirements.result, requirements: remaining },
      }),
    },
  );
}

/** Failed Phase 03 result (invalid weight, no snapshot). */
export function realHorseResultFailed(): HorseRequirementsAdapterResult {
  return adaptHorseRequirements({
    statusResult: resolveHorseStatus(500),
    weightKg: 0,
  });
}

/** Real classified feed by id (classification already performed upstream). */
export function realClassifiedFeed(feedId: string): ClassifiedFeedRecord {
  const source = getFeedById(feedId);
  if (!source) throw new Error(`unknown test feed: ${feedId}`);
  return classifyFeedRecord(source);
}

/** All real horse feeds, classified. */
export function realClassifiedFeeds(): ReadonlyArray<ClassifiedFeedRecord> {
  return loadFeeds().map(classifyFeedRecord);
}

export function selection(
  itemId: string,
  feed: ClassifiedFeedRecord,
): { readonly itemId: string; readonly feed: ClassifiedFeedRecord } {
  return { itemId, feed };
}

export function presentDescriptor(
  overrides: Partial<NutrientSourceDescriptor> = {},
): NutrientSourceDescriptor {
  return {
    status: "present",
    value: 10,
    unit: "%",
    basis: "asFed",
    fieldPath: "cp",
    source: "data/horse/feeds.json",
    ...overrides,
  };
}

export function missingDescriptor(
  overrides: Partial<NutrientSourceDescriptor> = {},
): NutrientSourceDescriptor {
  return {
    status: "missing",
    fieldPath: "cp",
    unit: "%",
    basis: "asFed",
    source: "data/horse/feeds.json",
    diagnostic: {
      code: "MISSING_NUTRIENT_VALUE",
      message: "Nutrient field is missing",
      severity: "warning",
    },
    ...overrides,
  };
}

const BASE_FEED: ClassifiedFeedRecord = {
  identity: {
    feedId: "synthetic_feed",
    displayName: "Synthetic Feed",
    speciesScope: "horse",
    sourceDataset: "data/horse/feeds.json",
    sourceRef: "data/horse/feeds.json",
  },
  classification: {
    status: "known",
    classification: "energy",
    diagnostics: [],
  },
  cp: presentDescriptor(),
  de: presentDescriptor({
    value: 2,
    unit: "Mcal/kg",
    fieldPath: "de",
  }),
  dryMatter: presentDescriptor({
    value: 90,
    fieldPath: "dm",
  }),
  inputUnmutated: true,
};

export function syntheticFeed(
  overrides: Partial<ClassifiedFeedRecord> = {},
): ClassifiedFeedRecord {
  return { ...structuredClone(BASE_FEED), ...overrides };
}

export function syntheticFeedWithIdentity(
  identity: ClassifiedFeedRecord["identity"],
  overrides: Partial<ClassifiedFeedRecord> = {},
): ClassifiedFeedRecord {
  return { ...structuredClone(BASE_FEED), identity, ...overrides };
}

export function requestInput(
  horse: HorseRequirementsAdapterResult,
  feeds: ReadonlyArray<{ itemId: string; feed: ClassifiedFeedRecord }>,
  overrides: Partial<{
    identity: { id: string; schemaVersion: string; correlationId?: string };
    settings: FormulationSettings;
  }> = {},
): FormulationRequestAssemblyInput {
  return {
    identity: overrides.identity ?? {
      id: "req-test-001",
      schemaVersion: "1.0",
    },
    horse,
    selectedFeeds: feeds,
    ...(overrides.settings !== undefined
      ? { settings: overrides.settings }
      : {}),
  };
}
