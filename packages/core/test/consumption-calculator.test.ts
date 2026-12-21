//==========================================================================================//
//  Consumption — DFI Calculator Tests                                                      //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import {
  calculateDailyFeedIntake,
  type DailyFeedIntakeInput,
} from "../calc/consumption";
import {
  InvalidConsumptionWeightError,
  InvalidConsumptionRangeError,
} from "../calc/consumption";

const range = (lowEnd: number, highEnd: number, unit: "%" = "%") => ({
  lowEnd,
  highEnd,
  unit,
});

const input = (
  range: { lowEnd: number; highEnd: number; unit: "%" },
  weightKg: number,
): DailyFeedIntakeInput => ({ range, weightKg });

// -----------------------------------------------------------------------------
// Calculator — mathematical contract
// -----------------------------------------------------------------------------

describe("calculateDailyFeedIntake — math", () => {
  const cases: Array<{
    label: string;
    lowEnd: number;
    highEnd: number;
    weightKg: number;
    expectedLow: number;
    expectedHigh: number;
  }> = [
    {
      label: "1.5%–2% @ 400 kg",
      lowEnd: 1.5,
      highEnd: 2,
      weightKg: 400,
      expectedLow: 6,
      expectedHigh: 8,
    },
    {
      label: "1%–1.5% @ 200 kg",
      lowEnd: 1,
      highEnd: 1.5,
      weightKg: 200,
      expectedLow: 2,
      expectedHigh: 3,
    },
    {
      label: "2%–2.5% @ 500 kg",
      lowEnd: 2,
      highEnd: 2.5,
      weightKg: 500,
      expectedLow: 10,
      expectedHigh: 12.5,
    },
    {
      label: "1.5%–2% @ 333 kg",
      lowEnd: 1.5,
      highEnd: 2,
      weightKg: 333,
      expectedLow: 4.995,
      expectedHigh: 6.66,
    },
  ];

  for (const c of cases) {
    it(c.label, () => {
      const result = calculateDailyFeedIntake(
        input(range(c.lowEnd, c.highEnd), c.weightKg),
      );
      expect(result.unit).toBe("kg/day");
      expect(result.lowEnd).toBeCloseTo(c.expectedLow);
      expect(result.highEnd).toBeCloseTo(c.expectedHigh);
    });
  }

  it("computes both endpoints independently", () => {
    const result = calculateDailyFeedIntake(input(range(1.5, 2), 400));
    expect(result.lowEnd).toBe(6);
    expect(result.highEnd).toBe(8);
  });

  it("preserves floating-point precision without rounding", () => {
    const result = calculateDailyFeedIntake(input(range(1.5, 2), 333));
    expect(result.lowEnd).toBe(4.995);
    expect(result.highEnd).toBe(6.66);
  });

  it("handles equal low and high endpoints", () => {
    const result = calculateDailyFeedIntake(input(range(2, 2), 100));
    expect(result.lowEnd).toBe(2);
    expect(result.highEnd).toBe(2);
  });

  it("handles zero lower endpoint", () => {
    const result = calculateDailyFeedIntake(input(range(0, 2), 100));
    expect(result.lowEnd).toBe(0);
    expect(result.highEnd).toBe(2);
  });
});

// -----------------------------------------------------------------------------
// Calculator — weight validation
// -----------------------------------------------------------------------------

describe("calculateDailyFeedIntake — weight validation", () => {
  const baseRange = range(1.5, 2);

  it("accepts valid positive integer weight", () => {
    const result = calculateDailyFeedIntake(input(baseRange, 400));
    expect(result.lowEnd).toBe(6);
  });

  it("accepts valid positive decimal weight", () => {
    const result = calculateDailyFeedIntake(input(baseRange, 333.5));
    expect(result.lowEnd).toBeCloseTo(5.0025);
    expect(result.highEnd).toBeCloseTo(6.67);
  });

  it("rejects zero weight", () => {
    expect(() => calculateDailyFeedIntake(input(baseRange, 0))).toThrow(
      InvalidConsumptionWeightError,
    );
  });

  it("rejects negative weight", () => {
    expect(() => calculateDailyFeedIntake(input(baseRange, -100))).toThrow(
      InvalidConsumptionWeightError,
    );
  });

  it("rejects NaN weight", () => {
    expect(() => calculateDailyFeedIntake(input(baseRange, NaN))).toThrow(
      InvalidConsumptionWeightError,
    );
  });

  it("rejects Infinity weight", () => {
    expect(() => calculateDailyFeedIntake(input(baseRange, Infinity))).toThrow(
      InvalidConsumptionWeightError,
    );
  });

  it("rejects -Infinity weight", () => {
    expect(() => calculateDailyFeedIntake(input(baseRange, -Infinity))).toThrow(
      InvalidConsumptionWeightError,
    );
  });

  it("rejects missing weight (undefined)", () => {
    expect(() =>
      calculateDailyFeedIntake({
        range: baseRange,
        weightKg: undefined as unknown as number,
      }),
    ).toThrow(InvalidConsumptionWeightError);
  });

  it("rejects invalid weight type (string)", () => {
    expect(() =>
      calculateDailyFeedIntake({
        range: baseRange,
        weightKg: "400" as unknown as number,
      }),
    ).toThrow(InvalidConsumptionWeightError);
  });

  it("carries structured error details for invalid weight", () => {
    try {
      calculateDailyFeedIntake(input(baseRange, NaN));
    } catch (error) {
      const err = error as InvalidConsumptionWeightError;
      expect(err.code).toBe("INVALID_CONSUMPTION_WEIGHT");
      expect(err.details.field).toBe("weightKg");
    }
  });
});

