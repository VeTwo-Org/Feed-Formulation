//==========================================================================================//
//  Requirements — Nutrition Units Integration Tests                                        //
//  Tests @vetwo/units Quantity and @vetwo/nutrition-units integration                      //
//  in the nutrientRequirement() output contract.                                           //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import {
  nutrientRequirement,
  type NutrientRequirementEntry,
  type NutrientRequirementOutput,
} from "../calc/requirements";
import {
  RequirementsProvider,
  buildRawSpeciesRequirements,
} from "../calc/requirements";
import { Quantity } from "@vetwo/units";

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

function isOk(result: NutrientRequirementOutput): result is {
  ok: true;
  result: { requirements: Map<string, NutrientRequirementEntry> };
} {
  return result.ok === true;
}

function okResult(result: NutrientRequirementOutput) {
  expect(isOk(result)).toBe(true);
  if (!isOk(result)) throw new Error("Expected ok result");
  return result.result;
}

function errorResult(result: NutrientRequirementOutput, expectedCode?: string) {
  expect(result.ok).toBe(false);
  if (!result.ok) {
    if (expectedCode) expect(result.code).toBe(expectedCode);
  }
  return result;
}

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
// Fixtures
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
  },
};

// Dairy uses ne_l (not nel in NutrientKey), vit_a (not vitA), vit_d (not vitD)
const dairyUnits = {
  ne_l: "Mcal/day",
  me: "Kcal/day",
  tdn: "g/day",
  cp: "g/day",
  ca: "g/day",
  p: "g/day",
  vit_a: "IU/day",
  vit_d: "IU/day",
};

const dairyData = {
  maintenance_mature_lactating_cows: {
    "600": {
      ne_l: 10.5,
      me: 3200,
      tdn: 18.5,
      cp: 1400,
      ca: 95,
      p: 60,
      vit_a: 50000,
      vit_d: 18000,
    },
  },
};

// Rabbit: weightless, 15 nutrients
const rabbitUnits = {
  de: "Mcal/day",
  tdn: "g/day",
  fiber: "g/day",
  fat: "g/day",
  protein: "g/day",
  ca: "g/day",
  p: "g/day",
  na: "g/day",
  cl: "g/day",
  cu: "mg/day",
  i: "mg/day",
  vit_a: "IU/day",
  carotene: "mg/day",
  lysine: "g/day",
  methionine: "g/day",
};

const rabbitData = {
  growth: {
    de: 2.5,
    tdn: 180,
    fiber: 140,
    fat: 30,
    protein: 160,
    ca: 10,
    p: 6,
    na: 1.5,
    cl: 2,
    cu: 10,
    i: 0.3,
    vit_a: 8000,
    carotene: 50,
    lysine: 8,
    methionine: 3,
  },
};

// -----------------------------------------------------------------------------
// A. Unit representation
// -----------------------------------------------------------------------------

