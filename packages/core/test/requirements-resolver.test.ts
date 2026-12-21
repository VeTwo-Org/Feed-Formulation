//==========================================================================================//
//  Requirements — Resolver Tests                                                           //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import {
  nutrientRequirement,
  inputFromAnimalStatus,
  type NutrientRequirementInput,
  type NutrientRequirementOutput,
} from "../calc/requirements";
import {
  RequirementsProvider,
  buildRawSpeciesRequirements,
  createRequirementsProvider,
} from "../calc/requirements";

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

function isOk(result: NutrientRequirementOutput): result is {
  ok: true;
  result: Extract<NutrientRequirementOutput, { ok: true }>["result"];
} {
  return result.ok === true;
}

function isError(
  result: NutrientRequirementOutput,
): result is { ok: false; code: string } {
  return result.ok === false;
}

function okResult(result: NutrientRequirementOutput) {
  expect(isOk(result)).toBe(true);
  if (!isOk(result)) throw new Error("Expected ok result");
  return result.result;
}

function errorResult(result: NutrientRequirementOutput, expectedCode?: string) {
  expect(isError(result)).toBe(true);
  if (!isError(result)) throw new Error("Expected error result");
  if (expectedCode) expect(result.code).toBe(expectedCode);
  return result;
}

// -----------------------------------------------------------------------------
// Horse fixture data (from generated package)
// -----------------------------------------------------------------------------

const horseUnits = {
  ca: "g/day",
  cl: "g/day",
  cp: "g/day",
  de: "Mcal/day",
  k: "g/day",
  lys: "g/day",
  mg: "g/day",
  na: "g/day",
  p: "g/day",
  s: "g/day",
};

const horseData = {
  "200": {
    adult_average: {
      ca: 8,
      cl: 16,
      cp: 252,
      de: 6.7,
      k: 10,
      lys: 10.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6,
    },
    adult_high: {
      ca: 8,
      cl: 16,
      cp: 288,
      de: 7.3,
      k: 10,
      lys: 12.4,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6,
    },
    adult_minimum: {
      ca: 8,
      cl: 16,
      cp: 216,
      de: 6.1,
      k: 10,
      lys: 9.3,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6,
    },
  },
  "400": {
    adult_average: {
      ca: 16,
      cl: 32,
      cp: 504,
      de: 13.3,
      k: 20,
      lys: 21.7,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12,
    },
  },
};

// -----------------------------------------------------------------------------
// Custom provider helpers
// -----------------------------------------------------------------------------

function makeProvider(
  speciesData: Record<string, { data: unknown; units: Record<string, string> }>,
): RequirementsProvider {
  const provider = new RequirementsProvider();
  for (const [species, { data, units }] of Object.entries(speciesData)) {
    provider.register(
      species as any,
      buildRawSpeciesRequirements(species as any, data, units, "1.0.0"),
    );
  }
  return provider;
}

// -----------------------------------------------------------------------------
// Default provider integration tests (real generated data)
// -----------------------------------------------------------------------------

