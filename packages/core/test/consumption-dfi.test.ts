//==========================================================================================//
//  Consumption — DFI Public API & E2E Integration Tests                                    //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import {
  dailyFeedIntake,
  type DailyFeedIntakeInput,
  type DailyFeedIntakeResult,
} from "../calc/consumption";
import {
  resolveAnimalStatus,
  type AnimalStatusResultSuccess,
} from "../calc/animal-status";
import {
  UnknownHorseStatusError,
  UnsupportedConsumptionSpeciesError,
  InvalidConsumptionWeightError,
  InvalidConsumptionRangeError,
} from "../calc/consumption";

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

function isSuccess(
  result: unknown,
): result is AnimalStatusResultSuccess & { statusId: string } {
  return (
    typeof result === "object" &&
    result !== null &&
    (result as { success?: unknown }).success === true
  );
}

function resolveHorseStatusId(input: Record<string, unknown>): string {
  const result = resolveAnimalStatus(input);
  if (!isSuccess(result)) {
    throw new Error(
      `Animal Status resolution failed: ${JSON.stringify(result)}`,
    );
  }
  return result.statusId;
}

function expectedDFI(
  lowEndPct: number,
  highEndPct: number,
  weightKg: number,
): { lowEnd: number; highEnd: number } {
  return {
    lowEnd: (lowEndPct / 100) * weightKg,
    highEnd: (highEndPct / 100) * weightKg,
  };
}

// -----------------------------------------------------------------------------
// Public API — direct dailyFeedIntake() calls
// -----------------------------------------------------------------------------

describe("dailyFeedIntake() — public API", () => {
  const baseInput: DailyFeedIntakeInput = {
    species: "horse",
    status: "adult_average",
    weightKg: 400,
  };

  it("returns a complete DFI result for adult_average", () => {
    const result = dailyFeedIntake(baseInput);
    expect(result.species).toBe("horse");
    expect(result.statusId).toBe("adult_average");
    expect(result.weightKg).toBe(400);
    expect(result.consumptionRange).toEqual({
      lowEnd: 1.5,
      highEnd: 2,
      unit: "%",
    });
    expect(result.dailyFeedIntake).toEqual({
      lowEnd: 6,
      highEnd: 8,
      unit: "kg/day",
    });
  });

  it("preserves original percentage values in the result", () => {
    const result = dailyFeedIntake({
      species: "horse",
      status: "working_very_heavy",
      weightKg: 600,
    });
    expect(result.consumptionRange.lowEnd).toBe(2.25);
    expect(result.consumptionRange.highEnd).toBe(3.25);
    expect(result.consumptionRange.unit).toBe("%");
  });

  it("calculates DFI using actual weight (kg/day)", () => {
    const result = dailyFeedIntake({
      species: "horse",
      status: "lactating_1m",
      weightKg: 500,
    });
    // lactating_1m: total [2, 3.25]
    const expected = expectedDFI(2, 3.25, 500);
    expect(result.dailyFeedIntake.lowEnd).toBe(expected.lowEnd);
    expect(result.dailyFeedIntake.highEnd).toBe(expected.highEnd);
    expect(result.dailyFeedIntake.unit).toBe("kg/day");
  });

  it("does not average the range — preserves both ends", () => {
    const result = dailyFeedIntake(baseInput);
    expect(result.dailyFeedIntake.lowEnd).toBe(6);
    expect(result.dailyFeedIntake.highEnd).toBe(8);
    expect(result.dailyFeedIntake.lowEnd).not.toBe(
      result.dailyFeedIntake.highEnd,
    );
  });

  it("divides percentage by 100 exactly once", () => {
    // 1.5% of 400 kg = 6 kg/day (not 600 or 0.06)
    const result = dailyFeedIntake(baseInput);
    expect(result.dailyFeedIntake.lowEnd).toBe(6);
    expect(result.dailyFeedIntake.highEnd).toBe(8);
  });

  it("handles fractional weight", () => {
    const result = dailyFeedIntake({
      species: "horse",
      status: "adult_average",
      weightKg: 333.5,
    });
    expect(result.dailyFeedIntake.lowEnd).toBeCloseTo(5.0025);
    expect(result.dailyFeedIntake.highEnd).toBeCloseTo(6.67);
  });

  it("returns a frozen result object", () => {
    const result = dailyFeedIntake(baseInput);
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.consumptionRange)).toBe(true);
    expect(Object.isFrozen(result.dailyFeedIntake)).toBe(true);
  });

  it("result type matches DailyFeedIntakeResult contract", () => {
    const result: DailyFeedIntakeResult = dailyFeedIntake(baseInput);
    expect(typeof result.species).toBe("string");
    expect(typeof result.statusId).toBe("string");
    expect(typeof result.weightKg).toBe("number");
    expect(typeof result.consumptionRange.lowEnd).toBe("number");
    expect(typeof result.consumptionRange.highEnd).toBe("number");
    expect(typeof result.dailyFeedIntake.lowEnd).toBe("number");
    expect(typeof result.dailyFeedIntake.highEnd).toBe("number");
  });
});

