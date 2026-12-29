import dietProportion from "@vetwo/feed-data-horse/dietProportion.json";
import type { GuidedFeedInput, GuidedFeedResult } from "./types.js";
import {
  UnsupportedSpeciesError,
  UnknownStatusError,
  InvalidDFIError,
  InvalidProportionError,
} from "./errors.js";

export function GuidedFeed(input: GuidedFeedInput): GuidedFeedResult {
  const { species, status, lowEndDFI } = input;
  if (species !== "horse") {
    throw new UnsupportedSpeciesError(species);
  }
  const dataset = dietProportion as Record<
    string,
    { conc: number; hay: number }
  >;
  const entry = dataset[status];
  if (!entry) {
    throw new UnknownStatusError(species, status, Object.keys(dataset));
  }
  if (!Number.isFinite(lowEndDFI) || lowEndDFI < 0) {
    throw new InvalidDFIError(lowEndDFI);
  }
  const conc = entry.conc;
  const hay = entry.hay;
  if (!Number.isFinite(conc) || conc < 0 || !Number.isFinite(hay) || hay < 0) {
    throw new InvalidProportionError(species, status, "non-finite or negative");
  }
  if (conc + hay !== 100) {
    throw new InvalidProportionError(
      species,
      status,
      `sum is ${conc + hay}, expected 100`,
    );
  }
  const concKg = (conc / 100) * lowEndDFI;
  const hayKg = (hay / 100) * lowEndDFI;
  return {
    species,
    status,
    lowEndDFI,
    proportions: { conc, hay },
    quantities: { concKg, hayKg },
    unit: "kg/day",
  };
}

export * from "./types.js";
export * from "./errors.js";
