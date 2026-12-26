import { describe, expect, it } from "vitest";

import {
  buildCrudeProteinConstraint,
  buildDigestibleEnergyConstraint,
  buildHorseNutrientConstraints,
} from "../../../calc/formulation/nutrientConstraints";
import type { NutrientConstraintGenerationInput } from "../../../calc/formulation/nutrientConstraints";
import type { Requirement } from "../../../calc/formulation/types";
import {
  buildRealInput,
  makeSyntheticInput,
  withRequirements,
} from "./helpers";

function minimum(
  value: number,
  unit: string,
  source = "synthetic/numeric",
): Requirement<number> {
  return { semantics: "minimum", value, unit, source };
}

function twoFeeds() {
  return [
    { itemId: "item-a", feedId: "feed_a", cp: 120, de: 3 },
    { itemId: "item-b", feedId: "feed_b", cp: 80, de: 2 },
  ] as const;
}

function baseInput(): NutrientConstraintGenerationInput {
  return makeSyntheticInput(
    twoFeeds(),
    minimum(900, "g/day"),
    minimum(22, "Mcal/day"),
  );
}

function withCoefficientValue(
  input: NutrientConstraintGenerationInput,
  selectedItemId: string,
  nutrient: "cp" | "de",
  value: number,
): NutrientConstraintGenerationInput {
  const feeds = input.coefficients.feeds.map((feed) =>
    feed.selectedItemId === selectedItemId
      ? {
          ...feed,
          [nutrient]: {
            ...feed[nutrient],
            value,
            sourceNormalizedValue: value,
          },
        }
      : feed,
  );
  return { ...input, coefficients: { ...input.coefficients, feeds } };
}

function expectFailure(
  result: ReturnType<typeof buildHorseNutrientConstraints>,
): void {
  expect(result.ok).toBe(false);
  expect(result.constraints).toBeNull();
  expect(result.metadata).toBeNull();
  expect(result.blocking.length).toBeGreaterThan(0);
}

