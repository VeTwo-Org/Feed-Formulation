//==========================================================================================//
//  Formulation Domain — Phase 06 As-Fed Normalization Tests                                //
//  CP percent → g/kg as-fed, DE passthrough, DFI/requirement passthrough, order/alignment, //
//  repeated selections, precision, and traceability.                                        //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import { resolveAnimalStatus } from "../../../calc/animal-status";
import { adaptHorseRequirements } from "../../../calc/formulation/horseRequirements";
import { normalizeFormulationRequest } from "../../../calc/formulation/normalization";
import {
  realClassifiedFeed,
  realHorseResult,
  selection,
} from "../request-assembly/helpers";
import {
  assembleRequest,
  real500Request,
  syntheticFeedWith,
} from "./helpers";

function horseResultFor(
  statusId: string,
  weightKg: number,
  extra: Record<string, unknown>,
): ReturnType<typeof realHorseResult> {
  const resolved = resolveAnimalStatus({
    species: "horse",
    season: "summer",
    weightKg,
    ...extra,
  });
  if (!resolved.success) throw new Error(`status resolution failed: ${statusId}`);
  return adaptHorseRequirements({ statusResult: resolved, weightKg });
}

const ADULT_HIGH_400 = {
  ageInMonths: 60,
  sex: "female",
  productionCategory: "maintained",
  maintenanceLevel: "high",
} as const;

