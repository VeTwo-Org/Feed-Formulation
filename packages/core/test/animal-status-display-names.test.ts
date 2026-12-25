//==========================================================================================//
//  Animal Status — Display Name Adapter Tests                                              //
//  Verifies species-scoped ID-to-label associations, canonical-ID submission,              //
//  calculation boundaries, duplicate suppression, missing-metadata handling, and that      //
//  status resolution results are unchanged.                                                //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import {
  resolveAnimalStatus,
  AnimalStatusErrorCode,
  type AnimalStatusResult,
} from "../calc/animal-status";
import {
  assertCanonicalStatusId,
  getStatusLabel,
  getStatusOptions,
  hasStatusOptions,
  getSupportedSpecies,
  type AnimalStatusOption,
} from "../calc/animal-status/displayNames";

//==========================================================================================//
//  Test helpers                                                                            //
//==========================================================================================//

function ok(result: AnimalStatusResult) {
  expect(result.success).toBe(true);
  if (!result.success) throw new Error("Expected ok result");
  return result as Extract<AnimalStatusResult, { success: true }>;
}

function fail(result: AnimalStatusResult) {
  expect(result.success).toBe(false);
  if (result.success) throw new Error("Expected error result");
}

const baseInput = {
  species: "horse",
  season: "summer" as const,
  weightKg: 500,
};

//==========================================================================================//
//  1. Species-scoped ID-to-label associations                                              //
//==========================================================================================//

describe("Display Names — Species-Scoped ID-to-Label", () => {
  it("maps horse canonical IDs to explicit labels", () => {
    expect(getStatusLabel("horse", "growing_4m")).toBe("Growing (4 Months)");
    expect(getStatusLabel("horse", "growing_24m_heavy")).toBe(
      "Growing (24 Months, Heavy Work)",
    );
    expect(getStatusLabel("horse", "adult_average")).toBe(
      "Adult (Average Maintenance)",
    );
    expect(getStatusLabel("horse", "working_light")).toBe("Working (Light)");
    expect(getStatusLabel("horse", "pregnant_5m")).toBe("Pregnant (5 Months)");
    expect(getStatusLabel("horse", "lactating_3m")).toBe(
      "Lactating (3 Months)",
    );
    expect(getStatusLabel("horse", "stallions_breeding")).toBe(
      "Stallion (Breeding)",
    );
  });

  it("maps rabbit top-level category IDs to labels", () => {
    expect(getStatusLabel("rabbit", "gestation")).toBe("Gestation");
    expect(getStatusLabel("rabbit", "growth")).toBe("Growth");
    expect(getStatusLabel("rabbit", "lactation")).toBe("Lactation");
    expect(getStatusLabel("rabbit", "maintenance")).toBe("Maintenance");
  });

  it("maps goat bucket and modifier IDs to labels", () => {
    expect(getStatusLabel("goat", "growth_weight_gain")).toBe(
      "Growth (Weight Gain)",
    );
    expect(getStatusLabel("goat", "milk_production_per_kg")).toBe(
      "Milk Production",
    );
    expect(getStatusLabel("goat", "maintenance_only")).toBe("Maintenance Only");
    expect(getStatusLabel("goat", "late_pregnancy")).toBe("Late Pregnancy");
  });

  it("maps sheep requirement IDs to labels (concentration view excluded)", () => {
    expect(getStatusLabel("sheep", "maintenance")).toBe("Maintenance");
    expect(getStatusLabel("sheep", "first_lambs_gestation_early")).toBe(
      "First Lambs, Gestation, Early",
    );
    expect(getStatusLabel("sheep", "replacement_ram_lambs")).toBe(
      "Replacement Ram Lambs",
    );
    // Sheep concentration-view keys are not selectable statuses.
    expect(getStatusLabel("sheep", "concentrationsPercent")).toBeUndefined();
  });

  it("maps dairy weight-keyed status IDs to labels", () => {
    expect(getStatusLabel("dairy", "maintenance_mature_lactating_cows")).toBe(
      "Maintenance, Mature Lactating Cows",
    );
    expect(
      getStatusLabel("dairy", "maintenance_plus_last_2_months_gestation"),
    ).toBe("Maintenance (Late Gestation)");
  });

  it("labels are distinct within a species (no byte-identical duplicates)", () => {
    const labels = getStatusOptions("horse").map((o) => o.label);
    expect(new Set(labels).size).toBe(labels.length);
  });
});

//==========================================================================================//
//  2. Selection values remain canonical IDs despite label punctuation                      //
//==========================================================================================//

