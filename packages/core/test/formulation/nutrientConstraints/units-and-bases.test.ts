import { describe, expect, it } from "vitest";

import {
  buildHorseNutrientConstraints,
  buildCrudeProteinConstraint,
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
  source = "synthetic/unit",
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

function withCoefficientPatch(
  input: NutrientConstraintGenerationInput,
  selectedItemId: string,
  patch: Record<string, unknown>,
): NutrientConstraintGenerationInput {
  const feeds = input.coefficients.feeds.map((feed) =>
    feed.selectedItemId === selectedItemId
      ? ({ ...feed, ...patch } as typeof feed)
      : feed,
  );
  return { ...input, coefficients: { ...input.coefficients, feeds } };
}

function expectFailure(
  result: ReturnType<typeof buildHorseNutrientConstraints>,
): void {
  expect(result.ok).toBe(false);
  expect(result.constraints).toBeNull();
}

function expectCode(
  result: ReturnType<typeof buildHorseNutrientConstraints>,
  code: string,
): void {
  expectFailure(result);
  expect(result.blocking.some((entry) => entry.code === code)).toBe(true);
}

describe("Phase 10 units and quantity bases", () => {
  it("accepts matching as-fed coefficients, variables, and requirements", () => {
    const result = buildHorseNutrientConstraints(baseInput());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.constraints.cp.bounds.lower).toBe(900);
    expect(result.constraints.de.bounds.lower).toBe(22);
    expect(result.constraints.cp.terms[0]!.coefficientUnit).toBe("g/kg");
    expect(result.constraints.de.terms[0]!.coefficientUnit).toBe("Mcal/kg");
  });

  it("accepts the real 500 kg as-fed pipeline", () => {
    const result = buildHorseNutrientConstraints(buildRealInput());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.constraints.cp.bounds.lower).toBe(630);
    expect(result.constraints.de.bounds.lower).toBe(16.7);
  });

  it("rejects a DM-basis CP coefficient", () => {
    const base = baseInput();
    const result = buildHorseNutrientConstraints(
      withCoefficientPatch(base, "item-a", {
        cp: {
          ...base.coefficients.feeds[0]!.cp,
          basis: "DM" as never,
          sourceNormalizedBasis: "DM" as never,
        },
      }),
    );
    expectCode(result, "NORMALIZATION_BASIS_CONFLICT");
  });

  it("rejects a DM-basis DE coefficient", () => {
    const base = baseInput();
    const result = buildHorseNutrientConstraints(
      withCoefficientPatch(base, "item-a", {
        de: {
          ...base.coefficients.feeds[0]!.de,
          basis: "DM" as never,
          sourceNormalizedBasis: "DM" as never,
        },
      }),
    );
    expectCode(result, "NORMALIZATION_BASIS_CONFLICT");
  });

  it("rejects a CP coefficient with a DE/Mcal unit", () => {
    const result = buildHorseNutrientConstraints(
      withCoefficientPatch(baseInput(), "item-a", {
        cp: {
          ...baseInput().coefficients.feeds[0]!.cp,
          numeratorUnit: "Mcal",
          coefficientUnit: "Mcal/kg",
          sourceNormalizedUnit: "Mcal/kg",
        },
      }),
    );
    expectCode(result, "INCOMPATIBLE_UNIT_CONVERSION");
  });

  it("rejects a DE coefficient with a CP/g unit", () => {
    const result = buildHorseNutrientConstraints(
      withCoefficientPatch(baseInput(), "item-a", {
        de: {
          ...baseInput().coefficients.feeds[0]!.de,
          numeratorUnit: "g",
          coefficientUnit: "g/kg",
          sourceNormalizedUnit: "g/kg",
        },
      }),
    );
    expectCode(result, "INCOMPATIBLE_UNIT_CONVERSION");
  });

  it("rejects a wrong numerator unit", () => {
    const result = buildHorseNutrientConstraints(
      withCoefficientPatch(baseInput(), "item-a", {
        de: {
          ...baseInput().coefficients.feeds[0]!.de,
          numeratorUnit: "kJ",
        },
      }),
    );
    expectCode(result, "INCOMPATIBLE_UNIT_CONVERSION");
  });

  it("rejects a missing/empty coefficient unit", () => {
    const result = buildHorseNutrientConstraints(
      withCoefficientPatch(baseInput(), "item-a", {
        cp: {
          ...baseInput().coefficients.feeds[0]!.cp,
          coefficientUnit: "",
          sourceNormalizedUnit: "",
        },
      }),
    );
    expectCode(result, "INCOMPATIBLE_UNIT_CONVERSION");
  });

  it("rejects an unsupported coefficient basis", () => {
    const result = buildHorseNutrientConstraints(
      withCoefficientPatch(baseInput(), "item-a", {
        cp: {
          ...baseInput().coefficients.feeds[0]!.cp,
          basis: "DM" as never,
          sourceNormalizedBasis: "DM" as never,
        },
      }),
    );
    expectCode(result, "NORMALIZATION_BASIS_CONFLICT");
  });

  it("rejects a ME coefficient substituted for DE", () => {
    const result = buildHorseNutrientConstraints(
      withCoefficientPatch(baseInput(), "item-a", {
        de: {
          ...baseInput().coefficients.feeds[0]!.de,
          nutrientId: "me" as never,
        },
      }),
    );
    expectCode(result, "UNKNOWN_NUTRIENT_ID");
  });

  it("rejects an ME/day requirement substituted for DE", () => {
    const input = withRequirements(
      baseInput(),
      minimum(900, "g/day"),
      minimum(22, "ME/day"),
    );
    const result = buildHorseNutrientConstraints(input);
    expectCode(result, "INCOMPATIBLE_UNIT_CONVERSION");
  });

  it("rejects a generic energy value without DE identity", () => {
    const input = withRequirements(baseInput(), minimum(900, "g/day"), {
      semantics: "minimum",
      value: 22,
      unit: "energy",
      source: "synthetic",
    });
    const result = buildHorseNutrientConstraints(input);
    expectCode(result, "UNRESOLVED_REQUIREMENT_TIME_BASIS");
  });

  it("rejects per-meal requirements", () => {
    const input = withRequirements(
      baseInput(),
      minimum(900, "g/meal"),
      minimum(22, "Mcal/meal"),
    );
    const result = buildHorseNutrientConstraints(input);
    expectCode(result, "UNRESOLVED_REQUIREMENT_TIME_BASIS");
  });

  it("rejects per-kg-feed requirements", () => {
    const input = withRequirements(
      baseInput(),
      minimum(900, "g/kg feed"),
      minimum(22, "Mcal/kg feed"),
    );
    const result = buildHorseNutrientConstraints(input);
    expectCode(result, "UNRESOLVED_REQUIREMENT_TIME_BASIS");
  });

  it("rejects body-weight-relative DE without approved daily resolution", () => {
    const input = withRequirements(
      baseInput(),
      minimum(900, "g/day"),
      minimum(0.044, "Mcal/kg BW/day"),
    );
    const result = buildHorseNutrientConstraints(input);
    expectCode(result, "INCOMPATIBLE_UNIT_CONVERSION");
  });

  it("rejects a CP requirement in kg/day without conversion", () => {
    const input = withRequirements(
      baseInput(),
      minimum(0.9, "kg/day"),
      minimum(22, "Mcal/day"),
    );
    const result = buildHorseNutrientConstraints(input);
    expectCode(result, "INCOMPATIBLE_UNIT_CONVERSION");
  });

  it("rejects a DE requirement in MJ/day without conversion", () => {
    const input = withRequirements(
      baseInput(),
      minimum(900, "g/day"),
      minimum(92, "MJ/day"),
    );
    const result = buildHorseNutrientConstraints(input);
    expectCode(result, "INCOMPATIBLE_UNIT_CONVERSION");
  });

  it("rejects a missing coefficient quantity basis", () => {
    const input = baseInput();
    const result = buildHorseNutrientConstraints({
      ...input,
      coefficients: {
        ...input.coefficients,
        quantityBasis: null as never,
      },
    });
    expectCode(result, "NORMALIZATION_BASIS_CONFLICT");
  });

  it("rejects a missing variable quantity basis", () => {
    const input = baseInput();
    const result = buildHorseNutrientConstraints({
      ...input,
      variables: {
        ...input.variables,
        quantityBasis: null as never,
      },
    });
    expectCode(result, "NORMALIZATION_BASIS_CONFLICT");
  });

  it("rejects a DM-basis variable", () => {
    const input = baseInput();
    const variables = input.variables.variables.map((variable) =>
      variable.selectedItemId === "item-a"
        ? { ...variable, quantityBasis: "kgDMPerDay" as never }
        : variable,
    );
    const result = buildHorseNutrientConstraints({
      ...input,
      variables: { ...input.variables, variables },
    });
    expectCode(result, "UNSUPPORTED_VARIABLE_QUANTITY");
  });

  it("rejects a per-kg variable quantity unit", () => {
    const input = baseInput();
    const variables = input.variables.variables.map((variable) =>
      variable.selectedItemId === "item-a"
        ? { ...variable, quantityUnit: "kg DM/day" as never }
        : variable,
    );
    const result = buildHorseNutrientConstraints({
      ...input,
      variables: { ...input.variables, variables },
    });
    expectCode(result, "UNSUPPORTED_VARIABLE_QUANTITY");
  });

  it("uses the individual CP builder for CP-only unit rejection", () => {
    const input = withRequirements(
      baseInput(),
      minimum(900, "Mcal/day"),
      minimum(22, "Mcal/day"),
    );
    const cp = buildCrudeProteinConstraint(input);
    expect(cp.ok).toBe(false);
    expect(
      cp.blocking.some(
        (entry) => entry.code === "INCOMPATIBLE_UNIT_CONVERSION",
      ),
    ).toBe(true);
  });
});
