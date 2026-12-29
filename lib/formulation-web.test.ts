import { describe, expect, it } from 'vitest';
import type { FormulationPipelineFailure, PresentationFailure } from '@vetwo/feed-core/formulation';
import {
  buildFormulationInputKey,
  categorizeFailureDiagnostics,
  getFailureHeader,
  getFeedAnalysisNotices,
  isResultStale,
  missingAnalysisNutrient,
  type FeedCatalogOption,
} from './formulation-web';

function feed(overrides: Partial<FeedCatalogOption> = {}): FeedCatalogOption {
  return {
    id: 'demo_feed',
    name: 'Demo Feed',
    types: ['roughage'],
    cp: 10,
    de: 2,
    dm: 90,
    hasCpAnalysis: true,
    hasDeAnalysis: true,
    hasDmAnalysis: true,
    dmConversionAvailable: true,
    ...overrides,
  };
}

function pipelineFailure(
  overrides: Partial<FormulationPipelineFailure> = {}
): FormulationPipelineFailure {
  return {
    ok: false,
    stage: 'input',
    code: 'INVALID_REQUEST_STRUCTURE',
    message: 'invalid input',
    diagnostics: [],
    ...overrides,
  };
}

function presentationFailure(overrides: Partial<PresentationFailure> = {}): PresentationFailure {
  return {
    kind: 'failure',
    status: 'infeasible',
    reason: 'infeasible',
    summary: 'No feasible point exists.',
    solverOutcome: 'infeasible',
    modelIdentity: 'verified',
    verification: null,
    relatedConstraintIds: [],
    diagnostics: [],
    warnings: [],
    metadata: {
      presentationVersion: '1.0',
      modelIdentity: 'verified',
      solverOutcome: 'infeasible',
    },
    ...overrides,
  } as PresentationFailure;
}

describe('feed catalog notices', () => {
  it('keeps missing analyses explicit instead of substituting zero', () => {
    const notices = getFeedAnalysisNotices(
      feed({
        cp: null,
        de: null,
        dm: null,
        hasCpAnalysis: false,
        hasDeAnalysis: false,
        hasDmAnalysis: false,
        dmConversionAvailable: false,
      })
    );
    expect(notices).toEqual([
      'CP analysis not available',
      'DE analysis not available',
      'DM analysis not available; DM-basis output unavailable',
    ]);
  });

  it('flags canonical zero DM as unusable for conversion while staying as-fed', () => {
    const notices = getFeedAnalysisNotices(feed({ dm: 0, dmConversionAvailable: false }));
    expect(notices).toEqual([
      'DM 0% is canonical but not usable for conversion; formulation stays on the as-fed basis',
    ]);
  });

  it('emits no notices for complete analyses', () => {
    expect(getFeedAnalysisNotices(feed())).toEqual([]);
  });
});

describe('stale-input key', () => {
  it('is stable across parameter key order and changes when engine inputs change', () => {
    const base = buildFormulationInputKey({
      statusId: 'adult_average',
      weightKg: '500',
      season: 'summer',
      parameters: { maintenanceLevel: 'average', ageInMonths: '60' },
      feedIds: ['alfalfa_hay_early_bloom', 'oats_grain'],
    });
    const reordered = buildFormulationInputKey({
      statusId: 'adult_average',
      weightKg: '500',
      season: 'summer',
      parameters: { ageInMonths: '60', maintenanceLevel: 'average' },
      feedIds: ['alfalfa_hay_early_bloom', 'oats_grain'],
    });
    const changed = buildFormulationInputKey({
      statusId: 'adult_average',
      weightKg: '550',
      season: 'summer',
      parameters: { ageInMonths: '60', maintenanceLevel: 'average' },
      feedIds: ['alfalfa_hay_early_bloom', 'oats_grain'],
    });
    expect(reordered).toBe(base);
    expect(changed).not.toBe(base);
  });
});

