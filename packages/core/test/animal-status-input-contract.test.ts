import { describe, expect, it, beforeEach } from "vitest";

import {
  resolveAnimalStatus,
  AnimalStatusErrorCode,
  type AnimalStatusResult,
} from "../calc/animal-status";
import { speciesResolverRegistry } from "../calc/animal-status/registry";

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

//==========================================================================================//
//  Six-Field Input Contract                                                                //
//==========================================================================================//
//
// Every test in this suite provides ONLY the six approved input fields:
//   age, sex, season, weightKg, species, working
//
// No derived status fields (productionType, maintenanceLevel, workIntensity,
// breedingStatus, pregnancyMonth, lactationMonth, statusId, etc.) are provided.
//

const baseSixFieldInput = {
  season: "summer" as const,
  weightKg: 500,
  species: "horse",
};

function sixFieldInput(overrides: {
  age: number;
  sex: "male" | "female";
  working: boolean;
  season?: "summer" | "winter";
  weightKg?: number;
  species?: string;
}) {
  return {
    ...baseSixFieldInput,
    ...overrides,
  };
}

//==========================================================================================//
//  GENERIC VALIDATION                                                                      //
//==========================================================================================//

describe("Animal Status — Six-Field Contract: Generic Validation", () => {
  it("rejects missing species", () => {
    const result = resolveAnimalStatus({
      ...baseSixFieldInput,
      age: 6,
      sex: "male",
      working: false,
      species: undefined as unknown,
    });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INVALID_PARAMETERS);
  });

  it("rejects empty species string", () => {
    const result = resolveAnimalStatus({
      ...baseSixFieldInput,
      age: 6,
      sex: "male",
      working: false,
      species: "",
    });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INVALID_PARAMETERS);
  });

  it("rejects unregistered species", () => {
    const result = resolveAnimalStatus({
      ...baseSixFieldInput,
      age: 6,
      sex: "male",
      working: false,
      species: "cattle",
    });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.UNREGISTERED_SPECIES);
    expect(error.species).toBe("cattle");
  });

  it("rejects invalid season", () => {
    const result = resolveAnimalStatus({
      ...baseSixFieldInput,
      age: 6,
      sex: "male",
      working: false,
      season: "spring" as never,
    });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INVALID_PARAMETERS);
  });

  it("rejects negative age", () => {
    const result = resolveAnimalStatus({
      ...baseSixFieldInput,
      age: -1,
      sex: "male",
      working: false,
    });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INVALID_PARAMETERS);
  });

  it("rejects non-finite age", () => {
    const result = resolveAnimalStatus({
      ...baseSixFieldInput,
      age: Infinity,
      sex: "male",
      working: false,
    });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INVALID_PARAMETERS);
  });

  it("rejects zero weight", () => {
    const result = resolveAnimalStatus({
      ...baseSixFieldInput,
      age: 6,
      sex: "male",
      working: false,
      weightKg: 0,
    });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INVALID_PARAMETERS);
  });

  it("rejects negative weight", () => {
    const result = resolveAnimalStatus({
      ...baseSixFieldInput,
      age: 6,
      sex: "male",
      working: false,
      weightKg: -100,
    });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INVALID_PARAMETERS);
  });

  it("rejects non-finite weight", () => {
    const result = resolveAnimalStatus({
      ...baseSixFieldInput,
      age: 6,
      sex: "male",
      working: false,
      weightKg: Infinity,
    });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INVALID_PARAMETERS);
  });

  it("rejects missing weight", () => {
    const result = resolveAnimalStatus({
      ...baseSixFieldInput,
      age: 6,
      sex: "male",
      working: false,
      weightKg: undefined as unknown,
    });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INVALID_PARAMETERS);
  });

  it("rejects invalid sex", () => {
    const result = resolveAnimalStatus({
      ...baseSixFieldInput,
      age: 6,
      sex: "invalid" as never,
      working: false,
    });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INVALID_PARAMETERS);
  });

  it("rejects missing age", () => {
    const result = resolveAnimalStatus({
      ...baseSixFieldInput,
      age: undefined as unknown,
      sex: "male",
      working: false,
    });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.MISSING_REQUIRED_PARAMETER);
  });

  it("rejects missing sex", () => {
    const result = resolveAnimalStatus({
      ...baseSixFieldInput,
      age: 6,
      sex: undefined as unknown,
      working: false,
    });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INVALID_PARAMETERS);
  });

  it("rejects missing working", () => {
    const result = resolveAnimalStatus({
      ...baseSixFieldInput,
      age: 6,
      sex: "male",
      working: undefined as unknown,
    });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INVALID_PARAMETERS);
  });

  it("rejects extra derived status fields", () => {
    const result = resolveAnimalStatus({
      ...baseSixFieldInput,
      age: 6,
      sex: "male",
      working: false,
      productionCategory: "maintained" as unknown,
    });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INVALID_STATUS_RESULT);
  });
});

