import type { SolveStatus } from "@vetwo/optimization-core";

export function normalizeStatus(s: string): SolveStatus {
  const l = s.toLowerCase();
  if (l.includes("optimal")) return "optimal";
  if (l.includes("infeasible") && l.includes("unbounded")) return "infeasible_or_unbounded";
  if (l.includes("infeasible")) return "infeasible";
  if (l.includes("unbounded")) return "unbounded";
  if (l.includes("time")) return "time_limit";
  return "unknown";
}
