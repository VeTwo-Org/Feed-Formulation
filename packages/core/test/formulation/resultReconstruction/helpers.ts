//==========================================================================================//
//  Formulation Domain — Phase 14 Result Reconstruction Test Helpers                        //
//  Clearly labeled test-only fixtures; no production calculation shortcuts.               //
//==========================================================================================//

import {
  solveFormulationModel,
  type SolverBackend,
  type SolverBackendResult,
  type SolverResult,
} from "../../../calc/formulation";
import type { FormulationModel } from "../../../calc/formulation/model/types";
import type { NumericalVerificationPolicy } from "../../../calc/formulation/resultReconstruction/types";

export const TEST_POLICY: NumericalVerificationPolicy = {
  id: "phase-14-test-policy",
  source: "test-only explicit numerical policy (not a production policy)",
  variableTolerance: 1e-9,
  constraintTolerance: 1e-9,
  objectiveTolerance: 1e-9,
};

export const SOLVER_TOLERANCES = {
  primalFeasibility: 1e-7,
  dualFeasibility: 1e-7,
} as const;

interface FakeCall {
  readonly input: unknown;
  readonly options: unknown;
}

export function fakeBackend(
  handler: (
    input: unknown,
    options: unknown,
  ) => SolverBackendResult | Promise<SolverBackendResult>,
  calls: FakeCall[] = [],
): SolverBackend {
  return {
    id: "phase-14-test-backend",
    version: "test",
    async solve(input, options) {
      calls.push({ input, options });
      return handler(input, options);
    },
  };
}

export async function solveFake(
  model: FormulationModel,
  values: readonly number[],
  objectiveValue: number,
  overrides: Partial<SolverBackendResult> = {},
  calls?: FakeCall[],
): Promise<SolverResult> {
  if (values.length !== model.variables.length) {
    throw new Error(
      `expected ${model.variables.length} values, received ${values.length}`,
    );
  }
  return solveFormulationModel(
    model,
    {},
    fakeBackend(
      () => ({
        status: "optimal",
        variableValues: [...values],
        objectiveValue,
        primalAvailable: true,
        tolerances: SOLVER_TOLERANCES,
        backendVersion: "fake-1",
        ...overrides,
      }),
      calls,
    ),
  );
}

export async function solveInfeasible(
  model: FormulationModel,
  calls?: FakeCall[],
): Promise<SolverResult> {
  return solveFormulationModel(
    model,
    {},
    fakeBackend(
      () => ({
        status: "infeasible",
        objectiveValue: null,
        primalAvailable: false,
        tolerances: SOLVER_TOLERANCES,
        backendVersion: "fake-1",
      }),
      calls,
    ),
  );
}

export function cloneResult(result: SolverResult): SolverResult {
  return structuredClone(result);
}
