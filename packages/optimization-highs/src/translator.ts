import type { OptimizationModel } from '@vetwo/optimization-core';

export function toLp(model: OptimizationModel): string {
  const lines: string[] = [];
  lines.push(
    'Minimize' === 'Minimize' ? (model.objective.sense === 'min' ? 'Minimize' : 'Maximize') : ''
  );
  const objTerms = model.objective.terms
    .map((t: any) => `${t.coefficient} ${t.variableId}`)
    .join(' + ');
  lines.push(`obj: ${objTerms}`);
  lines.push('Subject To');
  for (const c of model.constraints) {
    const lhs = c.terms.map((t: any) => `${t.coefficient} ${t.variableId}`).join(' + ');
    if (c.lowerBound !== undefined && c.upperBound !== undefined && c.lowerBound === c.upperBound) {
      lines.push(`${c.id}: ${lhs} = ${c.lowerBound}`);
    } else {
      if (c.lowerBound !== undefined) lines.push(`${c.id}_lb: ${lhs} >= ${c.lowerBound}`);
      if (c.upperBound !== undefined) lines.push(`${c.id}_ub: ${lhs} <= ${c.upperBound}`);
    }
  }
  lines.push('Bounds');
  for (const v of model.variables) {
    const lb = v.lowerBound === undefined ? '-inf' : v.lowerBound;
    const ub = v.upperBound === undefined ? 'inf' : v.upperBound;
    lines.push(`${lb} <= ${v.id} <= ${ub}`);
  }
  const ints = model.variables
    .filter((v: any) => v.type === 'integer' || v.type === 'binary')
    .map((v: any) => v.id);
  if (ints.length) {
    lines.push('Integer');
    ints.forEach((i) => lines.push(i));
  }
  lines.push('End');
  return lines.join('\n');
}
