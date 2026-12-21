//==========================================================================================//
//  Consumption — Provider Tests                                                            //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import {
  HorseConsumptionProvider,
  InvalidConsumptionDataError,
  UnknownHorseStatusError,
  MissingTotalConsumptionError,
  InvalidConsumptionRangeError,
  ConsumptionDataLoadError,
  type HorseConsumptionData,
  type TotalConsumptionRange,
} from "../calc/consumption";
import { consumption as canonicalHorseConsumption } from "@vetwo/feed-data-horse";

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

function rawEntry(
  total: [number, number],
  forage: [number, number] = [1, 2],
  concentrate: [number, number] = [0, 0.5],
): Record<string, unknown> {
  return { forage, concentrate, total };
}

function rawDataset(entries: Record<string, unknown>): unknown {
  return entries;
}

// -----------------------------------------------------------------------------
// Canonical data integration
// -----------------------------------------------------------------------------

describe("provider — canonical Horse Consumption data", () => {
  const provider = HorseConsumptionProvider.fromCanonical();

  it("loads the real Horse Consumption dataset successfully", () => {
    expect(provider.hasHorseStatus("adult_average")).toBe(true);
    expect(provider.listHorseStatuses().length).toBeGreaterThan(0);
  });

  it("lists all canonical Horse statuses", () => {
    const statuses = provider.listHorseStatuses();
    expect(statuses).toEqual([...statuses].sort());
    for (const statusId of Object.keys(canonicalHorseConsumption)) {
      expect(statuses).toContain(statusId);
    }
  });

  it("retrieves adult_average with exact source values", () => {
    const result = provider.getTotalConsumption("adult_average");
    expect(result).toEqual({ lowEnd: 1.5, highEnd: 2 });
  });

  it("retrieves every canonical status with exact source values", () => {
    for (const [statusId, entry] of Object.entries(
      canonicalHorseConsumption as Record<string, { total: [number, number] }>,
    )) {
      const result = provider.getTotalConsumption(statusId);
      expect(result.lowEnd).toBe(entry.total[0]);
      expect(result.highEnd).toBe(entry.total[1]);
    }
  });

  it("does not convert or round values", () => {
    const result = provider.getTotalConsumption("working_very_heavy");
    expect(result).toEqual({ lowEnd: 2.25, highEnd: 3.25 });
  });

  it("does not depend on animal weight", () => {
    const result = provider.getTotalConsumption("adult_average");
    expect(result).toEqual({ lowEnd: 1.5, highEnd: 2 });
    // No weight argument exists on the lookup contract.
    expect(
      typeof (provider as { getTotalConsumption: unknown }).getTotalConsumption,
    ).toBe("function");
  });

  it("reports unknown status with available statuses", () => {
    expect(() => provider.getTotalConsumption("no_such_status")).toThrow(
      UnknownHorseStatusError,
    );
    try {
      provider.getTotalConsumption("no_such_status");
    } catch (error) {
      expect((error as UnknownHorseStatusError).code).toBe(
        "HORSE_STATUS_NOT_FOUND",
      );
      expect(
        (error as UnknownHorseStatusError).details.availableStatuses,
      ).toContain("adult_average");
    }
  });

  it("rejects empty status id", () => {
    expect(() => provider.getTotalConsumption("")).toThrow(
      UnknownHorseStatusError,
    );
  });
});

// -----------------------------------------------------------------------------
// Validation — synthetic data
// -----------------------------------------------------------------------------

