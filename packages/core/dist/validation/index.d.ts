import { DailyFeedIntakeResult } from '../consumption/index.js';
import { T as TraceContext } from '../trace-context-DWN1oawJ.js';
import '../trace-event-a2V6bU4C.js';
import 'zod';

interface ValidationIssue {
    /** Stable, machine-readable error code. */
    readonly code: string;
    /** Field path suitable for form-level and field-level errors. */
    readonly path: readonly (string | number)[];
    /** Human-readable message. */
    readonly message: string;
    readonly severity: "error" | "warning";
}
interface ValidationSuccess<T> {
    readonly valid: true;
    readonly value: T;
    readonly issues: readonly ValidationIssue[];
}
interface ValidationFailure {
    readonly valid: false;
    readonly value: never;
    readonly issues: readonly ValidationIssue[];
}
type ValidationResult<T> = ValidationSuccess<T> | ValidationFailure;
interface ValidatedAnimalInput {
    readonly species: string;
    readonly statusId: string;
    readonly parameters: Record<string, unknown>;
}
interface SpeciesUnknown {
    readonly kind: "unknown-species";
    readonly species: string;
}
interface SpeciesKnownButUnimplemented {
    readonly kind: "known-but-unimplemented";
    readonly species: string;
}
interface SpeciesNoStatuses {
    readonly kind: "no-statuses";
    readonly species: string;
}
interface SpeciesSupported {
    readonly kind: "supported";
    readonly species: string;
}
type SpeciesValidationSupport = SpeciesUnknown | SpeciesKnownButUnimplemented | SpeciesNoStatuses | SpeciesSupported;
interface NumericBounds {
    readonly min?: number;
    readonly max?: number;
    readonly enum?: readonly string[];
}
interface ConditionalRequirement {
    /** Human-readable description of the condition under which these fields are required. */
    readonly when: string;
    readonly required: readonly string[];
}
interface StatusInputRequirements {
    readonly exists: boolean;
    readonly species: string;
    readonly statusId: string;
    readonly required: readonly string[];
    readonly optional: readonly string[];
    readonly conditional: Record<string, ConditionalRequirement>;
    readonly types: Record<string, string>;
    readonly units: Record<string, string>;
    readonly bounds: Record<string, NumericBounds>;
    /** Rules that are not yet implemented (honest about gaps). */
    readonly unsupported: readonly string[];
}
interface ConfigIssue {
    readonly code: string;
    readonly message: string;
    readonly detail?: Record<string, unknown>;
}

declare const ValidationErrorCode: {
    readonly SPECIES_UNKNOWN: "SPECIES_UNKNOWN";
    readonly SPECIES_KNOWN_BUT_UNIMPLEMENTED: "SPECIES_KNOWN_BUT_UNIMPLEMENTED";
    readonly SPECIES_NO_SELECTABLE_STATUSES: "SPECIES_NO_SELECTABLE_STATUSES";
    readonly CONFIG_MISSING: "CONFIG_MISSING";
    readonly UNKNOWN_STATUS_ID: "UNKNOWN_STATUS_ID";
    readonly DISPLAY_NAME_NOT_ACCEPTED: "DISPLAY_NAME_NOT_ACCEPTED";
    readonly MISSING_REQUIRED_PARAMETER: "MISSING_REQUIRED_PARAMETER";
    readonly CONDITIONAL_REQUIRED: "CONDITIONAL_REQUIRED";
    readonly INVALID_PARAMETER_TYPE: "INVALID_PARAMETER_TYPE";
    readonly NON_FINITE_NUMBER: "NON_FINITE_NUMBER";
    readonly NUMERIC_OUT_OF_BOUNDS: "NUMERIC_OUT_OF_BOUNDS";
    readonly FORBIDDEN_FIELD_FOR_STATUS: "FORBIDDEN_FIELD_FOR_STATUS";
    readonly CROSS_FIELD_CONFLICT: "CROSS_FIELD_CONFLICT";
    readonly AGE_BELOW_FORMULATION_MINIMUM: "AGE_BELOW_FORMULATION_MINIMUM";
};
type ValidationErrorCode = (typeof ValidationErrorCode)[keyof typeof ValidationErrorCode];
declare const HorseValidationErrorCode: {
    readonly HORSE_INVALID_SPECIES: "HORSE_INVALID_SPECIES";
    readonly HORSE_UNKNOWN_STATUS_ID: "HORSE_UNKNOWN_STATUS_ID";
    readonly HORSE_DISPLAY_NAME_NOT_ACCEPTED: "HORSE_DISPLAY_NAME_NOT_ACCEPTED";
    readonly HORSE_MISSING_REQUIRED_PARAMETER: "HORSE_MISSING_REQUIRED_PARAMETER";
    readonly HORSE_INVALID_PARAMETER_TYPE: "HORSE_INVALID_PARAMETER_TYPE";
    readonly HORSE_NON_FINITE_NUMBER: "HORSE_NON_FINITE_NUMBER";
    readonly HORSE_NUMERIC_OUT_OF_BOUNDS: "HORSE_NUMERIC_OUT_OF_BOUNDS";
    readonly HORSE_CONDITIONAL_REQUIRED: "HORSE_CONDITIONAL_REQUIRED";
    readonly HORSE_FORBIDDEN_FIELD_FOR_STATUS: "HORSE_FORBIDDEN_FIELD_FOR_STATUS";
    readonly HORSE_CROSS_FIELD_CONFLICT: "HORSE_CROSS_FIELD_CONFLICT";
    readonly HORSE_AGE_BELOW_FORMULATION_MINIMUM: "HORSE_AGE_BELOW_FORMULATION_MINIMUM";
};
type HorseValidationErrorCode = (typeof HorseValidationErrorCode)[keyof typeof HorseValidationErrorCode];

