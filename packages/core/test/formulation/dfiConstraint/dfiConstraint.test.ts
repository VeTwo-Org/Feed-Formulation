import { describe, expect, it } from "vitest";

import { buildDailyFeedIntakeConstraint } from "../../../calc/formulation/dfiConstraint";
import { generateDecisionVariables } from "../../../calc/formulation/decisionVariables";
import { generateNutrientCoefficients } from "../../../calc/formulation/coefficients";
import { normalizeFormulationRequest } from "../../../calc/formulation/normalization";
import { real500Request } from "../normalization/helpers";

export interface DfiBoundLike {
  readonly value: number;
  readonly unit: string;
  readonly basis: "asFed" | "DM";
  readonly semantics: "minimum" | "maximum";
  readonly traceability: unknown;
}
function dfiBound(value: number, semantics: "minimum" | "maximum") {
  return {
    value,
    unit: "kg/day",
    basis: "asFed",
    semantics,
    traceability: {
      originalValue: value,
      originalUnit: "kg/day",
      originalBasis: "asFed",
      normalizedValue: value,
      normalizedUnit: "kg/day",
      normalizedBasis: "asFed",
      feedId: "horse",
      itemId: "dfi",
      fieldPath: "dfi",
      source: "dfi",
      transform: "none",
    },
  } as unknown as DfiBoundLike;
}

function realVariables() {
  const request = real500Request();
  const normalized = normalizeFormulationRequest(request);
  expect(normalized.ok).toBe(true);
  if (!normalized.ok) throw new Error("norm");
  const coeffs = generateNutrientCoefficients(normalized.normalized);
  expect(coeffs.ok).toBe(true);
  if (!coeffs.ok) throw new Error("coeffs");
  const vars = generateDecisionVariables(coeffs);
  expect(vars.ok).toBe(true);
  if (!vars.ok) throw new Error("vars");
  return {
    variables: vars.variables,
    dfiLower: normalized.normalized.dfiLower,
    dfiUpper: normalized.normalized.dfiUpper,
  };
}

