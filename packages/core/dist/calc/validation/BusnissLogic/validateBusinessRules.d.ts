import type { FeedDatabase, UserFeedInput, AnimalRequirements, DietFormulationInput } from "../../types/Solver.types";
export declare function validateFeedDatabase(feedDatabase: FeedDatabase): void;
/**
 * Checks only existence-in-database and cross-group duplicates.
 * minKg/maxKg range checks live in validateLimits and ratio checks live in
 * validateRatios — kept out of here so each numeric constraint is only
 * validated in one place.
 */
export declare function validateFeedSelections(feedDatabase: FeedDatabase, roughages: UserFeedInput[], concentrates: UserFeedInput[], minerals?: UserFeedInput[]): void;
export declare function validateLimits(groups: Record<string, UserFeedInput[]>): void;
export declare function validateAnimal(animal: AnimalRequirements): void;
export declare function validateRatios(input: DietFormulationInput): void;
/**
 * Entry point for Stage 2. Runs every business validator in order, cheapest
 * and most structural first, so a caller gets the most fundamental problem
 * first rather than a cascade of downstream errors. Never mutates `input`;
 * returns it unchanged so the caller can chain straight into the solver.
 */
export declare function validateBusinessRules(input: DietFormulationInput): DietFormulationInput;
//# sourceMappingURL=validateBusinessRules.d.ts.map