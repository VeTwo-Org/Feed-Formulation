import type { FormulationErrorEntry } from "../errors";
import { fatalError } from "../errors";
import type { FormulationModel } from "../model/types";
import type { SolverOutcome } from "../solver/types";
import type {
  ReconstructionResult,
  ReconstructionStatus,
  ReconstructionVerification,
  VerificationCheckStatus,
} from "../resultReconstruction/types";
import {
  defaultPresentationFormat,
  formatCurrency,
  formatNumber,
  resolvePresentationFormat,
} from "./formatting";
import type {
  FailureReason,
  FormulationPresentation,
  PresentationConstraint,
  PresentationDfi,
  PresentationFailure,
  PresentationFormulation,
  PresentationFormatPolicy,
  PresentationIngredient,
  PresentationMetadata,
  PresentationObjective,
  PresentationOptions,
  PresentationRequirement,
  PresentationTotals,
} from "./types";

function present(value: number): {
  readonly kind: "present";
  readonly value: number;
} {
  return { kind: "present", value };
}

function missing(): { readonly kind: "missing" } {
  return { kind: "missing" };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

const reconstructionStatuses = new Set([
  "accepted",
  "rejected_invalid_input",
  "rejected_policy_violation",
  "unavailable_non_eligible_result",
  "inconclusive_missing_verification",
]);

function isReconstructionResult(
  value: ReconstructionResult,
): value is ReconstructionResult {
  return (
    isRecord(value) &&
    typeof value.status === "string" &&
    reconstructionStatuses.has(value.status) &&
    Array.isArray(value.diagnostics) &&
    Array.isArray(value.warnings) &&
    (value.ingredients === null || Array.isArray(value.ingredients)) &&
    (value.totals === null || isRecord(value.totals)) &&
    (value.objective === null || isRecord(value.objective)) &&
    (value.verification === null || isRecord(value.verification))
  );
}

function invalidInputFailure(
  message: string,
  format: PresentationFormatPolicy,
): PresentationFailure {
  return {
    kind: "failure",
    status: "rejected_invalid_input",
    reason: "invalid_input",
    summary: message,
    solverOutcome: "error",
    modelIdentity: "unavailable",
    verification: null,
    relatedConstraintIds: [],
    diagnostics: [
      fatalError("INVALID_MODEL_INPUT", message, {
        fieldPath: "reconstructionOutcome",
      }),
    ],
    warnings: [],
    metadata: {
      presentationVersion: "1.0",
      modelIdentity: "unavailable",
      solverOutcome: "error",
      outputBasis: "kgAsFedPerDay",
    },
  };
}

function reasonForFailure(outcome: ReconstructionResult): FailureReason {
  const codes = new Set([
    ...outcome.diagnostics.map((diagnostic) => diagnostic.code),
    ...outcome.warnings.map((warning) => warning.code),
  ]);

  switch (outcome.status) {
    case "rejected_invalid_input":
      return codes.has("INCONSISTENT_MODEL_IDENTITY")
        ? "model_identity_mismatch"
        : "invalid_input";
    case "rejected_policy_violation":
      if (codes.has("INCONSISTENT_MODEL_IDENTITY"))
        return "model_identity_mismatch";
      if (codes.has("RECONSTRUCTION_POLICY_VIOLATION"))
        return "policy_violation";
      if (codes.has("RECONSTRUCTION_OBJECTIVE_MISMATCH"))
        return "numerical_verification_failed";
      return "reconstruction_rejected";
    case "inconclusive_missing_verification":
      if (codes.has("MODEL_IDENTITY_UNAVAILABLE"))
        return "missing_verification";
      if (codes.has("RECONSTRUCTION_NUMERICAL_POLICY_UNAVAILABLE"))
        return "numerical_policy_unavailable";
      if (codes.has("RECONSTRUCTION_RESULT_UNAVAILABLE"))
        return "non_eligible_result";
      return "missing_verification";
    case "unavailable_non_eligible_result":
      switch (outcome.solverOutcome) {
        case "infeasible":
          return "infeasible";
        case "unbounded":
          return "unbounded";
        case "infeasibleOrUnbounded":
          return "infeasible_or_unbounded";
        case "limitReached":
          return "timeout_or_iteration_limit";
        case "interrupted":
          return "interrupted";
        case "backendUnavailable":
        case "error":
          return "solver_error";
        case "malformedResult":
          return "malformed_payload";
        case "translationFailed":
        case "gateFailed":
          return "inconclusive_or_unsupported";
        case "verificationFailed":
          return "numerical_verification_failed";
        default:
          return "non_eligible_result";
      }
    case "accepted":
      return "non_eligible_result";
    default:
      return "inconclusive_or_unsupported";
  }
}

function relatedConstraintIds(
  outcome: ReconstructionResult,
): readonly string[] {
  const ids = new Set<string>();
  for (const residual of outcome.verification?.residuals ?? []) {
    if (residual.constraintId !== undefined) ids.add(residual.constraintId);
  }
  for (const diagnostic of outcome.diagnostics) {
    if (diagnostic.constraintId !== undefined) ids.add(diagnostic.constraintId);
  }
  for (const warning of outcome.warnings) {
    if (warning.constraintId !== undefined) ids.add(warning.constraintId);
  }
  return [...ids];
}

function buildFailure(
  outcome: ReconstructionResult,
  format: PresentationFormatPolicy,
): PresentationFailure {
  const reason = reasonForFailure(outcome);
  const summary =
    reason === "infeasible"
      ? "The solver reported an infeasible result; no formulation was reconstructed."
      : reason === "unbounded"
        ? "The solver reported an unbounded result; no formulation was reconstructed."
        : reason === "infeasible_or_unbounded"
          ? "The solver reported an infeasible-or-unbounded result; no formulation was reconstructed."
          : reason === "timeout_or_iteration_limit"
            ? "The solver reached a limit without an accepted optimal result."
            : reason === "interrupted"
              ? "The solve was interrupted before an accepted optimal result."
              : reason === "solver_error"
                ? "The solver or backend failed before an accepted optimal result."
                : reason === "malformed_payload"
                  ? "The solver result payload was malformed."
                  : reason === "numerical_policy_unavailable"
                    ? "A numerical verification policy is required for acceptance."
                    : reason === "missing_verification"
                      ? "Reconstruction could not be verified."
                      : reason === "model_identity_mismatch"
                        ? "The reconstruction model identity did not match."
                        : "The reconstruction did not produce an accepted formulation.";

  return {
    kind: "failure",
    status: outcome.status as Exclude<ReconstructionStatus, "accepted">,
    reason,
    summary,
    solverOutcome: outcome.solverOutcome,
    ...(outcome.modelFingerprint !== undefined
      ? { modelFingerprint: outcome.modelFingerprint }
      : {}),
    modelIdentity: outcome.modelIdentity,
    verification: outcome.verification,
    relatedConstraintIds: relatedConstraintIds(outcome),
    diagnostics: outcome.diagnostics,
    warnings: outcome.warnings,
    metadata: {
      presentationVersion: "1.0",
      ...(outcome.modelFingerprint !== undefined
        ? { modelFingerprint: outcome.modelFingerprint }
        : {}),
      modelIdentity: outcome.modelIdentity,
      solverOutcome: outcome.solverOutcome,
    },
  };
}

function buildTotals(
  totals: NonNullable<ReconstructionResult["totals"]>,
  format: PresentationFormatPolicy,
): PresentationTotals {
  const asFed = totals.asFedQuantity;
  const dm = totals.dmQuantity;
  const cost = totals.cost;
  const missingFields: string[] = [];
  if (asFed.kind === "missing") missingFields.push("asFedQuantity");
  if (dm.kind === "missing") missingFields.push("dmQuantity");
  if (cost.kind === "missing") missingFields.push("cost");

  const dfi: PresentationDfi = {
    lower: totals.dfi.lower,
    upper: totals.dfi.upper,
    actual: totals.dfi.actual,
    unit: "kg/day",
    basis: "kgAsFedPerDay",
    residualLower: totals.dfi.residualLower,
    residualUpper: totals.dfi.residualUpper,
    verification: totals.dfi.verification,
    lowerDisplay: formatNumber(totals.dfi.lower, format, "quantity"),
    upperDisplay: formatNumber(totals.dfi.upper, format, "quantity"),
    actualDisplay: formatNumber(totals.dfi.actual, format, "quantity"),
    residualLowerDisplay:
      totals.dfi.residualLower === null
        ? null
        : formatNumber(totals.dfi.residualLower, format, "quantity"),
    residualUpperDisplay:
      totals.dfi.residualUpper === null
        ? null
        : formatNumber(totals.dfi.residualUpper, format, "quantity"),
  };

  return {
    quantity: present(totals.quantity.value),
    quantityUnit: "kg/day",
    quantityBasis: totals.quantityBasis,
    quantityDisplay: formatNumber(totals.quantity.value, format, "quantity"),
    asFedQuantity: asFed,
    dmQuantity: dm,
    asFedQuantityDisplay:
      asFed.kind === "present"
        ? formatNumber(asFed.value, format, "quantity")
        : null,
    dmQuantityDisplay:
      dm.kind === "present" ? formatNumber(dm.value, format, "quantity") : null,
    cp: present(totals.cp.value),
    de: present(totals.de.value),
    cpDisplay: formatNumber(totals.cp.value, format, "nutrient"),
    deDisplay: formatNumber(totals.de.value, format, "nutrient"),
    dfi,
    cost,
    ...(totals.costCurrency !== undefined
      ? { costCurrency: totals.costCurrency }
      : {}),
    ...(totals.costQuantityBasis !== undefined
      ? { costQuantityBasis: totals.costQuantityBasis }
      : {}),
    costDisplay:
      cost.kind === "present"
        ? formatCurrency(cost.value, totals.costCurrency, format)
        : null,
    partial: false,
    missingFields,
  };
}

function buildObjective(
  objective: NonNullable<ReconstructionResult["objective"]>,
  format: PresentationFormatPolicy,
): PresentationObjective {
  const isCost = objective.policy === "cost";
  const solverReportedDisplay =
    objective.solverReportedValue === null
      ? null
      : isCost
        ? formatCurrency(
            objective.solverReportedValue,
            objective.costCurrency,
            format,
          )
        : formatNumber(objective.solverReportedValue, format, "nutrient");
  const reconstructedDisplay =
    objective.reconstructedValue === null
      ? null
      : isCost
        ? formatCurrency(
            objective.reconstructedValue,
            objective.costCurrency,
            format,
          )
        : formatNumber(objective.reconstructedValue, format, "nutrient");
  const differenceDisplay =
    objective.difference === null
      ? null
      : isCost
        ? formatCurrency(objective.difference, objective.costCurrency, format)
        : formatNumber(objective.difference, format, "nutrient");

  const summary = isCost
    ? `Least-cost objective: ${reconstructedDisplay ?? "unavailable"}.`
    : "Feasibility-only objective; this is not a least-cost result.";

  return {
    policy: objective.policy,
    type: isCost ? "least-cost" : "feasibility-only",
    direction: objective.direction,
    unit: objective.unit,
    solverReportedValue: objective.solverReportedValue,
    reconstructedValue: objective.reconstructedValue,
    difference: objective.difference,
    verification: objective.verification,
    ...(objective.approvalSource !== undefined
      ? { approvalSource: objective.approvalSource }
      : {}),
    ...(objective.costCurrency !== undefined
      ? { costCurrency: objective.costCurrency }
      : {}),
    ...(objective.costQuantityBasis !== undefined
      ? { costQuantityBasis: objective.costQuantityBasis }
      : {}),
    solverReportedDisplay,
    reconstructedDisplay,
    differenceDisplay,
    summary,
  };
}

function buildIngredient(
  ingredient: NonNullable<ReconstructionResult["ingredients"]>[number],
  format: PresentationFormatPolicy,
  costCurrency: string | undefined,
): PresentationIngredient {
  const cost = ingredient.costContribution;
  return {
    ingredientId: ingredient.variableId,
    variableId: ingredient.variableId,
    selectedItemId: ingredient.selectedItemId,
    sourceFeedId: ingredient.sourceFeedId,
    ...(format.showIdentifiers && ingredient.feedId !== undefined
      ? { feedId: ingredient.feedId }
      : {}),
    ...(format.showIdentifiers && ingredient.displayName !== undefined
      ? { displayName: ingredient.displayName }
      : {}),
    quantity: present(ingredient.quantity),
    quantityUnit: "kg/day",
    quantityBasis: ingredient.quantityBasis,
    quantityDisplay: formatNumber(ingredient.quantity, format, "quantity"),
    asFedQuantity: ingredient.asFedQuantity,
    dmQuantity: ingredient.dmQuantity,
    asFedQuantityDisplay:
      ingredient.asFedQuantity.kind === "present"
        ? formatNumber(ingredient.asFedQuantity.value, format, "quantity")
        : null,
    dmQuantityDisplay:
      ingredient.dmQuantity.kind === "present"
        ? formatNumber(ingredient.dmQuantity.value, format, "quantity")
        : null,
    cpContribution: ingredient.cpContribution,
    deContribution: ingredient.deContribution,
    costContribution: cost,
    cpContributionDisplay: formatNumber(
      ingredient.cpContribution,
      format,
      "nutrient",
    ),
    deContributionDisplay: formatNumber(
      ingredient.deContribution,
      format,
      "nutrient",
    ),
    costContributionDisplay:
      cost.kind === "present"
        ? formatCurrency(cost.value, costCurrency, format)
        : null,
    provenance: ingredient.provenance,
  };
}

function derivePolicy(
  lower: number | null,
  upper: number | null,
): "minimum" | "maximum" | "range" | "equality" | "unknown" {
  if (lower === null && upper === null) return "unknown";
  if (lower !== null && upper !== null) {
    if (lower === upper) return "equality";
    if (lower < upper) return "range";
    return "unknown";
  }
  return lower === null ? "maximum" : "minimum";
}

function deriveBoundsText(
  lower: number | null,
  upper: number | null,
  unit: string,
  policy: PresentationFormatPolicy,
): string {
  if (lower === null && upper === null) return "unbounded";
  if (lower !== null && upper !== null) {
    return `${formatNumber(lower, policy, "quantity")} to ${formatNumber(
      upper,
      policy,
      "quantity",
    )} ${unit}`;
  }
  const value = lower !== null ? lower : upper;
  if (value === null) return "unbounded";
  return `${lower === null ? "<=" : ">="} ${formatNumber(
    value,
    policy,
    "quantity",
  )} ${unit}`;
}

function constraintStatus(
  outcome: ReconstructionResult,
  constraintId: string,
): VerificationCheckStatus {
  const residuals =
    outcome.verification?.residuals.filter(
      (residual) => residual.constraintId === constraintId,
    ) ?? [];
  if (residuals.some((residual) => residual.status === "failed"))
    return "failed";
  if (residuals.some((residual) => residual.status === "inconclusive"))
    return "inconclusive";
  if (residuals.some((residual) => residual.status === "verified"))
    return "verified";
  return "notApplicable";
}

function constraintTolerance(
  outcome: ReconstructionResult,
  constraintId: string,
): number | null {
  const residual = outcome.verification?.residuals.find(
    (candidate) =>
      candidate.constraintId === constraintId &&
      candidate.tolerance !== undefined,
  );
  return residual?.tolerance ?? null;
}

function relatedDiagnostics(
  outcome: ReconstructionResult,
  constraintId: string,
): readonly FormulationErrorEntry[] {
  return [...outcome.diagnostics, ...outcome.warnings].filter(
    (diagnostic) => diagnostic.constraintId === constraintId,
  );
}

function requirementFromConstraint(
  constraint: FormulationModel["constraints"][number],
): PresentationRequirement | null {
  if (constraint.kind !== "nutrient") {
    return {
      semantics: "range",
      value: null,
      unit: "kg/day",
      source: null,
      basis: "asFed",
    };
  }
  return {
    semantics: constraint.provenance.requirement.semantics,
    value: constraint.provenance.requirement.value,
    unit: constraint.provenance.requirement.unit,
    source: constraint.provenance.requirement.source ?? null,
    basis: constraint.provenance.requirement.basis ?? null,
  };
}

interface GenericConstraint {
  readonly id: string;
  readonly kind: string;
  readonly expressionUnit?: string;
  readonly quantityBasis?: string;
  readonly lowerBound?: number | null;
  readonly upperBound?: number | null;
  readonly terms: ReadonlyArray<{
    readonly variableId: string;
    readonly coefficient: number;
  }>;
}

function activityFromGeneric(
  constraint: GenericConstraint,
  totals: PresentationTotals,
  ingredientsByVariable: ReadonlyMap<string, PresentationIngredient>,
): number | null {
  let total = 0;
  for (const term of constraint.terms) {
    const ingredient = ingredientsByVariable.get(term.variableId);
    if (ingredient === undefined || ingredient.asFedQuantity.kind !== "present")
      return null;
    total += term.coefficient * ingredient.asFedQuantity.value;
  }
  return Number.isFinite(total) ? total : null;
}

function buildConstraint(
  outcome: ReconstructionResult,
  constraint: FormulationModel["constraints"][number],
  totals: PresentationTotals,
  ingredientsByVariable: ReadonlyMap<string, PresentationIngredient>,
  format: PresentationFormatPolicy,
): PresentationConstraint {
  if (constraint.kind === "daily-feed-intake") {
    const id = constraint.id;
    return {
      id,
      kind: "daily-feed-intake",
      label: "Daily feed intake",
      expressionUnit: "kg/day",
      quantityBasis: "kgAsFedPerDay",
      lowerBound: constraint.lowerBound,
      upperBound: constraint.upperBound,
      lowerInclusive: true,
      upperInclusive: true,
      actual: totals.dfi.actual,
      policy: derivePolicy(constraint.lowerBound, constraint.upperBound),
      status: constraintStatus(outcome, id),
      residualLower: totals.dfi.residualLower,
      residualUpper: totals.dfi.residualUpper,
      tolerance: constraintTolerance(outcome, id),
      requirement: requirementFromConstraint(constraint),
      relatedDiagnostics: relatedDiagnostics(outcome, id),
      displays: {
        bounds: deriveBoundsText(
          constraint.lowerBound,
          constraint.upperBound,
          "kg/day",
          format,
        ),
        actual: formatNumber(totals.dfi.actual, format, "quantity"),
        residualLower:
          totals.dfi.residualLower === null
            ? null
            : formatNumber(totals.dfi.residualLower, format, "quantity"),
        residualUpper:
          totals.dfi.residualUpper === null
            ? null
            : formatNumber(totals.dfi.residualUpper, format, "quantity"),
      },
    };
  }

  const id = constraint.id;
  const actual =
    constraint.nutrient === "cp" ? totals.cp.value : totals.de.value;
  const residualLower =
    constraint.bounds.lower === null ? null : actual - constraint.bounds.lower;
  const residualUpper =
    constraint.bounds.upper === null ? null : actual - constraint.bounds.upper;
  return {
    id,
    kind: "nutrient",
    nutrient: constraint.nutrient,
    label: constraint.nutrient === "cp" ? "Crude protein" : "Digestible energy",
    expressionUnit: constraint.expressionUnit,
    quantityBasis: "kgAsFedPerDay",
    lowerBound: constraint.bounds.lower,
    upperBound: constraint.bounds.upper,
    lowerInclusive: constraint.bounds.lowerInclusive,
    upperInclusive: constraint.bounds.upperInclusive,
    actual,
    policy:
      constraint.bounds.lower === null && constraint.bounds.upper === null
        ? "unknown"
        : constraint.bounds.lower === null
          ? "maximum"
          : constraint.bounds.upper === null
            ? "minimum"
            : "range",
    status: constraintStatus(outcome, id),
    residualLower,
    residualUpper,
    tolerance: constraintTolerance(outcome, id),
    requirement: requirementFromConstraint(constraint),
    relatedDiagnostics: relatedDiagnostics(outcome, id),
    displays: {
      bounds: deriveBoundsText(
        constraint.bounds.lower,
        constraint.bounds.upper,
        constraint.expressionUnit,
        format,
      ),
      actual: formatNumber(actual, format, "nutrient"),
      residualLower:
        residualLower === null
          ? null
          : formatNumber(residualLower, format, "quantity"),
      residualUpper:
        residualUpper === null
          ? null
          : formatNumber(residualUpper, format, "quantity"),
    },
  };
}

function buildGenericConstraint(
  constraint: GenericConstraint,
  outcome: ReconstructionResult,
  totals: PresentationTotals,
  ingredientsByVariable: ReadonlyMap<string, PresentationIngredient>,
  format: PresentationFormatPolicy,
): PresentationConstraint {
  const id = constraint.id;
  const actual = activityFromGeneric(constraint, totals, ingredientsByVariable);
  const lowerBound = constraint.lowerBound ?? null;
  const upperBound = constraint.upperBound ?? null;
  return {
    id,
    kind: "generic",
    label: `Constraint ${id}`,
    expressionUnit: constraint.expressionUnit ?? "unknown",
    quantityBasis: (constraint.quantityBasis ??
      "kgAsFedPerDay") as "kgAsFedPerDay",
    lowerBound,
    upperBound,
    lowerInclusive: true,
    upperInclusive: true,
    actual,
    policy: "unknown",
    status: constraintStatus(outcome, id),
    residualLower:
      actual === null || lowerBound === null ? null : actual - lowerBound,
    residualUpper:
      actual === null || upperBound === null ? null : actual - upperBound,
    tolerance: constraintTolerance(outcome, id),
    requirement: null,
    relatedDiagnostics: relatedDiagnostics(outcome, id),
    displays: {
      bounds: deriveBoundsText(
        lowerBound,
        upperBound,
        constraint.expressionUnit ?? "unknown",
        format,
      ),
      actual:
        actual === null
          ? format.unavailableText
          : formatNumber(actual, format, "quantity"),
      residualLower:
        actual === null || lowerBound === null
          ? null
          : formatNumber(actual - lowerBound, format, "quantity"),
      residualUpper:
        actual === null || upperBound === null
          ? null
          : formatNumber(actual - upperBound, format, "quantity"),
    },
  };
}

function buildConstraints(
  outcome: ReconstructionResult,
  model: FormulationModel | undefined,
  totals: PresentationTotals,
  ingredientsByVariable: ReadonlyMap<string, PresentationIngredient>,
  format: PresentationFormatPolicy,
): readonly PresentationConstraint[] {
  if (model !== undefined) {
    return model.constraints.map((constraint) =>
      constraint.kind === "daily-feed-intake" || constraint.kind === "nutrient"
        ? buildConstraint(
            outcome,
            constraint,
            totals,
            ingredientsByVariable,
            format,
          )
        : buildGenericConstraint(
            constraint as GenericConstraint,
            outcome,
            totals,
            ingredientsByVariable,
            format,
          ),
    );
  }

  const dfi: PresentationConstraint = {
    id: "dfi-total",
    kind: "daily-feed-intake",
    label: "Daily feed intake",
    expressionUnit: "kg/day",
    quantityBasis: "kgAsFedPerDay",
    lowerBound: totals.dfi.lower,
    upperBound: totals.dfi.upper,
    lowerInclusive: true,
    upperInclusive: true,
    actual: totals.dfi.actual,
    policy: derivePolicy(totals.dfi.lower, totals.dfi.upper),
    status: constraintStatus(outcome, "dfi-total"),
    residualLower: totals.dfi.residualLower,
    residualUpper: totals.dfi.residualUpper,
    tolerance: constraintTolerance(outcome, "dfi-total"),
    requirement: {
      semantics: "range",
      value: null,
      unit: "kg/day",
      source: null,
      basis: "asFed",
    },
    relatedDiagnostics: relatedDiagnostics(outcome, "dfi-total"),
    displays: {
      bounds: deriveBoundsText(
        totals.dfi.lower,
        totals.dfi.upper,
        "kg/day",
        format,
      ),
      actual: totals.dfi.actualDisplay,
      residualLower: totals.dfi.residualLowerDisplay,
      residualUpper: totals.dfi.residualUpperDisplay,
    },
  };

  const cp: PresentationConstraint = {
    id: "cp-daily-total",
    kind: "nutrient",
    nutrient: "cp",
    label: "Crude protein",
    expressionUnit: "g/day",
    quantityBasis: "kgAsFedPerDay",
    lowerBound: null,
    upperBound: null,
    lowerInclusive: false,
    upperInclusive: false,
    actual: totals.cp.value,
    policy: "unknown",
    status: constraintStatus(outcome, "cp-daily-total"),
    residualLower: null,
    residualUpper: null,
    tolerance: constraintTolerance(outcome, "cp-daily-total"),
    requirement: null,
    relatedDiagnostics: relatedDiagnostics(outcome, "cp-daily-total"),
    displays: {
      bounds: "not available",
      actual: totals.cpDisplay,
      residualLower: null,
      residualUpper: null,
    },
  };

  const de: PresentationConstraint = {
    id: "de-daily-total",
    kind: "nutrient",
    nutrient: "de",
    label: "Digestible energy",
    expressionUnit: "Mcal/day",
    quantityBasis: "kgAsFedPerDay",
    lowerBound: null,
    upperBound: null,
    lowerInclusive: false,
    upperInclusive: false,
    actual: totals.de.value,
    policy: "unknown",
    status: constraintStatus(outcome, "de-daily-total"),
    residualLower: null,
    residualUpper: null,
    tolerance: constraintTolerance(outcome, "de-daily-total"),
    requirement: null,
    relatedDiagnostics: relatedDiagnostics(outcome, "de-daily-total"),
    displays: {
      bounds: "not available",
      actual: totals.deDisplay,
      residualLower: null,
      residualUpper: null,
    },
  };

  return [dfi, cp, de];
}

function buildFormulation(
  outcome: ReconstructionResult,
  options: PresentationOptions,
  format: PresentationFormatPolicy,
): FormulationPresentation {
  if (
    outcome.ingredients === null ||
    outcome.totals === null ||
    outcome.objective === null ||
    outcome.verification === null
  ) {
    return buildFailure(outcome, format);
  }

  const totals = buildTotals(outcome.totals, format);
  const allIngredients = outcome.ingredients.map((ingredient) =>
    buildIngredient(ingredient, format, totals.costCurrency),
  );
  const ingredientsByVariable = new Map(
    allIngredients.map(
      (ingredient) => [ingredient.variableId, ingredient] as const,
    ),
  );
  const ingredients = allIngredients.filter(
    (ingredient) =>
      format.showZeroQuantityRows || ingredient.quantity.value !== 0,
  );
  const fullObjective = buildObjective(outcome.objective, format);
  const objective =
    options.includeObjective === false
      ? {
          ...fullObjective,
          solverReportedValue: null,
          reconstructedValue: null,
          difference: null,
          solverReportedDisplay: null,
          reconstructedDisplay: null,
          differenceDisplay: null,
          summary: "Objective omitted by presentation policy.",
        }
      : fullObjective;
  const constraints = format.includeConstraints
    ? buildConstraints(
        outcome,
        options.model,
        totals,
        ingredientsByVariable,
        format,
      )
    : [];
  const metadata: PresentationMetadata = {
    presentationVersion: "1.0",
    ...(outcome.modelFingerprint !== undefined
      ? { modelFingerprint: outcome.modelFingerprint }
      : {}),
    modelIdentity: outcome.modelIdentity,
    solverOutcome: outcome.solverOutcome,
    outputBasis: outcome.totals.quantityBasis,
  };

  return {
    kind: "formulation",
    status: "accepted",
    ingredients,
    totals,
    objective,
    constraints,
    verification: outcome.verification,
    diagnostics: format.includeDiagnostics ? outcome.diagnostics : [],
    warnings: format.includeWarnings ? outcome.warnings : [],
    metadata,
  };
}

export function buildFormulationPresentation(
  outcome: ReconstructionResult,
  options: PresentationOptions = {},
): FormulationPresentation {
  const format = resolvePresentationFormat(options);
  if (!isReconstructionResult(outcome)) {
    return invalidInputFailure(
      "The reconstruction result is not a valid Phase 14 outcome.",
      format,
    );
  }
  if (outcome.status !== "accepted") return buildFailure(outcome, format);
  if (
    outcome.ingredients === null ||
    outcome.totals === null ||
    outcome.objective === null ||
    outcome.verification === null
  ) {
    const failure = buildFailure(outcome, format);
    return {
      ...failure,
      status: "inconclusive_missing_verification",
      reason: "missing_verification",
      summary: "The accepted reconstruction is incomplete.",
    };
  }
  return buildFormulation(outcome, options, format);
}

export { defaultPresentationFormat };
