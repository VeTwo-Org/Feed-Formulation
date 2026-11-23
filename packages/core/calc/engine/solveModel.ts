import { getHighs } from "../solver/high";

export interface SolverResult {
  Status: string;
  ObjectiveValue?: number;
  Columns: Record<
    string,
    {
      Primal: number;
      Name?: string;
      Status?: string;
    }
  >;
}

/**
 * Executes HiGHS on the generated LP model.
 *
 * Throws a detailed error if no optimal solution exists.
 */
export async function solveModel(lpModel: string): Promise<SolverResult> {
  const highs = await getHighs();

  const solution = highs.solve(lpModel, {});

  if (!/optimal/i.test(solution.Status)) {
    throw new Error(
      `HiGHS could not find an optimal ration (status: "${solution.Status}"). ` +
        "This usually means the requested nutrients cannot be satisfied with " +
        "the supplied feeds and constraints.\n\n" +
        `LP Model:\n${lpModel}`,
    );
  }

  return solution;
}
