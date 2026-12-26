//==========================================================================================//
//  Formulation Domain — Phase 11 Objective Gate Tests                                     //
//  Fail-closed behavior; the only non-blocking objective is an explicitly approved        //
//  feasibility-only zero objective. Cost requires an explicit contract.                    //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import type {
  CostObjectivePolicy,
  NormalizedDFIBound,
  Requirement,
} from "../../../calc/formulation/types";
import type {
  CostObjectiveTermInput,
  FeasibilityObjectiveApproval,
} from "../../../calc/formulation/model";
import {
  assemble,
  buildSyntheticComponents,
  evaluateConstraint,
  evaluateObjective,
  quantitiesFor,
} from "./helpers";

const FEEDS = [
  { itemId: "item-a", feedId: "feed_a", cp: 120, de: 3 },
  { itemId: "item-b", feedId: "feed_b", cp: 80, de: 2 },
];

const CP_REQUIREMENT: Requirement<number> = {
  semantics: "minimum",
  value: 960,
  unit: "g/day",
  source: "synthetic fixture (clearly labeled)",
};

const DE_REQUIREMENT: Requirement<number> = {
  semantics: "minimum",
  value: 24,
  unit: "Mcal/day",
  source: "synthetic fixture (clearly labeled)",
};

function dfiBound(
  value: number,
  semantics: "minimum" | "maximum",
): NormalizedDFIBound {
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
      fieldPath: "synthetic.dfi",
      source: "synthetic fixture (clearly labeled)",
      transform: "none",
    },
  };
}

function fixture(
  options: {
    readonly dfi?: readonly [number, number];
    readonly variableBounds?: ReadonlyArray<{
      readonly lower: number;
      readonly upper: number | null;
    }>;
  } = {},
) {
  return buildSyntheticComponents(FEEDS, CP_REQUIREMENT, DE_REQUIREMENT, {
    dfiLower: dfiBound(options.dfi?.[0] ?? 0, "minimum"),
    dfiUpper: dfiBound(options.dfi?.[1] ?? 100, "maximum"),
    variableBounds: options.variableBounds,
  });
}

function approval(
  source = "test-only explicit feasibility approval",
): FeasibilityObjectiveApproval {
  return { policy: "feasibility", approved: true, approvalSource: source };
}

interface CostFixture {
  readonly currency?: string;
  readonly direction?: "minimize" | "maximize";
  readonly terms: ReadonlyArray<{
    readonly variableId: string;
    readonly coefficient: number;
    readonly currency?: string;
    readonly quantityBasis?: "kgAsFedPerDay";
  }>;
}

function costPolicy(fixture: CostFixture): CostObjectivePolicy {
  const currency = fixture.currency ?? "TEST";
  const terms: CostObjectiveTermInput[] = fixture.terms.map((term) => ({
    variableId: term.variableId,
    coefficient: term.coefficient,
    currency: term.currency ?? currency,
    quantityBasis: term.quantityBasis ?? "kgAsFedPerDay",
  }));
  return {
    policy: "cost",
    approvalSource:
      "test-only synthetic contract (clearly labeled, not an approved production policy)",
    contract: {
      currency,
      quantityBasis: "kgAsFedPerDay",
      direction: fixture.direction ?? "minimize",
      terms,
    },
  };
}

const TWO_TERMS: ReadonlyArray<{ variableId: string; coefficient: number }> = [
  { variableId: "feedQty:item-a", coefficient: 2 },
  { variableId: "feedQty:item-b", coefficient: 3 },
];

function costWith(
  terms: ReadonlyArray<{
    variableId: string;
    coefficient: number;
    currency?: string;
    quantityBasis?: "kgAsFedPerDay";
  }>,
  overrides: Partial<{
    currency: string;
    direction: "minimize" | "maximize";
  }> = {},
): CostObjectivePolicy {
  return costPolicy({
    currency: overrides.currency ?? "TEST",
    direction: overrides.direction ?? "minimize",
    terms: terms as ReadonlyArray<{
      variableId: string;
      coefficient: number;
      currency?: string;
      quantityBasis?: "kgAsFedPerDay";
    }>,
  });
}

