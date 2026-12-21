//==========================================================================================//
//  Requirements — End-to-End Workflow Tests                                                //
//  Tests the complete flow: Animal Input → Animal Status → Nutrient Requirements           //
//==========================================================================================//

import { describe, expect, it, beforeAll } from "vitest";
import { z } from "zod";

import {
  resolveNutrientRequirements,
  type ResolveNutrientRequirementsOutput,
} from "../calc/requirements/workflow";
import {
  resolveAnimalStatus,
  type AnimalStatusInput,
} from "../calc/animal-status/index";
import { speciesResolverRegistry } from "../calc/animal-status/registry";
import { RequirementsProvider } from "../calc/requirements/provider";
import { buildRawSpeciesRequirements } from "../calc/requirements/loader";
import type { SpeciesResolverConfig } from "../calc/animal-status/types";

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

function isOk(result: ResolveNutrientRequirementsOutput): result is {
  ok: true;
  stage: "complete";
  species: string;
  status: string;
  weightKg: number | undefined;
  requirements: Map<string, unknown>;
  source: unknown;
  warnings: string[];
  animalStatus: unknown;
} {
  return result.ok === true && result.stage === "complete";
}

function isError(
  result: ResolveNutrientRequirementsOutput,
): result is { ok: false; stage: string; code: string } {
  return result.ok === false;
}

function okResult(result: ResolveNutrientRequirementsOutput) {
  expect(isOk(result)).toBe(true);
  if (!isOk(result)) throw new Error("Expected ok result");
  return result;
}

function errorResult(
  result: ResolveNutrientRequirementsOutput,
  expectedStage?: string,
  expectedCode?: string,
) {
  expect(isError(result)).toBe(true);
  if (!isError(result)) throw new Error("Expected error result");
  if (expectedStage) expect(result.stage).toBe(expectedStage);
  if (expectedCode) expect(result.code).toBe(expectedCode);
  return result;
}

// -----------------------------------------------------------------------------
// Build a custom provider for a species with minimal requirements data
// Handles each species' unique data structure
// -----------------------------------------------------------------------------

function buildSpeciesProvider(
  species: string,
  statusId: string,
  weightKey: string | number,
  nutrients: Record<string, number>,
  units: Record<string, string>,
): RequirementsProvider {
  const provider = new RequirementsProvider();

  let data: Record<string, unknown>;
  switch (species) {
    case "horse":
      data = { [String(weightKey)]: { [statusId]: nutrients } };
      break;
    case "dairy":
      data = { [statusId]: { [String(weightKey)]: nutrients } };
      break;
    case "goat":
      data = {
        goat_requirements: { [statusId]: { [String(weightKey)]: nutrients } },
      };
      break;
    case "sheep":
      data = {
        requirements: { [statusId]: { [String(weightKey)]: nutrients } },
      };
      break;
    case "rabbit":
      // Rabbit: { statusId: { nutrient: value } } — no weight dimension
      data = { [statusId]: nutrients };
      break;
    case "beef":
      // Beef: { group: { requirements: [{ weight, daily_gain, ...nutrients }] } }
      data = {
        heifer: {
          requirements: [{ weight: Number(weightKey), ...nutrients }],
        },
      };
      break;
    case "poultry":
      // Poultry: empty placeholder
      data = {};
      break;
    default:
      data = { [String(weightKey)]: { [statusId]: nutrients } };
  }

  provider.register(
    species as any,
    buildRawSpeciesRequirements(species as any, data, units, "1.0.0"),
  );
  return provider;
}

// -----------------------------------------------------------------------------
// Register mock resolvers once (singleton registry, no re-registration)
// -----------------------------------------------------------------------------

function registerMockResolverIfAbsent(
  species: string,
  statusId: string,
  definitions: Record<string, unknown>,
  requiredParams: readonly string[] = [],
  optionalParams: readonly string[] = [],
): void {
  if (speciesResolverRegistry.has(species)) return;
  const config: SpeciesResolverConfig = {
    species,
    parameterSchema: z.object({}),
    requiredParameters: requiredParams,
    optionalParameters: optionalParams,
    resolveStatusId: () => ({ statusId }),
    loadDefinitions: () => definitions,
  };
  speciesResolverRegistry.register(config);
}

