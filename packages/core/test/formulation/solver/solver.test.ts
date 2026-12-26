import { describe, expect, it } from "vitest";
import {
  solveFormulationModel,
  validateFormulationModel,
} from "../../../calc/formulation";
import type { FormulationModel } from "../../../calc/formulation/model/types";
import type {
  SolveFormulationModelOptions,
  SolverBackend,
  SolverBackendResult,
  SolverInput,
} from "../../../calc/formulation/solver/types";
import {
  buildModel,
  cloneModel,
  CP_REQUIREMENT,
} from "../model-validation/helpers";
import { evaluateConstraint, evaluateObjective } from "../model/helpers";

const TOLERANCES = {
  primalFeasibility: 1e-7,
  dualFeasibility: 1e-7,
};

interface FakeCall {
  readonly input: SolverInput;
  readonly options: SolveFormulationModelOptions;
}

function fakeBackend(
  handler: (
    input: SolverInput,
    options: SolveFormulationModelOptions,
  ) => SolverBackendResult | Promise<SolverBackendResult>,
  calls: FakeCall[] = [],
): SolverBackend {
  return {
    id: "fake",
    version: "test",
    async solve(input, options) {
      calls.push({ input, options });
      return handler(input, options);
    },
  };
}

function optimal(
  variableValues: number[],
  objectiveValue: number,
  overrides: Partial<SolverBackendResult> = {},
): SolverBackendResult {
  return {
    status: "optimal",
    variableValues,
    objectiveValue,
    primalAvailable: true,
    tolerances: TOLERANCES,
    backendVersion: "fake-1",
    ...overrides,
  };
}

function quantities(
  model: FormulationModel,
  values: Readonly<Record<string, number>>,
): Map<string, number> {
  return new Map(
    model.variables.map((variable) => [
      variable.variableId,
      values[variable.variableId]!,
    ]),
  );
}

function expectFeasible(
  model: FormulationModel,
  values: Readonly<Record<string, number>>,
): void {
  const quantitiesMap = quantities(model, values);
  for (const constraint of model.constraints) {
    const activity = evaluateConstraint(constraint, quantitiesMap);
    if (constraint.kind === "daily-feed-intake") {
      expect(activity).toBeGreaterThanOrEqual(constraint.lowerBound - 1e-7);
      expect(activity).toBeLessThanOrEqual(constraint.upperBound + 1e-7);
    } else {
      if (constraint.bounds.lower !== null) {
        expect(activity).toBeGreaterThanOrEqual(constraint.bounds.lower - 1e-7);
      }
      if (constraint.bounds.upper !== null) {
        expect(activity).toBeLessThanOrEqual(constraint.bounds.upper + 1e-7);
      }
    }
  }
}

