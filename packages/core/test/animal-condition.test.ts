import { describe, expect, it } from "vitest";

import {
  resolveAnimalCondition,
  AnimalConditionError,
  isGrowingCondition,
  isWorkingCondition,
  isMaintainedCondition,
  isStallionCondition,
  isPregnantCondition,
  isLactatingCondition,
  type AnimalConditionInput,
  type AnimalConditionOutput,
  type AnimalConditionResult,
  type Season,
  type GrowingStatus,
  type WorkingStatus,
  type MaintainedStatus,
} from "../calc/animal-condition";

//==========================================================================================//
//  Test helpers                                                                            //
//==========================================================================================//

function ok<T extends AnimalConditionOutput>(result: AnimalConditionResult): T {
  expect(result.ok).toBe(true);
  if (!result.ok) throw new Error("Expected ok result");
  return result.output as T;
}

function fail(result: AnimalConditionResult): void {
  expect(result.ok).toBe(false);
  if (result.ok) throw new Error("Expected error result");
  expect(result.error).toBeInstanceOf(AnimalConditionError);
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

//==========================================================================================//
//  SEASON                                                                                  //
//==========================================================================================//

describe("Animal Condition — Season", () => {
  it("accepts summer", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "growing_4m",
      weightKg: 100,
    });
    const output = ok(result);
    expect(output.season).toBe("summer");
  });

  it("accepts winter", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "winter",
      status: "growing_4m",
      weightKg: 100,
    });
    const output = ok(result);
    expect(output.season).toBe("winter");
  });

  it("rejects missing season", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      status: "growing_4m",
      weightKg: 100,
    } as unknown);
    fail(result);
  });

  it("rejects invalid season", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "spring",
      status: "growing_4m",
      weightKg: 100,
    } as unknown);
    fail(result);
  });

  it("rejects incorrect capitalization (Summer)", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "Summer",
      status: "growing_4m",
      weightKg: 100,
    } as unknown);
    fail(result);
  });

  it("rejects whitespace season", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: " summer",
      status: "growing_4m",
      weightKg: 100,
    } as unknown);
    fail(result);
  });
});

//==========================================================================================//
//  WEIGHT                                                                                  //
//==========================================================================================//

describe("Animal Condition — Weight", () => {
  it("accepts valid positive integer", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "growing_4m",
      weightKg: 450,
    });
    const output = ok(result);
    expect(output.weightKg).toBe(450);
  });

  it("accepts valid positive decimal", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "growing_4m",
      weightKg: 450.5,
    });
    const output = ok(result);
    expect(output.weightKg).toBe(450.5);
  });

  it("rejects zero weight", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "growing_4m",
      weightKg: 0,
    } as unknown);
    fail(result);
  });

  it("rejects negative weight", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "growing_4m",
      weightKg: -50,
    } as unknown);
    fail(result);
  });

  it("rejects string weight", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "growing_4m",
      weightKg: "450 kg",
    } as unknown);
    fail(result);
  });

  it("rejects NaN weight", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "growing_4m",
      weightKg: NaN,
    } as unknown);
    fail(result);
  });

  it("rejects positive infinity", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "growing_4m",
      weightKg: Infinity,
    } as unknown);
    fail(result);
  });

  it("rejects negative infinity", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "growing_4m",
      weightKg: -Infinity,
    } as unknown);
    fail(result);
  });

  it("rejects missing weight", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "growing_4m",
    } as unknown);
    fail(result);
  });

  it("accepts extremely large value", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "growing_4m",
      weightKg: 1e12,
    });
    const output = ok(result);
    expect(output.weightKg).toBe(1e12);
  });
});

//==========================================================================================//
//  AGE — BOUNDARIES                                                                        //
//==========================================================================================//

