import { HighsAdapter } from '@vetwo/optimization-highs';
import { GlpkAdapter } from '@vetwo/optimization-glpk';

export async function runBench() {
  const model = {
    variables: [{ id: 'x', type: 'continuous' as const, lowerBound: 0 }],
    objective: { sense: 'min' as const, terms: [{ variableId: 'x', coefficient: 1 }] },
    constraints: [
      { id: 'c', terms: [{ variableId: 'x', coefficient: 1 }], lowerBound: 2, upperBound: 2 },
    ],
  };
  for (const [name, Adapter] of [
    ['highs', HighsAdapter],
    ['glpk', GlpkAdapter],
  ] as const) {
    const a: any = new Adapter();
    await a.init();
    const t0 = performance.now();
    const r = await a.solve(model as any);
    const t1 = performance.now();
    console.log(name, r.status, r.values.x, (t1 - t0).toFixed(3) + 'ms');
    await a.dispose();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) runBench();
