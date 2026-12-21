//==========================================================================================//
//  Animal Status — Horse Status Definitions                                                //
//  Authoritative status definitions loaded from @vetwo/feed-data-horse/requirements.json   //
//==========================================================================================//

import horseRequirements from "@vetwo/feed-data-horse/requirements.json";

// -----------------------------------------------------------------------------
// Load horse status definitions.
//
// The horse requirements.json is structured as:
//   { "<weight>": { "<statusId>": { nutrients }, ... }, ... }
//
// We flatten it to a flat map of statusId -> definition (the first occurrence
// found across weight keys). The engine only needs to verify that a statusId
// exists; nutrient lookup by weight is handled elsewhere.
// -----------------------------------------------------------------------------

export function loadHorseStatusDefinitions(): Record<string, unknown> {
  const definitions: Record<string, unknown> = {};

  for (const [, statuses] of Object.entries(
    horseRequirements as Record<string, Record<string, unknown>>,
  )) {
    for (const [statusId, definition] of Object.entries(statuses)) {
      if (!(statusId in definitions)) {
        definitions[statusId] = definition;
      }
    }
  }

  return definitions;
}

// -----------------------------------------------------------------------------
// Precomputed set of valid horse status IDs (for reference)
// -----------------------------------------------------------------------------

export const HORSE_STATUS_IDS: readonly string[] = Object.keys(
  loadHorseStatusDefinitions(),
);