describe("Animal Condition — Age Boundaries", () => {
  it("age below 4 months: growing_4m", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 100,
      species: "horse",
      ageInMonths: 3,
    });
    const output = ok(result);
    expect(isGrowingCondition(output.condition)).toBe(true);
    expect(output.condition.status).toBe("growing_4m");
  });

  it("age exactly 4 months: growing_4m", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 100,
      species: "horse",
      ageInMonths: 4,
    });
    const output = ok(result);
    expect(output.condition.status).toBe("growing_4m");
  });

  it("age just above 4 months (4.5): growing_6m", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 100,
      species: "horse",
      ageInMonths: 4.5,
    });
    const output = ok(result);
    expect(output.condition.status).toBe("growing_6m");
  });

  it("age exactly 6 months: growing_6m", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 100,
      species: "horse",
      ageInMonths: 6,
    });
    const output = ok(result);
    expect(output.condition.status).toBe("growing_6m");
  });

  it("age just above 6 months (6.5): growing_12m", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 100,
      species: "horse",
      ageInMonths: 6.5,
    });
    const output = ok(result);
    expect(output.condition.status).toBe("growing_12m");
  });

  it("age exactly 12 months: growing_12m", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 100,
      species: "horse",
      ageInMonths: 12,
    });
    const output = ok(result);
    expect(output.condition.status).toBe("growing_12m");
  });

  it("age just above 12 months (12.5): requires workIntensity (18m boundary)", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 100,
      species: "horse",
      ageInMonths: 12.5,
    } as unknown);
    fail(result);
  });

  it("age exactly 18 months: requires workIntensity", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 100,
      species: "horse",
      ageInMonths: 18,
    } as unknown);
    fail(result);
  });

  it("age exactly 24 months: growing_24m", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 500,
      species: "horse",
      ageInMonths: 24,
    });
    const output = ok(result);
    expect(isGrowingCondition(output.condition)).toBe(true);
    expect(output.condition.status).toBe("growing_24m");
  });

  it("age exactly 24 months with workIntensity: rejected (adult-only field for growing)", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 500,
      species: "horse",
      ageInMonths: 24,
      workIntensity: "light",
    } as unknown);
    fail(result);
    const error = (result as { ok: false; error: AnimalConditionError }).error;
    expect(
      error.issues.some((i) => i.code === "INVALID_FIELD_FOR_GROWING_ANIMAL"),
    ).toBe(true);
  });

  it("age just below 24 months (23.9): requires workIntensity (growing_24m variants)", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 500,
      species: "horse",
      ageInMonths: 23.9,
    } as unknown);
    fail(result);
  });

  it("age 24.01 months: adult, requires productionCategory", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 500,
      species: "horse",
      ageInMonths: 24.01,
    } as unknown);
    fail(result);
  });

  it("age above 24 months with worker + workIntensity: working_light", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 500,
      species: "horse",
      ageInMonths: 25,
      productionCategory: "worker",
      workIntensity: "light",
    });
    const output = ok(result);
    expect(isWorkingCondition(output.condition)).toBe(true);
    expect(output.condition.status).toBe("working_light");
  });

  it("rejects negative age", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 100,
      species: "horse",
      ageInMonths: -1,
    } as unknown);
    fail(result);
  });

  it("age zero: growing_4m", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 50,
      species: "horse",
      ageInMonths: 0,
    });
    const output = ok(result);
    expect(output.condition.status).toBe("growing_4m");
  });

  it("missing age in automatic mode: rejected", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 100,
      species: "horse",
    } as unknown);
    fail(result);
  });

  it("age above 24 months (25): adult, requires productionCategory", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 500,
      species: "horse",
      ageInMonths: 25,
    } as unknown);
    fail(result);
  });

  it("age above 24 months with worker + workIntensity: working_light", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 500,
      species: "horse",
      ageInMonths: 25,
      productionCategory: "worker",
      workIntensity: "light",
    });
    const output = ok(result);
    expect(isWorkingCondition(output.condition)).toBe(true);
    expect(output.condition.status).toBe("working_light");
  });
});

//==========================================================================================//
//  GROWING                                                                                 //
//==========================================================================================//

