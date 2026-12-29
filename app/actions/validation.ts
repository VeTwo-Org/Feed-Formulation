'use server';

import {
  validateBusinessInput,
  getStatusInputRequirements,
  classifySpecies,
  evaluateCandidateFeeds,
} from '@vetwo/feed-core/validation';
import { getStatusOptions } from '@vetwo/feed-core/animal-status';

export async function serverValidateBusinessInput(input: {
  species: string;
  statusId: string;
  parameters: Record<string, unknown>;
  feedIds: readonly string[];
}) {
  return validateBusinessInput(input);
}

export async function serverGetStatusOptions() {
  return getStatusOptions('horse');
}

export async function serverGetStatusRequirements(statusId: string) {
  return getStatusInputRequirements('horse', statusId);
}

export async function serverEvaluateFeeds(statusId: string, feedIds: readonly string[]) {
  return evaluateCandidateFeeds('horse', statusId, feedIds);
}

export async function serverClassifySpecies(species: string) {
  return classifySpecies(species);
}
