import { createRequire } from 'node:module';
import type { SolverAdapter, SolveOptions, OptimizationModel } from '@vetwo/optimization-core';
import { validateModel } from '@vetwo/optimization-core';

const require = createRequire(import.meta.url);

type GLPKInstance = any;

let singleton: Promise<GLPKInstance> | null = null;
function getGlpk(): Promise<GLPKInstance> {
  if (!singleton) {
    const factory = require('glpk.js/node').default ?? require('glpk.js/node');
    singleton = factory();
  }
  return singleton!;
}

function varBoundType(glpk: any, v: any): number {
  const lb = v.lowerBound;
  const ub = v.upperBound;
  if (lb === undefined && ub === undefined) return glpk.GLP_FR;
  if (lb !== undefined && ub === undefined) return glpk.GLP_LO;
  if (lb === undefined && ub !== undefined) return glpk.GLP_UP;
  if (lb === ub) return glpk.GLP_FX;
  return glpk.GLP_DB;
}

function constraintBoundType(glpk: any, c: any): number {
  if (c.lowerBound !== undefined && c.upperBound !== undefined) {
    return c.lowerBound === c.upperBound ? glpk.GLP_FX : glpk.GLP_DB;
  }
  if (c.lowerBound !== undefined) return glpk.GLP_LO;
  if (c.upperBound !== undefined) return glpk.GLP_UP;
  return glpk.GLP_FR;
}

function toGlpk(glpk: any, model: OptimizationModel): any {
  const lp: any = {
    name: 'model',
    objective: {
      direction: model.objective.sense === 'min' ? glpk.GLP_MIN : glpk.GLP_MAX,
      name: 'obj',
      vars: model.objective.terms.map((t) => ({ name: t.variableId, coef: t.coefficient })),
    },
    subjectTo: model.constraints.map((c) => ({
      name: c.id,
      vars: c.terms.map((t) => ({ name: t.variableId, coef: t.coefficient })),
      bnds: { type: constraintBoundType(glpk, c), lb: c.lowerBound ?? 0, ub: c.upperBound ?? 0 },
    })),
    bounds: model.variables.map((v) => ({
      name: v.id,
      type: varBoundType(glpk, v),
      lb: v.lowerBound ?? 0,
      ub: v.upperBound ?? 0,
    })),
  };
  const ints = model.variables
    .filter((v) => v.type === 'integer' || v.type === 'binary')
    .map((v) => v.id);
  if (ints.length) lp.generals = ints;
  const bins = model.variables.filter((v) => v.type === 'binary').map((v) => v.id);
  if (bins.length) lp.binaries = bins;
  return lp;
}

function normalizeStatus(glpk: any, s: number): string {
  if (s === glpk.GLP_OPT) return 'optimal';
  if (s === glpk.GLP_FEAS) return 'feasible';
  if (s === glpk.GLP_INFEAS || s === glpk.GLP_NOFEAS) return 'infeasible';
  if (s === glpk.GLP_UNBND) return 'unbounded';
  return 'unknown';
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

export class GlpkAdapter implements SolverAdapter {
  id = 'glpk';
  version = '5.0.0';
  capabilities = { lp: true, mip: true, qp: false };
  async init(): Promise<void> {
    await getGlpk();
  }
  async solve(model: OptimizationModel, options?: SolveOptions): Promise<any> {
    validateModel(model);
    return withMutex(async () => {
      const glpk = await getGlpk();
      const lp = toGlpk(glpk, model);
      const opts: any = { msglev: glpk.GLP_MSG_OFF };
      if (options?.timeLimit) opts.tmlim = options.timeLimit;
      const res = await glpk.solve(lp, opts);
      const status = normalizeStatus(glpk, res.result.status);
      const values: Record<string, number> = res.result.vars ?? {};
      return { status, objectiveValue: res.result.z, values };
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

export function createGlpkAdapter(): GlpkAdapter {
  return new GlpkAdapter();
}
