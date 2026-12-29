import { NutrientKey } from '@vetwo/nutrition-units';
import { RequirementsProvider, NutrientRequirementInput, NutrientRequirementOutput, NutrientRequirementEntry } from '../requirements/index.js';
import { DailyFeedIntakeInput, DailyFeedIntakeResult } from '../consumption/index.js';
import { AnimalStatusResultSuccess, Season } from '../animal-status/index.js';
import { HorseParameters } from '../animal-status/index.js';
import { T as TraceContext } from '../trace-context-DWN1oawJ.js';
import '@vetwo/units';
import 'zod';
import '../trace-event-a2V6bU4C.js';

declare const FormulationErrorCode: {
    readonly MISSING_ANIMAL_CONTEXT: "MISSING_ANIMAL_CONTEXT";
    readonly UNSUPPORTED_SPECIES: "UNSUPPORTED_SPECIES";
    readonly MISSING_CP_REQUIREMENT: "MISSING_CP_REQUIREMENT";
    readonly MISSING_DE_REQUIREMENT: "MISSING_DE_REQUIREMENT";
    readonly MISSING_DFI_LOWER: "MISSING_DFI_LOWER";
    readonly MISSING_DFI_UPPER: "MISSING_DFI_UPPER";
    readonly DFI_LOWER_GT_UPPER: "DFI_LOWER_GT_UPPER";
    readonly EMPTY_FEED_LIST: "EMPTY_FEED_LIST";
    readonly UNKNOWN_FEED_ID: "UNKNOWN_FEED_ID";
    readonly DUPLICATE_FEED_ID: "DUPLICATE_FEED_ID";
    readonly MISSING_CLASSIFICATION: "MISSING_CLASSIFICATION";
    readonly MISSING_CP_ANALYSIS: "MISSING_CP_ANALYSIS";
    readonly MISSING_DE_ANALYSIS: "MISSING_DE_ANALYSIS";
    readonly MISSING_DRY_MATTER: "MISSING_DRY_MATTER";
    readonly UNKNOWN_UNIT: "UNKNOWN_UNIT";
    readonly UNSUPPORTED_MEASUREMENT_BASIS: "UNSUPPORTED_MEASUREMENT_BASIS";
    readonly INCOMPATIBLE_UNIT_CONVERSION: "INCOMPATIBLE_UNIT_CONVERSION";
    readonly NON_FINITE_NUMERIC_VALUE: "NON_FINITE_NUMERIC_VALUE";
    readonly NEGATIVE_QUANTITY_OR_ANALYSIS: "NEGATIVE_QUANTITY_OR_ANALYSIS";
    readonly INVALID_DRY_MATTER_FRACTION: "INVALID_DRY_MATTER_FRACTION";
    readonly ENERGY_SYSTEM_MISMATCH: "ENERGY_SYSTEM_MISMATCH";
    readonly AMBIGUOUS_REQUIREMENT_SEMANTICS: "AMBIGUOUS_REQUIREMENT_SEMANTICS";
    readonly UNSUPPORTED_CAPABILITY: "UNSUPPORTED_CAPABILITY";
    readonly AMBIGUOUS_REQUIREMENT_SELECTION: "AMBIGUOUS_REQUIREMENT_SELECTION";
    readonly NON_CANONICAL_REQUIREMENT_KEY: "NON_CANONICAL_REQUIREMENT_KEY";
    readonly UNKNOWN_REQUIREMENT_SEMANTICS: "UNKNOWN_REQUIREMENT_SEMANTICS";
    readonly INVALID_REQUIREMENT_VALUE: "INVALID_REQUIREMENT_VALUE";
    readonly UNSUPPORTED_HORSE_SCENARIO: "UNSUPPORTED_HORSE_SCENARIO";
    readonly UNRESOLVED_MEASUREMENT_BASIS: "UNRESOLVED_MEASUREMENT_BASIS";
    readonly UPSTREAM_DOMAIN_FAILURE: "UPSTREAM_DOMAIN_FAILURE";
    readonly UPSTREAM_STATUS_FAILURE: "UPSTREAM_STATUS_FAILURE";
    readonly MISSING_REQUEST_ID: "MISSING_REQUEST_ID";
    readonly INVALID_REQUEST_ID: "INVALID_REQUEST_ID";
    readonly UNSUPPORTED_REQUEST_SCHEMA_VERSION: "UNSUPPORTED_REQUEST_SCHEMA_VERSION";
    readonly INVALID_SELECTED_ITEM_ID: "INVALID_SELECTED_ITEM_ID";
    readonly INVALID_SOURCE_FEED_IDENTITY: "INVALID_SOURCE_FEED_IDENTITY";
    readonly MISSING_FEED_SOURCE_REFERENCE: "MISSING_FEED_SOURCE_REFERENCE";
    readonly DUPLICATE_SELECTED_ITEM_ID: "DUPLICATE_SELECTED_ITEM_ID";
    readonly DUPLICATE_SOURCE_FEED_IDENTITY: "DUPLICATE_SOURCE_FEED_IDENTITY";
    readonly CONFLICTING_SOURCE_FEED_IDENTITY: "CONFLICTING_SOURCE_FEED_IDENTITY";
    readonly FEED_ID_SHARED_ACROSS_NAMESPACES: "FEED_ID_SHARED_ACROSS_NAMESPACES";
    readonly UNRESOLVED_FEED_CLASSIFICATION: "UNRESOLVED_FEED_CLASSIFICATION";
    readonly MISSING_FEED_CP_ANALYSIS: "MISSING_FEED_CP_ANALYSIS";
    readonly MISSING_FEED_DE_ANALYSIS: "MISSING_FEED_DE_ANALYSIS";
    readonly MISSING_FEED_DM_ANALYSIS: "MISSING_FEED_DM_ANALYSIS";
    readonly INVALID_FEED_NUTRIENT_ANALYSIS: "INVALID_FEED_NUTRIENT_ANALYSIS";
    readonly AMBIGUOUS_FEED_NUTRIENT_ANALYSIS: "AMBIGUOUS_FEED_NUTRIENT_ANALYSIS";
    readonly UNKNOWN_FEED_NUTRIENT_UNIT: "UNKNOWN_FEED_NUTRIENT_UNIT";
    readonly UNSUPPORTED_FEED_MEASUREMENT_BASIS: "UNSUPPORTED_FEED_MEASUREMENT_BASIS";
    readonly MISSING_HORSE_SNAPSHOT: "MISSING_HORSE_SNAPSHOT";
    readonly INCOMPLETE_HORSE_SNAPSHOT: "INCOMPLETE_HORSE_SNAPSHOT";
    readonly UNRESOLVED_CP_REQUIREMENT: "UNRESOLVED_CP_REQUIREMENT";
    readonly UNRESOLVED_DE_REQUIREMENT: "UNRESOLVED_DE_REQUIREMENT";
    readonly UNRESOLVED_DFI_LOWER: "UNRESOLVED_DFI_LOWER";
    readonly UNRESOLVED_DFI_UPPER: "UNRESOLVED_DFI_UPPER";
    readonly UNSUPPORTED_FORMULATION_SETTING: "UNSUPPORTED_FORMULATION_SETTING";
    readonly INVALID_REQUEST_STRUCTURE: "INVALID_REQUEST_STRUCTURE";
    readonly INCONSISTENT_REQUEST_COMPLETENESS: "INCONSISTENT_REQUEST_COMPLETENESS";
    readonly INCONSISTENT_HORSE_REFERENCE: "INCONSISTENT_HORSE_REFERENCE";
    readonly INCONSISTENT_REQUIREMENT_OBSERVATION: "INCONSISTENT_REQUIREMENT_OBSERVATION";
    readonly FEED_INPUT_MUTATED: "FEED_INPUT_MUTATED";
    readonly INVALID_FEED_DM_VALUE: "INVALID_FEED_DM_VALUE";
    readonly MISSING_REQUIREMENT_OBSERVATIONS: "MISSING_REQUIREMENT_OBSERVATIONS";
    readonly QUANTITY_BASIS_NOT_DECLARED: "QUANTITY_BASIS_NOT_DECLARED";
    readonly UNSUPPORTED_QUANTITY_BASIS: "UNSUPPORTED_QUANTITY_BASIS";
    readonly MISSING_DM_FOR_NORMALIZATION: "MISSING_DM_FOR_NORMALIZATION";
    readonly NORMALIZATION_BASIS_CONFLICT: "NORMALIZATION_BASIS_CONFLICT";
    readonly UNSUPPORTED_REQUIREMENT_SEMANTICS: "UNSUPPORTED_REQUIREMENT_SEMANTICS";
    readonly UNRESOLVED_REQUIREMENT_TIME_BASIS: "UNRESOLVED_REQUIREMENT_TIME_BASIS";
    readonly MISSING_COEFFICIENT_SET: "MISSING_COEFFICIENT_SET";
    readonly MISSING_VARIABLE_SET: "MISSING_VARIABLE_SET";
    readonly MISSING_NUTRIENT_COEFFICIENT: "MISSING_NUTRIENT_COEFFICIENT";
    readonly UNKNOWN_NUTRIENT_ID: "UNKNOWN_NUTRIENT_ID";
    readonly UNKNOWN_COEFFICIENT_ITEM_ID: "UNKNOWN_COEFFICIENT_ITEM_ID";
    readonly MISSING_COEFFICIENT_VARIABLE_ASSOCIATION: "MISSING_COEFFICIENT_VARIABLE_ASSOCIATION";
    readonly INCONSISTENT_SELECTED_ITEM_IDENTITY: "INCONSISTENT_SELECTED_ITEM_IDENTITY";
    readonly UNSUPPORTED_VARIABLE_QUANTITY: "UNSUPPORTED_VARIABLE_QUANTITY";
    readonly INVALID_MODEL_INPUT: "INVALID_MODEL_INPUT";
    readonly MISSING_DFI_CONSTRAINT: "MISSING_DFI_CONSTRAINT";
    readonly MISSING_CP_CONSTRAINT: "MISSING_CP_CONSTRAINT";
    readonly MISSING_DE_CONSTRAINT: "MISSING_DE_CONSTRAINT";
    readonly DUPLICATE_MODEL_ID: "DUPLICATE_MODEL_ID";
    readonly UNKNOWN_MODEL_VARIABLE: "UNKNOWN_MODEL_VARIABLE";
    readonly MISSING_OBJECTIVE_POLICY: "MISSING_OBJECTIVE_POLICY";
    readonly OBJECTIVE_POLICY_UNRESOLVED: "OBJECTIVE_POLICY_UNRESOLVED";
    readonly UNSUPPORTED_OBJECTIVE_TYPE: "UNSUPPORTED_OBJECTIVE_TYPE";
    readonly UNSUPPORTED_OBJECTIVE_DIRECTION: "UNSUPPORTED_OBJECTIVE_DIRECTION";
    readonly MISSING_OBJECTIVE_COEFFICIENT: "MISSING_OBJECTIVE_COEFFICIENT";
    readonly NON_FINITE_OBJECTIVE_COEFFICIENT: "NON_FINITE_OBJECTIVE_COEFFICIENT";
    readonly INCOMPATIBLE_OBJECTIVE_CURRENCY: "INCOMPATIBLE_OBJECTIVE_CURRENCY";
    readonly INCOMPATIBLE_OBJECTIVE_QUANTITY_BASIS: "INCOMPATIBLE_OBJECTIVE_QUANTITY_BASIS";
    readonly MISSING_PRICE_CONVERSION: "MISSING_PRICE_CONVERSION";
    readonly MISSING_COST_CONTRACT: "MISSING_COST_CONTRACT";
    readonly INVALID_MODEL_BOUNDS: "INVALID_MODEL_BOUNDS";
    readonly INCONSISTENT_MODEL_IDENTITY: "INCONSISTENT_MODEL_IDENTITY";
    readonly UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY: "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY";
    readonly MODEL_INFEASIBLE_PROVEN: "MODEL_INFEASIBLE_PROVEN";
    readonly OBJECTIVE_UNBOUNDED: "OBJECTIVE_UNBOUNDED";
    readonly SOLVER_INVALID_OPTIONS: "SOLVER_INVALID_OPTIONS";
    readonly SOLVER_GATE_NOT_READY: "SOLVER_GATE_NOT_READY";
    readonly SOLVER_TRANSLATION_FAILED: "SOLVER_TRANSLATION_FAILED";
    readonly SOLVER_BACKEND_UNAVAILABLE: "SOLVER_BACKEND_UNAVAILABLE";
    readonly SOLVER_RESULT_MALFORMED: "SOLVER_RESULT_MALFORMED";
    readonly SOLVER_VERIFICATION_FAILED: "SOLVER_VERIFICATION_FAILED";
    readonly SOLVER_STATUS_UNSUPPORTED: "SOLVER_STATUS_UNSUPPORTED";
    readonly MODEL_IDENTITY_UNAVAILABLE: "MODEL_IDENTITY_UNAVAILABLE";
    readonly RECONSTRUCTION_CONSTRAINT_VIOLATION: "RECONSTRUCTION_CONSTRAINT_VIOLATION";
    readonly RECONSTRUCTION_OBJECTIVE_MISMATCH: "RECONSTRUCTION_OBJECTIVE_MISMATCH";
    readonly RECONSTRUCTION_POLICY_VIOLATION: "RECONSTRUCTION_POLICY_VIOLATION";
    readonly RECONSTRUCTION_NUMERICAL_POLICY_UNAVAILABLE: "RECONSTRUCTION_NUMERICAL_POLICY_UNAVAILABLE";
    readonly RECONSTRUCTION_NUMERICAL_VERIFICATION_FAILED: "RECONSTRUCTION_NUMERICAL_VERIFICATION_FAILED";
    readonly RECONSTRUCTION_RESULT_UNAVAILABLE: "RECONSTRUCTION_RESULT_UNAVAILABLE";
};
type FormulationErrorCode = (typeof FormulationErrorCode)[keyof typeof FormulationErrorCode];
type ErrorSeverity = "fatal" | "error" | "warning";
interface FormulationErrorEntry {
    /** Stable error code. */
    readonly code: FormulationErrorCode;
    /** Severity of the error. */
    readonly severity: ErrorSeverity;
    /** Relevant feed identifier, when applicable. */
    readonly feedId?: string;
    /** Relevant animal identifier, when applicable. */
    readonly animalId?: string;
    /** Field path for locating the offending input (e.g. "analyses[0].cp"). */
    readonly fieldPath?: string;
    /** Human-readable message. */
    readonly message: string;
    /** Whether the error blocks progression to the next pipeline step. */
    readonly blocksProgression: boolean;
    /** Source information needed to investigate the error. */
    readonly source?: {
        readonly file?: string;
        readonly field?: string;
        readonly value?: unknown;
        readonly dataset?: string;
    };
    /** Phase 12: model identifier, when the diagnostic is model-scoped. */
    readonly modelId?: string;
    /** Phase 12: variable identifier, when the diagnostic is variable-scoped. */
    readonly variableId?: string;
    /** Phase 12: constraint identifier, when the diagnostic is constraint-scoped. */
    readonly constraintId?: string;
    /** Phase 12: objective identifier/context, when the diagnostic is objective-scoped. */
    readonly objectiveId?: string;
    /** Phase 12: expected value, when the diagnostic compares an expectation. */
    readonly expected?: unknown;
    /** Phase 12: actual value, when the diagnostic compares an observed value. */
    readonly actual?: unknown;
    /** Phase 12: expected unit, when applicable. */
    readonly expectedUnit?: string;
    /** Phase 12: actual unit, when applicable. */
    readonly actualUnit?: string;
    /** Phase 12: quantity basis, when applicable. */
    readonly basis?: string;
}
declare class FormulationError extends Error {
    readonly code: FormulationErrorCode;
    readonly severity: ErrorSeverity;
    readonly feedId?: string;
    readonly animalId?: string;
    readonly fieldPath?: string;
    readonly blocksProgression: boolean;
    readonly source?: FormulationErrorEntry["source"];
    constructor(entry: FormulationErrorEntry);
}
/** Outcome of a validation pass. */
interface ValidationOutcome {
    readonly valid: boolean;
    readonly errors: ReadonlyArray<FormulationErrorEntry>;
    /** Whether collection stopped early at the first unsafe condition. */
    readonly stoppedEarly: boolean;
    readonly stoppedAtCode?: FormulationErrorCode;
}
declare function fatalError(code: FormulationErrorCode, message: string, options?: {
    readonly feedId?: string;
    readonly animalId?: string;
    readonly fieldPath?: string;
    readonly source?: FormulationErrorEntry["source"];
    readonly variableId?: string;
    readonly constraintId?: string;
    readonly objectiveId?: string;
    readonly expected?: unknown;
    readonly actual?: unknown;
    readonly expectedUnit?: string;
    readonly actualUnit?: string;
    readonly basis?: string;
}): FormulationErrorEntry;
declare function warningError(code: FormulationErrorCode, message: string, options?: {
    readonly feedId?: string;
    readonly animalId?: string;
    readonly fieldPath?: string;
    readonly source?: FormulationErrorEntry["source"];
    readonly variableId?: string;
    readonly constraintId?: string;
    readonly objectiveId?: string;
    readonly expected?: unknown;
    readonly actual?: unknown;
    readonly expectedUnit?: string;
    readonly actualUnit?: string;
    readonly basis?: string;
}): FormulationErrorEntry;

