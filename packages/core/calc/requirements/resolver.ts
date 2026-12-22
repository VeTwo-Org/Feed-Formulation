//==========================================================================================//
//  Requirements — Resolver                                                                 //
//  Public nutrientRequirement() function.                                                  //
//  Retrieves requirements and normalizes selected nutrients to reporting units.            //
//==========================================================================================//

import {
  requirements as horseRequirements,
  units as horseUnits,
} from "@vetwo/feed-data-horse";
import {
  requirements as dairyRequirements,
  units as dairyUnits,
} from "@vetwo/feed-data-dairy";
import {
  requirements as beefRequirements,
  units as beefUnits,
} from "@vetwo/feed-data-beef";
import {
  requirements as goatRequirements,
  units as goatUnits,
} from "@vetwo/feed-data-goat";
import {
  requirements as sheepRequirements,
  units as sheepUnits,
} from "@vetwo/feed-data-sheep";
import {
  requirements as rabbitRequirements,
  units as rabbitUnits,
} from "@vetwo/feed-data-rabbit";
import {
  requirements as poultryRequirements,
  units as poultryUnits,
} from "@vetwo/feed-data-poultry";

import { RequirementsProvider } from "./provider";
import type {
  RawSpeciesRequirements,
  SpeciesId,
  NutrientValue,
  RequirementsLookupResult,
} from "./types";
import {
  InvalidParametersError,
  UnregisteredSpeciesError,
  WeightNotFoundError,
  StatusNotFoundError,
  InvalidRequirementsDataError,
  UnsupportedDataSourceError,
  RequirementsError,
  UnsupportedUnitError,
  InvalidQuantityError,
  InvalidNutritionalBasisError,
  UnsupportedNutritionalBasisError,
  MissingRequiredMetadataError,
  assertValidQuantity,
  assertSupportedUnit,
  assertValidNutritionalBasis,
} from "./errors";
import type {
  NutrientRequirementEntry,
  NutrientRequirementInput,
  NutrientRequirementOutput,
  NutrientRequirementResult,
  RequirementsSource,
} from "./types";
import { parseUnit, Quantity } from "@vetwo/units";
import {
  defaultTargetUnitRegistry,
  type NutrientKey,
} from "@vetwo/nutrition-units";
import {
  isTracingEnabled,
  recordProvenanceValue,
  runtimeProvenance,
  canonicalProvenance,
  type TraceContext,
} from "../workflow/trace";

// -----------------------------------------------------------------------------
// Default provider — populated with all seven species from generated packages
// -----------------------------------------------------------------------------

const DEFAULT_DATA_VERSION = "1.0.0";
const DEFAULT_FORMAT: "json" | "typescript" = "typescript";
const SOURCE_UNIT_ALIASES: Readonly<Record<string, string>> = {
  Kg: "kg",
  UI: "IU",
};

// Known nutrient keys from @vetwo/nutrition-units NutrientKey type.
// Used at runtime to determine whether a nutrient key has a known nutritional identity.
const KNOWN_NUTRIENT_KEYS: ReadonlySet<string> = new Set([
  "cp",
  "lys",
  "methionine",
  "metCys",
  "ee",
  "cf",
  "ndf",
  "adf",
  "ash",
  "starch",
  "sugar",
  "tdn",
  "ca",
  "p",
  "availableP",
  "mg",
  "k",
  "na",
  "cl",
  "s",
  "fe",
  "mn",
  "cu",
  "zn",
  "co",
  "i",
  "se",
  "vitA",
  "vitD",
  "vitE",
  "de",
  "me",
  "nel",
  "cost",
]);

const speciesRawData: Map<
  string,
  RawSpeciesRequirements & { readonly format: "json" | "typescript" }