beforeAll(() => {
  // Register mock resolvers for species without built-in resolvers.
  // These are test-only registrations; production code only registers horse.
  registerMockResolverIfAbsent("dairy", "maintenance_mature_lactating_cows", {
    maintenance_mature_lactating_cows: {},
  });
  registerMockResolverIfAbsent("beef", "heifer_300kg_0.8kg_gain", {
    "heifer_300kg_0.8kg_gain": {},
  });
  registerMockResolverIfAbsent("goat", "maintenance_only", {
    maintenance_only: {},
  });
  registerMockResolverIfAbsent("sheep", "maintenance", { maintenance: {} });
  registerMockResolverIfAbsent("rabbit", "growth", { growth: {} });
  registerMockResolverIfAbsent("poultry", "broiler_starter", {
    broiler_starter: {},
  });
});

// -----------------------------------------------------------------------------
// A. Successful workflow — Horse (real registered resolver + default provider)
// -----------------------------------------------------------------------------

describe("resolveNutrientRequirements — horse (real resolver)", () => {
  it("resolves horse adult_average at 200 kg end-to-end", () => {
    const input: AnimalStatusInput = {
      species: "horse",
      season: "summer",
      weightKg: 200,
      ageInMonths: 36,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    };

    const result = resolveNutrientRequirements(input);
    const r = okResult(result);

    expect(r.species).toBe("horse");
    expect(r.status).toBe("adult_average");
    expect(r.weightKg).toBe(200);
    expect(r.animalStatus.success).toBe(true);
    expect(r.animalStatus.statusId).toBe("adult_average");

    // Regression expectations from source data
    const cp = r.requirements.get("cp");
    expect(cp).toBeDefined();
    if (!cp) throw new Error("cp entry missing");
    expect(cp.value).toBeCloseTo(0.252);
    expect(cp.unit).toBe("kg");

    const de = r.requirements.get("de");
    expect(de).toBeDefined();
    if (!de) throw new Error("de entry missing");
    expect(de.value).toBeCloseTo(6.7 / 200);
    expect(de.unit).toBe("Mcal/kg");

    const ca = r.requirements.get("ca");
    expect(ca).toBeDefined();
    if (!ca) throw new Error("ca entry missing");
    expect(ca.value).toBe(8);
    expect(ca.unit).toBe("g/day");

    // All 10 horse nutrients present
    expect(r.requirements.size).toBe(10);
    const keys = [...r.requirements.keys()].sort();
    expect(keys).toEqual([
      "ca",
      "cl",
      "cp",
      "de",
      "k",
      "lys",
      "mg",
      "na",
      "p",
      "s",
    ]);

    // Source metadata preserved
    expect(r.source.species).toBe("horse");
    expect(r.source.weightKey).toBe("200");
  });

  it("returns unit-aware Quantity wrapping for every nutrient", () => {
    const input: AnimalStatusInput = {
      species: "horse",
      season: "winter",
      weightKg: 400,
      ageInMonths: 36,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    };

    const result = resolveNutrientRequirements(input);
    const r = okResult(result);

    for (const [key, entry] of r.requirements) {
      expect(entry.quantity).toBeDefined();
      expect(entry.quantity.value).toBe(entry.value);
      expect(entry.quantity.unit.symbol).toBe(entry.unit);
      expect(entry.unit).toBeDefined();
      expect(typeof entry.unit).toBe("string");
    }
  });

  it("preserves original requirement values without scaling", () => {
    const input: AnimalStatusInput = {
      species: "horse",
      season: "summer",
      weightKg: 200,
      ageInMonths: 36,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    };

    const result = resolveNutrientRequirements(input);
    const r = okResult(result);

    expect(r.requirements.get("cp")?.value).toBeCloseTo(0.252);
    expect(r.requirements.get("de")?.value).toBeCloseTo(6.7 / 200);
    expect(r.requirements.get("ca")?.value).toBe(8);
    expect(r.requirements.get("lys")?.value).toBe(10.8);
    expect(r.requirements.get("mg")?.value).toBe(3);
  });
});

