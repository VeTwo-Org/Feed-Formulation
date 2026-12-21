//==========================================================================================//
//  Requirements — Data Contract Tests                                                      //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import {
  buildRawSpeciesRequirements,
  buildUnitMap,
  fromGeneratedPackage,
  normalizeSpeciesRequirements,
  recordKey,
  type NutrientValue,
  type RawSpeciesRequirements,
  type RequirementsRecord,
} from "../calc/requirements";

// -----------------------------------------------------------------------------
// Helpers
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

function makeRaw(
  species: string,
  data: unknown,
  units: Record<string, string>,
): RawSpeciesRequirements {
  return buildRawSpeciesRequirements(species as any, data, units);
}

function findNutrient(
  record: RequirementsRecord,
  key: string,
): NutrientValue | undefined {
  return record.nutrients.get(key);
}

// -----------------------------------------------------------------------------
// recordKey
// -----------------------------------------------------------------------------

describe("recordKey", () => {
  it("builds key with weight", () => {
    expect(recordKey(400, "adult_average")).toBe("400|adult_average");
  });

  it("builds key without weight", () => {
    expect(recordKey(undefined, "growth")).toBe("n/a|growth");
  });
});

// -----------------------------------------------------------------------------
// Horse normalization (weight → status → nutrients)
// -----------------------------------------------------------------------------

describe("normalize — horse", () => {
  it("normalizes weight-keyed structure", () => {
    const raw = makeRaw(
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
    );

    const records = normalizeSpeciesRequirements("horse", raw.data, raw.units);
    expect(records).toHaveLength(3);

    const rec = records.find(
      (r) => r.statusId === "adult_average" && r.weightKg === 400,
    );
    expect(rec).toBeDefined();
    expect(findNutrient(rec!, "ca")?.value).toBe(16);
    expect(findNutrient(rec!, "ca")?.unit).toBe("g/day");
    expect(findNutrient(rec!, "cp")?.value).toBe(504);
    expect(findNutrient(rec!, "de")?.value).toBe(13.3);
    expect(findNutrient(rec!, "de")?.unit).toBe("Mcal/day");
  });

  it("preserves all nutrients per record", () => {
    const raw = makeRaw(
      "horse",
      {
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
      },
      horseUnits,
    );

    const records = normalizeSpeciesRequirements("horse", raw.data, raw.units);
    expect(records[0].nutrients.size).toBe(10);
  });
});

// -----------------------------------------------------------------------------
// Dairy normalization (status → weight → nutrients)
// -----------------------------------------------------------------------------

describe("normalize — dairy", () => {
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

  it("normalizes status-keyed structure with weight inside", () => {
    const raw = makeRaw(
      "dairy",
      {
        maintenance_mature_lactating_cows: {
          "400": { cp: 500, ca: 40, p: 30 },
          "600": { cp: 750, ca: 60, p: 45 },
        },
      },
      dairyUnits,
    );

    const records = normalizeSpeciesRequirements("dairy", raw.data, raw.units);
    expect(records).toHaveLength(2);

    const rec = records.find(
      (r) =>
        r.weightKg === 600 &&
        r.statusId === "maintenance_mature_lactating_cows",
    );
    expect(rec).toBeDefined();
    expect(findNutrient(rec!, "cp")?.value).toBe(750);
    expect(findNutrient(rec!, "cp")?.unit).toBe("g/day");
  });
});

// -----------------------------------------------------------------------------
// Rabbit normalization (no weight)
// -----------------------------------------------------------------------------

describe("normalize — rabbit", () => {
  it("normalizes weightless structure", () => {
    const raw = makeRaw(
      "rabbit",
      {
        growth: { de: 2.5, cp: 180, ca: 12, p: 8 },
        maintenance: { de: 2.0, cp: 140, ca: 8, p: 6 },
      },
      rabbitUnits,
    );

    const records = normalizeSpeciesRequirements("rabbit", raw.data, raw.units);
    expect(records).toHaveLength(2);

    for (const rec of records) {
      expect(rec.weightKg).toBeUndefined();
    }

    const growth = records.find((r) => r.statusId === "growth");
    expect(growth).toBeDefined();
    expect(findNutrient(growth!, "de")?.value).toBe(2.5);
    expect(findNutrient(growth!, "cp")?.value).toBe(180);
  });
});

