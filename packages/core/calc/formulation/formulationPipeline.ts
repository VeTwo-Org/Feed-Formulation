//==========================================================================================//
//  Formulation Domain — Server-Side Web Integration Pipeline                              //
//  Chains the verified Phase 03–16 Horse stages for a server action.                       //
//  Observational only: no solver execution outside solveFormulationModel, no scientific   //
//  changes, no defaults, no DM conversion, and no cost objective.                          //
//==========================================================================================//

import {
  adaptHorseRequirementsFromStatusInput,
  type HorseStatusInput,
} from "./horseRequirements";
import { assembleFormulationRequest } from "./requestAssembly";
import { validateFormulationRequest } from "./validation";
import { normalizeFormulationRequest } from "./normalization";
import { generateNutrientCoefficients } from "./coefficients";
import { generateDecisionVariables } from "./decisionVariables";
import { buildDailyFeedIntakeConstraint } from "./dfiConstraint";
import { buildHorseNutrientConstraints } from "./nutrientConstraints";
import {
  assembleFormulationModel,
  type FeasibilityObjectiveApproval,
} from "./model";
import { solveFormulationModel, type SolverBackend } from "./solver";
import {
  reconstructSolverResult,
  type NumericalVerificationPolicy,
} from "./resultReconstruction";
import { buildFormulationPresentation } from "./presentation";
import {
  classifyFeedCatalog,
  loadFeeds,
  type ClassifiedFeedRecord,
} from "./classification";
import { fatalError, type FormulationErrorEntry } from "./errors";
import { registerHorseResolver } from "../animal-status/horse";
import { speciesResolverRegistry } from "../animal-status/registry";
import type { FormulationPresentation } from "./presentation/types";

//==========================================================================================//
//  Public pipeline contract
//==========================================================================================//

/**
 * Ensure the built-in Horse resolver is registered before the pipeline runs.
 * The public Animal Status API registers it explicitly; the pipeline also works
 * when imported directly, so it registers once if absent (duplicate
 * registration is rejected by the registry).
 */
function ensureHorseResolverRegistration(): void {
  if (speciesResolverRegistry.has("horse")) return;
  registerHorseResolver();
}

export type FormulationPipelineStage =
  | "input"
  | "status"
  | "feeds"
  | "request"
  | "normalization"
  | "coefficients"
  | "variables"
  | "constraints"
  | "model"
  | "solver"
  | "reconstruction";