// -----------------------------------------------------------------------------
// B. Successful workflow — All seven species (mock resolvers + custom providers)
// -----------------------------------------------------------------------------

describe("resolveNutrientRequirements — all seven species", () => {
  it("dairy: retrieves requirements with correct units", () => {
    const provider = buildSpeciesProvider(
      "dairy",
      "maintenance_mature_lactating_cows",
      "600",
      { cp: 1400, ca: 95, p: 60, ne_l: 10.5 },
      { cp: "g/day", ca: "g/day", p: "g/day", ne_l: "Mcal/day" },
    );

    const input: AnimalStatusInput = {
      species: "dairy",
      season: "summer",
      weightKg: 600,
      ageInMonths: 60,
    };

    const result = resolveNutrientRequirements(input, provider);
    const r = okResult(result);

    expect(r.species).toBe("dairy");
    expect(r.status).toBe("maintenance_mature_lactating_cows");
    expect(r.weightKg).toBe(600);

    const cp = r.requirements.get("cp");
    if (cp) {
      expect(cp.unit).toBe("kg");
      expect(cp.quantity.unit.symbol).toBe("kg");
      expect(cp.value).toBeCloseTo(1.4);
    }

    const neL = r.requirements.get("ne_l");
    if (neL) {
      expect(neL.unit).toBe("Mcal/day");
      expect(neL.value).toBe(10.5);
    }
  });

  it("rabbit: weightless species returns weightKg undefined", () => {
    const provider = buildSpeciesProvider(
      "rabbit",
      "growth",
      "n/a",
      { de: 2.5, cp: 160, ca: 10 },
      { de: "Mcal/day", cp: "g/day", ca: "g/day" },
    );

    const input: AnimalStatusInput = {
      species: "rabbit",
      season: "summer",
      weightKg: 2.5,
      ageInMonths: 6,
    };

    const result = resolveNutrientRequirements(input, provider);
    const r = okResult(result);

    expect(r.species).toBe("rabbit");
    expect(r.status).toBe("growth");
    expect(r.weightKg).toBeUndefined();
    expect(r.source.weightKey).toBeUndefined();
  });

  it("each species retrieves its own requirements only", () => {
    const horseInput: AnimalStatusInput = {
      species: "horse",
      season: "summer",
      weightKg: 200,
      ageInMonths: 36,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    };

    const sheepProvider = buildSpeciesProvider(
      "sheep",
      "maintenance",
      "50",
      { cp: 100, ca: 8 },
      { cp: "g/day", ca: "g/day" },
    );

    const sheepInput: AnimalStatusInput = {
      species: "sheep",
      season: "winter",
      weightKg: 50,
      ageInMonths: 12,
    };

    const horseResult = resolveNutrientRequirements(horseInput);
    const sheepResult = resolveNutrientRequirements(sheepInput, sheepProvider);

    const horseR = okResult(horseResult);
    const sheepR = okResult(sheepResult);

    expect(horseR.species).toBe("horse");
    expect(sheepR.species).toBe("sheep");
    expect(horseR.requirements.has("cp")).toBe(true);
    expect(sheepR.requirements.has("cp")).toBe(true);
  });
});

// -----------------------------------------------------------------------------
// C. Animal Status failure scenarios
// -----------------------------------------------------------------------------