> = new Map([
  [
    "horse",
    {
      species: "horse",
      dataVersion: DEFAULT_DATA_VERSION,
      data: horseRequirements,
      units: mergeRequirementsUnits(horseUnits, "horse"),
      format: DEFAULT_FORMAT,
    },
  ],
  [
    "dairy",
    {
      species: "dairy",
      dataVersion: DEFAULT_DATA_VERSION,
      data: dairyRequirements,
      units: mergeRequirementsUnits(dairyUnits, "dairy"),
      format: DEFAULT_FORMAT,
    },
  ],
  [
    "beef",
    {
      species: "beef",
      dataVersion: DEFAULT_DATA_VERSION,
      data: beefRequirements,
      units: mergeRequirementsUnits(beefUnits, "beef"),
      format: DEFAULT_FORMAT,
    },
  ],
  [
    "goat",
    {
      species: "goat",
      dataVersion: DEFAULT_DATA_VERSION,
      data: goatRequirements,
      units: mergeRequirementsUnits(goatUnits, "goat"),
      format: DEFAULT_FORMAT,
    },
  ],
  [
    "sheep",
    {
      species: "sheep",
      dataVersion: DEFAULT_DATA_VERSION,
      data: sheepRequirements,
      units: mergeRequirementsUnits(sheepUnits, "sheep"),
      format: DEFAULT_FORMAT,
    },
  ],
  [
    "rabbit",
    {
      species: "rabbit",
      dataVersion: DEFAULT_DATA_VERSION,
      data: rabbitRequirements,
      units: mergeRequirementsUnits(rabbitUnits, "rabbit"),
      format: DEFAULT_FORMAT,
    },
  ],
  [
    "poultry",
    {
      species: "poultry",
      dataVersion: DEFAULT_DATA_VERSION,
      data: poultryRequirements,
      units: mergeRequirementsUnits(poultryUnits, "poultry"),
      format: DEFAULT_FORMAT,
    },
  ],
]);

function createDefaultProvider(): RequirementsProvider {
  const provider = new RequirementsProvider();
  const speciesEntries = Array.from(speciesRawData.entries());
  for (const [species, raw] of speciesEntries) {
    try {
      provider.register(species as SpeciesId, raw);
    } catch {
      // Skip species with inconsistent source data (e.g. undeclared units).
      // The resolver will return UNREGISTERED_SPECIES for these species.
    }
  }
  return provider;
}

let defaultProvider: RequirementsProvider | null = null;

function getDefaultProvider(): RequirementsProvider {
  if (!defaultProvider) {
    defaultProvider = createDefaultProvider();
  }
  return defaultProvider;
}

function getSourceFormat(species: string): "json" | "typescript" {
  return speciesRawData.get(species)?.format ?? DEFAULT_FORMAT;
}

// -----------------------------------------------------------------------------
// Public entry point
// -----------------------------------------------------------------------------

/**
 * Retrieve the nutrient requirements for an animal.
 *
 * Looks up the species, weight, and status in the authoritative Requirements
 * definitions and returns the complete available nutrient requirements. CP
 * and supported DE entries are converted to their output units; other source
 * values remain unchanged.
 *
 * @param input — species, status, and weightKg
 * @param provider — optional RequirementsProvider (defaults to built-in provider
 *   with all seven species from generated packages)
 * @returns NutrientRequirementOutput — success or structured error
 */
