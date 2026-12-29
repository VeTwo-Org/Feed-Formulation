import { T as TraceContext } from './trace-context-DWN1oawJ.js';

/** A validated consumption entry from the canonical Horse Consumption data. */
interface HorseConsumptionEntry {
    /** Forage intake range, e.g. [1.5, 2] percent of body weight. */
    readonly forage: [number, number];
    /** Concentrate intake range, e.g. [0, 0.5] percent of body weight. */
    readonly concentrate: [number, number];
    /** Total intake range, e.g. [1.5, 2] percent of body weight. */
    readonly total: [number, number];
}
/** Canonical Horse Consumption data keyed by status id. */
type HorseConsumptionData = Readonly<Record<string, HorseConsumptionEntry>>;
/** Result of the DFI-facing total-consumption lookup. Source values are
 *  preserved exactly as stored (percent of body weight); no division by 100
 *  is applied here. */
interface TotalConsumptionRange {
    /** Low-end consumption percentage of body weight. */
    readonly lowEnd: number;
    /** High-end consumption percentage of body weight. */
    readonly highEnd: number;
}
/** Input to resolveConsumptionRange(). Species and resolved status id only;
 *  the resolver does not determine the status itself. */
interface ConsumptionRangeInput {
    /** Species identifier. Only "horse" is supported in this phase. */
    readonly species: string;
    /** Resolved animal status id (e.g. "adult_average"). */
    readonly status: string;
}
/** Output of resolveConsumptionRange(). Values are source percentages of
 *  body weight, unconverted. */
interface ConsumptionRange {
    /** Low-end consumption percentage of body weight. */
    readonly lowEnd: number;
    /** High-end consumption percentage of body weight. */
    readonly highEnd: number;
    /** Unit of the consumption values: percent of body weight. */
    readonly unit: "%";
}
/** Input to calculateDailyFeedIntake(). A validated range plus actual weight. */
interface DailyFeedIntakeInput$1 {
    /** Consumption range resolved by resolveConsumptionRange(). */
    readonly range: ConsumptionRange;
    /** Actual animal weight in kilograms. */
    readonly weightKg: number;
}
/** Output of calculateDailyFeedIntake(). Daily feed quantity per day. */
interface DailyFeedIntakeCalculation {
    /** Lower daily feed intake bound in kg/day. */
    readonly lowEnd: number;
    /** Upper daily feed intake bound in kg/day. */
    readonly highEnd: number;
    /** Unit of the result: kilograms of feed per day. */
    readonly unit: "kg/day";
}

/** Input to dailyFeedIntake(). Receives an already-resolved animal status;
 *  does not resolve the status itself. */
interface DailyFeedIntakeInput {
    /** Species identifier. Only "horse" is supported in this phase. */
    readonly species: string;
    /** Resolved animal status id from resolveAnimalStatus() (e.g. "adult_average"). */
    readonly status: string;
    /** Actual animal weight in kilograms. */
    readonly weightKg: number;
}
/** Public result of dailyFeedIntake(). */
interface DailyFeedIntakeResult {
    /** Species identifier. */
    readonly species: string;
    /** Resolved animal status id. */
    readonly statusId: string;
    /** Actual animal weight in kilograms. */
    readonly weightKg: number;
    /** Original consumption percentage range (source values, unconverted). */
    readonly consumptionRange: ConsumptionRange;
    /** Calculated daily feed intake range in kg/day. */
    readonly dailyFeedIntake: DailyFeedIntakeCalculation;
}
/**
 * Calculate the daily feed intake range for a horse with a resolved status.
 *
 * Execution flow:
 *   1. Validate species (Horse only).
 *   2. resolveConsumptionRange(species, status) → consumption range (%).
 *   3. calculateDailyFeedIntake(range, weightKg) → DFI range (kg/day).
 *
 * Does NOT resolve animal status itself — the resolved status id is received
 * as input. Does not directly read JSON files or calculate DFI inline.
 *
 * Errors propagate from the resolver and calculator with their original
 * codes, which identify the stage at which the failure occurred:
 *   - UNSUPPORTED_SPECIES  → species validation
 *   - HORSE_STATUS_NOT_FOUND → resolveConsumptionRange
 *   - INVALID_CONSUMPTION_WEIGHT → calculateDailyFeedIntake
 *   - INVALID_CONSUMPTION_RANGE → calculateDailyFeedIntake
 *
 * @param input — species, resolved status id, and actual weight in kg
 * @returns DailyFeedIntakeResult with species, status, weight, consumption
 *   range, and daily feed intake range
 * @throws UnsupportedConsumptionSpeciesError when species is not Horse
 * @throws UnknownHorseStatusError when the status id is unknown
 * @throws InvalidConsumptionWeightError when weight is invalid
 * @throws InvalidConsumptionRangeError when the consumption range is invalid
 */
declare function dailyFeedIntake(input: DailyFeedIntakeInput, traceContext?: TraceContext): DailyFeedIntakeResult;

export { dailyFeedIntake as f };
export type { ConsumptionRangeInput as C, DailyFeedIntakeInput$1 as D, HorseConsumptionData as H, TotalConsumptionRange as T, ConsumptionRange as a, DailyFeedIntakeCalculation as b, DailyFeedIntakeInput as c, DailyFeedIntakeResult as d, HorseConsumptionEntry as e };
