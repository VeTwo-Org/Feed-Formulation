//==========================================================================================//
//  Consumption — DFI Calculator                                                            //
//  Pure daily feed intake calculation from a resolved range and animal weight.             //
//==========================================================================================//

import { Quantity } from "@vetwo/units";
import type { DailyFeedIntakeCalculation, DailyFeedIntakeInput } from "./types";
import {
  InvalidConsumptionRangeError,
  InvalidConsumptionWeightError,
} from "./errors";
import {
  recordCalculation,
  isTracingEnabled,
  type TraceContext,
} from "../workflow/trace";
import type { StepId } from "../workflow/schema";

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

// -----------------------------------------------------------------------------
// Validation
// -----------------------------------------------------------------------------

function validateWeight(weightKg: unknown): number {
  if (!isFiniteNumber(weightKg)) {
    throw new InvalidConsumptionWeightError(
      "weightKg",
      `expected a finite number, received ${JSON.stringify(weightKg)}`,
      weightKg,
    );
  }
  if (weightKg <= 0) {
    throw new InvalidConsumptionWeightError(
      "weightKg",
      `must be greater than zero, received ${weightKg}`,
      weightKg,
    );
  }
  return weightKg;
}

function validateRange(range: unknown): {
  readonly lowEnd: number;
  readonly highEnd: number;
  readonly unit: "%";
} {
  if (range === null || typeof range !== "object" || Array.isArray(range)) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range",
      "expected a consumption range object",
      range,
    );
  }
  const r = range as Record<string, unknown>;
  if (!isFiniteNumber(r.lowEnd)) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range.lowEnd",
      `expected a finite number, received ${JSON.stringify(r.lowEnd)}`,
      r.lowEnd,
    );
  }
  if (!isFiniteNumber(r.highEnd)) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range.highEnd",
      `expected a finite number, received ${JSON.stringify(r.highEnd)}`,
      r.highEnd,
    );
  }
  if (r.lowEnd < 0) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range.lowEnd",
      `must be non-negative, received ${r.lowEnd}`,
      r.lowEnd,
    );
  }
  if (r.highEnd < 0) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range.highEnd",
      `must be non-negative, received ${r.highEnd}`,
      r.highEnd,
    );
  }
  if (r.lowEnd > r.highEnd) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range",
      `low-end ${r.lowEnd} exceeds high-end ${r.highEnd} (reversed range)`,
      [r.lowEnd, r.highEnd],
    );
  }
  if (r.unit !== "%") {
    throw new InvalidConsumptionRangeError(
      "input",
      "range.unit",
      `expected "%", received ${JSON.stringify(r.unit)}`,
      r.unit,
    );
  }
  return Object.freeze({
    lowEnd: r.lowEnd,
    highEnd: r.highEnd,
    unit: "%",
  });
}

// -----------------------------------------------------------------------------
// Calculator
// -----------------------------------------------------------------------------

/**
 * Calculate the daily feed intake lower and upper bounds.
 *
 * Formula:
 *   DFI_low  = (Consumption_low / 100) * Weight
 *   DFI_high = (Consumption_high / 100) * Weight
 *
 * The division by 100 is performed through the `@vetwo/units` `%` unit
 * (toBaseFactor 0.01), so no magic number appears here. Consumption values
 * are percentage points (e.g. 1.5 = 1.5%); the result is kilograms of feed
 * per day.
 *
 * The calculator is pure: it loads no data, resolves no status, and performs
 * no filesystem operations.
 *
 * @param input — validated consumption range and actual weight in kg
 * @param traceContext — optional trace context for observational recording.
 *   When omitted, behavior is identical to the untraced calculation.
 * @returns DailyFeedIntakeCalculation { lowEnd, highEnd, unit: "kg/day" }
 * @throws InvalidConsumptionWeightError for invalid weight
 * @throws InvalidConsumptionRangeError for invalid range
 */
export function calculateDailyFeedIntake(
  input: DailyFeedIntakeInput,
  traceContext?: TraceContext,
): DailyFeedIntakeCalculation {
  const enabled = isTracingEnabled(traceContext);
  const weightKg = validateWeight(input.weightKg);
  const range = validateRange(input.range);

  if (enabled) {
    recordCalculation({
      context: traceContext!,
      stepId: "HORSE_DFI-03" as StepId,
      formulaId: "HORSE_DFI-FORMULA-01",
      expression: "DFI = (consumption / 100) × weight",
      operands: new Map([
        ["consumptionLow", range.lowEnd],
        ["consumptionHigh", range.highEnd],
        ["weightKg", weightKg],
      ]),
      operandUnits: new Map([
        ["consumptionLow", "%"],
        ["consumptionHigh", "%"],
        ["weightKg", "kg"],
      ]),
      substitutedValues: new Map([
        ["consumptionLow", range.lowEnd],
        ["consumptionHigh", range.highEnd],
        ["weightKg", weightKg],
      ]),
      intermediateResults: [
        {
          label: "lowEndFraction",
          expression: "Quantity.of(consumptionLow, '%').toBase().value",
          result: Quantity.of(range.lowEnd, "%").toBase().value,
          unit: "fraction",
        },
        {
          label: "highEndFraction",
          expression: "Quantity.of(consumptionHigh, '%').toBase().value",
          result: Quantity.of(range.highEnd, "%").toBase().value,
          unit: "fraction",
        },
        {
          label: "lowEndDFI",
          expression: "lowEndFraction * weightKg",
          result: Quantity.of(range.lowEnd, "%").toBase().value * weightKg,
          unit: "kg/day",
        },
        {
          label: "highEndDFI",
          expression: "highEndFraction * weightKg",
          result: Quantity.of(range.highEnd, "%").toBase().value * weightKg,
          unit: "kg/day",
        },
      ],
      finalResult: {
        lowEnd: Quantity.of(range.lowEnd, "%").toBase().value * weightKg,
        highEnd: Quantity.of(range.highEnd, "%").toBase().value * weightKg,
        unit: "kg/day",
      },
      outputUnit: "kg/day",
      producingStepId: "HORSE_DFI-03" as StepId,
    });
  }

  const lowFraction = Quantity.of(range.lowEnd, "%").toBase().value;
  const highFraction = Quantity.of(range.highEnd, "%").toBase().value;

  return Object.freeze({
    lowEnd: lowFraction * weightKg,
    highEnd: highFraction * weightKg,
    unit: "kg/day",
  });
}