/** A value that is present and valid. */
interface Present<ValueType> {
    readonly kind: "present";
    readonly value: ValueType;
}
/** Data is absent / missing; must not be interpreted as zero. */
interface Missing {
    readonly kind: "missing";
}
/** Data is not applicable for this context. */
interface NotAvailable {
    readonly kind: "notAvailable";
}
/** A numeric analysis value with explicit presence, unit, and measurement basis. */
type NutrientAnalysis<ValueType extends number | undefined = number> = (Present<ValueType> & {
    readonly unit: string;
    readonly basis: "asFed" | "DM";
}) | Missing | NotAvailable;
declare function isPresent<ValueType extends number | undefined>(analysis: NutrientAnalysis<ValueType>): analysis is Present<ValueType> & {
    readonly unit: string;
    readonly basis: "asFed" | "DM";
};
declare function isMissing(analysis: NutrientAnalysis): analysis is Missing;
declare function isNotAvailable(analysis: NutrientAnalysis): analysis is NotAvailable;
/** Dry matter information for a feed, preserving original unit and basis. */
interface DryMatterInfo {
    readonly value: number;
    /** Original unit symbol as declared by the source (e.g. "%"). */
    readonly unit: string;
    /** Measurement basis of the value. */
    readonly basis: "asFed" | "DM";
    /** Source reference or provenance. */
    readonly source?: string;
}
/** Stable reference to a feed in a catalog. */
interface FeedReference {
    /** Stable, canonical feed identifier (lowercase snake_case). */
    readonly feedId: string;
    /** Human-readable display name (informational only, never a lookup key). */
    readonly displayName?: string;
    /** Species/catalog scope where applicable (e.g. "horse", "shared"). */
    readonly speciesScope: string;
    /** Classification from source data (e.g. "roughage", "energy", "protein", "mineral"). */
    readonly classification: string;
    /** Source reference or provenance when available. */
    readonly sourceRef?: string;
}
/** Analysis of a single feed, with original units and bases preserved. */
interface FeedAnalysis {
    readonly feedId: string;
    /** Crude protein analysis. */
    readonly cp: NutrientAnalysis<number>;
    /** Digestible energy analysis for horse formulation. */
    readonly de: NutrientAnalysis<number>;
    /** Dry matter information when required for conversion (optional because source may omit it). */
    readonly dryMatter?: DryMatterInfo;
    /** Source reference or provenance. */
    readonly source?: string;
}
/** Requirement semantics discriminated union. */
type RequirementSemantics = "minimum" | "maximum" | "range" | "target";
/** A single nutrient requirement with unit, basis, and semantics. */
interface Requirement<ValueType extends number = number> {
    readonly semantics: RequirementSemantics;
    readonly value: ValueType;
    /** Unit symbol (e.g. "g/day", "kg/day", "Mcal/day", "Mcal/kg"). */
    readonly unit: string;
    /** Measurement basis when applicable (e.g. "DM", "asFed"). Undefined when not specified by source. */
    readonly basis?: "asFed" | "DM";
    /** Source/provenance information sufficient to trace back to the requirement API. */
    readonly source?: string;
}
/** Reference to the resolved animal context. */
interface HorseReference {
    readonly species: "horse";
    /** Resolved animal status id (e.g. "adult_average"). */
    readonly statusId: string;
    /** Body weight in kilograms used for requirement lookup. */
    readonly weightKg: number;
    /** Source/provenance of the animal context. */
    readonly source?: string;
}
/**
 * Horse CP, DE, and DFI requirement snapshot.
 *
 * Phase 01 fields (`horse`, `cp`, `de`, `dfiLower`, `dfiUpper`, `source`) are
 * preserved. CP/DE/DFI bounds are `Requirement<number>` when available and the
 * explicit `Missing` sentinel otherwise; missing data is never replaced with
 * zero. Phase 03 adds optional `state`, `diagnostics`, and `observations`.
 */