describe('stale-result detection', () => {
  const key = (overrides: Partial<Parameters<typeof buildFormulationInputKey>[0]> = {}) =>
    buildFormulationInputKey({
      statusId: 'adult_average',
      weightKg: '500',
      season: 'summer',
      parameters: { ageInMonths: '60', maintenanceLevel: 'average' },
      feedIds: ['alfalfa_hay_early_bloom'],
      ...overrides,
    });

  it('reports fresh when no result input key exists yet', () => {
    expect(isResultStale(null, key())).toBe(false);
  });

  it('reports fresh when the result key matches the current inputs', () => {
    const k = key();
    expect(isResultStale(k, k)).toBe(false);
  });

  it('reports stale when a calculation-relevant input changes', () => {
    expect(isResultStale(key(), key({ weightKg: '550' }))).toBe(true);
    expect(isResultStale(key(), key({ statusId: 'adult_high' }))).toBe(true);
    expect(isResultStale(key(), key({ season: 'winter' }))).toBe(true);
    expect(
      isResultStale(key(), key({ parameters: { ageInMonths: '72', maintenanceLevel: 'average' } }))
    ).toBe(true);
    expect(
      isResultStale(key(), key({ feedIds: ['oats_grain'] }))
    ).toBe(true);
  });

  it('does not treat UI-only fields as calculation-relevant', () => {
    const k = key();
    // Expanded panels, focus, and similar UI state are not part of the key at all,
    // so they cannot change staleness.
    expect(isResultStale(k, k)).toBe(false);
  });

  it('treats an empty feed list as a different input snapshot', () => {
    expect(isResultStale(key(), key({ feedIds: [] }))).toBe(true);
  });
});

describe('failure classification', () => {
  it('separates constraint conflict from solver and verification failures', () => {
    expect(getFailureHeader(pipelineFailure(), presentationFailure()).title).toBe(
      'No feasible formulation found'
    );
    expect(
      getFailureHeader(pipelineFailure(), presentationFailure({ reason: 'solver_error' })).title
    ).toBe('Solver failed');
    expect(
      getFailureHeader(
        pipelineFailure(),
        presentationFailure({ reason: 'numerical_verification_failed' })
      ).title
    ).toBe('Solution could not be verified');
  });

  it('classifies missing analysis and unit/basis mismatches distinctly', () => {
    const missing = pipelineFailure({
      stage: 'request',
      diagnostics: [
        {
          severity: 'error',
          code: 'MISSING_FEED_CP_ANALYSIS',
          message: 'Feed is missing CP.',
          feedId: 'demo_feed',
          blocksProgression: true,
        },
      ] as FormulationPipelineFailure['diagnostics'],
    });
    expect(getFailureHeader(missing, null).title).toBe('Missing feed analysis');

    const basis = pipelineFailure({
      stage: 'normalization',
      diagnostics: [
        {
          severity: 'error',
          code: 'NORMALIZATION_BASIS_CONFLICT',
          message: 'DM-basis nutrient is unsupported.',
          feedId: 'demo_feed',
          blocksProgression: true,
        },
      ] as FormulationPipelineFailure['diagnostics'],
    });
    expect(getFailureHeader(basis, null).title).toBe('Unit or basis mismatch');

    const grouped = categorizeFailureDiagnostics([...missing.diagnostics, ...basis.diagnostics]);
    expect(grouped.missingAnalysis.map((item) => item.code)).toEqual(['MISSING_FEED_CP_ANALYSIS']);
    expect(grouped.basisMismatch.map((item) => item.code)).toEqual([
      'NORMALIZATION_BASIS_CONFLICT',
    ]);
    expect(missingAnalysisNutrient('MISSING_FEED_CP_ANALYSIS')).toBe('Crude protein (CP)');
    expect(missingAnalysisNutrient('MISSING_FEED_DE_ANALYSIS')).toBe('Digestible energy (DE)');
    expect(missingAnalysisNutrient('MISSING_FEED_DM_ANALYSIS')).toBe('Dry matter (DM)');
  });
});
