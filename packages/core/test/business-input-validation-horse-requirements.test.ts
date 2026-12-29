//==========================================================================================//
//  Business Input Validation — Horse Status Input Requirements Tests                       //
//  Covers buildHorseStatusInputRequirements across all horse status categories, derived    //
//  from the canonical contract (HorseParameterSchema, HORSE_* constants, HORSE_STATUS_IDS).//
//==========================================================================================//

import { describe, expect, it } from "vitest";

import {
  buildHorseStatusInputRequirements,
  isCanonicalHorseStatusId,
  categorizeHorseStatus,
} from "../calc/validation/business-input/horse/rules";
import { HORSE_STATUS_IDS } from "../calc/animal-status";

//==========================================================================================//
//  Helpers                                                                                 //
//==========================================================================================//

function fieldNames(requirements: { required: readonly string[] }): string[] {
  return [...requirements.required];
}

//==========================================================================================//
//  Canonical status ID coverage                                                            //
//==========================================================================================//

describe("Horse status input requirements — canonical coverage", () => {
  it("every canonical horse status ID yields requirements (exists: true)", () => {
    for (const statusId of HORSE_STATUS_IDS) {
      const requirements = buildHorseStatusInputRequirements(statusId);
      expect(requirements).not.toBeNull();
      expect(requirements!.exists).toBe(true);
      expect(requirements!.statusId).toBe(statusId);
      expect(requirements!.species).toBe("horse");
    }
  });

  it("an unknown status ID returns null", () => {
    expect(buildHorseStatusInputRequirements("no_such_status")).toBeNull();
    expect(buildHorseStatusInputRequirements("adult_average_extra")).toBeNull();
  });

  it("isCanonicalHorseStatusId matches HORSE_STATUS_IDS exactly", () => {
    for (const statusId of HORSE_STATUS_IDS) {
      expect(isCanonicalHorseStatusId(statusId)).toBe(true);
    }
    expect(isCanonicalHorseStatusId("not_a_status")).toBe(false);
  });
});

//==========================================================================================//
//  Categorization                                                                          //
//==========================================================================================//

describe("Horse status input requirements — categorization", () => {
  it("classifies growing statuses", () => {
    expect(categorizeHorseStatus("growing_4m")).toBe("growing");
    expect(categorizeHorseStatus("growing_24m_very_heavy")).toBe("growing");
  });

  it("classifies worker statuses", () => {
    expect(categorizeHorseStatus("working_light")).toBe("worker");
    expect(categorizeHorseStatus("working_very_heavy")).toBe("worker");
  });

  it("classifies maintained statuses", () => {
    expect(categorizeHorseStatus("adult_minimum")).toBe("maintained");
    expect(categorizeHorseStatus("adult_high")).toBe("maintained");
  });

  it("classifies breeder-male statuses", () => {
    expect(categorizeHorseStatus("stallions_nonbreeding")).toBe("breeder-male");
    expect(categorizeHorseStatus("stallions_breeding")).toBe("breeder-male");
  });

  it("classifies breeder-female statuses", () => {
    expect(categorizeHorseStatus("pregnant_5m")).toBe("breeder-female");
    expect(categorizeHorseStatus("lactating_3m")).toBe("breeder-female");
  });
});

//==========================================================================================//
//  Required / optional / conditional fields                                                //
//==========================================================================================//