describe("Phase 10 numeric validation", () => {
  it("rejects NaN and infinite coefficients", () => {
    for (const value of [
      Number.NaN,
      Number.POSITIVE_INFINITY,
      Number.NEGATIVE_INFINITY,
    ]) {
      const result = buildHorseNutrientConstraints(
        withCoefficientValue(baseInput(), "item-a", "cp", value),
      );
      expectFailure(result);
      expect(
        result.blocking.some(
          (entry) => entry.code === "NON_FINITE_NUMERIC_VALUE",
        ),
      ).toBe(true);
    }
  });

  it("rejects negative coefficients", () => {
    const result = buildHorseNutrientConstraints(
      withCoefficientValue(baseInput(), "item-a", "de", -0.5),
    );
    expectFailure(result);
    expect(
      result.blocking.some(
        (entry) => entry.code === "NEGATIVE_QUANTITY_OR_ANALYSIS",
      ),
    ).toBe(true);
  });

  it("rejects non-finite and negative requirement bounds", () => {
    expectFailure(
      buildHorseNutrientConstraints(
        withRequirements(
          baseInput(),
          minimum(Number.NaN, "g/day"),
          minimum(22, "Mcal/day"),
        ),
      ),
    );
    expect(
      buildHorseNutrientConstraints(
        withRequirements(
          baseInput(),
          minimum(Number.NaN, "g/day"),
          minimum(22, "Mcal/day"),
        ),
      ).blocking.some((entry) => entry.code === "NON_FINITE_NUMERIC_VALUE"),
    ).toBe(true);

    expect(
      buildHorseNutrientConstraints(
        withRequirements(
          baseInput(),
          minimum(-1, "g/day"),
          minimum(22, "Mcal/day"),
        ),
      ).blocking.some(
        (entry) => entry.code === "NEGATIVE_QUANTITY_OR_ANALYSIS",
      ),
    ).toBe(true);
  });

  it("accepts zero coefficients and zero bounds", () => {
    const input = makeSyntheticInput(
      [
        { itemId: "a", feedId: "feed_a", cp: 0, de: 0 },
        { itemId: "b", feedId: "feed_b", cp: 120, de: 2 },
      ],
      minimum(0, "g/day"),
      minimum(0, "Mcal/day"),
    );
    const result = buildHorseNutrientConstraints(input);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.constraints.cp.terms.map((term) => term.coefficient)).toEqual(
      [0, 120],
    );
    expect(result.constraints.de.terms.map((term) => term.coefficient)).toEqual(
      [0, 2],
    );
    expect(result.constraints.cp.bounds.lower).toBe(0);
    expect(result.constraints.de.bounds.lower).toBe(0);
  });

  it("keeps missing coefficients distinct from zero coefficients", () => {
    const input = baseInput();
    const feeds = input.coefficients.feeds.map((feed, index) =>
      index === 0 ? { ...feed, cp: undefined as never } : feed,
    );
    const result = buildHorseNutrientConstraints({
      ...input,
      coefficients: { ...input.coefficients, feeds },
    });
    expectFailure(result);
    expect(
      result.blocking.some(
        (entry) => entry.code === "MISSING_NUTRIENT_COEFFICIENT",
      ),
    ).toBe(true);
  });

  it("is atomic when CP is valid but DE is unsupported", () => {
    const input = withRequirements(baseInput(), minimum(900, "g/day"), {
      semantics: "target",
      value: 22,
      unit: "Mcal/day",
      source: "synthetic",
    });
    const cp = buildCrudeProteinConstraint(input);
    const de = buildDigestibleEnergyConstraint(input);
    const aggregate = buildHorseNutrientConstraints(input);

    expect(cp.ok).toBe(true);
    expect(de.ok).toBe(false);
    expect(aggregate.ok).toBe(false);
    expect(aggregate.constraints).toBeNull();
    expect(
      aggregate.blocking.some(
        (entry) => entry.code === "UNSUPPORTED_REQUIREMENT_SEMANTICS",
      ),
    ).toBe(true);
    expect(
      aggregate.diagnostics.some(
        (entry) => entry.code === "UNSUPPORTED_REQUIREMENT_SEMANTICS",
      ),
    ).toBe(true);
  });

  it("is atomic when DE is valid but CP is unsupported", () => {
    const input = withRequirements(
      baseInput(),
      { semantics: "target", value: 900, unit: "g/day", source: "synthetic" },
      minimum(22, "Mcal/day"),
    );
    const cp = buildCrudeProteinConstraint(input);
    const de = buildDigestibleEnergyConstraint(input);
    const aggregate = buildHorseNutrientConstraints(input);

    expect(cp.ok).toBe(false);
    expect(de.ok).toBe(true);
    expect(aggregate.ok).toBe(false);
    expect(aggregate.constraints).toBeNull();
    expect(
      aggregate.blocking.some(
        (entry) => entry.code === "UNSUPPORTED_REQUIREMENT_SEMANTICS",
      ),
    ).toBe(true);
  });

  it("reports both nutrients when both are invalid", () => {
    const input = withRequirements(
      baseInput(),
      { semantics: "target", value: 900, unit: "g/day", source: "synthetic" },
      { semantics: "target", value: 22, unit: "Mcal/day", source: "synthetic" },
    );
    const aggregate = buildHorseNutrientConstraints(input);
    expectFailure(aggregate);
    expect(
      aggregate.blocking.some(
        (entry) =>
          entry.code === "UNSUPPORTED_REQUIREMENT_SEMANTICS" &&
          entry.fieldPath === "normalized.cpRequirement.semantics",
      ),
    ).toBe(true);
    expect(
      aggregate.blocking.some(
        (entry) =>
          entry.code === "UNSUPPORTED_REQUIREMENT_SEMANTICS" &&
          entry.fieldPath === "normalized.deRequirement.semantics",
      ),
    ).toBe(true);
  });

  it("never returns a partial aggregate when one nutrient fails", () => {
    const cpOnly = buildCrudeProteinConstraint(
      withRequirements(
        baseInput(),
        { semantics: "target", value: 900, unit: "g/day", source: "synthetic" },
        minimum(22, "Mcal/day"),
      ),
    );
    const deOnly = buildDigestibleEnergyConstraint(
      withRequirements(baseInput(), minimum(900, "g/day"), {
        semantics: "target",
        value: 22,
        unit: "Mcal/day",
        source: "synthetic",
      }),
    );
    expect(cpOnly.ok).toBe(false);
    expect(deOnly.ok).toBe(false);
    const aggregate = buildHorseNutrientConstraints(
      withRequirements(
        baseInput(),
        { semantics: "target", value: 900, unit: "g/day", source: "synthetic" },
        minimum(22, "Mcal/day"),
      ),
    );
    expect(aggregate.ok).toBe(false);
    expect(aggregate.constraints).toBeNull();
  });

  it("does not mutate or share mutable state across repeated calls", () => {
    const input = buildRealInput();
    const snapshot = structuredClone(input);
    const first = buildHorseNutrientConstraints(input);
    const second = buildHorseNutrientConstraints(input);

    expect(input).toEqual(snapshot);
    expect(first).toEqual(second);
    if (!first.ok || !second.ok) throw new Error("expected success");

    expect(first.constraints.cp.terms).not.toBe(second.constraints.cp.terms);
    expect(first.constraints.cp.terms[0]).not.toBe(
      second.constraints.cp.terms[0],
    );
    expect(first.constraints.de.terms).not.toBe(second.constraints.de.terms);
  });

  it("does not add solver or objective metadata", () => {
    const result = buildHorseNutrientConstraints(buildRealInput());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    for (const constraint of [result.constraints.cp, result.constraints.de]) {
      const record = constraint as unknown as Record<string, unknown>;
      expect(record.rowIndex).toBeUndefined();
      expect(record.columnIndex).toBeUndefined();
      expect(record.objectiveCoefficient).toBeUndefined();
      expect(record.solverId).toBeUndefined();
      expect(record.solverStatus).toBeUndefined();
      expect(record.dualValue).toBeUndefined();
      expect(record.reducedCost).toBeUndefined();
    }
  });
});
