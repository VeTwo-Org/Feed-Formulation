import { describe, expect, it } from "vitest";

import {
  buildCrudeProteinConstraint,
  buildDigestibleEnergyConstraint,
  buildHorseNutrientConstraints,
} from "../../../calc/formulation/nutrientConstraints";
import type {
  NutrientConstraint,
  NutrientConstraintGenerationInput,
} from "../../../calc/formulation/nutrientConstraints";
import type { Requirement } from "../../../calc/formulation/types";
import {
  buildRealInput,
  evaluateTerms,
  makeSyntheticInput,
  satisfiesBounds,
} from "./helpers";

function minimum(
  value: number,
  unit: string,
  source = "synthetic/minimum",
): Requirement<number> {
  return { semantics: "minimum", value, unit, source };
}

function maximum(
  value: number,
  unit: string,
  source = "synthetic/maximum",
): Requirement<number> {
  return { semantics: "maximum", value, unit, source };
}

function twoFeedInput(
  cpRequirement: Requirement<number>,
  deRequirement: Requirement<number>,
): NutrientConstraintGenerationInput {
  return makeSyntheticInput(
    [
      { itemId: "item-a", feedId: "feed_a", cp: 120, de: 3 },
      { itemId: "item-b", feedId: "feed_b", cp: 80, de: 2 },
    ],
    cpRequirement,
    deRequirement,
  );
}

function expectSuccess(
  result: ReturnType<typeof buildHorseNutrientConstraints>,
): Extract<ReturnType<typeof buildHorseNutrientConstraints>, { ok: true }> {
  expect(result.ok).toBe(true);
  if (!result.ok) throw new Error("expected success");
  return result;
}

describe("Phase 10 CP/DE nutrient constraints — happy paths", () => {
  it("builds both constraints from the real 500 kg pipeline", () => {
    const input = buildRealInput();
    const result = expectSuccess(buildHorseNutrientConstraints(input));

    const { cp, de } = result.constraints;
    expect(cp.id).toBe("cp-daily-total");
    expect(de.id).toBe("de-daily-total");
    expect(cp.kind).toBe("nutrient");
    expect(de.kind).toBe("nutrient");
    expect(cp.nutrient).toBe("cp");
    expect(de.nutrient).toBe("de");

    expect(cp.expressionUnit).toBe("g/day");
    expect(de.expressionUnit).toBe("Mcal/day");
    expect(cp.quantityBasis).toBe("kgAsFedPerDay");
    expect(de.quantityBasis).toBe("kgAsFedPerDay");

    expect(cp.bounds).toMatchObject({
      lower: 630,
      upper: null,
      lowerInclusive: true,
      upperInclusive: true,
      semantics: "minimum",
    });
    expect(de.bounds).toMatchObject({
      lower: 16.7,
      upper: null,
      lowerInclusive: true,
      upperInclusive: true,
      semantics: "minimum",
    });

    expect(cp.terms).toHaveLength(3);
    expect(de.terms).toHaveLength(3);
    for (const term of cp.terms) {
      expect(term.variableId).toBe(`feedQty:${term.selectedItemId}`);
      expect(term.coefficientUnit).toBe("g/kg");
      expect(term.coefficientBasis).toBe("asFed");
      expect(term.sourceNormalizedBasis).toBe("asFed");
      expect(term.sourceNormalizedUnit).toBe("g/kg");
      expect(term.coefficient).toBe(term.sourceNormalizedValue);
    }
    for (const term of de.terms) {
      expect(term.variableId).toBe(`feedQty:${term.selectedItemId}`);
      expect(term.coefficientUnit).toBe("Mcal/kg");
      expect(term.coefficientBasis).toBe("asFed");
      expect(term.sourceNormalizedBasis).toBe("asFed");
      expect(term.sourceNormalizedUnit).toBe("Mcal/kg");
      expect(term.coefficient).toBe(term.sourceNormalizedValue);
    }

    const cpLimestone = cp.terms.find(
      (term) => term.sourceFeedId === "limestone",
    );
    const deLimestone = de.terms.find(
      (term) => term.sourceFeedId === "limestone",
    );
    expect(cpLimestone?.coefficient).toBe(0);
    expect(deLimestone?.coefficient).toBe(0);

    expect(result.metadata.cpTermCount).toBe(3);
    expect(result.metadata.deTermCount).toBe(3);
    expect(result.metadata.constraintCount).toBe(2);
    expect(result.blocking).toHaveLength(0);

    expect((cp as Record<string, unknown>).rowIndex).toBeUndefined();
    expect(
      (de as Record<string, unknown>).objectiveCoefficient,
    ).toBeUndefined();
    expect((cp as Record<string, unknown>).solverId).toBeUndefined();
  });

  it("builds correct terms, bounds, and provenance for synthetic feeds", () => {
    const input = twoFeedInput(minimum(900, "g/day"), minimum(22, "Mcal/day"));
    const result = expectSuccess(buildHorseNutrientConstraints(input));
    const { cp, de } = result.constraints;

    expect(cp.terms.map((term) => term.coefficient)).toEqual([120, 80]);
    expect(de.terms.map((term) => term.coefficient)).toEqual([3, 2]);
    expect(cp.terms.map((term) => term.selectedItemId)).toEqual([
      "item-a",
      "item-b",
    ]);
    expect(de.terms.map((term) => term.selectedItemId)).toEqual([
      "item-a",
      "item-b",
    ]);
    expect(cp.bounds.lower).toBe(900);
    expect(de.bounds.lower).toBe(22);

    expect(cp.provenance.requirement).toMatchObject({
      nutrient: "cp",
      semantics: "minimum",
      value: 900,
      unit: "g/day",
      timeBasis: "dailyTotal",
      source: "synthetic/minimum",
    });
    expect(de.provenance.requirement).toMatchObject({
      nutrient: "de",
      semantics: "minimum",
      value: 22,
      unit: "Mcal/day",
      timeBasis: "dailyTotal",
      source: "synthetic/minimum",
    });
    expect(cp.provenance.coefficientCount).toBe(2);
  });

  it("retains explicit zero coefficients as terms", () => {
    const input = makeSyntheticInput(
      [
        { itemId: "zero-cp", feedId: "feed_zero_cp", cp: 0, de: 3 },
        { itemId: "zero-de", feedId: "feed_zero_de", cp: 120, de: 0 },
      ],
      minimum(100, "g/day"),
      minimum(10, "Mcal/day"),
    );
    const result = expectSuccess(buildHorseNutrientConstraints(input));
    const { cp, de } = result.constraints;

    expect(cp.terms.map((term) => term.coefficient)).toEqual([0, 120]);
    expect(de.terms.map((term) => term.coefficient)).toEqual([3, 0]);
    expect(cp.terms[0]).toBeDefined();
    expect(de.terms[1]).toBeDefined();
    expect(cp.terms[0]!.coefficient).toBe(0);
    expect(de.terms[1]!.coefficient).toBe(0);
  });

  it("supports a maximum requirement without inventing a lower bound", () => {
    const input = twoFeedInput(maximum(150, "g/day"), maximum(30, "Mcal/day"));
    const result = expectSuccess(buildHorseNutrientConstraints(input));
    const { cp, de } = result.constraints;

    expect(cp.bounds).toMatchObject({
      lower: null,
      upper: 150,
      semantics: "maximum",
    });
    expect(de.bounds).toMatchObject({
      lower: null,
      upper: 30,
      semantics: "maximum",
    });
    expect(satisfiesBounds(cp, 0)).toBe(true);
    expect(satisfiesBounds(cp, 150)).toBe(true);
    expect(satisfiesBounds(cp, 151)).toBe(false);
    expect(satisfiesBounds(de, 24)).toBe(true);
    expect(satisfiesBounds(de, 30)).toBe(true);
    expect(satisfiesBounds(de, 31)).toBe(false);
  });

  it("honors independent lower and upper bounds in a single aggregate", () => {
    const input = twoFeedInput(maximum(150, "g/day"), minimum(22, "Mcal/day"));
    const result = expectSuccess(buildHorseNutrientConstraints(input));
    const { cp, de } = result.constraints;

    expect(cp.bounds.lower).toBeNull();
    expect(cp.bounds.upper).toBe(150);
    expect(de.bounds.lower).toBe(22);
    expect(de.bounds.upper).toBeNull();
    expect(satisfiesBounds(cp, 0)).toBe(true);
    expect(satisfiesBounds(cp, 160)).toBe(false);
    expect(satisfiesBounds(de, 21)).toBe(false);
  });

  it("evaluates the documented 4/6 fixture independently", () => {
    const input = twoFeedInput(minimum(900, "g/day"), minimum(22, "Mcal/day"));
    const result = expectSuccess(buildHorseNutrientConstraints(input));
    const { cp, de } = result.constraints;

    expect(evaluateTerms(cp, [4, 6])).toBe(960);
    expect(evaluateTerms(de, [4, 6])).toBe(24);

    expect(satisfiesBounds(cp, 960)).toBe(true);
    expect(satisfiesBounds(cp, 900)).toBe(true);
    expect(satisfiesBounds(cp, 899)).toBe(false);
    expect(satisfiesBounds(de, 24)).toBe(true);
    expect(satisfiesBounds(de, 22)).toBe(true);
    expect(satisfiesBounds(de, 21)).toBe(false);
  });
});

