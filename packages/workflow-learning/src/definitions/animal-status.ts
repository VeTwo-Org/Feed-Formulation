//==========================================================================================//
//  Workflow Definition — Animal Status                                                     //
//  Canonical definition of the species-agnostic Animal Status resolution pipeline.         //
//  Implemented by: resolveAnimalStatus() in packages/core/calc/animal-status/engine.ts     //
//  Canonical home: @vetwo/feed-workflow-learning                                           //
//==========================================================================================//

import type { WorkflowDefinition } from "../schema";

export const ANIMAL_STATUS_WORKFLOW: WorkflowDefinition = {
  workflowId: "ANIMAL_STATUS",
  name: "Animal Status Resolution",
  description:
    "Resolve a standardized feed-formulation status for an animal through a " +
    "species-agnostic pipeline: validate generic input, resolve species, " +
    "enforce minimum formulation age, delegate to species resolver, verify " +
    "status against authoritative definitions, and return standardized output.",
  domain: "animal-status",
  version: "1.0.0",
  supportedSpecies: ["horse"],
  status: "verified",
  entryPoints: ["ANIMAL_STATUS-01"],
  exitPoints: ["ANIMAL_STATUS-07"],
  relatedWorkflows: ["NUTRIENT_REQUIREMENTS"],
  documentationMetadata: {
    phase: "W2",
    reportPath: "docs/workflows/animal-status-architecture.md",
  },
  steps: [
    {
      stepId: "ANIMAL_STATUS-01",
      order: 1,
      title: "Validate generic input structure",
      description:
        "Validate the incoming AnimalStatusInput against the shared Zod " +
        "schema (species, season, weightKg). Reject malformed input with " +
        "INVALID_PARAMETERS.",
      operationType: "validation",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/animal-status/engine.ts",
        filePath: "packages/core/calc/animal-status/engine.ts",
        exportedName: "resolveAnimalStatus",
        verified: true,
      },
      inputs: [
        {
          inputId: "animal-input",
          name: "Animal Status Input",
          description:
            "Raw animal input (species, season, weightKg, plus species-specific params).",
          dataType: "AnimalStatusInput",
          unit: undefined,
          required: true,
          source: "caller",
          validation: "SharedInputSchema (Zod)",
        },
      ],
      outputs: [
        {
          outputId: "validated-input",
          name: "Validated Animal Input",
          description: "Input that passed generic schema validation.",
          dataType: "AnimalStatusInput",
          unit: undefined,
          origin: "validated",
          consumerStepId: "ANIMAL_STATUS-02",
        },
      ],
      dataSources: [],
      formulas: [],
      validationRules: [
        "species must be a non-empty string",
        "season must be 'summer' or 'winter'",
        "weightKg must be a finite number greater than zero",
      ],
      preconditions: [],
      successTransitions: ["ANIMAL_STATUS-02"],
      failureTransitions: [],
      relatedSteps: [],
      educationalExplanation:
        "This is the entry point of the Animal Status workflow. All input " +
        "validation is species-agnostic and performed before any species " +
        "specific logic runs.",
    },
    {
      stepId: "ANIMAL_STATUS-02",
      order: 2,
      title: "Validate six-field contract fields",
      description:
        "When the six-field user contract is used (age, sex, working are " +
        "present), validate age as non-negative finite number, sex as " +
        "'male' or 'female', and working as boolean.",
      operationType: "validation",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/animal-status/engine.ts",
        filePath: "packages/core/calc/animal-status/engine.ts",
        exportedName: "resolveAnimalStatus",
        verified: true,
      },
      inputs: [
        {
          inputId: "validated-input",
          name: "Validated Animal Input",
          description: "Output from ANIMAL_STATUS-01.",
          dataType: "AnimalStatusInput",
          unit: undefined,
          required: true,
          source: "previous-step",
          validation: "Six-field contract validation",
        },
      ],
      outputs: [
        {
          outputId: "species-params",
          name: "Species Parameters",
          description:
            "Extracted species-specific parameters (age, sex, working, etc.).",
          dataType: "Record<string, unknown>",
          unit: undefined,
          origin: "extracted",
          consumerStepId: "ANIMAL_STATUS-04",
        },
      ],
      dataSources: [],
      formulas: [],
      validationRules: [
        "age must be non-negative finite number when present",
        "sex must be 'male' or 'female' when present",
        "working must be boolean when present",
      ],
      preconditions: ["ANIMAL_STATUS-01 succeeded"],
      successTransitions: ["ANIMAL_STATUS-03"],
      failureTransitions: [],
      relatedSteps: [],
    },
    {
      stepId: "ANIMAL_STATUS-03",
      order: 3,
      title: "Lookup species registration",
      description:
        "Look up the species resolver in the SpeciesResolverRegistry. " +
        "Reject with UNREGISTERED_SPECIES if no resolver is registered.",
      operationType: "lookup",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/animal-status/registry.ts",
        filePath: "packages/core/calc/animal-status/registry.ts",
        exportedName: "speciesResolverRegistry",
        verified: true,
      },
      inputs: [
        {
          inputId: "species",
          name: "Species Identifier",
          description: "Species string from validated input.",
          dataType: "string",
          unit: undefined,
          required: true,
          source: "validated-input",
          validation: "Must match a registered species",
        },
      ],
      outputs: [
        {
          outputId: "resolver",
          name: "Species Resolver",
          description: "Registered SpeciesResolverConfig for the species.",
          dataType: "SpeciesResolverConfig",
          unit: undefined,
          origin: "looked-up",
          consumerStepId: "ANIMAL_STATUS-04",
        },
      ],
      dataSources: [
        {
          category: "canonical",
          sourceName: "speciesResolverRegistry",
          sourcePath: "packages/core/calc/animal-status/registry.ts",
          provider: "SpeciesResolverRegistry",
          description:
            "Registry of species resolvers; Horse is registered explicitly via registerHorseResolver().",
        },
      ],
      formulas: [],
      validationRules: ["Species must have a registered resolver"],
      preconditions: ["ANIMAL_STATUS-02 succeeded"],
      successTransitions: ["ANIMAL_STATUS-04"],
      failureTransitions: [],
      relatedSteps: [],
    },
    {
      stepId: "ANIMAL_STATUS-04",
      order: 4,
      title: "Enforce minimum formulation age",
      description:
        "Reject animals younger than 4 months (AGE_BELOW_FORMULATION_MINIMUM) " +
        "before any species-specific resolver hook runs. Age is never rounded.",
      operationType: "validation",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/animal-status/engine.ts",
        filePath: "packages/core/calc/animal-status/engine.ts",
        exportedName: "resolveAnimalStatus",
        verified: true,
      },
      inputs: [
        {
          inputId: "ageInMonths",
          name: "Age in Months",
          description: "Animal age extracted from species parameters.",
          dataType: "number | undefined",
          unit: "months",
          required: false,
          source: "species-params",
          validation: "Must be >= 4 if present and numeric",
        },
      ],
      outputs: [
        {
          outputId: "age-cleared",
          name: "Age Clearance",
          description:
            "Confirmation that the animal meets the minimum formulation age.",
          dataType: "boolean",
          unit: undefined,
          origin: "validated",
          consumerStepId: "ANIMAL_STATUS-05",
        },
      ],
      dataSources: [],
      formulas: [],
      validationRules: [
        "ageInMonths < 4 → reject with AGE_BELOW_FORMULATION_MINIMUM",
        "age exactly 4 → accepted",
        "Age is never rounded or modified",
      ],
      preconditions: ["ANIMAL_STATUS-03 succeeded"],
      successTransitions: ["ANIMAL_STATUS-05"],
      failureTransitions: [],
      relatedSteps: [],
    },
    {
      stepId: "ANIMAL_STATUS-05",
      order: 5,
      title: "Load authoritative definitions",
      description:
        "Load the species-specific authoritative status definitions via the " +
        "resolver's loadDefinitions() method. Reject if definitions are " +
        "missing or malformed.",
      operationType: "lookup",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/animal-status/horse/definitions.ts",
        filePath: "packages/core/calc/animal-status/horse/definitions.ts",
        exportedName: "loadHorseStatusDefinitions",
        verified: true,
      },
      inputs: [
        {
          inputId: "resolver",
          name: "Species Resolver",
          description: "Output from ANIMAL_STATUS-03.",
          dataType: "SpeciesResolverConfig",
          unit: undefined,
          required: true,
          source: "previous-step",
          validation: "Must have loadDefinitions method",
        },
      ],
      outputs: [
        {
          outputId: "definitions",
          name: "Authoritative Definitions",
          description: "Flat map of statusId → definition for the species.",
          dataType: "Record<string, unknown>",
          unit: undefined,
          origin: "looked-up",
          consumerStepId: "ANIMAL_STATUS-07",
        },
      ],
      dataSources: [
        {
          category: "canonical",
          sourceName: "Horse status definitions",
          sourcePath: "packages/core/calc/animal-status/horse/definitions.ts",
          provider: "loadHorseStatusDefinitions",
          datasetId: "HORSE_STATUS_IDS",
          description:
            "Authoritative Horse status definitions (37 status IDs).",
        },
      ],
      formulas: [],
      validationRules: [
        "Definitions must be a non-empty object",
        "Each status ID must map to a definition",
      ],
      preconditions: ["ANIMAL_STATUS-04 succeeded"],
      successTransitions: ["ANIMAL_STATUS-06"],
      failureTransitions: [],
      relatedSteps: [],
    },
    {
      stepId: "ANIMAL_STATUS-06",
      order: 6,
      title: "Delegate to species resolver",
      description:
        "Validate species-specific parameters against the resolver's Zod " +
        "schema, then call resolveStatusId() to calculate the status ID.",
      operationType: "calculation",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/animal-status/horse/resolver.ts",
        filePath: "packages/core/calc/animal-status/horse/resolver.ts",
        exportedName: "horseResolverConfig",
        methodName: "resolveStatusId",
        verified: true,
      },
      inputs: [
        {
          inputId: "species-params",
          name: "Species Parameters",
          description: "Output from ANIMAL_STATUS-02.",
          dataType: "Record<string, unknown>",
          unit: undefined,
          required: true,
          source: "previous-step",
          validation: "Must pass resolver parameterSchema",
        },
      ],
      outputs: [
        {
          outputId: "status-id",
          name: "Resolved Status ID",
          description:
            "Calculated status identifier from the species resolver.",
          dataType: "string",
          unit: undefined,
          origin: "computed",
          consumerStepId: "ANIMAL_STATUS-07",
        },
        {
          outputId: "metadata",
          name: "Resolver Metadata",
          description: "Optional metadata from the resolver.",
          dataType: "Record<string, unknown> | undefined",
          unit: undefined,
          origin: "computed",
          consumerStepId: "ANIMAL_STATUS-07",
        },
      ],
      dataSources: [],
      formulas: [],
      validationRules: [
        "All required parameters must be present",
        "Parameters must pass the resolver's Zod schema",
        "Calculated status ID must exist in authoritative definitions",
      ],
      preconditions: ["ANIMAL_STATUS-05 succeeded"],
      successTransitions: ["ANIMAL_STATUS-07"],
      failureTransitions: [],
      relatedSteps: [],
    },
    {
      stepId: "ANIMAL_STATUS-07",
      order: 7,
      title: "Verify status and return result",
      description:
        "Verify the calculated status ID exists in authoritative definitions " +
        "and return a standardized success or error result.",
      operationType: "orchestration",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/animal-status/engine.ts",
        filePath: "packages/core/calc/animal-status/engine.ts",
        exportedName: "resolveAnimalStatus",
        verified: true,
      },
      inputs: [
        {
          inputId: "status-id",
          name: "Resolved Status ID",
          description: "Output from ANIMAL_STATUS-06.",
          dataType: "string",
          unit: undefined,
          required: true,
          source: "previous-step",
          validation: "Must exist in authoritative definitions",
        },
        {
          inputId: "definitions",
          name: "Authoritative Definitions",
          description: "Output from ANIMAL_STATUS-05.",
          dataType: "Record<string, unknown>",
          unit: undefined,
          required: true,
          source: "previous-step",
          validation: "Must contain the status ID",
        },
      ],
      outputs: [
        {
          outputId: "result",
          name: "Animal Status Result",
          description: "Standardized AnimalStatusResult (success or error).",
          dataType: "AnimalStatusResult",
          unit: undefined,
          origin: "constructed",
          consumerStepId: undefined,
        },
      ],
      dataSources: [],
      formulas: [],
      validationRules: [
        "Status ID must exist in definitions (INVALID_STATUS_RESULT if not)",
        "Return AnimalStatusResultSuccess or AnimalStatusResultError",
      ],
      preconditions: ["ANIMAL_STATUS-06 succeeded"],
      successTransitions: [],
      failureTransitions: [],
      relatedSteps: [],
      educationalExplanation:
        "Terminal step. Returns a discriminated union result. Callers (e.g. " +
        "Nutrient Requirements workflow) inspect the success flag to decide " +
        "whether to proceed.",
    },
  ],
};
