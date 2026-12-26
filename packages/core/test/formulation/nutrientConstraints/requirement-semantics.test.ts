import { describe, expect, it } from "vitest";

import { mapRequirementToBounds } from "../../../calc/formulation/nutrientConstraints/bounds";
import type { NutrientConstraintNutrient } from "../../../calc/formulation/nutrientConstraints";
import type {
  Requirement,
  RequirementSemantics,
} from "../../../calc/formulation/types";
import {
  buildHorseNutrientConstraints,
  buildCrudeProteinConstraint,
} from "../../../calc/formulation/nutrientConstraints";
import {
  buildRealInput,
  makeSyntheticInput,
  withRequirements,
} from "./helpers";

function req(
  semantics: RequirementSemantics,
  value: number,
  unit: string,
  source = "synthetic/requirement",
  basis?: "asFed" | "DM",
): Requirement<number> {
  return basis === undefined
    ? { semantics, value, unit, source }
    : { semantics, value, unit, source, basis };
}

function expectFailure(
  result: ReturnType<typeof mapRequirementToBounds>,
  code: string,
): void {
  expect(result.ok).toBe(false);
  expect(result.bounds).toBeNull();
  expect(result.diagnostics.some((entry) => entry.code === code)).toBe(true);
}

describe("Phase 10 requirement semantics", () => {
  it("maps minimum to a lower bound with an explicitly unbounded upper side", () => {
    const result = mapRequirementToBounds(req("minimum", 630, "g/day"), "cp", {
      fieldPath: "normalized.cpRequirement",
    });
    expect(result.ok).toBe(true);
    expect(result.bounds).toEqual({
      lower: 630,
      upper: null,
      lowerInclusive: true,
      upperInclusive: true,
      semantics: "minimum",
    });
    expect(result.diagnostics).toEqual([]);
  });

  it("maps maximum to an upper bound with an explicitly unbounded lower side", () => {
    const result = mapRequirementToBounds(req("maximum", 150, "g/day"), "cp", {
      fieldPath: "normalized.cpRequirement",
    });
    expect(result.ok).toBe(true);
    expect(result.bounds).toEqual({
      lower: null,
      upper: 150,
      lowerInclusive: true,
      upperInclusive: true,
      semantics: "maximum",
    });
  });

  it("preserves zero and fractional bounds without rounding", () => {
    const zero = mapRequirementToBounds(req("minimum", 0, "Mcal/day"), "de", {
      fieldPath: "normalized.deRequirement",
    });
    expect(zero.ok).toBe(true);
    expect(zero.bounds?.lower).toBe(0);
    expect(zero.bounds?.upper).toBeNull();

    const fractional = mapRequirementToBounds(
      req("maximum", 150.5, "Mcal/day"),
      "de",
      { fieldPath: "normalized.deRequirement" },
    );
    expect(fractional.ok).toBe(true);
    expect(fractional.bounds?.upper).toBe(150.5);
  });

  it("preserves requirement provenance", () => {
    const source = "horse/requirements.json#500/adult_average";
    const result = mapRequirementToBounds(
      req("minimum", 630, "g/day", source),
      "cp",
      { fieldPath: "normalized.cpRequirement" },
    );
    expect(result.ok).toBe(true);
    expect(result.bounds?.lower).toBe(630);
  });

  it("rejects missing requirements without zero-filling", () => {
    expectFailure(
      mapRequirementToBounds({ kind: "missing" }, "cp", {
        fieldPath: "normalized.cpRequirement",
      }),
      "MISSING_CP_REQUIREMENT",
    );
    expectFailure(
      mapRequirementToBounds({ kind: "missing" }, "de", {
        fieldPath: "normalized.deRequirement",
      }),
      "MISSING_DE_REQUIREMENT",
    );
    expectFailure(
      mapRequirementToBounds(undefined, "cp", {
        fieldPath: "normalized.cpRequirement",
      }),
      "MISSING_CP_REQUIREMENT",
    );
    expectFailure(
      mapRequirementToBounds(null, "de", {
        fieldPath: "normalized.deRequirement",
      }),
      "MISSING_DE_REQUIREMENT",
    );
  });

  it("rejects non-finite and negative bounds", () => {
    expectFailure(
      mapRequirementToBounds(req("minimum", Number.NaN, "g/day"), "cp", {
        fieldPath: "normalized.cpRequirement",
      }),
      "NON_FINITE_NUMERIC_VALUE",
    );
    expectFailure(
      mapRequirementToBounds(
        req("maximum", Number.POSITIVE_INFINITY, "Mcal/day"),
        "de",
        { fieldPath: "normalized.deRequirement" },
      ),
      "NON_FINITE_NUMERIC_VALUE",
    );
    expectFailure(
      mapRequirementToBounds(
        req("minimum", Number.NEGATIVE_INFINITY, "g/day"),
        "cp",
        { fieldPath: "normalized.cpRequirement" },
      ),
      "NON_FINITE_NUMERIC_VALUE",
    );
    expectFailure(
      mapRequirementToBounds(req("minimum", -1, "g/day"), "cp", {
        fieldPath: "normalized.cpRequirement",
      }),
      "NEGATIVE_QUANTITY_OR_ANALYSIS",
    );
    expectFailure(
      mapRequirementToBounds(req("maximum", -0.5, "Mcal/day"), "de", {
        fieldPath: "normalized.deRequirement",
      }),
      "NEGATIVE_QUANTITY_OR_ANALYSIS",
    );
  });

  it("rejects range, target, and equality-like semantics without fabrication", () => {
    for (const semantics of ["range", "target"] as const) {
      expectFailure(
        mapRequirementToBounds(req(semantics, 100, "g/day"), "cp", {
          fieldPath: "normalized.cpRequirement",
        }),
        "UNSUPPORTED_REQUIREMENT_SEMANTICS",
      );
    }
    expectFailure(
      mapRequirementToBounds(
        req("equality" as RequirementSemantics, 100, "g/day"),
        "cp",
        { fieldPath: "normalized.cpRequirement" },
      ),
      "UNSUPPORTED_REQUIREMENT_SEMANTICS",
    );
  });

  it("rejects an unrecognized semantics code", () => {
    expectFailure(
      mapRequirementToBounds(
        req("preferred" as RequirementSemantics, 100, "g/day"),
        "cp",
        { fieldPath: "normalized.cpRequirement" },
      ),
      "UNKNOWN_REQUIREMENT_SEMANTICS",
    );
  });

  it("rejects missing, bare, concentration, and incompatible units", () => {
    expectFailure(
      mapRequirementToBounds(req("minimum", 100, ""), "cp", {
        fieldPath: "normalized.cpRequirement",
      }),
      "INVALID_REQUEST_STRUCTURE",
    );
    expectFailure(
      mapRequirementToBounds(req("minimum", 100, "g"), "cp", {
        fieldPath: "normalized.cpRequirement",
      }),
      "UNRESOLVED_REQUIREMENT_TIME_BASIS",
    );
    expectFailure(
      mapRequirementToBounds(req("minimum", 100, "Mcal"), "de", {
        fieldPath: "normalized.deRequirement",
      }),
      "UNRESOLVED_REQUIREMENT_TIME_BASIS",
    );
    expectFailure(
      mapRequirementToBounds(req("minimum", 100, "Mcal/kg"), "de", {
        fieldPath: "normalized.deRequirement",
      }),
      "UNRESOLVED_REQUIREMENT_TIME_BASIS",
    );
    expectFailure(
      mapRequirementToBounds(req("minimum", 100, "g/kg"), "cp", {
        fieldPath: "normalized.cpRequirement",
      }),
      "UNRESOLVED_REQUIREMENT_TIME_BASIS",
    );
    expectFailure(
      mapRequirementToBounds(req("minimum", 100, "kg/day"), "cp", {
        fieldPath: "normalized.cpRequirement",
      }),
      "INCOMPATIBLE_UNIT_CONVERSION",
    );
    expectFailure(
      mapRequirementToBounds(req("minimum", 100, "MJ/day"), "de", {
        fieldPath: "normalized.deRequirement",
      }),
      "INCOMPATIBLE_UNIT_CONVERSION",
    );
    expectFailure(
      mapRequirementToBounds(req("minimum", 100, "g/day", "src", "DM"), "cp", {
        fieldPath: "normalized.cpRequirement",
      }),
      "UNRESOLVED_MEASUREMENT_BASIS",
    );
  });

  it("rejects a maximum with an empty/non-string unit", () => {
    expectFailure(
      mapRequirementToBounds(
        { semantics: "maximum", value: 10, unit: 42 as unknown as string },
        "de",
        { fieldPath: "normalized.deRequirement" },
      ),
      "INVALID_REQUEST_STRUCTURE",
    );
  });
});

