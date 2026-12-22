export type { HorseConsumptionData, HorseConsumptionEntry, TotalConsumptionRange, ConsumptionRangeInput, ConsumptionRange, DailyFeedIntakeCalculation, } from "./types";
export type { DailyFeedIntakeInput, DailyFeedIntakeResult } from "./workflow";
export { ConsumptionError, InvalidConsumptionDataError, UnknownHorseStatusError, MissingTotalConsumptionError, InvalidConsumptionRangeError, ConsumptionDataLoadError, UnsupportedConsumptionSpeciesError, InvalidConsumptionWeightError, } from "./errors";
export { loadCanonicalHorseConsumption } from "./provider";
export { HorseConsumptionProvider } from "./provider";
export { resolveConsumptionRange } from "./resolver";
export { calculateDailyFeedIntake } from "./calculator";
export { dailyFeedIntake } from "./workflow";
//# sourceMappingURL=index.d.ts.map