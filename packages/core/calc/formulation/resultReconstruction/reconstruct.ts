//==========================================================================================//
//  Formulation Domain — Phase 14 Reconstruction Orchestration                             //
//  Status state machine, identity/policy preflight, and atomic result construction.      //
//==========================================================================================//

import type { FormulationErrorEntry } from "../errors";
import { fatalError } from "../errors";
import type { FormulationModel } from "../model/types";
import { validateFormulationModel } from "../model/validation/validate";
import type { SolverResult } from "../solver/types";
import { collectDiagnostics } from "../validation/diagnostics";
import { computeModelFingerprint, stableEqual } from "./canonical";
import { mapSolution } from "./mapping";
import { buildObjective } from "./objective";
import { buildQuantities } from "./quantities";
import { verifyReconstruction } from "./verification";
import type {
  NumericalVerificationPolicy,
  ReconstructionContext,
  ReconstructionResult,
  ReconstructionStatus,
  ReconstructedTotals,
  ReconstructionVerification,
} from "./types";
import type { OutputBasis } from "./types";

function isFiniteNonNegative(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function isValidPolicy(policy: NumericalVerificationPolicy): boolean {
  return (
    typeof policy.id === "string" &&
    policy.id.trim() !== "" &&
    typeof policy.source === "string" &&
    policy.source.trim() !== "" &&
    isFiniteNonNegative(policy.variableTolerance) &&
    isFiniteNonNegative(policy.constraintTolerance) &&
    isFiniteNonNegative(policy.objectiveTolerance)
  );
}

function resolvePolicy(
  result: SolverResult,
  context: ReconstructionContext,
): {
  policy: NumericalVerificationPolicy | null;
  diagnostics: FormulationErrorEntry[];
} {
  const supplied = context.numericalPolicy;
  if (supplied !== undefined && supplied !== null) {
    if (isValidPolicy(supplied)) return { policy: supplied, diagnostics: [] };
    return {
      policy: null,
      diagnostics: [
        fatalError(
          "RECONSTRUCTION_NUMERICAL_POLICY_UNAVAILABLE",
          "The numerical verification policy is missing an id/source or contains a negative/non-finite tolerance.",
          {
            fieldPath: "numericalPolicy",
            actual: {
              id: supplied.id,
              source: supplied.source,
              variableTolerance: supplied.variableTolerance,
              constraintTolerance: supplied.constraintTolerance,
              objectiveTolerance: supplied.objectiveTolerance,
            },
          },
        ),
      ],
    };
  }

  if (context.allowSolverToleranceReuse === true) {
    const tolerances = result.accepted?.verification.tolerances;
    if (
      tolerances !== undefined &&
      isFiniteNonNegative(tolerances.primalFeasibility) &&
      isFiniteNonNegative(tolerances.objectiveRecompute)
    ) {
      return {
        policy: {
          id: "phase-13-solver-tolerance-reuse",
          source:
            "Phase 13 SolutionVerification tolerances reused through explicit allowSolverToleranceReuse",
          variableTolerance: tolerances.primalFeasibility,
          constraintTolerance: tolerances.primalFeasibility,
          objectiveTolerance: tolerances.objectiveRecompute,
        },
        diagnostics: [],
      };
    }
  }

  return {
    policy: null,
    diagnostics: [
      fatalError(
        "RECONSTRUCTION_NUMERICAL_POLICY_UNAVAILABLE",
        "A numerical verification policy is required for acceptance. Supply numericalPolicy or explicitly set allowSolverToleranceReuse.",
        { fieldPath: "numericalPolicy" },
      ),
    ],
  };
}

function unavailable(
  result: SolverResult | null | undefined,
  diagnostics: FormulationErrorEntry[],
  warnings: readonly FormulationErrorEntry[] = [],
): ReconstructionResult {
  return {
    status: "unavailable_non_eligible_result",
    modelIdentity: "unavailable",
    solverOutcome: result?.outcome ?? "error",
    ingredients: null,
    totals: null,
    objective: null,
    verification: null,
    diagnostics: collectDiagnostics(diagnostics),
    warnings: collectDiagnostics(warnings),
  };
}

function failure(
  status: ReconstructionStatus,
  diagnostics: readonly FormulationErrorEntry[],
  warnings: readonly FormulationErrorEntry[] = [],
  verification: ReconstructionVerification | null = null,
  modelFingerprint?: string,
  modelIdentity: "verified" | "unavailable" = "unavailable",
  solverOutcome: SolverResult["outcome"] = "error",
): ReconstructionResult {
  return {
    status,
    ...(modelFingerprint !== undefined ? { modelFingerprint } : {}),
    modelIdentity,
    solverOutcome,
    ingredients: null,
    totals: null,
    objective: null,
    verification,
    diagnostics: collectDiagnostics(diagnostics),
    warnings: collectDiagnostics(warnings),
  };
}

function verificationDiagnostics(
  verification: ReconstructionVerification,
): FormulationErrorEntry[] {
  const checks = verification.checks;
  const diagnostics: FormulationErrorEntry[] = [];
  if (checks.modelIdentity === "inconclusive") {
    diagnostics.push(
      fatalError(
        "MODEL_IDENTITY_UNAVAILABLE",
        "Model identity could not be verified.",
        {
          fieldPath: "modelFingerprint",
        },
      ),
    );
  }
  if (checks.resultEligibility === "failed") {
    diagnostics.push(
      fatalError(
        "RECONSTRUCTION_RESULT_UNAVAILABLE",
        "The solver result is not an eligible accepted optimal solution.",
      ),
    );
  }
  if (checks.mapping === "failed") {
    diagnostics.push(
      fatalError(
        "INVALID_MODEL_INPUT",
        "Solution mapping or feed identity is inconsistent.",
        {
          fieldPath: "mapping",
        },
      ),
    );
  }
  if (
    checks.numericValidity === "failed" ||
    checks.variableBounds === "failed"
  ) {
    diagnostics.push(
      fatalError(
        "RECONSTRUCTION_NUMERICAL_VERIFICATION_FAILED",
        "Reconstructed numeric values or variable bounds failed verification.",
      ),
    );
  }
  if (checks.constraints === "failed") {
    diagnostics.push(
      fatalError(
        "RECONSTRUCTION_CONSTRAINT_VIOLATION",
        "Reconstructed solution violates one or more model constraints or bounds.",
      ),
    );
  }
  if (checks.objective === "failed") {
    diagnostics.push(
      fatalError(
        "RECONSTRUCTION_OBJECTIVE_MISMATCH",
        "Reconstructed objective does not match the solver-reported objective.",
      ),
    );
  }
  if (checks.dmConversion === "failed") {
    diagnostics.push(
      fatalError(
        "MISSING_DM_FOR_NORMALIZATION",
        "DM output requires missing or inconsistent dry-matter data.",
        { fieldPath: "dmConversion" },
      ),
    );
  }
  if (checks.cost === "failed") {
    diagnostics.push(
      fatalError(
        "RECONSTRUCTION_POLICY_VIOLATION",
        "Reconstructed cost objective is inconsistent.",
      ),
    );
  }
  if (diagnostics.length === 0) {
    diagnostics.push(
      fatalError(
        "RECONSTRUCTION_NUMERICAL_VERIFICATION_FAILED",
        "Reconstruction verification did not pass.",
      ),
    );
  }
  return diagnostics;
}

function deepFreeze<T>(value: T): T {
  if (typeof value !== "object" || value === null) return value;
  if (Array.isArray(value)) {
    for (const item of value) deepFreeze(item);
    return Object.freeze(value);
  }
  const record = value as Record<string, unknown>;
  for (const item of Object.values(record)) deepFreeze(item);
  return Object.freeze(value);
}

export function reconstructSolverResult(
  result: SolverResult,
  context: ReconstructionContext,
): ReconstructionResult {
  const solverOutcome = result?.outcome ?? "error";
  const warnings: FormulationErrorEntry[] = [];

  try {
    if (result === null || result === undefined) {
      return failure(
        "unavailable_non_eligible_result",
        [
          fatalError(
            "RECONSTRUCTION_RESULT_UNAVAILABLE",
            "A solver result is required for reconstruction.",
          ),
        ],
        warnings,
        null,
        undefined,
        "unavailable",
        "error",
      );
    }

    if (
      !result.ok ||
      result.outcome !== "optimal" ||
      result.accepted === null
    ) {
      return unavailable(result, [
        fatalError(
          "RECONSTRUCTION_RESULT_UNAVAILABLE",
          "The solver result is not an accepted optimal solution.",
        ),
        ...result.diagnostics,
      ]);
    }

    const candidateModel = context.model ?? result.model;
    if (candidateModel === null) {
      return failure(
        "inconclusive_missing_verification",
        [
          fatalError(
            "MODEL_IDENTITY_UNAVAILABLE",
            "No pre-solve or result model is available for reconstruction identity.",
          ),
        ],
        warnings,
      );
    }

    const fingerprint = computeModelFingerprint(candidateModel);
    if (
      context.expectedModelFingerprint !== undefined &&
      context.expectedModelFingerprint !== fingerprint
    ) {
      return failure(
        "rejected_policy_violation",
        [
          fatalError(
            "INCONSISTENT_MODEL_IDENTITY",
            "Expected model fingerprint does not match the supplied/result model.",
            {
              fieldPath: "expectedModelFingerprint",
              expected: context.expectedModelFingerprint,
              actual: fingerprint,
            },
          ),
        ],
        warnings,
        null,
        fingerprint,
        "unavailable",
        solverOutcome,
      );
    }

    if (
      context.model !== undefined &&
      result.model !== null &&
      !stableEqual(context.model, result.model)
    ) {
      return failure(
        "rejected_policy_violation",
        [
          fatalError(
            "INCONSISTENT_MODEL_IDENTITY",
            "The supplied pre-solve model differs from the solver result model.",
            { fieldPath: "model" },
          ),
        ],
        warnings,
        null,
        fingerprint,
        "unavailable",
        solverOutcome,
      );
    }

    const validation = validateFormulationModel(candidateModel);
    if (!validation.ok) {
      return failure(
        "rejected_invalid_input",
        validation.diagnostics,
        warnings,
        null,
        fingerprint,
        "unavailable",
        solverOutcome,
      );
    }

    const outputBasis: OutputBasis =
      context.outputBasis ?? candidateModel.metadata.canonicalQuantityBasis;
    if (outputBasis !== "kgAsFedPerDay" && outputBasis !== "kgDMPerDay") {
      return failure(
        "rejected_invalid_input",
        [
          fatalError(
            "UNSUPPORTED_QUANTITY_BASIS",
            `Unsupported reconstruction output basis "${String(outputBasis)}".`,
            {
              fieldPath: "outputBasis",
              expected: "kgAsFedPerDay | kgDMPerDay",
              actual: outputBasis,
            },
          ),
        ],
        warnings,
        null,
        fingerprint,
        "unavailable",
        solverOutcome,
      );
    }
    if (candidateModel.metadata.canonicalQuantityBasis !== "kgAsFedPerDay") {
      return failure(
        "rejected_invalid_input",
        [
          fatalError(
            "UNSUPPORTED_QUANTITY_BASIS",
            `Model canonical basis "${String(candidateModel.metadata.canonicalQuantityBasis)}" is not supported by Phase 14.`,
            { fieldPath: "metadata.canonicalQuantityBasis" },
          ),
        ],
        warnings,
        null,
        fingerprint,
        "unavailable",
        solverOutcome,
      );
    }

    const resolved = resolvePolicy(result, context);
    if (resolved.policy === null) {
      return failure(
        "inconclusive_missing_verification",
        resolved.diagnostics,
        warnings,
        null,
        fingerprint,
        "verified",
        solverOutcome,
      );
    }

    const mapping = mapSolution(result, {
      model: candidateModel,
      request: context.request,
      normalized: context.normalized,
    });
    if (!mapping.ok || mapping.variables === null) {
      return failure(
        "rejected_invalid_input",
        mapping.diagnostics,
        warnings,
        null,
        fingerprint,
        "verified",
        solverOutcome,
      );
    }

    const values: Record<string, number> = {};
    for (const mapped of mapping.variables)
      values[mapped.variable.variableId] = mapped.value;

    const quantities = buildQuantities({
      model: candidateModel,
      mapped: mapping.variables,
      outputBasis,
    });
    if (
      !quantities.ok ||
      quantities.ingredients === null ||
      quantities.totals === null
    ) {
      const status: ReconstructionStatus = quantities.diagnostics.some(
        (diagnostic) => diagnostic.code === "MISSING_DM_FOR_NORMALIZATION",
      )
        ? "inconclusive_missing_verification"
        : "rejected_policy_violation";
      return failure(
        status,
        quantities.diagnostics,
        warnings,
        null,
        fingerprint,
        "verified",
        solverOutcome,
      );
    }

    const objective = buildObjective({
      model: candidateModel,
      values,
      solverReportedValue: result.accepted.objectiveValue,
      outputBasis,
      policy: resolved.policy,
    });
    if (!objective.ok || objective.objective === null) {
      const status: ReconstructionStatus = objective.diagnostics.some(
        (diagnostic) => diagnostic.code === "RECONSTRUCTION_OBJECTIVE_MISMATCH",
      )
        ? "rejected_policy_violation"
        : "rejected_invalid_input";
      return failure(
        status,
        objective.diagnostics,
        warnings,
        null,
        fingerprint,
        "verified",
        solverOutcome,
      );
    }

    const verification = verifyReconstruction({
      model: candidateModel,
      mapped: mapping.variables,
      values,
      ingredients: quantities.ingredients,
      totals: quantities.totals,
      objective: objective.objective,
      outputBasis,
      policy: resolved.policy,
      modelIdentity: "verified",
      resultEligible: true,
      mappingOk: true,
    });

    if (verification.status !== "verified") {
      return failure(
        verification.status === "inconclusive"
          ? "inconclusive_missing_verification"
          : "rejected_policy_violation",
        verificationDiagnostics(verification),
        warnings,
        verification,
        fingerprint,
        "verified",
        solverOutcome,
      );
    }

    const diagnostics = collectDiagnostics(
      mapping.diagnostics,
      quantities.diagnostics,
      objective.diagnostics,
    );
    if (diagnostics.length > 0) {
      return failure(
        "rejected_policy_violation",
        diagnostics,
        warnings,
        verification,
        fingerprint,
        "verified",
        solverOutcome,
      );
    }

    const totals: ReconstructedTotals =
      quantities.totals.dfi.verification === "notApplicable"
        ? {
            ...quantities.totals,
            dfi: {
              ...quantities.totals.dfi,
              verification:
                verification.checks.constraints === "verified"
                  ? "verified"
                  : "notApplicable",
            },
          }
        : quantities.totals;

    const accepted: ReconstructionResult = {
      status: "accepted",
      modelFingerprint: fingerprint,
      modelIdentity: "verified",
      solverOutcome,
      ingredients: quantities.ingredients,
      totals,
      objective: objective.objective,
      verification,
      diagnostics: collectDiagnostics(),
      warnings: collectDiagnostics(mapping.warnings, quantities.warnings),
    };
    return deepFreeze(accepted);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown reconstruction error";
    return failure(
      "rejected_invalid_input",
      [
        fatalError(
          "INVALID_MODEL_INPUT",
          `Reconstruction failed due to an invalid or inconsistent input: ${message}`,
          { source: { dataset: "phase-14-reconstruction" } },
        ),
      ],
      warnings,
      null,
      undefined,
      "unavailable",
      solverOutcome,
    );
  }
}
