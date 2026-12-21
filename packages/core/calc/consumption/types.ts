//==========================================================================================//
//  Consumption — Canonical Data Contract                                                   //
//  Horse daily feed intake (DFI) consumption ranges.                                       //
//==========================================================================================//

/** A validated consumption entry from the canonical Horse Consumption data. */
export interface HorseConsumptionEntry {
  /** Forage intake range, e.g. [1.5, 2] percent of body weight. */
  readonly forage: [number, number];
  /** Concentrate intake range, e.g. [0, 0.5] percent of body weight. */
  readonly concentrate: [number, number];
  /** Total intake range, e.g. [1.5, 2] percent of body weight. */
  readonly total: [number, number];
}

/** Canonical Horse Consumption data keyed by status id. */
export type HorseConsumptionData = Readonly<
  Record<string, HorseConsumptionEntry>
>;

/** Result of the DFI-facing total-consumption lookup. Source values are
 *  preserved exactly as stored (percent of body weight); no division by 100
 *  is applied here. */
export interface TotalConsumptionRange {
  /** Low-end consumption percentage of body weight. */
  readonly lowEnd: number;
  /** High-end consumption percentage of body weight. */
  readonly highEnd: number;
}

// -----------------------------------------------------------------------------
// Consumption Range Resolver contracts
// -----------------------------------------------------------------------------

/** Input to resolveConsumptionRange(). Species and resolved status id only;
 *  the resolver does not determine the status itself. */
export interface ConsumptionRangeInput {
  /** Species identifier. Only "horse" is supported in this phase. */
  readonly species: string;
  /** Resolved animal status id (e.g. "adult_average"). */
  readonly status: string;
}

/** Output of resolveConsumptionRange(). Values are source percentages of
 *  body weight, unconverted. */
export interface ConsumptionRange {
  /** Low-end consumption percentage of body weight. */
  readonly lowEnd: number;
  /** High-end consumption percentage of body weight. */
  readonly highEnd: number;
  /** Unit of the consumption values: percent of body weight. */
  readonly unit: "%";
}

// -----------------------------------------------------------------------------
// DFI Calculator contracts
// -----------------------------------------------------------------------------

/** Input to calculateDailyFeedIntake(). A validated range plus actual weight. */
export interface DailyFeedIntakeInput {
  /** Consumption range resolved by resolveConsumptionRange(). */
  readonly range: ConsumptionRange;
  /** Actual animal weight in kilograms. */
  readonly weightKg: number;
}

/** Output of calculateDailyFeedIntake(). Daily feed quantity per day. */
export interface DailyFeedIntakeCalculation {
  /** Lower daily feed intake bound in kg/day. */
  readonly lowEnd: number;
  /** Upper daily feed intake bound in kg/day. */
  readonly highEnd: number;
  /** Unit of the result: kilograms of feed per day. */
  readonly unit: "kg/day";
}
