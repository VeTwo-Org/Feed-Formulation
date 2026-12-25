//==========================================================================================//
//  Requirements — End-to-End Workflow                                                      //
//  Connects Animal Status Resolver → Nutrient Requirement Resolver.                        //
//==========================================================================================//

import {
  resolveAnimalStatus,
  type AnimalStatusInput,
  type AnimalStatusResultSuccess,
} from "../animal-status/index";
import { nutrientRequirement } from "./resolver";
import type { RequirementsProvider } from "./provider";
import type { NutrientRequirementEntry, RequirementsSource } from "./types";
import {
  createChildContext,
  isTracingEnabled,
  type TraceContext,
} from "../workflow/trace";

// -----------------------------------------------------------------------------
// Workflow result contract
// -----------------------------------------------------------------------------

/** Successful end-to-end workflow result. */
export interface NutrientWorkflowSuccess {
  readonly ok: true;
  readonly stage: "complete";
  readonly species: string;
  readonly status: string;
  readonly weightKg: number | undefined;
  readonly requirements: ReadonlyMap<string, NutrientRequirementEntry>;
  readonly source: RequirementsSource;
  readonly warnings: ReadonlyArray<string>;
  readonly animalStatus: AnimalStatusResultSuccess;
}

/** Failed end-to-end workflow result. */
export interface NutrientWorkflowError {
  readonly ok: false;
  readonly stage: "animalStatus" | "nutrientRequirements";
  readonly code: string;
  readonly message: string;
  readonly details: Record<string, unknown>;
}

/** End-to-end workflow output — success or structured error. */
export type ResolveNutrientRequirementsOutput =
  | NutrientWorkflowSuccess
  | NutrientWorkflowError;

// -----------------------------------------------------------------------------
// Public entry point
// -----------------------------------------------------------------------------

/**
 * Resolve nutritional requirements for an animal through the complete workflow:
 *
 *   Animal Input → Animal Status Resolver → Nutrient Requirement Resolver
 *
 * 1. Validates animal input via the Animal Status Resolver's shared input schema.
 * 2. Resolves the species-specific status using the registered species resolver.
 * 3. Passes the resolved species, status, and weight to nutrientRequirement().
 * 4. Returns the validated, unit-aware nutritional requirement result.
 *
 * If Animal Status resolution fails, the nutrient requirements stage is not
 * called and the error is returned with stage "animalStatus".
 * If Nutrient Requirements lookup fails, the error is returned with
 * stage "nutrientRequirements".
 *
 * @param input — AnimalStatusInput (species, season, weightKg, plus species-specific params)
 * @param provider — optional custom RequirementsProvider (defaults to built-in provider)
 * @returns ResolveNutrientRequirementsOutput — success or structured error with stage info
 */
