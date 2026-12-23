import horseFeedsRaw from "../packages/feed-data-horse/feeds.json";
import dairyFeedsRaw from "../packages/feed-data-dairy/feeds.json";
import beefFeedsRaw from "../packages/feed-data-beef/feeds.json";
import goatFeedsRaw from "../packages/feed-data-goat/feeds.json";
import sheepFeedsRaw from "../packages/feed-data-sheep/feeds.json";
import rabbitFeedsRaw from "../packages/feed-data-rabbit/feeds.json";
import poultryFeedsRaw from "../packages/feed-data-poultry/feeds.json";

/**
 * A single feed entry from a species feed database.
 *
 * The canonical fields are `type` (roughage | energy | protein | mineral | ...)
 * plus the species' own parameter keys (dm, de, cp, lys, ee, cf, ca, p, ...).
 */
export interface FeedEntry {
  type?: string;
  [parameter: string]: string | number | undefined;
}

/** Feed database: feed name -> entry. */
export type FeedDatabase = Record<string, FeedEntry>;

function toFeedDatabase(raw: unknown): FeedDatabase {
  if (raw == null || typeof raw !== "object") {
    return {};
  }

  const database: FeedDatabase = {};

  for (const [name, entry] of Object.entries(
    raw as Record<string, unknown>,
  )) {
    if (entry != null && typeof entry === "object") {
      database[name] = entry as FeedEntry;
    }
  }

  return database;
}

const horseFeeds = toFeedDatabase(horseFeedsRaw);
const dairyFeeds = toFeedDatabase(dairyFeedsRaw);
const beefFeeds = toFeedDatabase(beefFeedsRaw);
const goatFeeds = toFeedDatabase(goatFeedsRaw);
const sheepFeeds = toFeedDatabase(sheepFeedsRaw);
const rabbitFeeds = toFeedDatabase(rabbitFeedsRaw);
const poultryFeeds = toFeedDatabase(poultryFeedsRaw);

/**
 * Feed databases keyed by species route. Every species uses its own feed
 * data (own parameter set); species without published feed data map to
 * an empty database.
 */
export const speciesFormulationData: Record<string, FeedDatabase> = {
  Horse: horseFeeds,
  Dairy: dairyFeeds,
  Beef: beefFeeds,
  Sheep: sheepFeeds,
  Goat: goatFeeds,
  Rabbit: rabbitFeeds,
  "Poultry-Layer": poultryFeeds,
  "Poultry-Broiler": poultryFeeds,
};

/** Returns the feed database for a species route, or undefined. */
export function getFormulationData(route: string): FeedDatabase | undefined {
  return speciesFormulationData[route];
}

/**
 * Table columns for a feed database: "Feed", "Type" (when any entry has a
 * type), then the sorted union of the entries' parameter keys.
 */
export function getFormulationColumns(feeds: FeedDatabase): string[] {
  const parameterNames = new Set<string>();
  let hasType = false;

  for (const entry of Object.values(feeds)) {
    if (typeof entry.type === "string") {
      hasType = true;
    }
    for (const key of Object.keys(entry)) {
      if (key !== "type") {
        parameterNames.add(key);
      }
    }
  }

  const columns: string[] = ["Feed"];
  if (hasType) {
    columns.push("Type");
  }
  for (const name of Array.from(parameterNames).sort()) {
    columns.push(name);
  }

  return columns;
}