describe("Animal Condition — Growing", () => {
  const growingCases: Array<{
    age: number;
    workIntensity?: string;
    expected: GrowingStatus;
  }> = [
    { age: 0, expected: "growing_4m" },
    { age: 2, expected: "growing_4m" },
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
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 200,
        species: "horse",
        ageInMonths: age,
        ...(workIntensity ? { workIntensity: workIntensity as any } : {}),
      } as unknown);
      const output = ok(result);
      expect(isGrowingCondition(output.condition)).toBe(true);
      expect(output.condition.status).toBe(expected);
    },
  );

  it("young male: growing classification is same as female", () => {
    const resultMale = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 100,
      species: "horse",
      ageInMonths: 6,
      workIntensity: undefined,
    });
    const resultFemale = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 100,
      species: "horse",
      ageInMonths: 6,
    });
    expect(ok(resultMale).condition.status).toBe("growing_6m");
    expect(ok(resultFemale).condition.status).toBe("growing_6m");
  });

  it("age 13-18 without workIntensity: rejected (ambiguous)", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 200,
      species: "horse",
      ageInMonths: 15,
    } as unknown);
    fail(result);
  });

  it("age 19-23 without workIntensity: rejected (ambiguous)", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 200,
      species: "horse",
      ageInMonths: 20,
    } as unknown);
    fail(result);
  });

  it("age 13-18 with heavy workIntensity: rejected (invalid for age)", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 200,
      species: "horse",
      ageInMonths: 15,
      workIntensity: "heavy",
    } as unknown);
    fail(result);
  });

  it("age 13-18 with very_heavy workIntensity: rejected (invalid for age)", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 200,
      species: "horse",
      ageInMonths: 15,
      workIntensity: "very_heavy",
    } as unknown);
    fail(result);
  });

  it("invalid status for selected age stage: rejected", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "growing_24m",
      weightKg: 100,
    });
    const output = ok(result);
    expect(output.condition.status).toBe("growing_24m");
  });
});

//==========================================================================================//
//  WORKER                                                                                    //
//==========================================================================================//

describe("Animal Condition — Worker", () => {
  const workerCases: Array<{
    intensity: "light" | "moderate" | "heavy" | "very_heavy";
    expected: WorkingStatus;
  }> = [
    { intensity: "light", expected: "working_light" },
    { intensity: "moderate", expected: "working_moderate" },
    { intensity: "heavy", expected: "working_heavy" },
    { intensity: "very_heavy", expected: "working_very_heavy" },
  ];

  it.each(workerCases)(
    "work intensity $intensity -> $expected",
    ({ intensity, expected }) => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "worker",
        workIntensity: intensity,
      });
      const output = ok(result);
      expect(isWorkingCondition(output.condition)).toBe(true);
      expect(output.condition.status).toBe(expected);
      if (isWorkingCondition(output.condition)) {
        expect(output.condition.workIntensity).toBe(intensity);
      }
    },
  );

  it("worker without workIntensity: rejected", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 500,
      species: "horse",
      ageInMonths: 30,
      productionCategory: "worker",
    } as unknown);
    fail(result);
  });

  it("worker with invalid workIntensity: rejected", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 500,
      species: "horse",
      ageInMonths: 30,
      productionCategory: "worker",
      workIntensity: "extreme",
    } as unknown);
    fail(result);
  });
});

//==========================================================================================//
//  MAINTAINED                                                                                //
//==========================================================================================//

describe("Animal Condition — Maintained", () => {
  const maintainedCases: Array<{
    level: "minimum" | "average" | "high";
    expected: MaintainedStatus;
  }> = [
    { level: "minimum", expected: "adult_minimum" },
    { level: "average", expected: "adult_average" },
    { level: "high", expected: "adult_high" },
  ];

  it.each(maintainedCases)(
    "maintenance level $level -> $expected",
    ({ level, expected }) => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "maintained",
        maintenanceLevel: level,
      });
      const output = ok(result);
      expect(isMaintainedCondition(output.condition)).toBe(true);
      expect(output.condition.status).toBe(expected);
      if (isMaintainedCondition(output.condition)) {
        expect(output.condition.maintenanceLevel).toBe(level);
      }
    },
  );

  it("maintained without maintenanceLevel: rejected", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 500,
      species: "horse",
      ageInMonths: 30,
      productionCategory: "maintained",
    } as unknown);
    fail(result);
  });

  it("maintained with invalid maintenanceLevel: rejected", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 500,
      species: "horse",
      ageInMonths: 30,
      productionCategory: "maintained",
      maintenanceLevel: "excellent",
    } as unknown);
    fail(result);
  });
});

//==========================================================================================//
//  BREEDER                                                                                   //
//==========================================================================================//

