//==========================================================================================//
//  Formulation Domain — Phase 13 HiGHS Backend                                           //
//  Persistent-model adapter with explicit lifecycle and neutral status mapping.         //
//  No legacy solver path, no retained native pointers, and no silent status mapping.    //
//==========================================================================================//

import highs from "highs";
import type { ModelData } from "highs";
import type {
  BackendTolerances,
  SolverBackend,
  SolverBackendResult,
  SolverBackendStatus,
  SolverInput,
} from "./types";

type HighsRuntime = Awaited<ReturnType<typeof highs>>;

let highsPromise: Promise<HighsRuntime> | null = null;
let highsVersion = "unknown";

function getHighs(): Promise<HighsRuntime> {
  if (highsPromise === null) {
    highsPromise = highs()
      .then((runtime) => {
        highsVersion = runtime.version.string;
        return runtime;
      })
      .catch((error: unknown) => {
        highsPromise = null;
        throw error;
      });
  }
  return highsPromise;
}

function mapBackendStatus(
  statusCode: number,
  runtime: HighsRuntime,
): SolverBackendStatus {
  const status = runtime.constants.modelStatus;
  switch (statusCode) {
    case status.optimal:
      return "optimal";
    case status.infeasible:
      return "infeasible";
    case status.unbounded:
      return "unbounded";
    case status.unboundedOrInfeasible:
      return "infeasibleOrUnbounded";
    case status.objectiveBound:
      return "boundReached";
    case status.objectiveTarget:
      return "targetReached";
    case status.timeLimit:
      return "timeLimit";
    case status.iterationLimit:
      return "iterationLimit";
    case status.solutionLimit:
      return "solutionCountLimit";
    case status.interrupted:
      return "interrupted";
    case status.unknown:
      return "unknown";
    case status.notSet:
      return "notSet";
    case status.empty:
      return "empty";
    case status.loadError:
      return "loadError";
    case status.modelError:
      return "modelError";
    case status.presolveError:
      return "presolveError";
    case status.solveError:
      return "solveError";
    case status.postsolveError:
      return "postsolveError";
    default:
      return "unknown";
  }
}

function mayHavePrimal(status: SolverBackendStatus): boolean {
  return !(
    status === "infeasible" ||
    status === "notSet" ||
    status === "empty" ||
    status === "loadError" ||
    status === "modelError" ||
    status === "presolveError" ||
    status === "solveError" ||
    status === "postsolveError" ||
    status === "error"
  );
}

function toHiGhsModelData(
  input: SolverInput,
  runtime: HighsRuntime,
): ModelData {
  const numCols = input.variables.length;
  const numRows = input.constraints.length;

  const colCost = new Float64Array(numCols);
  const colLower = new Float64Array(numCols);
  const colUpper = new Float64Array(numCols);
  const rowLower = new Float64Array(numRows);
  const rowUpper = new Float64Array(numRows);
  const colNames = input.variables.map((variable) => variable.variableId);
  const rowNames = input.constraints.map(
    (constraint) => constraint.constraintId,
  );

  for (let index = 0; index < numCols; index += 1) {
    const variable = input.variables[index]!;
    colLower[index] = variable.lowerBound;
    colUpper[index] =
      variable.upperBound === null ? runtime.infinity : variable.upperBound;
  }

  for (let index = 0; index < numRows; index += 1) {
    const constraint = input.constraints[index]!;
    rowLower[index] =
      constraint.lowerBound === null
        ? -runtime.infinity
        : constraint.lowerBound;
    rowUpper[index] =
      constraint.upperBound === null ? runtime.infinity : constraint.upperBound;
  }

  for (const term of input.objective.terms) {
    colCost[term.variableIndex] = term.coefficient;
  }

  const columns: Array<Array<{ row: number; value: number }>> = Array.from(
    { length: numCols },
    () => [],
  );
  input.constraints.forEach((constraint, row) => {
    for (const term of constraint.terms) {
      if (term.coefficient !== 0) {
        columns[term.variableIndex]!.push({ row, value: term.coefficient });
      }
    }
  });

  const starts = new Int32Array(numCols + 1);
  const indices: number[] = [];
  const values: number[] = [];
  for (let column = 0; column < numCols; column += 1) {
    starts[column] = indices.length;
    const entries = columns[column]!;
    entries.sort((left, right) => left.row - right.row);
    for (const entry of entries) {
      indices.push(entry.row);
      values.push(entry.value);
    }
    starts[column + 1] = indices.length;
  }

  return {
    numCols,
    numRows,
    colCost,
    colLower,
    colUpper,
    rowLower,
    rowUpper,
    matrix: {
      format: "csc",
      numRows,
      numCols,
      starts,
      indices: Int32Array.from(indices),
      values: Float64Array.from(values),
    },
    colNames,
    rowNames,
    sense:
      input.objective.direction === "minimize"
        ? runtime.constants.objectiveSense.minimize
        : runtime.constants.objectiveSense.maximize,
  };
}

export const highsBackend: SolverBackend = {
  id: "highs",
  get version() {
    return highsVersion;
  },
  async solve(
    input: SolverInput,
    options: { readonly timeLimitSeconds?: number },
  ): Promise<SolverBackendResult> {
    const runtime = await getHighs();
    let status: SolverBackendStatus = "unknown";
    let objectiveValue: number | null = null;
    let variableValues: number[] | undefined;
    let primalAvailable = false;
    let tolerances: BackendTolerances | null = null;
    let message: string | undefined;

    try {
      const data = toHiGhsModelData(input, runtime);
      runtime.withModel(data, (model) => {
        if (options.timeLimitSeconds !== undefined) {
          model.options.set("time_limit", options.timeLimitSeconds);
        }
        model.run();

        tolerances = {
          primalFeasibility: Number(
            model.options.get("primal_feasibility_tolerance"),
          ),
          dualFeasibility: Number(
            model.options.get("dual_feasibility_tolerance"),
          ),
        };

        const statusCode = model.getModelStatus();
        status = mapBackendStatus(statusCode, runtime);

        if (status === "optimal") {
          try {
            const solution = model.getSolution();
            variableValues = Array.from(solution.colValue);
            objectiveValue = model.getObjectiveValue();
            primalAvailable = true;
          } catch (error) {
            primalAvailable = false;
            message = error instanceof Error ? error.message : String(error);
          }
        } else if (mayHavePrimal(status)) {
          try {
            const solution = model.getSolution();
            variableValues = Array.from(solution.colValue);
            objectiveValue = model.getObjectiveValue();
            primalAvailable = true;
          } catch {
            primalAvailable = false;
          }
        }
      });
    } catch (error) {
      return {
        status: "error",
        objectiveValue: null,
        primalAvailable: false,
        tolerances: {
          primalFeasibility: Number.NaN,
          dualFeasibility: Number.NaN,
        },
        backendVersion: highsVersion,
        message: error instanceof Error ? error.message : String(error),
      };
    }

    if (tolerances === null) {
      return {
        status: "error",
        objectiveValue: null,
        primalAvailable: false,
        tolerances: {
          primalFeasibility: Number.NaN,
          dualFeasibility: Number.NaN,
        },
        backendVersion: highsVersion,
        message: "HiGHS tolerances were not available.",
      };
    }

    return {
      status,
      objectiveValue,
      variableValues,
      primalAvailable,
      tolerances,
      backendVersion: highsVersion,
      message,
    };
  },
};

export { toHiGhsModelData };