describe("Horse status input requirements — fields per category", () => {
  it("growing requires only ageInMonths", () => {
    const reqs = buildHorseStatusInputRequirements("growing_6m")!;
    expect(fieldNames(reqs)).toEqual(["ageInMonths"]);
    expect(reqs.optional).toContain("productionCategory");
    // The domain declares workIntensity as conditional for growing statuses;
    // the `when` clause describes the age condition (13-23 months).
    expect(reqs.conditional.workIntensity).toBeDefined();
    expect(reqs.conditional.workIntensity!.required).toContain("workIntensity");
  });

  it("growing work-intensity statuses conditionally require workIntensity", () => {
    const reqs = buildHorseStatusInputRequirements("growing_18m_light")!;
    expect(fieldNames(reqs)).toEqual(["ageInMonths"]);
    expect(reqs.conditional.workIntensity).toBeDefined();
    expect(reqs.conditional.workIntensity!.required).toContain("workIntensity");
    expect(reqs.conditional.workIntensity!.when).toContain("13 and 23 months");
  });

  it("worker requires age, production category, and work intensity", () => {
    const reqs = buildHorseStatusInputRequirements("working_heavy")!;
    expect(fieldNames(reqs)).toEqual([
      "ageInMonths",
      "productionCategory",
      "workIntensity",
    ]);
    expect(reqs.conditional).toEqual({});
  });

  it("maintained requires age, production category, and maintenance level", () => {
    const reqs = buildHorseStatusInputRequirements("adult_average")!;
    expect(fieldNames(reqs)).toEqual([
      "ageInMonths",
      "productionCategory",
      "maintenanceLevel",
    ]);
    expect(reqs.conditional).toEqual({});
  });

  it("breeder-male requires age, category, sex, and breeding flag", () => {
    const reqs = buildHorseStatusInputRequirements("stallions_breeding")!;
    expect(fieldNames(reqs)).toEqual([
      "ageInMonths",
      "productionCategory",
      "sex",
      "isBreeding",
    ]);
    expect(reqs.conditional).toEqual({});
  });

  it("breeder-female pregnant requires age, category, sex, and pregnancyMonth", () => {
    const reqs = buildHorseStatusInputRequirements("pregnant_5m")!;
    expect(fieldNames(reqs)).toEqual([
      "ageInMonths",
      "productionCategory",
      "sex",
    ]);
    expect(reqs.conditional.pregnancyMonth).toBeDefined();
    expect(reqs.conditional.pregnancyMonth!.required).toContain(
      "pregnancyMonth",
    );
    expect(reqs.conditional.pregnancyMonth!.when).toContain("pregnant status");
  });

  it("breeder-female lactating requires age, category, sex, and lactationMonth", () => {
    const reqs = buildHorseStatusInputRequirements("lactating_3m")!;
    expect(fieldNames(reqs)).toEqual([
      "ageInMonths",
      "productionCategory",
      "sex",
    ]);
    expect(reqs.conditional.lactationMonth).toBeDefined();
    expect(reqs.conditional.lactationMonth!.required).toContain(
      "lactationMonth",
    );
    expect(reqs.conditional.lactationMonth!.when).toContain("lactating status");
  });
});

//==========================================================================================//
//  Numeric types, units, and bounds                                                        //
//==========================================================================================//

describe("Horse status input requirements — types, units, and bounds", () => {
  it("documents ageInMonths as months with a non-negative bound", () => {
    const reqs = buildHorseStatusInputRequirements("adult_average")!;
    expect(reqs.types.ageInMonths).toContain("number");
    expect(reqs.units.ageInMonths).toBe("months");
    expect(reqs.bounds.ageInMonths?.min).toBe(0);
  });

  it("documents pregnancy month as integer 1-11", () => {
    const reqs = buildHorseStatusInputRequirements("pregnant_5m")!;
    expect(reqs.types.pregnancyMonth).toContain("integer");
    expect(reqs.units.pregnancyMonth).toBe("months");
    expect(reqs.bounds.pregnancyMonth?.min).toBe(1);
    expect(reqs.bounds.pregnancyMonth?.max).toBe(11);
  });

  it("documents lactation month as integer 1-6", () => {
    const reqs = buildHorseStatusInputRequirements("lactating_3m")!;
    expect(reqs.types.lactationMonth).toContain("integer");
    expect(reqs.units.lactationMonth).toBe("months");
    expect(reqs.bounds.lactationMonth?.min).toBe(1);
    expect(reqs.bounds.lactationMonth?.max).toBe(6);
  });

  it("includes every optional parameter type and unit", () => {
    const reqs = buildHorseStatusInputRequirements("adult_average")!;
    for (const field of [
      "productionCategory",
      "workIntensity",
      "maintenanceLevel",
      "sex",
      "isBreeding",
      "pregnantMonth",
      "lactatingMonth",
      "breedingStatus",
      "pregnancyMonth",
      "lactationMonth",
    ]) {
      expect(reqs.types[field]).toBeDefined();
    }
  });
});