describe("nutrientRequirement — default provider (real data)", () => {
  it("retrieves horse adult_average at 200 kg", () => {
    const result = nutrientRequirement({
      species: "horse",
      status: "adult_average",
      weightKg: 200,
    });
    const r = okResult(result);
    expect(r.species).toBe("horse");
    expect(r.status).toBe("adult_average");
    expect(r.weightKg).toBe(200);
    expect(r.requirements.get("cp")?.value).toBeCloseTo(0.252);
    expect(r.requirements.get("cp")?.unit).toBe("kg");
    expect(r.requirements.get("de")?.value).toBeCloseTo(6.7 / 200);
    expect(r.requirements.get("de")?.unit).toBe("Mcal/kg");
    expect(r.requirements.get("ca")?.value).toBe(8);
    expect(r.requirements.get("ca")?.unit).toBe("g/day");
    expect(r.source.format).toBe("typescript");
    expect(r.source.species).toBe("horse");
    expect(r.source.weightKey).toBe("200");
  });

  it("retrieves horse adult_high at 200 kg", () => {
    const result = nutrientRequirement({
      species: "horse",
      status: "adult_high",
      weightKg: 200,
    });
    const r = okResult(result);
    expect(r.requirements.get("cp")?.value).toBeCloseTo(0.288);
    expect(r.requirements.get("de")?.value).toBeCloseTo(7.3 / 200);
  });

  it("retrieves horse adult_average at 400 kg", () => {
    const result = nutrientRequirement({
      species: "horse",
      status: "adult_average",
      weightKg: 400,
    });
    const r = okResult(result);
    expect(r.weightKg).toBe(400);
    expect(r.requirements.get("cp")?.value).toBeCloseTo(0.504);
    expect(r.requirements.get("de")?.value).toBeCloseTo(13.3 / 400);
  });

  it("returns all 10 nutrients for horse", () => {
    const result = nutrientRequirement({
      species: "horse",
      status: "adult_average",
      weightKg: 200,
    });
    const r = okResult(result);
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
  });

  it("handles all seven species without throwing", () => {
    for (const species of [
      "horse",
      "dairy",
      "beef",
      "goat",
      "sheep",
      "rabbit",
      "poultry",
    ]) {
      const result = nutrientRequirement({
        species,
        status: "any",
        weightKg: 100,
      });
      // Should not throw; either ok or a structured error
      expect(result.ok).toBeDefined();
      if (!result.ok) {
        // Dairy has a pre-existing ne_l/nel unit inconsistency in source data
        expect([
          "UNREGISTERED_SPECIES",
          "WEIGHT_NOT_FOUND",
          "STATUS_NOT_FOUND",
          "UNDECLARED_UNIT",
        ]).toContain(result.code);
      }
    }
  });
});

// -----------------------------------------------------------------------------
// Input validation tests
// -----------------------------------------------------------------------------

describe("nutrientRequirement — input validation", () => {
  const provider = makeProvider({
    horse: { data: horseData, units: horseUnits },
  });

  it("rejects empty species", () => {
    const result = nutrientRequirement(
      { species: "", status: "adult_average", weightKg: 200 },
      provider,
    );
    errorResult(result, "INVALID_PARAMETERS");
  });

  it("rejects non-string species", () => {
    const result = nutrientRequirement(
      { species: 123 as any, status: "adult_average", weightKg: 200 },
      provider,
    );
    errorResult(result, "INVALID_PARAMETERS");
  });

  it("rejects unregistered species", () => {
    const result = nutrientRequirement(
      { species: "camel", status: "adult_average", weightKg: 200 },
      provider,
    );
    errorResult(result, "UNREGISTERED_SPECIES");
    expect(result.details.species).toBe("camel");
  });

  it("rejects empty status", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "", weightKg: 200 },
      provider,
    );
    errorResult(result, "INVALID_PARAMETERS");
  });

  it("rejects missing status", () => {
    const result = nutrientRequirement(
      { species: "horse", weightKg: 200 } as any,
      provider,
    );
    errorResult(result, "INVALID_PARAMETERS");
  });

  it("rejects zero weight", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 0 },
      provider,
    );
    errorResult(result, "INVALID_PARAMETERS");
  });

  it("rejects negative weight", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: -50 },
      provider,
    );
    errorResult(result, "INVALID_PARAMETERS");
  });

  it("rejects NaN weight", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: NaN },
      provider,
    );
    errorResult(result, "INVALID_PARAMETERS");
  });

  it("rejects Infinity weight", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: Infinity },
      provider,
    );
    errorResult(result, "INVALID_PARAMETERS");
  });

  it("rejects non-numeric weight", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: "200" as any },
      provider,
    );
    errorResult(result, "INVALID_PARAMETERS");
  });

  it("accepts fractional weights if they match a weight key", () => {
    // 200.5 doesn't match any horse weight key, so WEIGHT_NOT_FOUND
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 200.5 },
      provider,
    );
    errorResult(result, "WEIGHT_NOT_FOUND");
  });

  it("rejects status from another species", () => {
    // horse provider only has horse data, so "growth" (rabbit status) won't be found
    const result = nutrientRequirement(
      { species: "horse", status: "growth", weightKg: 200 },
      provider,
    );
    errorResult(result, "STATUS_NOT_FOUND");
  });
});

// -----------------------------------------------------------------------------
// Lookup tests
// -----------------------------------------------------------------------------

