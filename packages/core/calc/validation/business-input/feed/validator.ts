//==========================================================================================//
//  Business Input Validation — Feed Eligibility Validator (Horse)                          //
//  Pure, deterministic validation of feed material eligibility for a given animal status.  //
//  Never throws for ordinary invalid input; returns FeedEligibilityResult.                 //
//==========================================================================================//

import { feeds } from "@vetwo/feed-data-horse";
import dietProportion from "@vetwo/feed-data-horse/dietProportion.json";
import { classifySpecies } from "../species";
import { speciesSupportResult } from "../result";
import { isCanonicalHorseStatusId } from "../horse/rules";
import { getStatusOptions } from "../../../animal-status";
import { ok, failWith } from "../result";
import type { ValidationIssue } from "../types";
import { FeedValidationErrorCode } from "../codes";
import type {
  CandidateFeedResult,
  CandidateListResult,
  FeedEligibilityResult,
  FeedEligibilityFailure,
  ValidatedFeedEligibility,
} from "./types";
import { resolveFeedGroup, SUPPORTED_FEED_CLASSIFICATIONS } from "./rules";

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

function issue(
  code: string,
  path: readonly (string | number)[],
  message: string,
): ValidationIssue {
  return { code, path, message, severity: "error" };
}

function makeFailure(
  issues: readonly ValidationIssue[],
): FeedEligibilityFailure {
  return { valid: false, value: undefined as never, issues };
}

