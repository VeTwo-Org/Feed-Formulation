import { beforeAll, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import {
  resolveAnimalStatus,
  AnimalStatusErrorCode,
  MINIMUM_FORMULATION_AGE_MONTHS,
  speciesResolverRegistry,
  type AnimalStatusResult,
} from "../calc/animal-status";

//==========================================================================================//
//  Test helpers                                                                            //
//==========================================================================================//

function ok(
  result: AnimalStatusResult,
): Extract<AnimalStatusResult, { success: true }> {
  expect(result.success).toBe(true);
  if (!result.success) throw new Error("Expected ok result");
  return result;
}

function fail(result: AnimalStatusResult): void {
  expect(result.success).toBe(false);
  if (result.success) throw new Error("Expected error result");
}

const baseInput = {
  species: "horse",
  season: "summer" as const,
  weightKg: 500,
};

//==========================================================================================//
//  SHARED ENGINE                                                                           //
//==========================================================================================//

describe("Animal Status — Shared Engine", () => {
  it("resolves a registered species successfully", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      ageInMonths: 6,
    });
    const output = ok(result);
    expect(output.success).toBe(true);
    expect(output.species).toBe("horse");
    expect(output.statusId).toBe("growing_6m");
    expect(output.statusDefinition).toBeDefined();
    expect(output.parametersUsed).toHaveProperty("ageInMonths", 6);
  });

  it("rejects an unregistered species", () => {
    const result = resolveAnimalStatus({
      species: "cattle",
      season: "summer",
      weightKg: 500,
      ageInMonths: 24,
    });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.UNREGISTERED_SPECIES);
    expect(error.species).toBe("cattle");
  });

  it("rejects missing species", () => {
    const result = resolveAnimalStatus({
      season: "summer",
      weightKg: 500,
      ageInMonths: 6,
    } as unknown);
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INVALID_PARAMETERS);
  });

  it("rejects invalid weight", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      weightKg: -10,
      ageInMonths: 6,
    });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INVALID_PARAMETERS);
  });

  it("rejects non-finite weight", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      weightKg: Infinity,
      ageInMonths: 6,
    });
    fail(result);
  });

  it("rejects missing weight", () => {
    const result = resolveAnimalStatus({
      species: "horse",
      season: "summer",
      ageInMonths: 6,
    } as unknown);
    fail(result);
  });

  it("rejects invalid season", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      season: "spring" as never,
      ageInMonths: 6,
    } as unknown);
    fail(result);
  });

  it("returns consistent result for identical input", () => {
    const input = { ...baseInput, ageInMonths: 12 };
    const r1 = resolveAnimalStatus(input);
    const r2 = resolveAnimalStatus(input);
    expect(JSON.stringify(r1)).toBe(JSON.stringify(r2));
  });

  it("does not mutate caller input", () => {
    const input = { ...baseInput, ageInMonths: 18, workIntensity: "light" };
    const before = JSON.parse(JSON.stringify(input));
    resolveAnimalStatus(input);
    expect(input).toEqual(before);
  });
});

//==========================================================================================//
//  MINIMUM AGE VALIDATION                                                                   //
//==========================================================================================//

