import { HorseConsumptionProvider } from "./provider";
import type { ConsumptionRange, ConsumptionRangeInput } from "./types";
import { type TraceContext } from "../workflow/trace";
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
export declare function resolveConsumptionRange(input: ConsumptionRangeInput, provider?: HorseConsumptionProvider, traceContext?: TraceContext): ConsumptionRange;
//# sourceMappingURL=resolver.d.ts.map