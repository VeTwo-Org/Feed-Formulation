//==========================================================================================//
//  Business Input Validation — Guarded Execution Boundary                                  //
//  Additive adapters that gate downstream calculation entry points behind the staged       //
//  pipeline. Existing entry points (dailyFeedIntake, formulate) are NOT modified.          //
//==========================================================================================//

import { validateBusinessInput } from "./validator";
import type { PipelineInput, PipelineResult } from "./types";
import {
  dailyFeedIntake,
  type DailyFeedIntakeInput,
  type DailyFeedIntakeResult,
} from "../../../consumption/workflow";
import type { TraceContext } from "../../../workflow/trace";
import { formulate, type FormulationOptions } from "../../../main";
import type {
  DietFormulationInput,
  DietFormulationResult,
} from "../../../types/Solver.types";

// -----------------------------------------------------------------------------
// Guarded Daily Feed Intake
// -----------------------------------------------------------------------------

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
export function validateAndCalculateDailyFeedIntake(
  pipelineInput: PipelineInput,
  weightKg: number,
  traceContext?: TraceContext,
): PipelineResult<DailyFeedIntakeResult> {
  const pipelineResult = validateBusinessInput(pipelineInput);

  if (!pipelineResult.valid) {
    return pipelineResult as PipelineResult<DailyFeedIntakeResult>;
  }

  const dfiInput: DailyFeedIntakeInput = {
    species: pipelineInput.species,
    status: pipelineInput.statusId,
    weightKg,
  };

  const dfiResult = dailyFeedIntake(dfiInput, traceContext);

  return {
    valid: true,
    value: dfiResult,
    issues: pipelineResult.issues,
  } as PipelineResult<DailyFeedIntakeResult>;
}

// -----------------------------------------------------------------------------
// Guarded Formulate
// -----------------------------------------------------------------------------

/**
 * Validate business input, then only call formulate() when validation passes.
 * On validation failure, returns PipelineResult with valid: false and does NOT
 * invoke formulate().
 *
 * @param pipelineInput — species, statusId, parameters, feedIds
 * @param formulationInput — diet formulation input (species is overridden by
 *   pipelineInput.species)
 * @param options — formulation options
 * @returns Promise<PipelineResult<DietFormulationResult>>
 */
export async function validateAndFormulate(
  pipelineInput: PipelineInput,
  formulationInput: DietFormulationInput,
  options: FormulationOptions,
): Promise<PipelineResult<DietFormulationResult>> {
  const pipelineResult = validateBusinessInput(pipelineInput);

  if (!pipelineResult.valid) {
    return pipelineResult as PipelineResult<DietFormulationResult>;
  }

  const formulationResult = await formulate(
    {
      ...formulationInput,
      species: pipelineInput.species,
    },
    options,
  );

  return {
    valid: true,
    value: formulationResult,
    issues: pipelineResult.issues,
  } as PipelineResult<DietFormulationResult>;
}
