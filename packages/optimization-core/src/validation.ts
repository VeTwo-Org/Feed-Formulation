import type { OptimizationModel } from './model.js';
import { InvalidModelError } from './errors.js';

export function validateModel(m: OptimizationModel): void {
  const ids = new Set<string>();
  for (const v of m.variables) {
    if (ids.has(v.id)) throw new InvalidModelError('duplicate variable id ' + v.id);
    ids.add(v.id);
  }
  const cids = new Set<string>();
  for (const c of m.constraints) {
    if (cids.has(c.id)) throw new InvalidModelError('duplicate constraint id ' + c.id);
    cids.add(c.id);
  }
  for (const v of m.variables) {
    if (v.lowerBound !== undefined && v.upperBound !== undefined && v.lowerBound > v.upperBound)
      throw new InvalidModelError('bounds ordering ' + v.id);
  }
  for (const t of m.objective.terms) {
    if (!ids.has(t.variableId))
      throw new InvalidModelError('unknown var in objective ' + t.variableId);
    if (!Number.isFinite(t.coefficient)) throw new InvalidModelError('non-finite coeff');
  }
  for (const c of m.constraints) {
    for (const t of c.terms) {
      if (!ids.has(t.variableId))
        throw new InvalidModelError('unknown var in constraint ' + t.variableId);
      if (!Number.isFinite(t.coefficient)) throw new InvalidModelError('non-finite coeff');
    }
  }
}