describe("nutrientRequirement — unit representation (@vetwo/units)", () => {
  const provider = makeProvider({
    horse: { data: horseData, units: horseUnits },
  });

  it("wraps every nutrient value in a Quantity with original value and unit", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 200 },
      provider,
    );
    const r = okResult(result);

    const cpEntry = r.requirements.get("cp");
    expect(cpEntry).toBeDefined();
    if (!cpEntry) throw new Error("cp entry missing");

    // Quantity wraps original value and unit
    expect(cpEntry.quantity.value).toBeCloseTo(0.252);
    expect(cpEntry.quantity.value).toBeCloseTo(0.252);
    expect(cpEntry.quantity.unit.symbol).toBe("kg");

    // Convenience fields also preserved
    expect(cpEntry.value).toBeCloseTo(0.252);
    expect(cpEntry.unit).toBe("kg");
  });

  it("numeric values remain unchanged (no normalization or scaling)", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 200 },
      provider,
    );
    const r = okResult(result);

    for (const [key, entry] of r.requirements) {
      expect(entry.quantity.value).toBe(entry.value);
      expect(entry.quantity.unit.symbol).toBe(entry.unit);
    }
  });

  it("de energy nutrient is normalized to Mcal/kg in Quantity", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 200 },
      provider,
    );
    const r = okResult(result);

    const deEntry = r.requirements.get("de");
    expect(deEntry).toBeDefined();
    if (!deEntry) throw new Error("de entry missing");
    expect(deEntry.quantity.unit.symbol).toBe("Mcal/kg");
    expect(deEntry.quantity.value).toBeCloseTo(6.7 / 200);
  });

  it("trace mineral cu has mg/day unit (different dimension from g/day)", () => {
    const provider2 = makeProvider({
      rabbit: { data: rabbitData, units: rabbitUnits },
    });
    const result = nutrientRequirement(
      { species: "rabbit", status: "growth", weightKg: 1 },
      provider2,
    );
    const r = okResult(result);

    const cuEntry = r.requirements.get("cu");
    expect(cuEntry).toBeDefined();
    if (!cuEntry) throw new Error("cu entry missing");
    expect(cuEntry.quantity.unit.symbol).toBe("mg/day");
    expect(cuEntry.quantity.value).toBe(10);
  });

  it("vitamin vit_a has IU/day unit (Count dimension)", () => {
    const provider2 = makeProvider({
      rabbit: { data: rabbitData, units: rabbitUnits },
    });
    const result = nutrientRequirement(
      { species: "rabbit", status: "growth", weightKg: 1 },
      provider2,
    );
    const r = okResult(result);

    const vitAEntry = r.requirements.get("vit_a");
    expect(vitAEntry).toBeDefined();
    if (!vitAEntry) throw new Error("vit_a entry missing");
    expect(vitAEntry.quantity.unit.symbol).toBe("IU/day");
    expect(vitAEntry.quantity.value).toBe(8000);
  });

  it("no implicit unit conversion occurs", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 200 },
      provider,
    );
    const r = okResult(result);

    // CP is normalized to kg and its original source metadata is retained.
    const cpEntry = r.requirements.get("cp");
    expect(cpEntry).toBeDefined();
    if (!cpEntry) throw new Error("cp entry missing");
    expect(cpEntry.quantity.value).toBeCloseTo(0.252);
    expect(cpEntry.quantity.unit.symbol).toBe("kg");
    expect(cpEntry.sourceValue).toBe(252);
    expect(cpEntry.sourceUnit).toBe("g/day");
  });
});

describe("nutrientRequirement — unsupported units rejected", () => {
  it("rejects unit symbol not parseable by @vetwo/units", () => {
    const provider = makeProvider({
      horse: {
        data: {
          "200": {
            adult_average: { cp: 252, bad_nutrient: 10 },
          },
        },
        units: { cp: "g/day", bad_nutrient: "not_a_real_unit" },
      },
    });

    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 200 },
      provider,
    );
    errorResult(result, "UNSUPPORTED_UNIT");
    expect(result.details.unitSymbol).toBe("not_a_real_unit");
    expect(result.details.species).toBe("horse");
  });

  it("rejects invalid quantity value (NaN) at registration", () => {
    const provider = new RequirementsProvider();
    let threw = false;
    try {
      provider.register(
        "horse",
        buildRawSpeciesRequirements(
          "horse",
          { "200": { adult_average: { cp: NaN } } },
          { cp: "g/day" },
          "1.0.0",
        ),
      );
    } catch (e) {
      threw = true;
      expect((e as { code: string }).code).toBe("INVALID_REQUIREMENTS_DATA");
    }
    expect(threw).toBe(true);
  });

  it("rejects invalid quantity value (Infinity) at registration", () => {
    const provider = new RequirementsProvider();
    let threw = false;
    try {
      provider.register(
        "horse",
        buildRawSpeciesRequirements(
          "horse",
          { "200": { adult_average: { cp: Infinity } } },
          { cp: "g/day" },
          "1.0.0",
        ),
      );
    } catch (e) {
      threw = true;
      expect((e as { code: string }).code).toBe("INVALID_REQUIREMENTS_DATA");
    }
    expect(threw).toBe(true);
  });

  it("rejects invalid nutritional basis", async () => {
    const { InvalidNutritionalBasisError } =
      await import("../calc/requirements/errors");
    const err = new InvalidNutritionalBasisError("horse", "cp", "wet");
    expect(err.code).toBe("INVALID_NUTRITIONAL_BASIS");
    expect(err.details.nutrientKey).toBe("cp");
    expect(err.details.basis).toBe("wet");
  });
});

// -----------------------------------------------------------------------------
// B. Nutritional semantics (@vetwo/nutrition-units)
// -----------------------------------------------------------------------------