describe("nutrientRequirement — lookup", () => {
  const provider = makeProvider({
    horse: { data: horseData, units: horseUnits },
  });

  it("exact weight match returns correct record", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 200 },
      provider,
    );
    const r = okResult(result);
    expect(r.weightKg).toBe(200);
    expect(r.requirements.get("cp")?.value).toBeCloseTo(0.252);
  });

  it("missing weight returns WEIGHT_NOT_FOUND", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 300 },
      provider,
    );
    errorResult(result, "WEIGHT_NOT_FOUND");
    expect(result.details.availableWeights).toContain(200);
    expect(result.details.availableWeights).toContain(400);
  });

  it("weight below range returns WEIGHT_NOT_FOUND", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 100 },
      provider,
    );
    errorResult(result, "WEIGHT_NOT_FOUND");
  });

  it("weight above range returns WEIGHT_NOT_FOUND", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 900 },
      provider,
    );
    errorResult(result, "WEIGHT_NOT_FOUND");
  });

  it("missing status at existing weight returns STATUS_NOT_FOUND", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "nonexistent", weightKg: 200 },
      provider,
    );
    errorResult(result, "STATUS_NOT_FOUND");
    expect(result.details.availableStatuses).toContain("adult_average");
    expect(result.details.availableStatuses).toContain("adult_high");
    expect(result.details.availableStatuses).toContain("adult_minimum");
  });

  it("different nutrient sets between species", () => {
    const provider2 = makeProvider({
      horse: { data: horseData, units: horseUnits },
      rabbit: {
        data: {
          growth: { de: 2.5, cp: 180, ca: 12 },
          maintenance: { de: 2.0, cp: 140, ca: 8 },
        },
        units: { de: "Mcal/day", cp: "g/day", ca: "g/day" },
      },
    });

    const horseResult = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 200 },
      provider2,
    );
    const horseR = okResult(horseResult);
    expect(horseR.requirements.has("de")).toBe(true);
    expect(horseR.requirements.has("fiber")).toBe(false);

    const rabbitResult = nutrientRequirement(
      { species: "rabbit", status: "growth", weightKg: 1 },
      provider2,
    );
    const rabbitR = okResult(rabbitResult);
    expect(rabbitR.requirements.has("de")).toBe(true);
    expect(rabbitR.requirements.get("de")?.unit).toBe("Mcal/kg");
  });

  it("different status sets between species", () => {
    const provider2 = makeProvider({
      horse: { data: horseData, units: horseUnits },
      sheep: {
        data: {
          requirements: {
            maintenance: { "50": { dm: 1.2, cp: 80, ca: 4, p: 3 } },
          },
        },
        units: { dm: "kg/day", cp: "g/day", ca: "g/day", p: "g/day" },
      },
    });

    const horseStatuses = provider2.listStatuses("horse", 200);
    expect(horseStatuses).toContain("adult_average");
    expect(horseStatuses).toContain("adult_high");
    expect(horseStatuses).toContain("adult_minimum");

    const sheepStatuses = provider2.listStatuses("sheep", 50);
    expect(sheepStatuses).toContain("maintenance");
  });
});

// -----------------------------------------------------------------------------
// Unit preservation tests
// -----------------------------------------------------------------------------

describe("nutrientRequirement — unit preservation", () => {
  const provider = makeProvider({
    horse: { data: horseData, units: horseUnits },
  });

  it("preserves unit for every nutrient", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 200 },
      provider,
    );
    const r = okResult(result);
    for (const [key, entry] of r.requirements) {
      expect(entry.unit).toBe(
        key === "cp" ? "kg" : key === "de" ? "Mcal/kg" : horseUnits[key],
      );
      expect(typeof entry.value).toBe("number");
      expect(entry.key).toBe(key);
    }
  });

  it("unit is a string, not a Quantity (phase 02: no calculation)", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 200 },
      provider,
    );
    const r = okResult(result);
    const cp = r.requirements.get("cp");
    expect(cp).toBeDefined();
    expect(typeof cp!.unit).toBe("string");
    expect(cp!.unit).toBe("kg");
  });
});

// -----------------------------------------------------------------------------
// Source metadata tests
// -----------------------------------------------------------------------------