interface HorseRequirementSnapshot {
    readonly horse: HorseReference;
    /** Crude protein requirement (daily total) when available. */
    readonly cp: Requirement<number> | Missing;
    /** Digestible energy requirement (daily total) when available. */
    readonly de: Requirement<number> | Missing;
    /** Daily feed intake lower bound (kg/day as-fed) when available. */
    readonly dfiLower: Requirement<number> | Missing;
    /** Daily feed intake upper bound (kg/day as-fed) when available. */
    readonly dfiUpper: Requirement<number> | Missing;
    /** Overall source/provenance for the snapshot. */
    readonly source?: string;
    /** Adapter result state (Phase 03); absent for legacy/Phase 01 snapshots. */
    readonly state?: RequirementsAdapterState;
    /** Structured diagnostics (Phase 03). */
    readonly diagnostics?: ReadonlyArray<FormulationErrorEntry>;
    /** Extracted observations (Phase 03). */
    readonly observations?: HorseRequirementsObservations;
}
/** Explicit formulation settings when supported. */
interface FormulationSettings {
    readonly quantityBasis?: "kgDMPerDay" | "kgAsFedPerDay";
    readonly objectivePolicy?: "feasibility" | "cost";
}
/** Raw formulation request input. */
interface RawFormulationRequest {
    readonly horse: HorseReference;
    /** Selected feeds as explicit catalog references. */
    readonly selectedFeeds: ReadonlyArray<FeedReference>;
    /** Feed analyses keyed by feed id, or references to them. */
    readonly analyses: ReadonlyArray<FeedAnalysis>;
    /** Explicit formulation settings when supported. */
    readonly settings?: FormulationSettings;
    /** Relevant source identifiers for traceability. */
    readonly sourceIds?: ReadonlyArray<string>;
}
/** Brand marker to distinguish validated input from raw input. */
declare const __validatedFormulationInputBrand: unique symbol;
/** Validated formulation input — guarantees structural and domain checks passed. */
interface ValidatedFormulationInput {
    readonly [__validatedFormulationInputBrand]: never;
    readonly horse: HorseReference;
    readonly selectedFeeds: ReadonlyArray<FeedReference>;
    readonly analyses: ReadonlyArray<FeedAnalysis>;
    readonly settings: Required<FormulationSettings>;
    readonly sourceIds: ReadonlyArray<string>;
}
/** Type-level helper: guarantees this is validated input, not raw. */
type IsValidatedFormulationInput<T> = T extends ValidatedFormulationInput ? true : false;
/** Traceability link from a normalized value to its original. */
interface ValueTraceability {
    readonly originalValue: number;
    readonly originalUnit: string;
    readonly originalBasis?: "asFed" | "DM";
    readonly source?: string;
}
/** Provenance for a Phase 06 as-fed normalized value. */
interface NormalizationTraceability {
    /** Original numeric value, unit, and basis. */
    readonly originalValue: number;
    readonly originalUnit: string;
    readonly originalBasis: "asFed" | "DM";
    /** Normalized numeric value, unit, and basis. */
    readonly normalizedValue: number;
    readonly normalizedUnit: string;
    readonly normalizedBasis: "asFed";
    /** Stable feed identity and request-local selection id. */
    readonly feedId: string;
    readonly itemId: string;
    /** Request field path of the source value. */
    readonly fieldPath: string;
    /** Source dataset/provenance for the original value. */
    readonly source: string;
    /** Human-readable transform description (not a calculation). */
    readonly transform: string;
    /** Optional observation evidence (for horse requirements/DFI). */
    readonly evidence?: string;
}
/** Normalized CP coefficient (g CP per kg as-fed). */
interface NormalizedCPCoefficient {
    readonly feedId: string;
    readonly itemId: string;
    /** CP concentration in g/kg as-fed. */
    readonly value: number;
    readonly unit: "g/kg";
    readonly basis: "asFed";
    readonly traceability: NormalizationTraceability;
}
/** Normalized DE coefficient (Mcal DE per kg as-fed). */
interface NormalizedDECoefficient {
    readonly feedId: string;
    readonly itemId: string;
    /** DE concentration in Mcal/kg as-fed. */
    readonly value: number;
    readonly unit: "Mcal/kg";
    readonly basis: "asFed";
    readonly traceability: NormalizationTraceability;
}
/** Normalized DFI bound on the as-fed basis. */
interface NormalizedDFIBound {
    readonly value: number;
    readonly unit: "kg/day";
    readonly basis: "asFed";
    readonly semantics: "minimum" | "maximum";
    readonly traceability: NormalizationTraceability;
}
/** Normalized formulation input on the single as-fed basis. */
interface NormalizedFormulationInput {
    readonly horse: HorseReference;
    /** Canonical Phase 06 quantity basis: kg/day as-fed. */
    readonly quantityBasis: "kgAsFedPerDay";
    /** Feed decision variables in request order; repeated selections remain distinct. */
    readonly feeds: ReadonlyArray<{
        readonly itemId: string;
        readonly feedId: string;
        readonly displayName?: string;
    }>;
    /** CP coefficients in g/kg as-fed, aligned with feeds by index/itemId. */
    readonly cpCoefficients: ReadonlyArray<NormalizedCPCoefficient>;
    /** DE coefficients in Mcal/kg as-fed, aligned with feeds by index/itemId. */
    readonly deCoefficients: ReadonlyArray<NormalizedDECoefficient>;
    /** DFI lower bound in kg/day as-fed. */
    readonly dfiLower: NormalizedDFIBound;
    /** DFI upper bound in kg/day as-fed. */
    readonly dfiUpper: NormalizedDFIBound;
    /** CP daily-total requirement (g/day, minimum). */
    readonly cpRequirement: Requirement<number>;
    /** DE daily-total requirement (Mcal/day, minimum). */
    readonly deRequirement: Requirement<number>;
    /** Traceability to original values, units, bases, and sources. */
    readonly traceability: ReadonlyArray<NormalizationTraceability>;
}
/** Feed-to-variable mapping entry. */
interface FeedVariableMapping {
    readonly feedId: string;
    /** Stable LP variable identifier (e.g. "f0"). */
    readonly variableId: string;
}
/** Constraint identifier with provenance. */
interface ConstraintReference {
    readonly constraintId: string;
    readonly description: string;
    readonly provenance?: string;
}
/** Optimization model handoff contract. */
interface OptimizationModelHandoff {
    readonly feedToVariable: ReadonlyArray<FeedVariableMapping>;
    readonly constraintReferences: ReadonlyArray<ConstraintReference>;
    readonly nutrientIdentifiers: ReadonlyArray<{
        readonly nutrientKey: NutrientKey;
        readonly unit: string;
        readonly basis?: "asFed" | "DM";
    }>;
    /** Units of decision variables and coefficients. */
    readonly units: {
        readonly variable: string;
        readonly cpCoefficient: string;
        readonly deCoefficient: string;
        readonly dfiBound: string;
        readonly cpRequirement: string;
        readonly deRequirement: string;
    };
    /** Constraint bounds. */
    readonly bounds: {
        readonly dfiLower: number;
        readonly dfiUpper: number;
        readonly cpRequirement: number;
        readonly deRequirement: number;
    };
    /** Objective policy — explicit future decision, not implemented here. */
    readonly objectivePolicy: "feasibility" | "cost" | "undecided";
    /** Provenance needed to explain a constraint after solving. */
    readonly provenance: ReadonlyArray<ValueTraceability>;
}
/** Solver statuses the domain distinguishes. */
type SolverStatus = "optimal" | "feasibleNotOptimal" | "infeasible" | "unbounded" | "interrupted" | "solverError" | "invalidOutput";
/** Solver result handoff, referencing existing typed solver result where possible. */
interface SolverResultHandoff {
    readonly status: SolverStatus;
    /** Variable values keyed by variable id, present only when a solution exists. */
    readonly variableValues?: ReadonlyMap<string, number>;
    readonly objectiveValue?: number;
    /** Solver diagnostics and messages. */
    readonly diagnostics: ReadonlyArray<{
        readonly code: string;
        readonly message: string;
        readonly severity: "info" | "warning" | "error";
    }>;
    /** Mapping gaps: statuses or fields not supported by the adapter. */
    readonly mappingGaps: ReadonlyArray<string>;
}
/** Per-feed daily contribution. */
interface FeedFormulationRow {
    readonly feedId: string;
    readonly displayName?: string;
    /** Daily quantity on the normalized basis. */
    readonly quantity: number;
    /** Unit of the quantity (matches quantity basis). */
    readonly quantityUnit: string;
    /** Daily CP contribution. */
    readonly cpContribution: number;
    /** Daily DE contribution. */
    readonly deContribution: number;
}
/** Requirement comparison outcome. */
interface RequirementComparison {
    readonly nutrientKey: "cp" | "de";
    readonly requirement: Requirement<number>;
    readonly actual: number;
    readonly unit: string;
    readonly met: boolean | undefined;
    readonly margin?: number;
}
/** Verification status of the formulation. */
type VerificationStatus = "verified" | "partial" | "failed" | "notVerified";
/** Successful formulation result. */
interface FormulationSuccess {
    readonly ok: true;
    readonly solverStatus: SolverStatus;
    readonly rows: ReadonlyArray<FeedFormulationRow>;
    readonly totals: {
        readonly dailyIntake: number;
        readonly dailyIntakeUnit: string;
        readonly totalCP: number;
        readonly totalCPUnit: string;
        readonly totalDE: number;
        readonly totalDEUnit: string;
    };
    readonly requirementComparisons: ReadonlyArray<RequirementComparison>;
    readonly verificationStatus: VerificationStatus;
    readonly warnings: ReadonlyArray<{
        readonly code: string;
        readonly message: string;
        readonly severity: "info" | "warning";
    }>;
    readonly provenance: ReadonlyArray<ValueTraceability>;
}
/** Failed formulation result — must not contain fabricated zero-valued rows. */
interface FormulationFailure {
    readonly ok: false;
    readonly solverStatus: SolverStatus;
    readonly errorCode: string;
    readonly errorMessage: string;
    readonly rows: never;
    readonly warnings: ReadonlyArray<{
        readonly code: string;
        readonly message: string;
        readonly severity: "info" | "warning";
    }>;
    readonly provenance: ReadonlyArray<ValueTraceability>;
}
type FormulationResult = FormulationSuccess | FormulationFailure;
/** A single table row for the formulation table. */
interface PresentationTableRow {
    readonly feedId: string;
    readonly feedName: string;
    /** Daily quantity on the normalized basis. */
    readonly dailyQuantity: number;
    /** Daily quantity unit (normalized basis). */
    readonly dailyQuantityUnit: string;
    /** As-fed quantity when a valid conversion is available. */
    readonly asFedQuantity?: number;
    /** As-fed quantity unit. */
    readonly asFedQuantityUnit?: string;
    /** CP contribution in g/day or approved display unit. */
    readonly cpContribution: number;
    /** CP contribution unit. */
    readonly cpContributionUnit: string;
    /** DE contribution in Mcal/day or approved display unit. */
    readonly deContribution: number;
    /** DE contribution unit. */
    readonly deContributionUnit: string;
}
/** Presentation model for the formulation table. */
interface PresentationModel {
    readonly rows: ReadonlyArray<PresentationTableRow>;
    readonly totals: {
        readonly dailyIntake: number;
        readonly dailyIntakeUnit: string;
        readonly totalCP: number;
        readonly totalCPUnit: string;
        readonly totalDE: number;
        readonly totalDEUnit: string;
    };
    readonly dfiRange: {
        readonly lower: number;
        readonly upper: number;
        readonly unit: string;
    };
    readonly requirementComparisons: ReadonlyArray<RequirementComparison>;
    readonly status: VerificationStatus;
    readonly warnings: ReadonlyArray<{
        readonly code: string;
        readonly message: string;
        readonly severity: "info" | "warning";
    }>;
}
/** Adapter result state. */
type RequirementsAdapterState = "complete" | "partial" | "failed";
/** Observation of a single CP or DE requirement extracted from the upstream API. */
interface RequirementObservation {
    readonly nutrientKey: "cp" | "de";
    /** Classified semantics; "unresolved" never enters a usable snapshot. */
    readonly semantics: RequirementSemantics | "unresolved";
    /** Daily total used by the snapshot (original source daily value when available). */
    readonly value: number;
    /** Daily-total unit (e.g. "g/day", "Mcal/day"). */
    readonly unit: string;
    /** Reported value/unit returned by the resolver (may be reporting-normalized). */
    readonly reportedValue: number;
    readonly reportedUnit: string;
    /** Source value/unit before reporting normalization, when declared. */
    readonly sourceValue?: number;
    readonly sourceUnit?: string;
    /** Human-readable provenance/normalization explanation (no recomputation). */
    readonly normalization?: string;
    /** Optional reporting basis metadata ("asFed" | "DM"). */
    readonly basis?: "asFed" | "DM";
    /** Daily total vs. unresolved; "unknown" only when no daily total was declared. */
    readonly timeBasis: "dailyTotal" | "unknown";
    readonly semanticEvidence?: string;
    readonly identity?: NutrientKey;
    readonly source?: string;
    readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
}
/** Observation of the horse daily feed intake bounds. */
interface DfiObservation {
    readonly species: "horse";
    readonly statusId: string;
    readonly weightKg: number;
    /** Original consumption percentage range (source values, unconverted). */
    readonly consumptionRange: {
        readonly lowEnd: number;
        readonly highEnd: number;
        readonly unit: "%";
    };
    /** Daily feed intake range in kg/day as-fed. */
    readonly dailyFeedIntake: {
        readonly lowEnd: number;
        readonly highEnd: number;
        readonly unit: "kg/day";
    };
    /** Measurement basis of the kg/day bounds. */
    readonly basis: "asFed" | "DM" | "unresolved";
    readonly basisEvidence?: string;
    readonly source?: string;
    readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
}
/** Extracted observations grouped by nutrient/constraint. */
interface HorseRequirementsObservations {
    cp?: RequirementObservation;
    de?: RequirementObservation;
    dfi?: DfiObservation;
}
/** Common adapter result fields. */
interface HorseRequirementsAdapterBase {
    readonly state: RequirementsAdapterState;
    readonly observations: HorseRequirementsObservations;
    readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
}
/** Complete: CP, DE, and both DFI bounds obtained and valid; usable for formulation. */
interface HorseRequirementsAdapterComplete extends HorseRequirementsAdapterBase {
    readonly state: "complete";
    readonly horse: HorseReference;
    readonly snapshot: HorseRequirementSnapshot;
}
/** Partial: some information preserved, but one or more required items are missing/ambiguous/invalid; not usable. */
interface HorseRequirementsAdapterPartial extends HorseRequirementsAdapterBase {
    readonly state: "partial";
    readonly horse: HorseReference;
    readonly snapshot: HorseRequirementSnapshot;
}
/** Failed: no usable snapshot; any partial snapshot is preserved when available. */
interface HorseRequirementsAdapterFailed extends HorseRequirementsAdapterBase {
    readonly state: "failed";
    readonly horse?: HorseReference;
    readonly snapshot?: HorseRequirementSnapshot;
}
type HorseRequirementsAdapterResult = HorseRequirementsAdapterComplete | HorseRequirementsAdapterPartial | HorseRequirementsAdapterFailed;

/** Source info type shared across guard options. */
type ErrorSource = FormulationErrorEntry["source"];
/** Assert a nutrient analysis is present; throw if missing or not available. */
declare function assertPresent<ValueType extends number>(analysis: NutrientAnalysis<ValueType>, options?: {
    readonly feedId?: string;
    readonly fieldPath?: string;
    readonly source?: ErrorSource;
}): asserts analysis is Extract<NutrientAnalysis<ValueType>, {
    readonly kind: "present";
}>;
/** Assert a value is a finite number. */
declare function assertFiniteNumber(value: unknown, options?: {
    readonly feedId?: string;
    readonly animalId?: string;
    readonly fieldPath?: string;
    readonly source?: ErrorSource;
}): asserts value is number;
/** Assert a number is non-negative (>= 0). */
declare function assertNonNegative(value: number, options?: {
    readonly feedId?: string;
    readonly animalId?: string;
    readonly fieldPath?: string;
    readonly source?: ErrorSource;
}): void;
/** Assert a dry matter fraction is valid (0 < fraction <= 1). */
declare function assertValidDryMatterFraction(fraction: number, options?: {
    readonly feedId?: string;
    readonly fieldPath?: string;
    readonly source?: ErrorSource;
}): void;
/** Set of units known to be supported for formulation contracts. */
declare const SUPPORTED_UNITS: ReadonlySet<string>;
/** Assert a unit symbol is supported. */
declare function assertUnitSupported(unit: string, options?: {
    readonly feedId?: string;
    readonly fieldPath?: string;
    readonly source?: ErrorSource;
}): void;
/** Set of supported measurement bases. */
declare const SUPPORTED_BASES: ReadonlySet<"asFed" | "DM">;
/** Assert a measurement basis is supported. */
declare function assertBasisSupported(basis: "asFed" | "DM" | undefined, options?: {
    readonly feedId?: string;
    readonly fieldPath?: string;
    readonly source?: ErrorSource;
}): asserts basis is "asFed" | "DM";
/** Assert DFI lower bound <= upper bound, both finite and non-negative. */
declare function assertDfiBounds(lower: number, upper: number, options?: {
    readonly animalId?: string;
    readonly fieldPath?: string;
    readonly source?: ErrorSource;
}): void;

