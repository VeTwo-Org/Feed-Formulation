//==========================================================================================//
//  Formulation Domain — Phase 11 Real-Pipeline Integration Tests                          //
//  500 kg adult_average: real normalization, coefficients, variables, DFI, CP/DE.        //
//==========================================================================================//

import { describe, expect, it } from "vitest";

import type { FeasibilityObjectiveApproval } from "../../../calc/formulation/model";
import {
  evaluateConstraint,
  quantitiesFor,
  assemble,
  buildRealComponents,
} from "./helpers";
import { real500Request } from "../normalization/helpers";

const APPROVAL: FeasibilityObjectiveApproval = {
  policy: "feasibility",
  approved: true,
  approvalSource: "test-only explicit feasibility approval",
};

describe("Phase 11 model assembly — real 500 kg pipeline", () => {
  it("blocks with a valid upstream pipeline when no objective is supplied", () => {
    const components = buildRealComponents(real500Request());
    const result = assemble(components, undefined);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.model).toBeNull();
    expect(result.metadata).toBeNull();
    expect(result.blocking.map((entry) => entry.code)).toContain(
      "MISSING_OBJECTIVE_POLICY",
    );
  });

  it("blocks a cost objective without a contract on the real pipeline", () => {
    const components = buildRealComponents(real500Request());
    const result = assemble(components, {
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

  it("assembles the real 500 kg model with an explicit feasibility-only objective", () => {
    const components = buildRealComponents(real500Request());
    const result = assemble(components, APPROVAL);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.model.variables).toHaveLength(3);
    expect(result.model.constraints).toHaveLength(3);
    expect(result.model.constraints.map((constraint) => constraint.id)).toEqual(
      ["dfi-total", "cp-daily-total", "de-daily-total"],
    );

    const [dfi, cp, de] = result.model.constraints;
    expect(dfi.lowerBound).toBe(7.5);
    expect(dfi.upperBound).toBe(10);
    expect(cp.bounds.lower).toBe(630);
    expect(cp.bounds.upper).toBeNull();
    expect(de.bounds.lower).toBe(16.7);
    expect(de.bounds.upper).toBeNull();
    expect(cp.expressionUnit).toBe("g/day");
    expect(de.expressionUnit).toBe("Mcal/day");
    expect(dfi.quantityUnit).toBe("kg/day");
    expect(dfi.quantityBasis).toBe("kgAsFedPerDay");
    expect(cp.quantityBasis).toBe("kgAsFedPerDay");
    expect(de.quantityBasis).toBe("kgAsFedPerDay");
    expect(cp.terms).toHaveLength(3);
    expect(de.terms).toHaveLength(3);
    expect(dfi.terms).toHaveLength(3);
    expect(dfi.terms.every((term) => term.coefficient === 1)).toBe(true);

    expect(result.metadata.variableCount).toBe(3);
    expect(result.metadata.constraintCount).toBe(3);
    expect(result.metadata.objectivePolicy).toBe("feasibility");
    expect(result.model.objective.policy).toBe("feasibility");
    expect(result.model.objective.terms).toHaveLength(0);
    expect(result.model.objective.expressionUnit).toBe("none");

    expect(Object.isFrozen(result.model)).toBe(true);
  });

  it("preserves real constraint expressions and identities without recalculating", () => {
    const components = buildRealComponents(real500Request());
    const result = assemble(components, APPROVAL);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const quantities = quantitiesFor(result.model.variables, [2, 3, 1]);
    const upstreamCp = components.nutrients.constraints.cp;
    const upstreamDe = components.nutrients.constraints.de;
    const upstreamDfi = components.dfi.constraint;

    expect(evaluateConstraint(result.model.constraints[0]!, quantities)).toBe(
      evaluateConstraint(upstreamDfi, quantities),
    );
    expect(evaluateConstraint(result.model.constraints[1]!, quantities)).toBe(
      evaluateConstraint(upstreamCp, quantities),
    );
    expect(evaluateConstraint(result.model.constraints[2]!, quantities)).toBe(
      evaluateConstraint(upstreamDe, quantities),
    );

    expect(result.model.constraints[1]).toEqual(upstreamCp);
    expect(result.model.constraints[2]).toEqual(upstreamDe);
    expect(result.model.constraints[0]).toEqual(upstreamDfi);
  });

  it("assembles a real cost objective from explicit test-only terms", () => {
    const components = buildRealComponents(real500Request());
    const variableIds = components.variables.variables.map(
      (variable) => variable.variableId,
    );
    expect(variableIds).toEqual([
      "feedQty:item-0",
      "feedQty:item-1",
      "feedQty:item-2",
    ]);

    const result = assemble(components, {
      policy: "cost",
      approvalSource:
        "test-only synthetic contract (clearly labeled, not an approved production policy)",
      contract: {
        currency: "TEST",
        quantityBasis: "kgAsFedPerDay",
        direction: "minimize",
        terms: variableIds.map((variableId, index) => ({
          variableId,
          coefficient: index + 1,
          currency: "TEST",
          quantityBasis: "kgAsFedPerDay",
        })),
      },
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.model.objective.policy).toBe("cost");
    expect(result.model.objective.expressionUnit).toBe("TEST");
    expect(result.model.objective.terms.map((term) => term.variableId)).toEqual(
      variableIds,
    );
    expect(
      result.model.objective.terms.map((term) => term.coefficient),
    ).toEqual([1, 2, 3]);

    const quantities = quantitiesFor(result.model.variables, [1, 1, 1]);
    let expected = 0;
    for (const term of result.model.objective.terms)
      expected += term.coefficient;
    expect(expected).toBe(6);
  });
});