function isFiniteNonNegative(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function proportionsAreValid(conc: unknown, hay: unknown): boolean {
  if (!isFiniteNonNegative(conc) || !isFiniteNonNegative(hay)) {
    return false;
  }
  return conc + hay === 100;
}

function isDisplayLabelForFeed(value: string): boolean {
  return Object.values(feeds).some(
    (feed: { readonly displayName: string }) => feed.displayName === value,
  );
}

// -----------------------------------------------------------------------------
// Single-feed eligibility validation
// -----------------------------------------------------------------------------

/**
 * Validate whether a canonical feed ID is eligible for a given species and
 * canonical status ID.
 *
 * Steps:
 *   1. Classify species (unknown / known-but-unimplemented / no-statuses /
 *      supported).
 *   2. Verify statusId is a canonical status ID for the species (not a
 *      display label).
 *   3. Look up diet proportions for the status. Missing -> CONFIG_MISSING
 *      (canonical config gap). Invalid (non-finite, negative, sum != 100) ->
 *      CONFIG_INVALID.
 *   4. Look up feed in the species catalog. Unknown ID -> UNKNOWN_FEED_ID;
 *      display label -> DISPLAY_NAME_NOT_ACCEPTED.
 *   5. Check feed classification (`type` field). Missing -> MISSING_CLASSIFICATION;
 *      unsupported -> UNSUPPORTED_CLASSIFICATION.
 *   6. Resolve diet group from classification. Check group proportion > 0;
 *      zero -> GROUP_NOT_ALLOWED.
 *   7. Return success with enabled: true.
 *
 * Never throws for ordinary invalid input. Never returns enabled: true when
 * eligibility cannot be established. Display names are checked only to produce
 * a helpful error message — they are never used for matching.
 *
 * @param species — canonical species identifier
 * @param statusId — canonical status identifier (never a display label)
 * @param feedId — canonical feed identifier (never a display label)
 * @returns FeedEligibilityResult
 */
export function validateFeedEligibility(
  species: string,
  statusId: string,
  feedId: string,
): FeedEligibilityResult {
  // 1. Classify species
  const support = classifySpecies(species);
  if (support.kind !== "supported") {
    return speciesSupportResult(support) as FeedEligibilityFailure;
  }

  // 2. Validate status ID is canonical for horse
  if (species !== "horse") {
    // Defensive: only "horse" is supported, but classifySpecies already
    // guarantees this. Keep for exhaustiveness.
    return makeFailure([
      issue(
        FeedValidationErrorCode.SPECIES_UNKNOWN,
        ["species"],
        `Species "${species}" is not supported for feed eligibility.`,
      ),
    ]);
  }

  if (!isCanonicalHorseStatusId(statusId)) {
    const options = getStatusOptions("horse");
    const isDisplayLabel = options.some((opt) => opt.label === statusId);
    if (isDisplayLabel) {
      return makeFailure([
        issue(
          FeedValidationErrorCode.DISPLAY_NAME_NOT_ACCEPTED,
          ["statusId"],
          `"${statusId}" is a display label, not a canonical status ID. Use the canonical ID (e.g. "growing_4m").`,
        ),
      ]);
    }
    return makeFailure([
      issue(
        FeedValidationErrorCode.UNKNOWN_STATUS_ID,
        ["statusId"],
        `Unknown status ID "${statusId}" for species "horse".`,
      ),
    ]);
  }

  // 3. Look up diet proportions for the status
  const proportionKey = statusId as keyof typeof dietProportion;
  const proportion = dietProportion[proportionKey];
  if (proportion === undefined) {
    return makeFailure([
      issue(
        FeedValidationErrorCode.CONFIG_MISSING,
        ["statusId"],
        `No diet proportion configuration for status "${statusId}". Canonical configuration is missing.`,
      ),
    ]);
  }

  // 4. Validate proportions (finite, non-negative, sum to 100)
  const { conc, hay } = proportion;
  if (!proportionsAreValid(conc, hay)) {
    return makeFailure([
      issue(
        FeedValidationErrorCode.CONFIG_INVALID,
        ["statusId"],
        `Invalid diet proportion for "${statusId}": conc=${String(conc)}, hay=${String(hay)} (must be finite, non-negative, sum to 100).`,
      ),
    ]);
  }

  // 5. Look up feed in the catalog
  const feedKey = feedId as keyof typeof feeds;
  const feed = feeds[feedKey];
  if (feed === undefined) {
    if (isDisplayLabelForFeed(feedId)) {
      return makeFailure([
        issue(
          FeedValidationErrorCode.DISPLAY_NAME_NOT_ACCEPTED,
          ["feedId"],
          `"${feedId}" is a display label, not a canonical feed ID. Use the canonical ID (e.g. "alfalfa_hay_early_bloom").`,
        ),
      ]);
    }
    return makeFailure([
      issue(
        FeedValidationErrorCode.UNKNOWN_FEED_ID,
        ["feedId"],
        `Unknown feed ID "${feedId}" for species "horse".`,
      ),
    ]);
  }

  // 6. Check feed classification
  const feedType = (feed as { readonly type?: string }).type;
  if (feedType === undefined) {
    return makeFailure([
      issue(
        FeedValidationErrorCode.MISSING_CLASSIFICATION,
        ["feedId", "type"],
        `Feed "${feedId}" has no classification (type field is missing).`,
      ),
    ]);
  }

  const feedGroup = resolveFeedGroup(feedType);
  if (feedGroup === null) {
    return makeFailure([
      issue(
        FeedValidationErrorCode.UNSUPPORTED_CLASSIFICATION,
        ["feedId", "type"],
        `Feed "${feedId}" has unsupported classification "${feedType}". Supported classifications: ${SUPPORTED_FEED_CLASSIFICATIONS.join(", ")}.`,
      ),
    ]);
  }

  // 7. Check group proportion > 0
  const groupProportion = feedGroup === "hay" ? hay : conc;
  if (groupProportion === 0) {
    const groupName =
      feedGroup === "hay" ? "Roughage (hay)" : "Concentrates (conc)";
    return makeFailure([
      issue(
        FeedValidationErrorCode.GROUP_NOT_ALLOWED,
        ["feedId", "type"],
        `${groupName} are not allowed for this animal status (${feedGroup} proportion is 0).`,
      ),
    ]);
  }

  // 8. Return success — enabled: true only when all checks pass
  return ok({
    species,
    statusId,
    feedId,
    feedType,
    feedGroup,
    enabled: true,
    proportion: { conc, hay },
  }) as FeedEligibilityResult;
}

// -----------------------------------------------------------------------------
// Candidate list evaluation
// -----------------------------------------------------------------------------

/**
 * Evaluate multiple candidate feeds using the same single-feed validator.
 * Returns one result per feed ID, preserving input order. Disabled candidates
 * are not filtered out — the caller decides how to present them (e.g. show
 * disabled options with reasons in a UI).
 *
 * @param species — canonical species identifier
 * @param statusId — canonical status identifier
 * @param feedIds — canonical feed identifiers to evaluate
 * @returns CandidateListResult with per-feed results and enabled/disabled lists
 */
export function evaluateCandidateFeeds(
  species: string,
  statusId: string,
  feedIds: readonly string[],
): CandidateListResult {
  const results: CandidateFeedResult[] = [];
  const enabled: string[] = [];
  const disabled: string[] = [];

  for (const feedId of feedIds) {
    const result = validateFeedEligibility(species, statusId, feedId);
    results.push({ feedId, result });
    if (result.valid) {
      enabled.push(feedId);
    } else {
      disabled.push(feedId);
    }
  }

  return { species, statusId, results, enabled, disabled };
}
