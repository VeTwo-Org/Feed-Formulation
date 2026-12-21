//==========================================================================================//
//  Consumption — Range Resolver Tests                                                      //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import {
  resolveConsumptionRange,
  type ConsumptionRangeInput,
} from "../calc/consumption";
import {
  UnsupportedConsumptionSpeciesError,
  UnknownHorseStatusError,
} from "../calc/consumption";
import { consumption as canonicalHorseConsumption } from "@vetwo/feed-data-horse";

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const horseInput = (status: string): ConsumptionRangeInput => ({
  species: "horse",
  status,
});

const source = canonicalHorseConsumption as Record<
  string,
  { total: [number, number] }
>;
const allStatuses = Object.keys(source);

// -----------------------------------------------------------------------------
// Resolver — real Horse data
// -----------------------------------------------------------------------------

describe("resolveConsumptionRange — Horse data", () => {
  it("resolves adult_average with exact source values", () => {
    const result = resolveConsumptionRange(horseInput("adult_average"));
    expect(result).toEqual({
      lowEnd: 1.5,
      highEnd: 2,
      unit: "%",
    });
  });

  it("resolves every canonical Horse Consumption status", () => {
    for (const statusId of allStatuses) {
      const result = resolveConsumptionRange(horseInput(statusId));
      expect(result.unit).toBe("%");
      expect(result.lowEnd).toBe(source[statusId].total[0]);
      expect(result.highEnd).toBe(source[statusId].total[1]);
    }
  });

  it("covers all 37 canonical Horse statuses", () => {
    expect(allStatuses).toHaveLength(37);
    for (const statusId of allStatuses) {
      expect(() => resolveConsumptionRange(horseInput(statusId))).not.toThrow();
    }
  });

  it("uses only total; forage and concentrate do not influence the result", () => {
    // adult_average: forage [1.5, 2], concentrate [0, 0.5], total [1.5, 2]
    const result = resolveConsumptionRange(horseInput("adult_average"));
    expect(result.lowEnd).toBe(source.adult_average.total[0]);
    expect(result.highEnd).toBe(source.adult_average.total[1]);
    // Sanity: forage/concentrate differ from total for some statuses yet
    // the resolver still returns total.
    const workingHeavy = resolveConsumptionRange(horseInput("working_heavy"));
    expect(workingHeavy.lowEnd).toBe(source.working_heavy.total[0]);
    expect(workingHeavy.highEnd).toBe(source.working_heavy.total[1]);
    expect(source.working_heavy.forage).not.toEqual(source.working_heavy.total);
    expect(source.working_heavy.concentrate).not.toEqual(
      source.working_heavy.total,
    );
  });

  it("preserves original numeric values without conversion or rounding", () => {
    const result = resolveConsumptionRange(horseInput("working_very_heavy"));
    expect(result.lowEnd).toBe(2.25);
    expect(result.highEnd).toBe(3.25);
    expect(result.unit).toBe("%");
  });
});

// -----------------------------------------------------------------------------
// Resolver — errors
// -----------------------------------------------------------------------------

describe("resolveConsumptionRange — errors", () => {
  it("rejects unsupported species", () => {
    for (const species of [
      "dairy",
      "beef",
      "goat",
      "sheep",
      "rabbit",
      "poultry",
      "cattle",
    ]) {
      expect(() =>
        resolveConsumptionRange({ species, status: "adult_average" }),
      ).toThrow(UnsupportedConsumptionSpeciesError);
      try {
        resolveConsumptionRange({ species, status: "adult_average" });
      } catch (error) {
        expect((error as UnsupportedConsumptionSpeciesError).code).toBe(
          "UNSUPPORTED_SPECIES",
        );
        expect(
          (error as UnsupportedConsumptionSpeciesError).details.supported,
        ).toEqual(["horse"]);
      }
    }
  });

  it("does not fall back to Horse data for other species", () => {
    expect(() =>
      resolveConsumptionRange({ species: "dairy", status: "adult_average" }),
    ).toThrow(UnsupportedConsumptionSpeciesError);
  });

  it("rejects unknown Horse status", () => {
    expect(() => resolveConsumptionRange(horseInput("no_such_status"))).toThrow(
      UnknownHorseStatusError,
    );
    try {
      resolveConsumptionRange(horseInput("no_such_status"));
    } catch (error) {
      expect((error as UnknownHorseStatusError).code).toBe(
        "HORSE_STATUS_NOT_FOUND",
      );
    }
  });

  it("rejects empty status id", () => {
    expect(() => resolveConsumptionRange(horseInput(""))).toThrow(
      UnknownHorseStatusError,
    );
  });
});