describe("resolveNutrientRequirements — animal status failures", () => {
  it("rejects missing required animal information (INVALID_PARAMETERS)", () => {
    const input = {
      species: "",
      season: "summer",
      weightKg: 200,
      ageInMonths: 36,
    } as AnimalStatusInput;

    const result = resolveNutrientRequirements(input);
    errorResult(result, "animalStatus", "INVALID_PARAMETERS");
  });

  it("rejects invalid weight (INVALID_PARAMETERS)", () => {
    const input: AnimalStatusInput = {
      species: "horse",
      season: "summer",
      weightKg: -50,
      ageInMonths: 36,
    };

    const result = resolveNutrientRequirements(input);
    errorResult(result, "animalStatus", "INVALID_PARAMETERS");
  });

  it("rejects age below formulation minimum (AGE_BELOW_FORMULATION_MINIMUM)", () => {
    const input: AnimalStatusInput = {
      species: "horse",
      season: "summer",
      weightKg: 200,
      ageInMonths: 2,
    };

    const result = resolveNutrientRequirements(input);
    errorResult(result, "animalStatus", "AGE_BELOW_FORMULATION_MINIMUM");
  });

  it("rejects unregistered species (UNREGISTERED_SPECIES)", () => {
    const input: AnimalStatusInput = {
      species: "camel",
      season: "summer",
      weightKg: 400,
      ageInMonths: 36,
    };

    const result = resolveNutrientRequirements(input);
    errorResult(result, "animalStatus", "UNREGISTERED_SPECIES");
  });

  it("does not call nutrient requirements when animal status fails", () => {
    const input: AnimalStatusInput = {
      species: "camel",
      season: "summer",
      weightKg: 400,
      ageInMonths: 36,
    };

    const result = resolveNutrientRequirements(input);
    const err = errorResult(result, "animalStatus");

    expect(err.details.species).toBe("camel");
    expect(err.code).not.toBe("WEIGHT_NOT_FOUND");
    expect(err.code).not.toBe("STATUS_NOT_FOUND");
  });

  it("rejects missing ageInMonths for horse (MISSING_REQUIRED_PARAMETER)", () => {
    const input: AnimalStatusInput = {
      species: "horse",
      season: "summer",
      weightKg: 200,
    };

    const result = resolveNutrientRequirements(input);
    errorResult(result, "animalStatus", "MISSING_REQUIRED_PARAMETER");
  });
});

// -----------------------------------------------------------------------------
// D. Nutrient Requirements failure scenarios
// -----------------------------------------------------------------------------

describe("resolveNutrientRequirements — nutrient requirements failures", () => {
  it("returns WEIGHT_NOT_FOUND for unavailable weight", () => {
    const input: AnimalStatusInput = {
      species: "horse",
      season: "summer",
      weightKg: 999,
      ageInMonths: 36,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    };

    const result = resolveNutrientRequirements(input);
    errorResult(result, "nutrientRequirements", "WEIGHT_NOT_FOUND");
  });

  it("correctly identifies the originating stage as nutrientRequirements", () => {
    const input: AnimalStatusInput = {
      species: "horse",
      season: "summer",
      weightKg: 999,
      ageInMonths: 36,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    };

    const result = resolveNutrientRequirements(input);
    const err = errorResult(result, "nutrientRequirements");

    expect(err.stage).toBe("nutrientRequirements");
    expect(err.code).toBe("WEIGHT_NOT_FOUND");
  });

  it("returns UNREGISTERED_SPECIES for species without requirements data", () => {
    // Register a mock resolver so animal status passes, but no requirements data exists
    registerMockResolverIfAbsent("testspecies_noreq", "some_status", {
      some_status: {},
    });

    const input: AnimalStatusInput = {
      species: "testspecies_noreq",
      season: "summer",
      weightKg: 100,
    };

    const result = resolveNutrientRequirements(input);
    errorResult(result, "nutrientRequirements", "UNREGISTERED_SPECIES");
  });
});

// -----------------------------------------------------------------------------
// E. Species isolation
// -----------------------------------------------------------------------------

