import { T as TotalConsumptionRange, H as HorseConsumptionData, C as ConsumptionRangeInput, a as ConsumptionRange, D as DailyFeedIntakeInput, b as DailyFeedIntakeCalculation } from '../workflow-58S_byCg.js';
export { c as DailyFeedIntakeInput, d as DailyFeedIntakeResult, e as HorseConsumptionEntry, f as dailyFeedIntake } from '../workflow-58S_byCg.js';
import { T as TraceContext } from '../trace-context-DWN1oawJ.js';
import '../trace-event-a2V6bU4C.js';
import 'zod';

declare class ConsumptionError extends Error {
    readonly code: string;
    readonly details: Record<string, unknown>;
    constructor(code: string, message: string, details?: Record<string, unknown>);
    toJSON(): Record<string, unknown>;
}
/** The loaded Consumption dataset is malformed or inconsistent. */
declare class InvalidConsumptionDataError extends ConsumptionError {
    constructor(species: string, field: string, reason: string, value: unknown);
}
/** The requested Horse status id is not present in the Consumption data. */
declare class UnknownHorseStatusError extends ConsumptionError {
    constructor(statusId: string, availableStatuses: readonly string[]);
}
/** A supported Horse status has no "total" consumption range. */
declare class MissingTotalConsumptionError extends ConsumptionError {
    constructor(statusId: string);
}
/** A "total" consumption range is present but invalid. */
declare class InvalidConsumptionRangeError extends ConsumptionError {
    constructor(statusId: string, field: string, reason: string, value: unknown);
}
/** The canonical Consumption data source could not be loaded. */
declare class ConsumptionDataLoadError extends ConsumptionError {
    constructor(message: string, details?: Record<string, unknown>, cause?: unknown);
}
/** The species is not supported by the Horse Consumption feature. */
declare class UnsupportedConsumptionSpeciesError extends ConsumptionError {
    constructor(species: string, supported: readonly string[]);
}
/** The supplied animal weight is invalid for DFI calculation. */
declare class InvalidConsumptionWeightError extends ConsumptionError {
    constructor(field: string, reason: string, value: unknown);
}

/** Load the canonical Horse Consumption dataset from the generated package
 *  (@vetwo/feed-data-horse). The dataset is validated on load. */
declare function loadCanonicalHorseConsumption(): HorseConsumptionData;
/** Read-only lookup of Horse total consumption ranges by status id. */
declare class HorseConsumptionProvider {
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

/**
 * Resolve the total consumption range for a species and resolved animal
 * status.
 *
 * 1. Verifies the species is supported (Horse only in this phase).
 * 2. Retrieves the total range from the Consumption Provider.
 * 3. Returns the low-end and high-end percentages unconverted.
 *
 * The resolver does not determine animal status, does not use animal weight,
 * and does not calculate DFI. Only `total` is used; `forage` and
 * `concentrate` are intentionally ignored.
 *
 * @param input — species and resolved status id
 * @param provider — optional Consumption Provider (defaults to canonical)
 * @returns ConsumptionRange { lowEnd, highEnd, unit: "%" }
 * @throws UnsupportedConsumptionSpeciesError when species is not Horse
 * @throws UnknownHorseStatusError when the status id is unknown
 */
declare function resolveConsumptionRange(input: ConsumptionRangeInput, provider?: HorseConsumptionProvider, traceContext?: TraceContext): ConsumptionRange;

/**
 * Calculate the daily feed intake lower and upper bounds.
 *
 * Formula:
 *   DFI_low  = (Consumption_low / 100) * Weight
 *   DFI_high = (Consumption_high / 100) * Weight
 *
 * The division by 100 is performed through the `@vetwo/units` `%` unit
 * (toBaseFactor 0.01), so no magic number appears here. Consumption values
 * are percentage points (e.g. 1.5 = 1.5%); the result is kilograms of feed
 * per day.
 *
 * The calculator is pure: it loads no data, resolves no status, and performs
 * no filesystem operations.
 *
 * @param input — validated consumption range and actual weight in kg
 * @param traceContext — optional trace context for observational recording.
 *   When omitted, behavior is identical to the untraced calculation.
 * @returns DailyFeedIntakeCalculation { lowEnd, highEnd, unit: "kg/day" }
 * @throws InvalidConsumptionWeightError for invalid weight
 * @throws InvalidConsumptionRangeError for invalid range
 */
declare function calculateDailyFeedIntake(input: DailyFeedIntakeInput, traceContext?: TraceContext): DailyFeedIntakeCalculation;

export { ConsumptionDataLoadError, ConsumptionError, ConsumptionRange, ConsumptionRangeInput, DailyFeedIntakeCalculation, HorseConsumptionData, HorseConsumptionProvider, InvalidConsumptionDataError, InvalidConsumptionRangeError, InvalidConsumptionWeightError, MissingTotalConsumptionError, TotalConsumptionRange, UnknownHorseStatusError, UnsupportedConsumptionSpeciesError, calculateDailyFeedIntake, loadCanonicalHorseConsumption, resolveConsumptionRange };