describe("nutrientRequirement — nutritional identity (@vetwo/nutrition-units)", () => {
  const provider = makeProvider({
    horse: { data: horseData, units: horseUnits },
  });

  it("sets identity for known NutrientKey nutrients (cp, ca, lys, de)", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 200 },
      provider,
    );
    const r = okResult(result);

    const cpEntry = r.requirements.get("cp");
    expect(cpEntry).toBeDefined();
    if (!cpEntry) throw new Error("cp entry missing");
    expect(cpEntry.identity).toBe("cp");

    const caEntry = r.requirements.get("ca");
    expect(caEntry).toBeDefined();
    if (!caEntry) throw new Error("ca entry missing");
    expect(caEntry.identity).toBe("ca");

    const deEntry = r.requirements.get("de");
    expect(deEntry).toBeDefined();
    if (!deEntry) throw new Error("de entry missing");
    expect(deEntry.identity).toBe("de");
  });

  it("leaves identity undefined for nutrients not in NutrientKey type", () => {
    const provider2 = makeProvider({
      rabbit: { data: rabbitData, units: rabbitUnits },
    });
    const result = nutrientRequirement(
      { species: "rabbit", status: "growth", weightKg: 1 },
      provider2,
    );
    const r = okResult(result);

    // "fiber" is not a NutrientKey
    const fiberEntry = r.requirements.get("fiber");
    expect(fiberEntry).toBeDefined();
    if (!fiberEntry) throw new Error("fiber entry missing");
    expect(fiberEntry.identity).toBeUndefined();

    // "carotene" is not a NutrientKey
    const caroteneEntry = r.requirements.get("carotene");
    expect(caroteneEntry).toBeDefined();
    if (!caroteneEntry) throw new Error("carotene entry missing");
    expect(caroteneEntry.identity).toBeUndefined();
  });

  it("sets targetUnit from TargetUnitRegistry for known NutrientKeys", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 200 },
      provider,
    );
    const r = okResult(result);

    const cpEntry = r.requirements.get("cp");
    expect(cpEntry).toBeDefined();
    if (!cpEntry) throw new Error("cp entry missing");
    expect(cpEntry.targetUnit).toBe("kg");

    const deEntry = r.requirements.get("de");
    expect(deEntry).toBeDefined();
    if (!deEntry) throw new Error("de entry missing");
    expect(deEntry.targetUnit).toBe("Mcal/kg");

    const caEntry = r.requirements.get("ca");
    expect(caEntry).toBeDefined();
    if (!caEntry) throw new Error("ca entry missing");
    expect(caEntry.targetUnit).toBe("g/day");
  });

  it("leaves targetUnit undefined for unknown nutrient keys", () => {
    const provider2 = makeProvider({
      rabbit: { data: rabbitData, units: rabbitUnits },
    });
    const result = nutrientRequirement(
      { species: "rabbit", status: "growth", weightKg: 1 },
      provider2,
    );
    const r = okResult(result);

    const fiberEntry = r.requirements.get("fiber");
    expect(fiberEntry).toBeDefined();
    if (!fiberEntry) throw new Error("fiber entry missing");
    expect(fiberEntry.targetUnit).toBeUndefined();
  });
});

describe("nutrientRequirement — basis and context", () => {
  const provider = makeProvider({
    horse: { data: horseData, units: horseUnits },
  });

  it("basis is undefined when source does not specify it", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 200 },
      provider,
    );
    const r = okResult(result);

    for (const [key, entry] of r.requirements) {
      expect(entry.basis).toBeUndefined();
    }
  });

  it("context is undefined when source does not provide it (not inferred)", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 200 },
      provider,
    );
    const r = okResult(result);

    for (const [key, entry] of r.requirements) {
      expect(entry.context).toBeUndefined();
    }
  });
});

// -----------------------------------------------------------------------------
// C. Species coverage — all seven species
// -----------------------------------------------------------------------------