// -----------------------------------------------------------------------------
// E2E — resolveAnimalStatus() → dailyFeedIntake()
// -----------------------------------------------------------------------------

describe("dailyFeedIntake() — E2E with resolveAnimalStatus()", () => {
  const weightKg = 500;

  const scenarios: Array<{
    label: string;
    input: Record<string, unknown>;
    expectedStatusId: string;
    expectedConsumptionLow: number;
    expectedConsumptionHigh: number;
  }> = [
    {
      label: "Adult maintenance — adult_average",
      input: {
        species: "horse",
        season: "summer",
        weightKg,
        ageInMonths: 60,
        productionCategory: "maintained",
        maintenanceLevel: "average",
      },
      expectedStatusId: "adult_average",
      expectedConsumptionLow: 1.5,
      expectedConsumptionHigh: 2,
    },
    {
      label: "Adult high maintenance — adult_high",
      input: {
        species: "horse",
        season: "summer",
        weightKg,
        ageInMonths: 60,
        productionCategory: "maintained",
        maintenanceLevel: "high",
      },
      expectedStatusId: "adult_high",
      expectedConsumptionLow: 1.75,
      expectedConsumptionHigh: 2.25,
    },
    {
      label: "Adult minimum maintenance — adult_minimum",
      input: {
        species: "horse",
        season: "summer",
        weightKg,
        ageInMonths: 60,
        productionCategory: "maintained",
        maintenanceLevel: "minimum",
      },
      expectedStatusId: "adult_minimum",
      expectedConsumptionLow: 1.5,
      expectedConsumptionHigh: 1.75,
    },
    {
      label: "Light work — working_light",
      input: {
        species: "horse",
        season: "summer",
        weightKg,
        ageInMonths: 60,
        productionCategory: "worker",
        workIntensity: "light",
      },
      expectedStatusId: "working_light",
      expectedConsumptionLow: 1.5,
      expectedConsumptionHigh: 2.5,
    },
    {
      label: "Moderate work — working_moderate",
      input: {
        species: "horse",
        season: "summer",
        weightKg,
        ageInMonths: 60,
        productionCategory: "worker",
        workIntensity: "moderate",
      },
      expectedStatusId: "working_moderate",
      expectedConsumptionLow: 1.75,
      expectedConsumptionHigh: 2.5,
    },
    {
      label: "Heavy work — working_heavy",
      input: {
        species: "horse",
        season: "summer",
        weightKg,
        ageInMonths: 60,
        productionCategory: "worker",
        workIntensity: "heavy",
      },
      expectedStatusId: "working_heavy",
      expectedConsumptionLow: 2,
      expectedConsumptionHigh: 3,
    },
    {
      label: "Very heavy work — working_very_heavy",
      input: {
        species: "horse",
        season: "summer",
        weightKg,
        ageInMonths: 60,
        productionCategory: "worker",
        workIntensity: "very_heavy",
      },
      expectedStatusId: "working_very_heavy",
      expectedConsumptionLow: 2.25,
      expectedConsumptionHigh: 3.25,
    },
    {
      label: "Stallion breeding — stallions_breeding",
      input: {
        species: "horse",
        season: "summer",
        weightKg,
        ageInMonths: 60,
        productionCategory: "breeder",
        sex: "male",
        isBreeding: true,
      },
      expectedStatusId: "stallions_breeding",
      expectedConsumptionLow: 1.75,
      expectedConsumptionHigh: 2.5,
    },
    {
      label: "Stallion nonbreeding — stallions_nonbreeding",
      input: {
        species: "horse",
        season: "summer",
        weightKg,
        ageInMonths: 60,
        productionCategory: "breeder",
        sex: "male",
        isBreeding: false,
      },
      expectedStatusId: "stallions_nonbreeding",
      expectedConsumptionLow: 1.5,
      expectedConsumptionHigh: 2,
    },
    {
      label: "Pregnant month 1 — pregnant_1m",
      input: {
        species: "horse",
        season: "summer",
        weightKg,
        ageInMonths: 60,
        productionCategory: "breeder",
        sex: "female",
        pregnantMonth: 1,
      },
      expectedStatusId: "pregnant_1m",
      expectedConsumptionLow: 1.5,
      expectedConsumptionHigh: 2,
    },
    {
      label: "Pregnant month 8 — pregnant_8m",
      input: {
        species: "horse",
        season: "summer",
        weightKg,
        ageInMonths: 60,
        productionCategory: "breeder",
        sex: "female",
        pregnantMonth: 8,
      },
      expectedStatusId: "pregnant_8m",
      expectedConsumptionLow: 1.75,
      expectedConsumptionHigh: 2.25,
    },
    {
      label: "Lactating month 1 — lactating_1m",
      input: {
        species: "horse",
        season: "summer",
        weightKg,
        ageInMonths: 60,
        productionCategory: "breeder",
        sex: "female",
        lactatingMonth: 1,
      },
      expectedStatusId: "lactating_1m",
      expectedConsumptionLow: 2,
      expectedConsumptionHigh: 3.25,
    },
    {
      label: "Lactating month 6 — lactating_6m",
      input: {
        species: "horse",
        season: "summer",
        weightKg,
        ageInMonths: 60,
        productionCategory: "breeder",
        sex: "female",
        lactatingMonth: 6,
      },
      expectedStatusId: "lactating_6m",
      expectedConsumptionLow: 1.5,
      expectedConsumptionHigh: 2.25,
    },
    {
      label: "Growing 4m — growing_4m",
      input: {
        species: "horse",
        season: "summer",
        weightKg: 300,
        ageInMonths: 4,
      },
      expectedStatusId: "growing_4m",
      expectedConsumptionLow: 2.5,
      expectedConsumptionHigh: 3.5,
    },
    {
      label: "Growing 12m — growing_12m",
      input: {
        species: "horse",
        season: "summer",
        weightKg: 350,
        ageInMonths: 12,
      },
      expectedStatusId: "growing_12m",
      expectedConsumptionLow: 2,
      expectedConsumptionHigh: 3,
    },
  ];

  for (const s of scenarios) {
    it(s.label, () => {
      // Step 1: Resolve animal status through the real resolver
      const statusId = resolveHorseStatusId(s.input);
      expect(statusId).toBe(s.expectedStatusId);

      // Step 2: Pass the resolved status into dailyFeedIntake()
      const result = dailyFeedIntake({
        species: "horse",
        status: statusId,
        weightKg: s.input.weightKg as number,
      });

      // Step 3: Verify the complete result
      expect(result.species).toBe("horse");
      expect(result.statusId).toBe(s.expectedStatusId);
      expect(result.weightKg).toBe(s.input.weightKg);
      expect(result.consumptionRange).toEqual({
        lowEnd: s.expectedConsumptionLow,
        highEnd: s.expectedConsumptionHigh,
        unit: "%",
      });

      // Step 4: Verify DFI calculation
      const expected = expectedDFI(
        s.expectedConsumptionLow,
        s.expectedConsumptionHigh,
        s.input.weightKg as number,
      );
      expect(result.dailyFeedIntake.lowEnd).toBeCloseTo(expected.lowEnd);
      expect(result.dailyFeedIntake.highEnd).toBeCloseTo(expected.highEnd);
      expect(result.dailyFeedIntake.unit).toBe("kg/day");
    });
  }

  it("uses real Horse Consumption data — not mocked values", () => {
    const statusId = resolveHorseStatusId({
      species: "horse",
      season: "winter",
      weightKg: 450,
      ageInMonths: 36,
      productionCategory: "worker",
      workIntensity: "moderate",
    });
    expect(statusId).toBe("working_moderate");

    const result = dailyFeedIntake({
      species: "horse",
      status: statusId,
      weightKg: 450,
    });
    // working_moderate: [1.75, 2.5] at 450 kg → [7.875, 11.25]
    expect(result.consumptionRange.lowEnd).toBe(1.75);
    expect(result.consumptionRange.highEnd).toBe(2.5);
    expect(result.dailyFeedIntake.lowEnd).toBeCloseTo(7.875);
    expect(result.dailyFeedIntake.highEnd).toBe(11.25);
  });
});