describe("Phase 11 objective gate — fail-closed", () => {
  it("blocks when the objective input is missing", () => {
    const result = assemble(fixture(), undefined);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.model).toBeNull();
    expect(result.metadata).toBeNull();
    expect(result.blocking.map((entry) => entry.code)).toContain(
      "MISSING_OBJECTIVE_POLICY",
    );
  });

  it("blocks when the objective policy is undecided", () => {
    const result = assemble(fixture(), { policy: "undecided" });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.model).toBeNull();
    expect(result.blocking.map((entry) => entry.code)).toContain(
      "OBJECTIVE_POLICY_UNRESOLVED",
    );
  });

  it("rejects an unapproved feasibility-only objective", () => {
    const result = assemble(fixture(), {
      policy: "feasibility",
      approved: false,
      approvalSource: "test-only",
    } as FeasibilityObjectiveApproval);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.blocking.map((entry) => entry.code)).toContain(
      "MISSING_OBJECTIVE_POLICY",
    );
  });

  it("rejects a feasibility-only objective with an empty approval source", () => {
    const result = assemble(fixture(), approval("   "));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.blocking.map((entry) => entry.code)).toContain(
      "MISSING_OBJECTIVE_POLICY",
    );
  });

  it("blocks a cost objective without an explicit contract", () => {
    const result = assemble(fixture(), {
      policy: "cost",
      approvalSource: "test-only approval without a contract",
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.model).toBeNull();
    expect(result.blocking.map((entry) => entry.code)).toContain(
      "MISSING_COST_CONTRACT",
    );
  });

  it("rejects a cost contract with an empty approval source", () => {
    const result = assemble(fixture(), {
      policy: "cost",
      approvalSource: "",
      contract: {
        currency: "TEST",
        quantityBasis: "kgAsFedPerDay",
        direction: "minimize",
        terms: TWO_TERMS.map((term) => ({
          variableId: term.variableId,
          coefficient: term.coefficient,
          currency: "TEST",
          quantityBasis: "kgAsFedPerDay",
        })),
      },
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.blocking.map((entry) => entry.code)).toContain(
      "MISSING_OBJECTIVE_POLICY",
    );
  });

  it("builds an explicit feasibility-only zero objective", () => {
    const result = assemble(fixture(), approval());
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.model.objective.policy).toBe("feasibility");
    expect(result.model.objective.direction).toBe("minimize");
    expect(result.model.objective.terms).toHaveLength(0);
    expect(result.model.objective.expressionUnit).toBe("none");
    expect(result.model.objective.provenance).toEqual({
      policy: "feasibility",
      approvalSource: "test-only explicit feasibility approval",
    });
    expect(result.model.metadata.objectivePolicy).toBe("feasibility");
    expect(result.model.metadata.provenance.objective).toBe(
      "explicit-feasibility-approval",
    );
  });
});