/** Recognized classification taxonomy values for horse feeds. */
type FeedClassification = "roughage" | "energy" | "protein" | "mineral_calcium" | "mineral_phosphorus";
/** Set of recognized feed classification values (source: structured `type` field). */
declare const RECOGNIZED_CLASSIFICATIONS: ReadonlySet<FeedClassification>;
/** Classification status discriminated union. */
type ClassificationStatus = "known" | "unknown" | "missing" | "conflicting";
/** Source record classification field value — may be a single value or an array. */
interface ClassificationSourceValue {
    readonly raw: string | ReadonlyArray<string>;
    readonly fieldPath: string;
    readonly source: string;
}
/** Classification outcome with diagnostics preserved explicitly. */
interface FeedClassificationResult {
    readonly status: ClassificationStatus;
    readonly classification?: FeedClassification;
    readonly conflictingValues?: ReadonlyArray<string>;
    readonly diagnostics: ReadonlyArray<{
        readonly code: string;
        readonly message: string;
        readonly severity: "info" | "warning" | "error";
    }>;
}
/** Nutrient source status discriminated union. */
type NutrientSourceStatus = "present" | "missing" | "invalid" | "ambiguous";
/** Descriptor of a single nutrient source value read from a feed record. */
interface NutrientSourceDescriptor {
    readonly status: NutrientSourceStatus;
    /** Raw numeric value as read from source (when present and valid). */
    readonly value?: number;
    /** Original unit symbol as declared by source (e.g. "%", "Mcal/kg"). */
    readonly unit?: string;
    /** Measurement basis of the value (e.g. "asFed"). Undefined when source does not declare a basis. */
    readonly basis?: "asFed" | "DM";
    /** Source field path within the record (e.g. "cp", "de", "dm"). */
    readonly fieldPath: string;
    /** Source dataset or package. */
    readonly source: string;
    /** Diagnostic reason when status is not "present". */
    readonly diagnostic?: {
        readonly code: string;
        readonly message: string;
        readonly severity: "info" | "warning" | "error";
    };
}
/** Identity and provenance of a feed record read from source data. */
interface FeedRecordIdentity {
    /** Stable, canonical feed identifier (lowercase snake_case). */
    readonly feedId: string;
    /** Human-readable display name (informational only, never a lookup key). */
    readonly displayName?: string;
    /** Species/catalog scope where applicable (e.g. "horse", "shared"). */
    readonly speciesScope: string;
    /** Source dataset or package. */
    readonly sourceDataset: string;
    /** Source record reference or file path. */
    readonly sourceRef?: string;
}
/** A classified feed record with nutrient source descriptors. */
interface ClassifiedFeedRecord {
    readonly identity: FeedRecordIdentity;
    readonly classification: FeedClassificationResult;
    /** Crude protein source descriptor. */
    readonly cp: NutrientSourceDescriptor;
    /** Digestible energy source descriptor. */
    readonly de: NutrientSourceDescriptor;
    /** Dry matter source descriptor. */
    readonly dryMatter: NutrientSourceDescriptor;
    /** Whether the input record was mutated during classification (must be false). */
    readonly inputUnmutated: boolean;
}
/** Result of classifying an entire feed catalog. */
interface ClassifiedFeedCatalogResult {
    readonly classified: ReadonlyArray<ClassifiedFeedRecord>;
    readonly diagnostics: ReadonlyArray<{
        readonly feedId: string;
        readonly code: string;
        readonly message: string;
        readonly severity: "info" | "warning" | "error";
    }>;
    /** Every input feed accounted for exactly once. */
    readonly inputCount: number;
    readonly classifiedCount: number;
}
/** Source feed record as published by @vetwo/feed-data-horse. */
interface SourceFeedRecord {
    readonly feedId: string;
    readonly cp: number;
    readonly de: number;
    readonly dm: number;
    readonly displayName: string;
    readonly type: string | ReadonlyArray<string>;
    readonly [key: string]: unknown;
}
declare function isFeedClassification(value: unknown): value is FeedClassification;

/** Classify a single source feed record without mutating the input. */
declare function classifyFeedRecord(record: SourceFeedRecord): ClassifiedFeedRecord;
/** Classify an entire feed catalog. Every input feed is accounted for exactly once. */
declare function classifyFeedCatalog(records: ReadonlyArray<SourceFeedRecord>): ClassifiedFeedCatalogResult;

declare const FEED_UNITS: Readonly<{
    readonly cp: string;
    readonly de: string;
    readonly dm: string;
}>;
/** Load all horse feed records from @vetwo/feed-data-horse as SourceFeedRecord[]. */
declare function loadFeeds(): ReadonlyArray<SourceFeedRecord>;
/** Load feed unit declarations for CP, DE, and DM. */
declare function loadFeedUnits(): Readonly<{
    readonly cp: string;
    readonly de: string;
    readonly dm: string;
}>;
/** Get the feed catalog entries (id/displayName) from @vetwo/feed-data-horse. */
declare function getFeedCatalog(): ReadonlyArray<{
    readonly feedId: string;
    readonly displayName: string;
}>;
/** Look up a single feed record by feedId. Returns undefined when not found. */
declare function getFeedById(feedId: string): SourceFeedRecord | undefined;

/** Default adapter input: an already-resolved status plus body weight. */
interface HorseRequirementsAdapterInput {
    readonly statusResult: AnimalStatusResultSuccess;
    readonly weightKg: number;
}
/** Raw status input for the one-shot convenience wrapper. */
type HorseStatusInput = HorseParameters & {
    readonly species: "horse";
    readonly season: Season;
    readonly weightKg: number;
};
interface HorseRequirementsAdapterOptions {
    /** Optional custom requirements provider (defaults to the resolver default). */
    readonly provider?: RequirementsProvider;
    /** Optional upstream nutrient resolver override (default: nutrientRequirement). */
    readonly nutrientRequirementFn?: (input: NutrientRequirementInput, provider?: RequirementsProvider, traceContext?: TraceContext) => NutrientRequirementOutput;
    /** Optional upstream DFI resolver override (default: dailyFeedIntake). */
    readonly dailyFeedIntakeFn?: (input: DailyFeedIntakeInput, traceContext?: TraceContext) => DailyFeedIntakeResult;
    /** Optional trace context forwarded to upstream calls (observational only). */
    readonly traceContext?: TraceContext;
    /**
     * Synthetic-only semantics override for target/range/maximum fixtures.
     * Real integrations must omit this; the adapter never infers non-minimum
     * semantics for real data.
     */
    readonly syntheticSemanticsOverride?: {
        readonly cp?: RequirementSemantics;
        readonly de?: RequirementSemantics;
    };
}
type RequirementSelectionResult = {
    readonly ok: true;
    readonly entry: NutrientRequirementEntry;
    readonly note?: FormulationErrorEntry;
} | {
    readonly ok: false;
    readonly diagnostic: FormulationErrorEntry;
};
/**
 * Documented selection rule: exact key "cp"/"de" wins; otherwise a unique
 * identity match is used with a non-blocking note; multiple identity matches
 * are ambiguous; no match is a missing-requirement diagnostic.
 */
declare function selectRequirement(entries: ReadonlyMap<string, NutrientRequirementEntry>, nutrientKey: "cp" | "de"): RequirementSelectionResult;
interface ClassifiedSemantics {
    readonly semantics: RequirementSemantics | "unresolved";
    readonly evidence: string;
}
/**
 * Classify requirement semantics. Real horse CP/DE are single daily totals
 * with minimum semantics (project audit Q2); the default is therefore
 * "minimum" with that evidence. Synthetic overrides preserve target/range/
 * maximum explicitly. Unknown strings resolve to "unresolved" (never guessed).
 */
declare function classifyRequirement(semantics: RequirementSemantics | string | undefined, _nutrientKey: "cp" | "de", options?: {
    readonly synthetic?: boolean;
}): ClassifiedSemantics;
interface AdaptRequirementOptions {
    readonly semanticsOverride?: RequirementSemantics;
    readonly sourceLabel: string;
}
type AdaptRequirementResult = {
    readonly observation: RequirementObservation;
} | {
    readonly diagnostic: FormulationErrorEntry;
};
/** Purely adapt one selected requirement entry into an observation. */
declare function adaptRequirementEntry(entry: NutrientRequirementEntry, nutrientKey: "cp" | "de", options: AdaptRequirementOptions): AdaptRequirementResult;
declare function validateDfiBounds(lower: number, upper: number): FormulationErrorEntry | undefined;
/** Purely adapt a successful dailyFeedIntake() result into a DFI observation. */
declare function adaptDfi(result: DailyFeedIntakeResult, statusId: string, weightKg: number, sourceLabel: string): {
    observation?: DfiObservation;
    diagnostics: FormulationErrorEntry[];
};
interface AdaptRequirementsResult {
    readonly observations: HorseRequirementsObservations;
    readonly diagnostics: FormulationErrorEntry[];
}
/** Adapt a nutrientRequirement() output into CP/DE observations. */
declare function adaptRequirements(output: NutrientRequirementOutput, statusId: string, options?: HorseRequirementsAdapterOptions): AdaptRequirementsResult;
/**
 * Adapt a resolved horse status plus body weight into a horse requirements
 * snapshot. The default path never re-resolves animal status.
 *
 * Result states:
 * - complete: CP, DE, and both DFI bounds obtained and valid.
 * - partial: at least one observation preserved, but a blocking diagnostic exists.
 * - failed: no usable observations; no snapshot is returned.
 *
 * Missing values are explicit `Missing`; never zero-filled. No normalization,
 * LP, or solver logic is performed here.
 */
declare function adaptHorseRequirements(input: HorseRequirementsAdapterInput, options?: HorseRequirementsAdapterOptions): HorseRequirementsAdapterResult;
/**
 * One-shot convenience wrapper: resolves animal status once, then delegates to
 * `adaptHorseRequirements()` with the same options. The default adapter path
 * (pre-resolved status) does not call resolveAnimalStatus().
 */
declare function adaptHorseRequirementsFromStatusInput(input: HorseStatusInput, options?: HorseRequirementsAdapterOptions): HorseRequirementsAdapterResult;

/** Schema version of the canonical Phase 04 request contract. */
declare const FORMULATION_REQUEST_SCHEMA_VERSION: "1.0";
/** Caller-supplied request identity. The assembler never generates identifiers. */
interface FormulationRequestIdentity {
    /** Stable, caller-supplied request id (non-empty, no control characters). */
    readonly id: string;
    /** Contract schema version; currently "1.0". */
    readonly schemaVersion: string;
    /** Optional caller correlation/reference metadata. */
    readonly correlationId?: string;
}
/** A selected feed: an explicit selected-item id plus the authoritative source record. */
interface FormulationSelectedFeed {
    /** Stable, caller-supplied id for this selection within the request (unique). */
    readonly itemId: string;
    /** Classified Phase 02 source record, preserved verbatim in content. */
    readonly feed: ClassifiedFeedRecord;
}
/** Readiness state of an assembled request (not a formulation feasibility result). */
type FormulationRequestCompleteness = "complete" | "partial";
/** Canonical assembled formulation request. */
interface FormulationRequest {
    /** Caller-supplied stable request id. */
    readonly id: string;
    /** Contract schema version. */
    readonly schemaVersion: typeof FORMULATION_REQUEST_SCHEMA_VERSION;
    /** Optional caller correlation/reference metadata. */
    readonly correlationId?: string;
    /** Canonical Phase 03 adapter result (state, horse reference, snapshot, observations, diagnostics). */
    readonly horse: HorseRequirementsAdapterResult;
    /** Selected feeds in caller order, each with an explicit selected-item id. */
    readonly selectedFeeds: ReadonlyArray<FormulationSelectedFeed>;
    /** Explicit caller settings; omitted when not supplied. Never defaulted. */
    readonly settings?: Readonly<FormulationSettings>;
    /** Assembly readiness: complete means complete horse snapshot and known classifications. */
    readonly completeness: FormulationRequestCompleteness;
    /** Assembler-generated diagnostics (warnings and unresolved-upstream notes). */
    readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
}
/** Input to the Phase 04 assembler. */
interface FormulationRequestAssemblyInput {
    /** Caller-supplied request identity. */
    readonly identity: FormulationRequestIdentity;
    /** Phase 03 horse requirements adapter result. */
    readonly horse: HorseRequirementsAdapterResult;
    /** Phase 02 classified feed selections, in preserved order. */
    readonly selectedFeeds: ReadonlyArray<FormulationSelectedFeed>;
    /** Explicit caller settings. Omitted means omitted in the request (no defaults). */
    readonly settings?: FormulationSettings;
}
/** Result of request assembly. */
type FormulationRequestAssemblyResult = {
    readonly ok: true;
    readonly request: FormulationRequest;
} | {
    readonly ok: false;
    readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
};
/**
 * Stable scoped source identity: source dataset + species scope + feed id.
 *
 * The original feed id is never changed or slugified. Different source
 * namespaces with the same feed id remain distinct identities.
 */
