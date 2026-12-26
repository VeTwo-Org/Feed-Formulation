//==========================================================================================//
//  Formulation Domain — Contract Types (Phase 01)                                          //
//  Contracts only: no calculation, no solver, no UI, no presentation formatting.           //
//  Initial scope: HORSE only. Nutrients: CP (shared) and DE (energy). Intake: DFI.         //
//==========================================================================================//

import type { Quantity } from "@vetwo/units";
import type { NutrientKey } from "@vetwo/nutrition-units";
import type { FormulationErrorEntry } from "./errors";

// -----------------------------------------------------------------------------
// Presence model: missing data is explicit, never silently zero.
// -----------------------------------------------------------------------------

/** A value that is present and valid. */
export interface Present<ValueType> {
  readonly kind: "present";
  readonly value: ValueType;
}

/** Data is absent / missing; must not be interpreted as zero. */
export interface Missing {
  readonly kind: "missing";
}

/** Data is not applicable for this context. */
export interface NotAvailable {
  readonly kind: "notAvailable";
}

/** A numeric analysis value with explicit presence, unit, and measurement basis. */
export type NutrientAnalysis<ValueType extends number | undefined = number> =
  | (Present<ValueType> & {
      readonly unit: string;
      readonly basis: "asFed" | "DM";
    })
  | Missing
  | NotAvailable;

export function isPresent<ValueType extends number | undefined>(
  analysis: NutrientAnalysis<ValueType>,
): analysis is Present<ValueType> & {
  readonly unit: string;
  readonly basis: "asFed" | "DM";
} {
  return analysis.kind === "present";
}

export function isMissing(analysis: NutrientAnalysis): analysis is Missing {
  return analysis.kind === "missing";
}

export function isNotAvailable(
  analysis: NutrientAnalysis,
): analysis is NotAvailable {
  return analysis.kind === "notAvailable";
}

// -----------------------------------------------------------------------------
// Dry matter information.
// -----------------------------------------------------------------------------

/** Dry matter information for a feed, preserving original unit and basis. */
export interface DryMatterInfo {
  readonly value: number;
  /** Original unit symbol as declared by the source (e.g. "%"). */
  readonly unit: string;
  /** Measurement basis of the value. */
  readonly basis: "asFed" | "DM";
  /** Source reference or provenance. */
  readonly source?: string;
}

// -----------------------------------------------------------------------------
// Feed reference — stable identification, never array index or display name alone.
// -----------------------------------------------------------------------------