describe("Phase 11 objective — cost requires an explicit contract", () => {
  it("assembles a cost objective in variable order and evaluates it", () => {
    const result = assemble(
      fixture(),
      costPolicy({
        currency: "TEST",
        direction: "minimize",
        terms: [
          { variableId: "feedQty:item-b", coefficient: 3 },
          { variableId: "feedQty:item-a", coefficient: 2 },
        ],
      }),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.model.objective.policy).toBe("cost");
    expect(result.model.objective.direction).toBe("minimize");
    expect(result.model.objective.expressionUnit).toBe("TEST");
    expect(result.model.objective.terms.map((term) => term.variableId)).toEqual(
      ["feedQty:item-a", "feedQty:item-b"],
    );
    expect(
      result.model.objective.terms.map((term) => term.coefficient),
    ).toEqual([2, 3]);
    expect(
      result.model.objective.terms.every((term) => term.unit === "TEST"),
    ).toBe(true);
    expect(result.model.objective.provenance).toEqual({
      policy: "cost",
      approvalSource:
        "test-only synthetic contract (clearly labeled, not an approved production policy)",
    });

    const quantities = quantitiesFor(result.model.variables, [4, 6]);
    expect(evaluateObjective(result.model, quantities)).toBe(26);
  });

  it("preserves an explicit zero and does not clamp negative coefficients", () => {
    const zeroResult = assemble(
      fixture(),
      costWith([
        { variableId: "feedQty:item-a", coefficient: 0 },
        { variableId: "feedQty:item-b", coefficient: 3 },
      ]),
    );
    expect(zeroResult.ok).toBe(true);
    if (!zeroResult.ok) return;
    expect(zeroResult.model.objective.terms[0]?.coefficient).toBe(0);
    expect(
      evaluateObjective(
        zeroResult.model,
        quantitiesFor(zeroResult.model.variables, [4, 6]),
      ),
    ).toBe(18);

    const negativeResult = assemble(
      fixture(),
      costWith([
        { variableId: "feedQty:item-a", coefficient: -1 },
        { variableId: "feedQty:item-b", coefficient: 3 },
      ]),
    );
    expect(negativeResult.ok).toBe(true);
    if (!negativeResult.ok) return;
    expect(negativeResult.model.objective.terms[0]?.coefficient).toBe(-1);
    expect(
      evaluateObjective(
        negativeResult.model,
        quantitiesFor(negativeResult.model.variables, [4, 6]),
      ),
    ).toBe(14);
  });

  it("rejects a cost contract with a missing term", () => {
    const result = assemble(
      fixture(),
      costWith([{ variableId: "feedQty:item-a", coefficient: 2 }]),
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.model).toBeNull();
    expect(result.blocking.map((entry) => entry.code)).toContain(
      "MISSING_OBJECTIVE_COEFFICIENT",
    );
  });

  it("rejects duplicate and unknown objective variable references", () => {
    const duplicate = assemble(
      fixture(),
      costWith([
        { variableId: "feedQty:item-a", coefficient: 2 },
        { variableId: "feedQty:item-a", coefficient: 3 },
        { variableId: "feedQty:item-b", coefficient: 3 },
      ]),
    );
    expect(duplicate.ok).toBe(false);
    if (duplicate.ok) return;
    expect(duplicate.blocking.map((entry) => entry.code)).toContain(
      "DUPLICATE_MODEL_ID",
    );

    const unknown = assemble(
      fixture(),
      costWith([
        { variableId: "feedQty:unknown", coefficient: 2 },
        { variableId: "feedQty:item-b", coefficient: 3 },
      ]),
    );
    expect(unknown.ok).toBe(false);
    if (unknown.ok) return;
    expect(unknown.blocking.map((entry) => entry.code)).toContain(
      "UNKNOWN_MODEL_VARIABLE",
    );
  });

  it("rejects non-finite objective coefficients", () => {
    const result = assemble(
      fixture(),
      costWith([
        { variableId: "feedQty:item-a", coefficient: Number.POSITIVE_INFINITY },
        { variableId: "feedQty:item-b", coefficient: 3 },
      ]),
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.blocking.map((entry) => entry.code)).toContain(
      "NON_FINITE_OBJECTIVE_COEFFICIENT",
    );
  });

  it("rejects currency and quantity-basis mismatches", () => {
    const currency = assemble(
      fixture(),
      costWith([
        { variableId: "feedQty:item-a", coefficient: 2, currency: "OTHER" },
        { variableId: "feedQty:item-b", coefficient: 3 },
      ]),
    );
    expect(currency.ok).toBe(false);
    if (currency.ok) return;
    expect(currency.blocking.map((entry) => entry.code)).toContain(
      "INCOMPATIBLE_OBJECTIVE_CURRENCY",
    );

    const basis = assemble(
      fixture(),
      costWith([
        {
          variableId: "feedQty:item-a",
          coefficient: 2,
          quantityBasis: "kgAsFedPerDay",
        },
        {
          variableId: "feedQty:item-b",
          coefficient: 3,
          quantityBasis: "kgDMPerDay" as "kgAsFedPerDay",
        },
      ]),
    );
    expect(basis.ok).toBe(false);
    if (basis.ok) return;
    expect(basis.blocking.map((entry) => entry.code)).toContain(
      "INCOMPATIBLE_OBJECTIVE_QUANTITY_BASIS",
    );
  });

  it("rejects an unsupported objective direction", () => {
    const result = assemble(
      fixture(),
      costWith(TWO_TERMS, { direction: "maximize" }),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.model.objective.direction).toBe("maximize");

    const invalid = assemble(fixture(), {
      ...costWith(TWO_TERMS),
      contract: {
        ...costWith(TWO_TERMS).contract,
        direction: "sideways" as "minimize",
      },
    } as CostObjectivePolicy);
    expect(invalid.ok).toBe(false);
    if (invalid.ok) return;
    expect(invalid.blocking.map((entry) => entry.code)).toContain(
      "UNSUPPORTED_OBJECTIVE_DIRECTION",
    );
  });
});

describe("Phase 11 objective — model-level invariants", () => {
  it("keeps objective terms aligned with dense constraint coverage", () => {
    const result = assemble(fixture(), costWith(TWO_TERMS));
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const variableIds = new Set(
      result.model.variables.map((variable) => variable.variableId),
    );
    for (const term of result.model.objective.terms) {
      expect(variableIds.has(term.variableId)).toBe(true);
    }

    const quantities = new Map<string, number>([
      ["feedQty:item-a", 4],
      ["feedQty:item-b", 6],
    ]);
    expect(evaluateConstraint(result.model.constraints[0]!, quantities)).toBe(
      10,
    );
    expect(evaluateConstraint(result.model.constraints[1]!, quantities)).toBe(
      960,
    );
    expect(evaluateConstraint(result.model.constraints[2]!, quantities)).toBe(
      24,
    );
    expect(evaluateObjective(result.model, quantities)).toBe(26);
  });

  it("does not mutate the objective input or upstream components", () => {
    const components = fixture();
    const objective = costWith(TWO_TERMS);
    const variablesSnapshot = structuredClone(components.variables);
    const dfiSnapshot = structuredClone(components.dfi);
    const nutrientsSnapshot = structuredClone(components.nutrients);
    const objectiveSnapshot = structuredClone(objective);

    assemble(components, objective);

    expect(components.variables).toEqual(variablesSnapshot);
    expect(components.dfi).toEqual(dfiSnapshot);
    expect(components.nutrients).toEqual(nutrientsSnapshot);
    expect(objective).toEqual(objectiveSnapshot);
  });
});