declare function getScopedFeedIdentity(feed: ClassifiedFeedRecord): string;
/**
 * Assemble a canonical FormulationRequest from Phase 02 classified feeds and a
 * Phase 03 horse requirements adapter result.
 *
 * The assembler is pure and deterministic:
 * - it never generates ids, reads time/files/network, or calls upstream domains;
 * - it preserves input order and every source value/unit/base/semantics/provenance;
 * - it performs only minimal structural checks (identity/schema/feed selection
 *   shape, duplicate/identity conflicts, empty selections) and copies data into
 *   an immutable snapshot;
 * - it does not validate formulation feasibility, normalize units, recalculate
 *   requirements/DFI, classify feeds, or select substitutes.
 *
 * Missing/invalid upstream data is preserved and reported, never zeroed or
 * discarded. A structural problem returns `ok: false` with all collected
 * diagnostics; an assembled request may be `completeness: "partial"` when
 * upstream information is unresolved, and consumers must treat it as not ready.
 */
declare function assembleFormulationRequest(input: FormulationRequestAssemblyInput): FormulationRequestAssemblyResult;

/** Validator contract version. Independent of the request schema version. */
declare const FORMULATION_VALIDATOR_VERSION: "1.0";
/** Safe metadata about the validated request; contains no clocks or randomness. */
interface FormulationValidationMetadata {
    readonly validatorVersion: typeof FORMULATION_VALIDATOR_VERSION;
    readonly requestId: string;
    readonly schemaVersion: string;
    readonly completeness: FormulationRequestCompleteness;
    readonly horseState: RequirementsAdapterState | "missing";
    readonly statusId?: string;
    readonly weightKg?: number;
    readonly feedCount: number;
    readonly quantityBasis?: NonNullable<FormulationSettings["quantityBasis"]>;
    readonly objectivePolicy?: NonNullable<FormulationSettings["objectivePolicy"]>;
}
/** Result of validating a canonical Phase 04 FormulationRequest. */
interface FormulationValidationResult {
    /**
     * True only when the request is complete and has no blocking diagnostics.
     * A partial request is never ready, even when it carries only warnings.
     */
    readonly ok: boolean;
    readonly completeness: FormulationRequestCompleteness;
    /** The original request reference; validation does not clone, freeze, or mutate it. */
    readonly request: FormulationRequest;
    /** Merged, deduped, deterministically ordered blocking + warning entries. */
    readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
    /** Entries that block readiness; `ok` is false when this is non-empty or incomplete. */
    readonly blocking: ReadonlyArray<FormulationErrorEntry>;
    /** Non-blocking entries; allowed for a complete, otherwise valid request. */
    readonly warnings: ReadonlyArray<FormulationErrorEntry>;
    readonly metadata: FormulationValidationMetadata;
    /** Whether collection stopped early. Phase 05 collects independently where safe. */
    readonly stoppedEarly: boolean;
    readonly stoppedAtCode?: FormulationErrorCode;
}

/**
 * Validate a canonical Phase 04 FormulationRequest for formulation readiness.
 *
 * The validator is observational only:
 * - it never mutates, clones, freezes, or unfreeszes the input;
 * - it never normalizes units, recalculates requirements or DFI, classifies
 *   feeds, selects substitutes, builds an LP model, or invokes a solver;
 * - it never invents missing values, units, bases, or timestamps.
 *
 * `ok` is true only when the computed completeness is "complete" and there are
 * no blocking diagnostics. A partial request is never ready, even when it
 * carries only warnings.
 */
declare function validateFormulationRequest(request: unknown): FormulationValidationResult;

/** Normalizer contract version; independent of the request schema version. */
declare const FORMULATION_NORMALIZER_VERSION: "1.0";
/** Effective quantity basis metadata. */
type NormalizationQuantityBasis = "kgAsFedPerDay" | "kgDMPerDay";
/** Safe metadata about the normalization run; contains no clocks or randomness. */
interface NormalizationMetadata {
    readonly normalizerVersion: typeof FORMULATION_NORMALIZER_VERSION;
    readonly requestId: string;
    readonly requestSchemaVersion: string;
    /** Basis declared by the caller (undefined when omitted). */
    readonly declaredQuantityBasis: NormalizationQuantityBasis | undefined;
    /** Whether the caller declared the quantity basis. */
    readonly quantityBasisDeclared: boolean;
    /** Basis actually used by the normalizer. */
    readonly effectiveQuantityBasis: NormalizationQuantityBasis;
    readonly feedCount: number;
    readonly coefficientCount: number;
    /** Number of feed coefficient conversions actually performed. */
    readonly conversionOperationCount: number;
    readonly completeness: "complete" | "partial";
}
/** Successful normalization result. */
interface FormulationNormalizationSuccess {
    readonly ok: true;
    readonly normalized: NormalizedFormulationInput;
    /** Merged, deduped, deterministically ordered blocking + warning entries. */
    readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
    /** Entries that block readiness; empty on success. */
    readonly blocking: ReadonlyArray<FormulationErrorEntry>;
    /** Non-blocking entries; may include `QUANTITY_BASIS_NOT_DECLARED`. */
    readonly warnings: ReadonlyArray<FormulationErrorEntry>;
    readonly metadata: NormalizationMetadata;
    readonly stoppedEarly: false;
    readonly stoppedAtCode?: undefined;
}
/** Failed normalization result; `normalized` is always null. */
interface FormulationNormalizationFailure {
    readonly ok: false;
    readonly normalized: null;
    readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
    readonly blocking: ReadonlyArray<FormulationErrorEntry>;
    readonly warnings: ReadonlyArray<FormulationErrorEntry>;
    readonly metadata: NormalizationMetadata;
    readonly stoppedEarly: boolean;
    readonly stoppedAtCode?: FormulationErrorCode;
}
type FormulationNormalizationResult = FormulationNormalizationSuccess | FormulationNormalizationFailure;

/**
 * Normalize a validated Phase 04 request to the canonical Phase 06 basis:
 * kg/day as-fed, CP in g/kg as-fed, DE in Mcal/kg as-fed, and daily-total
 * CP/DE requirements in g/day and Mcal/day.
 *
 * The Phase 05 validator is the single readiness gate. If it is not ready, this
 * function returns `ok: false` with `normalized: null`; it never bypasses Phase
 * 05, zero-fills missing data, rounds/clamps, or mutates the request. Explicit
 * `kgDMPerDay` is rejected because DM-basis/ration-DM normalization is deferred.
 */
declare function normalizeFormulationRequest(request: FormulationRequest): FormulationNormalizationResult;

type NutrientId = "cp" | "de";
type CoefficientQuantityBasis = "kgAsFedPerDay";
type CoefficientBasis = "asFed";
interface NutrientCoefficient {
    readonly nutrientId: NutrientId;
    readonly value: number;
    readonly numeratorUnit: "g" | "Mcal";
    readonly denominatorUnit: "kg";
    readonly coefficientUnit: "g/kg" | "Mcal/kg";
    readonly basis: CoefficientBasis;
    readonly sourceNormalizedValue: number;
    readonly sourceNormalizedUnit: string;
    readonly sourceNormalizedBasis: CoefficientBasis;
}
interface FeedNutrientCoefficients {
    readonly selectedItemId: string;
    readonly sourceFeedId: string;
    readonly displayName?: string;
    readonly quantityBasis: CoefficientQuantityBasis;
    readonly cp: NutrientCoefficient;
    readonly de: NutrientCoefficient;
}
interface NutrientCoefficientGenerationMetadata {
    readonly generatorVersion: "1.0";
    readonly quantityBasis: CoefficientQuantityBasis;
    readonly feedCount: number;
    readonly coefficientCount: number;
    readonly cpCoefficientCount: number;
    readonly deCoefficientCount: number;
    readonly sourceNormalizedFeedCount: number;
}
interface NutrientCoefficientGenerationSuccess {
    readonly ok: true;
    readonly quantityBasis: CoefficientQuantityBasis;
    readonly feeds: ReadonlyArray<FeedNutrientCoefficients>;
    readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
    readonly blocking: ReadonlyArray<FormulationErrorEntry>;
    readonly warnings: ReadonlyArray<FormulationErrorEntry>;
    readonly metadata: NutrientCoefficientGenerationMetadata;
}
interface NutrientCoefficientGenerationFailure {
    readonly ok: false;
    readonly quantityBasis: CoefficientQuantityBasis | null;
    readonly feeds: null;
    readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
    readonly blocking: ReadonlyArray<FormulationErrorEntry>;
    readonly warnings: ReadonlyArray<FormulationErrorEntry>;
    readonly metadata: NutrientCoefficientGenerationMetadata | null;
}
type NutrientCoefficientGenerationResult = NutrientCoefficientGenerationSuccess | NutrientCoefficientGenerationFailure;

type VariableDomain = "continuous";
type VariableQuantityBasis = "kgAsFedPerDay";
type DecisionVariableBound = number | null;
interface DecisionVariable {
    readonly variableId: string;
    readonly selectedItemId: string;
    readonly sourceFeedId: string;
    readonly displayName?: string;
    readonly kind: "feedQuantity";
    readonly domain: VariableDomain;
    readonly quantityUnit: "kg/day";
    readonly quantityBasis: VariableQuantityBasis;
    readonly lowerBound: number;
    readonly upperBound: DecisionVariableBound;
    readonly coefficientSelectedItemId: string;
}
interface DecisionVariableGenerationMetadata {
    readonly generatorVersion: "1.0";
    readonly quantityBasis: VariableQuantityBasis;
    readonly variableCount: number;
    readonly unboundedUpperCount: number;
}
interface DecisionVariableGenerationSuccess {
    readonly ok: true;
    readonly quantityBasis: VariableQuantityBasis;
    readonly variables: ReadonlyArray<DecisionVariable>;
    readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
    readonly blocking: ReadonlyArray<FormulationErrorEntry>;
    readonly warnings: ReadonlyArray<FormulationErrorEntry>;
    readonly metadata: DecisionVariableGenerationMetadata;
}
interface DecisionVariableGenerationFailure {
    readonly ok: false;
    readonly quantityBasis: VariableQuantityBasis | null;
    readonly variables: null;
    readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
    readonly blocking: ReadonlyArray<FormulationErrorEntry>;
    readonly warnings: ReadonlyArray<FormulationErrorEntry>;
    readonly metadata: DecisionVariableGenerationMetadata | null;
}
type DecisionVariableGenerationResult = DecisionVariableGenerationSuccess | DecisionVariableGenerationFailure;

declare function generateDecisionVariables(coefficientResult: NutrientCoefficientGenerationResult): DecisionVariableGenerationResult;

interface DfiConstraintTerm {
    readonly variableId: string;
    readonly selectedItemId: string;
    readonly coefficient: number;
}
interface DailyFeedIntakeConstraint {
    readonly id: string;
    readonly kind: "daily-feed-intake";
    readonly lowerBound: number;
    readonly upperBound: number;
    readonly quantityUnit: "kg/day";
    readonly quantityBasis: "kgAsFedPerDay";
    readonly terms: ReadonlyArray<DfiConstraintTerm>;
}
interface DfiConstraintGenerationInput {
    readonly variables: ReadonlyArray<{
        readonly variableId: string;
        readonly selectedItemId: string;
        readonly quantityUnit: string;
        readonly quantityBasis: string;
    }>;
    readonly dfiLower: NormalizedDFIBound;
    readonly dfiUpper: NormalizedDFIBound;
}
interface DfiConstraintGenerationMetadata {
    readonly generatorVersion: "1.0";
    readonly quantityBasis: "kgAsFedPerDay";
    readonly termCount: number;
    readonly lowerBound: number;
    readonly upperBound: number;
}
interface DfiConstraintGenerationSuccess {
    readonly ok: true;
    readonly constraint: DailyFeedIntakeConstraint;
    readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
    readonly blocking: ReadonlyArray<FormulationErrorEntry>;
    readonly warnings: ReadonlyArray<FormulationErrorEntry>;
    readonly metadata: DfiConstraintGenerationMetadata;
}
interface DfiConstraintGenerationFailure {
    readonly ok: false;
    readonly constraint: null;
    readonly diagnostics: ReadonlyArray<FormulationErrorEntry>;
    readonly blocking: ReadonlyArray<FormulationErrorEntry>;
    readonly warnings: ReadonlyArray<FormulationErrorEntry>;
    readonly metadata: DfiConstraintGenerationMetadata | null;
}
type DfiConstraintGenerationResult = DfiConstraintGenerationSuccess | DfiConstraintGenerationFailure;

declare function buildDailyFeedIntakeConstraint(input: DfiConstraintGenerationInput): DfiConstraintGenerationResult;

