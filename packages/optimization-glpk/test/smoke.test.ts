import { describe, it, expect } from 'vitest';
import { GlpkAdapter } from '../src/adapter.js';

describe('glpk smoke', () => {
  it('solves simple LP', async () => {
    const a = new GlpkAdapter();
    await a.init();
    const m = {
      variables: [{ id: 'x', type: 'continuous' as const, lowerBound: 0 }],
      objective: { sense: 'min' as const, terms: [{ variableId: 'x', coefficient: 1 }] },
      constraints: [
        { id: 'c', terms: [{ variableId: 'x', coefficient: 1 }], lowerBound: 2, upperBound: 2 },
      ],
    };
    const r = await a.solve(m as any);
    expect(r.status).toBe('optimal');
    expect(r.values.x).toBeCloseTo(2);
    await a.dispose();
  }, 30000);
});