describe("nutrientRequirement — source metadata", () => {
  const provider = makeProvider({
    horse: { data: horseData, units: horseUnits },
  });

  it("returns source metadata", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 200 },
      provider,
    );
    const r = okResult(result);
    expect(r.source.species).toBe("horse");
    expect(r.source.weightKey).toBe("200");
    expect(r.source.file).toBe("horse/requirements.json");
    expect(r.source.dataVersion).toBe("1.0.0");
    expect(r.source.format).toBe("typescript");
  });

  it("weightKey is undefined for weightless species", () => {
    const provider2 = makeProvider({
      rabbit: {
        data: {
          growth: { de: 2.5, cp: 180 },
        },
        units: { de: "Mcal/day", cp: "g/day" },
      },
    });
    const result = nutrientRequirement(
      { species: "rabbit", status: "growth", weightKg: 1 },
      provider2,
    );
    const r = okResult(result);
    expect(r.weightKg).toBeUndefined();
    expect(r.source.weightKey).toBeUndefined();
  });
});

// -----------------------------------------------------------------------------
// No partial success on invalid data
// -----------------------------------------------------------------------------

describe("nutrientRequirement — error integrity", () => {
  it("never returns partial success after validation failure", () => {
    const provider = makeProvider({
      horse: { data: horseData, units: horseUnits },
    });

    // Invalid species → error, not partial
    const r1 = nutrientRequirement(
      { species: "camel", status: "adult_average", weightKg: 200 },
      provider,
    );
    expect(isError(r1)).toBe(true);
    if (isOk(r1)) throw new Error("Should not be ok");

    // Invalid weight → error, not partial
    const r2 = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: -1 },
      provider,
    );
    expect(isError(r2)).toBe(true);
    if (isOk(r2)) throw new Error("Should not be ok");

    // Missing status → error, not partial
    const r3 = nutrientRequirement(
      { species: "horse", status: "nope", weightKg: 200 },
      provider,
    );
    expect(isError(r3)).toBe(true);
    if (isOk(r3)) throw new Error("Should not be ok");
  });
});

// -----------------------------------------------------------------------------
// Animal Status integration tests
// -----------------------------------------------------------------------------

describe("nutrientRequirement — Animal Status integration", () => {
  const provider = makeProvider({
    horse: { data: horseData, units: horseUnits },
  });

  it("inputFromAnimalStatus extracts fields from success result", () => {
    const statusResult = {
      success: true,
      species: "horse",
      statusId: "adult_average",
      weightKg: 200,
      statusDefinition: { cp: 252 },
      parametersUsed: { ageInMonths: 36 },
    };

    const input = inputFromAnimalStatus(statusResult);
    expect(input.species).toBe("horse");
    expect(input.status).toBe("adult_average");
    expect(input.weightKg).toBe(200);

    const result = nutrientRequirement(input, provider);
    const r = okResult(result);
    expect(r.species).toBe("horse");
    expect(r.status).toBe("adult_average");
    expect(r.requirements.get("cp")?.value).toBeCloseTo(0.252);
  });

  it("inputFromAnimalStatus throws on error result", () => {
    const statusResult = {
      success: false,
      code: "UNREGISTERED_SPECIES",
      message: "No resolver registered for species 'camel'.",
      species: "camel",
    };

    expect(() => inputFromAnimalStatus(statusResult as any)).toThrow();
  });

  it("inputFromAnimalStatus throws on missing weight", () => {
    const statusResult = {
      success: true,
      species: "horse",
      statusId: "adult_average",
      weightKg: undefined as any,
    };

    expect(() => inputFromAnimalStatus(statusResult as any)).toThrow();
  });

  it("works end-to-end with Animal Status success result", () => {
    const statusResult = {
      success: true,
      species: "horse",
      statusId: "adult_average",
      weightKg: 400,
    };

    const input = inputFromAnimalStatus(statusResult as any);
    const result = nutrientRequirement(input, provider);
    const r = okResult(result);
    expect(r.weightKg).toBe(400);
    expect(r.requirements.get("cp")?.value).toBeCloseTo(0.504);
  });
});

// -----------------------------------------------------------------------------
// Determinism
// -----------------------------------------------------------------------------

describe("nutrientRequirement — determinism", () => {
  const provider = makeProvider({
    horse: { data: horseData, units: horseUnits },
  });

  it("returns identical results across repeated calls", () => {
    const results = Array.from({ length: 10 }, () =>
      nutrientRequirement(
        { species: "horse", status: "adult_average", weightKg: 200 },
        provider,
      ),
    );

    for (const r of results) {
      expect(isOk(r)).toBe(true);
      if (isOk(r)) {
        expect(r.result.requirements.get("cp")?.value).toBeCloseTo(0.252);
        expect(r.result.source.weightKey).toBe("200");
      }
    }
  });
});