// -----------------------------------------------------------------------------
// Beef normalization (array-based)
// -----------------------------------------------------------------------------

describe("normalize — beef", () => {
  const beefUnits = {
    daily_gain: "kg/day",
    dm: "kg/day",
    roughage: "kg/day",
    total_protein: "g/day",
    digestible_protein: "g/day",
    nem: "Mcal/day",
    neg: "Mcal/day",
    tdn: "g/day",
    cp: "g/day",
    ca: "g/day",
    p: "g/day",
  };

  it("normalizes array-based structure", () => {
    const raw = makeRaw(
      "beef",
      {
        heifer: {
          requirements: [
            { weight: 100, daily_gain: 0.5, cp: 300, ca: 20, p: 15 },
            { weight: 200, daily_gain: 0.8, cp: 450, ca: 30, p: 22 },
          ],
        },
        steer: {
          requirements: [
            { weight: 300, daily_gain: 1.0, cp: 600, ca: 40, p: 28 },
          ],
        },
      },
      beefUnits,
    );

    const records = normalizeSpeciesRequirements("beef", raw.data, raw.units);
    expect(records).toHaveLength(3);

    const w200 = records.find((r) => r.weightKg === 200);
    expect(w200).toBeDefined();
    expect(w200!.statusId).toBe("heifer_200");
    expect(findNutrient(w200!, "cp")?.value).toBe(450);
  });
});

// -----------------------------------------------------------------------------
// Goat normalization (goat_requirements + additional_requirements)
// -----------------------------------------------------------------------------

describe("normalize — goat", () => {
  const goatUnits = {
    tdn: "g/day",
    tp: "g/day",
    ca: "g/day",
    p: "g/day",
    dm_2_0_total: "kg/day",
    dm_2_0_bw: "%",
    dm_2_4_total: "kg/day",
    dm_2_4_bw: "%",
  };

  it("normalizes goat_requirements and additional_requirements", () => {
    const raw = makeRaw(
      "goat",
      {
        goat_requirements: {
          maintenance_only: {
            "50": { tdn: 1000, ca: 8, p: 6 },
          },
        },
        additional_requirements: {
          late_pregnancy: {
            "60": { tdn: 1200, ca: 15, p: 10 },
          },
        },
      },
      goatUnits,
    );

    const records = normalizeSpeciesRequirements("goat", raw.data, raw.units);
    expect(records.length).toBeGreaterThanOrEqual(2);

    const maint = records.find(
      (r) => r.statusId === "maintenance_only" && r.weightKg === 50,
    );
    expect(maint).toBeDefined();
    expect(findNutrient(maint!, "tdn")?.value).toBe(1000);

    const preg = records.find(
      (r) => r.statusId === "late_pregnancy" && r.weightKg === 60,
    );
    expect(preg).toBeDefined();
    expect(findNutrient(preg!, "tdn")?.value).toBe(1200);
  });
});

// -----------------------------------------------------------------------------
// Sheep normalization
// -----------------------------------------------------------------------------

describe("normalize — sheep", () => {
  const sheepUnits = {
    dm: "kg/day",
    dm_percent: "%",
    tdn: "g/day",
    cp: "g/day",
    ca: "g/day",
    p: "g/day",
  };

  it("normalizes sheep requirements structure", () => {
    const raw = makeRaw(
      "sheep",
      {
        requirements: {
          maintenance: {
            "50": { dm: 1.2, cp: 80, ca: 4, p: 3 },
            "80": { dm: 1.8, cp: 120, ca: 6, p: 5 },
          },
        },
        concentrationsPercent: { ewes: { cp: 9 } },
      },
      sheepUnits,
    );

    const records = normalizeSpeciesRequirements("sheep", raw.data, raw.units);
    expect(records).toHaveLength(2);

    const w80 = records.find(
      (r) => r.weightKg === 80 && r.statusId === "maintenance",
    );
    expect(w80).toBeDefined();
    expect(findNutrient(w80!, "dm")?.value).toBe(1.8);
  });
});

// -----------------------------------------------------------------------------
// Poultry normalization (empty)
// -----------------------------------------------------------------------------

describe("normalize — poultry", () => {
  it("normalizes empty requirements to zero records", () => {
    const raw = makeRaw("poultry", {}, {});
    const records = normalizeSpeciesRequirements(
      "poultry",
      raw.data,
      raw.units,
    );
    expect(records).toHaveLength(0);
  });
});

