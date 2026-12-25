//==========================================================================================//
//  Business Input Validation — Pipeline Validator                                          //
//  Staged validation: A (input structure) → B (animal status) → C (feed eligibility) → D.//
//  Stage B short-circuits on failure; Stage C collects per-feed results without blocking. //
//==========================================================================================//

import { validateAnimalInput } from "../species";
import { evaluateCandidateFeeds } from "../feed";
import { ok, failWith } from "../result";
import type { PipelineInput, PipelineResult } from "./types";
import type { ValidationIssue } from "../types";

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is readonly string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

// -----------------------------------------------------------------------------
// Stage A — input structure validation
// -----------------------------------------------------------------------------

function validateInputStructure(
  input: PipelineInput,
  issues: ValidationIssue[],
): void {
  if (typeof input.species !== "string" || input.species.length === 0) {
    issues.push({
      code: "PIPELINE_INVALID_INPUT_STRUCTURE",
      path: ["species"],
      message: "species is required and must be a non-empty string.",
      severity: "error",
    });
  }

  if (typeof input.statusId !== "string" || input.statusId.length === 0) {
    issues.push({
      code: "PIPELINE_INVALID_INPUT_STRUCTURE",
      path: ["statusId"],
      message: "statusId is required and must be a non-empty string.",
      severity: "error",
    });
  }

  if (!isPlainObject(input.parameters)) {
    issues.push({
      code: "PIPELINE_INVALID_INPUT_STRUCTURE",
      path: ["parameters"],
      message: "parameters must be an object.",
      severity: "error",
    });
  }

  if (!isStringArray(input.feedIds)) {
    issues.push({
      code: "PIPELINE_INVALID_INPUT_STRUCTURE",
      path: ["feedIds"],
      message: "feedIds must be an array of strings.",
      severity: "error",
    });
  }
}

// -----------------------------------------------------------------------------
// Public entry point — staged pipeline validation
// -----------------------------------------------------------------------------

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
export function validateBusinessInput(input: PipelineInput): PipelineResult {
  const issues: ValidationIssue[] = [];

  // Stage A: Input structure
  validateInputStructure(input, issues);

  if (issues.length > 0) {
    return failWith(issues);
  }

  // Stage B: Animal status & parameter validation (short-circuits on failure)
  const animalResult = validateAnimalInput(
    input.species,
    input.statusId,
    input.parameters,
  );

  if (!animalResult.valid) {
    return failWith(animalResult.issues);
  }

  // Stage C: Feed eligibility evaluation (per-feed, non-blocking)
  const feedResult = evaluateCandidateFeeds(
    input.species,
    input.statusId,
    input.feedIds,
  );

  // Stage D: Validated output
  return ok({
    species: input.species,
    statusId: input.statusId,
    parameters: animalResult.value.parameters,
    eligibleFeeds: feedResult.enabled,
    disabledFeeds: feedResult.disabled,
    feedResults: feedResult.results,
  });
}
