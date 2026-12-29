export type SolveStatus =
  | 'optimal'
  | 'feasible'
  | 'infeasible'
  | 'unbounded'
  | 'infeasible_or_unbounded'
  | 'time_limit'
  | 'error'
  | 'unknown';
export interface SolveResult {
  status: SolveStatus;
  objectiveValue?: number;
  values: Record<string, number>;
  diagnostics?: string[];
}
//# sourceMappingURL=result.d.ts.map