/** Successful validation with an optional non-blocking warning. */
declare function ok<T>(value: T, issues?: readonly ValidationIssue[]): ValidationSuccess<T>;
/** Failed validation with one or more blocking errors. */
declare function fail(...issues: ValidationIssue[]): ValidationFailure;
/** Failed validation from an array of issues. */
declare function failWith(issues: readonly ValidationIssue[]): ValidationFailure;
/** Species is unknown — not a validation failure of user input, but an
 *  explicit unsupported result. */
declare function unknownSpecies(species: string): ValidationFailure;
/** Species is known but business rules are not implemented. */
declare function knownButUnimplemented(species: string): ValidationFailure;
/** Species has no selectable status IDs (e.g. Beef, Poultry). */
declare function noSelectableStatuses(species: string): ValidationFailure;
/** Canonical configuration is missing — distinguishes config problems from
 *  invalid user input. */
declare function configMissing(detail: Record<string, unknown>): ValidationFailure;
/** Builds a validation result that carries a species support classification
 *  alongside the validation outcome. */
declare function speciesSupportResult(support: SpeciesValidationSupport): ValidationFailure;

declare function classifySpecies(species: string): SpeciesValidationSupport;
/**
 * Validate animal input for a given species and status.
 *
 * Returns a ValidationResult<ValidatedAnimalInput>. For ordinary invalid user
 * input the result is `valid: false` with field-scoped issues — it never
 * throws. For unsupported species the result is an explicit structured
 * failure (never silently skipped).
 *
 * @param species — canonical species identifier
 * @param statusId — canonical status identifier (never a display label)
 * @param input — raw animal input parameters
 * @returns ValidationResult<ValidatedAnimalInput>
 */
declare function validateAnimalInput(species: string, statusId: string, input: Record<string, unknown>): ValidationResult<ValidatedAnimalInput>;
/**
 * Returns the input requirements for a species and status, or null when the
 * status does not exist for that species. Never throws for a missing status.
 */
declare function getStatusInputRequirements(species: string, statusId: string): {
    readonly exists: boolean;
    readonly requirements: unknown;
} | null;

interface ValidatedFeedEligibility {
    readonly species: string;
    readonly statusId: string;
    readonly feedId: string;
    readonly feedType: string;
    readonly feedGroup: "hay" | "conc";
    readonly enabled: boolean;
    readonly proportion: {
        readonly conc: number;
        readonly hay: number;
    };
}
interface FeedEligibilitySuccess {
    readonly valid: true;
    readonly value: ValidatedFeedEligibility;
    readonly issues: readonly ValidationIssue[];
}
interface FeedEligibilityFailure {
    readonly valid: false;
    readonly value: never;
    readonly issues: readonly ValidationIssue[];
}
type FeedEligibilityResult = FeedEligibilitySuccess | FeedEligibilityFailure;
interface CandidateFeedResult {
    readonly feedId: string;
    readonly result: FeedEligibilityResult;
}
interface CandidateListResult {
    readonly species: string;
    readonly statusId: string;
    readonly results: readonly CandidateFeedResult[];
    readonly enabled: readonly string[];
    readonly disabled: readonly string[];
}

declare const PipelineErrorCode: {
    readonly PIPELINE_INVALID_INPUT_STRUCTURE: "PIPELINE_INVALID_INPUT_STRUCTURE";
};
type PipelineErrorCode = (typeof PipelineErrorCode)[keyof typeof PipelineErrorCode];
interface PipelineInput {
    readonly species: string;
    readonly statusId: string;
    readonly parameters: Record<string, unknown>;
    readonly feedIds: readonly string[];
}
interface ValidatedBusinessInput {
    readonly species: string;
    readonly statusId: string;
    readonly parameters: ValidatedAnimalInput["parameters"];
    readonly eligibleFeeds: readonly string[];
    readonly disabledFeeds: readonly string[];
    readonly feedResults: readonly CandidateFeedResult[];
}
interface PipelineSuccess<T = ValidatedBusinessInput> {
    readonly valid: true;
    readonly value: T;
    readonly issues: readonly ValidationIssue[];
}
interface PipelineFailure {
    readonly valid: false;
    readonly value: never;
    readonly issues: readonly ValidationIssue[];
}
type PipelineResult<T = ValidatedBusinessInput> = PipelineSuccess<T> | PipelineFailure;

