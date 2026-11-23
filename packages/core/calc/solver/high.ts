interface HighsColumnResult {
  Name?: string;
  Primal: number;
  Status?: string;
}

interface HighsSolveResult {
  Status: string; // "Optimal" | "Infeasible" | "Unbounded" | ...
  ObjectiveValue?: number;
  Columns: Record<string, HighsColumnResult>;
  Rows?: unknown[];
}

interface HighsInstance {
  solve: (
    lpModel: string,
    options?: Record<string, unknown>,
  ) => HighsSolveResult;
}

import { createRequire } from "node:module";

// highs-js's default export is an async factory: () => Promise<HighsInstance>
type HighsFactory = (
  options?: Record<string, unknown>,
) => Promise<HighsInstance>;

// ESM-safe require for the CJS-only `highs` package (core is `"type": "module"`).
const require = createRequire(import.meta.url);
// eslint-disable-next-line @typescript-eslint/no-var-requires
const highsFactory = require("highs") as HighsFactory;

let highsSingleton: Promise<HighsInstance> | null = null;

/** HiGHS/WASM init is async and non-trivial — do it once, cache the instance. */
export function getHighs(): Promise<HighsInstance> {
  if (!highsSingleton) {
    highsSingleton = highsFactory();
  }
  return highsSingleton;
}