// -----------------------------------------------------------------------------
// Error handling
// -----------------------------------------------------------------------------

describe("dailyFeedIntake() — error handling", () => {
  it("rejects unsupported species", () => {
    expect(() =>
      dailyFeedIntake({
        species: "dairy",
        status: "adult_average",
        weightKg: 400,
      }),
    ).toThrow(UnsupportedConsumptionSpeciesError);
  });

  it("rejects unknown Horse status", () => {
    expect(() =>
      dailyFeedIntake({
        species: "horse",
        status: "no_such_status",
        weightKg: 400,
      }),
    ).toThrow(UnknownHorseStatusError);
  });

  it("rejects empty status id", () => {
    expect(() =>
      dailyFeedIntake({ species: "horse", status: "", weightKg: 400 }),
    ).toThrow(UnknownHorseStatusError);
  });

  it("rejects zero weight", () => {
    expect(() =>
      dailyFeedIntake({
        species: "horse",
        status: "adult_average",
        weightKg: 0,
      }),
    ).toThrow(InvalidConsumptionWeightError);
  });

  it("rejects negative weight", () => {
    expect(() =>
      dailyFeedIntake({
        species: "horse",
        status: "adult_average",
        weightKg: -100,
      }),
    ).toThrow(InvalidConsumptionWeightError);
  });

  it("rejects NaN weight", () => {
    expect(() =>
      dailyFeedIntake({
        species: "horse",
        status: "adult_average",
        weightKg: NaN,
      }),
    ).toThrow(InvalidConsumptionWeightError);
  });

  it("rejects Infinity weight", () => {
    expect(() =>
      dailyFeedIntake({
        species: "horse",
        status: "adult_average",
        weightKg: Infinity,
      }),
    ).toThrow(InvalidConsumptionWeightError);
  });

  it("does not resolve animal status itself — receives resolved status", () => {
    // dailyFeedIntake() takes a status id string, not raw parameters.
    // It should not call resolveAnimalStatus internally.
    const result = dailyFeedIntake({
      species: "horse",
      status: "adult_average",
      weightKg: 400,
    });
    expect(result.statusId).toBe("adult_average");
    expect(result.species).toBe("horse");
  });
});

// -----------------------------------------------------------------------------
// Public export verification
// -----------------------------------------------------------------------------

describe("dailyFeedIntake() — public export", () => {
  it("is exported from the consumption barrel", () => {
    expect(typeof dailyFeedIntake).toBe("function");
    expect(dailyFeedIntake.name).toBe("dailyFeedIntake");
  });
});
