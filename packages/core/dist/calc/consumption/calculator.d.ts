import type { DailyFeedIntakeCalculation, DailyFeedIntakeInput } from "./types";
import { type TraceContext } from "../workflow/trace";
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
export declare function calculateDailyFeedIntake(input: DailyFeedIntakeInput, traceContext?: TraceContext): DailyFeedIntakeCalculation;
//# sourceMappingURL=calculator.d.ts.map