describe("Animal Status — Minimum Age Validation (< 4 months)", () => {
  const belowFourCases = [
    { label: "age 0 months", ageInMonths: 0 },
    { label: "age 1 month", ageInMonths: 1 },
    { label: "age 2 months", ageInMonths: 2 },
    { label: "age 3 months", ageInMonths: 3 },
    { label: "age 3.5 months (fractional)", ageInMonths: 3.5 },
    { label: "age 3.999 months (fractional)", ageInMonths: 3.999 },
    { label: "age 0.1 months (fractional)", ageInMonths: 0.1 },
  ];

  it.each(belowFourCases)("rejects $label", ({ ageInMonths }) => {
    const result = resolveAnimalStatus({ ...baseInput, ageInMonths });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(
      AnimalStatusErrorCode.AGE_BELOW_FORMULATION_MINIMUM,
    );
    expect(error.species).toBe("horse");
    expect(error.field).toBe("ageInMonths");
    expect(error.message).toContain("not eligible for feed formulation");
    expect(error.parameterDetails).toMatchObject({
      receivedAgeInMonths: ageInMonths,
      minimumAgeInMonths: MINIMUM_FORMULATION_AGE_MONTHS,
      reason: expect.stringContaining("not eligible for feed formulation"),
    });
    // The exact supplied age is reported, never rounded or modified.
    expect(error.parameterDetails?.receivedAgeInMonths).toBe(ageInMonths);
    // Rejected inputs never produce a status.
    expect((error as { statusId?: unknown }).statusId).toBeUndefined();
    expect(
      (error as { statusDefinition?: unknown }).statusDefinition,
    ).toBeUndefined();
  });

  it("rejects fractional age supplied through the six-field contract (age)", () => {
    const result = resolveAnimalStatus({
      species: "horse",
      season: "summer",
      weightKg: 500,
      age: 3.5,
      sex: "male",
      working: false,
    });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(
      AnimalStatusErrorCode.AGE_BELOW_FORMULATION_MINIMUM,
    );
    expect(error.parameterDetails?.receivedAgeInMonths).toBe(3.5);
  });

  it("accepts exactly 4 months", () => {
    const result = resolveAnimalStatus({ ...baseInput, ageInMonths: 4 });
    const output = ok(result);
    expect(output.statusId).toBe("growing_4m");
  });

  it("accepts fractional ages above 4 months without rounding", () => {
    const result = resolveAnimalStatus({ ...baseInput, ageInMonths: 4.001 });
    const output = ok(result);
    expect(output.statusId).toBe("growing_6m");
    expect(output.parametersUsed).toHaveProperty("ageInMonths", 4.001);
    expect(output.metadata).toMatchObject({ ageInMonths: 4.001 });
  });

  it("accepts ages above 4 months and continues normal resolution", () => {
    const result = resolveAnimalStatus({ ...baseInput, ageInMonths: 6 });
    const output = ok(result);
    expect(output.statusId).toBe("growing_6m");
  });

  it("applies to every registered species", () => {
    for (const species of speciesResolverRegistry.listSpecies()) {
      const result = resolveAnimalStatus({
        species,
        season: "summer",
        weightKg: 500,
        ageInMonths: 2,
      });
      fail(result);
      const error = result as Extract<AnimalStatusResult, { success: false }>;
      expect(error.code).toBe(
        AnimalStatusErrorCode.AGE_BELOW_FORMULATION_MINIMUM,
      );
      expect(error.species).toBe(species);
    }
  });

  it("rejected input never reaches species resolver hooks (loadDefinitions or resolveStatusId)", () => {
    const species = "mock_min_age_spy_species";
    const loadDefinitions = vi.fn(() => ({ adult_status: { cp: 10 } }));
    const resolveStatusId = vi.fn(() => ({ statusId: "adult_status" }));

    speciesResolverRegistry.register({
      species,
      parameterSchema: z.object({ ageInMonths: z.number().min(0) }),
      requiredParameters: ["ageInMonths"],
      optionalParameters: [],
      resolveStatusId,
      loadDefinitions,
    });

    const rejected = resolveAnimalStatus({
      species,
      season: "summer",
      weightKg: 500,
      ageInMonths: 3.5,
    });
    fail(rejected);
    const error = rejected as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(
      AnimalStatusErrorCode.AGE_BELOW_FORMULATION_MINIMUM,
    );
    expect(error.species).toBe(species);
    expect(error.parameterDetails).toMatchObject({
      receivedAgeInMonths: 3.5,
      minimumAgeInMonths: MINIMUM_FORMULATION_AGE_MONTHS,
      reason: expect.stringContaining("not eligible for feed formulation"),
    });
    expect((error as { statusId?: unknown }).statusId).toBeUndefined();
    expect(loadDefinitions).not.toHaveBeenCalled();
    expect(resolveStatusId).not.toHaveBeenCalled();

    // Boundary age 4 passes through the same species resolver normally.
    const accepted = resolveAnimalStatus({
      species,
      season: "summer",
      weightKg: 500,
      ageInMonths: 4,
    });
    const output = ok(accepted);
    expect(output.statusId).toBe("adult_status");
    expect(loadDefinitions).toHaveBeenCalledTimes(1);
    expect(resolveStatusId).toHaveBeenCalledTimes(1);
  });
});

