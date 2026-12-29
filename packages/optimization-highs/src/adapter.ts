import { createRequire } from 'node:module';
import type { SolverAdapter, SolveOptions, OptimizationModel } from '@vetwo/optimization-core';
import { validateModel } from '@vetwo/optimization-core';
import { toLp } from './translator.js';
import { normalizeStatus } from './normalize.js';

type HighsInstance = { solve: (lp: string, opts?: any) => any };

const require = createRequire(import.meta.url);
let singleton: Promise<HighsInstance> | null = null;
function getHighs(): Promise<HighsInstance> {
  if (!singleton) singleton = (require('highs') as any)();
  return singleton!;
}

let mutex: Promise<void> = Promise.resolve();
function withMutex<T>(fn: () => Promise<T>): Promise<T> {
  const p = mutex.then(fn);
  mutex = p.then(
    () => {},
    () => {}
  );
  return p;
}

export class HighsAdapter implements SolverAdapter {
  id = 'highs';
  version = '1.16.1';
  capabilities = { lp: true, mip: true, qp: false };
  async init(): Promise<void> {
    await getHighs();
  }
  async solve(model: OptimizationModel, options?: SolveOptions): Promise<any> {
    validateModel(model);
    return withMutex(async () => {
      const highs = await getHighs();
      const lp = toLp(model);
      const res = highs.solve(lp, options?.timeLimit ? { time_limit: options.timeLimit } : {});
      const status = normalizeStatus(res.Status);
      const values: Record<string, number> = {};
      for (const [k, v] of Object.entries(res.Columns ?? {})) values[k] = (v as any).Primal;
      return { status, objectiveValue: res.ObjectiveValue, values };
    });
  }
  async createSession(model: OptimizationModel): Promise<any> {
    validateModel(model);
    const self = this;
    let disposed = false;
    return {
      async solve(options?: SolveOptions) {
        if (disposed) throw new Error('session disposed');
        return self.solve(model, options);
      },
      async dispose() {
        disposed = true;
      },
    };
  }
  async dispose(): Promise<void> {}
}

export function createHighsAdapter(): HighsAdapter {
  return new HighsAdapter();
}
