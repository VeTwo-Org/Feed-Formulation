//==========================================================================================//
//  Requirements — Provider Tests                                                           //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import {
  RequirementsProvider,
  UnregisteredSpeciesError,
  WeightNotFoundError,
  StatusNotFoundError,
  InvalidRequirementsDataError,
  MissingRequirementsUnitsError,
  createRequirementsProvider,
  buildRawSpeciesRequirements,
  type RawSpeciesRequirements,
} from "../calc/requirements";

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

const rabbitUnits = {
  de: "Mcal/day",
  tdn: "g/day",
  cp: "g/day",
  fiber: "%",
  fat: "%",
  protein: "%",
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

const poultryUnits = {};

function horseRaw(dataVersion?: string): RawSpeciesRequirements {
  return buildRawSpeciesRequirements(
    "horse",
    {
      "400": {
        adult_average: { ca: 16, cp: 504, de: 13.3 },
        adult_high: { ca: 16, cp: 576, de: 14.5 },
      },
      "500": {
        adult_average: { ca: 20, cp: 630, de: 16.7 },
      },
    },
    horseUnits,
    dataVersion,
  );
}

function rabbitRaw(): RawSpeciesRequirements {
  return buildRawSpeciesRequirements(
    "rabbit",
    {
      growth: { de: 2.5, cp: 180, ca: 12 },
      maintenance: { de: 2.0, cp: 140, ca: 8 },
    },
    rabbitUnits,
  );
}

function emptySpeciesRaw(): RawSpeciesRequirements {
  return buildRawSpeciesRequirements("poultry", {}, poultryUnits);
}

// -----------------------------------------------------------------------------
// Registration
// -----------------------------------------------------------------------------

describe("provider registration", () => {
  it("registers a species and lists it", () => {
    const provider = new RequirementsProvider();
    provider.register("horse", horseRaw());
    expect(provider.listSpecies()).toContain("horse");
    expect(provider.hasSpecies("horse")).toBe(true);
    expect(provider.hasSpecies("dairy")).toBe(false);
  });

  it("rejects duplicate registration", () => {
    const provider = new RequirementsProvider();
    provider.register("horse", horseRaw());
    expect(() => provider.register("horse", horseRaw())).toThrow(
      InvalidRequirementsDataError,
    );
  });

  it("allows empty units for placeholder species (e.g. poultry)", () => {
    const provider = new RequirementsProvider();
    expect(() => provider.register("poultry", emptySpeciesRaw())).not.toThrow();
    expect(provider.listSpecies()).toContain("poultry");
  });

  it("throws UndeclaredUnitError when data has nutrients but no unit declarations", () => {
    const provider = new RequirementsProvider();
    const bad = buildRawSpeciesRequirements(
      "horse",
      { "400": { adult_average: { unknown_nutrient: 500 } } },
      horseUnits,
    );
    expect(() => provider.register("horse", bad)).toThrow();
  });

  it("createRequirementsProvider registers all species", () => {
    const provider = createRequirementsProvider({
      horse: horseRaw(),
      rabbit: rabbitRaw(),
      poultry: emptySpeciesRaw(),
    });
    expect(provider.listSpecies()).toEqual(["horse", "poultry", "rabbit"]);
  });
});

// -----------------------------------------------------------------------------
// List species / weights / statuses
// -----------------------------------------------------------------------------

describe("provider listing", () => {
  const provider = new RequirementsProvider();
  provider.register("horse", horseRaw());
  provider.register("rabbit", rabbitRaw());
  provider.register("poultry", emptySpeciesRaw());

  it("lists all registered species", () => {
    expect(provider.listSpecies()).toEqual(["horse", "poultry", "rabbit"]);
  });

  it("lists weights for horse", () => {
    expect(provider.listWeights("horse")).toEqual([400, 500]);
  });

  it("lists statuses for horse at weight 400", () => {
    expect(provider.listStatuses("horse", 400)).toEqual([
      "adult_average",
      "adult_high",
    ]);
  });

  it("lists statuses for rabbit (no weight)", () => {
    expect(provider.listStatusesWithoutWeight("rabbit")).toEqual([
      "growth",
      "maintenance",
    ]);
  });

  it("throws UnregisteredSpeciesError for unknown species", () => {
    expect(() => provider.listSpecies()).not.toThrow();
    expect(() => provider.listWeights("camel")).toThrow(
      UnregisteredSpeciesError,
    );
  });

  it("throws WeightNotFoundError for unknown weight", () => {
    expect(() => provider.listStatuses("horse", 999)).toThrow(
      WeightNotFoundError,
    );
  });
});

// -----------------------------------------------------------------------------
// Get requirements
// -----------------------------------------------------------------------------

describe("provider getRequirements", () => {
  const provider = new RequirementsProvider();
  provider.register("horse", horseRaw());
  provider.register("rabbit", rabbitRaw());

  it("retrieves exact record for horse at weight 400, adult_average", () => {
    const result = provider.getRequirements("horse", 400, "adult_average");
    expect(result.species).toBe("horse");
    expect(result.weightKg).toBe(400);
    expect(result.statusId).toBe("adult_average");
    const ca = result.nutrients.get("ca");
    expect(ca).toBeDefined();
    expect(ca!.value).toBe(16);
    expect(ca!.unit).toBe("g/day");
    const cp = result.nutrients.get("cp");
    expect(cp!.value).toBe(504);
    expect(cp!.unit).toBe("g/day");
    const de = result.nutrients.get("de");
    expect(de!.value).toBe(13.3);
    expect(de!.unit).toBe("Mcal/day");
  });

  it("retrieves exact record for horse at weight 500, adult_average", () => {
    const result = provider.getRequirements("horse", 500, "adult_average");
    expect(result.weightKg).toBe(500);
    expect(findNutrient(result, "ca")!.value).toBe(20);
    expect(findNutrient(result, "cp")!.value).toBe(630);
  });

  it("retrieves record for rabbit without weight", () => {
    const result = provider.getRequirements("rabbit", undefined, "growth");
    expect(result.weightKg).toBeUndefined();
    expect(result.statusId).toBe("growth");
    expect(findNutrient(result, "de")!.value).toBe(2.5);
  });

  it("throws UnregisteredSpeciesError for unknown species", () => {
    expect(() =>
      provider.getRequirements("camel", 400, "adult_average"),
    ).toThrow(UnregisteredSpeciesError);
  });

  it("throws WeightNotFoundError for unknown weight", () => {
    expect(() =>
      provider.getRequirements("horse", 300, "adult_average"),
    ).toThrow(WeightNotFoundError);
  });

  it("throws WeightNotFoundError for weight below range", () => {
    expect(() =>
      provider.getRequirements("horse", 100, "adult_average"),
    ).toThrow(WeightNotFoundError);
  });

  it("throws WeightNotFoundError for weight above range", () => {
    expect(() =>
      provider.getRequirements("horse", 900, "adult_average"),
    ).toThrow(WeightNotFoundError);
  });

  it("throws StatusNotFoundError for unknown status", () => {
    expect(() => provider.getRequirements("horse", 400, "nonexistent")).toThrow(
      StatusNotFoundError,
    );
  });

  it("throws WeightNotFoundError for rabbit with weight (no weight dimension)", () => {
    expect(() => provider.getRequirements("rabbit", 400, "growth")).toThrow(
      WeightNotFoundError,
    );
  });

  it("throws StatusNotFoundError for rabbit unknown status", () => {
    expect(() =>
      provider.getRequirements("rabbit", undefined, "nonexistent"),
    ).toThrow(StatusNotFoundError);
  });
});

// -----------------------------------------------------------------------------
// Immutability
// -----------------------------------------------------------------------------

describe("provider immutability", () => {
  const provider = new RequirementsProvider();
  provider.register("horse", horseRaw());

  it("returns immutable nutrient map", () => {
    const result = provider.getRequirements("horse", 400, "adult_average");
    expect(Object.isFrozen(result.nutrients)).toBe(true);
  });

  it("does not mutate internal state across calls", () => {
    const r1 = provider.getRequirements("horse", 400, "adult_average");
    const ca1 = r1.nutrients.get("ca")!.value;
    const r2 = provider.getRequirements("horse", 400, "adult_average");
    const ca2 = r2.nutrients.get("ca")!.value;
    expect(ca1).toBe(ca2);
  });
});

// -----------------------------------------------------------------------------
// Determinism
// -----------------------------------------------------------------------------

describe("provider determinism", () => {
  it("returns identical results across repeated calls", () => {
    const provider = new RequirementsProvider();
    provider.register("horse", horseRaw("1.0.0"));

    const results = Array.from({ length: 10 }, () =>
      provider.getRequirements("horse", 400, "adult_average"),
    );

    for (const r of results) {
      expect(r.species).toBe("horse");
      expect(r.weightKg).toBe(400);
      expect(r.statusId).toBe("adult_average");
      expect(r.nutrients.get("ca")!.value).toBe(16);
      expect(r.nutrients.get("cp")!.value).toBe(504);
      expect(r.source.file).toBe("horse/requirements.json");
      expect(r.source.dataVersion).toBe("1.0.0");
    }
  });
});

// -----------------------------------------------------------------------------
// Declared nutrients
// -----------------------------------------------------------------------------

describe("declared nutrients", () => {
  const provider = new RequirementsProvider();
  provider.register("horse", horseRaw());

  it("lists declared nutrients for horse", () => {
    const nutrients = provider.listDeclaredNutrients("horse");
    expect(nutrients).toContain("ca");
    expect(nutrients).toContain("cp");
    expect(nutrients).toContain("de");
    expect(nutrients).not.toContain("tdn");
  });

  it("validates nutrient unit declaration", () => {
    expect(() => provider.validateNutrientUnit("horse", "ca")).not.toThrow();
    expect(() => provider.validateNutrientUnit("horse", "tdn")).toThrow();
  });
});

// -----------------------------------------------------------------------------
// Validation helpers
// -----------------------------------------------------------------------------

describe("validation helpers", () => {
  const provider = new RequirementsProvider();

  it("assertFiniteNumber accepts valid numbers", () => {
    expect(() =>
      provider.validateNumericValue("horse", "ca", 16),
    ).not.toThrow();
    expect(() => provider.validateNumericValue("horse", "ca", 0)).not.toThrow();
  });

  it("assertFiniteNumber rejects non-numbers", () => {
    expect(() => provider.validateNumericValue("horse", "ca", "16")).toThrow(
      InvalidRequirementsDataError,
    );
    expect(() => provider.validateNumericValue("horse", "ca", NaN)).toThrow(
      InvalidRequirementsDataError,
    );
    expect(() =>
      provider.validateNumericValue("horse", "ca", Infinity),
    ).toThrow(InvalidRequirementsDataError);
    expect(() => provider.validateNumericValue("horse", "ca", null)).toThrow(
      InvalidRequirementsDataError,
    );
  });
});

// -----------------------------------------------------------------------------
// Helper
// -----------------------------------------------------------------------------

function findNutrient(
  result: {
    nutrients: Map<string, { key: string; value: number; unit: string }>;
  },
  key: string,
): { key: string; value: number; unit: string } | undefined {
  return result.nutrients.get(key);
}
