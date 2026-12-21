//==========================================================================================//
//  Requirements — Provider                                                                 //
//  Reusable data-access layer for nutrient requirements.                                   //
//==========================================================================================//

import type {
  NutrientValue,
  RawSpeciesRequirements,
  RequirementsLookupResult,
  RequirementsRecord,
  SpeciesId,
} from "./types";
import { recordKey } from "./types";
import {
  InvalidRequirementsDataError,
  MissingRequirementsUnitsError,
  StatusNotFoundError,
  UnregisteredSpeciesError,
  WeightNotFoundError,
  assertDeclaredUnit,
  assertFiniteNumber,
} from "./errors";
import {
  buildRawSpeciesRequirements,
  normalizeSpeciesRequirements,
} from "./loader";

// -----------------------------------------------------------------------------
// Provider
// -----------------------------------------------------------------------------

export class RequirementsProvider {
  private readonly speciesData: Map<string, SpeciesData> = new Map();
  private readonly unitMaps: Map<string, Record<string, string>> = new Map();

  /** Register requirements data for a species. */
  register(species: SpeciesId, raw: RawSpeciesRequirements): void {
    if (this.speciesData.has(species)) {
      throw new InvalidRequirementsDataError(
        species,
        "register",
        `Species "${species}" is already registered`,
        species,
      );
    }

    const records = normalizeSpeciesRequirements(
      species,
      raw.data,
      raw.units,
      raw.dataVersion,
    );

    const weights = new Set<number>();
    const statusesByWeight = new Map<number, Set<string>>();
    const recordMap = new Map<string, RequirementsRecord>();

    for (const rec of records) {
      recordMap.set(recordKey(rec.weightKg, rec.statusId), rec);
      if (rec.weightKg !== undefined) {
        weights.add(rec.weightKg);
        let set = statusesByWeight.get(rec.weightKg);
        if (!set) {
          set = new Set();
          statusesByWeight.set(rec.weightKg, set);
        }
        set.add(rec.statusId);
      }
    }

    this.speciesData.set(species, {
      records: recordMap,
      weights,
      statusesByWeight,
      source: raw,
    });
    this.unitMaps.set(species, raw.units);
  }

  /** List all registered species identifiers. */
  listSpecies(): readonly string[] {
    return [...this.speciesData.keys()].sort();
  }

  /** Check whether a species is registered. */
  hasSpecies(species: string): boolean {
    return this.speciesData.has(species);
  }

  /** List available weights for a species. */
  listWeights(species: string): readonly number[] {
    const data = this.speciesData.get(species);
    if (!data) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }
    return [...data.weights].sort((a, b) => a - b);
  }

  /** List available statuses for a species and weight. */
  listStatuses(species: string, weightKg: number): readonly string[] {
    const data = this.speciesData.get(species);
    if (!data) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }
    const set = data.statusesByWeight.get(weightKg);
    if (!set) {
      throw new WeightNotFoundError(
        species,
        weightKg,
        this.listWeights(species),
      );
    }
    return [...set].sort();
  }

  /** List available statuses for a species with no weight dimension (e.g. rabbit). */
  listStatusesWithoutWeight(species: string): readonly string[] {
    const data = this.speciesData.get(species);
    if (!data) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }
    const statuses = new Set<string>();
    for (const [key, rec] of data.records) {
      if (rec.weightKg === undefined) {
        statuses.add(rec.statusId);
      }
    }
    if (statuses.size === 0) {
      throw new WeightNotFoundError(species, 0, []);
    }
    return [...statuses].sort();
  }

  /** Retrieve the exact requirements record for a species, weight, and status. */
  getRequirements(
    species: string,
    weightKg: number | undefined,
    statusId: string,
  ): RequirementsLookupResult {
    const data = this.speciesData.get(species);
    if (!data) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }

    if (weightKg === undefined) {
      // Species without weight dimension (e.g. rabbit)
      const rec = [...data.records.values()].find(
        (r) => r.weightKg === undefined && r.statusId === statusId,
      );
      if (!rec) {
        const available = [...data.records.values()]
          .filter((r) => r.weightKg === undefined)
          .map((r) => r.statusId);
        throw new StatusNotFoundError(species, undefined, statusId, available);
      }
      return this.toLookupResult(rec);
    }

    const key = recordKey(weightKg, statusId);
    const rec = data.records.get(key);
    if (!rec) {
      const availableWeights = this.listWeights(species);
      if (!availableWeights.includes(weightKg)) {
        throw new WeightNotFoundError(species, weightKg, availableWeights);
      }
      const availableStatuses =
        data.statusesByWeight.get(weightKg) ?? new Set();
      throw new StatusNotFoundError(species, weightKg, statusId, [
        ...availableStatuses,
      ]);
    }

    return this.toLookupResult(rec);
  }

  /** Get all nutrient keys declared for a species (from unit map). */
  listDeclaredNutrients(species: string): readonly string[] {
    const data = this.speciesData.get(species);
    if (!data) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }
    return Object.keys(data.source.units).sort();
  }

  /** Validate that a nutrient key has a declared unit for the species. */
  validateNutrientUnit(species: string, nutrientKey: string): void {
    const unitMap = this.unitMaps.get(species);
    if (!unitMap) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }
    assertDeclaredUnit(nutrientKey, species, unitMap);
  }

  /** Validate that a value is a finite number. */
  validateNumericValue(
    species: string,
    field: string,
    value: unknown,
  ): asserts value is number {
    assertFiniteNumber(value, species, field);
  }

  private toLookupResult(rec: RequirementsRecord): RequirementsLookupResult {
    return {
      species: rec.species,
      weightKg: rec.weightKg,
      statusId: rec.statusId,
      nutrients: rec.nutrients,
      source: rec.source,
    };
  }
}

// -----------------------------------------------------------------------------
// Internal species data
// -----------------------------------------------------------------------------

interface SpeciesData {
  records: Map<string, RequirementsRecord>;
  weights: Set<number>;
  statusesByWeight: Map<number, Set<string>>;
  source: RawSpeciesRequirements;
}

// -----------------------------------------------------------------------------
// Factory: create a provider pre-populated with all seven species
// -----------------------------------------------------------------------------

/** Create a provider and register all seven species from raw data. */
export function createRequirementsProvider(
  speciesData: Record<string, RawSpeciesRequirements>,
): RequirementsProvider {
  const provider = new RequirementsProvider();
  for (const [species, raw] of Object.entries(speciesData)) {
    provider.register(species as SpeciesId, raw);
  }
  return provider;
}

// -----------------------------------------------------------------------------
// Convenience: build RawSpeciesRequirements from static imports
// -----------------------------------------------------------------------------

/** Build a RawSpeciesRequirements from a generated package's requirements export and the shared requirements unit map. */
export function fromGeneratedPackage(
  species: SpeciesId,
  requirementsExport: unknown,
  requirementsUnits: Record<string, string>,
  dataVersion?: string,
): RawSpeciesRequirements {
  return buildRawSpeciesRequirements(
    species,
    requirementsExport,
    requirementsUnits,
    dataVersion,
  );
}
