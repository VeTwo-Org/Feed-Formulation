import { describe, expect, it } from "vitest";

import { fatalError } from "../../../calc/formulation/errors";
import {
  buildHorseNutrientConstraints,
  buildCrudeProteinConstraint,
} from "../../../calc/formulation/nutrientConstraints";
import type { NutrientConstraintGenerationInput } from "../../../calc/formulation/nutrientConstraints";
import { buildRealInput, makeSyntheticInput } from "./helpers";

function minimum(value: number, unit: string) {
  return { semantics: "minimum" as const, value, unit, source: "synthetic" };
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

function withCoefficientFeeds(
  input: NutrientConstraintGenerationInput,
  feeds: readonly unknown[],
): NutrientConstraintGenerationInput {
  return {
    ...input,
    coefficients: {
      ...input.coefficients,
      feeds: feeds as typeof input.coefficients.feeds,
    },
  };
}

function withVariables(
  input: NutrientConstraintGenerationInput,
  variables: readonly unknown[],
): NutrientConstraintGenerationInput {
  return {
    ...input,
    variables: {
      ...input.variables,
      variables: variables as typeof input.variables.variables,
    },
  };
}

function expectFailure(
  result: ReturnType<typeof buildHorseNutrientConstraints>,
): void {
  expect(result.ok).toBe(false);
  expect(result.constraints).toBeNull();
}

describe("Phase 10 identity and feed-variable mapping", () => {
  it("associates coefficients by selectedItemId, not array position", () => {
    const reversedVariables = makeSyntheticInput(
      twoFeeds(),
      minimum(900, "g/day"),
      minimum(22, "Mcal/day"),
      { reverseVariables: true },
    );
    const result = buildHorseNutrientConstraints(reversedVariables);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.constraints.cp.terms.map((term) => term.coefficient)).toEqual(
      [80, 120],
    );
    expect(result.constraints.de.terms.map((term) => term.coefficient)).toEqual(
      [2, 3],
    );
    expect(
      result.constraints.cp.terms.map((term) => term.selectedItemId),
    ).toEqual(["item-b", "item-a"]);
  });

  it("associates coefficients by selectedItemId when coefficient order differs", () => {
    const reversedCoefficients = makeSyntheticInput(
      twoFeeds(),
      minimum(900, "g/day"),
      minimum(22, "Mcal/day"),
      { reverseCoefficients: true },
    );
    const result = buildHorseNutrientConstraints(reversedCoefficients);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.constraints.cp.terms.map((term) => term.coefficient)).toEqual(
      [120, 80],
    );
    expect(result.constraints.de.terms.map((term) => term.coefficient)).toEqual(
      [3, 2],
    );
  });

  it("handles identical display names without collapsing distinct items", () => {
    const input = baseInput();
    const normalized = {
      ...input.normalized,
      feeds: input.normalized.feeds.map((feed) => ({
        ...feed,
        displayName: "Same Display Name",
      })),
    };
    const result = buildHorseNutrientConstraints({ ...input, normalized });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.constraints.cp.terms).toHaveLength(2);
    expect(
      new Set(result.constraints.cp.terms.map((term) => term.selectedItemId)),
    ).toEqual(new Set(["item-a", "item-b"]));
    expect(result.constraints.cp.terms.map((term) => term.coefficient)).toEqual(
      [120, 80],
    );
  });

  it("rejects duplicate decision-variable ids", () => {
    const input = baseInput();
    const variables = [...input.variables.variables];
    variables[0] = { ...variables[0]!, variableId: variables[1]!.variableId };
    const result = buildHorseNutrientConstraints(
      withVariables(input, variables),
    );
    expectFailure(result);
    expect(
      result.blocking.some(
        (entry) => entry.code === "DUPLICATE_SELECTED_ITEM_ID",
      ),
    ).toBe(true);
  });

  it("rejects duplicate selected-item ids in variables", () => {
    const input = baseInput();
    const variables = [...input.variables.variables];
    variables[1] = {
      ...variables[1]!,
      selectedItemId: variables[0]!.selectedItemId,
    };
    const result = buildHorseNutrientConstraints(
      withVariables(input, variables),
    );
    expectFailure(result);
    expect(
      result.blocking.some(
        (entry) => entry.code === "DUPLICATE_SELECTED_ITEM_ID",
      ),
    ).toBe(true);
  });

  it("rejects duplicate selected-item ids in coefficients", () => {
    const input = baseInput();
    const feeds = [...input.coefficients.feeds];
    feeds[1] = { ...feeds[1]!, selectedItemId: feeds[0]!.selectedItemId };
    const result = buildHorseNutrientConstraints(
      withCoefficientFeeds(input, feeds),
    );
    expectFailure(result);
    expect(
      result.blocking.some(
        (entry) => entry.code === "DUPLICATE_SELECTED_ITEM_ID",
      ),
    ).toBe(true);
  });

  it("rejects duplicate normalized feed ids", () => {
    const input = baseInput();
    const normalized = {
      ...input.normalized,
      feeds: input.normalized.feeds.map((feed, index) =>
        index === 1
          ? { ...feed, itemId: input.normalized.feeds[0]!.itemId }
          : feed,
      ),
    };
    const result = buildHorseNutrientConstraints({ ...input, normalized });
    expectFailure(result);
    expect(
      result.blocking.some(
        (entry) => entry.code === "DUPLICATE_SELECTED_ITEM_ID",
      ),
    ).toBe(true);
  });

  it("rejects a missing variable id", () => {
    const input = baseInput();
    const variables = [...input.variables.variables];
    variables[0] = { ...variables[0]!, variableId: "" };
    const result = buildHorseNutrientConstraints(
      withVariables(input, variables),
    );
    expectFailure(result);
    expect(
      result.blocking.some(
        (entry) => entry.code === "INVALID_REQUEST_STRUCTURE",
      ),
    ).toBe(true);
  });

  it("rejects a missing CP coefficient", () => {
    const input = baseInput();
    const feeds = [...input.coefficients.feeds];
    feeds[0] = { ...feeds[0]!, cp: undefined as never };
    const result = buildHorseNutrientConstraints(
      withCoefficientFeeds(input, feeds),
    );
    expectFailure(result);
    expect(
      result.blocking.some(
        (entry) => entry.code === "MISSING_NUTRIENT_COEFFICIENT",
      ),
    ).toBe(true);
  });

  it("rejects a missing DE coefficient", () => {
    const input = baseInput();
    const feeds = [...input.coefficients.feeds];
    feeds[0] = { ...feeds[0]!, de: undefined as never };
    const result = buildHorseNutrientConstraints(
      withCoefficientFeeds(input, feeds),
    );
    expectFailure(result);
    expect(
      result.blocking.some(
        (entry) => entry.code === "MISSING_NUTRIENT_COEFFICIENT",
      ),
    ).toBe(true);
  });

  it("rejects an extra coefficient for an unknown feed", () => {
    const input = baseInput();
    const feeds = input.coefficients.feeds.map((feed, index) =>
      index === 0 ? { ...feed, selectedItemId: "ghost" } : feed,
    );
    const result = buildHorseNutrientConstraints(
      withCoefficientFeeds(input, feeds),
    );
    expectFailure(result);
    expect(
      result.blocking.some(
        (entry) => entry.code === "UNKNOWN_COEFFICIENT_ITEM_ID",
      ),
    ).toBe(true);
  });

  it("rejects a variable without a coefficient association", () => {
    const input = baseInput();
    const variables = [...input.variables.variables];
    variables[0] = { ...variables[0]!, selectedItemId: "ghost" };
    const result = buildHorseNutrientConstraints(
      withVariables(input, variables),
    );
    expectFailure(result);
    expect(
      result.blocking.some(
        (entry) => entry.code === "MISSING_COEFFICIENT_VARIABLE_ASSOCIATION",
      ),
    ).toBe(true);
  });

  it("rejects mismatched selected-item source feed identities", () => {
    const input = baseInput();
    const variables = [...input.variables.variables];
    variables[0] = { ...variables[0]!, sourceFeedId: "feed_other" };
    const result = buildHorseNutrientConstraints(
      withVariables(input, variables),
    );
    expectFailure(result);
    expect(
      result.blocking.some(
        (entry) => entry.code === "INCONSISTENT_SELECTED_ITEM_IDENTITY",
      ),
    ).toBe(true);
  });

  it("rejects unsupported variable quantity semantics", () => {
    const input = baseInput();
    const variables = [...input.variables.variables];
    variables[0] = {
      ...variables[0]!,
      quantityBasis: "kgDMPerDay",
    };
    const result = buildHorseNutrientConstraints(
      withVariables(input, variables),
    );
    expectFailure(result);
    expect(
      result.blocking.some(
        (entry) => entry.code === "UNSUPPORTED_VARIABLE_QUANTITY",
      ),
    ).toBe(true);
  });

  it("rejects a DM-basis coefficient", () => {
    const input = baseInput();
    const feeds = [...input.coefficients.feeds];
    feeds[0] = {
      ...feeds[0]!,
      cp: {
        ...feeds[0]!.cp,
        basis: "DM" as never,
        sourceNormalizedBasis: "DM" as never,
      },
    };
    const result = buildHorseNutrientConstraints(
      withCoefficientFeeds(input, feeds),
    );
    expectFailure(result);
    expect(
      result.blocking.some(
        (entry) => entry.code === "NORMALIZATION_BASIS_CONFLICT",
      ),
    ).toBe(true);
  });

  it("returns a missing-coefficient-set failure for a failed upstream result", () => {
    const input = baseInput();
    const failed = {
      ok: false,
      quantityBasis: "kgAsFedPerDay" as const,
      feeds: null,
      diagnostics: [
        fatalError(
          "INVALID_FEED_NUTRIENT_ANALYSIS",
          "upstream coefficient failure",
        ),
      ],
      blocking: [
        fatalError(
          "INVALID_FEED_NUTRIENT_ANALYSIS",
          "upstream coefficient failure",
        ),
      ],
      warnings: [],
      metadata: null,
    } as unknown as NutrientConstraintGenerationInput["coefficients"];
    const result = buildCrudeProteinConstraint({
      ...input,
      coefficients: failed,
    });
    expect(result.ok).toBe(false);
    expect(
      result.blocking.some((entry) => entry.code === "MISSING_COEFFICIENT_SET"),
    ).toBe(true);
    expect(
      result.blocking.some(
        (entry) => entry.code === "INVALID_FEED_NUTRIENT_ANALYSIS",
      ),
    ).toBe(true);
  });

  it("returns a missing-variable-set failure for a failed upstream result", () => {
    const input = baseInput();
    const failed = {
      ok: false,
      quantityBasis: "kgAsFedPerDay" as const,
      variables: null,
      diagnostics: [
        fatalError(
          "UNSUPPORTED_VARIABLE_QUANTITY",
          "upstream variable failure",
        ),
      ],
      blocking: [
        fatalError(
          "UNSUPPORTED_VARIABLE_QUANTITY",
          "upstream variable failure",
        ),
      ],
      warnings: [],
      metadata: null,
    } as unknown as NutrientConstraintGenerationInput["variables"];
    const result = buildHorseNutrientConstraints({
      ...input,
      variables: failed,
    });
    expectFailure(result);
    expect(
      result.blocking.some((entry) => entry.code === "MISSING_VARIABLE_SET"),
    ).toBe(true);
  });

  it("returns an empty-feed failure for an empty coefficient set", () => {
    const input = baseInput();
    const result = buildHorseNutrientConstraints(
      withCoefficientFeeds(input, []),
    );
    expectFailure(result);
    expect(
      result.blocking.some((entry) => entry.code === "EMPTY_FEED_LIST"),
    ).toBe(true);
  });
});