/**
 * Run the staged business input validation pipeline.
 *
 * Stages (in order):
 *   A — Input structure: species, statusId, parameters, feedIds shape checks.
 *   B — Animal status & parameters: validateAnimalInput(species, statusId,
 *       parameters). Short-circuits on failure — feed eligibility is NOT run.
 *   C — Feed eligibility: evaluateCandidateFeeds(species, statusId, feedIds).
 *       Per-feed failures are recorded; disabled feeds are listed but do not
 *       block the pipeline.
 *   D — Validated output: returns ValidatedBusinessInput when Stage B passed.
 *
 * Never throws for ordinary invalid input. Never coerces, defaults, drops, or
 * mutates inputs. Canonical IDs are preserved; display names are rejected by
 * the underlying validators.
 *
 * @param input — pipeline input (species, statusId, parameters, feedIds)
 * @returns PipelineResult<ValidatedBusinessInput>
 */
declare function validateBusinessInput(input: PipelineInput): PipelineResult;

/**
 * Validate business input, then only call dailyFeedIntake() when validation
 * passes. On validation failure, returns PipelineResult with valid: false and
 * does NOT invoke dailyFeedIntake().
 *
 * @param pipelineInput — species, statusId, parameters, feedIds
 * @param weightKg — actual animal weight in kilograms (passed through to DFI)
 * @param traceContext — optional opt-in trace context
 * @returns PipelineResult<DailyFeedIntakeResult>
 */
declare function validateAndCalculateDailyFeedIntake(pipelineInput: PipelineInput, weightKg: number, traceContext?: TraceContext): PipelineResult<DailyFeedIntakeResult>;

/**
 * Validate whether a canonical feed ID is eligible for a given species and
 * canonical status ID.
 *
 * Steps:
 *   1. Classify species (unknown / known-but-unimplemented / no-statuses /
 *      supported).
 *   2. Verify statusId is a canonical status ID for the species (not a
 *      display label).
 *   3. Look up diet proportions for the status. Missing -> CONFIG_MISSING
 *      (canonical config gap). Invalid (non-finite, negative, sum != 100) ->
 *      CONFIG_INVALID.
 *   4. Look up feed in the species catalog. Unknown ID -> UNKNOWN_FEED_ID;
 *      display label -> DISPLAY_NAME_NOT_ACCEPTED.
 *   5. Check feed classification (`type` field). Missing -> MISSING_CLASSIFICATION;
 *      unsupported -> UNSUPPORTED_CLASSIFICATION.
 *   6. Resolve diet group from classification. Check group proportion > 0;
 *      zero -> GROUP_NOT_ALLOWED.
 *   7. Return success with enabled: true.
 *
 * Never throws for ordinary invalid input. Never returns enabled: true when
 * eligibility cannot be established. Display names are checked only to produce
 * a helpful error message — they are never used for matching.
 *
 * @param species — canonical species identifier
 * @param statusId — canonical status identifier (never a display label)
 * @param feedId — canonical feed identifier (never a display label)
 * @returns FeedEligibilityResult
 */
declare function validateFeedEligibility(species: string, statusId: string, feedId: string): FeedEligibilityResult;
/**
 * Evaluate multiple candidate feeds using the same single-feed validator.
 * Returns one result per feed ID, preserving input order. Disabled candidates
 * are not filtered out — the caller decides how to present them (e.g. show
 * disabled options with reasons in a UI).
 *
 * @param species — canonical species identifier
 * @param statusId — canonical status identifier
 * @param feedIds — canonical feed identifiers to evaluate
 * @returns CandidateListResult with per-feed results and enabled/disabled lists
 */
declare function evaluateCandidateFeeds(species: string, statusId: string, feedIds: readonly string[]): CandidateListResult;

export { HorseValidationErrorCode, PipelineErrorCode, ValidationErrorCode, classifySpecies, configMissing, evaluateCandidateFeeds, fail, failWith, getStatusInputRequirements, knownButUnimplemented, noSelectableStatuses, ok, speciesSupportResult, unknownSpecies, validateAndCalculateDailyFeedIntake, validateAnimalInput, validateBusinessInput, validateFeedEligibility };
export type { CandidateFeedResult, CandidateListResult, ConditionalRequirement, ConfigIssue, FeedEligibilityFailure, FeedEligibilityResult, FeedEligibilitySuccess, NumericBounds, PipelineFailure, PipelineInput, PipelineResult, PipelineSuccess, SpeciesValidationSupport, StatusInputRequirements, ValidatedAnimalInput, ValidatedBusinessInput, ValidatedFeedEligibility, ValidationFailure, ValidationIssue, ValidationResult, ValidationSuccess };