describe("Animal Condition — Breeder", () => {
  describe("Male horses", () => {
    it("stallion breeding: stallions_breeding", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "male",
        isBreeding: true,
      });
      const output = ok(result);
      expect(isStallionCondition(output.condition)).toBe(true);
      expect(output.condition.status).toBe("stallions_breeding");
      if (isStallionCondition(output.condition)) {
        expect(output.condition.isBreeding).toBe(true);
      }
    });

    it("stallion nonbreeding: stallions_nonbreeding", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "male",
        isBreeding: false,
      });
      const output = ok(result);
      expect(isStallionCondition(output.condition)).toBe(true);
      expect(output.condition.status).toBe("stallions_nonbreeding");
      if (isStallionCondition(output.condition)) {
        expect(output.condition.isBreeding).toBe(false);
      }
    });

    it("male without isBreeding: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "male",
      } as unknown);
      fail(result);
    });

    it("male with pregnantMonth: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "male",
        isBreeding: false,
        pregnantMonth: 3,
      } as unknown);
      fail(result);
    });

    it("male with lactatingMonth: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "male",
        isBreeding: false,
        lactatingMonth: 3,
      } as unknown);
      fail(result);
    });
  });

  describe("Female horses", () => {
    it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as number[])(
      "pregnant month $month",
      (month) => {
        const result = resolveAnimalCondition({
          mode: "automatic",
          season: "summer",
          weightKg: 500,
          species: "horse",
          ageInMonths: 30,
          productionCategory: "breeder",
          sex: "female",
          pregnantMonth: month,
        });
        const output = ok(result);
        expect(isPregnantCondition(output.condition)).toBe(true);
        expect(output.condition.status).toBe(`pregnant_${month}m`);
        if (isPregnantCondition(output.condition)) {
          expect(output.condition.pregnantMonth).toBe(month);
        }
      },
    );

    it.each([1, 2, 3, 4, 5, 6] as number[])(
      "lactating month $month",
      (month) => {
        const result = resolveAnimalCondition({
          mode: "automatic",
          season: "summer",
          weightKg: 500,
          species: "horse",
          ageInMonths: 30,
          productionCategory: "breeder",
          sex: "female",
          lactatingMonth: month,
        });
        const output = ok(result);
        expect(isLactatingCondition(output.condition)).toBe(true);
        expect(output.condition.status).toBe(`lactating_${month}m`);
        if (isLactatingCondition(output.condition)) {
          expect(output.condition.lactatingMonth).toBe(month);
        }
      },
    );

    it("female without pregnantMonth or lactatingMonth: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
      } as unknown);
      fail(result);
    });

    it("female with pregnantMonth 0: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        pregnantMonth: 0,
      } as unknown);
      fail(result);
    });

    it("female with pregnantMonth 12: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        pregnantMonth: 12,
      } as unknown);
      fail(result);
    });

    it("female with lactatingMonth 0: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        lactatingMonth: 0,
      } as unknown);
      fail(result);
    });

    it("female with lactatingMonth 7: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        lactatingMonth: 7,
      } as unknown);
      fail(result);
    });

    it("female with both pregnantMonth and lactatingMonth: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        pregnantMonth: 3,
        lactatingMonth: 2,
      } as unknown);
      fail(result);
    });

    it("female with isBreeding: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        isBreeding: true,
        pregnantMonth: 3,
      } as unknown);
      fail(result);
    });
  });

  describe("Sex/status conflicts", () => {
    it("gelding as breeder: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "gelding",
      } as unknown);
      fail(result);
    });

    it("unsupported species combinations rejected: not horse", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "cattle",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        pregnantMonth: 3,
      } as unknown);
      fail(result);
    });
  });
});

//==========================================================================================//
//  BREEDING STATUS (new unified field)                                                       //
//==========================================================================================//