type NutrientConstraintNutrient = "cp" | "de";
type NutrientConstraintSemantics = "minimum" | "maximum";
type NutrientExpressionUnit = "g/day" | "Mcal/day";
type NutrientCoefficientUnit = "g/kg" | "Mcal/kg";
type NutrientConstraintQuantityBasis = "kgAsFedPerDay";
interface NutrientConstraintBounds {
    readonly lower: number | null;
    readonly upper: number | null;
    readonly lowerInclusive: boolean;
    readonly upperInclusive: boolean;
    readonly semantics: NutrientConstraintSemantics;
}
interface NutrientConstraintTerm {
    readonly variableId: string;
    readonly selectedItemId: string;
    readonly sourceFeedId: string;
    readonly coefficient: number;
    readonly coefficientUnit: NutrientCoefficientUnit;
    readonly coefficientBasis: "asFed";
    readonly sourceNormalizedValue: number;
    readonly sourceNormalizedUnit: string;
    readonly sourceNormalizedBasis: "asFed";
}
interface NutrientConstraintRequirementProvenance {
    readonly nutrient: NutrientConstraintNutrient;
    readonly semantics: NutrientConstraintSemantics;
    readonly value: number;
    readonly unit: string;
    readonly timeBasis: "dailyTotal";
    readonly basis: "asFed" | undefined;
    readonly source: string | undefined;
    readonly horse: NormalizedFormulationInput["horse"] | undefined;
}
interface NutrientConstraintProvenance {
    readonly generatorVersion: "1.0";
    readonly canonicalQuantityBasis: NutrientConstraintQuantityBasis;
    readonly requirement: NutrientConstraintRequirementProvenance;
    readonly coefficientCount: number;
}
interface NutrientConstraint {
    readonly id: string;
    readonly kind: "nutrient";
    readonly nutrient: NutrientConstraintNutrient;
    readonly bounds: NutrientConstraintBounds;
    readonly expressionUnit: NutrientExpressionUnit;
    readonly quantityBasis: NutrientConstraintQuantityBasis;
    readonly terms: ReadonlyArray<NutrientConstraintTerm>;
    readonly provenance: NutrientConstraintProvenance;
}
interface NutrientConstraintGenerationInput {
    /**
     * Phase 06 normalized snapshot. Supplies the CP/DE requirements, horse
     * context, and feed identity context. It is not recalculated or mutated.
     */
    readonly normalized: NormalizedFormulationInput;
    /** Phase 07 coefficient generation result. */
    readonly coefficients: NutrientCoefficientGenerationResult;
    /** Phase 08 decision variable generation result. */
    readonly variables: DecisionVariableGenerationResult;
}
interface NutrientConstraintBuildMetadata {
    readonly generatorVersion: "1.0";
    readonly nutrient: NutrientConstraintNutrient;
    readonly semantics: NutrientConstraintSemantics;
    readonly lowerBound: number | null;
    readonly upperBound: number | null;
    readonly expressionUnit: NutrientExpressionUnit;
    readonly quantityBasis: NutrientConstraintQuantityBasis;
    readonly termCount: number;
    readonly coefficientCount: number;
}
interface NutrientConstraintBuildSuccess {
    readonly ok: true;
    readonly constraint: NutrientConstraint;
    readonly diagnostics: readonly FormulationErrorEntry[];
    readonly blocking: readonly FormulationErrorEntry[];
    readonly warnings: readonly FormulationErrorEntry[];
    readonly metadata: NutrientConstraintBuildMetadata;
}
interface NutrientConstraintBuildFailure {
    readonly ok: false;
    readonly constraint: null;
    readonly diagnostics: readonly FormulationErrorEntry[];
    readonly blocking: readonly FormulationErrorEntry[];
    readonly warnings: readonly FormulationErrorEntry[];
    readonly metadata: null;
}
type NutrientConstraintBuildResult = NutrientConstraintBuildSuccess | NutrientConstraintBuildFailure;
interface NutrientConstraintSetMetadata {
    readonly generatorVersion: "1.0";
    readonly quantityBasis: NutrientConstraintQuantityBasis;
    readonly constraintCount: 2;
    readonly cpTermCount: number;
    readonly deTermCount: number;
}
interface NutrientConstraintSetSuccess {
    readonly ok: true;
    readonly constraints: {
        readonly cp: NutrientConstraint;
        readonly de: NutrientConstraint;
    };
    readonly diagnostics: readonly FormulationErrorEntry[];
    readonly blocking: readonly FormulationErrorEntry[];
    readonly warnings: readonly FormulationErrorEntry[];
    readonly metadata: NutrientConstraintSetMetadata;
}
interface NutrientConstraintSetFailure {
    readonly ok: false;
    readonly constraints: null;
    readonly diagnostics: readonly FormulationErrorEntry[];
    readonly blocking: readonly FormulationErrorEntry[];
    readonly warnings: readonly FormulationErrorEntry[];
    readonly metadata: null;
}
type NutrientConstraintSetResult = NutrientConstraintSetSuccess | NutrientConstraintSetFailure;

declare function buildCrudeProteinConstraint(input: NutrientConstraintGenerationInput): NutrientConstraintBuildResult;
declare function buildDigestibleEnergyConstraint(input: NutrientConstraintGenerationInput): NutrientConstraintBuildResult;
declare function buildHorseNutrientConstraints(input: NutrientConstraintGenerationInput): NutrientConstraintSetResult;

interface BoundMappingResult {
    readonly ok: boolean;
    readonly bounds: NutrientConstraintBounds | null;
    readonly diagnostics: readonly FormulationErrorEntry[];
}

type LinearConstraint = DailyFeedIntakeConstraint | NutrientConstraint;
interface LinearConstraintTermRef {
    readonly variableId: string;
    readonly coefficient: number;
}
interface LinearConstraintValidationView {
    readonly id: string;
    readonly kind: "daily-feed-intake" | "nutrient";
    readonly nutrient?: "cp" | "de";
    readonly expressionUnit: string;
    readonly quantityBasis: "kgAsFedPerDay";
    readonly lowerBound: number | null;
    readonly upperBound: number | null;
    readonly lowerInclusive: boolean;
    readonly upperInclusive: boolean;
    readonly terms: readonly LinearConstraintTermRef[];
}
interface FeasibilityObjectiveApproval {
    readonly policy: "feasibility";
    readonly approved: true;
    readonly approvalSource: string;
}
interface CostObjectiveTermInput {
    readonly variableId: string;
    readonly coefficient: number;
    readonly currency: string;
    readonly quantityBasis: "kgAsFedPerDay";
}
interface CostObjectiveContract {
    readonly currency: string;
    readonly quantityBasis: "kgAsFedPerDay";
    readonly direction: "minimize" | "maximize";
    readonly terms: readonly CostObjectiveTermInput[];
}
interface CostObjectivePolicy {
    readonly policy: "cost";
    readonly approvalSource: string;
    readonly contract?: CostObjectiveContract;
}
interface UndecidedObjective {
    readonly policy: "undecided";
}
type ObjectiveInput = FeasibilityObjectiveApproval | CostObjectivePolicy | UndecidedObjective | undefined;
interface LinearObjectiveTerm {
    readonly variableId: string;
    readonly coefficient: number;
    readonly unit: string;
    readonly provenance: string;
}
interface LinearObjective {
    readonly policy: "feasibility" | "cost";
    readonly direction: "minimize" | "maximize";
    readonly terms: readonly LinearObjectiveTerm[];
    readonly expressionUnit: string;
    readonly provenance: {
        readonly policy: "feasibility" | "cost";
        readonly approvalSource: string;
    };
}
interface ModelMetadata {
    readonly assemblyVersion: "1.0";
    readonly canonicalQuantityBasis: "kgAsFedPerDay";
    readonly variableCount: number;
    readonly constraintCount: number;
    readonly objectivePolicy: "feasibility" | "cost";
    readonly provenance: {
        readonly variables: "phase-08-decision-variables";
        readonly dfi: "phase-09-daily-feed-intake";
        readonly nutrients: "phase-10-cp-de";
        readonly objective: string;
    };
}
interface FormulationModel {
    readonly variables: readonly DecisionVariable[];
    readonly constraints: readonly LinearConstraint[];
    readonly objective: LinearObjective;
    readonly metadata: ModelMetadata;
}
interface ModelAssemblyInput {
    readonly variables: DecisionVariableGenerationResult;
    readonly dfi: DfiConstraintGenerationResult;
    readonly nutrients: NutrientConstraintSetResult;
    readonly objective: ObjectiveInput;
}
interface ModelAssemblySuccess {
    readonly ok: true;
    readonly model: FormulationModel;
    readonly diagnostics: readonly FormulationErrorEntry[];
    readonly blocking: readonly FormulationErrorEntry[];
    readonly warnings: readonly FormulationErrorEntry[];
    readonly metadata: ModelMetadata;
}
interface ModelAssemblyFailure {
    readonly ok: false;
    readonly model: null;
    readonly diagnostics: readonly FormulationErrorEntry[];
    readonly blocking: readonly FormulationErrorEntry[];
    readonly warnings: readonly FormulationErrorEntry[];
    readonly metadata: null;
}
type ModelAssemblyResult = ModelAssemblySuccess | ModelAssemblyFailure;

/** Feasibility is only ever proven-infeasible or unknown; never proven-feasible. */
type PreSolveFeasibility = "proven-infeasible" | "unknown";
interface PreSolveObjectiveAnalysis {
    readonly status: "bounded" | "unbounded" | "unknown";
    readonly unboundedSides: readonly ("below" | "above")[];
    /** Primary unbounded side, or the side problematic for the objective direction. */
    readonly unboundedSide?: "below" | "above";
    /**
     * Whether the objective is bounded in the optimization direction. An objective
     * unbounded only in the non-problematic direction can still be bounded for
     * minimization or maximization.
     */
    readonly boundedForDirection: boolean | "unknown";
    readonly notes?: readonly string[];
}
interface PreSolveAnalysis {
    readonly feasibility: PreSolveFeasibility;
    readonly objective: PreSolveObjectiveAnalysis;
    /** Whether the variable region is bounded after safe bound tightening. */
    readonly regionBounded: boolean | "unknown";
    readonly method: "exact-rational-interval-arithmetic";
    readonly notes: readonly string[];
}
interface PreSolveValidationSuccess {
    readonly ok: true;
    /** Structural/contract validity only; not a feasibility claim. */
    readonly valid: true;
    readonly model: FormulationModel;
    readonly diagnostics: readonly FormulationErrorEntry[];
    readonly blocking: readonly [];
    readonly warnings: readonly FormulationErrorEntry[];
    readonly analysis: PreSolveAnalysis;
}
interface PreSolveValidationFailure {
    readonly ok: false;
    readonly valid: false;
    readonly model: null;
    readonly diagnostics: readonly FormulationErrorEntry[];
    readonly blocking: readonly FormulationErrorEntry[];
    readonly warnings: readonly FormulationErrorEntry[];
    readonly analysis: PreSolveAnalysis;
}
type PreSolveValidationResult = PreSolveValidationSuccess | PreSolveValidationFailure;

declare function validateFormulationModel(model: FormulationModel): PreSolveValidationResult;

type ObjectiveResolutionResult = {
    readonly ok: true;
    readonly objective: LinearObjective;
    readonly diagnostics: readonly FormulationErrorEntry[];
} | {
    readonly ok: false;
    readonly objective: null;
    readonly diagnostics: readonly FormulationErrorEntry[];
};
declare function resolveObjective(input: ObjectiveInput, variables: ReadonlyArray<DecisionVariable>): ObjectiveResolutionResult;

declare function assembleFormulationModel(input: ModelAssemblyInput): ModelAssemblyResult;

