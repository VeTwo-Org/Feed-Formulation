import type {
  FormulationPipelineFailure,
  FormulationPipelineResult,
  PresentationFailure,
} from '@vetwo/feed-core/formulation';

/** Transport accepted by the Horse formulation server action. */
export interface FormulationWebInput {
  readonly species: 'horse';
  readonly parameters: Record<string, unknown>;
  readonly weightKg: number;
  readonly season: 'summer' | 'winter';
  readonly feedIds: readonly string[];
  readonly expectedStatusId?: string;
}

export type FormulationWebResult = FormulationPipelineResult;

/**
 * Display-safe feed catalog metadata built from canonical feed data.
 * Missing analyses are explicit (`has*Analysis: false`, value `null`) and are
 * never replaced with zero.
 */
export interface FeedCatalogOption {
  readonly id: string;
  readonly name: string;
  readonly types: readonly string[];
  readonly cp: number | null;
  readonly de: number | null;
  readonly dm: number | null;
  readonly hasCpAnalysis: boolean;
  readonly hasDeAnalysis: boolean;
  readonly hasDmAnalysis: boolean;
  /** True only when a positive dry-matter percentage is available for DM conversion. */
  readonly dmConversionAvailable: boolean;
}

/** Returns true when a previously successful result no longer matches the current inputs. */
export function isResultStale(
  resultInputKey: string | null,
  currentInputKey: string
): boolean {
  return resultInputKey !== null && resultInputKey !== currentInputKey;
}

/** Serializes the engine-relevant form inputs so stale results can be detected. */
export function buildFormulationInputKey(input: {
  readonly statusId: string;
  readonly weightKg: string;
  readonly season: string;
  readonly parameters: Record<string, string>;
  readonly feedIds: readonly string[];
}): string {
  const parameters = Object.keys(input.parameters)
    .sort()
    .map((key) => [key, input.parameters[key]]);
  return JSON.stringify({
    statusId: input.statusId,
    weightKg: input.weightKg,
    season: input.season,
    parameters,
    feedIds: [...input.feedIds],
  });
}

/** Human-readable list of missing or unavailable feed analyses. */
export function getFeedAnalysisNotices(feed: FeedCatalogOption): string[] {
  const notices: string[] = [];
  if (!feed.hasCpAnalysis) notices.push('CP analysis not available');
  if (!feed.hasDeAnalysis) notices.push('DE analysis not available');
  if (!feed.hasDmAnalysis) {
    notices.push('DM analysis not available; DM-basis output unavailable');
  } else if (!feed.dmConversionAvailable) {
    notices.push(
      `DM ${feed.dm}% is canonical but not usable for conversion; formulation stays on the as-fed basis`
    );
  }
  return notices;
}

/** Diagnostic shape used by the result/failure panels. */
export interface FormulationDiagnosticItem {
  readonly code: string;
  readonly message: string;
  readonly feedId?: string;
  readonly constraintId?: string;
}

export const MISSING_ANALYSIS_CODES: ReadonlySet<string> = new Set([
  'MISSING_FEED_CP_ANALYSIS',
  'MISSING_FEED_DE_ANALYSIS',
  'MISSING_FEED_DM_ANALYSIS',
  'MISSING_CP_ANALYSIS',
  'MISSING_DE_ANALYSIS',
  'MISSING_DRY_MATTER',
  'INVALID_FEED_NUTRIENT_ANALYSIS',
  'AMBIGUOUS_FEED_NUTRIENT_ANALYSIS',
  'MISSING_CLASSIFICATION',
  'UNRESOLVED_FEED_CLASSIFICATION',
]);

export const BASIS_CODES: ReadonlySet<string> = new Set([
  'UNSUPPORTED_QUANTITY_BASIS',
  'MISSING_DM_FOR_NORMALIZATION',
  'NORMALIZATION_BASIS_CONFLICT',
  'UNSUPPORTED_FEED_MEASUREMENT_BASIS',
  'UNKNOWN_FEED_NUTRIENT_UNIT',
  'UNKNOWN_UNIT',
  'UNSUPPORTED_MEASUREMENT_BASIS',
  'INCOMPATIBLE_UNIT_CONVERSION',
  'UNRESOLVED_MEASUREMENT_BASIS',
]);