//==========================================================================================//
//  AUTHORITATIVE DEFINITIONS                                                               //
//==========================================================================================//

describe("Animal Status — Authoritative Definitions", () => {
  it("successful result includes matching authoritative definition", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      ageInMonths: 30,
      productionCategory: "breeder",
      sex: "female",
      pregnantMonth: 5,
    });
    const output = ok(result);
    expect(output.statusDefinition).toBeDefined();
    // The statusId should be a key in the definitions
    expect(typeof output.statusDefinition).toBe("object");
  });

  it("registry has horse registered", () => {
    expect(speciesResolverRegistry.has("horse")).toBe(true);
    expect(speciesResolverRegistry.listSpecies()).toContain("horse");
  });

  it("registry rejects unknown species", () => {
    expect(speciesResolverRegistry.get("dragon")).toBeUndefined();
    expect(speciesResolverRegistry.has("dragon")).toBe(false);
  });
});

//==========================================================================================//
//  HORSE — AGE BOUNDARIES                                                                  //
//==========================================================================================//

describe("Animal Status — Horse Age Boundaries", () => {
  const cases: Array<{ age: number; expected: string }> = [
    { age: 4, expected: "growing_4m" },
    { age: 5, expected: "growing_6m" },
    { age: 6, expected: "growing_6m" },
    { age: 7, expected: "growing_12m" },
    { age: 12, expected: "growing_12m" },
    { age: 24, expected: "growing_24m" },
  ];

  it.each(cases)("age $age months -> $expected", ({ age, expected }) => {
    const result = resolveAnimalStatus({
      ...baseInput,
      ageInMonths: age,
    });
    const output = ok(result);
    expect(output.statusId).toBe(expected);
  });

  it("age exactly 24 months is growing_24m (not adult)", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      ageInMonths: 24,
    });
    const output = ok(result);
    expect(output.statusId).toBe("growing_24m");
    expect(output.statusId).not.toMatch(/^adult_/);
    expect(output.statusId).not.toMatch(/^working_/);
  });

  it("age 24.01 months requires productionCategory", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      ageInMonths: 24.01,
    });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INSUFFICIENT_INFORMATION);
  });

  it("age 25 months with worker + light intensity -> working_light", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      ageInMonths: 25,
      productionCategory: "worker",
      workIntensity: "light",
    });
    const output = ok(result);
    expect(output.statusId).toBe("working_light");
  });

  it("rejects negative age", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      ageInMonths: -1,
    });
    fail(result);
  });
});

//==========================================================================================//
//  HORSE — GROWING                                                                         //
//==========================================================================================//