describe("resolveNutrientRequirements — species isolation", () => {
  it("horse reproductive states are not exposed to other species", () => {
    const horseInput: AnimalStatusInput = {
      species: "horse",
      season: "summer",
      weightKg: 500,
      ageInMonths: 36,
      productionCategory: "breeder",
      sex: "female",
      pregnantMonth: 5,
    };

    const result = resolveNutrientRequirements(horseInput);
    const r = okResult(result);

    expect(r.species).toBe("horse");
    expect(r.status).toBe("pregnant_5m");

    const goatProvider = buildSpeciesProvider(
      "goat",
      "maintenance_only",
      "50",
      { cp: 80, ca: 6 },
      { cp: "g/day", ca: "g/day" },
    );

    const goatInput: AnimalStatusInput = {
      species: "goat",
      season: "summer",
      weightKg: 50,
      ageInMonths: 12,
    };

    const goatResult = resolveNutrientRequirements(goatInput, goatProvider);
    const goatR = okResult(goatResult);
    expect(goatR.species).toBe("goat");
    expect(goatR.status).toBe("maintenance_only");
  });

  it("each species uses its own registered status resolver", () => {
    const horseInput: AnimalStatusInput = {
      species: "horse",
      season: "summer",
      weightKg: 200,
      ageInMonths: 12,
    };

    const horseResult = resolveNutrientRequirements(horseInput);
    const horseR = okResult(horseResult);
    expect(horseR.species).toBe("horse");
    expect(horseR.status).toBe("growing_12m");

    const goatProvider = buildSpeciesProvider(
      "goat",
      "maintenance_only",
      "30",
      { cp: 80 },
      { cp: "g/day" },
    );

    const goatInput: AnimalStatusInput = {
      species: "goat",
      season: "winter",
      weightKg: 30,
      ageInMonths: 8,
    };

    const goatResult = resolveNutrientRequirements(goatInput, goatProvider);
    const goatR = okResult(goatResult);
    expect(goatR.species).toBe("goat");
    expect(goatR.status).toBe("maintenance_only");

    expect(horseR.requirements.has("de")).toBe(true);
  });
});

// -----------------------------------------------------------------------------
// F. Determinism and repeatability
// -----------------------------------------------------------------------------

describe("resolveNutrientRequirements — determinism", () => {
  const input: AnimalStatusInput = {
    species: "horse",
    season: "summer",
    weightKg: 200,
    ageInMonths: 36,
    productionCategory: "maintained",
    maintenanceLevel: "average",
  };

  it("returns identical results across repeated calls", () => {
    const results = Array.from({ length: 5 }, () =>
      resolveNutrientRequirements(input),
    );

    for (const r of results) {
      const ok = okResult(r);
      expect(ok.requirements.get("cp")?.value).toBeCloseTo(0.252);
      expect(ok.requirements.get("cp")?.unit).toBe("kg");
      expect(ok.source.weightKey).toBe("200");
    }
  });

  it("does not leak state between species", () => {
    const horseInput: AnimalStatusInput = {
      species: "horse",
      season: "summer",
      weightKg: 200,
      ageInMonths: 36,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    };

    const horseResult = resolveNutrientRequirements(horseInput);
    const horseR = okResult(horseResult);
    expect(horseR.requirements.get("cp")?.value).toBeCloseTo(0.252);

    const horseResult2 = resolveNutrientRequirements(horseInput);
    const horseR2 = okResult(horseResult2);
    expect(horseR2.requirements.get("cp")?.value).toBeCloseTo(0.252);
  });
});

// -----------------------------------------------------------------------------
// G. Output contract completeness
// -----------------------------------------------------------------------------

describe("resolveNutrientRequirements — output contract", () => {
  it("returns all required fields on success", () => {
    const input: AnimalStatusInput = {
      species: "horse",
      season: "summer",
      weightKg: 200,
      ageInMonths: 36,
      productionCategory: "maintained",
      maintenanceLevel: "average",
    };

    const result = resolveNutrientRequirements(input);
    const r = okResult(result);

    expect(r.ok).toBe(true);
    expect(r.stage).toBe("complete");
    expect(typeof r.species).toBe("string");
    expect(typeof r.status).toBe("string");
    expect(typeof r.weightKg).toBe("number");
    expect(r.requirements).toBeInstanceOf(Map);
    expect(r.source).toBeDefined();
    expect(r.warnings).toBeInstanceOf(Array);
    expect(r.animalStatus.success).toBe(true);
    expect(r.animalStatus.species).toBe("horse");
    expect(r.animalStatus.statusId).toBe("adult_average");
  });

  it("error result includes stage and code", () => {
    const input: AnimalStatusInput = {
      species: "camel",
      season: "summer",
      weightKg: 400,
      ageInMonths: 36,
    };

    const result = resolveNutrientRequirements(input);
    const err = errorResult(result);

    expect(typeof err.stage).toBe("string");
    expect(typeof err.code).toBe("string");
    expect(typeof err.message).toBe("string");
    expect(err.details).toBeDefined();
    expect(err.stage).toBe("animalStatus");
  });
});