describe("Phase 09 DFI constraint", () => {
  it("builds one aggregate constraint", () => {
    const { variables, dfiLower, dfiUpper } = realVariables();
    const result = buildDailyFeedIntakeConstraint({
      variables,
      dfiLower,
      dfiUpper,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.constraint.id).toBe("dfi-total");
    expect(result.constraint.kind).toBe("daily-feed-intake");
    expect(result.constraint.lowerBound).toBe(dfiLower.value);
    expect(result.constraint.upperBound).toBe(dfiUpper.value);
    expect(result.constraint.quantityUnit).toBe("kg/day");
    expect(result.constraint.quantityBasis).toBe("kgAsFedPerDay");
    expect(result.constraint.terms).toHaveLength(variables.length);
    for (let i = 0; i < variables.length; i += 1) {
      expect(result.constraint.terms[i]!.coefficient).toBe(1);
      expect(result.constraint.terms[i]!.variableId).toBe(
        variables[i]!.variableId,
      );
      expect(result.constraint.terms[i]!.selectedItemId).toBe(
        variables[i]!.selectedItemId,
      );
    }
  });

  it("one term per variable, correct references", () => {
    const { variables, dfiLower, dfiUpper } = realVariables();
    const result = buildDailyFeedIntakeConstraint({
      variables,
      dfiLower,
      dfiUpper,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const byVariableId = new Map(
      result.constraint.terms.map((t) => [t.variableId, t]),
    );
    for (const variable of variables) {
      expect(byVariableId.has(variable.variableId)).toBe(true);
      expect(byVariableId.get(variable.variableId)!.selectedItemId).toBe(
        variable.selectedItemId,
      );
    }
  });

  it("DFI bounds not copied to variable bounds", () => {
    const { variables, dfiLower, dfiUpper } = realVariables();
    const before = structuredClone(variables);
    buildDailyFeedIntakeConstraint({ variables, dfiLower, dfiUpper });
    expect(variables).toEqual(before);
    for (const variable of variables) {
      expect(variable.lowerBound).toBe(0);
      expect(variable.upperBound).toBeNull();
    }
  });

  it("equal lower and upper bounds permitted", () => {
    const { variables } = realVariables();
    const result = buildDailyFeedIntakeConstraint({
      variables,
      dfiLower: dfiBound(8.5, "minimum"),
      dfiUpper: dfiBound(8.5, "maximum"),
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.constraint.lowerBound).toBe(8.5);
    expect(result.constraint.upperBound).toBe(8.5);
  });

  it("zero lower bound permitted", () => {
    const { variables } = realVariables();
    const result = buildDailyFeedIntakeConstraint({
      variables,
      dfiLower: dfiBound(0, "minimum"),
      dfiUpper: dfiBound(10, "maximum"),
    });
    expect(result.ok).toBe(true);
  });

  it("deterministic repeated execution", () => {
    const { variables, dfiLower, dfiUpper } = realVariables();
    const r1 = buildDailyFeedIntakeConstraint({
      variables,
      dfiLower,
      dfiUpper,
    });
    const r2 = buildDailyFeedIntakeConstraint({
      variables,
      dfiLower,
      dfiUpper,
    });
    expect(r1).toEqual(r2);
  });

  it("empty variable set rejected", () => {
    const { dfiLower, dfiUpper } = realVariables();
    const result = buildDailyFeedIntakeConstraint({
      variables: [],
      dfiLower,
      dfiUpper,
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.blocking.some((b) => b.code === "EMPTY_FEED_LIST")).toBe(
      true,
    );
  });

  it("duplicate variable ids rejected", () => {
    const { variables } = realVariables();
    const dup = variables.map((v, i) =>
      i === 0 ? { ...v, variableId: variables[1]!.variableId } : v,
    );
    const result = buildDailyFeedIntakeConstraint({
      variables: dup,
      dfiLower: dfiBound(8, "minimum"),
      dfiUpper: dfiBound(10, "maximum"),
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(
      result.blocking.some((b) => b.code === "DUPLICATE_SELECTED_ITEM_ID"),
    ).toBe(true);
  });

  it("missing variable id rejected", () => {
    const { variables, dfiLower, dfiUpper } = realVariables();
    const bad = variables.map((v, i) =>
      i === 0 ? { ...v, variableId: undefined as never } : v,
    );
    const result = buildDailyFeedIntakeConstraint({
      variables: bad as never,
      dfiLower,
      dfiUpper,
    });
    expect(result.ok).toBe(false);
  });

  it("incompatible quantity unit rejected", () => {
    const { variables, dfiLower, dfiUpper } = realVariables();
    const bad = variables.map((v) => ({ ...v, quantityUnit: "kg DM/day" }));
    const result = buildDailyFeedIntakeConstraint({
      variables: bad as never,
      dfiLower,
      dfiUpper,
    });
    expect(result.ok).toBe(false);
  });

  it("incompatible quantity basis rejected", () => {
    const { variables, dfiLower, dfiUpper } = realVariables();
    const bad = variables.map((v) => ({
      ...v,
      quantityBasis: "kgDMPerDay" as never,
    }));
    const result = buildDailyFeedIntakeConstraint({
      variables: bad as never,
      dfiLower,
      dfiUpper,
    });
    expect(result.ok).toBe(false);
  });

  it("negative lower bound rejected", () => {
    const { variables } = realVariables();
    const result = buildDailyFeedIntakeConstraint({
      variables,
      dfiLower: dfiBound(-1, "minimum"),
      dfiUpper: dfiBound(10, "maximum"),
    });
    expect(result.ok).toBe(false);
  });

  it("negative upper bound rejected", () => {
    const { variables } = realVariables();
    const result = buildDailyFeedIntakeConstraint({
      variables,
      dfiLower: dfiBound(8, "minimum"),
      dfiUpper: dfiBound(-10, "maximum"),
    });
    expect(result.ok).toBe(false);
  });

  it("lower bound greater than upper rejected", () => {
    const { variables } = realVariables();
    const result = buildDailyFeedIntakeConstraint({
      variables,
      dfiLower: dfiBound(12, "minimum"),
      dfiUpper: dfiBound(10, "maximum"),
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.blocking.some((b) => b.code === "DFI_LOWER_GT_UPPER")).toBe(
      true,
    );
  });

  it("NaN bound rejected", () => {
    const { variables } = realVariables();
    const result = buildDailyFeedIntakeConstraint({
      variables,
      dfiLower: { ...dfiBound(8, "minimum"), value: NaN as never },
      dfiUpper: dfiBound(10, "maximum"),
    });
    expect(result.ok).toBe(false);
  });

  it("infinity bound rejected", () => {
    const { variables } = realVariables();
    const result = buildDailyFeedIntakeConstraint({
      variables,
      dfiLower: { ...dfiBound(8, "minimum"), value: Infinity as never },
      dfiUpper: dfiBound(10, "maximum"),
    });
    expect(result.ok).toBe(false);
  });

  it("wrong DFI unit rejected", () => {
    const { variables } = realVariables();
    const result = buildDailyFeedIntakeConstraint({
      variables,
      dfiLower: { ...dfiBound(8, "minimum"), unit: "g/day" as never },
      dfiUpper: dfiBound(10, "maximum"),
    });
    expect(result.ok).toBe(false);
  });

  it("wrong DFI basis rejected", () => {
    const { variables } = realVariables();
    const result = buildDailyFeedIntakeConstraint({
      variables,
      dfiLower: { ...dfiBound(8, "minimum"), basis: "DM" as never },
      dfiUpper: dfiBound(10, "maximum"),
    });
    expect(result.ok).toBe(false);
  });

  it("no solver-specific metadata", () => {
    const { variables, dfiLower, dfiUpper } = realVariables();
    const result = buildDailyFeedIntakeConstraint({
      variables,
      dfiLower,
      dfiUpper,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const constraint = result.constraint;
    expect((constraint as Record<string, unknown>).rowIndex).toBeUndefined();
    expect(
      (constraint as Record<string, unknown>).objectiveCoefficient,
    ).toBeUndefined();
    expect((constraint as Record<string, unknown>).solverId).toBeUndefined();
  });

  it("mathematical evaluation (test-only)", () => {
    const { variables, dfiLower, dfiUpper } = realVariables();
    const result = buildDailyFeedIntakeConstraint({
      variables,
      dfiLower,
      dfiUpper,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const total = (quantities: number[]) =>
      quantities.reduce((sum, q) => sum + q, 0);
    const cases: Array<{
      quantities: number[];
      expected: "satisfies" | "violates";
    }> = [
      { quantities: [2, 3, 3], expected: "satisfies" },
      { quantities: [3, 3, 3], expected: "satisfies" },
      { quantities: [4, 4, 4], expected: "violates" },
      { quantities: [1, 2, 3], expected: "violates" },
      { quantities: [5, 4, 4], expected: "violates" },
    ];
    for (const c of cases) {
      const t = total(c.quantities);
      const satisfies =
        t >= result.constraint.lowerBound && t <= result.constraint.upperBound;
      expect(satisfies).toBe(c.expected === "satisfies");
    }
  });

  it("integration via real pipeline", () => {
    const { variables, dfiLower, dfiUpper } = realVariables();
    expect(variables).toHaveLength(3);
    expect(dfiLower.unit).toBe("kg/day");
    expect(dfiUpper.unit).toBe("kg/day");
    const result = buildDailyFeedIntakeConstraint({
      variables,
      dfiLower,
      dfiUpper,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.metadata.termCount).toBe(3);
  });
});