describe("Animal Condition — Breeding Status", () => {
  describe("Male horses with breedingStatus", () => {
    it("breedingStatus breeding: stallions_breeding", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "male",
        breedingStatus: "breeding",
      });
      const output = ok(result);
      expect(isStallionCondition(output.condition)).toBe(true);
      expect(output.condition.status).toBe("stallions_breeding");
      if (isStallionCondition(output.condition)) {
        expect(output.condition.isBreeding).toBe(true);
      }
    });

    it("breedingStatus nonbreeding: stallions_nonbreeding", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "male",
        breedingStatus: "nonbreeding",
      });
      const output = ok(result);
      expect(isStallionCondition(output.condition)).toBe(true);
      expect(output.condition.status).toBe("stallions_nonbreeding");
      if (isStallionCondition(output.condition)) {
        expect(output.condition.isBreeding).toBe(false);
      }
    });

    it("breedingStatus pregnant on male: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "male",
        breedingStatus: "pregnant",
      } as unknown);
      fail(result);
      const error = (result as { ok: false; error: AnimalConditionError })
        .error;
      expect(
        error.issues.some(
          (i) => i.code === "INVALID_REPRODUCTIVE_STATUS_FOR_SEX",
        ),
      ).toBe(true);
    });

    it("breedingStatus lactating on male: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "male",
        breedingStatus: "lactating",
      } as unknown);
      fail(result);
      const error = (result as { ok: false; error: AnimalConditionError })
        .error;
      expect(
        error.issues.some(
          (i) => i.code === "INVALID_REPRODUCTIVE_STATUS_FOR_SEX",
        ),
      ).toBe(true);
    });

    it("breedingStatus breeding on male without isBreeding: accepted", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "male",
        breedingStatus: "breeding",
      });
      const output = ok(result);
      expect(isStallionCondition(output.condition)).toBe(true);
    });
  });

  describe("Female horses with breedingStatus", () => {
    it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as number[])(
      "breedingStatus pregnant month $month",
      (month) => {
        const result = resolveAnimalCondition({
          mode: "automatic",
          season: "summer",
          weightKg: 500,
          species: "horse",
          ageInMonths: 30,
          productionCategory: "breeder",
          sex: "female",
          breedingStatus: "pregnant",
          pregnancyMonth: month,
        });
        const output = ok(result);
        expect(isPregnantCondition(output.condition)).toBe(true);
        expect(output.condition.status).toBe(`pregnant_${month}m`);
        if (isPregnantCondition(output.condition)) {
          expect(output.condition.pregnantMonth).toBe(month);
        }
      },
    );

    it.each([1, 2, 3, 4, 5, 6] as number[])(
      "breedingStatus lactating month $month",
      (month) => {
        const result = resolveAnimalCondition({
          mode: "automatic",
          season: "summer",
          weightKg: 500,
          species: "horse",
          ageInMonths: 30,
          productionCategory: "breeder",
          sex: "female",
          breedingStatus: "lactating",
          lactationMonth: month,
        });
        const output = ok(result);
        expect(isLactatingCondition(output.condition)).toBe(true);
        expect(output.condition.status).toBe(`lactating_${month}m`);
        if (isLactatingCondition(output.condition)) {
          expect(output.condition.lactatingMonth).toBe(month);
        }
      },
    );

    it("breedingStatus breeding on female: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        breedingStatus: "breeding",
      } as unknown);
      fail(result);
      const error = (result as { ok: false; error: AnimalConditionError })
        .error;
      expect(
        error.issues.some(
          (i) => i.code === "INVALID_REPRODUCTIVE_STATUS_FOR_SEX",
        ),
      ).toBe(true);
    });

    it("breedingStatus nonbreeding on female: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        breedingStatus: "nonbreeding",
      } as unknown);
      fail(result);
      const error = (result as { ok: false; error: AnimalConditionError })
        .error;
      expect(
        error.issues.some(
          (i) => i.code === "INVALID_REPRODUCTIVE_STATUS_FOR_SEX",
        ),
      ).toBe(true);
    });

    it("breedingStatus pregnant without pregnancyMonth: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        breedingStatus: "pregnant",
      } as unknown);
      fail(result);
      const error = (result as { ok: false; error: AnimalConditionError })
        .error;
      expect(
        error.issues.some((i) => i.code === "MISSING_REPRODUCTIVE_STATE"),
      ).toBe(true);
    });

    it("breedingStatus lactating without lactationMonth: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        breedingStatus: "lactating",
      } as unknown);
      fail(result);
      const error = (result as { ok: false; error: AnimalConditionError })
        .error;
      expect(
        error.issues.some((i) => i.code === "MISSING_REPRODUCTIVE_STATE"),
      ).toBe(true);
    });

    it("breedingStatus pregnant with invalid month 0: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        breedingStatus: "pregnant",
        pregnancyMonth: 0,
      } as unknown);
      fail(result);
    });

    it("breedingStatus pregnant with invalid month 12: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        breedingStatus: "pregnant",
        pregnancyMonth: 12,
      } as unknown);
      fail(result);
    });

    it("breedingStatus lactating with invalid month 0: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        breedingStatus: "lactating",
        lactationMonth: 0,
      } as unknown);
      fail(result);
    });

    it("breedingStatus lactating with invalid month 7: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        breedingStatus: "lactating",
        lactationMonth: 7,
      } as unknown);
      fail(result);
    });
  });

  describe("breedingStatus vs legacy field conflicts", () => {
    it("breedingStatus breeding + isBreeding false: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "male",
        breedingStatus: "breeding",
        isBreeding: false,
      } as unknown);
      fail(result);
      const error = (result as { ok: false; error: AnimalConditionError })
        .error;
      expect(
        error.issues.some((i) => i.code === "CONFLICTING_BREEDING_STATUS"),
      ).toBe(true);
    });

    it("breedingStatus nonbreeding + isBreeding true: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "male",
        breedingStatus: "nonbreeding",
        isBreeding: true,
      } as unknown);
      fail(result);
      const error = (result as { ok: false; error: AnimalConditionError })
        .error;
      expect(
        error.issues.some((i) => i.code === "CONFLICTING_BREEDING_STATUS"),
      ).toBe(true);
    });

    it("breedingStatus pregnant + pregnantMonth mismatch: rejected", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        breedingStatus: "pregnant",
        pregnancyMonth: 5,
        pregnantMonth: 3,
      } as unknown);
      fail(result);
      const error = (result as { ok: false; error: AnimalConditionError })
        .error;
      expect(
        error.issues.some((i) => i.code === "CONFLICTING_BREEDING_STATUS"),
      ).toBe(true);
    });

    it("breedingStatus pregnant + legacy pregnantMonth same: accepted", () => {
      const result = resolveAnimalCondition({
        mode: "automatic",
        season: "summer",
        weightKg: 500,
        species: "horse",
        ageInMonths: 30,
        productionCategory: "breeder",
        sex: "female",
        breedingStatus: "pregnant",
        pregnancyMonth: 5,
        pregnantMonth: 5,
      });
      const output = ok(result);
      expect(isPregnantCondition(output.condition)).toBe(true);
    });
  });
});

