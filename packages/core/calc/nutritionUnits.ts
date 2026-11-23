// import type { FeedDatabase } from "./forceDynamicFormulation";

import type { FeedDatabase } from "./types/Solver.types";

export type FeedRecord = FeedDatabase[string];

// ================= Density =================

export function cpDensity(feed: FeedRecord) {
  return feed.cp / 100; // kg CP / kg feed
}

export function deDensity(feed: FeedRecord) {
  return feed.de; // Mcal / kg
}

export function caDensity(feed: FeedRecord) {
  return feed.ca * 10; // g / kg
}

export function pDensity(feed: FeedRecord) {
  return feed.p * 10; // g / kg
}

// ================= Totals =================

export function cpKg(feed: FeedRecord, kg: number) {
  return kg * cpDensity(feed);
}

export function deMcal(feed: FeedRecord, kg: number) {
  return kg * deDensity(feed);
}

export function caGram(feed: FeedRecord, kg: number) {
  return kg * caDensity(feed);
}

export function pGram(feed: FeedRecord, kg: number) {
  return kg * pDensity(feed);
}
