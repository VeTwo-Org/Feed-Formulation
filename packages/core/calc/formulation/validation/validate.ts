//==========================================================================================//
//  Formulation Domain — Phase 05 Validation Orchestrator                                   //
//  validateFormulationRequest(request): FormulationValidationResult                        //
//  Read-only, deterministic, no solver, no conversion, no calculation, no mutation.        //
//==========================================================================================//

import type { FormulationErrorCode, FormulationErrorEntry } from "../errors";
import type { FormulationRequest } from "../requestAssembly";
import type { HorseReference } from "../types";
import type {
  FormulationValidationMetadata,
  FormulationValidationResult,
} from "./types";
import { FORMULATION_VALIDATOR_VERSION } from "./types";
import { collectDiagnostics, mergeDiagnostic } from "./diagnostics";
import {
  checkHorse,
  checkObservations,
  checkRequestIdentity,
  checkRequestStructure,
  checkSelectedFeeds,
  checkSettings,
  computeCompleteness,
} from "./checks";

// -----------------------------------------------------------------------------
// Public API
// -----------------------------------------------------------------------------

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
export function validateFormulationRequest(
  request: unknown,
): FormulationValidationResult {
  const entries: FormulationErrorEntry[] = [];

  const structure = checkRequestStructure(request);
  entries.push(...structure);

  let typedRequest: FormulationRequest | undefined;
  if (isShapeUsable(request)) {
    typedRequest = request as FormulationRequest;
    entries.push(...checkRequestIdentity(typedRequest));
    entries.push(...checkHorse(typedRequest));
    entries.push(...checkSelectedFeeds(typedRequest));
    entries.push(...checkObservations(typedRequest));
    entries.push(...checkSettings(typedRequest));
  }

  // Merge upstream diagnostics produced by the Phase 04 assembler / Phase 03
  // adapter (already present on the assembled request). Dedupe collapses any
  // overlap with the checks above.
  const upstream =
    typedRequest && Array.isArray(typedRequest.diagnostics)
      ? typedRequest.diagnostics
      : [];
  let diagnostics = collectDiagnostics(entries, upstream);

  // Declared vs computed completeness.
  const declared =
    typedRequest?.completeness === "complete" ||
    typedRequest?.completeness === "partial"
      ? typedRequest.completeness
      : undefined;
  const computed = computeCompleteness(
    typedRequest ?? ({} as FormulationRequest),
  );
  if (declared !== undefined && declared !== computed) {
    const inconsistency: FormulationErrorEntry = {
      code: "INCONSISTENT_REQUEST_COMPLETENESS",
      severity: "error",
      fieldPath: "completeness",
      message: `Declared completeness "${declared}" is inconsistent with the computed readiness "${computed}".`,
      blocksProgression: true,
    };
    mergeDiagnostic(diagnostics, inconsistency);
    diagnostics = collectDiagnostics(diagnostics);
  }

  const blocking = diagnostics.filter((entry) => entry.blocksProgression);
  const warnings = diagnostics.filter((entry) => !entry.blocksProgression);
  const ok = computed === "complete" && blocking.length === 0;

  return {
    ok,
    completeness: computed,
    request: typedRequest ?? ({} as FormulationRequest),
    diagnostics,
    blocking,
    warnings,
    metadata: buildMetadata(typedRequest, computed),
    stoppedEarly: false,
  };
}

function isShapeUsable(request: unknown): boolean {
  return isPlainObjectLike(request);
}

function isPlainObjectLike(value: unknown): boolean {
  return value !== null && typeof value === "object";
}

// -----------------------------------------------------------------------------
// Metadata: no clocks, no randomness, no derived values beyond the request.
// -----------------------------------------------------------------------------

function asQuantityBasis(
  value: unknown,
): "kgDMPerDay" | "kgAsFedPerDay" | undefined {
  return value === "kgDMPerDay" || value === "kgAsFedPerDay"
    ? (value as "kgDMPerDay" | "kgAsFedPerDay")
    : undefined;
}

function asObjectivePolicy(value: unknown): "feasibility" | "cost" | undefined {
  return value === "feasibility" || value === "cost"
    ? (value as "feasibility" | "cost")
    : undefined;
}

function asHorseState(
  value: unknown,
): "complete" | "partial" | "failed" | undefined {
  return value === "complete" || value === "partial" || value === "failed"
    ? (value as "complete" | "partial" | "failed")
    : undefined;
}

function buildMetadata(
  request: FormulationRequest | undefined,
  completeness: "complete" | "partial",
): FormulationValidationMetadata {
  const horse = request?.horse;
  const horseRef = horse?.horse;
  const snapshotHorse = horse?.snapshot?.horse;

  let statusId: string | undefined;
  let weightKg: number | undefined;
  const pick = (source: HorseReference | undefined) => {
    if (source === undefined) return;
    if (statusId === undefined && typeof source.statusId === "string") {
      statusId = source.statusId;
    }
    if (weightKg === undefined && typeof source.weightKg === "number") {
      weightKg = source.weightKg;
    }
  };
  pick(horseRef);
  pick(snapshotHorse);

  const settings = request?.settings;

  return {
    validatorVersion: FORMULATION_VALIDATOR_VERSION,
    requestId: typeof request?.id === "string" ? request.id : "",
    schemaVersion:
      typeof request?.schemaVersion === "string" ? request.schemaVersion : "",
    completeness,
    horseState: horse ? (asHorseState(horse.state) ?? "missing") : "missing",
    statusId,
    weightKg,
    feedCount: request?.selectedFeeds?.length ?? 0,
    quantityBasis: settings
      ? asQuantityBasis(settings.quantityBasis)
      : undefined,
    objectivePolicy: settings
      ? asObjectivePolicy(settings.objectivePolicy)
      : undefined,
  };
}

// Make the merge/escalation policy observable through collectDiagnostics.