//==========================================================================================//
//  HORSE — SUCCESSFUL RESOLUTIONS (six inputs sufficient)                                  //
//==========================================================================================//

describe("Animal Status — Six-Field Contract: Horse Successful Resolutions", () => {
  const growingCases: Array<{
    age: number;
    sex: "male" | "female";
    working: boolean;
    season: "summer" | "winter";
    expected: string;
  }> = [
    {
      age: 4,
      sex: "female",
      working: false,
      season: "summer",
      expected: "growing_4m",
    },
    {
      age: 5,
      sex: "male",
      working: false,
      season: "winter",
      expected: "growing_6m",
    },
    {
      age: 6,
      sex: "female",
      working: true,
      season: "summer",
      expected: "growing_6m",
    },
    {
      age: 7,
      sex: "male",
      working: false,
      season: "summer",
      expected: "growing_12m",
    },
    {
      age: 12,
      sex: "female",
      working: true,
      season: "winter",
      expected: "growing_12m",
    },
    {
      age: 13,
      sex: "male",
      working: false,
      season: "summer",
      expected: "growing_18m",
    },
    {
      age: 15,
      sex: "female",
      working: true,
      season: "winter",
      expected: "growing_18m",
    },
    {
      age: 18,
      sex: "male",
      working: false,
      season: "summer",
      expected: "growing_18m",
    },
    {
      age: 24,
      sex: "male",
      working: false,
      season: "summer",
      expected: "growing_24m",
    },
    {
      age: 24,
      sex: "female",
      working: true,
      season: "winter",
      expected: "growing_24m",
    },
  ];

  it.each(growingCases)(
    "age $age months, sex $sex, working $working, season $season -> $expected",
    ({ age, sex, working, season, expected }) => {
      const result = resolveAnimalStatus(
        sixFieldInput({ age, sex, working, season }),
      );
      const output = ok(result);
      expect(output.species).toBe("horse");
      expect(output.statusId).toBe(expected);
      expect(output.statusDefinition).toBeDefined();
    },
  );

  it("returns consistent result for identical six-field input", () => {
    const input = sixFieldInput({ age: 6, sex: "male", working: false });
    const r1 = resolveAnimalStatus(input);
    const r2 = resolveAnimalStatus(input);
    expect(JSON.stringify(r1)).toBe(JSON.stringify(r2));
  });

  it("does not mutate caller input", () => {
    const input = sixFieldInput({ age: 12, sex: "female", working: true });
    const before = JSON.parse(JSON.stringify(input));
    resolveAnimalStatus(input);
    expect(input).toEqual(before);
  });

  it("statusId exists in authoritative horse definitions", () => {
    const result = resolveAnimalStatus(
      sixFieldInput({ age: 6, sex: "female", working: false }),
    );
    const output = ok(result);
    expect(output.statusDefinition).toBeDefined();
    expect(typeof output.statusDefinition).toBe("object");
  });
});