export function nutrientRequirement(
  input: NutrientRequirementInput,
  provider: RequirementsProvider = getDefaultProvider(),
  traceContext?: TraceContext,
): NutrientRequirementOutput {
  const { species, status, weightKg } = input;
  const enabled = isTracingEnabled(traceContext);

  if (enabled) {
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "workflow",
      type: "workflow.started",
      status: "started",
      data: {
        workflowId: "NUTRIENT_REQUIREMENTS",
        stepId: "NUTRIENT_REQUIREMENTS-02",
        title: "Nutrient Requirements Lookup",
        inputs: { species, status, weightKg },
      },
    });

    recordProvenanceValue({
      context: traceContext!,
      valueId: "req:input:species",
      actualValue: species,
      type: "string",
      key: "species",
      provenance: runtimeProvenance({
        sourceName: "caller input (resolved by Animal Status)",
        field: "species",
      }),
      producingStepId: "NUTRIENT_REQUIREMENTS-02",
    });
    recordProvenanceValue({
      context: traceContext!,
      valueId: "req:input:status",
      actualValue: status,
      type: "string",
      key: "status",
      provenance: runtimeProvenance({
        sourceName: "caller input (resolved by Animal Status)",
        field: "status",
      }),
      producingStepId: "NUTRIENT_REQUIREMENTS-02",
    });
    if (typeof weightKg === "number") {
      recordProvenanceValue({
        context: traceContext!,
        valueId: "req:input:weightKg",
        actualValue: weightKg,
        type: "number",
        unit: "kg",
        key: "weightKg",
        provenance: runtimeProvenance({
          sourceName: "caller input",
          field: "weightKg",
          unit: "kg",
        }),
        producingStepId: "NUTRIENT_REQUIREMENTS-02",
      });
    }
  }

  // ---- Validate species ----
  if (typeof species !== "string" || species.length === 0) {
    return errorResult(
      "INVALID_PARAMETERS",
      `Species must be a non-empty string, received: ${JSON.stringify(species)}`,
      { field: "species", value: species },
    );
  }

  if (!provider.hasSpecies(species)) {
    if (enabled) {
      traceContext!.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext!.traceId,
        executionId: traceContext!.executionId,
        parentExecutionId: traceContext!.parentExecutionId,
        stepId: "NUTRIENT_REQUIREMENTS-02",
        sequence: traceContext!.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "NUTRIENT_REQUIREMENTS-02",
          reason: "unregistered species",
          species,
          registered: provider.listSpecies(),
        },
        error: {
          category: "lookup",
          code: "UNREGISTERED_SPECIES",
          message: `Species "${species}" is not registered.`,
          stepId: "NUTRIENT_REQUIREMENTS-02",
          executionId: traceContext!.executionId,
          terminated: true,
        },
      });
    }
    return errorResult(
      "UNREGISTERED_SPECIES",
      `Species "${species}" is not registered. Registered species: ${provider.listSpecies().join(", ")}`,
      { species, registered: provider.listSpecies() },
    );
  }

  // ---- Validate status ----
  if (typeof status !== "string" || status.length === 0) {
    return errorResult(
      "INVALID_PARAMETERS",
      `Status must be a non-empty string, received: ${JSON.stringify(status)}`,
      { field: "status", value: status },
    );
  }

  // ---- Validate weight (only for species that use weight keys) ----
  const availableWeights = provider.listWeights(species);
  const isWeightless = availableWeights.length === 0;

  if (!isWeightless) {
    if (typeof weightKg !== "number" || !Number.isFinite(weightKg)) {
      return errorResult(
        "INVALID_PARAMETERS",
        `Weight must be a finite number, received: ${JSON.stringify(weightKg)}`,
        { field: "weightKg", value: weightKg },
      );
    }

    if (weightKg <= 0) {
      return errorResult(
        "INVALID_PARAMETERS",
        `Weight must be greater than zero, received: ${weightKg}`,
        { field: "weightKg", value: weightKg },
      );
    }
  }

  // ---- Lookup via provider ----
  // For weightless species (e.g. rabbit), ignore the caller's weight and
  // look up by status only.
  const lookupWeight = isWeightless ? undefined : weightKg;

  if (enabled) {
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-02",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "dataRetrieval",
      type: "dataRetrieval.started",
      status: "started",
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-02",
        source: "RequirementsProvider",
        lookupKey: { species, weight: lookupWeight, status },
        isWeightless,
      },
    });
  }

  let lookup: RequirementsLookupResult;
  try {
    lookup = provider.getRequirements(species, lookupWeight, status);
  } catch (error) {
    const err = error as RequirementsError;
    if (enabled) {
      traceContext!.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext!.traceId,
        executionId: traceContext!.executionId,
        parentExecutionId: traceContext!.parentExecutionId,
        stepId: "NUTRIENT_REQUIREMENTS-02",
        sequence: traceContext!.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "dataRetrieval",
        type: "dataRetrieval.failed",
        status: "failed",
        data: {
          stepId: "NUTRIENT_REQUIREMENTS-02",
          source: "RequirementsProvider",
          lookupKey: { species, weight: lookupWeight, status },
          error: String(error),
        },
        error: {
          category: "lookup",
          code:
            err instanceof RequirementsError
              ? err.code
              : "INVALID_REQUIREMENTS_DATA",
          message: err.message,
          stepId: "NUTRIENT_REQUIREMENTS-02",
          executionId: traceContext!.executionId,
          terminated: true,
        },
      });
    }
    if (err instanceof UnregisteredSpeciesError) {
      return errorResult("UNREGISTERED_SPECIES", err.message, {
        species,
        registered: provider.listSpecies(),
      });
    }
    if (err instanceof WeightNotFoundError) {
      return errorResult("WEIGHT_NOT_FOUND", err.message, {
        species,
        weightKg,
        availableWeights: err.details.availableWeights,
      });
    }
    if (err instanceof StatusNotFoundError) {
      return errorResult("STATUS_NOT_FOUND", err.message, {
        species,
        weightKg,
        statusId: err.details.statusId,
        availableStatuses: err.details.availableStatuses,
      });
    }
    if (err instanceof InvalidRequirementsDataError) {
      return errorResult("INVALID_REQUIREMENTS_DATA", err.message, {
        species: err.details.species,
        field: err.details.field,
        reason: err.details.reason,
        value: err.details.value,
      });
    }
    if (err instanceof UnsupportedDataSourceError) {
      return errorResult("UNSUPPORTED_DATA_SOURCE", err.message, {
        source: err.details.source,
        supported: err.details.supported,
      });
    }
    return errorResult(
      "INVALID_REQUIREMENTS_DATA",
      `Unexpected lookup error for species "${species}": ${String(error)}`,
      { species, weightKg, status },
    );
  }

  if (enabled) {
    recordProvenanceValue({
      context: traceContext!,
      valueId: "req:lookup:result",
      actualValue: {
        species: lookup.species,
        statusId: lookup.statusId,
        weightKg: lookup.weightKg,
        nutrientCount: lookup.nutrients.size,
        sourceFile: lookup.source.file,
        dataVersion: lookup.source.dataVersion,
      },
      type: "object",
      key: "lookupResult",
      provenance: canonicalProvenance({
        sourceName: `@vetwo/feed-data-${species}`,
        sourcePath: `packages/feed-data-${species}/src/requirements.ts`,
        provider: "RequirementsProvider.getRequirements",
        datasetId: "requirements",
        lookupKey: `${species}:${lookupWeight === undefined ? status : lookupWeight + ":" + status}`,
        recordId: lookup.statusId,
        species: species as any,
        status: lookup.statusId,
      }),
      producingStepId: "NUTRIENT_REQUIREMENTS-02",
      consumingStepIds: ["NUTRIENT_REQUIREMENTS-03"],
    });

    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-02",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "dataRetrieval",
      type: "dataRetrieval.completed",
      status: "completed",
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-02",
        source: "RequirementsProvider",
        lookupKey: { species, weight: lookupWeight, status },
        recordId: lookup.statusId,
        fieldsRetrieved: Array.from(lookup.nutrients.keys()),
        nutrientCount: lookup.nutrients.size,
        sourceFile: lookup.source.file,
        dataVersion: lookup.source.dataVersion,
      },
    });
  }

  // ---- Build result ----
  let source: RequirementsSource;
  let requirements: ReadonlyMap<string, NutrientRequirementEntry>;
  try {
    source = {
      format: getSourceFormat(species),
      species: lookup.species,
      weightKey:
        lookup.weightKg === undefined ? undefined : String(lookup.weightKg),
      file: lookup.source.file,
      dataVersion: lookup.source.dataVersion,
    };
    requirements = buildRequirementsMap(species, lookup.nutrients, weightKg);
  } catch (error) {
    if (error instanceof UnsupportedUnitError) {
      return errorResult("UNSUPPORTED_UNIT", error.message, error.details);
    }
    if (error instanceof InvalidQuantityError) {
      return errorResult("INVALID_QUANTITY", error.message, error.details);
    }
    if (error instanceof InvalidNutritionalBasisError) {
      return errorResult(
        "INVALID_NUTRITIONAL_BASIS",
        error.message,
        error.details,
      );
    }
    if (error instanceof UnsupportedNutritionalBasisError) {
      return errorResult(error.code, error.message, error.details);
    }
    if (error instanceof MissingRequiredMetadataError) {
      return errorResult(
        "MISSING_REQUIRED_METADATA",
        error.message,
        error.details,
      );
    }
    return errorResult(
      "INVALID_REQUIREMENTS_DATA",
      `Unexpected result-building error for species "${species}": ${String(error)}`,
      { species, weightKg, status },
    );
  }

  const warnings: string[] = [];

  if (lookup.nutrients.size === 0) {
    warnings.push(
      `No nutrient requirements found for species "${species}" status "${status}" at weight ${weightKg} kg.`,
    );
  }

  if (enabled) {
    const requirementEntries: Record<string, unknown> = {};
    for (const [key, entry] of requirements) {
      requirementEntries[key] = {
        value: entry.value,
        unit: entry.unit,
        sourceValue: entry.sourceValue,
        sourceUnit: entry.sourceUnit,
        targetUnit: entry.targetUnit,
        identity: entry.identity,
      };
    }
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-02",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "output",
      type: "output.produced",
      status: "completed",
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-02",
        output: "requirements",
        requirements: requirementEntries,
        source,
        warnings,
        nutrientCount: requirements.size,
      },
    });

    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "workflow",
      type: "workflow.completed",
      status: "completed",
      data: {
        workflowId: "NUTRIENT_REQUIREMENTS",
        output: {
          species: lookup.species,
          status: lookup.statusId,
          weightKg: lookup.weightKg,
          nutrientCount: requirements.size,
          source,
        },
      },
    });
  }

  return {
    ok: true,
    result: {
      species: lookup.species,
      status: lookup.statusId,
      weightKg: lookup.weightKg,
      requirements,
      source,
      warnings,
    },
  };
}

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

