import type { AnimalMineralLimits, FeedData } from "./types/Solver.types";
import { horseData } from "./speciesData";

/**
 * Mineral safety limits per species, sourced from generated data packages.
 * Add new species here as their generated `minerals.json` becomes available.
 */
const mineralRegistry: Record<string, AnimalMineralLimits | undefined> = {
  [horseData.species]: horseData.minerals,
};

export function getMineralLimits(species: string): AnimalMineralLimits {
  const data = mineralRegistry[species];

  if (!data) {
    throw new Error(`No mineral limits found for ${species}`);
  }

  return data;
}

export function isMineral(fd: FeedData) {
  if (Array.isArray(fd.type))
    return fd.type.some((t) => t.startsWith("mineral"));

  return fd.type === "mineral" || fd.type.startsWith("mineral");
}