describe("Display Names — Canonical ID Submission", () => {
  it("option value is the canonical ID even when label contains spaces, commas, parens", () => {
    const horseOptions = getStatusOptions("horse");
    const heavyWork = horseOptions.find((o) => o.value === "growing_24m_heavy");
    expect(heavyWork).toBeDefined();
    expect(heavyWork!.label).toBe("Growing (24 Months, Heavy Work)");
    expect(heavyWork!.value).toBe("growing_24m_heavy"); // ID, not label

    const labelWithComma = horseOptions.find(
      (o) => o.value === "growing_18m_light",
    );
    expect(labelWithComma!.label).toBe("Growing (18 Months, Light Work)");
    expect(labelWithComma!.value).toBe("growing_18m_light");
  });

  it("every option value is a non-empty snake_case ID", () => {
    for (const species of getSupportedSpecies()) {
      for (const option of getStatusOptions(species)) {
        expect(typeof option.value).toBe("string");
        expect(option.value.length).toBeGreaterThan(0);
        expect(option.value).toMatch(/^[a-z][a-z0-9_]*$/);
        expect(typeof option.label).toBe("string");
        expect(option.label.trim().length).toBeGreaterThan(0);
      }
    }
  });
});

//==========================================================================================//
//  3. No calculation receives a display label instead of an ID                             //
//==========================================================================================//

describe("Display Names — Calculation Boundary", () => {
  it("resolveAnimalStatus returns canonical statusId, never a display label", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      ageInMonths: 6,
    });
    const output = ok(result);
    expect(output.statusId).toBe("growing_6m");
    expect(output.statusId).not.toBe("Growing (6 Months)");
    expect(typeof output.statusId).toBe("string");
    expect(output.statusId).toMatch(/^[a-z][a-z0-9_]*$/);
  });

  it("resolveAnimalStatus statusId is always a key in authoritative definitions", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      ageInMonths: 30,
      productionCategory: "breeder",
      sex: "female",
      pregnantMonth: 5,
    });
    const output = ok(result);
    const horseOptions = getStatusOptions("horse").map((o) => o.value);
    expect(horseOptions).toContain(output.statusId);
  });

  it("assertCanonicalStatusId accepts a real ID and rejects a label as an ID", () => {
    expect(() => assertCanonicalStatusId("horse", "growing_6m")).not.toThrow();
    expect(() =>
      assertCanonicalStatusId("horse", "Growing (6 Months)"),
    ).toThrow(/Unknown status ID/);
    expect(() =>
      assertCanonicalStatusId("horse", "Adult (Average Maintenance)"),
    ).toThrow(/Unknown status ID/);
  });
});

//==========================================================================================//
//  4. Species change does not retain an invalid prior status                               //
//==========================================================================================//

describe("Display Names — Species Change Reset", () => {
  it("switching from a statusful species to beef returns no options (prior status invalid)", () => {
    expect(hasStatusOptions("horse")).toBe(true);
    expect(hasStatusOptions("beef")).toBe(false);
    expect(getStatusOptions("beef")).toEqual([]);
  });

  it("switching to poultry returns no options", () => {
    expect(hasStatusOptions("poultry")).toBe(false);
    expect(getStatusOptions("poultry")).toEqual([]);
  });

  it("unknown species returns no options and undefined label", () => {
    expect(getStatusOptions("dragon")).toEqual([]);
    expect(getStatusLabel("dragon", "anything")).toBeUndefined();
    expect(hasStatusOptions("dragon")).toBe(false);
  });
});

//==========================================================================================//
//  5. Internal keys and Sheep concentration view do not produce duplicate options          //
//==========================================================================================//

