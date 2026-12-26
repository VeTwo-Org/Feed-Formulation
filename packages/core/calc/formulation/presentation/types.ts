import type { FormulationErrorEntry } from "../errors";
import type { FormulationModel } from "../model/types";
import type { SolverOutcome } from "../solver/types";
import type {
  OutputBasis,
  ReconstructionIngredientProvenance,
  ReconstructionStatus,
  ReconstructionVerification,
  VerificationCheckStatus,
} from "../resultReconstruction/types";

export type PresentationRounding = {
  readonly quantity: number;
  readonly nutrient: number;
  readonly currency: number;
};

export type CurrencyDisplay = "symbol" | "code" | "none";

export interface PresentationFormatPolicy {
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

export interface PresentationOptions {
  readonly format?: Partial<PresentationFormatPolicy>;
  readonly includeObjective?: boolean;
  readonly model?: FormulationModel;
}

export interface PresentationRequirement {
  readonly semantics: "minimum" | "maximum" | "range" | "equality" | "unknown";
  readonly value: number | null;
  readonly unit: string | null;
  readonly source: string | null;
  readonly basis: "asFed" | "DM" | null;
}

export interface PresentationConstraint {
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
  readonly policy:
    "minimum" | "maximum" | "range" | "equality" | "unknown" | "notApplicable";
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

export interface PresentationDfi {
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

export interface PresentationTotals {
  readonly quantity: { readonly kind: "present"; readonly value: number };
  readonly quantityUnit: "kg/day";
  readonly quantityBasis: OutputBasis;
  readonly quantityDisplay: string;
  readonly asFedQuantity:
    | { readonly kind: "present"; readonly value: number }
    | { readonly kind: "missing" };
  readonly dmQuantity:
    | { readonly kind: "present"; readonly value: number }
    | { readonly kind: "missing" };
  readonly asFedQuantityDisplay: string | null;
  readonly dmQuantityDisplay: string | null;
  readonly cp: { readonly kind: "present"; readonly value: number };
  readonly de: { readonly kind: "present"; readonly value: number };
  readonly cpDisplay: string;
  readonly deDisplay: string;
  readonly dfi: PresentationDfi;
  readonly cost:
    | { readonly kind: "present"; readonly value: number }
    | { readonly kind: "missing" };
  readonly costCurrency?: string;
  readonly costQuantityBasis?: OutputBasis;
  readonly costDisplay: string | null;
  readonly partial: boolean;
  readonly missingFields: readonly string[];
}

export interface PresentationObjective {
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

export interface PresentationIngredient {
  readonly ingredientId: string;
  readonly variableId: string;
  readonly selectedItemId: string;
  readonly sourceFeedId: string;
  readonly feedId?: string;
  readonly displayName?: string;
  readonly quantity: { readonly kind: "present"; readonly value: number };
  readonly quantityUnit: "kg/day";
  readonly quantityBasis: OutputBasis;
  readonly quantityDisplay: string;
  readonly asFedQuantity:
    | { readonly kind: "present"; readonly value: number }
    | { readonly kind: "missing" };
  readonly dmQuantity:
    | { readonly kind: "present"; readonly value: number }
    | { readonly kind: "missing" };
  readonly asFedQuantityDisplay: string | null;
  readonly dmQuantityDisplay: string | null;
  readonly cpContribution: number;
  readonly deContribution: number;
  readonly costContribution:
    | { readonly kind: "present"; readonly value: number }
    | { readonly kind: "missing" };
  readonly cpContributionDisplay: string;
  readonly deContributionDisplay: string;
  readonly costContributionDisplay: string | null;
  readonly provenance: ReconstructionIngredientProvenance;
}

export interface PresentationMetadata {
  readonly presentationVersion: "1.0";
  readonly modelFingerprint?: string;
  readonly modelIdentity: "verified" | "unavailable";
  readonly solverOutcome: SolverOutcome;
  readonly outputBasis?: OutputBasis;
}

export interface PresentationFormulation {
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

export type FailureReason =
  | "invalid_input"
  | "policy_violation"
  | "non_eligible_result"
  | "missing_verification"
  | "infeasible"
  | "infeasible_or_unbounded"
  | "unbounded"
  | "timeout_or_iteration_limit"
  | "interrupted"
  | "solver_error"
  | "malformed_payload"
  | "model_identity_mismatch"
  | "reconstruction_rejected"
  | "numerical_verification_failed"
  | "numerical_policy_unavailable"
  | "inconclusive_or_unsupported";

export interface PresentationFailure {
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

export type FormulationPresentation =
  PresentationFormulation | PresentationFailure;
