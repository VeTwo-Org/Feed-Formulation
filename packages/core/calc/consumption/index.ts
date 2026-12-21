//==========================================================================================//
//  Consumption — Public API                                                                //
//==========================================================================================//

// Types
export type {
  HorseConsumptionData,
  HorseConsumptionEntry,
  TotalConsumptionRange,
  ConsumptionRangeInput,
  ConsumptionRange,
  DailyFeedIntakeCalculation,
} from "./types";
export type { DailyFeedIntakeInput, DailyFeedIntakeResult } from "./workflow";

// Errors
export {
  ConsumptionError,
  InvalidConsumptionDataError,
  UnknownHorseStatusError,
  MissingTotalConsumptionError,
  InvalidConsumptionRangeError,
  ConsumptionDataLoadError,
  UnsupportedConsumptionSpeciesError,
  InvalidConsumptionWeightError,
} from "./errors";

// Loader
export { loadCanonicalHorseConsumption } from "./provider";

// Provider
export { HorseConsumptionProvider } from "./provider";

// Resolver
export { resolveConsumptionRange } from "./resolver";

// Calculator
export { calculateDailyFeedIntake } from "./calculator";

// Workflow
export { dailyFeedIntake } from "./workflow";