describe("Phase 13 solver adapter", () => {
  it("accepts a verified optimal solution and exposes verification evidence", async () => {
    const model = buildModel();
    const calls: FakeCall[] = [];
    const result = await solveFormulationModel(
      model,
      {},
      fakeBackend(() => optimal([8, 0], 0), calls),
    );

    expect(result.ok).toBe(true);
    expect(result.outcome).toBe("optimal");
    expect(result.accepted).not.toBeNull();
    expect(result.candidate).toBeNull();
    expect(result.accepted!.variableValues).toEqual({
      "feedQty:item-a": 8,
      "feedQty:item-b": 0,
    });
    expect(result.accepted!.objectiveValue).toBe(0);
    expect(result.accepted!.verification.feasible).toBe(true);
    expect(result.accepted!.verification.variableCount).toBe(2);
    expect(result.accepted!.verification.constraintCount).toBe(3);
    expect(result.accepted!.verification.tolerances.primalFeasibility).toBe(
      TOLERANCES.primalFeasibility,
    );
    expect(result.model).not.toBe(model);
    expect(result.model).toEqual(model);
    expect(Object.isFrozen(result.model)).toBe(true);
    expect(Object.isFrozen(result.accepted!.variableValues)).toBe(true);
    expect(result.diagnostics).toEqual([]);
    expect(result.options.timeLimitSeconds).toBeNull();
    expect(calls).toHaveLength(1);
    expectFeasible(model, result.accepted!.variableValues);
    expect(
      evaluateObjective(
        model,
        quantities(model, result.accepted!.variableValues),
      ),
    ).toBe(result.accepted!.objectiveValue);
  });

  it("keeps a candidate but rejects an optimal result that fails verification", async () => {
    const result = await solveFormulationModel(
      buildModel(),
      {},
      fakeBackend(() => optimal([8, 0], 999)),
    );

    expect(result.ok).toBe(false);
    expect(result.outcome).toBe("verificationFailed");
    expect(result.failureStage).toBe("verification");
    expect(result.accepted).toBeNull();
    expect(result.candidate).not.toBeNull();
    expect(result.candidate!.objectiveValue).toBe(999);
    expect(result.diagnostics).toHaveLength(1);
    expect(result.diagnostics[0]!.code).toBe("SOLVER_VERIFICATION_FAILED");
    expect(result.diagnostics[0]!.fieldPath).toBe("objective.recomputed");
  });

  it("rejects a variable-bound violation without accepting the candidate", async () => {
    const model = buildModel({
      variableBounds: [
        { lower: 0, upper: 5 },
        { lower: 0, upper: 5 },
      ],
    });
    const result = await solveFormulationModel(
      model,
      {},
      fakeBackend(() => optimal([999, 0], 0)),
    );

    expect(result.outcome).toBe("verificationFailed");
    expect(result.accepted).toBeNull();
    expect(result.candidate).not.toBeNull();
    expect(result.diagnostics[0]!.fieldPath).toContain("upperBound");
    expect(result.diagnostics[0]!.variableId).toBe("feedQty:item-a");
  });

  it("rejects a constraint violation without accepting the candidate", async () => {
    const model = buildModel({
      cpRequirement: { ...CP_REQUIREMENT, value: 2000 },
    });
    const result = await solveFormulationModel(
      model,
      {},
      fakeBackend(() => optimal([8, 0], 0)),
    );

    expect(result.outcome).toBe("verificationFailed");
    expect(result.accepted).toBeNull();
    expect(result.candidate).not.toBeNull();
    expect(result.diagnostics[0]!.fieldPath).toContain("lowerBound");
    expect(result.diagnostics[0]!.constraintId).toBe("cp-daily-total");
  });

  it("rejects a malformed optimal primal without fabricating a candidate", async () => {
    const result = await solveFormulationModel(
      buildModel(),
      {},
      fakeBackend(() => optimal([8], 0)),
    );

    expect(result.outcome).toBe("malformedResult");
    expect(result.failureStage).toBe("result");
    expect(result.accepted).toBeNull();
    expect(result.candidate).toBeNull();
    expect(result.diagnostics[0]!.code).toBe("SOLVER_RESULT_MALFORMED");
  });

  it("rejects a non-finite optimal primal", async () => {
    const result = await solveFormulationModel(
      buildModel(),
      {},
      fakeBackend(() => optimal([8, Number.NaN], 0)),
    );

    expect(result.outcome).toBe("malformedResult");
    expect(result.accepted).toBeNull();
    expect(result.candidate).toBeNull();
  });

  it("maps a backend-proven infeasible result without a candidate", async () => {
    const result = await solveFormulationModel(
      buildModel(),
      {},
      fakeBackend(() => ({
        status: "infeasible",
        objectiveValue: null,
        primalAvailable: false,
        tolerances: TOLERANCES,
      })),
    );

    expect(result.outcome).toBe("infeasible");
    expect(result.failureStage).toBeNull();
    expect(result.accepted).toBeNull();
    expect(result.candidate).toBeNull();
    expect(result.model).not.toBeNull();
    expect(result.validation).not.toBeNull();
  });

  it("maps limit-reached statuses to candidates but never accepted solutions", async () => {
    const result = await solveFormulationModel(
      buildModel(),
      {},
      fakeBackend(() =>
        optimal([8, 0], 0, { status: "timeLimit", backendVersion: "fake-2" }),
      ),
    );

    expect(result.outcome).toBe("limitReached");
    expect(result.failureStage).toBeNull();
    expect(result.accepted).toBeNull();
    expect(result.candidate).not.toBeNull();
    expect(result.candidate!.variableValues).toEqual({
      "feedQty:item-a": 8,
      "feedQty:item-b": 0,
    });
    expect(result.backend!.version).toBe("fake-2");
  });

  it("maps infeasibleOrUnbounded and interrupted statuses with candidate-only results", async () => {
    const ambiguous = await solveFormulationModel(
      buildModel(),
      {},
      fakeBackend(() =>
        optimal([8, 0], 0, { status: "infeasibleOrUnbounded" }),
      ),
    );
    expect(ambiguous.outcome).toBe("infeasibleOrUnbounded");
    expect(ambiguous.accepted).toBeNull();
    expect(ambiguous.candidate).not.toBeNull();

    const interrupted = await solveFormulationModel(
      buildModel(),
      {},
      fakeBackend(() => optimal([8, 0], 0, { status: "interrupted" })),
    );
    expect(interrupted.outcome).toBe("interrupted");
    expect(interrupted.accepted).toBeNull();
    expect(interrupted.candidate).not.toBeNull();
  });

  it("maps unbounded results with a candidate but never accepts it", async () => {
    const result = await solveFormulationModel(
      buildModel(),
      {},
      fakeBackend(() => optimal([8, 0], 0, { status: "unbounded" })),
    );

    expect(result.outcome).toBe("unbounded");
    expect(result.accepted).toBeNull();
    expect(result.candidate).not.toBeNull();
  });

  it("handles an unknown backend status with a candidate but no acceptance", async () => {
    const result = await solveFormulationModel(
      buildModel(),
      {},
      fakeBackend(() => optimal([8, 0], 0, { status: "unknown" })),
    );

    expect(result.outcome).toBe("unknown");
    expect(result.accepted).toBeNull();
    expect(result.candidate).not.toBeNull();
  });

  it("rejects a malformed nonSet backend status", async () => {
    const result = await solveFormulationModel(
      buildModel(),
      {},
      fakeBackend(() => ({
        status: "notSet",
        objectiveValue: null,
        primalAvailable: false,
        tolerances: TOLERANCES,
      })),
    );

    expect(result.outcome).toBe("malformedResult");
    expect(result.accepted).toBeNull();
    expect(result.candidate).toBeNull();
    expect(result.diagnostics[0]!.code).toBe("SOLVER_RESULT_MALFORMED");
  });

  it("does not call the backend for a proven-infeasible model", async () => {
    const model = buildModel({
      cpRequirement: { ...CP_REQUIREMENT, value: 500 },
      dfiUpper: 2,
    });
    const calls: FakeCall[] = [];
    const result = await solveFormulationModel(
      model,
      {},
      fakeBackend(() => {
        throw new Error("backend must not run");
      }, calls),
    );

    expect(calls).toHaveLength(0);
    expect(result.ok).toBe(false);
    expect(result.outcome).toBe("infeasible");
    expect(result.failureStage).toBeNull();
    expect(result.accepted).toBeNull();
    expect(result.candidate).toBeNull();
    expect(result.model).toBeNull();
    expect(result.validation).not.toBeNull();
    expect(result.validation!.ok).toBe(false);
    expect(
      result.diagnostics.some(
        (diagnostic) => diagnostic.code === "MODEL_INFEASIBLE_PROVEN",
      ),
    ).toBe(true);
  });

  it("does not call the backend for an invalid model", async () => {
    const model = buildModel();
    const invalid = {
      ...structuredClone(model),
      variables: [],
    } as unknown as FormulationModel;
    const calls: FakeCall[] = [];
    const result = await solveFormulationModel(
      invalid,
      {},
      fakeBackend(() => {
        throw new Error("backend must not run");
      }, calls),
    );

    expect(calls).toHaveLength(0);
    expect(result.outcome).toBe("gateFailed");
    expect(result.failureStage).toBe("gate");
    expect(result.accepted).toBeNull();
    expect(result.candidate).toBeNull();
    expect(result.model).toBeNull();
  });

  it("rejects invalid execution options before calling the backend", async () => {
    const calls: FakeCall[] = [];
    const result = await solveFormulationModel(
      buildModel(),
      { timeLimitSeconds: 0 },
      fakeBackend(() => {
        throw new Error("backend must not run");
      }, calls),
    );

    expect(calls).toHaveLength(0);
    expect(result.outcome).toBe("error");
    expect(result.failureStage).toBe("options");
    expect(result.diagnostics[0]!.code).toBe("SOLVER_INVALID_OPTIONS");
    expect(result.options.timeLimitSeconds).toBeNull();
  });

  it("passes an explicit time limit to the backend and preserves it in the result", async () => {
    const calls: FakeCall[] = [];
    const result = await solveFormulationModel(
      buildModel(),
      { timeLimitSeconds: 2.5 },
      fakeBackend(() => optimal([8, 0], 0), calls),
    );

    expect(calls).toHaveLength(1);
    expect(calls[0]!.options.timeLimitSeconds).toBe(2.5);
    expect(result.options.timeLimitSeconds).toBe(2.5);
    expect(result.outcome).toBe("optimal");
  });

  it("returns a backend-unavailable result when the backend throws", async () => {
    const model = buildModel();
    const result = await solveFormulationModel(
      model,
      {},
      fakeBackend(() => {
        throw new Error("boom");
      }),
    );

    expect(result.outcome).toBe("backendUnavailable");
    expect(result.failureStage).toBe("backend");
    expect(result.accepted).toBeNull();
    expect(result.candidate).toBeNull();
    expect(result.model).not.toBeNull();
    expect(result.validation).not.toBeNull();
    expect(result.diagnostics[0]!.code).toBe("SOLVER_BACKEND_UNAVAILABLE");
  });

  it("snapshots the validated model without mutating or freezing the original", async () => {
    const original = cloneModel(buildModel());
    const before = cloneModel(original);
    const result = await solveFormulationModel(
      original,
      {},
      fakeBackend(() => optimal([8, 0], 0)),
    );

    expect(Object.isFrozen(original)).toBe(false);
    expect(original).toEqual(before);
    expect(result.model).not.toBe(original);
    expect(result.model).toEqual(before);
    expect(Object.isFrozen(result.model)).toBe(true);
  });

  it("returns a deeply frozen result with no extra solver metadata in the model", async () => {
    const model = buildModel();
    const result = await solveFormulationModel(
      model,
      {},
      fakeBackend(() => optimal([8, 0], 0)),
    );

    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.accepted)).toBe(true);
    expect(Object.isFrozen(result.accepted!.verification)).toBe(true);
    expect("solver" in model).toBe(false);
    expect("solver" in result.model!).toBe(false);
    expect(validateFormulationModel(model).model).toBe(model);
  });
});
