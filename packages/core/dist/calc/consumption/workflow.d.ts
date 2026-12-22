import type { ConsumptionRange, DailyFeedIntakeCalculation } from "./types";
import { type TraceContext } from "../workflow/trace";
/** Input to dailyFeedIntake(). Receives an already-resolved animal status;
 *  does not resolve the status itself. */
export interface DailyFeedIntakeInput {
    /** Species identifier. Only "horse" is supported in this phase. */
    readonly species: string;
    /** Resolved animal status id from resolveAnimalStatus() (e.g. "adult_average"). */
    readonly status: string;
    /** Actual animal weight in kilograms. */
    readonly weightKg: number;
}
/** Public result of dailyFeedIntake(). */
export interface DailyFeedIntakeResult {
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
export declare function dailyFeedIntake(input: DailyFeedIntakeInput, traceContext?: TraceContext): DailyFeedIntakeResult;
//# sourceMappingURL=workflow.d.ts.map