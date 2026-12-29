import { describe, it, expect } from 'vitest';
import { HighsAdapter } from '../src/adapter.js';

async function solve(m: any) {
  const a = new HighsAdapter();
  await a.init();
  const r = await a.solve(m);
  await a.dispose();
  return r;
}

function oracle(m: any, r: any) {
  if (r.status !== 'optimal' && r.status !== 'feasible') return;
  // recompute objective
  let obj = 0;
  for (const t of m.objective.terms) obj += t.coefficient * (r.values[t.variableId] ?? 0);
  // check bounds
  for (const v of m.variables) {
    const val = r.values[v.id];
    if (!Number.isFinite(val)) throw new Error('non-finite ' + v.id);
    if (v.lowerBound !== undefined && val < v.lowerBound - 1e-6)
      throw new Error('lb violated ' + v.id);
    if (v.upperBound !== undefined && val > v.upperBound + 1e-6)
      throw new Error('ub violated ' + v.id);
  }
  for (const c of m.constraints) {
    let lhs = 0;
    for (const t of c.terms) lhs += t.coefficient * (r.values[t.variableId] ?? 0);
    if (c.lowerBound !== undefined && lhs < c.lowerBound - 1e-6)
      throw new Error('constraint lb ' + c.id);
    if (c.upperBound !== undefined && lhs > c.upperBound + 1e-6)
      throw new Error('constraint ub ' + c.id);
  }
  if (r.objectiveValue !== undefined) expect(Math.abs(r.objectiveValue - obj)).toBeLessThan(1e-6);
}

describe('stress hand-verifiable', () => {
  it('ex1 min 3x+2y s.t. x+y>=4', async () => {
    const m = {
      variables: [
        { id: 'x', type: 'continuous', lowerBound: 0 },
        { id: 'y', type: 'continuous', lowerBound: 0 },
      ],
      objective: {
        sense: 'min',
        terms: [
          { variableId: 'x', coefficient: 3 },
          { variableId: 'y', coefficient: 2 },
        ],
      },
      constraints: [
        {
          id: 'c',
          terms: [
            { variableId: 'x', coefficient: 1 },
            { variableId: 'y', coefficient: 1 },
          ],
          lowerBound: 4,
        },
      ],
    };
    const r = await solve(m);
    expect(r.status).toBe('optimal');
    expect(r.objectiveValue).toBeCloseTo(8, 5);
    await oracle(m, r);
  });
  it('ex2 max 3x+2y s.t. x+y<=4', async () => {
    const m = {
      variables: [
        { id: 'x', type: 'continuous', lowerBound: 0 },
        { id: 'y', type: 'continuous', lowerBound: 0 },
      ],
      objective: {
        sense: 'max',
        terms: [
          { variableId: 'x', coefficient: 3 },
          { variableId: 'y', coefficient: 2 },
        ],
      },
      constraints: [
        {
          id: 'c',
          terms: [
            { variableId: 'x', coefficient: 1 },
            { variableId: 'y', coefficient: 1 },
          ],
          upperBound: 4,
        },
      ],
    };
    const r = await solve(m);
    expect(r.status).toBe('optimal');
    expect(r.objectiveValue).toBeCloseTo(12, 5);
    await oracle(m, r);
  });
  it('ex3 invalid bounds x>=2 and x<=1 rejected by validation', async () => {
    const m = {
      variables: [{ id: 'x', type: 'continuous', lowerBound: 2, upperBound: 1 }],
      objective: { sense: 'min', terms: [{ variableId: 'x', coefficient: 1 }] },
      constraints: [],
    };
    await expect(solve(m)).rejects.toThrow();
  });
  it('ex4 unbounded min -x x>=0', async () => {
    const m = {
      variables: [{ id: 'x', type: 'continuous', lowerBound: 0 }],
      objective: { sense: 'min', terms: [{ variableId: 'x', coefficient: -1 }] },
      constraints: [],
    };
    const r = await solve(m);
    expect(r.status).toBe('unbounded');
  });
  it('ex5 min x+y s.t. x+y>=1 multiple optima', async () => {
    const m = {
      variables: [
        { id: 'x', type: 'continuous', lowerBound: 0 },
        { id: 'y', type: 'continuous', lowerBound: 0 },
      ],
      objective: {
        sense: 'min',
        terms: [
          { variableId: 'x', coefficient: 1 },
          { variableId: 'y', coefficient: 1 },
        ],
      },
      constraints: [
        {
          id: 'c',
          terms: [
            { variableId: 'x', coefficient: 1 },
            { variableId: 'y', coefficient: 1 },
          ],
          lowerBound: 1,
        },
      ],
    };
    const r = await solve(m);
    expect(r.status).toBe('optimal');
    expect(r.objectiveValue).toBeCloseTo(1, 5);
    await oracle(m, r);
  });
});