describe("Phase 06 as-fed normalization", () => {
  it("converts CP percent to g/kg as-fed and passes DE through", () => {
    const result = normalizeFormulationRequest(real500Request());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const byItem = new Map(
      result.normalized.cpCoefficients.map((coefficient) => [
        coefficient.itemId,
        coefficient,
      ]),
    );
    const alfalfa = byItem.get("item-0")!;
    const oats = byItem.get("item-1")!;
    const limestone = byItem.get("item-2")!;

    expect(alfalfa.value).toBe(180);
    expect(alfalfa.unit).toBe("g/kg");
    expect(alfalfa.basis).toBe("asFed");
    expect(oats.value).toBe(118);
    expect(limestone.value).toBe(0);

    const deByItem = new Map(
      result.normalized.deCoefficients.map((coefficient) => [
        coefficient.itemId,
        coefficient,
      ]),
    );
    expect(deByItem.get("item-0")!.value).toBe(2.24);
    expect(deByItem.get("item-1")!.value).toBe(2.85);
    expect(deByItem.get("item-2")!.value).toBe(0);
    for (const coefficient of result.normalized.deCoefficients) {
      expect(coefficient.unit).toBe("Mcal/kg");
      expect(coefficient.basis).toBe("asFed");
    }
  });

  it("preserves DFI and daily-total requirements without rounding", () => {
    const result = normalizeFormulationRequest(real500Request());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.normalized.dfiLower.value).toBe(7.5);
    expect(result.normalized.dfiLower.unit).toBe("kg/day");
    expect(result.normalized.dfiLower.basis).toBe("asFed");
    expect(result.normalized.dfiLower.semantics).toBe("minimum");
    expect(result.normalized.dfiUpper.value).toBe(10);
    expect(result.normalized.dfiUpper.semantics).toBe("maximum");
    expect(result.normalized.cpRequirement.value).toBe(630);
    expect(result.normalized.cpRequirement.unit).toBe("g/day");
    expect(result.normalized.cpRequirement.semantics).toBe("minimum");
    expect(result.normalized.deRequirement.value).toBe(16.7);
    expect(result.normalized.deRequirement.unit).toBe("Mcal/day");
    expect(result.normalized.deRequirement.semantics).toBe("minimum");
  });

  it("preserves non-rounded DFI values from the real snapshot", () => {
    const request = assembleRequest(
      horseResultFor("adult_high", 400, ADULT_HIGH_400),
      [
        selection("item-0", realClassifiedFeed("alfalfa_hay_early_bloom")),
        selection("item-1", realClassifiedFeed("oats_grain")),
      ],
    );
    const result = normalizeFormulationRequest(request);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.normalized.dfiLower.value).toBe(7.000000000000001);
    expect(result.normalized.dfiUpper.value).toBeGreaterThan(
      result.normalized.dfiLower.value,
    );
  });

  it("preserves non-integer CP precision and zero vs missing", () => {
    const request = assembleRequest(
      realHorseResult(500),
      [
        selection(
          "item-0",
          syntheticFeedWith({
            cp: { value: 5.1 },
            de: { value: 0 },
          }),
        ),
      ],
    );
    const result = normalizeFormulationRequest(request);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.normalized.cpCoefficients[0]!.value).toBeCloseTo(51, 10);
    expect(result.normalized.deCoefficients[0]!.value).toBe(0);
  });

  it("preserves repeated selections with distinct item ids", () => {
    const request = assembleRequest(
      realHorseResult(500),
      [
        selection("item-a", realClassifiedFeed("alfalfa_hay_early_bloom")),
        selection("item-b", realClassifiedFeed("alfalfa_hay_early_bloom")),
      ],
    );
    const result = normalizeFormulationRequest(request);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.normalized.feeds.map((feed) => feed.itemId)).toEqual([
      "item-a",
      "item-b",
    ]);
    expect(
      result.normalized.cpCoefficients.map((coefficient) => coefficient.value),
    ).toEqual([180, 180]);
    expect(
      result.normalized.deCoefficients.map((coefficient) => coefficient.value),
    ).toEqual([2.24, 2.24]);
    expect(result.warnings.some((w) => w.code === "DUPLICATE_SOURCE_FEED_IDENTITY")).toBe(
      true,
    );
  });

  it("aligns feeds, CP coefficients, and DE coefficients by index/itemId", () => {
    const result = normalizeFormulationRequest(real500Request());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.normalized.feeds).toHaveLength(
      result.normalized.cpCoefficients.length,
    );
    expect(result.normalized.feeds).toHaveLength(
      result.normalized.deCoefficients.length,
    );
    result.normalized.feeds.forEach((feed, index) => {
      expect(result.normalized.cpCoefficients[index]!.itemId).toBe(feed.itemId);
      expect(result.normalized.cpCoefficients[index]!.feedId).toBe(feed.feedId);
      expect(result.normalized.deCoefficients[index]!.itemId).toBe(feed.itemId);
      expect(result.normalized.deCoefficients[index]!.feedId).toBe(feed.feedId);
    });
  });

  it("builds traceability for every coefficient, DFI bound, and requirement", () => {
    const result = normalizeFormulationRequest(real500Request());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.normalized.traceability).toHaveLength(
      result.normalized.feeds.length * 2 + 4,
    );
    for (const coefficient of result.normalized.cpCoefficients) {
      expect(coefficient.traceability.originalValue).toBe(
        coefficient.value / 10,
      );
      expect(coefficient.traceability.originalUnit).toBe("%");
      expect(coefficient.traceability.normalizedValue).toBe(coefficient.value);
      expect(coefficient.traceability.normalizedUnit).toBe("g/kg");
      expect(coefficient.traceability.feedId).toBe(coefficient.feedId);
      expect(coefficient.traceability.itemId).toBe(coefficient.itemId);
      expect(coefficient.traceability.fieldPath).toBe(
        `selectedFeeds[${result.normalized.feeds.findIndex(
          (feed) => feed.itemId === coefficient.itemId,
        )}].feed.cp`,
      );
    }
    for (const coefficient of result.normalized.deCoefficients) {
      expect(coefficient.traceability.originalValue).toBe(coefficient.value);
      expect(coefficient.traceability.originalUnit).toBe("Mcal/kg");
      expect(coefficient.traceability.normalizedUnit).toBe("Mcal/kg");
    }
    expect(
      result.normalized.traceability.some(
        (entry) => entry.fieldPath === "horse.snapshot.dfiLower",
      ),
    ).toBe(true);
    expect(
      result.normalized.traceability.some(
        (entry) => entry.fieldPath === "horse.snapshot.dfiUpper",
      ),
    ).toBe(true);
    expect(
      result.normalized.traceability.some(
        (entry) => entry.fieldPath === "horse.snapshot.cp",
      ),
    ).toBe(true);
    expect(
      result.normalized.traceability.some(
        (entry) => entry.fieldPath === "horse.snapshot.de",
      ),
    ).toBe(true);
  });
});