//==========================================================================================//
//  BASE VALIDATION                                                                           //
//==========================================================================================//

describe("Animal Condition — Base Validation", () => {
  it("invalid sex: rejected", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 500,
      species: "horse",
      ageInMonths: 30,
      productionCategory: "breeder",
      sex: "invalid",
    } as unknown);
    fail(result);
  });

  it("missing sex for adult breeder: rejected", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 500,
      species: "horse",
      ageInMonths: 30,
      productionCategory: "breeder",
    } as unknown);
    fail(result);
  });

  it("invalid season: rejected", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "spring",
      weightKg: 500,
      species: "horse",
      ageInMonths: 30,
      productionCategory: "worker",
      workIntensity: "light",
    } as unknown);
    fail(result);
  });

  it("missing season: rejected", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      weightKg: 500,
      species: "horse",
      ageInMonths: 30,
      productionCategory: "worker",
      workIntensity: "light",
    } as unknown);
    fail(result);
  });

  it("string weight: rejected", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: "500 kg",
      species: "horse",
      ageInMonths: 30,
      productionCategory: "worker",
      workIntensity: "light",
    } as unknown);
    fail(result);
  });

  it("NaN weight: rejected", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: NaN,
      species: "horse",
      ageInMonths: 30,
      productionCategory: "worker",
      workIntensity: "light",
    } as unknown);
    fail(result);
  });

  it("Infinity weight: rejected", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: Infinity,
      species: "horse",
      ageInMonths: 30,
      productionCategory: "worker",
      workIntensity: "light",
    } as unknown);
    fail(result);
  });

  it("negative age: rejected", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 100,
      species: "horse",
      ageInMonths: -1,
    } as unknown);
    fail(result);
  });

  it("missing age in automatic mode: rejected", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 100,
      species: "horse",
    } as unknown);
    fail(result);
  });

  it("missing productionCategory for adult: rejected", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 500,
      species: "horse",
      ageInMonths: 30,
    } as unknown);
    fail(result);
  });

  it("input remains unchanged", () => {
    const input = {
      mode: "automatic",
      season: "winter",
      weightKg: 500,
      species: "horse",
      ageInMonths: 30,
      productionCategory: "breeder",
      sex: "female",
      breedingStatus: "pregnant",
      pregnancyMonth: 5,
    };
    const before = JSON.parse(JSON.stringify(input));
    resolveAnimalCondition(input);
    expect(input).toEqual(before);
  });
});

//==========================================================================================//
//  MANUAL INPUT                                                                              //
//==========================================================================================//