describe("Animal Status — Horse Growing", () => {
  const growingCases: Array<{
    age: number;
    workIntensity?: string;
    expected: string;
  }> = [
    { age: 4, expected: "growing_4m" },
    { age: 5, expected: "growing_6m" },
    { age: 6, expected: "growing_6m" },
    { age: 7, expected: "growing_12m" },
    { age: 12, expected: "growing_12m" },
    { age: 13, workIntensity: "light", expected: "growing_18m_light" },
    { age: 13, workIntensity: "moderate", expected: "growing_18m_moderate" },
    { age: 18, workIntensity: "light", expected: "growing_18m_light" },
    { age: 18, workIntensity: "moderate", expected: "growing_18m_moderate" },
    { age: 19, workIntensity: "light", expected: "growing_24m_light" },
    { age: 19, workIntensity: "moderate", expected: "growing_24m_moderate" },
    { age: 19, workIntensity: "heavy", expected: "growing_24m_heavy" },
    {
      age: 19,
      workIntensity: "very_heavy",
      expected: "growing_24m_very_heavy",
    },
    { age: 23, workIntensity: "light", expected: "growing_24m_light" },
    { age: 23, workIntensity: "moderate", expected: "growing_24m_moderate" },
    { age: 23, workIntensity: "heavy", expected: "growing_24m_heavy" },
    {
      age: 23,
      workIntensity: "very_heavy",
      expected: "growing_24m_very_heavy",
    },
    { age: 24, expected: "growing_24m" },
  ];

  it.each(growingCases)(
    "age $age months with workIntensity $workIntensity -> $expected",
    ({ age, workIntensity, expected }) => {
      const input: Record<string, unknown> = {
        ...baseInput,
        ageInMonths: age,
      };
      if (workIntensity) input.workIntensity = workIntensity;
      const result = resolveAnimalStatus(input);
      const output = ok(result);
      expect(output.statusId).toBe(expected);
    },
  );

  it("age 13-18 without workIntensity: resolves to growing_18m", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      ageInMonths: 15,
    });
    const output = ok(result);
    expect(output.statusId).toBe("growing_18m");
  });

  it("age 19-23 without workIntensity: rejected", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      ageInMonths: 20,
    });
    fail(result);
  });

  it("age 13-18 with heavy workIntensity: rejected", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      ageInMonths: 15,
      workIntensity: "heavy",
    });
    fail(result);
  });

  it("age 24 with workIntensity: rejected (adult-only field for growing)", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      ageInMonths: 24,
      workIntensity: "light",
    });
    fail(result);
  });

  it("growing animal with productionCategory: rejected", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      ageInMonths: 12,
      productionCategory: "worker",
    });
    fail(result);
  });

  it("growing animal with sex: accepted (sex unused for growing)", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      ageInMonths: 12,
      sex: "male",
    });
    const output = ok(result);
    expect(output.statusId).toBe("growing_12m");
  });
});

//==========================================================================================//
//  HORSE — WORKER                                                                          //
//==========================================================================================//

describe("Animal Status — Horse Worker", () => {
  const workerCases: Array<{ intensity: string; expected: string }> = [
    { intensity: "light", expected: "working_light" },
    { intensity: "moderate", expected: "working_moderate" },
    { intensity: "heavy", expected: "working_heavy" },
    { intensity: "very_heavy", expected: "working_very_heavy" },
  ];

  it.each(workerCases)(
    "work intensity $intensity -> $expected",
    ({ intensity, expected }) => {
      const result = resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 30,
        productionCategory: "worker",
        workIntensity: intensity,
      });
      const output = ok(result);
      expect(output.statusId).toBe(expected);
    },
  );

  it("worker without workIntensity: rejected", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      ageInMonths: 30,
      productionCategory: "worker",
    });
    fail(result);
  });

  it("worker with breeding fields: rejected", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      ageInMonths: 30,
      productionCategory: "worker",
      workIntensity: "light",
      sex: "male",
      isBreeding: true,
    });
    fail(result);
  });

  it("worker with maintenanceLevel: rejected", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      ageInMonths: 30,
      productionCategory: "worker",
      workIntensity: "light",
      maintenanceLevel: "average",
    });
    fail(result);
  });
});

//==========================================================================================//
//  HORSE — MAINTAINED                                                                      //
//==========================================================================================//

describe("Animal Status — Horse Maintained", () => {
  const maintainedCases: Array<{ level: string; expected: string }> = [
    { level: "minimum", expected: "adult_minimum" },
    { level: "average", expected: "adult_average" },
    { level: "high", expected: "adult_high" },
  ];

  it.each(maintainedCases)(
    "maintenance level $level -> $expected",
    ({ level, expected }) => {
      const result = resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 30,
        productionCategory: "maintained",
        maintenanceLevel: level,
      });
      const output = ok(result);
      expect(output.statusId).toBe(expected);
    },
  );

  it("maintained without maintenanceLevel: rejected", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      ageInMonths: 30,
      productionCategory: "maintained",
    });
    fail(result);
  });

  it("maintained with workIntensity: rejected", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      ageInMonths: 30,
      productionCategory: "maintained",
      maintenanceLevel: "average",
      workIntensity: "light",
    });
    fail(result);
  });

  it("maintained with breeding fields: rejected", () => {
    const result = resolveAnimalStatus({
      ...baseInput,
      ageInMonths: 30,
      productionCategory: "maintained",
      maintenanceLevel: "average",
      sex: "female",
      pregnantMonth: 3,
    });
    fail(result);
  });
});