/** Optional execution settings. Every value is explicit; no defaults are applied. */
interface SolveFormulationModelOptions {
    /** HiGHS `time_limit` in seconds. Omit for no explicit limit. */
    readonly timeLimitSeconds?: number;
}
/** Neutral, solver-independent model representation produced by the adapter. */
interface SolverInput {
    readonly variables: ReadonlyArray<{
        readonly variableId: string;
        readonly lowerBound: number;
        readonly upperBound: number | null;
    }>;
    readonly constraints: ReadonlyArray<{
        readonly constraintId: string;
        readonly lowerBound: number | null;
        readonly upperBound: number | null;
        readonly terms: ReadonlyArray<{
            readonly variableIndex: number;
            readonly coefficient: number;
        }>;
    }>;
    readonly objective: {
        readonly direction: "minimize" | "maximize";
        readonly terms: ReadonlyArray<{
            readonly variableIndex: number;
            readonly coefficient: number;
        }>;
    };
}
/** Neutral terminal states reported by a backend before adapter-specific mapping. */
type SolverBackendStatus = "optimal" | "infeasible" | "unbounded" | "infeasibleOrUnbounded" | "boundReached" | "targetReached" | "timeLimit" | "iterationLimit" | "solutionCountLimit" | "interrupted" | "unknown" | "notSet" | "empty" | "loadError" | "modelError" | "presolveError" | "solveError" | "postsolveError" | "error";
interface BackendTolerances {
    readonly primalFeasibility: number;
    readonly dualFeasibility: number;
}
interface SolverBackendResult {
    readonly status: SolverBackendStatus;
    readonly objectiveValue: number | null;
    readonly variableValues?: readonly number[];
    readonly primalAvailable: boolean;
    readonly tolerances: BackendTolerances;
    readonly backendVersion?: string;
    readonly message?: string;
}
interface SolverBackend {
    readonly id: string;
    readonly version: string;
    solve(input: SolverInput, options: SolveFormulationModelOptions): Promise<SolverBackendResult>;
}
/** Normalized adapter outcome. `ok` is true only for an accepted optimal solution. */
type SolverOutcome = "optimal" | "infeasible" | "unbounded" | "infeasibleOrUnbounded" | "limitReached" | "interrupted" | "unknown" | "verificationFailed" | "gateFailed" | "translationFailed" | "backendUnavailable" | "malformedResult" | "error";
/** Stage that produced a non-optimal/non-success result, when applicable. */
type SolverFailureStage = "options" | "gate" | "translation" | "backend" | "result" | "verification" | null;
interface SolverCandidateSolution {
    readonly status: "candidate";
    readonly variableValues: Readonly<Record<string, number>>;
    readonly objectiveValue: number;
}
interface SolutionVerificationTolerances {
    readonly primalFeasibility: number;
    readonly dualFeasibility: number;
    readonly objectiveRecompute: number;
}
interface SolutionVerification {
    readonly feasible: true;
    readonly variableCount: number;
    readonly constraintCount: number;
    readonly objectiveRecomputed: number;
    readonly objectiveReported: number;
    readonly bounds: "verified";
    readonly constraints: "verified";
    readonly tolerances: SolutionVerificationTolerances;
}
interface SolverAcceptedSolution {
    readonly status: "accepted";
    readonly variableValues: Readonly<Record<string, number>>;
    readonly objectiveValue: number;
    readonly verification: SolutionVerification;
}
interface SolverResult {
    /** True only when `outcome` is `optimal` and `accepted` is present. */
    readonly ok: boolean;
    readonly outcome: SolverOutcome;
    /** Unverified primal, when the backend supplied one and it can be mapped safely. */
    readonly candidate: SolverCandidateSolution | null;
    /** Present only for an optimal solution that passed verification. */
    readonly accepted: SolverAcceptedSolution | null;
    /** Deep-frozen validated snapshot when validation passed; otherwise null. */
    readonly model: FormulationModel | null;
    /** Internal Phase 12 validation result, including gate diagnostics. */
    readonly validation: PreSolveValidationResult | null;
    readonly diagnostics: readonly FormulationErrorEntry[];
    readonly backend: {
        readonly id: string;
        readonly version: string;
    } | null;
    readonly options: {
        readonly timeLimitSeconds: number | null;
    };
    readonly failureStage: SolverFailureStage;
}

declare function solveFormulationModel(model: FormulationModel, options?: SolveFormulationModelOptions, backend?: SolverBackend): Promise<SolverResult>;

type OutputBasis = "kgAsFedPerDay" | "kgDMPerDay";
type ReconstructionStatus = "accepted" | "rejected_invalid_input" | "rejected_policy_violation" | "unavailable_non_eligible_result" | "inconclusive_missing_verification";
type VerificationCheckStatus = "verified" | "failed" | "inconclusive" | "notApplicable";
interface NumericalVerificationPolicy {
    /** Stable caller-supplied policy identifier. */
    readonly id: string;
    /** Human-readable provenance/source for the policy. */
    readonly source: string;
    /** Absolute tolerance for variable bounds and primal values. */
    readonly variableTolerance: number;
    /** Absolute tolerance for constraint activity and bounds. */
    readonly constraintTolerance: number;
    /** Absolute tolerance for the reconstructed objective versus the solver. */
    readonly objectiveTolerance: number;
}
interface ReconstructionContext {
    /** Validated pre-solve model. If omitted, `result.model` may be used as the sole model. */
    readonly model?: FormulationModel;
    /** Optional explicit content fingerprint for the pre-solve model. */
    readonly expectedModelFingerprint?: string;
    /** Phase 04 request supplying selected-item ids, feed identity, and dry matter. */
    readonly request?: FormulationRequest;
    /** Optional Phase 06 normalized pipeline snapshot for coefficient/bound cross-checks. */
    readonly normalized?: NormalizedFormulationInput;
    /** Output reporting basis. Defaults to the model's canonical basis. */
    readonly outputBasis?: OutputBasis;
    /** Required for acceptance. Omit/null to test missing-policy behavior. */
    readonly numericalPolicy?: NumericalVerificationPolicy | null;
    /** Explicitly approve reusing Phase 13 accepted tolerances as the reconstruction policy. */
    readonly allowSolverToleranceReuse?: boolean;
}
interface ReconstructionIngredientProvenance {
    readonly variableId: string;
    readonly selectedItemId: string;
    readonly sourceFeedId: string;
    /** Zero-based model variable order. */
    readonly modelIndex: number;
    readonly solverValue: number;
    readonly asFedQuantity: Present<number> | Missing;
    readonly dmQuantity: Present<number> | Missing;
    readonly dmSource?: string;
    readonly costContract?: string;
}
interface ReconstructedIngredient {
    readonly variableId: string;
    readonly selectedItemId: string;
    readonly sourceFeedId: string;
    readonly feedId?: string;
    readonly displayName?: string;
    /** Quantity in the requested output basis (kg/day). */
    readonly quantity: number;
    readonly quantityUnit: "kg/day";
    readonly quantityBasis: OutputBasis;
    readonly asFedQuantity: Present<number> | Missing;
    readonly dmQuantity: Present<number> | Missing;
    /** CP contribution in g/day, from model constraint coefficients. */
    readonly cpContribution: number;
    /** DE contribution in Mcal/day, from model constraint coefficients. */
    readonly deContribution: number;
    /** Cost contribution in the objective currency, when the objective is cost. */
    readonly costContribution: Present<number> | Missing;
    readonly provenance: ReconstructionIngredientProvenance;
}
interface ReconstructedDfi {
    /** Original DFI lower bound (kg/day as-fed). */
    readonly lower: number;
    /** Original DFI upper bound (kg/day as-fed). */
    readonly upper: number;
    /** Reconstructed DFI activity in kg/day as-fed. */
    readonly actual: number;
    readonly unit: "kg/day";
    readonly basis: "kgAsFedPerDay";
    readonly residualLower: number | null;
    readonly residualUpper: number | null;
    readonly verification: VerificationCheckStatus;
}
interface ReconstructedTotals {
    /** Total quantity in the requested output basis. */
    readonly quantity: Present<number>;
    readonly quantityUnit: "kg/day";
    readonly quantityBasis: OutputBasis;
    readonly asFedQuantity: Present<number> | Missing;
    readonly dmQuantity: Present<number> | Missing;
    readonly cp: Present<number>;
    readonly de: Present<number>;
    readonly dfi: ReconstructedDfi;
    readonly cost: Present<number> | Missing;
    readonly costCurrency?: string;
    readonly costQuantityBasis?: OutputBasis;
}
interface ReconstructedObjective {
    readonly policy: "feasibility" | "cost";
    readonly direction: "minimize" | "maximize";
    readonly unit: string;
    readonly solverReportedValue: number | null;
    readonly reconstructedValue: number | null;
    readonly difference: number | null;
    readonly verification: VerificationCheckStatus;
    readonly approvalSource?: string;
    readonly costCurrency?: string;
    readonly costQuantityBasis?: OutputBasis;
}
interface ReconstructionResidual {
    readonly check: string;
    readonly variableId?: string;
    readonly constraintId?: string;
    readonly expected?: unknown;
    readonly actual?: unknown;
    readonly tolerance?: number;
    readonly absoluteDifference?: number;
    readonly status: VerificationCheckStatus;
}
interface ReconstructionVerification {
    readonly status: "verified" | "failed" | "inconclusive";
    readonly checks: {
        readonly modelIdentity: VerificationCheckStatus;
        readonly resultEligibility: VerificationCheckStatus;
        readonly mapping: VerificationCheckStatus;
        readonly numericValidity: VerificationCheckStatus;
        readonly variableBounds: VerificationCheckStatus;
        readonly constraints: VerificationCheckStatus;
        readonly objective: VerificationCheckStatus;
        readonly dmConversion: VerificationCheckStatus;
        readonly cost: VerificationCheckStatus;
    };
    readonly policy?: NumericalVerificationPolicy;
    readonly residuals: readonly ReconstructionResidual[];
    readonly notes?: readonly string[];
}
interface ReconstructionResult {
    readonly status: ReconstructionStatus;
    readonly modelFingerprint?: string;
    readonly modelIdentity: "verified" | "unavailable";
    readonly solverOutcome: SolverOutcome;
    /** Always null unless status is accepted. */
    readonly ingredients: readonly ReconstructedIngredient[] | null;
    /** Always null unless status is accepted. */
    readonly totals: ReconstructedTotals | null;
    /** Always null unless status is accepted. */
    readonly objective: ReconstructedObjective | null;
    readonly verification: ReconstructionVerification | null;
    readonly diagnostics: readonly FormulationErrorEntry[];
    readonly warnings: readonly FormulationErrorEntry[];
}

/**
 * Content fingerprint over a domain/version-tagged canonical model payload.
 * Array order is significant; object key order is not.
 */
declare function computeModelFingerprint(model: FormulationModel): string;

declare function reconstructSolverResult(result: SolverResult, context: ReconstructionContext): ReconstructionResult;

