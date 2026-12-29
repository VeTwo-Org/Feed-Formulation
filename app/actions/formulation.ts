'use server';

import { randomUUID } from 'node:crypto';

import {
  runFormulationPipeline,
  type FeasibilityObjectiveApproval,
  type FormulationErrorEntry,
  type FormulationPipelineResult,
} from '@vetwo/feed-core/formulation';

import type { FormulationWebInput, FormulationWebResult } from '@/lib/formulation-web';

const FEASIBILITY_APPROVAL: FeasibilityObjectiveApproval = {
  policy: 'feasibility',
  approved: true,
  approvalSource:
    'User decision 2026-12-27: feasibility-only for the first executable Horse formulation integration; least-cost deferred.',
};

function failure(
  stage:
    | 'input'
    | 'status'
    | 'feeds'
    | 'request'
    | 'normalization'
    | 'coefficients'
    | 'variables'
    | 'constraints'
    | 'model'
    | 'solver'
    | 'reconstruction',
  code: string,
  message: string,
  diagnostics: readonly FormulationErrorEntry[] = []
): FormulationPipelineResult {
  return {
    ok: false,
    stage,
    code,
    message,
    diagnostics,
  };
}

export async function formulateHorse(input: FormulationWebInput): Promise<FormulationWebResult> {
  if (input.species !== 'horse') {
    return failure(
      'input',
      'INVALID_REQUEST_STRUCTURE',
      'Only the Horse formulation is supported.'
    );
  }

  if (!Number.isFinite(input.weightKg) || input.weightKg <= 0) {
    return failure(
      'input',
      'INVALID_REQUEST_STRUCTURE',
      'Weight must be a finite number greater than zero, in kg.'
    );
  }

  if (input.season !== 'summer' && input.season !== 'winter') {
    return failure(
      'input',
      'INVALID_REQUEST_STRUCTURE',
      'Season must be either "summer" or "winter".'
    );
  }

  if (
    !Array.isArray(input.feedIds) ||
    input.feedIds.length === 0 ||
    input.feedIds.some((feedId) => typeof feedId !== 'string' || feedId.length === 0)
  ) {
    return failure(
      'input',
      'INVALID_REQUEST_STRUCTURE',
      'At least one non-empty feed id is required.'
    );
  }

  try {
    return await runFormulationPipeline({
      parameters: input.parameters,
      weightKg: input.weightKg,
      season: input.season,
      feedIds: input.feedIds,
      expectedStatusId: input.expectedStatusId,
      requestId: randomUUID(),
      approval: FEASIBILITY_APPROVAL,
    });
  } catch {
    return failure(
      'input',
      'INTERNAL_ERROR',
      'An unexpected error occurred while running the formulation.'
    );
  }
}
