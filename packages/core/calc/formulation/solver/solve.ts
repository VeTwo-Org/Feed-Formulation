//==========================================================================================//
//  Formulation Domain — Phase 13 Solver Execution                                      //
//  Owns the Phase 12 gate, validated snapshot, backend execution, extraction, and      //
//  acceptance. Expected failures return diagnostic results; no silent zero-fill.       //
//==========================================================================================//

import type { FormulationErrorEntry } from "../errors";
import { fatalError } from "../errors";
import type { FormulationModel } from "../model/types";
import { validateFormulationModel } from "../model/validation/validate";
import type { PreSolveValidationResult } from "../model/validation/types";
import { collectDiagnostics } from "../validation/diagnostics";
import { highsBackend } from "./highsBackend";
import { translateModel } from "./translator";
import {
  verifySolution,
  type SolutionVerificationFailure,
} from "./verification";
import type {
  SolverAcceptedSolution,
  SolverBackend,
  SolverBackendResult,
  SolverBackendStatus,
  SolverCandidateSolution,
  SolverFailureStage,
  SolverInput,
  SolverOutcome,
  SolverResult,
  SolveFormulationModelOptions,
} from "./types";

interface ResultInit {
  readonly outcome: SolverOutcome;
  readonly failureStage: SolverFailureStage;
  readonly diagnostics: readonly FormulationErrorEntry[];
  readonly model?: FormulationModel | null;
  readonly validation?: PreSolveValidationResult | null;
  readonly candidate?: SolverCandidateSolution | null;
  readonly accepted?: SolverAcceptedSolution | null;
  readonly backend?: { readonly id: string; readonly version: string } | null;
  readonly options: { readonly timeLimitSeconds: number | null };
}

function deepFreeze<T>(value: T): T {
  if (value === null || typeof value !== "object") {
    return value;
  }
  const record = value as Record<string, unknown>;
  if (!Object.isFrozen(record)) {
    for (const key of Reflect.ownKeys(record)) {
      const child = record[key as string];
      if (child !== null && typeof child === "object") {
        deepFreeze(child);
      }
    }
    Object.freeze(record);
  }
  return value;
}

function createResult(init: ResultInit): SolverResult {
  const result: SolverResult = {
    ok: init.outcome === "optimal" && init.accepted !== null,
    outcome: init.outcome,
    candidate: init.candidate ?? null,
    accepted: init.accepted ?? null,
    model: init.model ?? null,
    validation: init.validation ?? null,
    diagnostics: collectDiagnostics(init.diagnostics),
    backend: init.backend ?? null,
    options: init.options,
    failureStage: init.failureStage,
  };
  return deepFreeze(result);
}

function snapshotModel(model: FormulationModel): FormulationModel {
  return deepFreeze(structuredClone(model));
}

function normalizeOptions(
  options: SolveFormulationModelOptions,
):
  | { readonly ok: true; readonly timeLimitSeconds: number | null }
  | { readonly ok: false; readonly diagnostic: FormulationErrorEntry } {
  const value = options.timeLimitSeconds;
  if (value === undefined) {
    return { ok: true, timeLimitSeconds: null };
  }
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    return {
      ok: false,
      diagnostic: {
        code: "SOLVER_INVALID_OPTIONS",
        severity: "fatal",
        fieldPath: "timeLimitSeconds",
        message: "timeLimitSeconds must be a finite positive number.",
        blocksProgression: true,
        expected: "finite positive number",
        actual: value,
      },
    };
  }
  return { ok: true, timeLimitSeconds: value };
}

type PrimalExtraction =
  | {
      readonly ok: true;
      readonly values: Readonly<Record<string, number>>;
      readonly objectiveValue: number;
    }
  | {
      readonly ok: false;
      readonly reason: "no-primal" | "malformed";
      readonly message?: string;
    };