export function resolveNutrientRequirements(
  input: AnimalStatusInput,
  provider?: RequirementsProvider,
  traceContext?: TraceContext,
): ResolveNutrientRequirementsOutput {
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
        workflowId: "NUTRIENT_REQUIREMENTS",
        title: "Nutrient Requirements Resolution",
        inputs: {
          species: input.species,
          season: input.season,
          weightKg: input.weightKg,
        },
      },
    });
  }

  // ---- Stage 1: Animal Status Resolution ----
  // Nested workflow: ANIMAL_STATUS executes within NUTRIENT_REQUIREMENTS-01.
  if (enabled) {
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-01",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-01",
        title: "Animal Status Resolution",
        nestedWorkflow: "ANIMAL_STATUS",
      },
    });
  }

  // Create a child execution context for the nested Animal Status workflow so
  // its events are grouped under their own executionId while sharing the
  // traceId and collector of the parent trace.
  const statusTraceContext = enabled
    ? createChildContext(traceContext, "ANIMAL_STATUS")
    : undefined;

  const statusResult = resolveAnimalStatus(input, statusTraceContext);

  if (enabled) {
    const stepStatus = statusResult.success ? "completed" : "failed";
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-01",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: statusResult.success ? "step.completed" : "step.failed",
      status: stepStatus,
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-01",
        title: "Animal Status Resolution",
        nestedWorkflow: "ANIMAL_STATUS",
        result: statusResult.success
          ? {
              species: statusResult.species,
              statusId: statusResult.statusId,
              parametersUsed: statusResult.parametersUsed,
            }
          : {
              code: statusResult.code,
              message: statusResult.message,
              field: statusResult.field,
            },
      },
    });
  }

  if (!statusResult.success) {
    if (enabled) {
      traceContext!.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext!.traceId,
        executionId: traceContext!.executionId,
        parentExecutionId: traceContext!.parentExecutionId,
        sequence: traceContext!.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "workflow",
        type: "workflow.failed",
        status: "failed",
        data: {
          workflowId: "NUTRIENT_REQUIREMENTS",
          failingStage: "animalStatus",
          code: statusResult.code,
          message: statusResult.message,
        },
        error: {
          category: "orchestration",
          code: statusResult.code,
          message: statusResult.message,
          stepId: "NUTRIENT_REQUIREMENTS-01",
          executionId: traceContext!.executionId,
          terminated: true,
        },
      });
    }
    return {
      ok: false,
      stage: "animalStatus",
      code: statusResult.code,
      message: statusResult.message,
      details: {
        species: statusResult.species,
        field: statusResult.field,
        parameterDetails: statusResult.parameterDetails,
      },
    };
  }

  // ---- Stage 2: Nutrient Requirements Lookup ----
  if (enabled) {
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-02",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-02",
        title: "Nutrient Requirements Lookup",
        inputs: {
          species: statusResult.species,
          status: statusResult.statusId,
          weightKg: input.weightKg,
        },
      },
    });
  }

  const reqInput = {
    species: statusResult.species,
    status: statusResult.statusId,
    weightKg: input.weightKg,
  };

  const reqResult = nutrientRequirement(reqInput, provider, traceContext);

  if (enabled) {
    const stepStatus = reqResult.ok ? "completed" : "failed";
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-02",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: reqResult.ok ? "step.completed" : "step.failed",
      status: stepStatus,
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-02",
        title: "Nutrient Requirements Lookup",
        result: reqResult.ok
          ? {
              species: reqResult.result.species,
              status: reqResult.result.status,
              weightKg: reqResult.result.weightKg,
              nutrientCount: reqResult.result.requirements.size,
            }
          : { code: reqResult.code, message: reqResult.message },
      },
    });
  }

  if (!reqResult.ok) {
    if (enabled) {
      traceContext!.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext!.traceId,
        executionId: traceContext!.executionId,
        parentExecutionId: traceContext!.parentExecutionId,
        sequence: traceContext!.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "workflow",
        type: "workflow.failed",
        status: "failed",
        data: {
          workflowId: "NUTRIENT_REQUIREMENTS",
          failingStage: "nutrientRequirements",
          code: reqResult.code,
          message: reqResult.message,
        },
        error: {
          category: "orchestration",
          code: reqResult.code,
          message: reqResult.message,
          stepId: "NUTRIENT_REQUIREMENTS-02",
          executionId: traceContext!.executionId,
          terminated: true,
        },
      });
    }
    return {
      ok: false,
      stage: "nutrientRequirements",
      code: reqResult.code,
      message: reqResult.message,
      details: reqResult.details,
    };
  }

  // ---- Stage 3: Combined Success ----
  if (enabled) {
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-03",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-03",
        title: "Result Construction",
        stage: "complete",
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
        workflowId: "NUTRIENT_REQUIREMENTS",
        output: {
          species: reqResult.result.species,
          status: reqResult.result.status,
          weightKg: reqResult.result.weightKg,
          nutrientCount: reqResult.result.requirements.size,
          stage: "complete",
        },
      },
    });
  }

  return {
    ok: true,
    stage: "complete",
    species: reqResult.result.species,
    status: reqResult.result.status,
    weightKg: reqResult.result.weightKg,
    requirements: reqResult.result.requirements,
    source: reqResult.result.source,
    warnings: reqResult.result.warnings,
    animalStatus: statusResult,
  };
}