describe("Phase 10 CP/DE nutrient constraints — determinism and purity", () => {
  it("is deterministic and does not mutate inputs", () => {
    const input = buildRealInput();
    const snapshot = structuredClone(input);
    const first = buildHorseNutrientConstraints(input);
    const second = buildHorseNutrientConstraints(input);

    expect(first).toEqual(second);
    expect(input).toEqual(snapshot);
    if (!first.ok || !second.ok) throw new Error("expected success");

    expect(first.constraints.cp.terms).not.toBe(second.constraints.cp.terms);
    expect(first.constraints.cp.terms[0]).not.toBe(
      second.constraints.cp.terms[0],
    );
    expect(first.constraints.cp.terms[0]!.variableId).toBe(
      second.constraints.cp.terms[0]!.variableId,
    );
  });

  it("individual builders agree with the aggregate", () => {
    const input = buildRealInput();
    const cp = buildCrudeProteinConstraint(input);
    const de = buildDigestibleEnergyConstraint(input);
    const aggregate = expectSuccess(buildHorseNutrientConstraints(input));

    expect(cp.ok).toBe(true);
    expect(de.ok).toBe(true);
    if (!cp.ok || !de.ok) throw new Error("expected success");

    expect(cp.constraint).toEqual(aggregate.constraints.cp);
    expect(de.constraint).toEqual(aggregate.constraints.de);
  });

  it("keeps returned constraints independent of each other", () => {
    const input = buildRealInput();
    const result = expectSuccess(buildHorseNutrientConstraints(input));
    expect(result.constraints.cp).not.toBe(result.constraints.de);
    expect(result.constraints.cp.terms).not.toBe(result.constraints.de.terms);
  });
});
