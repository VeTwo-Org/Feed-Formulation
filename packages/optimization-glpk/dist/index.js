// src/adapter.ts
import { createRequire } from 'module';
import { validateModel } from '@vetwo/optimization-core';
var require2 = createRequire(import.meta.url);
var singleton = null;
function getGlpk() {
  if (!singleton) {
    const factory = require2('glpk.js/node').default ?? require2('glpk.js/node');
    singleton = factory();
  }
  return singleton;
}
function varBoundType(glpk, v) {
  const lb = v.lowerBound;
  const ub = v.upperBound;
  if (lb === void 0 && ub === void 0) return glpk.GLP_FR;
  if (lb !== void 0 && ub === void 0) return glpk.GLP_LO;
  if (lb === void 0 && ub !== void 0) return glpk.GLP_UP;
  if (lb === ub) return glpk.GLP_FX;
  return glpk.GLP_DB;
}
function constraintBoundType(glpk, c) {
  if (c.lowerBound !== void 0 && c.upperBound !== void 0) {
    return c.lowerBound === c.upperBound ? glpk.GLP_FX : glpk.GLP_DB;
  }
  if (c.lowerBound !== void 0) return glpk.GLP_LO;
  if (c.upperBound !== void 0) return glpk.GLP_UP;
  return glpk.GLP_FR;
}
function toGlpk(glpk, model) {
  const lp = {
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
function normalizeStatus(glpk, s) {
  if (s === glpk.GLP_OPT) return 'optimal';
  if (s === glpk.GLP_FEAS) return 'feasible';
  if (s === glpk.GLP_INFEAS || s === glpk.GLP_NOFEAS) return 'infeasible';
  if (s === glpk.GLP_UNBND) return 'unbounded';
  return 'unknown';
}
var mutex = Promise.resolve();
function withMutex(fn) {
  const p = mutex.then(fn);
  mutex = p.then(
    () => {},
    () => {}
  );
  return p;
}
var GlpkAdapter = class {
  id = 'glpk';
  version = '5.0.0';
  capabilities = { lp: true, mip: true, qp: false };
  async init() {
    await getGlpk();
  }
  async solve(model, options) {
    validateModel(model);
    return withMutex(async () => {
      const glpk = await getGlpk();
      const lp = toGlpk(glpk, model);
      const opts = { msglev: glpk.GLP_MSG_OFF };
      if (options?.timeLimit) opts.tmlim = options.timeLimit;
      const res = await glpk.solve(lp, opts);
      const status = normalizeStatus(glpk, res.result.status);
      const values = res.result.vars ?? {};
      return { status, objectiveValue: res.result.z, values };
    });
  }
  async createSession(model) {
    validateModel(model);
    const self = this;
    let disposed = false;
    return {
      async solve(options) {
        if (disposed) throw new Error('session disposed');
        return self.solve(model, options);
      },
      async dispose() {
        disposed = true;
      },
    };
  }
  async dispose() {}
};
function createGlpkAdapter() {
  return new GlpkAdapter();
}
export { GlpkAdapter, createGlpkAdapter };
//# sourceMappingURL=index.js.map
