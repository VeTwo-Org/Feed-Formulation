//==========================================================================================//
//  Horse Input — Unit Tests                                                                //
//  Pure, client-side tests for the horse form payload builder and field validator.         //
//  No React DOM, solver, or server-only datasets are imported.                             //
//==========================================================================================//

import { describe, expect, it } from 'vitest';

import {
  getStatusOptions,
  getStatusLabel,
  type AnimalStatusOption,
} from '@vetwo/feed-core/animal-status';
import { buildEngineParameters, type ValidateInputsInput, validateInputs } from './validation';

//==========================================================================================//
//  Fixtures                                                                                //
//==========================================================================================//

function adultAverageInput(overrides: Partial<ValidateInputsInput> = {}): ValidateInputsInput {
  return {
    statusId: 'adult_average',
    weightKg: '500',
    season: 'summer',
    rawParameters: {
      ageInMonths: '60',
      productionCategory: 'maintained',
      maintenanceLevel: 'average',
    },
    requiredFields: ['ageInMonths', 'productionCategory', 'maintenanceLevel'],
    optionalFields: [],
    bounds: {
      ageInMonths: { min: 0 },
    },
    draftFeeds: [{ feedId: 'alfalfa_hay_early_bloom' }],
    ...overrides,
  };
}

//==========================================================================================//
//  Catalog                                                                                 //
//==========================================================================================//

describe('Horse status catalog', () => {
  it('exposes every canonical horse status exactly once', () => {
    const options = getStatusOptions('horse');
    const ids = options.map((o) => o.value);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThan(0);
  });

  it('maps each canonical ID to a non-empty display label', () => {
    const options = getStatusOptions('horse');
    for (const opt of options) {
      expect(typeof opt.label).toBe('string');
      expect(opt.label.trim().length).toBeGreaterThan(0);
      expect(getStatusLabel('horse', opt.value)).toBe(opt.label);
    }
  });

  it('includes adult_average and pregnant/lactating stage-dependent statuses', () => {
    const options = getStatusOptions('horse');
    const ids = new Set(options.map((o) => o.value));
    expect(ids.has('adult_average')).toBe(true);
    expect(ids.has('pregnant_5m')).toBe(true);
    expect(ids.has('lactating_3m')).toBe(true);
    expect(ids.has('working_heavy')).toBe(true);
    expect(ids.has('growing_18m_light')).toBe(true);
  });

  it('uses canonical IDs as values, never display labels', () => {
    const options = getStatusOptions('horse') as AnimalStatusOption[];
    for (const opt of options) {
      expect(opt.value).not.toBe(opt.label);
      expect(opt.value.includes(' ')).toBe(false);
    }
  });
});

//==========================================================================================//
//  Payload builder                                                                         //
//==========================================================================================//

describe('buildEngineParameters', () => {
  it('parses numeric values and omits empty strings (never coerces to zero)', () => {
    expect(buildEngineParameters({ ageInMonths: '60' })).toEqual({ ageInMonths: 60 });
    expect(buildEngineParameters({ ageInMonths: '' })).toEqual({});
    expect(buildEngineParameters({})).toEqual({});
  });

  it('parses booleans from true/false strings', () => {
    expect(buildEngineParameters({ isBreeding: 'true' })).toEqual({ isBreeding: true });
    expect(buildEngineParameters({ isBreeding: 'false' })).toEqual({ isBreeding: false });
  });

  it('passes enum strings through unchanged', () => {
    expect(buildEngineParameters({ productionCategory: 'maintained' })).toEqual({
      productionCategory: 'maintained',
    });
  });

  it('does not invent defaults for omitted fields', () => {
    expect(buildEngineParameters({ workIntensity: '' })).toEqual({});
    expect(Object.keys(buildEngineParameters({}))).toEqual([]);
  });
});

//==========================================================================================//
//  Validation                                                                              //
//==========================================================================================//

