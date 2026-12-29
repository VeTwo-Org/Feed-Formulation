import { describe, it, expect } from 'vitest';
import { validateModel } from '../src/validation.js';

describe('core smoke', () => {
  it('validates invalid model', () => {
    expect(() =>
      validateModel({
        variables: [{ id: 'x' }, { id: 'x' }],
        objective: { sense: 'min', terms: [] },
        constraints: [],
      } as any)
    ).toThrow();
  });
});