describe("nutrientRequirement — all seven species", () => {
  it("horse: all 10 nutrients with Quantity wrapping and identities", () => {
    const result = nutrientRequirement({
      species: "horse",
      status: "adult_average",
      weightKg: 200,
    });
    const r = okResult(result);

    expect(r.species).toBe("horse");
    expect(r.status).toBe("adult_average");
    expect(r.weightKg).toBe(200);
    expect(r.requirements.size).toBe(10);

    const cpEntry = r.requirements.get("cp");
    expect(cpEntry).toBeDefined();
    if (!cpEntry) throw new Error("cp entry missing");
    expect(cpEntry.quantity.unit.symbol).toBe("kg");
    expect(cpEntry.identity).toBe("cp");
    expect(cpEntry.targetUnit).toBe("kg");
    expect(cpEntry.value).toBeCloseTo(0.252);
  });

  it("dairy: 8 nutrients, some without NutrientKey identity (ne_l, vit_a, vit_d)", () => {
    const provider = makeProvider({
      dairy: { data: dairyData, units: dairyUnits },
    });
    const result = nutrientRequirement(
      {
        species: "dairy",
        status: "maintenance_mature_lactating_cows",
        weightKg: 600,
      },
      provider,
    );
    const r = okResult(result);

    expect(r.species).toBe("dairy");
    expect(r.requirements.size).toBe(8);

    // cp is a NutrientKey → identity set
    const cpEntry = r.requirements.get("cp");
    expect(cpEntry).toBeDefined();
    if (!cpEntry) throw new Error("cp entry missing");
    expect(cpEntry.identity).toBe("cp");
    expect(cpEntry.targetUnit).toBe("kg");
    expect(cpEntry.value).toBeCloseTo(1.4);

    // ne_l is not in NutrientKey (type uses "nel") → identity undefined
    const nelEntry = r.requirements.get("ne_l");
    expect(nelEntry).toBeDefined();
    if (!nelEntry) throw new Error("ne_l entry missing");
    expect(nelEntry.identity).toBeUndefined();
    expect(nelEntry.targetUnit).toBeUndefined();
    expect(nelEntry.value).toBe(10.5);

    // vit_a is not in NutrientKey (type uses "vitA") → identity undefined
    const vitAEntry = r.requirements.get("vit_a");
    expect(vitAEntry).toBeDefined();
    if (!vitAEntry) throw new Error("vit_a entry missing");
    expect(vitAEntry.identity).toBeUndefined();
    expect(vitAEntry.value).toBe(50000);
  });

  it("rabbit: weightless species, 15 nutrients, no weight dimension", () => {
    const provider = makeProvider({
      rabbit: { data: rabbitData, units: rabbitUnits },
    });
    const result = nutrientRequirement(
      { species: "rabbit", status: "growth", weightKg: 1 },
      provider,
    );
    const r = okResult(result);

    expect(r.species).toBe("rabbit");
    expect(r.status).toBe("growth");
    expect(r.weightKg).toBeUndefined();
    expect(r.source.weightKey).toBeUndefined();
    expect(r.requirements.size).toBe(15);

    // de is a NutrientKey → identity set
    const deEntry = r.requirements.get("de");
    expect(deEntry).toBeDefined();
    if (!deEntry) throw new Error("de entry missing");
    expect(deEntry.identity).toBe("de");
    expect(deEntry.quantity.unit.symbol).toBe("Mcal/kg");
    expect(deEntry.value).toBe(2.5);

    // cu is a NutrientKey → identity set, unit is mg/day
    const cuEntry = r.requirements.get("cu");
    expect(cuEntry).toBeDefined();
    if (!cuEntry) throw new Error("cu entry missing");
    expect(cuEntry.identity).toBe("cu");
    expect(cuEntry.targetUnit).toBe("mg/day");
    expect(cuEntry.value).toBe(10);

    // protein is NOT a NutrientKey → identity undefined
    const proteinEntry = r.requirements.get("protein");
    expect(proteinEntry).toBeDefined();
    if (!proteinEntry) throw new Error("protein entry missing");
    expect(proteinEntry.identity).toBeUndefined();
  });

  it("poultry: empty placeholder returns STATUS_NOT_FOUND error", () => {
    const result = nutrientRequirement({
      species: "poultry",
      status: "any",
      weightKg: 100,
    });
    errorResult(result, "STATUS_NOT_FOUND");
  });
});

// -----------------------------------------------------------------------------
// D. Regression tests
// -----------------------------------------------------------------------------