export interface FormulationPipelineInput {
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

export interface FormulationPipelineSuccess {
  readonly ok: true;
  readonly presentation: FormulationPresentation;
}

export interface FormulationPipelineFailure {
  readonly ok: false;
  readonly stage: FormulationPipelineStage;
  readonly code: string;
  readonly message: string;
  readonly diagnostics: readonly FormulationErrorEntry[];
  readonly warnings?: readonly FormulationErrorEntry[];
  readonly presentation?: FormulationPresentation;
}

export type FormulationPipelineResult =
  FormulationPipelineSuccess | FormulationPipelineFailure;

//==========================================================================================//
//  Production constants (explicit, no silent defaults)
//==========================================================================================//

export const PRODUCTION_NUMERICAL_POLICY: NumericalVerificationPolicy = {
  id: "production-formulation-reconstruction-v1",
  source:
    "Production reconstruction tolerance policy for the Horse formulation web integration",
  variableTolerance: 1e-9,
  constraintTolerance: 1e-9,
  objectiveTolerance: 1e-9,
};

export const DEFAULT_SOLVER_TIME_LIMIT_SECONDS = 30;

//==========================================================================================//
//  Helpers
//==========================================================================================//

function failure(
  stage: FormulationPipelineStage,
  code: string,
  message: string,
  diagnostics: readonly FormulationErrorEntry[] = [],
  extra: {
    readonly warnings?: readonly FormulationErrorEntry[];
    readonly presentation?: FormulationPresentation;
  } = {},
): FormulationPipelineFailure {
  return {
    ok: false,
    stage,
    code,
    message,
    diagnostics,
    warnings: extra.warnings,
    presentation: extra.presentation,
  };
}

type DiagnosticSource =
  | {
      readonly blocking?: readonly FormulationErrorEntry[];
      readonly diagnostics?: readonly FormulationErrorEntry[];
    }
  | readonly FormulationErrorEntry[];

function entriesOf(result: DiagnosticSource): readonly FormulationErrorEntry[] {
  if (Array.isArray(result)) return result;
  const record = result as {
    blocking?: readonly FormulationErrorEntry[];
    diagnostics?: readonly FormulationErrorEntry[];
  };
  return record.blocking ?? record.diagnostics ?? [];
}

function firstCode(result: DiagnosticSource, fallback: string): string {
  return entriesOf(result)[0]?.code ?? fallback;
}

function firstMessage(result: DiagnosticSource, fallback: string): string {
  return entriesOf(result)[0]?.message ?? fallback;
}

function feedsBySourceId(
  feeds: ReadonlyArray<ClassifiedFeedRecord>,
): Map<string, ClassifiedFeedRecord> {
  const map = new Map<string, ClassifiedFeedRecord>();
  for (const feed of feeds) map.set(feed.identity.feedId, feed);
  return map;
}

//==========================================================================================//
//  Pipeline
//==========================================================================================//

export async function runFormulationPipeline(
  input: FormulationPipelineInput,
): Promise<FormulationPipelineResult> {
  ensureHorseResolverRegistration();

  // Stage 0 — transport/type preconditions. No values are defaulted.
  if (input.feedIds.length === 0) {
    return failure(
      "input",
      "EMPTY_FEED_LIST",
      "At least one selected feed is required.",
      [
        fatalError("EMPTY_FEED_LIST", "No selected feeds were supplied.", {
          fieldPath: "feedIds",
        }),
      ],
    );
  }

  if (!Number.isFinite(input.weightKg) || input.weightKg <= 0) {
    return failure(
      "input",
      "INVALID_REQUEST_STRUCTURE",
      "Weight must be a finite number greater than zero, in kg.",
      [
        fatalError("INVALID_REQUEST_STRUCTURE", "Invalid weightKg.", {
          fieldPath: "weightKg",
        }),
      ],
    );
  }

  if (input.season !== "summer" && input.season !== "winter") {
    return failure(
      "input",
      "INVALID_REQUEST_STRUCTURE",
      'Season must be either "summer" or "winter".',
      [
        fatalError("INVALID_REQUEST_STRUCTURE", "Invalid season.", {
          fieldPath: "season",
        }),
      ],
    );
  }

  if (input.approval === null || input.approval === undefined) {
    return failure(
      "model",
      "MISSING_OBJECTIVE_POLICY",
      "An explicit objective approval is required.",
      [
        fatalError(
          "MISSING_OBJECTIVE_POLICY",
          "No objective approval was supplied.",
          { fieldPath: "approval" },
        ),
      ],
    );
  }

  // Stage 1 — derive the authoritative Horse status and requirements.
  const statusInput = {
    species: "horse",
    season: input.season,
    weightKg: input.weightKg,
    ...input.parameters,
  } as HorseStatusInput;

  const horseResult = adaptHorseRequirementsFromStatusInput(statusInput);
  if (horseResult.state !== "complete") {
    return failure(
      "status",
      "UPSTREAM_STATUS_FAILURE",
      "Horse status/requirements could not be resolved completely.",
      horseResult.diagnostics,
    );
  }

  if (
    input.expectedStatusId !== undefined &&
    input.expectedStatusId !== horseResult.horse.statusId
  ) {
    return failure(
      "status",
      "STATUS_PARAMETER_MISMATCH",
      `Selected status "${input.expectedStatusId}" does not match the status derived from the supplied parameters ("${horseResult.horse.statusId}").`,
      [
        fatalError("INVALID_REQUEST_STRUCTURE", "Status/parameters mismatch.", {
          fieldPath: "expectedStatusId",
          expected: horseResult.horse.statusId,
          actual: input.expectedStatusId,
        }),
      ],
    );
  }

  // Stage 2 — classify the authoritative catalog and map feed IDs to classified records.
  const catalog = classifyFeedCatalog(loadFeeds());
  const byId = feedsBySourceId(catalog.classified);
  const mappedFeeds: Array<{ itemId: string; feed: ClassifiedFeedRecord }> = [];

  for (const [index, feedId] of input.feedIds.entries()) {
    const feed = byId.get(feedId);
    if (feed === undefined) {
      return failure(
        "feeds",
        "UNKNOWN_FEED_ID",
        `Unknown feed id "${feedId}".`,
        [
          fatalError("UNKNOWN_FEED_ID", `Unknown feed id "${feedId}".`, {
            fieldPath: `feedIds[${index}]`,
            source: { value: feedId },
          }),
        ],
      );
    }
    mappedFeeds.push({ itemId: `item-${index}`, feed });
  }

  // Stage 4 — assemble and validate the canonical request.
  const assembled = assembleFormulationRequest({
    identity: { id: input.requestId, schemaVersion: "1.0" },
    horse: horseResult,
    selectedFeeds: mappedFeeds,
    settings: {
      quantityBasis: "kgAsFedPerDay",
      objectivePolicy: "feasibility",
    },
  });

  if (!assembled.ok) {
    return failure(
      "request",
      firstCode(assembled, "REQUEST_ASSEMBLY_FAILED"),
      firstMessage(assembled, "Formulation request assembly failed."),
      assembled.diagnostics,
    );
  }

  const validated = validateFormulationRequest(assembled.request);
  if (!validated.ok) {
    return failure(
      "request",
      firstCode(validated, "REQUEST_VALIDATION_FAILED"),
      firstMessage(validated, "Formulation request validation failed."),
      validated.blocking,
      { warnings: validated.warnings },
    );
  }

  // Stage 5 — normalize to the canonical as-fed basis.
  const normalized = normalizeFormulationRequest(assembled.request);
  if (!normalized.ok) {
    return failure(
      "normalization",
      firstCode(normalized, "NORMALIZATION_FAILED"),
      firstMessage(normalized, "Formulation normalization failed."),
      normalized.blocking,
      { warnings: normalized.warnings },
    );
  }

  // Stage 6 — coefficients, variables, and constraints.
  const coefficients = generateNutrientCoefficients(normalized.normalized);
  if (!coefficients.ok) {
    return failure(
      "coefficients",
      firstCode(coefficients, "COEFFICIENT_GENERATION_FAILED"),
      firstMessage(coefficients, "Nutrient coefficient generation failed."),
      coefficients.blocking,
      { warnings: coefficients.warnings },
    );
  }

  const variables = generateDecisionVariables(coefficients);
  if (!variables.ok) {
    return failure(
      "variables",
      firstCode(variables, "DECISION_VARIABLE_GENERATION_FAILED"),
      firstMessage(variables, "Decision variable generation failed."),
      variables.blocking,
      { warnings: variables.warnings },
    );
  }

  const dfiConstraint = buildDailyFeedIntakeConstraint({
    variables: variables.variables,
    dfiLower: normalized.normalized.dfiLower,
    dfiUpper: normalized.normalized.dfiUpper,
  });
  if (!dfiConstraint.ok) {
    return failure(
      "constraints",
      firstCode(dfiConstraint, "DFI_CONSTRAINT_BUILD_FAILED"),
      firstMessage(dfiConstraint, "Daily feed intake constraint build failed."),
      dfiConstraint.blocking,
      { warnings: dfiConstraint.warnings },
    );
  }

  const nutrientConstraints = buildHorseNutrientConstraints({
    normalized: normalized.normalized,
    coefficients,
    variables,
  });
  if (!nutrientConstraints.ok) {
    return failure(
      "constraints",
      firstCode(nutrientConstraints, "NUTRIENT_CONSTRAINT_BUILD_FAILED"),
      firstMessage(
        nutrientConstraints,
        "CP/DE nutrient constraint build failed.",
      ),
      nutrientConstraints.blocking,
      { warnings: nutrientConstraints.warnings },
    );
  }

  // Stage 7 — assemble the model with the explicit feasibility approval.
  const model = assembleFormulationModel({
    variables,
    dfi: dfiConstraint,
    nutrients: nutrientConstraints,
    objective: input.approval,
  });

  if (!model.ok) {
    return failure(
      "model",
      firstCode(model, "MODEL_ASSEMBLY_FAILED"),
      firstMessage(model, "Formulation model assembly failed."),
      model.blocking,
      { warnings: model.warnings },
    );
  }

  // Stage 8 — solve with the real backend (or an injected test seam) and reconstruct.
  const solve = await solveFormulationModel(
    model.model,
    {
      timeLimitSeconds:
        input.timeLimitSeconds ?? DEFAULT_SOLVER_TIME_LIMIT_SECONDS,
    },
    input.backend,
  );

  const reconstruction = reconstructSolverResult(solve, {
    model: model.model,
    request: assembled.request,
    normalized: normalized.normalized,
    numericalPolicy: input.numericalPolicy ?? PRODUCTION_NUMERICAL_POLICY,
  });

  const presentation = buildFormulationPresentation(reconstruction, {
    model: model.model,
  });

  if (reconstruction.status !== "accepted") {
    return failure(
      solve.ok && solve.accepted !== null ? "reconstruction" : "solver",
      reconstruction.status,
      presentation.kind === "failure"
        ? presentation.summary
        : "The solver result could not be reconstructed.",
      reconstruction.diagnostics,
      {
        warnings: reconstruction.warnings,
        presentation,
      },
    );
  }

  return { ok: true, presentation };
}