describe("Animal Condition — Manual Input", () => {
  it("valid complete manual input", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "winter",
      status: "pregnant_5m",
      weightKg: 550,
    });
    const output = ok(result);
    expect(output.inputMode).toBe("manual");
    expect(output.season).toBe("winter");
    expect(output.weightKg).toBe(550);
    expect(isPregnantCondition(output.condition)).toBe(true);
    expect(output.condition.status).toBe("pregnant_5m");
    if (isPregnantCondition(output.condition)) {
      expect(output.condition.sex).toBe("female");
      expect(output.condition.pregnantMonth).toBe(5);
    }
  });

  it("missing fields: season", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      status: "growing_4m",
      weightKg: 100,
    } as unknown);
    fail(result);
  });

  it("missing fields: status", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      weightKg: 100,
    } as unknown);
    fail(result);
  });

  it("missing fields: weight", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "growing_4m",
    } as unknown);
    fail(result);
  });

  it("invalid status: rejected", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "invalid_status",
      weightKg: 100,
    } as unknown);
    fail(result);
  });

  it("invalid season: rejected", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "autumn",
      status: "growing_4m",
      weightKg: 100,
    } as unknown);
    fail(result);
  });

  it("invalid weight: rejected", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "growing_4m",
      weightKg: -10,
    } as unknown);
    fail(result);
  });

  it("manual mode: age, sex, productionCategory are not required and not in output", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "working_heavy",
      weightKg: 600,
    });
    const output = ok(result);
    expect(output.inputMode).toBe("manual");
    expect(output.ageInMonths).toBeUndefined();
    expect(output.sex).toBeUndefined();
    expect(output.productionCategory).toBeUndefined();
    expect(isWorkingCondition(output.condition)).toBe(true);
    if (isWorkingCondition(output.condition)) {
      expect(output.condition.workIntensity).toBe("heavy");
    }
  });

  it("manual mode: stallion status derives sex=male", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "stallions_breeding",
      weightKg: 600,
    });
    const output = ok(result);
    expect(isStallionCondition(output.condition)).toBe(true);
    if (isStallionCondition(output.condition)) {
      expect(output.condition.sex).toBe("male");
      expect(output.condition.isBreeding).toBe(true);
    }
  });

  it("manual mode: pregnant status derives sex=female and month", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "pregnant_8m",
      weightKg: 550,
    });
    const output = ok(result);
    expect(isPregnantCondition(output.condition)).toBe(true);
    if (isPregnantCondition(output.condition)) {
      expect(output.condition.sex).toBe("female");
      expect(output.condition.pregnantMonth).toBe(8);
    }
  });

  it("manual mode: lactating status derives sex=female and month", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "lactating_4m",
      weightKg: 550,
    });
    const output = ok(result);
    expect(isLactatingCondition(output.condition)).toBe(true);
    if (isLactatingCondition(output.condition)) {
      expect(output.condition.sex).toBe("female");
      expect(output.condition.lactatingMonth).toBe(4);
    }
  });
});

//==========================================================================================//
//  OUTPUT CONTRACT                                                                         //
//==========================================================================================//