function errorResult(
  code: string,
  message: string,
  details: Record<string, unknown> = {},
): NutrientRequirementOutput {
  return {
    ok: false,
    code,
    message,
    details,
  };
}

function buildRequirementsMap(
  species: string,
  nutrients: ReadonlyMap<string, NutrientValue>,
  animalWeightKg: number,
): ReadonlyMap<string, NutrientRequirementEntry> {
  const result = new Map<string, NutrientRequirementEntry>();
  for (const [key, value] of nutrients) {
    // Validate value is a finite number suitable for a Quantity.
    assertValidQuantity(value.value, species, `nutrients.${key}.value`);

    // Validate unit symbol is supported by @vetwo/units dimensional engine.
    assertSupportedUnit(value.unit, species);

    // Validate nutritional basis if present.
    assertValidNutritionalBasis(value.basis, species, key);

    // Normalize the selected mass nutrient to kg. The canonical requirement
    // source records remain untouched and their original value/unit are kept
    // on the returned entry for traceability.
    let normalizedValue = value.value;
    let normalizedUnit = value.unit;
    let quantity: Quantity;
    if (key === "cp") {
      const sourceMassUnit = CP_MASS_UNITS[value.unit];
      if (!sourceMassUnit) {
        throw new InvalidNutritionalBasisError(species, key, value.unit);
      }
      quantity = Quantity.of(value.value, sourceMassUnit).to("kg");
      normalizedValue = quantity.value;
      normalizedUnit = "kg";
    } else if (key === "de") {
      if (species === "rabbit" && value.unit === "Kcal") {
        throw new UnsupportedNutritionalBasisError(
          species,
          key,
          value.unit,
          "Rabbit source declares Kcal but does not document a daily or per-body-weight basis",
        );
      }
      if (value.unit === "Mcal/kg") {
        quantity = Quantity.of(value.value, value.unit);
        normalizedValue = quantity.value;
        normalizedUnit = "Mcal/kg";
      } else {
        if (value.unit !== "Mcal/day") {
          throw new InvalidNutritionalBasisError(species, key, value.unit);
        }
        if (
          typeof animalWeightKg !== "number" ||
          !Number.isFinite(animalWeightKg) ||
          animalWeightKg <= 0
        ) {
          throw new MissingRequiredMetadataError(
            species,
            key,
            "finite positive animal weight in kg",
          );
        }
        // The requested reporting basis is per kg of this animal's body weight.
        // The daily source quantity is the documented numerator; the reporting
        // contract intentionally expresses its normalized scalar as Mcal/kg.
        const perBodyWeight = Quantity.of(value.value, "Mcal").divide(
          Quantity.of(animalWeightKg, "kg"),
        );
        normalizedValue = perBodyWeight.value;
        quantity = Quantity.of(normalizedValue, "Mcal/kg");
        normalizedUnit = "Mcal/kg";
      }
    } else {
      quantity = Quantity.of(value.value, value.unit);
    }

    // Determine nutritional identity: only set when key matches a known NutrientKey.
    let identity: NutrientKey | undefined;
    if (KNOWN_NUTRIENT_KEYS.has(key)) {
      identity = key as NutrientKey;
    }

    // Resolve target metadata; normalized CP and DE use their output units.
    let targetUnit: string | undefined;
    if (identity) {
      targetUnit = defaultTargetUnitRegistry.getTargetUnit(identity);
    }

    result.set(key, {
      key: value.key,
      identity,
      basis: value.basis,
      context: undefined, // Not provided by source data; preserved as absent.
      value: normalizedValue,
      unit: normalizedUnit,
      quantity,
      sourceValue: value.value,
      sourceUnit: value.unit,
      targetUnit: key === "cp" ? "kg" : key === "de" ? "Mcal/kg" : targetUnit,
    });
  }
  return result;
}