function extractPrimal(
  input: SolverInput,
  result: SolverBackendResult,
): PrimalExtraction {
  if (!result.primalAvailable) {
    return { ok: false, reason: "no-primal" };
  }
  if (result.variableValues === undefined) {
    return {
      ok: false,
      reason: "malformed",
      message: "The backend reported a primal without variable values.",
    };
  }
  if (result.variableValues.length !== input.variables.length) {
    return {
      ok: false,
      reason: "malformed",
      message:
        "The backend primal length does not match the translated variables.",
    };
  }
  const values: Record<string, number> = {};
  for (let index = 0; index < input.variables.length; index += 1) {
    const value = result.variableValues[index];
    if (typeof value !== "number" || !Number.isFinite(value)) {
      return {
        ok: false,
        reason: "malformed",
        message: "The backend primal contains a missing or non-finite value.",
      };
    }
    values[input.variables[index]!.variableId] = value;
  }
  if (
    result.objectiveValue === null ||
    !Number.isFinite(result.objectiveValue)
  ) {
    return {
      ok: false,
      reason: "malformed",
      message: "The backend primal has no finite objective value.",
    };
  }
  return { ok: true, values, objectiveValue: result.objectiveValue };
}

function candidate(
  input: SolverInput,
  extraction: Extract<PrimalExtraction, { ok: true }>,
): SolverCandidateSolution {
  return {
    status: "candidate",
    variableValues: extraction.values,
    objectiveValue: extraction.objectiveValue,
  };
}

function verificationDiagnostic(
  failure: SolutionVerificationFailure,
): FormulationErrorEntry {
  return {
    code: "SOLVER_VERIFICATION_FAILED",
    severity: "error",
    fieldPath: failure.fieldPath,
    message: `Solution verification failed at ${failure.fieldPath} (expected ${failure.expected}, actual ${failure.actual}, tolerance ${failure.tolerance}).`,
    blocksProgression: true,
    ...(failure.variableId !== undefined
      ? { variableId: failure.variableId }
      : {}),
    ...(failure.constraintId !== undefined
      ? { constraintId: failure.constraintId }
      : {}),
    expected: failure.expected,
    actual: failure.actual,
  };
}

function outcomeForBackendStatus(status: SolverBackendStatus): SolverOutcome {
  switch (status) {
    case "optimal":
      return "optimal";
    case "infeasible":
      return "infeasible";
    case "unbounded":
      return "unbounded";
    case "infeasibleOrUnbounded":
      return "infeasibleOrUnbounded";
    case "boundReached":
    case "targetReached":
    case "timeLimit":
    case "iterationLimit":
    case "solutionCountLimit":
      return "limitReached";
    case "interrupted":
      return "interrupted";
    case "unknown":
      return "unknown";
    case "notSet":
    case "empty":
      return "malformedResult";
    case "loadError":
    case "modelError":
    case "presolveError":
    case "solveError":
    case "postsolveError":
    case "error":
      return "backendUnavailable";
  }
}

