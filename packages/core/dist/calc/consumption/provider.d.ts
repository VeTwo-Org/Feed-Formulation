import type { HorseConsumptionData, TotalConsumptionRange } from "./types";
/** Load the canonical Horse Consumption dataset from the generated package
 *  (@vetwo/feed-data-horse). The dataset is validated on load. */
export declare function loadCanonicalHorseConsumption(): HorseConsumptionData;
/** Read-only lookup of Horse total consumption ranges by status id. */
export declare class HorseConsumptionProvider {
    private readonly data;
    constructor(raw: unknown);
    /** Build a provider pre-populated with the canonical Horse Consumption
     *  dataset from @vetwo/feed-data-horse. */
    static fromCanonical(): HorseConsumptionProvider;
    /** List all supported Horse status identifiers, sorted. */
    listHorseStatuses(): readonly string[];
    /** Check whether a Horse status id is supported. */
    hasHorseStatus(statusId: string): boolean;
    /** Retrieve the total consumption range for a Horse status.
     *
     *  Returns the source values exactly as stored (percent of body weight).
     *  No division by 100 or other conversion is applied; that belongs to the
     *  future DFI calculation layer.
     *
     *  @param statusId — Horse status id (e.g. "adult_average")
     *  @returns { lowEnd, highEnd } consumption percentages of body weight
     *  @throws UnknownHorseStatusError when the status id is not supported
     */
    getTotalConsumption(statusId: string): TotalConsumptionRange;
}
//# sourceMappingURL=provider.d.ts.map