/** Stable reference to a feed in a catalog. */
export interface FeedReference {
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

// -----------------------------------------------------------------------------
// Feed analysis input.
// -----------------------------------------------------------------------------

/** Analysis of a single feed, with original units and bases preserved. */
export interface FeedAnalysis {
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

// -----------------------------------------------------------------------------
// Requirement semantics — minimum, maximum, range, or target.
// -----------------------------------------------------------------------------

/** Requirement semantics discriminated union. */
export type RequirementSemantics = "minimum" | "maximum" | "range" | "target";

/** A single nutrient requirement with unit, basis, and semantics. */
export interface Requirement<ValueType extends number = number> {
  readonly semantics: RequirementSemantics;
  readonly value: ValueType;
  /** Unit symbol (e.g. "g/day", "kg/day", "Mcal/day", "Mcal/kg"). */
  readonly unit: string;
  /** Measurement basis when applicable (e.g. "DM", "asFed"). Undefined when not specified by source. */
  readonly basis?: "asFed" | "DM";
  /** Source/provenance information sufficient to trace back to the requirement API. */
  readonly source?: string;
}

// -----------------------------------------------------------------------------
// Horse requirement snapshot.
// -----------------------------------------------------------------------------

/** Reference to the resolved animal context. */
export interface HorseReference {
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
export interface HorseRequirementSnapshot {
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

// -----------------------------------------------------------------------------
// Raw formulation request — assembled input, not validated or normalized.
// -----------------------------------------------------------------------------

/** Explicit formulation settings when supported. */
export interface FormulationSettings {
  readonly quantityBasis?: "kgDMPerDay" | "kgAsFedPerDay";
  readonly objectivePolicy?: "feasibility" | "cost";
}

/** Raw formulation request input. */
export interface RawFormulationRequest {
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

// -----------------------------------------------------------------------------
// Validated formulation input — passed structural and domain checks.
// -----------------------------------------------------------------------------

/** Brand marker to distinguish validated input from raw input. */
export const __validatedFormulationInputBrand: unique symbol = Symbol(
  "__validatedFormulationInput",
);

/** Validated formulation input — guarantees structural and domain checks passed. */
export interface ValidatedFormulationInput {
  readonly [__validatedFormulationInputBrand]: never;
  readonly horse: HorseReference;
  readonly selectedFeeds: ReadonlyArray<FeedReference>;
  readonly analyses: ReadonlyArray<FeedAnalysis>;
  readonly settings: Required<FormulationSettings>;
  readonly sourceIds: ReadonlyArray<string>;
}

/** Type-level helper: guarantees this is validated input, not raw. */
export type IsValidatedFormulationInput<T> = T extends ValidatedFormulationInput
  ? true
  : false;

// -----------------------------------------------------------------------------
// Normalized formulation input — single declared quantity basis, traceable.
// -----------------------------------------------------------------------------

/** Traceability link from a normalized value to its original. */
export interface ValueTraceability {
  readonly originalValue: number;
  readonly originalUnit: string;
  readonly originalBasis?: "asFed" | "DM";
  readonly source?: string;
}

/** Provenance for a Phase 06 as-fed normalized value. */
export interface NormalizationTraceability {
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
export interface NormalizedCPCoefficient {
  readonly feedId: string;
  readonly itemId: string;
  /** CP concentration in g/kg as-fed. */
  readonly value: number;
  readonly unit: "g/kg";
  readonly basis: "asFed";
  readonly traceability: NormalizationTraceability;
}

/** Normalized DE coefficient (Mcal DE per kg as-fed). */
export interface NormalizedDECoefficient {
  readonly feedId: string;
  readonly itemId: string;
  /** DE concentration in Mcal/kg as-fed. */
  readonly value: number;
  readonly unit: "Mcal/kg";
  readonly basis: "asFed";
  readonly traceability: NormalizationTraceability;
}

/** Normalized DFI bound on the as-fed basis. */
export interface NormalizedDFIBound {
  readonly value: number;
  readonly unit: "kg/day";
  readonly basis: "asFed";
  readonly semantics: "minimum" | "maximum";
  readonly traceability: NormalizationTraceability;
}

/** Normalized formulation input on the single as-fed basis. */
export interface NormalizedFormulationInput {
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

// -----------------------------------------------------------------------------
// Optimization model handoff — mapping normalized data to solver-independent model.
// -----------------------------------------------------------------------------

/** Feed-to-variable mapping entry. */
export interface FeedVariableMapping {
  readonly feedId: string;
  /** Stable LP variable identifier (e.g. "f0"). */
  readonly variableId: string;
}

/** Constraint identifier with provenance. */
export interface ConstraintReference {
  readonly constraintId: string;
  readonly description: string;
  readonly provenance?: string;
}

/** Optimization model handoff contract. */
export interface OptimizationModelHandoff {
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

// -----------------------------------------------------------------------------
// Solver result handoff — distinguishing solver outcomes.
// -----------------------------------------------------------------------------

/** Solver statuses the domain distinguishes. */
export type SolverStatus =
  | "optimal"
  | "feasibleNotOptimal"
  | "infeasible"
  | "unbounded"
  | "interrupted"
  | "solverError"
  | "invalidOutput";

/** Solver result handoff, referencing existing typed solver result where possible. */
export interface SolverResultHandoff {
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

// -----------------------------------------------------------------------------
// Formulation result — future result contract.
// -----------------------------------------------------------------------------

/** Per-feed daily contribution. */
export interface FeedFormulationRow {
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
export interface RequirementComparison {
  readonly nutrientKey: "cp" | "de";
  readonly requirement: Requirement<number>;
  readonly actual: number;
  readonly unit: string;
  readonly met: boolean | undefined; // undefined when semantics cannot be evaluated yet
  readonly margin?: number;
}

/** Verification status of the formulation. */
export type VerificationStatus =
  "verified" | "partial" | "failed" | "notVerified";

/** Successful formulation result. */
export interface FormulationSuccess {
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
export interface FormulationFailure {
  readonly ok: false;
  readonly solverStatus: SolverStatus;
  readonly errorCode: string;
  readonly errorMessage: string;
  readonly rows: never; // no fabricated rows on failure
  readonly warnings: ReadonlyArray<{
    readonly code: string;
    readonly message: string;
    readonly severity: "info" | "warning";
  }>;
  readonly provenance: ReadonlyArray<ValueTraceability>;
}

export type FormulationResult = FormulationSuccess | FormulationFailure;

// -----------------------------------------------------------------------------
// Presentation model — table-oriented, types only, no rendering logic.
// -----------------------------------------------------------------------------

/** A single table row for the formulation table. */
export interface PresentationTableRow {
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
export interface PresentationModel {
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

// -----------------------------------------------------------------------------
// Phase 03 — Horse requirements / daily feed intake adapter
// -----------------------------------------------------------------------------

/** Adapter result state. */
export type RequirementsAdapterState = "complete" | "partial" | "failed";

/** Observation of a single CP or DE requirement extracted from the upstream API. */
export interface RequirementObservation {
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
export interface DfiObservation {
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
export interface HorseRequirementsObservations {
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
export interface HorseRequirementsAdapterComplete extends HorseRequirementsAdapterBase {
  readonly state: "complete";
  readonly horse: HorseReference;
  readonly snapshot: HorseRequirementSnapshot;
}

/** Partial: some information preserved, but one or more required items are missing/ambiguous/invalid; not usable. */
export interface HorseRequirementsAdapterPartial extends HorseRequirementsAdapterBase {
  readonly state: "partial";
  readonly horse: HorseReference;
  readonly snapshot: HorseRequirementSnapshot;
}

/** Failed: no usable snapshot; any partial snapshot is preserved when available. */
export interface HorseRequirementsAdapterFailed extends HorseRequirementsAdapterBase {
  readonly state: "failed";
  readonly horse?: HorseReference;
  readonly snapshot?: HorseRequirementSnapshot;
}

export type HorseRequirementsAdapterResult =
  | HorseRequirementsAdapterComplete
  | HorseRequirementsAdapterPartial
  | HorseRequirementsAdapterFailed;
