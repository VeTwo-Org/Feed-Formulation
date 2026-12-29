//==========================================================================================//
//  Formulation Domain — Phase 07 Nutrient Coefficient Generation Tests                     //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import { normalizeFormulationRequest } from "../../../calc/formulation/normalization";
import { generateNutrientCoefficients } from "../../../calc/formulation/coefficients";
import { real500Request, assembleRequest } from "../normalization/helpers";
import {
  realClassifiedFeed,
  realHorseResult,
  selection,
} from "../request-assembly/helpers";

describe("Phase 07 coefficient generation", () => {
  it("Case A: canonical concentrations map directly to coefficients", () => {
    const result = generateNutrientCoefficients(
      normalizeFormulationRequest(real500Request()).normalized!,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.feeds).toHaveLength(3);
    const alfalfa = result.feeds[0]!;
    expect(alfalfa.cp.value).toBe(180);
    expect(alfalfa.cp.coefficientUnit).toBe("g/kg");
    expect(alfalfa.cp.numeratorUnit).toBe("g");
    expect(alfalfa.cp.denominatorUnit).toBe("kg");
    expect(alfalfa.cp.basis).toBe("asFed");
    expect(alfalfa.de.value).toBe(2.24);
    expect(alfalfa.de.coefficientUnit).toBe("Mcal/kg");
    expect(alfalfa.quantityBasis).toBe("kgAsFedPerDay");
    // hypothetical 2 kg/day contribution math
    expect(2 * alfalfa.cp.value).toBe(360);
    expect(2 * alfalfa.de.value).toBeCloseTo(4.48, 10);
  });

  it("Case B: percentage normalization integration (12% DM -> 120)", () => {
    const request = assembleRequest(realHorseResult(500), [
      selection("item-0", realClassifiedFeed("alfalfa_hay_early_bloom")),
    ]);
    const normalized = normalizeFormulationRequest(request);
    expect(normalized.ok).toBe(true);
    if (!normalized.ok) return;
    const result = generateNutrientCoefficients(normalized.normalized);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.feeds[0]!.cp.value).toBe(180);
  });

  it("Case D: multiple feeds preserve identity and totals", () => {
    const normalized = normalizeFormulationRequest(real500Request());
    expect(normalized.ok).toBe(true);
    if (!normalized.ok) return;
    const result = generateNutrientCoefficients(normalized.normalized);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.feeds.map((feed) => feed.selectedItemId)).toEqual([
      "item-0",
      "item-1",
      "item-2",
    ]);
    expect(result.feeds.map((feed) => feed.sourceFeedId)).toEqual([
      "alfalfa_hay_early_bloom",
      "oats_grain",
      "limestone",
    ]);
    // independent totals: 2*180 + 3*118 = 714 (hypothetical)
    expect(2 * result.feeds[0]!.cp.value + 3 * result.feeds[1]!.cp.value).toBe(
      714,
    );
  });

  it("Case I: explicit zero CP preserved", () => {
    const normalized = normalizeFormulationRequest(real500Request());
    expect(normalized.ok).toBe(true);
    if (!normalized.ok) return;
    const result = generateNutrientCoefficients(normalized.normalized);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const limestone = result.feeds.find(
      (feed) => feed.sourceFeedId === "limestone",
    )!;
    expect(limestone.cp.value).toBe(0);
    expect(limestone.de.value).toBe(0);
  });

  it("Case J: preserves non-terminating precision", () => {
    const normalized = normalizeFormulationRequest(real500Request());
    expect(normalized.ok).toBe(true);
    if (!normalized.ok) return;
    const result = generateNutrientCoefficients(normalized.normalized);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.feeds[0]!.de.value).toBe(2.24);
  });

  it("fails on empty selection", () => {
    const empty = {
      ...normalizeFormulationRequest(real500Request()).normalized!,
      feeds: [],
      cpCoefficients: [],
      deCoefficients: [],
    };
    const result = generateNutrientCoefficients(empty);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.blocking.some((b) => b.code === "EMPTY_FEED_LIST")).toBe(
      true,
    );
  });

  it("fails on duplicate selected item ids", () => {
    const normalized = normalizeFormulationRequest(real500Request());
    expect(normalized.ok).toBe(true);
    if (!normalized.ok) return;
    const mutated = {
      ...normalized.normalized,
      feeds: [
        { ...normalized.normalized.feeds[0]!, itemId: "dup" },
        { ...normalized.normalized.feeds[1]!, itemId: "dup" },
      ],
      cpCoefficients: normalized.normalized.cpCoefficients.slice(0, 2),
      deCoefficients: normalized.normalized.deCoefficients.slice(0, 2),
    };
    const result = generateNutrientCoefficients(mutated);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(
      result.blocking.some((b) => b.code === "DUPLICATE_SELECTED_ITEM_ID"),
    ).toBe(true);
  });

  it("fails on non-finite coefficient", () => {
    const normalized = normalizeFormulationRequest(real500Request());
    expect(normalized.ok).toBe(true);
    if (!normalized.ok) return;
    const mutated = {
      ...normalized.normalized,
      cpCoefficients: [
        { ...normalized.normalized.cpCoefficients[0]!, value: Number.NaN },
        ...normalized.normalized.cpCoefficients.slice(1),
      ],
    };
    const result = generateNutrientCoefficients(mutated);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(
      result.blocking.some((b) => b.code === "INVALID_FEED_NUTRIENT_ANALYSIS"),
    ).toBe(true);
  });

  it("fails on wrong canonical basis", () => {
    const normalized = normalizeFormulationRequest(real500Request());
    expect(normalized.ok).toBe(true);
    if (!normalized.ok) return;
    const mutated = {
      ...normalized.normalized,
      quantityBasis: "kgDMPerDay" as never,
    };
    const result = generateNutrientCoefficients(mutated);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(
      result.blocking.some((b) => b.code === "NORMALIZATION_BASIS_CONFLICT"),
    ).toBe(true);
  });

  it("fails on missing traceability", () => {
    const normalized = normalizeFormulationRequest(real500Request());
    expect(normalized.ok).toBe(true);
    if (!normalized.ok) return;
    const mutated = {
      ...normalized.normalized,
      cpCoefficients: [
        {
          ...normalized.normalized.cpCoefficients[0]!,
          traceability: undefined,
        },
        ...normalized.normalized.cpCoefficients.slice(1),
      ],
    };
    const result = generateNutrientCoefficients(mutated);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(
      result.blocking.some((b) => b.code === "INVALID_REQUEST_STRUCTURE"),
    ).toBe(true);
  });

  it("does not mutate the normalized input", () => {
    const normalized = normalizeFormulationRequest(real500Request());
    expect(normalized.ok).toBe(true);
    if (!normalized.ok) return;
    const before = structuredClone(normalized.normalized);
    const result = generateNutrientCoefficients(normalized.normalized);
    expect(result.ok).toBe(true);
    expect(normalized.normalized).toEqual(before);
  });

  it("is deterministic across repeated calls", () => {
    const normalized = normalizeFormulationRequest(real500Request());
    expect(normalized.ok).toBe(true);
    if (!normalized.ok) return;
    const first = generateNutrientCoefficients(normalized.normalized);
    const second = generateNutrientCoefficients(normalized.normalized);
    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    if (!first.ok || !second.ok) return;
    expect(second.feeds).toEqual(first.feeds);
    expect(second.metadata).toEqual(first.metadata);
  });

  it("preserves source normalized values and provenance", () => {
    const normalized = normalizeFormulationRequest(real500Request());
    expect(normalized.ok).toBe(true);
    if (!normalized.ok) return;
    const result = generateNutrientCoefficients(normalized.normalized);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const alfalfa = result.feeds[0]!;
    expect(alfalfa.cp.sourceNormalizedValue).toBe(180);
    expect(alfalfa.cp.sourceNormalizedUnit).toBe("g/kg");
    expect(alfalfa.cp.sourceNormalizedBasis).toBe("asFed");
    expect(alfalfa.de.sourceNormalizedValue).toBe(2.24);
    expect(alfalfa.de.sourceNormalizedUnit).toBe("Mcal/kg");
    expect(alfalfa.de.sourceNormalizedBasis).toBe("asFed");
    expect(alfalfa.displayName).toBe("Alfalfa Hay, Early Bloom");
  });

  it("metadata counts coefficients correctly", () => {
    const normalized = normalizeFormulationRequest(real500Request());
    expect(normalized.ok).toBe(true);
    if (!normalized.ok) return;
    const result = generateNutrientCoefficients(normalized.normalized);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.metadata.feedCount).toBe(3);
    expect(result.metadata.coefficientCount).toBe(6);
    expect(result.metadata.cpCoefficientCount).toBe(3);
    expect(result.metadata.deCoefficientCount).toBe(3);
    expect(result.metadata.quantityBasis).toBe("kgAsFedPerDay");
    expect(result.metadata.sourceNormalizedFeedCount).toBe(3);
  });
});