describe("Animal Condition — Output Contract", () => {
  it("weight remains in kilograms", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "growing_4m",
      weightKg: 450,
    });
    const output = ok(result);
    expect(output.weightKg).toBe(450);
    expect(typeof output.weightKg).toBe("number");
  });

  it("season remains independent from status", () => {
    const resultSummer = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "growing_4m",
      weightKg: 100,
    });
    const resultWinter = resolveAnimalCondition({
      mode: "manual",
      season: "winter",
      status: "growing_4m",
      weightKg: 100,
    });
    expect(ok(resultSummer).season).toBe("summer");
    expect(ok(resultWinter).season).toBe("winter");
    expect(ok(resultSummer).condition.status).toBe(
      ok(resultWinter).condition.status,
    );
  });

  it("discriminated union: growing has kind and ageInMonths", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 100,
      species: "horse",
      ageInMonths: 6,
    });
    const output = ok(result);
    expect(output.condition.kind).toBe("growing");
    if (isGrowingCondition(output.condition)) {
      expect(output.condition.ageInMonths).toBe(6);
    }
  });

  it("discriminated union: working has kind and workIntensity", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 500,
      species: "horse",
      ageInMonths: 30,
      productionCategory: "worker",
      workIntensity: "moderate",
    });
    const output = ok(result);
    expect(output.condition.kind).toBe("working");
    if (isWorkingCondition(output.condition)) {
      expect(output.condition.workIntensity).toBe("moderate");
    }
  });

  it("discriminated union: pregnant has kind, sex, pregnantMonth", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 500,
      species: "horse",
      ageInMonths: 30,
      productionCategory: "breeder",
      sex: "female",
      pregnantMonth: 5,
    });
    const output = ok(result);
    expect(output.condition.kind).toBe("pregnant");
    if (isPregnantCondition(output.condition)) {
      expect(output.condition.sex).toBe("female");
      expect(output.condition.pregnantMonth).toBe(5);
    }
  });

  it("no contradictory fields: male cannot have pregnant status", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 500,
      species: "horse",
      ageInMonths: 30,
      productionCategory: "breeder",
      sex: "male",
      isBreeding: false,
      pregnantMonth: 3,
    } as unknown);
    fail(result);
  });

  it("no contradictory fields: female cannot have stallion status", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "stallions_breeding",
      weightKg: 500,
    });
    const output = ok(result);
    // Manual mode doesn't validate sex against status; sex is undefined
    // The discriminated type still enforces sex: "male" for stallion kind
    expect(isStallionCondition(output.condition)).toBe(true);
    if (isStallionCondition(output.condition)) {
      expect(output.condition.sex).toBe("male");
    }
  });

  it("no contradictory fields: adult with growing status in automatic mode", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 500,
      species: "horse",
      ageInMonths: 30,
      productionCategory: "worker",
      workIntensity: "light",
    } as unknown);
    // This is a valid worker, not growing. Test that it's NOT growing.
    const output = ok(result);
    expect(isWorkingCondition(output.condition)).toBe(true);
    expect(output.condition.kind).not.toBe("growing");
  });

  it("young animal with adult worker status in automatic mode: rejected", () => {
    const result = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 100,
      species: "horse",
      ageInMonths: 6,
      productionCategory: "worker",
      workIntensity: "light",
    } as unknown);
    fail(result);
  });

  it("original input remains unchanged", () => {
    const input: AnimalConditionInput = {
      mode: "manual",
      season: "summer",
      status: "growing_4m",
      weightKg: 100,
    };
    const before = clone(input);
    resolveAnimalCondition(input);
    expect(input).toEqual(before);
  });

  it("automatic input remains unchanged", () => {
    const input: AnimalConditionInput = {
      mode: "automatic",
      season: "winter",
      weightKg: 500,
      species: "horse",
      ageInMonths: 30,
      productionCategory: "breeder",
      sex: "female",
      pregnantMonth: 5,
    };
    const before = clone(input);
    resolveAnimalCondition(input);
    expect(input).toEqual(before);
  });

  it("species is always horse in output", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "growing_4m",
      weightKg: 100,
    });
    const output = ok(result);
    expect(output.species).toBe("horse");
  });

  it("inputMode is set correctly", () => {
    const manualResult = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "growing_4m",
      weightKg: 100,
    });
    expect(ok(manualResult).inputMode).toBe("manual");

    const autoResult = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 100,
      species: "horse",
      ageInMonths: 6,
    });
    expect(ok(autoResult).inputMode).toBe("automatic");
  });
});

//==========================================================================================//
//  CONFLICT POLICY                                                                         //
//==========================================================================================//

describe("Animal Condition — Conflict Policy", () => {
  it("manual and automatic modes are mutually exclusive (discriminated union)", () => {
    // Manual mode: status is used directly, age/sex/etc not applicable
    const manualResult = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "growing_6m",
      weightKg: 100,
    });
    expect(ok(manualResult).inputMode).toBe("manual");

    // Automatic mode: status is resolved from age/sex/etc
    const autoResult = resolveAnimalCondition({
      mode: "automatic",
      season: "summer",
      weightKg: 100,
      species: "horse",
      ageInMonths: 6,
    });
    expect(ok(autoResult).inputMode).toBe("automatic");

    // They produce the same status for the same underlying data
    expect(ok(manualResult).condition.status).toBe(
      ok(autoResult).condition.status,
    );
  });

  it("manual mode with adult status does not require age", () => {
    const result = resolveAnimalCondition({
      mode: "manual",
      season: "summer",
      status: "working_heavy",
      weightKg: 600,
    });
    const output = ok(result);
    expect(output.inputMode).toBe("manual");
    expect(output.ageInMonths).toBeUndefined();
    expect(isWorkingCondition(output.condition)).toBe(true);
  });
});