//==========================================================================================//
//  HORSE — BREEDER                                                                         //
//==========================================================================================//

describe("Animal Status — Horse Breeder", () => {
  describe("Male horses", () => {
    it("breedingStatus breeding -> stallions_breeding", () => {
      const result = resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "male",
        breedingStatus: "breeding",
      });
      const output = ok(result);
      expect(output.statusId).toBe("stallions_breeding");
    });

    it("breedingStatus nonbreeding -> stallions_nonbreeding", () => {
      const result = resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "male",
        breedingStatus: "nonbreeding",
      });
      const output = ok(result);
      expect(output.statusId).toBe("stallions_nonbreeding");
    });

    it("legacy isBreeding true -> stallions_breeding", () => {
      const result = resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "male",
        isBreeding: true,
      });
      const output = ok(result);
      expect(output.statusId).toBe("stallions_breeding");
    });

    it("legacy isBreeding false -> stallions_nonbreeding", () => {
      const result = resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "male",
        isBreeding: false,
      });
      const output = ok(result);
      expect(output.statusId).toBe("stallions_nonbreeding");
    });

    it("male without isBreeding or breedingStatus: rejected", () => {
      const result = resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "male",
      });
      fail(result);
    });

    it("breedingStatus pregnant on male: rejected", () => {
      const result = resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "male",
        breedingStatus: "pregnant",
      });
      fail(result);
      const error = result as Extract<AnimalStatusResult, { success: false }>;
      expect(error.code).toBe(AnimalStatusErrorCode.INVALID_STATUS_RESULT);
    });

    it("breedingStatus lactating on male: rejected", () => {
      const result = resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "male",
        breedingStatus: "lactating",
      });
      fail(result);
    });

    it("male with pregnantMonth: rejected", () => {
      const result = resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "male",
        isBreeding: false,
        pregnantMonth: 3,
      });
      fail(result);
    });

    it("gelding as breeder: rejected", () => {
      const result = resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "gelding",
      });
      fail(result);
    });
  });

  describe("Female horses", () => {
    it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])(
      "pregnant month $month -> pregnant_${month}m",
      (month) => {
        const result = resolveAnimalStatus({
          ...baseInput,
          ageInMonths: 30,
          productionCategory: "breeder",
          sex: "female",
          breedingStatus: "pregnant",
          pregnancyMonth: month,
        });
        const output = ok(result);
        expect(output.statusId).toBe(`pregnant_${month}m`);
      },
    );

    it.each([1, 2, 3, 4, 5, 6])(
      "lactating month $month -> lactating_${month}m",
      (month) => {
        const result = resolveAnimalStatus({
          ...baseInput,
          ageInMonths: 30,
          productionCategory: "breeder",
          sex: "female",
          breedingStatus: "lactating",
          lactationMonth: month,
        });
        const output = ok(result);
        expect(output.statusId).toBe(`lactating_${month}m`);
      },
    );

    it("legacy pregnantMonth -> pregnant_Nm", () => {
      const result = resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        pregnantMonth: 5,
      });
      const output = ok(result);
      expect(output.statusId).toBe("pregnant_5m");
    });

    it("legacy lactatingMonth -> lactating_Nm", () => {
      const result = resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        lactatingMonth: 4,
      });
      const output = ok(result);
      expect(output.statusId).toBe("lactating_4m");
    });

    it("female without reproductive state: rejected", () => {
      const result = resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
      });
      fail(result);
    });

    it("breedingStatus breeding on female: rejected", () => {
      const result = resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        breedingStatus: "breeding",
      });
      fail(result);
    });

    it("breedingStatus nonbreeding on female: rejected", () => {
      const result = resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        breedingStatus: "nonbreeding",
      });
      fail(result);
    });

    it("breedingStatus pregnant without pregnancyMonth: rejected", () => {
      const result = resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        breedingStatus: "pregnant",
      });
      fail(result);
    });

    it("breedingStatus lactating without lactationMonth: rejected", () => {
      const result = resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        breedingStatus: "lactating",
      });
      fail(result);
    });

    it("both pregnant and lactating: rejected", () => {
      const result = resolveAnimalStatus({
        ...baseInput,
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        pregnantMonth: 3,
        lactatingMonth: 2,
      });
      fail(result);
    });
  });
});

