import type { AnimalMineralLimits, FeedDatabase } from "./types/Solver.types";
import horseFeeds from "@vetwo/feed-data-horse/feeds.json";
import horseMinerals from "@vetwo/feed-data-horse/minerals.json";
import sheepRequirements from "@vetwo/feed-data-sheep/requirements.json";

/**
 * Dependency boundary between `@vetwo/feed-core` and the physical
 * generated-data layout.
 *
 * Core never imports raw source files from `data/` and never owns static
 * datasets. Each species bundle below comes from a generated package
 * (`generated/<species>` ← `pnpm data:build`). Dataset JSON is inlined by
 * the bundler, so no runtime file access is involved.
 */
export interface SpeciesData {
  species: string;
  feeds?: FeedDatabase;
  requirements?: unknown;
  minerals?: AnimalMineralLimits;
}

export const horseData: SpeciesData = {
  species: "horse",
  feeds: horseFeeds as unknown as FeedDatabase,
  minerals: horseMinerals as unknown as AnimalMineralLimits,
};

export const sheepData: SpeciesData = {
  species: "sheep",
  requirements: sheepRequirements as unknown,
};