describe('validateInputs', () => {
  it('accepts a valid adult_average input with no errors', () => {
    const errors = validateInputs(adultAverageInput());
    expect(errors).toEqual([]);
  });

  it('reports a missing status', () => {
    const errors = validateInputs(adultAverageInput({ statusId: '' }));
    expect(errors.some((e) => e.field === 'statusId')).toBe(true);
  });

  it('reports a missing body weight', () => {
    const errors = validateInputs(adultAverageInput({ weightKg: '' }));
    expect(errors.some((e) => e.field === 'weightKg')).toBe(true);
  });

  it('rejects zero and negative body weight', () => {
    expect(
      validateInputs(adultAverageInput({ weightKg: '0' })).some((e) => e.field === 'weightKg')
    ).toBe(true);
    expect(
      validateInputs(adultAverageInput({ weightKg: '-50' })).some((e) => e.field === 'weightKg')
    ).toBe(true);
  });

  it('rejects non-finite body weight', () => {
    expect(
      validateInputs(adultAverageInput({ weightKg: 'abc' })).some((e) => e.field === 'weightKg')
    ).toBe(true);
  });

  it('rejects an invalid season', () => {
    const errors = validateInputs(adultAverageInput({ season: 'spring' }));
    expect(errors.some((e) => e.field === 'season')).toBe(true);
  });

  it('rejects a missing required parameter for the status', () => {
    const errors = validateInputs(
      adultAverageInput({
        rawParameters: { productionCategory: 'maintained', maintenanceLevel: 'average' },
      })
    );
    expect(errors.some((e) => e.field === 'ageInMonths')).toBe(true);
  });

  it('rejects out-of-range pregnancy month (1-11)', () => {
    const errors = validateInputs(
      adultAverageInput({
        rawParameters: { ageInMonths: '60', pregnancyMonth: '12' },
        requiredFields: ['ageInMonths', 'pregnancyMonth'],
        optionalFields: [],
        bounds: { ageInMonths: { min: 0 }, pregnancyMonth: { min: 1, max: 11 } },
      })
    );
    expect(errors.some((e) => e.field === 'pregnancyMonth')).toBe(true);
  });

  it('rejects a non-integer month field', () => {
    const errors = validateInputs(
      adultAverageInput({
        rawParameters: { ageInMonths: '60', pregnancyMonth: '1.5' },
        requiredFields: ['ageInMonths', 'pregnancyMonth'],
        optionalFields: [],
        bounds: { ageInMonths: { min: 0 }, pregnancyMonth: { min: 1, max: 11 } },
      })
    );
    expect(errors.some((e) => e.field === 'pregnancyMonth')).toBe(true);
  });

  it('rejects an invalid enum value', () => {
    const errors = validateInputs(
      adultAverageInput({
        rawParameters: { ageInMonths: '60', productionCategory: 'not_a_category' },
        requiredFields: ['ageInMonths', 'productionCategory'],
        optionalFields: [],
        bounds: { ageInMonths: { min: 0 } },
      })
    );
    expect(errors.some((e) => e.field === 'productionCategory')).toBe(true);
  });

  it('reports missing feeds when the draft is empty', () => {
    const errors = validateInputs(adultAverageInput({ draftFeeds: [] }));
    expect(errors.some((e) => e.field === 'feedIds')).toBe(true);
  });

  it('reports duplicate feed IDs', () => {
    const errors = validateInputs(
      adultAverageInput({ draftFeeds: [{ feedId: 'a' }, { feedId: 'a' }] })
    );
    expect(errors.some((e) => e.field === 'feedIds')).toBe(true);
  });

  it('clears stale required-field errors when the status no longer requires them', () => {
    const pregnant = validateInputs(
      adultAverageInput({
        statusId: 'pregnant_5m',
        rawParameters: { ageInMonths: '60' },
        requiredFields: ['ageInMonths', 'productionCategory', 'sex'],
        optionalFields: [],
        bounds: { ageInMonths: { min: 0 } },
      })
    );
    expect(pregnant.some((e) => e.field === 'pregnancyMonth')).toBe(false);

    const adult = validateInputs(
      adultAverageInput({
        statusId: 'adult_average',
        rawParameters: {
          ageInMonths: '60',
          productionCategory: 'maintained',
          maintenanceLevel: 'average',
        },
        requiredFields: ['ageInMonths', 'productionCategory', 'maintenanceLevel'],
        optionalFields: [],
        bounds: { ageInMonths: { min: 0 } },
      })
    );
    expect(adult).toEqual([]);
  });
});
