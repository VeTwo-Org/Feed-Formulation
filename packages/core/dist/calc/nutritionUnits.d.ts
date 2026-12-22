import type { FeedDatabase } from "./types/Solver.types";
export type FeedRecord = FeedDatabase[string];
export declare function cpDensity(feed: FeedRecord): number;
export declare function deDensity(feed: FeedRecord): number;
export declare function caDensity(feed: FeedRecord): number;
export declare function pDensity(feed: FeedRecord): number;
export declare function cpKg(feed: FeedRecord, kg: number): number;
export declare function deMcal(feed: FeedRecord, kg: number): number;
export declare function caGram(feed: FeedRecord, kg: number): number;
export declare function pGram(feed: FeedRecord, kg: number): number;
//# sourceMappingURL=nutritionUnits.d.ts.map