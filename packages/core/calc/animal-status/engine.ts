//==========================================================================================//
//  Animal Status — Shared Status Engine                                                    //
//  Species-agnostic resolution pipeline. Delegates to registered species resolvers.        //
//  Optional observational trace recording via `traceContext`; behavior is unchanged when   //
//  tracing is disabled.                                                                    //
//==========================================================================================//

import type { z } from "zod";
import {
  AnimalStatusError,
  AnimalStatusErrorCode,
  type AnimalStatusInput,
  type AnimalStatusResult,
  type AnimalStatusResultError,
  type AnimalStatusResultSuccess,
  type SpeciesResolverConfig,
  MINIMUM_FORMULATION_AGE_MONTHS,
  SharedInputSchema,
} from "./types";
import { speciesResolverRegistry } from "./registry";
import {
  isTracingEnabled,
  recordProvenanceValue,
  runtimeProvenance,
  canonicalProvenance,
  derivedProvenance,
  type TraceContext,
} from "../workflow/trace";

// -----------------------------------------------------------------------------
// Public entry point
// -----------------------------------------------------------------------------

export function resolveAnimalStatus(
  input: unknown,
  traceContext?: TraceContext,
): AnimalStatusResult {
  const enabled = isTracingEnabled(traceContext);
  const rawInput = input as Record<string, unknown>;

  const species =
    typeof rawInput.species === "string" ? rawInput.species : undefined;
  const season = rawInput.season;
  const weightKg = rawInput.weightKg;

  // Workflow started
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
        workflowId: "ANIMAL_STATUS",
        title: "Animal Status Resolution",
        inputs: { species, season, weightKg },
      },
    });

    recordProvenanceValue({
      context: traceContext!,
      valueId: "as:input:animal",
      actualValue: input,
      type: typeof input,
      key: "animalInput",
      provenance: runtimeProvenance({
        sourceName: "caller input",
        field: "AnimalStatusInput",
      }),
      producingStepId: "ANIMAL_STATUS-01",
    });
  }

  // -------------------------------------------------------------------------
  // Step 1: Validate generic input structure
  // -------------------------------------------------------------------------
  if (enabled) {
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "ANIMAL_STATUS-01",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-01",
        title: "Validate generic input structure",
        input: { species, season, weightKg },
      },
    });
  }

  const genericResult = SharedInputSchema.safeParse(input);
  if (!genericResult.success) {
    const issues = genericResult.error.issues.map((issue) => ({
      field: issue.path.join("."),
      code: issue.code,
      message: issue.message,
    }));
    if (enabled) {
      traceContext!.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext!.traceId,
        executionId: traceContext!.executionId,
        parentExecutionId: traceContext!.parentExecutionId,
        stepId: "ANIMAL_STATUS-01",
        sequence: traceContext!.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-01",
          validationIssues: issues,
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.INVALID_PARAMETERS,
          message: "Generic input validation failed.",
          stepId: "ANIMAL_STATUS-01",
          executionId: traceContext!.executionId,
          terminated: true,
          diagnosticContext: { issues },
        },
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.INVALID_PARAMETERS,
      message: "Generic input validation failed.",
      parameterDetails: { issues },
    });
  }

  const validated = genericResult.data as AnimalStatusInput;
  const vSpecies = validated.species;
  const vSeason = validated.season;
  const vWeightKg = validated.weightKg;

  if (enabled) {
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "ANIMAL_STATUS-01",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-01",
        output: "validated input",
        validatedInput: {
          species: vSpecies,
          season: vSeason,
          weightKg: vWeightKg,
        },
      },
    });

    // Step 1b: Six-field contract validation
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "ANIMAL_STATUS-02",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-02",
        title: "Validate six-field contract fields",
        input: {
          age: rawInput.age,
          sex: rawInput.sex,
          working: rawInput.working,
        },
      },
    });
  }

  // -------------------------------------------------------------------------
  // Step 1b: Validate six-field contract fields (age, sex, working)
  // -------------------------------------------------------------------------
  const sixFieldIssues: { field: string; code: string; message: string }[] = [];

  const age = rawInput.age;
  const usingSixFieldContract = age !== undefined;
  if (
    usingSixFieldContract &&
    (typeof age !== "number" || !Number.isFinite(age) || age < 0)
  ) {
    sixFieldIssues.push({
      field: "age",
      code: "INVALID_AGE",
      message: "age must be a non-negative finite number.",
    });
  }

  const sex = rawInput.sex;
  if (usingSixFieldContract && sex !== "male" && sex !== "female") {
    sixFieldIssues.push({
      field: "sex",
      code: "INVALID_SEX",
      message: 'sex must be "male" or "female".',
    });
  }

  const working = rawInput.working;
  if (usingSixFieldContract && typeof working !== "boolean") {
    sixFieldIssues.push({
      field: "working",
      code: "INVALID_WORKING",
      message: "working must be a boolean.",
    });
  }

  if (sixFieldIssues.length > 0) {
    if (enabled) {
      traceContext!.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext!.traceId,
        executionId: traceContext!.executionId,
        parentExecutionId: traceContext!.parentExecutionId,
        stepId: "ANIMAL_STATUS-02",
        sequence: traceContext!.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-02",
          validationIssues: sixFieldIssues,
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.INVALID_PARAMETERS,
          message: "Six-field contract validation failed.",
          stepId: "ANIMAL_STATUS-02",
          executionId: traceContext!.executionId,
          terminated: true,
          diagnosticContext: { issues: sixFieldIssues },
        },
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.INVALID_PARAMETERS,
      message: "Six-field contract validation failed.",
      parameterDetails: { issues: sixFieldIssues },
    });
  }

  if (enabled) {
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "ANIMAL_STATUS-02",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-02",
        output: "species parameters extracted",
        speciesParams: { ...rawInput },
      },
    });

    // Step 2: Lookup species registration
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "ANIMAL_STATUS-03",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-03",
        title: "Lookup species registration",
        input: { species: vSpecies },
      },
    });
  }

  // -------------------------------------------------------------------------
  // Step 2: Lookup species registration
  // -------------------------------------------------------------------------
  const resolver = speciesResolverRegistry.get(vSpecies);
  if (!resolver) {
    if (enabled) {
      traceContext!.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext!.traceId,
        executionId: traceContext!.executionId,
        parentExecutionId: traceContext!.parentExecutionId,
        stepId: "ANIMAL_STATUS-03",
        sequence: traceContext!.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-03",
          species: vSpecies,
          registeredSpecies: speciesResolverRegistry.listSpecies(),
        },
        error: {
          category: "lookup",
          code: AnimalStatusErrorCode.UNREGISTERED_SPECIES,
          message: `No resolver registered for species "${vSpecies}".`,
          stepId: "ANIMAL_STATUS-03",
          executionId: traceContext!.executionId,
          terminated: true,
        },
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.UNREGISTERED_SPECIES,
      message: `No resolver registered for species "${vSpecies}".`,
      species: vSpecies,
    });
  }

  if (enabled) {
    recordProvenanceValue({
      context: traceContext!,
      valueId: "as:lookup:resolver",
      actualValue: { species: vSpecies, hasResolver: true },
      type: "object",
      key: "resolver",
      provenance: canonicalProvenance({
        sourceName: "speciesResolverRegistry",
        sourcePath: "packages/core/calc/animal-status/registry.ts",
        provider: "SpeciesResolverRegistry",
        lookupKey: vSpecies,
      }),
      producingStepId: "ANIMAL_STATUS-03",
      consumingStepIds: ["ANIMAL_STATUS-04", "ANIMAL_STATUS-05"],
    });

    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "ANIMAL_STATUS-03",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-03",
        output: "species resolver",
        species: vSpecies,
      },
    });
  }

  // -------------------------------------------------------------------------
  // Step 2b: Extract and normalize species-specific parameters
  // -------------------------------------------------------------------------
  const speciesParams: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(rawInput)) {
    if (key !== "species" && key !== "season" && key !== "weightKg") {
      speciesParams[key] = value;
    }
  }

  if (
    speciesParams.age !== undefined &&
    speciesParams.ageInMonths === undefined
  ) {
    speciesParams.ageInMonths = speciesParams.age;
    delete speciesParams.age;
  }

  // -------------------------------------------------------------------------
  // Step 3: Enforce minimum formulation age
  // -------------------------------------------------------------------------
  const ageInMonths = speciesParams.ageInMonths;
  if (enabled) {
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "ANIMAL_STATUS-04",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-04",
        title: "Enforce minimum formulation age",
        input: { ageInMonths },
      },
    });

    recordProvenanceValue({
      context: traceContext!,
      valueId: "as:input:ageInMonths",
      actualValue: ageInMonths,
      type: typeof ageInMonths,
      unit: "months",
      key: "ageInMonths",
      provenance: runtimeProvenance({
        sourceName: "species parameters (from caller input)",
        field: "ageInMonths",
        unit: "months",
      }),
      producingStepId: "ANIMAL_STATUS-04",
    });
  }

  if (
    typeof ageInMonths === "number" &&
    Number.isFinite(ageInMonths) &&
    ageInMonths >= 0 &&
    ageInMonths < MINIMUM_FORMULATION_AGE_MONTHS
  ) {
    if (enabled) {
      traceContext!.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext!.traceId,
        executionId: traceContext!.executionId,
        parentExecutionId: traceContext!.parentExecutionId,
        stepId: "ANIMAL_STATUS-04",
        sequence: traceContext!.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.rejected",
        status: "rejected",
        data: {
          stepId: "ANIMAL_STATUS-04",
          receivedAgeInMonths: ageInMonths,
          minimumAgeInMonths: MINIMUM_FORMULATION_AGE_MONTHS,
          reason:
            "Animals younger than 4 months are not eligible for feed formulation.",
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.AGE_BELOW_FORMULATION_MINIMUM,
          message: `Animal is younger than the minimum formulation age (${ageInMonths} months < ${MINIMUM_FORMULATION_AGE_MONTHS} months). Animals younger than 4 months are not eligible for feed formulation.`,
          stepId: "ANIMAL_STATUS-04",
          executionId: traceContext!.executionId,
          terminated: true,
          parameterDetails: {
            receivedAgeInMonths: ageInMonths,
            minimumAgeInMonths: MINIMUM_FORMULATION_AGE_MONTHS,
            reason:
              "Animals younger than 4 months are not eligible for feed formulation.",
          },
        },
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.AGE_BELOW_FORMULATION_MINIMUM,
      message:
        `Animal is younger than the minimum formulation age ` +
        `(${ageInMonths} months < ${MINIMUM_FORMULATION_AGE_MONTHS} months). ` +
        "Animals younger than 4 months are not eligible for feed formulation.",
      species: vSpecies,
      field: "ageInMonths",
      parameterDetails: {
        receivedAgeInMonths: ageInMonths,
        minimumAgeInMonths: MINIMUM_FORMULATION_AGE_MONTHS,
        reason:
          "Animals younger than 4 months are not eligible for feed formulation.",
      },
    });
  }

  if (enabled) {
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "ANIMAL_STATUS-04",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-04",
        output: "age cleared",
        ageInMonths,
      },
    });

    // Step 4: Load authoritative definitions
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "ANIMAL_STATUS-05",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-05",
        title: "Load authoritative definitions",
        input: { resolver: "loaded from registry" },
      },
    });
  }

  // -------------------------------------------------------------------------
  // Step 4: Load authoritative definitions
  // -------------------------------------------------------------------------
  let definitions: Record<string, unknown>;
  try {
    definitions = resolver.loadDefinitions();
  } catch (error) {
    if (enabled) {
      traceContext!.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext!.traceId,
        executionId: traceContext!.executionId,
        parentExecutionId: traceContext!.parentExecutionId,
        stepId: "ANIMAL_STATUS-05",
        sequence: traceContext!.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-05",
          species: vSpecies,
          error: String(error),
        },
        error: {
          category: "lookup",
          code: AnimalStatusErrorCode.MISSING_DEFINITIONS,
          message: `Failed to load authoritative definitions for species "${vSpecies}".`,
          stepId: "ANIMAL_STATUS-05",
          executionId: traceContext!.executionId,
          terminated: true,
          parameterDetails: { error: String(error) },
        },
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.MISSING_DEFINITIONS,
      message: `Failed to load authoritative definitions for species "${vSpecies}".`,
      species: vSpecies,
      parameterDetails: { error: String(error) },
    });
  }

  if (
    !definitions ||
    typeof definitions !== "object" ||
    Object.keys(definitions).length === 0
  ) {
    if (enabled) {
      traceContext!.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext!.traceId,
        executionId: traceContext!.executionId,
        parentExecutionId: traceContext!.parentExecutionId,
        stepId: "ANIMAL_STATUS-05",
        sequence: traceContext!.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-05",
          species: vSpecies,
          reason: "definitions empty or malformed",
        },
        error: {
          category: "lookup",
          code: AnimalStatusErrorCode.MALFORMED_DEFINITIONS,
          message: `Authoritative definitions for species "${vSpecies}" are empty or malformed.`,
          stepId: "ANIMAL_STATUS-05",
          executionId: traceContext!.executionId,
          terminated: true,
        },
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.MALFORMED_DEFINITIONS,
      message: `Authoritative definitions for species "${vSpecies}" are empty or malformed.`,
      species: vSpecies,
    });
  }

  if (enabled) {
    recordProvenanceValue({
      context: traceContext!,
      valueId: "as:lookup:definitions",
      actualValue: {
        species: vSpecies,
        definitionCount: Object.keys(definitions).length,
        statusIds: Object.keys(definitions),
      },
      type: "object",
      key: "definitions",
      provenance: canonicalProvenance({
        sourceName: "Horse status definitions",
        sourcePath: "packages/core/calc/animal-status/horse/definitions.ts",
        provider: "loadHorseStatusDefinitions",
        datasetId: "HORSE_STATUS_IDS",
        species: "horse",
      }),
      producingStepId: "ANIMAL_STATUS-05",
      consumingStepIds: ["ANIMAL_STATUS-07"],
    });

    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "ANIMAL_STATUS-05",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-05",
        output: "authoritative definitions",
        definitionCount: Object.keys(definitions).length,
      },
    });

    // Step 5: Delegate to species resolver
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "ANIMAL_STATUS-06",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-06",
        title: "Delegate to species resolver",
        input: { speciesParams },
      },
    });
  }

  // -------------------------------------------------------------------------
  // Step 5: Validate species-specific parameters
  // -------------------------------------------------------------------------
  const missingRequired = resolver.requiredParameters.filter(
    (p) => speciesParams[p] === undefined,
  );
  if (missingRequired.length > 0) {
    if (enabled) {
      traceContext!.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext!.traceId,
        executionId: traceContext!.executionId,
        parentExecutionId: traceContext!.parentExecutionId,
        stepId: "ANIMAL_STATUS-06",
        sequence: traceContext!.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-06",
          missing: missingRequired,
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.MISSING_REQUIRED_PARAMETER,
          message: `Missing required parameter(s) for species "${vSpecies}": ${missingRequired.join(", ")}.`,
          stepId: "ANIMAL_STATUS-06",
          executionId: traceContext!.executionId,
          terminated: true,
          parameterDetails: { missing: missingRequired },
        },
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.MISSING_REQUIRED_PARAMETER,
      message: `Missing required parameter(s) for species "${vSpecies}": ${missingRequired.join(", ")}.`,
      species: vSpecies,
      field: missingRequired[0],
      parameterDetails: { missing: missingRequired },
    });
  }

  const paramResult = resolver.parameterSchema.safeParse(speciesParams);
  if (!paramResult.success) {
    const issues = paramResult.error.issues.map((issue) => ({
      field: issue.path.join("."),
      code: issue.code,
      message: issue.message,
    }));
    if (enabled) {
      traceContext!.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext!.traceId,
        executionId: traceContext!.executionId,
        parentExecutionId: traceContext!.parentExecutionId,
        stepId: "ANIMAL_STATUS-06",
        sequence: traceContext!.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-06",
          validationIssues: issues,
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.INVALID_PARAMETERS,
          message: `Parameter validation failed for species "${vSpecies}".`,
          stepId: "ANIMAL_STATUS-06",
          executionId: traceContext!.executionId,
          terminated: true,
          diagnosticContext: { issues },
        },
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.INVALID_PARAMETERS,
      message: `Parameter validation failed for species "${vSpecies}".`,
      species: vSpecies,
      parameterDetails: { issues },
    });
  }

  const validatedParams = paramResult.data as Record<string, unknown>;

  // -------------------------------------------------------------------------
  // Step 6: Delegate to species resolver
  // -------------------------------------------------------------------------
  let statusId: string;
  let metadata: Record<string, unknown> | undefined;
  try {
    const resolution = resolver.resolveStatusId(validatedParams, traceContext);
    statusId = resolution.statusId;
    metadata = resolution.metadata;
  } catch (error) {
    if (error instanceof AnimalStatusError) {
      if (enabled) {
        traceContext!.collector.add({
          eventId: crypto.randomUUID(),
          traceId: traceContext!.traceId,
          executionId: traceContext!.executionId,
          parentExecutionId: traceContext!.parentExecutionId,
          stepId: "ANIMAL_STATUS-06",
          sequence: traceContext!.collector.getEventCount(),
          timestamp: new Date().toISOString(),
          category: "step",
          type: "step.failed",
          status: "failed",
          data: {
            stepId: "ANIMAL_STATUS-06",
            species: vSpecies,
            errorCode: error.code,
            errorMessage: error.message,
            field: error.field,
            parameterDetails: error.parameterDetails,
          },
          error: {
            category: "calculation",
            code: error.code,
            message: error.message,
            stepId: "ANIMAL_STATUS-06",
            executionId: traceContext!.executionId,
            terminated: true,
            field: error.field,
            parameterDetails: error.parameterDetails,
          },
        });
      }
      return buildError({
        code: error.code,
        message: error.message,
        species: error.species ?? vSpecies,
        field: error.field,
        parameterDetails: error.parameterDetails,
      });
    }
    if (enabled) {
      traceContext!.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext!.traceId,
        executionId: traceContext!.executionId,
        parentExecutionId: traceContext!.parentExecutionId,
        stepId: "ANIMAL_STATUS-06",
        sequence: traceContext!.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-06",
          species: vSpecies,
          error: String(error),
        },
        error: {
          category: "calculation",
          code: AnimalStatusErrorCode.RESOLVER_ERROR,
          message: `Species resolver for "${vSpecies}" threw an error: ${String(error)}`,
          stepId: "ANIMAL_STATUS-06",
          executionId: traceContext!.executionId,
          terminated: true,
        },
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.RESOLVER_ERROR,
      message: `Species resolver for "${vSpecies}" threw an error: ${String(error)}`,
      species: vSpecies,
    });
  }

  if (enabled) {
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "ANIMAL_STATUS-06",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-06",
        output: { statusId, metadata },
      },
    });

    recordProvenanceValue({
      context: traceContext!,
      valueId: "as:result:statusId",
      actualValue: statusId,
      type: "string",
      key: "statusId",
      provenance: derivedProvenance({
        sourceName: `species resolver:${vSpecies}`,
        producingStepId: "ANIMAL_STATUS-06",
        field: "statusId",
        species: vSpecies,
      }),
      producingStepId: "ANIMAL_STATUS-06",
      consumingStepIds: ["ANIMAL_STATUS-07"],
    });

    // Step 6: Verify status and return result
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "ANIMAL_STATUS-07",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-07",
        title: "Verify status and return result",
        input: { statusId, hasDefinitions: !!definitions },
      },
    });
  }

  // -------------------------------------------------------------------------
  // Step 7: Verify calculated status ID exists in authoritative definitions
  // -------------------------------------------------------------------------
  if (!(statusId in definitions)) {
    if (enabled) {
      traceContext!.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext!.traceId,
        executionId: traceContext!.executionId,
        parentExecutionId: traceContext!.parentExecutionId,
        stepId: "ANIMAL_STATUS-07",
        sequence: traceContext!.collector.getEventCount(),
        timestamp: new Date().toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-07",
          statusId,
          availableStatusIds: Object.keys(definitions),
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message: `Calculated status "${statusId}" is not present in authoritative definitions for species "${vSpecies}".`,
          stepId: "ANIMAL_STATUS-07",
          executionId: traceContext!.executionId,
          terminated: true,
          parameterDetails: { calculatedStatusId: statusId },
        },
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
      message: `Calculated status "${statusId}" is not present in authoritative definitions for species "${vSpecies}".`,
      species: vSpecies,
      field: "statusId",
      parameterDetails: { calculatedStatusId: statusId },
    });
  }

  // -------------------------------------------------------------------------
  // Step 8: Return standardized success result
  // -------------------------------------------------------------------------
  const result = buildSuccess({
    species: vSpecies,
    statusId,
    statusDefinition: definitions[statusId],
    parametersUsed: validatedParams,
    metadata,
  });

  if (enabled) {
    traceContext!.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext!.traceId,
      executionId: traceContext!.executionId,
      parentExecutionId: traceContext!.parentExecutionId,
      stepId: "ANIMAL_STATUS-07",
      sequence: traceContext!.collector.getEventCount(),
      timestamp: new Date().toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-07",
        output: {
          success: true,
          species: vSpecies,
          statusId,
        },
      },
    });

    recordProvenanceValue({
      context: traceContext!,
      valueId: "as:output:result",
      actualValue: result,
      type: "object",
      key: "result",
      provenance: derivedProvenance({
        sourceName: "resolveAnimalStatus engine",
        producingStepId: "ANIMAL_STATUS-07",
        field: "result",
        species: vSpecies,
        status: statusId,
      }),
      producingStepId: "ANIMAL_STATUS-07",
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
        workflowId: "ANIMAL_STATUS",
        output: { success: true, species: vSpecies, statusId },
      },
    });
  }

  return result;
}

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

function buildSuccess(data: {
  readonly species: string;
  readonly statusId: string;
  readonly statusDefinition: unknown;
  readonly parametersUsed: Record<string, unknown>;
  readonly metadata?: Record<string, unknown>;
}): AnimalStatusResultSuccess {
  return {
    success: true,
    species: data.species,
    statusId: data.statusId,
    statusDefinition: data.statusDefinition,
    parametersUsed: data.parametersUsed,
    ...(data.metadata ? { metadata: data.metadata } : {}),
  };
}

function buildError(data: {
  readonly code: AnimalStatusErrorCode;
  readonly message: string;
  readonly species?: string;
  readonly field?: string;
  readonly parameterDetails?: Record<string, unknown>;
}): AnimalStatusResultError {
  return {
    success: false,
    code: data.code,
    message: data.message,
    ...(data.species ? { species: data.species } : {}),
    ...(data.field ? { field: data.field } : {}),
    ...(data.parameterDetails
      ? { parameterDetails: data.parameterDetails }
      : {}),
  };
}