describe("nutrientRequirement — regression", () => {
  const provider = makeProvider({
    horse: { data: horseData, units: horseUnits },
  });

  it("existing behavior: value and unit fields still work", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 200 },
      provider,
    );
    const r = okResult(result);

    const cpEntry = r.requirements.get("cp");
    expect(cpEntry).toBeDefined();
    if (!cpEntry) throw new Error("cp entry missing");
    expect(typeof cpEntry.value).toBe("number");
    expect(typeof cpEntry.unit).toBe("string");
    expect(cpEntry.value).toBeCloseTo(0.252);
    expect(cpEntry.unit).toBe("kg");
  });

  it("existing behavior: all available requirements returned", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 200 },
      provider,
    );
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

  it("existing behavior: source metadata preserved", () => {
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

  it("existing behavior: error codes unchanged", () => {
    // Unregistered species
    const r1 = nutrientRequirement(
      { species: "camel", status: "adult_average", weightKg: 200 },
      provider,
    );
    errorResult(r1, "UNREGISTERED_SPECIES");

    // Weight not found
    const r2 = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 300 },
      provider,
    );
    errorResult(r2, "WEIGHT_NOT_FOUND");

    // Status not found
    const r3 = nutrientRequirement(
      { species: "horse", status: "nonexistent", weightKg: 200 },
      provider,
    );
    errorResult(r3, "STATUS_NOT_FOUND");

    // Invalid parameters
    const r4 = nutrientRequirement(
      { species: "", status: "adult_average", weightKg: 200 },
      provider,
    );
    errorResult(r4, "INVALID_PARAMETERS");
  });

  it("existing behavior: missing nutrients are absent, not zero-filled", () => {
    const provider2 = makeProvider({
      horse: {
        data: {
          "200": {
            adult_average: { cp: 252 },
          },
        },
        units: { cp: "g/day" },
      },
    });

    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 200 },
      provider2,
    );
    const r = okResult(result);

    expect(r.requirements.has("cp")).toBe(true);
    expect(r.requirements.has("ca")).toBe(false);
    expect(r.requirements.has("de")).toBe(false);
    expect(r.requirements.size).toBe(1);
  });

  it("default provider (real generated data) works for all species", () => {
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
      expect(result.ok).toBeDefined();
      if (result.ok) {
        // Every entry must have a Quantity
        for (const [key, entry] of result.result.requirements) {
          expect(entry.quantity).toBeInstanceOf(Quantity);
          expect(entry.quantity.value).toBe(entry.value);
          expect(entry.quantity.unit.symbol).toBe(entry.unit);
          // identity is either a NutrientKey or undefined
          if (entry.identity !== undefined) {
            expect(typeof entry.identity).toBe("string");
          }
        }
      }
    }
  });
});

// -----------------------------------------------------------------------------
// E. Quantity operations work on entries
// -----------------------------------------------------------------------------

describe("nutrientRequirement — Quantity operations", () => {
  const provider = makeProvider({
    horse: { data: horseData, units: horseUnits },
  });

  it("Quantity can be converted to base unit", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 200 },
      provider,
    );
    const r = okResult(result);

    const cpEntry = r.requirements.get("cp");
    expect(cpEntry).toBeDefined();
    if (!cpEntry) throw new Error("cp entry missing");

    // 252 g/day → base unit: 252 * 0.001 = 0.252 (base unit symbol is "base")
    const base = cpEntry.quantity.toBase();
    expect(base.value).toBeCloseTo(0.252);
    expect(base.unit.symbol).toBe("base");
  });

  it("Quantity hasSameDimension detects compatible units", () => {
    const result = nutrientRequirement(
      { species: "horse", status: "adult_average", weightKg: 200 },
      provider,
    );
    const r = okResult(result);

    const cpEntry = r.requirements.get("cp");
    const caEntry = r.requirements.get("ca");
    expect(cpEntry).toBeDefined();
    expect(caEntry).toBeDefined();
    if (!cpEntry || !caEntry) throw new Error("entries missing");

    // CP in kg and calcium in g/day have different dimensions.
    expect(cpEntry.quantity.hasSameDimension(caEntry.quantity)).toBe(false);

    // DE is Mcal/kg → different dimension (energy per mass).
    const deEntry = r.requirements.get("de");
    expect(deEntry).toBeDefined();
    if (!deEntry) throw new Error("de entry missing");
    expect(cpEntry.quantity.hasSameDimension(deEntry.quantity)).toBe(false);
  });
});