describe("Phase 10 requirement semantics through builders", () => {
  it("builds maximum bounds through the public aggregate", () => {
    const input = makeSyntheticInput(
      [
        { itemId: "a", feedId: "feed_a", cp: 120, de: 3 },
        { itemId: "b", feedId: "feed_b", cp: 80, de: 2 },
      ],
      req("maximum", 150, "g/day"),
      req("maximum", 30, "Mcal/day"),
    );
    const result = buildHorseNutrientConstraints(input);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.constraints.cp.bounds.upper).toBe(150);
    expect(result.constraints.cp.bounds.lower).toBeNull();
    expect(result.constraints.de.bounds.upper).toBe(30);
    expect(result.constraints.de.bounds.lower).toBeNull();
  });

  it("does not silently convert target to minimum", () => {
    const input = makeSyntheticInput(
      [
        { itemId: "a", feedId: "feed_a", cp: 120, de: 3 },
        { itemId: "b", feedId: "feed_b", cp: 80, de: 2 },
      ],
      req("target", 900, "g/day"),
      req("minimum", 22, "Mcal/day"),
    );
    const result = buildHorseNutrientConstraints(input);
    expect(result.ok).toBe(false);
    expect(result.constraints).toBeNull();
    expect(
      result.blocking.some(
        (entry) => entry.code === "UNSUPPORTED_REQUIREMENT_SEMANTICS",
      ),
    ).toBe(true);
  });

  it("rejects an invalid CP requirement while leaving the DE build individually failed", () => {
    const base = buildRealInput();
    const invalid = withRequirements(
      base,
      req("target", 630, "g/day"),
      base.normalized.deRequirement,
    );
    const cp = buildCrudeProteinConstraint(invalid);
    const aggregate = buildHorseNutrientConstraints(invalid);
    expect(cp.ok).toBe(false);
    expect(aggregate.ok).toBe(false);
    expect(aggregate.constraints).toBeNull();
  });
});
