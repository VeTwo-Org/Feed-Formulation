//==========================================================================================//
//  Consumption — Range Resolver                                                            //
//  Resolves the Horse Consumption total range for a species and resolved status.           //
//==========================================================================================//

import { HorseConsumptionProvider } from "./provider";
import type { ConsumptionRange, ConsumptionRangeInput } from "./types";
import { UnsupportedConsumptionSpeciesError } from "./errors";
import {
  recordProvenanceValue,
  runtimeProvenance,
  generatedProvenance,
  isTracingEnabled,
  type TraceContext,
} from "../workflow/trace";

const SUPPORTED_SPECIES: readonly string[] = ["horse"];

// -----------------------------------------------------------------------------
// Resolver
// -----------------------------------------------------------------------------

/**
 * Resolve the total consumption range for a species and resolved animal
 * status.
 *
 * 1. Verifies the species is supported (Horse only in this phase).
 * 2. Retrieves the total range from the Consumption Provider.
 * 3. Returns the low-end and high-end percentages unconverted.
 *
 * The resolver does not determine animal status, does not use animal weight,
 * and does not calculate DFI. Only `total` is used; `forage` and
 * `concentrate` are intentionally ignored.
 *
 * @param input — species and resolved status id
 * @param provider — optional Consumption Provider (defaults to canonical)
 * @returns ConsumptionRange { lowEnd, highEnd, unit: "%" }
 * @throws UnsupportedConsumptionSpeciesError when species is not Horse
 * @throws UnknownHorseStatusError when the status id is unknown
 */
export function resolveConsumptionRange(
  input: ConsumptionRangeInput,
  provider: HorseConsumptionProvider = HorseConsumptionProvider.fromCanonical(),
  traceContext?: TraceContext,
): ConsumptionRange {
  const { species, status } = input;
  const enabled = isTracingEnabled(traceContext);

  if (enabled) {
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "HORSE_DFI-02",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "HORSE_DFI-02",
        title: "Resolve consumption range",
        operation: "resolveConsumptionRange",
      },
    });

    recordProvenanceValue({
      context: traceContext!,
      valueId: "dfi:input:species",
      actualValue: species,
      type: "string",
      key: "species",
      provenance: runtimeProvenance({
        sourceName: "caller input",
        field: "species",
      }),
      producingStepId: "HORSE_DFI-02",
    });
    recordProvenanceValue({
      context: traceContext!,
      valueId: "dfi:input:status",
      actualValue: status,
      type: "string",
      key: "status",
      provenance: runtimeProvenance({
        sourceName: "caller input (resolved by resolveAnimalStatus)",
        field: "status",
      }),
      producingStepId: "HORSE_DFI-02",
    });
  }

  if (typeof species !== "string" || !SUPPORTED_SPECIES.includes(species)) {
    throw new UnsupportedConsumptionSpeciesError(species, SUPPORTED_SPECIES);
  }

  const { lowEnd, highEnd } = provider.getTotalConsumption(status);

  if (enabled) {
    recordProvenanceValue({
      context: traceContext!,
      valueId: "dfi:lookup:totalRange",
      actualValue: { lowEnd, highEnd, unit: "%" },
      type: "object",
      key: "consumptionRange",
      provenance: generatedProvenance({
        sourceName: "@vetwo/feed-data-horse/consumption.json",
        sourcePath: "packages/feed-data-horse/consumption.json",
        provider: "HorseConsumptionProvider.fromCanonical",
        lookupKey: status,
        recordId: status,
        species: "horse",
        unit: "%",
      }),
      producingStepId: "HORSE_DFI-02",
      consumingStepIds: ["HORSE_DFI-03"],
    });

    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "HORSE_DFI-02",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "HORSE_DFI-02",
        output: { lowEnd, highEnd, unit: "%" },
      },
    });
  }

  return Object.freeze({ lowEnd, highEnd, unit: "%" });
}