//==========================================================================================//
//  MINIMUM AGE VALIDATION (< 4 months)                                                     //
//==========================================================================================//

describe("Animal Status — Six-Field Contract: Minimum Age Validation", () => {
  const belowFourAges = [0, 0.5, 1, 2, 3, 3.5, 3.999];

  it.each(belowFourAges)(
    "rejects age %s months and assigns no status",
    (age) => {
      const result = resolveAnimalStatus(
        sixFieldInput({ age, sex: "male", working: false }),
      );
      fail(result);
      const error = result as Extract<AnimalStatusResult, { success: false }>;
      expect(error.code).toBe(
        AnimalStatusErrorCode.AGE_BELOW_FORMULATION_MINIMUM,
      );
      expect(error.species).toBe("horse");
      expect(error.field).toBe("ageInMonths");
      expect(error.parameterDetails).toMatchObject({
        receivedAgeInMonths: age,
        minimumAgeInMonths: 4,
        reason: expect.stringContaining("not eligible for feed formulation"),
      });
      expect((error as { statusId?: unknown }).statusId).toBeUndefined();
      expect(
        (error as { statusDefinition?: unknown }).statusDefinition,
      ).toBeUndefined();
    },
  );

  it("accepts age exactly 4 months", () => {
    const result = resolveAnimalStatus(
      sixFieldInput({ age: 4, sex: "male", working: false }),
    );
    const output = ok(result);
    expect(output.statusId).toBe("growing_4m");
  });

  it("continues normal resolution above 4 months without rounding", () => {
    const result = resolveAnimalStatus(
      sixFieldInput({ age: 4.5, sex: "female", working: false }),
    );
    const output = ok(result);
    expect(output.statusId).toBe("growing_6m");
    expect(output.parametersUsed).toHaveProperty("ageInMonths", 4.5);
  });
});

//==========================================================================================//
//  HORSE — INSUFFICIENT INFORMATION (six inputs not enough)                                //
//==========================================================================================//

describe("Animal Status — Six-Field Contract: Horse Insufficient Information", () => {
  const insufficientCases: Array<{
    label: string;
    age: number;
    sex: "male" | "female";
    working: boolean;
  }> = [
    {
      label: "age 19 months growing (needs workIntensity)",
      age: 19,
      sex: "female",
      working: true,
    },
    {
      label: "age 23 months growing (needs workIntensity)",
      age: 23,
      sex: "male",
      working: false,
    },
    {
      label: "adult 25 months working (needs workIntensity)",
      age: 25,
      sex: "male",
      working: true,
    },
    {
      label: "adult 30 months working (needs workIntensity)",
      age: 30,
      sex: "female",
      working: true,
    },
    {
      label: "adult 25 months not working (needs maintenanceLevel)",
      age: 25,
      sex: "male",
      working: false,
    },
    {
      label: "adult 30 months not working (needs maintenanceLevel)",
      age: 30,
      sex: "female",
      working: false,
    },
  ];

  it.each(insufficientCases)("$label", ({ age, sex, working }) => {
    const result = resolveAnimalStatus(sixFieldInput({ age, sex, working }));
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INSUFFICIENT_INFORMATION);
    expect(error.species).toBe("horse");
  });

  it("adult working=false does not resolve to maintained without maintenanceLevel", () => {
    const result = resolveAnimalStatus(
      sixFieldInput({ age: 30, sex: "female", working: false }),
    );
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INSUFFICIENT_INFORMATION);
  });

  it("adult working=true does not resolve to working without workIntensity", () => {
    const result = resolveAnimalStatus(
      sixFieldInput({ age: 30, sex: "male", working: true }),
    );
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INSUFFICIENT_INFORMATION);
  });
});

//==========================================================================================//
//  HORSE — WORKING AND MAINTAINED CATEGORY ISOLATION                                       //
//==========================================================================================//