describe("Display Names — No Internal Keys / Duplicate Views", () => {
  it("sheep produces exactly its 17 requirement statuses, no concentration-view duplicates", () => {
    const sheepOptions = getStatusOptions("sheep");
    const ids = sheepOptions.map((o) => o.value);
    expect(ids.length).toBe(17);
    expect(new Set(ids).size).toBe(ids.length); // no duplicate IDs
    // Internal/concentration-only keys must not appear as selectable options.
    expect(ids).not.toContain("concentrationsPercent");
    expect(ids).not.toContain("dm_percent");
  });

  it("goat modifiers/buckets are not duplicated as separate statuses", () => {
    const goatOptions = getStatusOptions("goat");
    const ids = goatOptions.map((o) => o.value);
    expect(ids.length).toBe(7);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("option values are unique across the full option list for each species", () => {
    for (const species of getSupportedSpecies()) {
      const options = getStatusOptions(species);
      const values = options.map((o) => o.value);
      expect(new Set(values).size).toBe(values.length);
    }
  });
});

//==========================================================================================//
//  6. Beef and Poultry retain existing behavior with no invented statuses                  //
//==========================================================================================//

describe("Display Names — Beef and Poultry (no statuses)", () => {
  it("beef has no explicit status IDs and no selectable options", () => {
    expect(hasStatusOptions("beef")).toBe(false);
    expect(getStatusOptions("beef")).toEqual([]);
    expect(getStatusLabel("beef", "any_id")).toBeUndefined();
  });

  it("poultry has no explicit status IDs and no selectable options", () => {
    expect(hasStatusOptions("poultry")).toBe(false);
    expect(getStatusOptions("poultry")).toEqual([]);
    expect(getStatusLabel("poultry", "any_id")).toBeUndefined();
  });

  it("beef/poultry status resolution remains unavailable (engine behavior unchanged)", () => {
    // Beef/poultry have no registered resolver -> unregistered species error.
    const result = resolveAnimalStatus({
      species: "beef",
      season: "summer",
      weightKg: 400,
      ageInMonths: 24,
    });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.UNREGISTERED_SPECIES);
  });
});

//==========================================================================================//
//  7. Missing metadata is handled explicitly                                               //
//==========================================================================================//

describe("Display Names — Missing Metadata", () => {
  it("getStatusLabel returns undefined for a known species but unknown status ID", () => {
    expect(getStatusLabel("horse", "nonexistent_status")).toBeUndefined();
    expect(getStatusLabel("rabbit", "not_a_status")).toBeUndefined();
  });

  it("assertCanonicalStatusId throws for an unknown status ID (explicit, not silent)", () => {
    expect(() => assertCanonicalStatusId("horse", "made_up_status")).toThrow(
      /Unknown status ID/,
    );
    expect(() =>
      assertCanonicalStatusId("sheep", "concentrationsPercent"),
    ).toThrow(/Unknown status ID/);
  });

  it("getStatusOptions returns [] for missing metadata rather than fabricating labels", () => {
    expect(getStatusOptions("nonexistent_species")).toEqual([]);
  });
});

//==========================================================================================//
//  8. Existing calculation results and status resolution remain unchanged                  //
//==========================================================================================//

describe("Display Names — Calculation Results Unchanged", () => {
  it("horse age boundaries still resolve to the same status IDs", () => {
    const cases: Array<{ age: number; expected: string }> = [
      { age: 4, expected: "growing_4m" },
      { age: 6, expected: "growing_6m" },
      { age: 12, expected: "growing_12m" },
      { age: 18, expected: "growing_18m" },
      { age: 24, expected: "growing_24m" },
    ];
    for (const { age, expected } of cases) {
      const output = ok(
        resolveAnimalStatus({ ...baseInput, ageInMonths: age }),
      );
      expect(output.statusId).toBe(expected);
    }
  });

  it("horse worker/maintained/breeder pathways still resolve unchanged", () => {
    const worker = ok(
      resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 30,
        productionCategory: "worker",
        workIntensity: "light",
      }),
    );
    expect(worker.statusId).toBe("working_light");

    const maintained = ok(
      resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 30,
        productionCategory: "maintained",
        maintenanceLevel: "average",
      }),
    );
    expect(maintained.statusId).toBe("adult_average");

    const breeder = ok(
      resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        breedingStatus: "pregnant",
        pregnancyMonth: 5,
      }),
    );
    expect(breeder.statusId).toBe("pregnant_5m");
  });

  it("minimum age rejection behavior is unchanged", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      ageInMonths: 3,
    });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(
      AnimalStatusErrorCode.AGE_BELOW_FORMULATION_MINIMUM,
    );
  });

  it("adapter is a pure read over metadata and does not alter resolveAnimalStatus output", () => {
    const before = ok(
      resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 15,
        workIntensity: "light",
      }),
    );
    // Accessing display metadata must not affect calculation output.
    void getStatusOptions("horse");
    void getStatusLabel("horse", "growing_18m_light");
    const after = ok(
      resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 15,
        workIntensity: "light",
      }),
    );
    expect(before.statusId).toBe(after.statusId);
    expect(JSON.stringify(before)).toBe(JSON.stringify(after));
  });
});

//==========================================================================================//
//  Supported species listing                                                               //
//==========================================================================================//

describe("Display Names — Supported Species", () => {
  it("lists exactly the seven species with display metadata", () => {
    expect(getSupportedSpecies()).toEqual([
      "horse",
      "rabbit",
      "goat",
      "sheep",
      "dairy",
      "beef",
      "poultry",
    ]);
  });

  it("reports expected option counts per species", () => {
    const expected: Record<string, number> = {
      horse: 37,
      rabbit: 4,
      goat: 7,
      sheep: 17,
      dairy: 2,
      beef: 0,
      poultry: 0,
    };
    for (const [species, count] of Object.entries(expected)) {
      expect(getStatusOptions(species).length).toBe(count);
      expect(hasStatusOptions(species)).toBe(count > 0);
    }
  });
});