/** Maps a missing-analysis diagnostic code to its nutrient label. */
export function missingAnalysisNutrient(code: string): string {
  if (code.includes('CP')) return 'Crude protein (CP)';
  if (code.includes('DE')) return 'Digestible energy (DE)';
  if (code.includes('DM') || code === 'MISSING_DRY_MATTER') {
    return 'Dry matter (DM)';
  }
  return 'Feed analysis';
}

/** Splits failure diagnostics into missing-analysis and basis-mismatch groups. */
export function categorizeFailureDiagnostics(diagnostics: readonly FormulationDiagnosticItem[]): {
  readonly missingAnalysis: readonly FormulationDiagnosticItem[];
  readonly basisMismatch: readonly FormulationDiagnosticItem[];
} {
  return {
    missingAnalysis: diagnostics.filter((diagnostic) =>
      MISSING_ANALYSIS_CODES.has(diagnostic.code)
    ),
    basisMismatch: diagnostics.filter((diagnostic) => BASIS_CODES.has(diagnostic.code)),
  };
}

function hasAnyCode(
  diagnostics: readonly FormulationDiagnosticItem[],
  codes: ReadonlySet<string>
): boolean {
  return diagnostics.some((diagnostic) => codes.has(diagnostic.code));
}

export interface FormulationFailureHeader {
  readonly title: string;
  readonly description: string;
}

/**
 * Classifies a pipeline failure into a user-facing category and description.
 * Constraint conflicts, solver failures, verification failures, missing
 * analysis, and unit/basis mismatches stay visibly distinct.
 */
export function getFailureHeader(
  result: FormulationPipelineFailure,
  presentation: PresentationFailure | null
): FormulationFailureHeader {
  if (presentation) {
    switch (presentation.reason) {
      case 'infeasible':
      case 'infeasible_or_unbounded':
        return {
          title: 'No feasible formulation found',
          description:
            'Constraint conflict: the selected feeds cannot satisfy the DFI, CP, and DE constraints simultaneously. No ration table is produced for an infeasible problem.',
        };
      case 'unbounded':
        return {
          title: 'Constraint problem has no finite solution',
          description: 'The solver reported an unbounded objective. No ration table is produced.',
        };
      case 'solver_error':
      case 'malformed_payload':
        return {
          title: 'Solver failed',
          description:
            'The solver or backend failed before producing an accepted solution. This is a solver failure, not a proven constraint conflict.',
        };
      case 'timeout_or_iteration_limit':
      case 'interrupted':
        return {
          title: 'Solver stopped before finishing',
          description:
            'The solver reached a time or iteration limit, or was interrupted. No accepted solution was produced.',
        };
      case 'numerical_verification_failed':
      case 'reconstruction_rejected':
      case 'missing_verification':
      case 'model_identity_mismatch':
      case 'numerical_policy_unavailable':
      case 'non_eligible_result':
        return {
          title: 'Solution could not be verified',
          description:
            'The engine did not accept the solver output after independent reconstruction and verification. No ration table is shown.',
        };
      default:
        return {
          title: 'Formulation could not run',
          description: presentation.summary,
        };
    }
  }

  if (hasAnyCode(result.diagnostics, MISSING_ANALYSIS_CODES)) {
    return {
      title: 'Missing feed analysis',
      description:
        'A selected feed is missing a required CP, DE, or DM analysis. The engine never substitutes zero or a default value.',
    };
  }
  if (hasAnyCode(result.diagnostics, BASIS_CODES)) {
    return {
      title: 'Unit or basis mismatch',
      description:
        'The selected feed analyses cannot be normalized to the as-fed formulation basis. No implicit dry-matter conversion is applied.',
    };
  }
  if (result.stage === 'status') {
    return {
      title: 'Animal status not accepted',
      description:
        'The animal parameters do not match the selected canonical status or could not be resolved completely.',
    };
  }
  if (result.stage === 'feeds') {
    return {
      title: 'Feed input not accepted',
      description: 'One or more selected feeds could not be resolved in the canonical catalog.',
    };
  }
  if (result.stage === 'normalization') {
    return {
      title: 'Unit or basis conversion failed',
      description:
        'The engine could not normalize the selected feeds to the as-fed formulation basis. No implicit DM conversion is applied.',
    };
  }
  if (result.stage === 'request' || result.stage === 'input') {
    return {
      title: 'Input not accepted',
      description: result.message,
    };
  }
  return {
    title: 'Formulation could not run',
    description: result.message,
  };
}
