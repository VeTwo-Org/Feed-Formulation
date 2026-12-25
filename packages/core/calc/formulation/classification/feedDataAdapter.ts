//==========================================================================================//
//  Formulation Domain — Feed Data Adapter (Phase 02)                                       //
//  Thin adapter over @vetwo/feed-data-horse public exports.                                //
//  Reads feeds, feed units, and catalog entries; converts to internal SourceFeedRecord     //
//  shape. No calculation, no mutation of package data.                                     //
//==========================================================================================//

import type { SourceFeedRecord } from "./types";
import { feeds } from "@vetwo/feed-data-horse";

// -----------------------------------------------------------------------------
// Feed unit declarations (canonical: data/shared/units.json feed.asFed).
// -----------------------------------------------------------------------------

export const FEED_UNITS: Readonly<{
  readonly cp: string;
  readonly de: string;
  readonly dm: string;
}> = {
  cp: "%",
  de: "Mcal/kg",
  dm: "%",
};

// -----------------------------------------------------------------------------
// Load feeds.
// -----------------------------------------------------------------------------

/** Load all horse feed records from @vetwo/feed-data-horse as SourceFeedRecord[]. */
export function loadFeeds(): ReadonlyArray<SourceFeedRecord> {
  const feedRecord = feeds;
  const records: SourceFeedRecord[] = [];

  for (const [feedId, value] of Object.entries(feedRecord)) {
    const typed = value as {
      readonly cp: unknown;
      readonly de: unknown;
      readonly dm: unknown;
      readonly displayName: string;
      readonly type: string | ReadonlyArray<string>;
    };
    records.push({
      feedId,
      cp: typed.cp as number,
      de: typed.de as number,
      dm: typed.dm as number,
      displayName: typed.displayName,
      type: typed.type,
    });
  }

  return records;
}

/** Load feed unit declarations for CP, DE, and DM. */
export function loadFeedUnits(): Readonly<{
  readonly cp: string;
  readonly de: string;
  readonly dm: string;
}> {
  return FEED_UNITS;
}

/** Get the feed catalog entries (id/displayName) from @vetwo/feed-data-horse. */
export function getFeedCatalog(): ReadonlyArray<{
  readonly feedId: string;
  readonly displayName: string;
}> {
  return loadFeeds().map((r) => ({
    feedId: r.feedId,
    displayName: r.displayName ?? r.feedId,
  }));
}

/** Look up a single feed record by feedId. Returns undefined when not found. */
export function getFeedById(feedId: string): SourceFeedRecord | undefined {
  return loadFeeds().find((r) => r.feedId === feedId);
}
