//==========================================================================================//
//  Animal Status — Display Name Adapter                                                    //
//  Exposes per-species selectable options (value = canonical status ID, label = display   //
//  name) from the generated feed-data `displayNames` metadata. Status IDs remain the only  //
//  values used for lookup, selection, validation, persistence, and calculations. Display   //
//  labels are presentation-only and never flow into scientific-data normalizers or the     //
//  status resolution engine.                                                               //
//==========================================================================================//

import { displayNames as horseDisplayNames } from "@vetwo/feed-data-horse";
import { displayNames as rabbitDisplayNames } from "@vetwo/feed-data-rabbit";
import { displayNames as goatDisplayNames } from "@vetwo/feed-data-goat";
import { displayNames as sheepDisplayNames } from "@vetwo/feed-data-sheep";
import { displayNames as dairyDisplayNames } from "@vetwo/feed-data-dairy";
import { displayNames as beefDisplayNames } from "@vetwo/feed-data-beef";
import { displayNames as poultryDisplayNames } from "@vetwo/feed-data-poultry";

// -----------------------------------------------------------------------------
// Selection model
// -----------------------------------------------------------------------------

export interface AnimalStatusOption {
  readonly value: string; // canonical status ID (lookup/calculation key)
  readonly label: string; // explicit human-readable display name
}

// -----------------------------------------------------------------------------
// Source of truth: generated per-species display-names metadata (Task 02).
// Keys are canonical status IDs; values are explicit display labels.
// Beef and Poultry are empty ({}) — they contribute no explicit statuses.
// -----------------------------------------------------------------------------

const SPECIES_DISPLAY_NAMES: Record<string, Record<string, string>> = {
  horse: horseDisplayNames,
  rabbit: rabbitDisplayNames,
  goat: goatDisplayNames,
  sheep: sheepDisplayNames,
  dairy: dairyDisplayNames,
  beef: beefDisplayNames,
  poultry: poultryDisplayNames,
} as const;

// -----------------------------------------------------------------------------
// Public consumer API
// -----------------------------------------------------------------------------

/**
 * Returns selectable status options for a species, preserving the canonical
 * ordering emitted by the generator. Returns [] for species without statuses
 * (beef, poultry) and for unknown species.
 */
export function getStatusOptions(
  species: string,
): readonly AnimalStatusOption[] {
  const names = SPECIES_DISPLAY_NAMES[species];
  if (!names) {
    return [];
  }
  return Object.entries(names).map(([value, label]) => ({
    value,
    label,
  }));
}

/**
 * Returns the explicit display label for a species-scoped status ID, or
 * undefined when no metadata exists (missing metadata handled explicitly;
 * consumers must not fabricate a label).
 */
export function getStatusLabel(
  species: string,
  statusId: string,
): string | undefined {
  return SPECIES_DISPLAY_NAMES[species]?.[statusId];
}

/**
 * Returns true when the species has selectable status options.
 * Beef and Poultry return false; consumers should not render a status
 * selector for them.
 */
export function hasStatusOptions(species: string): boolean {
  return Object.keys(SPECIES_DISPLAY_NAMES[species] ?? {}).length > 0;
}

/**
 * Returns the species identifiers that carry status display metadata.
 */
export function getSupportedSpecies(): readonly string[] {
  return Object.keys(SPECIES_DISPLAY_NAMES);
}

// -----------------------------------------------------------------------------
// Calculation boundary guard
// -----------------------------------------------------------------------------

/**
 * Asserts that a value is a canonical status ID (present in the species'
 * authoritative definitions), never a display label. Intended for consumer
 * code that submits selection values to lookups, persistence, or calculations.
 * Throws when the value is not a known status ID for the species.
 */
export function assertCanonicalStatusId(
  species: string,
  statusId: string,
): void {
  const label = getStatusLabel(species, statusId);
  if (label === undefined) {
    throw new Error(
      `Unknown status ID "${statusId}" for species "${species}". ` +
        "Display labels are not valid status IDs; submit the canonical ID.",
    );
  }
}
