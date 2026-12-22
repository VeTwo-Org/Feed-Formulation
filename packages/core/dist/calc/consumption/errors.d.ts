export declare class ConsumptionError extends Error {
    readonly code: string;
    readonly details: Record<string, unknown>;
    constructor(code: string, message: string, details?: Record<string, unknown>);
    toJSON(): Record<string, unknown>;
}
/** The loaded Consumption dataset is malformed or inconsistent. */
export declare class InvalidConsumptionDataError extends ConsumptionError {
    constructor(species: string, field: string, reason: string, value: unknown);
}
/** The requested Horse status id is not present in the Consumption data. */
export declare class UnknownHorseStatusError extends ConsumptionError {
    constructor(statusId: string, availableStatuses: readonly string[]);
}
/** A supported Horse status has no "total" consumption range. */
export declare class MissingTotalConsumptionError extends ConsumptionError {
    constructor(statusId: string);
}
/** A "total" consumption range is present but invalid. */
export declare class InvalidConsumptionRangeError extends ConsumptionError {
    constructor(statusId: string, field: string, reason: string, value: unknown);
}
/** The canonical Consumption data source could not be loaded. */
export declare class ConsumptionDataLoadError extends ConsumptionError {
    constructor(message: string, details?: Record<string, unknown>, cause?: unknown);
}
/** The species is not supported by the Horse Consumption feature. */
export declare class UnsupportedConsumptionSpeciesError extends ConsumptionError {
    constructor(species: string, supported: readonly string[]);
}
/** The supplied animal weight is invalid for DFI calculation. */
export declare class InvalidConsumptionWeightError extends ConsumptionError {
    constructor(field: string, reason: string, value: unknown);
}
//# sourceMappingURL=errors.d.ts.map