export async function solveFormulationModel(
  model: FormulationModel,
  options: SolveFormulationModelOptions = {},
  backend: SolverBackend = highsBackend,
): Promise<SolverResult> {
  const normalized = normalizeOptions(options);
  if (!normalized.ok) {
    return createResult({
      outcome: "error",
      failureStage: "options",
      diagnostics: [normalized.diagnostic],
      options: { timeLimitSeconds: null },
    });
  }

  const executionOptions = { timeLimitSeconds: normalized.timeLimitSeconds };

  let snapshot: FormulationModel;
  try {
    snapshot = snapshotModel(model);
  } catch (error) {
    return createResult({
      outcome: "translationFailed",
      failureStage: "translation",
      diagnostics: [
        fatalError(
          "SOLVER_TRANSLATION_FAILED",
          "The formulation model could not be snapshotted for execution.",
          { fieldPath: "model" },
        ),
      ],
      options: executionOptions,
    });
  }

  const validation = validateFormulationModel(snapshot);
  if (!validation.ok) {
    const outcome: SolverOutcome =
      validation.analysis.feasibility === "proven-infeasible"
        ? "infeasible"
        : "gateFailed";
    return createResult({
      outcome,
      failureStage: outcome === "infeasible" ? null : "gate",
      diagnostics: validation.diagnostics,
      validation,
      options: executionOptions,
    });
  }

  const translated = translateModel(validation.model);
  if (!translated.ok) {
    return createResult({
      outcome: "translationFailed",
      failureStage: "translation",
      diagnostics: translated.diagnostics,
      model: snapshot,
      validation,
      options: executionOptions,
    });
  }

  const backendOptions: SolveFormulationModelOptions = {
    timeLimitSeconds: normalized.timeLimitSeconds ?? undefined,
  };

  let backendResult: SolverBackendResult;
  try {
    backendResult = await backend.solve(translated.input, backendOptions);
  } catch (error) {
    return createResult({
      outcome: "backendUnavailable",
      failureStage: "backend",
      diagnostics: [
        fatalError(
          "SOLVER_BACKEND_UNAVAILABLE",
          "The solver backend failed before returning a result.",
          { fieldPath: "backend" },
        ),
      ],
      model: snapshot,
      validation,
      backend: { id: backend.id, version: backend.version },
      options: executionOptions,
    });
  }

  const backendInfo = {
    id: backend.id,
    version: backendResult.backendVersion ?? backend.version,
  };

  if (
    backendResult.status === "error" ||
    backendResult.status === "loadError" ||
    backendResult.status === "modelError" ||
    backendResult.status === "presolveError" ||
    backendResult.status === "solveError" ||
    backendResult.status === "postsolveError"
  ) {
    return createResult({
      outcome: "backendUnavailable",
      failureStage: "backend",
      diagnostics: [
        fatalError(
          "SOLVER_BACKEND_UNAVAILABLE",
          backendResult.message ??
            "The solver backend returned an error status.",
          { fieldPath: "backend" },
        ),
      ],
      model: snapshot,
      validation,
      backend: backendInfo,
      options: executionOptions,
    });
  }

  if (backendResult.status === "notSet" || backendResult.status === "empty") {
    return createResult({
      outcome: "malformedResult",
      failureStage: "result",
      diagnostics: [
        fatalError(
          "SOLVER_RESULT_MALFORMED",
          "The solver returned no usable model or status.",
          { fieldPath: "solution" },
        ),
      ],
      model: snapshot,
      validation,
      backend: backendInfo,
      options: executionOptions,
    });
  }

  const extraction = extractPrimal(translated.input, backendResult);

  if (backendResult.status === "optimal") {
    if (!extraction.ok) {
      return createResult({
        outcome: "malformedResult",
        failureStage: "result",
        diagnostics: [
          fatalError(
            "SOLVER_RESULT_MALFORMED",
            extraction.message ??
              "The optimal solver result has no usable primal solution.",
            { fieldPath: "solution" },
          ),
        ],
        model: snapshot,
        validation,
        backend: backendInfo,
        options: executionOptions,
      });
    }

    const verification = verifySolution(
      translated.input,
      extraction.values,
      extraction.objectiveValue,
      backendResult.tolerances,
    );
    if (!verification.ok) {
      return createResult({
        outcome: "verificationFailed",
        failureStage: "verification",
        diagnostics: [verificationDiagnostic(verification)],
        model: snapshot,
        validation,
        candidate: candidate(translated.input, extraction),
        backend: backendInfo,
        options: executionOptions,
      });
    }

    const accepted: SolverAcceptedSolution = {
      status: "accepted",
      variableValues: extraction.values,
      objectiveValue: extraction.objectiveValue,
      verification: verification.verification,
    };
    return createResult({
      outcome: "optimal",
      failureStage: null,
      diagnostics: [],
      model: snapshot,
      validation,
      accepted,
      backend: backendInfo,
      options: executionOptions,
    });
  }

  if (backendResult.status === "infeasible") {
    return createResult({
      outcome: "infeasible",
      failureStage: null,
      diagnostics: [],
      model: snapshot,
      validation,
      backend: backendInfo,
      options: executionOptions,
    });
  }

  if (!extraction.ok) {
    if (extraction.reason === "malformed") {
      return createResult({
        outcome: "malformedResult",
        failureStage: "result",
        diagnostics: [
          fatalError(
            "SOLVER_RESULT_MALFORMED",
            extraction.message ??
              "The solver result has no usable primal solution.",
            { fieldPath: "solution" },
          ),
        ],
        model: snapshot,
        validation,
        backend: backendInfo,
        options: executionOptions,
      });
    }
    return createResult({
      outcome: outcomeForBackendStatus(backendResult.status),
      failureStage: null,
      diagnostics: [],
      model: snapshot,
      validation,
      backend: backendInfo,
      options: executionOptions,
    });
  }

  return createResult({
    outcome: outcomeForBackendStatus(backendResult.status),
    failureStage: null,
    diagnostics: [],
    model: snapshot,
    validation,
    candidate: candidate(translated.input, extraction),
    backend: backendInfo,
    options: executionOptions,
  });
}
