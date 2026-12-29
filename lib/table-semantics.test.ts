import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { FormulationTable } from '@/components/FormulationTable';

const feeds = {
  alfalfa_hay_early_bloom: {
    displayName: 'Alfalfa Hay, Early Bloom',
    type: 'roughage',
    cp: 18,
    de: 2.24,
    dm: 90.5,
  },
  oats_grain: {
    displayName: 'Oats Grain',
    type: 'energy',
    cp: 12,
    de: 3.0,
    dm: 88,
  },
  limestone: {
    displayName: 'Limestone',
    type: 'mineral',
    cp: 0,
    de: 0,
    dm: 0,
  },
} as const;

function renderTable() {
  return renderToString(createElement(FormulationTable, { speciesName: 'Horse', feeds }));
}

describe('FormulationTable — responsive semantics', () => {
  it('assigns an accessible table caption with the species name', () => {
    const html = renderTable();
    expect(html).toContain('<caption');
    expect(html).toContain('Horse feed parameters');
  });

  it('keeps column headers scoped to columns', () => {
    const html = renderTable();
    expect(html).toMatch(/scope="col"/);
  });

  it('assigns scope="row" to row header cells', () => {
    const html = renderTable();
    expect(html).toMatch(/scope="row"/);
  });

  it('wraps the table in a keyboard-scrollable labelled region', () => {
    const html = renderTable();
    expect(html).toContain('overflow-x-auto');
    expect(html).toContain('role="region"');
    expect(html).toContain('aria-label="Horse feed parameters"');
    expect(html).toContain('tabindex="0"');
  });

  it('represents every source feed row', () => {
    const html = renderTable();
    expect(html).toContain('Alfalfa Hay, Early Bloom');
    expect(html).toContain('Oats Grain');
    expect(html).toContain('Limestone');
  });
});