// -----------------------------------------------------------------------------
// Calculator — range validation
// -----------------------------------------------------------------------------

describe("calculateDailyFeedIntake — range validation", () => {
  const weight = 400;

  it("accepts a valid range", () => {
    const result = calculateDailyFeedIntake(input(range(1.5, 2), weight));
    expect(result.lowEnd).toBe(6);
    expect(result.highEnd).toBe(8);
  });

  it("rejects missing range", () => {
    expect(() =>
      calculateDailyFeedIntake({
        range: undefined as unknown,
        weightKg: weight,
      }),
    ).toThrow(InvalidConsumptionRangeError);
  });

  it("rejects non-object range", () => {
    expect(() =>
      calculateDailyFeedIntake({
        range: "not-a-range" as unknown,
        weightKg: weight,
      }),
    ).toThrow(InvalidConsumptionRangeError);
  });

  it("rejects missing lowEnd", () => {
    expect(() =>
      calculateDailyFeedIntake(
        input(
          { highEnd: 2, unit: "%" } as unknown as {
            lowEnd: number;
            highEnd: number;
            unit: "%";
          },
          weight,
        ),
      ),
    ).toThrow(InvalidConsumptionRangeError);
  });

  it("rejects missing highEnd", () => {
    expect(() =>
      calculateDailyFeedIntake(
        input(
          { lowEnd: 1.5, unit: "%" } as unknown as {
            lowEnd: number;
            highEnd: number;
            unit: "%";
          },
          weight,
        ),
      ),
    ).toThrow(InvalidConsumptionRangeError);
  });

  it("rejects negative lower endpoint", () => {
    expect(() =>
      calculateDailyFeedIntake(input(range(-1.5, 2), weight)),
    ).toThrow(InvalidConsumptionRangeError);
  });

  it("rejects negative upper endpoint", () => {
    expect(() =>
      calculateDailyFeedIntake(input(range(1.5, -2), weight)),
    ).toThrow(InvalidConsumptionRangeError);
  });

  it("rejects reversed endpoints", () => {
    expect(() =>
      calculateDailyFeedIntake(input(range(2, 1.5), weight)),
    ).toThrow(InvalidConsumptionRangeError);
  });

  it("rejects non-numeric lowEnd", () => {
    expect(() =>
      calculateDailyFeedIntake(
        input(
          { lowEnd: "1.5" as unknown as number, highEnd: 2, unit: "%" },
          weight,
        ),
      ),
    ).toThrow(InvalidConsumptionRangeError);
  });

  it("rejects NaN endpoints", () => {
    expect(() =>
      calculateDailyFeedIntake(input(range(NaN, 2), weight)),
    ).toThrow(InvalidConsumptionRangeError);
    expect(() =>
      calculateDailyFeedIntake(input(range(1.5, NaN), weight)),
    ).toThrow(InvalidConsumptionRangeError);
  });

  it("rejects Infinity endpoints", () => {
    expect(() =>
      calculateDailyFeedIntake(input(range(Infinity, 2), weight)),
    ).toThrow(InvalidConsumptionRangeError);
    expect(() =>
      calculateDailyFeedIntake(input(range(1.5, -Infinity), weight)),
    ).toThrow(InvalidConsumptionRangeError);
  });

  it("rejects unsupported range unit", () => {
    expect(() =>
      calculateDailyFeedIntake(
        input({ lowEnd: 1.5, highEnd: 2, unit: "kg/day" as "%" }, weight),
      ),
    ).toThrow(InvalidConsumptionRangeError);
  });

  it("carries structured error details for invalid range", () => {
    try {
      calculateDailyFeedIntake(input(range(2, 1.5), weight));
    } catch (error) {
      const err = error as InvalidConsumptionRangeError;
      expect(err.code).toBe("INVALID_CONSUMPTION_RANGE");
    }
  });
});
