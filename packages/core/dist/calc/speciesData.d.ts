import type { AnimalMineralLimits, FeedDatabase } from "./types/Solver.types";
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
export declare const horseData: SpeciesData;
export declare const sheepData: SpeciesData;
//# sourceMappingURL=speciesData.d.ts.map