const CP_MASS_UNITS: Readonly<Record<string, string>> = {
  g: "g",
  "g/day": "g",
  kg: "kg",
};

function mergeRequirementsUnits(
  units: {
    readonly requirements: Readonly<Record<string, string>>;
    readonly requirementsUnits?: unknown;
  },
  species: string,
): Record<string, string> {
  const merged = { ...units.requirements };
  const sourceUnits = units.requirementsUnits;
  const visit = (candidate: unknown): void => {
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate))
      return;
    for (const [key, rawUnit] of Object.entries(candidate)) {
      if (typeof rawUnit === "string") {
        // Source-specific declarations are authoritative for mass/protein
        // fields. Keep the shared daily energy declaration for Horse, whose
        // DE source is documented as a daily total. Rabbit's distinct Kcal
        // declaration is retained so it can be rejected as basis-ambiguous.
        if (key === "de" && species !== "rabbit") continue;
        const normalized = SOURCE_UNIT_ALIASES[rawUnit] ?? rawUnit;
        try {
          parseUnit(normalized);
          if (
            key === "cp" ||
            (key === "de" && species === "rabbit") ||
            !(key in merged)
          ) {
            merged[key] = normalized;
          }
        } catch {
          // Preserve the existing shared declaration where the species-local
          // label is outside @vetwo/units (e.g. % Body Weight).
        }
      } else {
        visit(rawUnit);
      }
    }
  };
  visit(sourceUnits);
  return merged;
}

// -----------------------------------------------------------------------------
// Animal Status integration
// -----------------------------------------------------------------------------

/**
 * Build a NutrientRequirementInput from an Animal Status Resolver success result.
 * Throws if the status result is an error or if required fields are missing.
 */
export function inputFromAnimalStatus(statusResult: {
  success: true;
  species: string;
  statusId: string;
  weightKg: number;
  [key: string]: unknown;
}): NutrientRequirementInput {
  if (!statusResult.success) {
    throw new InvalidParametersError(
      "statusResult",
      "Animal Status result is not a success; cannot build nutrient requirement input",
      statusResult,
    );
  }

  const { species, statusId } = statusResult;
  const weightKg = statusResult.weightKg;

  if (
    typeof weightKg !== "number" ||
    !Number.isFinite(weightKg) ||
    weightKg <= 0
  ) {
    throw new InvalidParametersError(
      "weightKg",
      `Weight must be a finite positive number, received: ${JSON.stringify(weightKg)}`,
      { weightKg },
    );
  }

  return {
    species,
    status: statusId,
    weightKg,
  };
}