describe("Animal Status — Six-Field Contract: Working vs Maintained Isolation", () => {
  it("working animals never resolve to maintained statuses (six-field contract)", () => {
    const result = resolveAnimalStatus(
      sixFieldInput({ age: 30, sex: "male", working: true }),
    );
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INSUFFICIENT_INFORMATION);
  });

  it("not-working animals never resolve to working statuses (six-field contract)", () => {
    const result = resolveAnimalStatus(
      sixFieldInput({ age: 30, sex: "female", working: false }),
    );
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INSUFFICIENT_INFORMATION);
  });
});

//==========================================================================================//
//  HORSE — BREEDING AND REPRODUCTIVE COMPATIBILITY                                         //
//==========================================================================================//

describe("Animal Status — Six-Field Contract: Breeding and Reproductive Compatibility", () => {
  it("male horse cannot resolve to pregnant status (six-field contract)", () => {
    const result = resolveAnimalStatus(
      sixFieldInput({ age: 30, sex: "male", working: false }),
    );
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INSUFFICIENT_INFORMATION);
  });

  it("female horse cannot resolve to lactating status without month (six-field contract)", () => {
    const result = resolveAnimalStatus(
      sixFieldInput({ age: 30, sex: "female", working: false }),
    );
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INSUFFICIENT_INFORMATION);
  });

  it("sex alone does not infer pregnancy or lactation", () => {
    const result = resolveAnimalStatus(
      sixFieldInput({ age: 30, sex: "female", working: false }),
    );
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.INSUFFICIENT_INFORMATION);
  });
});

//==========================================================================================//
//  OTHER SPECIES                                                                           //
//==========================================================================================//

describe("Animal Status — Six-Field Contract: Other Species", () => {
  // Unregister any non-horse species mock resolvers leaked by other test
  // files so cattle, sheep, goat, rabbit, and poultry are correctly treated
  // as unregistered. Horse is intentionally left registered.
  beforeEach(() => {
    for (const species of ["cattle", "sheep", "goat", "rabbit", "poultry"]) {
      speciesResolverRegistry.unregister(species);
    }
  });

  it("unregistered species returns UNREGISTERED_SPECIES", () => {
    for (const species of ["cattle", "sheep", "goat", "rabbit", "poultry"]) {
      const result = resolveAnimalStatus({
        ...baseSixFieldInput,
        age: 24,
        sex: "male",
        working: false,
        species,
      });
      fail(result);
      const error = result as Extract<AnimalStatusResult, { success: false }>;
      expect(error.code).toBe(AnimalStatusErrorCode.UNREGISTERED_SPECIES);
      expect(error.species).toBe(species);
    }
  });

  it("does not fall back to horse definitions for other species", () => {
    const result = resolveAnimalStatus({
      ...baseSixFieldInput,
      age: 24,
      sex: "male",
      working: false,
      species: "cattle",
    });
    fail(result);
    const error = result as Extract<AnimalStatusResult, { success: false }>;
    expect(error.code).toBe(AnimalStatusErrorCode.UNREGISTERED_SPECIES);
    expect(error.species).toBe("cattle");
  });
});

//==========================================================================================//
//  AUTHORITATIVE DEFINITIONS                                                               //
//==========================================================================================//

describe("Animal Status — Six-Field Contract: Authoritative Definitions", () => {
  it("successful result includes matching authoritative definition", () => {
    const result = resolveAnimalStatus(
      sixFieldInput({ age: 6, sex: "female", working: true }),
    );
    const output = ok(result);
    expect(output.statusId).toBe("growing_6m");
    expect(output.statusDefinition).toBeDefined();
    expect(typeof output.statusDefinition).toBe("object");
  });

  it("result parametersUsed contains only validated species parameters", () => {
    const result = resolveAnimalStatus(
      sixFieldInput({ age: 12, sex: "male", working: false }),
    );
    const output = ok(result);
    expect(output.parametersUsed).toHaveProperty("ageInMonths", 12);
  });
});
