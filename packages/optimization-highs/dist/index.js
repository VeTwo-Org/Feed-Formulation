// src/adapter.ts
import { createRequire } from 'module';
import { validateModel } from '@vetwo/optimization-core';

// src/translator.ts
function toLp(model) {
  const lines = [];
  lines.push(true ? (model.objective.sense === 'min' ? 'Minimize' : 'Maximize') : '');
  const objTerms = model.objective.terms.map((t) => `${t.coefficient} ${t.variableId}`).join(' + ');
  lines.push(`obj: ${objTerms}`);
  lines.push('Subject To');
  for (const c of model.constraints) {
    const lhs = c.terms.map((t) => `${t.coefficient} ${t.variableId}`).join(' + ');
    if (c.lowerBound !== void 0 && c.upperBound !== void 0 && c.lowerBound === c.upperBound) {
      lines.push(`${c.id}: ${lhs} = ${c.lowerBound}`);
    } else {
      if (c.lowerBound !== void 0) lines.push(`${c.id}_lb: ${lhs} >= ${c.lowerBound}`);
      if (c.upperBound !== void 0) lines.push(`${c.id}_ub: ${lhs} <= ${c.upperBound}`);
    }
  }
  lines.push('Bounds');
  for (const v of model.variables) {
    const lb = v.lowerBound === void 0 ? '-inf' : v.lowerBound;
    const ub = v.upperBound === void 0 ? 'inf' : v.upperBound;
    lines.push(`${lb} <= ${v.id} <= ${ub}`);
  }
  const ints = model.variables
    .filter((v) => v.type === 'integer' || v.type === 'binary')
    .map((v) => v.id);
  if (ints.length) {
    lines.push('Integer');
    ints.forEach((i) => lines.push(i));
  }
  lines.push('End');
  return lines.join('\n');
}

// src/normalize.ts
function normalizeStatus(s) {
  const l = s.toLowerCase();
  if (l.includes('optimal')) return 'optimal';
  if (l.includes('infeasible') && l.includes('unbounded')) return 'infeasible_or_unbounded';
  if (l.includes('infeasible')) return 'infeasible';
  if (l.includes('unbounded')) return 'unbounded';
  if (l.includes('time')) return 'time_limit';
  return 'unknown';
}

// src/adapter.ts
var require2 = createRequire(import.meta.url);
var singleton = null;
function getHighs() {
  if (!singleton) singleton = require2('highs')();
  return singleton;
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
var HighsAdapter = class {
  id = 'highs';
  version = '1.16.1';
  capabilities = { lp: true, mip: true, qp: false };
  async init() {
    await getHighs();
  }
  async solve(model, options) {
    validateModel(model);
    return withMutex(async () => {
      const highs = await getHighs();
      const lp = toLp(model);
      const res = highs.solve(lp, options?.timeLimit ? { time_limit: options.timeLimit } : {});
      const status = normalizeStatus(res.Status);
      const values = {};
      for (const [k, v] of Object.entries(res.Columns ?? {})) values[k] = v.Primal;
      return { status, objectiveValue: res.ObjectiveValue, values };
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
function createHighsAdapter() {
  return new HighsAdapter();
}
export { HighsAdapter, createHighsAdapter, normalizeStatus, toLp };
//# sourceMappingURL=index.js.map