type PresentationRounding = {
    readonly quantity: number;
    readonly nutrient: number;
    readonly currency: number;
};
type CurrencyDisplay = "symbol" | "code" | "none";
interface PresentationFormatPolicy {
    readonly locale: string;
    readonly rounding: PresentationRounding;
    readonly unavailableText: string;
    readonly currencyDisplay: CurrencyDisplay;
    readonly showZeroQuantityRows: boolean;
    readonly showIdentifiers: boolean;
    readonly includeConstraints: boolean;
    readonly includeObjective: boolean;
    readonly includeDiagnostics: boolean;
    readonly includeWarnings: boolean;
    readonly showVerificationStatus: boolean;
    readonly showResiduals: boolean;
}
interface PresentationOptions {
    readonly format?: Partial<PresentationFormatPolicy>;
    readonly includeObjective?: boolean;
    readonly model?: FormulationModel;
}
interface PresentationRequirement {
    readonly semantics: "minimum" | "maximum" | "range" | "equality" | "unknown";
    readonly value: number | null;
    readonly unit: string | null;
    readonly source: string | null;
    readonly basis: "asFed" | "DM" | null;
}
interface PresentationConstraint {
    readonly id: string;
    readonly kind: "daily-feed-intake" | "nutrient" | "generic" | "unsupported";
    readonly nutrient?: "cp" | "de";
    readonly label: string;
    readonly expressionUnit: string;
    readonly quantityBasis: "kgAsFedPerDay";
    readonly lowerBound: number | null;
    readonly upperBound: number | null;
    readonly lowerInclusive: boolean;
    readonly upperInclusive: boolean;
    readonly actual: number | null;
    readonly policy: "minimum" | "maximum" | "range" | "equality" | "unknown" | "notApplicable";
    readonly status: VerificationCheckStatus;
    readonly residualLower: number | null;
    readonly residualUpper: number | null;
    readonly tolerance: number | null;
    readonly requirement: PresentationRequirement | null;
    readonly relatedDiagnostics: readonly FormulationErrorEntry[];
    readonly displays: {
        readonly bounds: string;
        readonly actual: string;
        readonly residualLower: string | null;
        readonly residualUpper: string | null;
    };
}
interface PresentationDfi {
    readonly lower: number;
    readonly upper: number;
    readonly actual: number;
    readonly unit: "kg/day";
    readonly basis: "kgAsFedPerDay";
    readonly residualLower: number | null;
    readonly residualUpper: number | null;
    readonly verification: VerificationCheckStatus;
    readonly lowerDisplay: string;
    readonly upperDisplay: string;
    readonly actualDisplay: string;
    readonly residualLowerDisplay: string | null;
    readonly residualUpperDisplay: string | null;
}
interface PresentationTotals {
    readonly quantity: {
        readonly kind: "present";
        readonly value: number;
    };
    readonly quantityUnit: "kg/day";
    readonly quantityBasis: OutputBasis;
    readonly quantityDisplay: string;
    readonly asFedQuantity: {
        readonly kind: "present";
        readonly value: number;
    } | {
        readonly kind: "missing";
    };
    readonly dmQuantity: {
        readonly kind: "present";
        readonly value: number;
    } | {
        readonly kind: "missing";
    };
    readonly asFedQuantityDisplay: string | null;
    readonly dmQuantityDisplay: string | null;
    readonly cp: {
        readonly kind: "present";
        readonly value: number;
    };
    readonly de: {
        readonly kind: "present";
        readonly value: number;
    };
    readonly cpDisplay: string;
    readonly deDisplay: string;
    readonly dfi: PresentationDfi;
    readonly cost: {
        readonly kind: "present";
        readonly value: number;
    } | {
        readonly kind: "missing";
    };
    readonly costCurrency?: string;
    readonly costQuantityBasis?: OutputBasis;
    readonly costDisplay: string | null;
    readonly partial: boolean;
    readonly missingFields: readonly string[];
}
interface PresentationObjective {
    readonly policy: "feasibility" | "cost";
    readonly type: "feasibility-only" | "least-cost";
    readonly direction: "minimize" | "maximize";
    readonly unit: string;
    readonly solverReportedValue: number | null;
    readonly reconstructedValue: number | null;
    readonly difference: number | null;
    readonly verification: VerificationCheckStatus;
    readonly approvalSource?: string;
    readonly costCurrency?: string;
    readonly costQuantityBasis?: OutputBasis;
    readonly solverReportedDisplay: string | null;
    readonly reconstructedDisplay: string | null;
    readonly differenceDisplay: string | null;
    readonly summary: string;
}
interface PresentationIngredient {
    readonly ingredientId: string;
    readonly variableId: string;
    readonly selectedItemId: string;
    readonly sourceFeedId: string;
    readonly feedId?: string;
    readonly displayName?: string;
    readonly quantity: {
        readonly kind: "present";
        readonly value: number;
    };
    readonly quantityUnit: "kg/day";
    readonly quantityBasis: OutputBasis;
    readonly quantityDisplay: string;
    readonly asFedQuantity: {
        readonly kind: "present";
        readonly value: number;
    } | {
        readonly kind: "missing";
    };
    readonly dmQuantity: {
        readonly kind: "present";
        readonly value: number;
    } | {
        readonly kind: "missing";
    };
    readonly asFedQuantityDisplay: string | null;
    readonly dmQuantityDisplay: string | null;
    readonly cpContribution: number;
    readonly deContribution: number;
    readonly costContribution: {
        readonly kind: "present";
        readonly value: number;
    } | {
        readonly kind: "missing";
    };
    readonly cpContributionDisplay: string;
    readonly deContributionDisplay: string;
    readonly costContributionDisplay: string | null;
    readonly provenance: ReconstructionIngredientProvenance;
}
interface PresentationMetadata {
    readonly presentationVersion: "1.0";
    readonly modelFingerprint?: string;
    readonly modelIdentity: "verified" | "unavailable";
    readonly solverOutcome: SolverOutcome;
    readonly outputBasis?: OutputBasis;
}
interface PresentationFormulation {
    readonly kind: "formulation";
    readonly status: "accepted";
    readonly ingredients: readonly PresentationIngredient[];
    readonly totals: PresentationTotals;
    readonly objective: PresentationObjective;
    readonly constraints: readonly PresentationConstraint[];
    readonly verification: ReconstructionVerification;
    readonly diagnostics: readonly FormulationErrorEntry[];
    readonly warnings: readonly FormulationErrorEntry[];
    readonly metadata: PresentationMetadata;
}
type FailureReason = "invalid_input" | "policy_violation" | "non_eligible_result" | "missing_verification" | "infeasible" | "infeasible_or_unbounded" | "unbounded" | "timeout_or_iteration_limit" | "interrupted" | "solver_error" | "malformed_payload" | "model_identity_mismatch" | "reconstruction_rejected" | "numerical_verification_failed" | "numerical_policy_unavailable" | "inconclusive_or_unsupported";
interface PresentationFailure {
    readonly kind: "failure";
    readonly status: Exclude<ReconstructionStatus, "accepted">;
    readonly reason: FailureReason;
    readonly summary: string;
    readonly solverOutcome: SolverOutcome;
    readonly modelFingerprint?: string;
    readonly modelIdentity: "verified" | "unavailable";
    readonly verification: ReconstructionVerification | null;
    readonly relatedConstraintIds: readonly string[];
    readonly diagnostics: readonly FormulationErrorEntry[];
    readonly warnings: readonly FormulationErrorEntry[];
    readonly metadata: PresentationMetadata;
}
type FormulationPresentation = PresentationFormulation | PresentationFailure;

declare const defaultPresentationFormat: PresentationFormatPolicy;

declare function buildFormulationPresentation(outcome: ReconstructionResult, options?: PresentationOptions): FormulationPresentation;

type FormulationPipelineStage = "input" | "status" | "feeds" | "request" | "normalization" | "coefficients" | "variables" | "constraints" | "model" | "solver" | "reconstruction";
interface FormulationPipelineInput {
    /** Horse parameters as supplied by the validated web form. */
    readonly parameters: Record<string, unknown>;
    /** Body weight in kilograms (finite, strictly positive). */
    readonly weightKg: number;
    /** Seasonal intake context; required, never defaulted. */
    readonly season: "summer" | "winter";
    /** Canonical feed IDs, in selection order. Draft amounts are intentionally absent. */
    readonly feedIds: readonly string[];
    /** Optional UI status selection; compared to the engine-derived status. */
    readonly expectedStatusId?: string;
    /** Caller-supplied request identity. The server action generates it. */
    readonly requestId: string;
    /** Explicit feasibility approval; required and fail-closed. */
    readonly approval: FeasibilityObjectiveApproval;
    /** Explicit reconstruction tolerances; production default when omitted. */
    readonly numericalPolicy?: NumericalVerificationPolicy;
    /** Optional solver backend seam; production uses the real HiGHS backend. */
    readonly backend?: SolverBackend;
    /** Optional server-side solve limit; production default when omitted. */
    readonly timeLimitSeconds?: number;
}
interface FormulationPipelineSuccess {
    readonly ok: true;
    readonly presentation: FormulationPresentation;
}
interface FormulationPipelineFailure {
    readonly ok: false;
    readonly stage: FormulationPipelineStage;
    readonly code: string;
    readonly message: string;
    readonly diagnostics: readonly FormulationErrorEntry[];
    readonly warnings?: readonly FormulationErrorEntry[];
    readonly presentation?: FormulationPresentation;
}
type FormulationPipelineResult = FormulationPipelineSuccess | FormulationPipelineFailure;
declare const PRODUCTION_NUMERICAL_POLICY: NumericalVerificationPolicy;
declare const DEFAULT_SOLVER_TIME_LIMIT_SECONDS = 30;
declare function runFormulationPipeline(input: FormulationPipelineInput): Promise<FormulationPipelineResult>;

export { DEFAULT_SOLVER_TIME_LIMIT_SECONDS, FEED_UNITS, FORMULATION_REQUEST_SCHEMA_VERSION, FORMULATION_VALIDATOR_VERSION, FormulationError, FormulationErrorCode, FormulationErrorCode as FormulationErrorCodeType, PRODUCTION_NUMERICAL_POLICY, RECOGNIZED_CLASSIFICATIONS, SUPPORTED_BASES, SUPPORTED_UNITS, __validatedFormulationInputBrand, adaptDfi, adaptHorseRequirements, adaptHorseRequirementsFromStatusInput, adaptRequirementEntry, adaptRequirements, assembleFormulationModel, assembleFormulationRequest, assertBasisSupported, assertDfiBounds, assertFiniteNumber, assertNonNegative, assertPresent, assertUnitSupported, assertValidDryMatterFraction, buildCrudeProteinConstraint, buildDailyFeedIntakeConstraint, buildDigestibleEnergyConstraint, buildFormulationPresentation, buildHorseNutrientConstraints, classifyFeedCatalog, classifyFeedRecord, classifyRequirement, computeModelFingerprint, defaultPresentationFormat, fatalError, generateDecisionVariables, getFeedById, getFeedCatalog, getScopedFeedIdentity, isFeedClassification, isMissing, isNotAvailable, isPresent, loadFeedUnits, loadFeeds, normalizeFormulationRequest, reconstructSolverResult, resolveObjective, runFormulationPipeline, selectRequirement, solveFormulationModel, validateDfiBounds, validateFormulationModel, validateFormulationRequest, warningError };
export type { AdaptRequirementOptions, AdaptRequirementResult, AdaptRequirementsResult, BackendTolerances, BoundMappingResult, ClassificationSourceValue, ClassificationStatus, ClassifiedFeedCatalogResult, ClassifiedFeedRecord, ClassifiedSemantics, CoefficientBasis, CoefficientQuantityBasis, ConstraintReference, CostObjectiveContract, CostObjectivePolicy, CostObjectiveTermInput, CurrencyDisplay, DailyFeedIntakeConstraint, DecisionVariable, DecisionVariableBound, DecisionVariableGenerationFailure, DecisionVariableGenerationMetadata, DecisionVariableGenerationResult, DecisionVariableGenerationSuccess, DfiConstraintGenerationFailure, DfiConstraintGenerationInput, DfiConstraintGenerationMetadata, DfiConstraintGenerationResult, DfiConstraintGenerationSuccess, DfiConstraintTerm, DfiObservation, DryMatterInfo, ErrorSeverity, FailureReason, FeasibilityObjectiveApproval, FeedAnalysis, FeedClassification, FeedClassificationResult, FeedFormulationRow, FeedNutrientCoefficients, FeedRecordIdentity, FeedReference, FeedVariableMapping, FormulationErrorEntry, FormulationFailure, FormulationModel, FormulationNormalizationFailure, FormulationNormalizationResult, FormulationNormalizationSuccess, FormulationPipelineFailure, FormulationPipelineInput, FormulationPipelineResult, FormulationPipelineStage, FormulationPipelineSuccess, FormulationPresentation, FormulationRequest, FormulationRequestAssemblyInput, FormulationRequestAssemblyResult, FormulationRequestCompleteness, FormulationRequestIdentity, FormulationResult, FormulationSelectedFeed, FormulationSettings, FormulationSuccess, FormulationValidationMetadata, FormulationValidationResult, HorseReference, HorseRequirementSnapshot, HorseRequirementsAdapterComplete, HorseRequirementsAdapterFailed, HorseRequirementsAdapterInput, HorseRequirementsAdapterOptions, HorseRequirementsAdapterPartial, HorseRequirementsAdapterResult, HorseRequirementsObservations, HorseStatusInput, IsValidatedFormulationInput, LinearConstraint, LinearConstraintTermRef, LinearConstraintValidationView, LinearObjective, LinearObjectiveTerm, Missing, ModelAssemblyFailure, ModelAssemblyInput, ModelAssemblyResult, ModelAssemblySuccess, ModelMetadata, NormalizationMetadata, NormalizationTraceability, NormalizedCPCoefficient, NormalizedDECoefficient, NormalizedDFIBound, NormalizedFormulationInput, NotAvailable, NumericalVerificationPolicy, NutrientAnalysis, NutrientCoefficient, NutrientCoefficientGenerationFailure, NutrientCoefficientGenerationMetadata, NutrientCoefficientGenerationResult, NutrientCoefficientGenerationSuccess, NutrientCoefficientUnit, NutrientConstraint, NutrientConstraintBounds, NutrientConstraintBuildFailure, NutrientConstraintBuildMetadata, NutrientConstraintBuildResult, NutrientConstraintBuildSuccess, NutrientConstraintGenerationInput, NutrientConstraintNutrient, NutrientConstraintProvenance, NutrientConstraintQuantityBasis, NutrientConstraintRequirementProvenance, NutrientConstraintSemantics, NutrientConstraintSetFailure, NutrientConstraintSetMetadata, NutrientConstraintSetResult, NutrientConstraintSetSuccess, NutrientConstraintTerm, NutrientExpressionUnit, NutrientId, NutrientSourceDescriptor, NutrientSourceStatus, ObjectiveInput, OptimizationModelHandoff, OutputBasis, PreSolveAnalysis, PreSolveFeasibility, PreSolveObjectiveAnalysis, PreSolveValidationFailure, PreSolveValidationResult, PreSolveValidationSuccess, Present, PresentationConstraint, PresentationDfi, PresentationFailure, PresentationFormatPolicy, PresentationIngredient, PresentationMetadata, PresentationModel, PresentationObjective, PresentationOptions, PresentationRequirement, PresentationRounding, PresentationTableRow, PresentationTotals, RawFormulationRequest, ReconstructedDfi, ReconstructedIngredient, ReconstructedObjective, ReconstructedTotals, ReconstructionContext, ReconstructionIngredientProvenance, ReconstructionResidual, ReconstructionResult, ReconstructionStatus, ReconstructionVerification, Requirement, RequirementComparison, RequirementObservation, RequirementSelectionResult, RequirementSemantics, RequirementsAdapterState, SolutionVerification, SolutionVerificationTolerances, SolveFormulationModelOptions, SolverAcceptedSolution, SolverBackend, SolverBackendResult, SolverBackendStatus, SolverCandidateSolution, SolverFailureStage, SolverInput, SolverOutcome, SolverResult, SolverResultHandoff, SolverStatus, SourceFeedRecord, UndecidedObjective, ValidatedFormulationInput, ValidationOutcome, ValueTraceability, VariableDomain, VariableQuantityBasis, VerificationCheckStatus, VerificationStatus };
