//==========================================================================================//
//  Business Input Validation — Feed Eligibility Rules                                      //
//  Classification-to-diet-group mapping for Horse feed eligibility.                        //
//  Grounded in canonical data: feeds.json `type` field, dietProportion.json.               //
//==========================================================================================//

// -----------------------------------------------------------------------------
// Feed classification to diet group mapping
//
// Canonical Horse feed classifications observed in data/horse/feeds.json:
//   "roughage"    -> hay group
//   "energy"      -> conc group
//   "protein"     -> conc group
//   "mineral_phosphorus" -> unsupported (no diet group)
//   "mineral_calcium"    -> unsupported (no diet group)
//   ["mineral_phosphorus", "mineral_calcium"] -> unsupported (array type)
// -----------------------------------------------------------------------------

export type FeedDietGroup = "hay" | "conc";

export const FEED_CLASSIFICATION_TO_GROUP: ReadonlyMap<string, FeedDietGroup> =
  new Map([
    ["roughage", "hay"],
    ["energy", "conc"],
    ["protein", "conc"],
  ]);

export const SUPPORTED_FEED_CLASSIFICATIONS: readonly string[] = [
  ...FEED_CLASSIFICATION_TO_GROUP.keys(),
] as const;

// -----------------------------------------------------------------------------
// Resolve diet group from feed classification
// Returns null for unsupported classifications (including array types).
// -----------------------------------------------------------------------------

export function resolveFeedGroup(feedType: unknown): FeedDietGroup | null {
  if (typeof feedType !== "string") {
    return null;
  }
  return FEED_CLASSIFICATION_TO_GROUP.get(feedType) ?? null;
}

export function isSupportedClassification(feedType: unknown): boolean {
  return resolveFeedGroup(feedType) !== null;
}

// -----------------------------------------------------------------------------
// Canonical feed classifications that are explicitly unsupported
// (documented for transparency; not used to reject — resolveFeedGroup returns
// null for these and the caller handles the rejection).
// -----------------------------------------------------------------------------

export const UNSUPPORTED_FEED_CLASSIFICATIONS: readonly string[] = [
  "mineral_phosphorus",
  "mineral_calcium",
] as const;