describe("provider — validation", () => {
  it("rejects a missing dataset (null)", () => {
    expect(() => new HorseConsumptionProvider(null)).toThrow(
      InvalidConsumptionDataError,
    );
  });

  it("rejects a missing dataset (undefined)", () => {
    expect(() => new HorseConsumptionProvider(undefined)).toThrow(
      InvalidConsumptionDataError,
    );
  });

  it("rejects a non-object root structure", () => {
    expect(() => new HorseConsumptionProvider(["adult_average"])).toThrow(
      InvalidConsumptionDataError,
    );
    expect(() => new HorseConsumptionProvider(42)).toThrow(
      InvalidConsumptionDataError,
    );
    expect(() => new HorseConsumptionProvider("adult_average")).toThrow(
      InvalidConsumptionDataError,
    );
  });

  it("rejects an empty dataset", () => {
    expect(() => new HorseConsumptionProvider({})).toThrow(
      InvalidConsumptionDataError,
    );
  });

  it("rejects an empty status id key", () => {
    expect(
      () => new HorseConsumptionProvider({ "": rawEntry([1.5, 2]) }),
    ).toThrow(InvalidConsumptionDataError);
  });

  it("rejects a non-object status entry", () => {
    expect(
      () => new HorseConsumptionProvider({ adult_average: "not-an-object" }),
    ).toThrow(InvalidConsumptionDataError);
  });

  it("rejects a missing total range", () => {
    expect(
      () =>
        new HorseConsumptionProvider({
          adult_average: { forage: [1.5, 2], concentrate: [0, 0.5] },
        }),
    ).toThrow(MissingTotalConsumptionError);
  });

  it("rejects a total range missing the lower value", () => {
    expect(
      () =>
        new HorseConsumptionProvider({
          adult_average: {
            forage: [1.5, 2],
            concentrate: [0, 0.5],
            total: [2],
          },
        }),
    ).toThrow(InvalidConsumptionRangeError);
  });

  it("rejects a total range missing the upper value", () => {
    expect(
      () =>
        new HorseConsumptionProvider({
          adult_average: {
            forage: [1.5, 2],
            concentrate: [0, 0.5],
            total: [1.5],
          },
        }),
    ).toThrow(InvalidConsumptionRangeError);
  });

  it("rejects more than two range values", () => {
    expect(
      () =>
        new HorseConsumptionProvider({
          adult_average: {
            forage: [1.5, 2],
            concentrate: [0, 0.5],
            total: [1.5, 2, 2.5],
          },
        }),
    ).toThrow(InvalidConsumptionRangeError);
  });

  it("rejects non-numeric range values", () => {
    expect(
      () =>
        new HorseConsumptionProvider({
          adult_average: {
            forage: [1.5, 2],
            concentrate: [0, 0.5],
            total: ["1.5", 2],
          },
        }),
    ).toThrow(InvalidConsumptionRangeError);
  });

  it("rejects NaN range values", () => {
    expect(
      () =>
        new HorseConsumptionProvider({
          adult_average: {
            forage: [1.5, 2],
            concentrate: [0, 0.5],
            total: [NaN, 2],
          },
        }),
    ).toThrow(InvalidConsumptionRangeError);
  });

  it("rejects Infinity range values", () => {
    expect(
      () =>
        new HorseConsumptionProvider({
          adult_average: {
            forage: [1.5, 2],
            concentrate: [0, 0.5],
            total: [Infinity, 2],
          },
        }),
    ).toThrow(InvalidConsumptionRangeError);
  });

  it("rejects negative range values", () => {
    expect(
      () =>
        new HorseConsumptionProvider({
          adult_average: {
            forage: [1.5, 2],
            concentrate: [0, 0.5],
            total: [-1.5, 2],
          },
        }),
    ).toThrow(InvalidConsumptionRangeError);
  });

  it("rejects reversed ranges", () => {
    expect(
      () =>
        new HorseConsumptionProvider({
          adult_average: {
            forage: [1.5, 2],
            concentrate: [0, 0.5],
            total: [2, 1.5],
          },
        }),
    ).toThrow(InvalidConsumptionRangeError);
  });
});

// -----------------------------------------------------------------------------
// Loader
// -----------------------------------------------------------------------------

describe("loader — loadCanonicalHorseConsumption", () => {
  it("returns the canonical dataset", () => {
    const data = HorseConsumptionProvider.fromCanonical();
    expect(data.hasHorseStatus("adult_average")).toBe(true);
  });
});

// -----------------------------------------------------------------------------
// Error integrity
// -----------------------------------------------------------------------------

describe("errors", () => {
  it("carry structured codes and details", () => {
    const error = new UnknownHorseStatusError("x", ["adult_average"]);
    expect(error.code).toBe("HORSE_STATUS_NOT_FOUND");
    expect(error.name).toBe("ConsumptionError");
    expect(error.toJSON().code).toBe("HORSE_STATUS_NOT_FOUND");
    expect(error.message).toContain("x");
    expect(error.message).toContain("adult_average");
  });

  it("InvalidConsumptionDataError carries code INVALID_CONSUMPTION_DATA", () => {
    const error = new InvalidConsumptionDataError("horse", "$.x", "bad", null);
    expect(error.code).toBe("INVALID_CONSUMPTION_DATA");
  });

  it("MissingTotalConsumptionError carries code MISSING_TOTAL_CONSUMPTION", () => {
    const error = new MissingTotalConsumptionError("adult_average");
    expect(error.code).toBe("MISSING_TOTAL_CONSUMPTION");
  });

  it("InvalidConsumptionRangeError carries code INVALID_CONSUMPTION_RANGE", () => {
    const error = new InvalidConsumptionRangeError(
      "adult_average",
      "total",
      "bad",
      [1, 2],
    );
    expect(error.code).toBe("INVALID_CONSUMPTION_RANGE");
  });

  it("ConsumptionDataLoadError carries code CONSUMPTION_DATA_LOAD_ERROR", () => {
    const error = new ConsumptionDataLoadError("boom", {}, new Error("orig"));
    expect(error.code).toBe("CONSUMPTION_DATA_LOAD_ERROR");
    expect(error.details.cause).toBeInstanceOf(Error);
  });
});

// -----------------------------------------------------------------------------
// Result contract typing
// -----------------------------------------------------------------------------

describe("contract", () => {
  it("returns a TotalConsumptionRange with lowEnd and highEnd", () => {
    const provider = HorseConsumptionProvider.fromCanonical();
    const result: TotalConsumptionRange =
      provider.getTotalConsumption("lactating_1m");
    expect(result.lowEnd).toBe(2);
    expect(result.highEnd).toBe(3.25);
  });

  it("preserves source values without conversion (growing_4m)", () => {
    const provider = HorseConsumptionProvider.fromCanonical();
    const result = provider.getTotalConsumption("growing_4m");
    expect(result.lowEnd).toBe(2.5);
    expect(result.highEnd).toBe(3.5);
  });
});