//==========================================================================================//
//  EXTENSIBILITY — MOCK SPECIES                                                            //
//==========================================================================================//

describe("Animal Status — Extensibility (Mock Species)", () => {
  const MOCK_SPECIES = "mock_test_species";

  // Mock species with its own independent definitions and rules
  const mockDefinitions = {
    juvenile: { ageRange: "0-12", cp: 18 },
    adult_maintenance: { ageRange: "12+", cp: 12 },
    adult_lactating: { ageRange: "12+", cp: 16 },
  } as const;

  const mockSchema = z.object({
    ageMonths: z.number().min(0),
    isNursing: z.boolean().optional(),
  });

  // Register once before all tests in this block.
  beforeAll(() => {
    speciesResolverRegistry.register({
      species: MOCK_SPECIES,
      parameterSchema: mockSchema,
      requiredParameters: ["ageMonths"],
      optionalParameters: ["isNursing"],
      resolveStatusId: (params) => {
        const { ageMonths, isNursing } = params as {
          ageMonths: number;
          isNursing?: boolean;
        };
        if (ageMonths <= 12) {
          return { statusId: "juvenile" };
        }
        if (isNursing) {
          return { statusId: "adult_lactating" };
        }
        return { statusId: "adult_maintenance" };
      },
      loadDefinitions: () => mockDefinitions,
    });
  });

  it("resolves a mock species through the unified API", () => {
    const result = resolveAnimalStatus({
      species: MOCK_SPECIES,
      season: "summer",
      weightKg: 10,
      ageMonths: 6,
    });
    const output = ok(result);
    expect(output.statusId).toBe("juvenile");
    expect(output.statusDefinition).toEqual(mockDefinitions.juvenile);

    const result2 = resolveAnimalStatus({
      species: MOCK_SPECIES,
      season: "winter",
      weightKg: 50,
      ageMonths: 18,
      isNursing: true,
    });
    const output2 = ok(result2);
    expect(output2.statusId).toBe("adult_lactating");

    const result3 = resolveAnimalStatus({
      species: MOCK_SPECIES,
      season: "summer",
      weightKg: 50,
      ageMonths: 18,
    });
    const output3 = ok(result3);
    expect(output3.statusId).toBe("adult_maintenance");
  });

  it("mock species rejects missing required parameter", () => {
    const result = resolveAnimalStatus({
      species: MOCK_SPECIES,
      season: "summer",
      weightKg: 10,
    } as unknown);
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.MISSING_REQUIRED_PARAMETER);
  });

  it("mock species rejects calculated status not in definitions", () => {
    // Register a mock that returns an invalid status
    const BAD_SPECIES = "mock_bad_species";
    speciesResolverRegistry.register({
      species: BAD_SPECIES,
      parameterSchema: z.object({ ageMonths: z.number() }),
      requiredParameters: ["ageMonths"],
      optionalParameters: [],
      resolveStatusId: () => ({ statusId: "nonexistent_status" }),
      loadDefinitions: () => ({ real_status: {} }),
    });
    const result = resolveAnimalStatus({
      species: BAD_SPECIES,
      season: "summer",
      weightKg: 10,
      ageMonths: 6,
    });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INVALID_STATUS_RESULT);
    expect(error.species).toBe(BAD_SPECIES);
  });

  it("mock species with invalid parameter values produces explicit errors", () => {
    const result = resolveAnimalStatus({
      species: MOCK_SPECIES,
      season: "summer",
      weightKg: 10,
      ageMonths: -5,
    } as unknown);
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INVALID_PARAMETERS);
  });
});
