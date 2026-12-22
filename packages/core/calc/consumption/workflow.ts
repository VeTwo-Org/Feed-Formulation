//==========================================================================================//
//  Consumption — DFI Workflow                                                              //
//  Public dailyFeedIntake() orchestration: resolveConsumptionRange → calculateDailyFeedIntake.//
//==========================================================================================//

import { resolveConsumptionRange } from "./resolver";
import { calculateDailyFeedIntake } from "./calculator";
import type { ConsumptionRange, DailyFeedIntakeCalculation } from "./types";
import { UnsupportedConsumptionSpeciesError } from "./errors";
import { isTracingEnabled, type TraceContext } from "../workflow/trace";

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

/** Input to dailyFeedIntake(). Receives an already-resolved animal status;
 *  does not resolve the status itself. */
export interface DailyFeedIntakeInput {
  /** Species identifier. Only "horse" is supported in this phase. */
  readonly species: string;
  /** Resolved animal status id from resolveAnimalStatus() (e.g. "adult_average"). */
  readonly status: string;
  /** Actual animal weight in kilograms. */
  readonly weightKg: number;
}

/** Public result of dailyFeedIntake(). */
export interface DailyFeedIntakeResult {
  /** Species identifier. */
  readonly species: string;
  /** Resolved animal status id. */
  readonly statusId: string;
  /** Actual animal weight in kilograms. */
  readonly weightKg: number;
  /** Original consumption percentage range (source values, unconverted). */
  readonly consumptionRange: ConsumptionRange;
  /** Calculated daily feed intake range in kg/day. */
  readonly dailyFeedIntake: DailyFeedIntakeCalculation;
}

// -----------------------------------------------------------------------------
// Public entry point
// -----------------------------------------------------------------------------

/**
 * Calculate the daily feed intake range for a horse with a resolved status.
 *
 * Execution flow:
 *   1. Validate species (Horse only).
 *   2. resolveConsumptionRange(species, status) → consumption range (%).
 *   3. calculateDailyFeedIntake(range, weightKg) → DFI range (kg/day).
 *
 * Does NOT resolve animal status itself — the resolved status id is received
 * as input. Does not directly read JSON files or calculate DFI inline.
 *
 * Errors propagate from the resolver and calculator with their original
 * codes, which identify the stage at which the failure occurred:
 *   - UNSUPPORTED_SPECIES  → species validation
 *   - HORSE_STATUS_NOT_FOUND → resolveConsumptionRange
 *   - INVALID_CONSUMPTION_WEIGHT → calculateDailyFeedIntake
 *   - INVALID_CONSUMPTION_RANGE → calculateDailyFeedIntake
 *
 * @param input — species, resolved status id, and actual weight in kg
 * @returns DailyFeedIntakeResult with species, status, weight, consumption
 *   range, and daily feed intake range
 * @throws UnsupportedConsumptionSpeciesError when species is not Horse
 * @throws UnknownHorseStatusError when the status id is unknown
 * @throws InvalidConsumptionWeightError when weight is invalid
 * @throws InvalidConsumptionRangeError when the consumption range is invalid
 */
export function dailyFeedIntake(
  input: DailyFeedIntakeInput,
  traceContext?: TraceContext,
): DailyFeedIntakeResult {
  const { species, status, weightKg } = input;
  const enabled = isTracingEnabled(traceContext);

  if (enabled) {
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "workflow",
      type: "workflow.started",
      status: "started",
      data: {
        workflowId: "HORSE_DFI",
        title: "Horse Daily Feed Intake",
        inputs: { species, status, weightKg },
      },
    });
  }

  // Step 1: Validate supported species.
  if (enabled) {
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "HORSE_DFI-01",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: { stepId: "HORSE_DFI-01", title: "Validate species" },
    });
  }

  if (typeof species !== "string" || species !== "horse") {
    if (enabled) {
      traceContext!.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext!.traceId,
        executionId: traceContext!.executionId,
        parentExecutionId: traceContext!.parentExecutionId,
        stepId: "HORSE_DFI-01",
        sequence: traceContext!.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "HORSE_DFI-01",
          reason: "unsupported species",
          species,
        },
        error: {
          category: "validation",
          code: "UNSUPPORTED_SPECIES",
          message: `Species "${species}" is not supported for consumption. Supported species: horse`,
          stepId: "HORSE_DFI-01",
          executionId: traceContext!.executionId,
          terminated: true,
        },
      });
    }
    throw new UnsupportedConsumptionSpeciesError(species, ["horse"]);
  }

  if (enabled) {
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "HORSE_DFI-01",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: { stepId: "HORSE_DFI-01", result: "species cleared: horse" },
    });
  }

  // Step 2: Resolve the total consumption range for the resolved status.
  const consumptionRange = resolveConsumptionRange(
    { species, status },
    undefined,
    traceContext,
  );

  // Step 3: Calculate the daily feed intake range from the resolved range
  // and the actual animal weight.
  const dfi = calculateDailyFeedIntake(
    { range: consumptionRange, weightKg },
    traceContext,
  );

  if (enabled) {
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "HORSE_DFI-04",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "HORSE_DFI-04",
        result: {
          species,
          statusId: status,
          weightKg,
          consumptionRange,
          dailyFeedIntake: dfi,
        },
      },
    });

    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "workflow",
      type: "workflow.completed",
      status: "completed",
      data: {
        workflowId: "HORSE_DFI",
        output: {
          species,
          statusId: status,
          weightKg,
          consumptionRange,
          dailyFeedIntake: dfi,
        },
      },
    });
  }

  return Object.freeze({
    species,
    statusId: status,
    weightKg,
    consumptionRange,
    dailyFeedIntake: dfi,
  });
}