// -----------------------------------------------------------------------------
// Unit resolution errors
// -----------------------------------------------------------------------------

describe("unit resolution", () => {
  it("throws UndeclaredUnitError for nutrient without declared unit", () => {
    const raw = makeRaw(
      "horse",
      { "400": { adult_average: { unknown_nutrient: 500 } } },
      horseUnits,
    );

    try {
      normalizeSpeciesRequirements("horse", raw.data, raw.units);
      throw new Error("Expected to throw");
    } catch (err) {
      expect((err as Error).message).toContain("no declared unit");
    }
  });

  it("throws for non-finite nutrient values", () => {
    const raw = makeRaw(
      "horse",
      { "400": { adult_average: { ca: NaN } } },
      horseUnits,
    );

    try {
      normalizeSpeciesRequirements("horse", raw.data, raw.units);
      throw new Error("Expected to throw");
    } catch (err) {
      expect((err as Error).message).toContain("finite number");
    }
  });

  it("throws for invalid weight keys", () => {
    const raw = makeRaw(
      "horse",
      { abc: { adult_average: { ca: 10 } } },
      horseUnits,
    );

    expect(() =>
      normalizeSpeciesRequirements("horse", raw.data, raw.units),
    ).toThrow(/invalid weight key/);
  });
});

// -----------------------------------------------------------------------------
// buildRawSpeciesRequirements / fromGeneratedPackage equivalence
// -----------------------------------------------------------------------------

describe("buildRawSpeciesRequirements / fromGeneratedPackage", () => {
  it("builds equivalent raw structures", () => {
    const data = { "400": { adult_average: { ca: 16 } } };
    const a = buildRawSpeciesRequirements("horse", data, horseUnits, "1.0.0");
    const b = fromGeneratedPackage("horse", data, horseUnits, "1.0.0");

    expect(a.species).toBe(b.species);
    expect(a.data).toBe(b.data);
    expect(a.units).toEqual(b.units);
    expect(a.dataVersion).toBe(b.dataVersion);
  });

  it("buildUnitMap returns a copy", () => {
    const map = buildUnitMap(horseUnits);
    expect(map).toEqual(horseUnits);
    expect(map).not.toBe(horseUnits);
  });
});

// -----------------------------------------------------------------------------
// Species-specific nutrient differences
// -----------------------------------------------------------------------------

describe("species-specific nutrients", () => {
  it("horse has cp, ca, de but not tdn", () => {
    const raw = makeRaw(
      "horse",
      { "400": { adult_average: { cp: 504, ca: 16, de: 13.3 } } },
      horseUnits,
    );
    const records = normalizeSpeciesRequirements("horse", raw.data, raw.units);
    const keys = [...records[0].nutrients.keys()].sort();
    expect(keys).toEqual(["ca", "cp", "de"]);
  });

  it("rabbit has de, fiber, protein but no weight", () => {
    const raw = makeRaw(
      "rabbit",
      { growth: { de: 2.5, fiber: 18, protein: 180 } },
      rabbitUnits,
    );
    const records = normalizeSpeciesRequirements(
      "rabbit",
      raw.data,
      rabbitUnits,
    );
    expect(records[0].weightKg).toBeUndefined();
    const keys = [...records[0].nutrients.keys()].sort();
    expect(keys).toContain("de");
    expect(keys).toContain("fiber");
    expect(keys).toContain("protein");
  });
});

// -----------------------------------------------------------------------------
// Immutability
// -----------------------------------------------------------------------------

describe("immutability", () => {
  it("does not mutate source data during normalization", () => {
    const data = { "400": { adult_average: { ca: 16, cp: 504 } } };
    const copy = JSON.parse(JSON.stringify(data));

    normalizeSpeciesRequirements("horse", data, horseUnits);

    expect(data).toEqual(copy);
  });

  it("returns a frozen Map", () => {
    const raw = makeRaw(
      "horse",
      { "400": { adult_average: { ca: 16 } } },
      horseUnits,
    );
    const records = normalizeSpeciesRequirements("horse", raw.data, raw.units);
    const nutrients = records[0].nutrients;

    expect(Object.isFrozen(nutrients)).toBe(true);
    expect(nutrients).toBeInstanceOf(Map);
    expect(nutrients.size).toBe(1);
    expect(nutrients.get("ca")?.value).toBe(16);
  });
});
