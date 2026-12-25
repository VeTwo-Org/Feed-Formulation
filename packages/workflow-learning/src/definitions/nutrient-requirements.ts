//==========================================================================================//
//  Workflow Definition — Nutrient Requirements                                             //
//  Canonical definition of the end-to-end nutrient requirements resolution workflow.       //
//  Implemented by: resolveNutrientRequirements() in packages/core/calc/requirements/workflow.ts //
//  Canonical home: @vetwo/feed-workflow-learning                                           //
//==========================================================================================//

import type { WorkflowDefinition } from "../schema";

export const NUTRIENT_REQUIREMENTS_WORKFLOW: WorkflowDefinition = {
  workflowId: "NUTRIENT_REQUIREMENTS",
  name: "Nutrient Requirements Resolution",
  description:
    "Resolve nutritional requirements for an animal through a three-stage " +
    "workflow: Animal Status Resolver → Nutrient Requirement Resolver → " +
    "Result Construction. Returns a discriminated union with stage " +
    "information for error propagation.",
  domain: "nutrient-requirements",
  version: "1.0.0",
  supportedSpecies: [
    "horse",
    "dairy",
    "beef",
    "goat",
    "sheep",
    "rabbit",
    "poultry",
  ],
  status: "verified",
  entryPoints: ["NUTRIENT_REQUIREMENTS-01"],
  exitPoints: ["NUTRIENT_REQUIREMENTS-03"],
  relatedWorkflows: ["ANIMAL_STATUS"],
  documentationMetadata: {
    phase: "W2",
    reportPath: "docs/nutrients/phase-04-end-to-end-integration.md",
  },
  steps: [
    {
      stepId: "NUTRIENT_REQUIREMENTS-01",
      order: 1,
      title: "Animal Status Resolution",
      description:
        "Validate animal input and resolve the species-specific status using " +
        "the registered species resolver. If this stage fails, the nutrient " +
        "requirements stage is not called.",
      operationType: "orchestration",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/requirements/workflow.ts",
        filePath: "packages/core/calc/requirements/workflow.ts",
        exportedName: "resolveNutrientRequirements",
        verified: true,
      },
      inputs: [
        {
          inputId: "animal-input",
          name: "Animal Status Input",
          description:
            "AnimalStatusInput (species, season, weightKg, plus species-specific params).",
          dataType: "AnimalStatusInput",
          unit: undefined,
          required: true,
          source: "caller",
          validation: "Validated by resolveAnimalStatus shared input schema",
        },
        {
          inputId: "provider",
          name: "Requirements Provider",
          description:
            "Optional custom RequirementsProvider (defaults to built-in provider with all seven species).",
          dataType: "RequirementsProvider | undefined",
          unit: undefined,
          required: false,
          source: "caller",
          validation: "Must implement RequirementsProvider interface",
        },
      ],
      outputs: [
        {
          outputId: "animal-status-result",
          name: "Animal Status Result",
          description:
            "Resolved species, status ID, and parameters from the Animal Status resolver.",
          dataType: "AnimalStatusResultSuccess",
          unit: undefined,
          origin: "resolved",
          consumerStepId: "NUTRIENT_REQUIREMENTS-02",
        },
      ],
      dataSources: [
        {
          category: "canonical",
          sourceName: "speciesResolverRegistry",
          sourcePath: "packages/core/calc/animal-status/registry.ts",
          provider: "SpeciesResolverRegistry",
          description:
            "Registry of species resolvers; only Horse ships a built-in resolver.",
        },
        {
          category: "canonical",
          sourceName: "Horse status definitions",
          sourcePath: "packages/core/calc/animal-status/horse/definitions.ts",
          provider: "loadHorseStatusDefinitions",
          description:
            "Authoritative Horse status definitions used by the Horse resolver.",
        },
      ],
      formulas: [],
      validationRules: [
        "Animal input must pass shared schema validation",
        "Species must have a registered resolver",
        "Minimum formulation age (4 months) must be met",
        "All required species parameters must be present",
      ],
      preconditions: [],
      successTransitions: ["NUTRIENT_REQUIREMENTS-02"],
      failureTransitions: [],
      relatedSteps: [],
      educationalExplanation:
        "Stage 1 of the workflow. Delegates to resolveAnimalStatus(). If this " +
        "stage fails, the workflow returns with stage 'animalStatus' and does " +
        "not proceed to nutrient lookup.",
    },
    {
      stepId: "NUTRIENT_REQUIREMENTS-02",
      order: 2,
      title: "Nutrient Requirements Lookup",
      description:
        "Look up nutrient requirements for the resolved species, status, and " +
        "weight using the RequirementsProvider. Normalizes CP to kg and DE " +
        "to Mcal/kg where applicable. Preserves original source values.",
      operationType: "lookup",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/requirements/resolver.ts",
        filePath: "packages/core/calc/requirements/resolver.ts",
        exportedName: "nutrientRequirement",
        verified: true,
      },
      inputs: [
        {
          inputId: "species",
          name: "Species Identifier",
          description: "Resolved species from Animal Status result.",
          dataType: "string",
          unit: undefined,
          required: true,
          source: "previous-step",
          validation: "Must be a registered species",
        },
        {
          inputId: "status",
          name: "Status Identifier",
          description: "Resolved status ID from Animal Status result.",
          dataType: "string",
          unit: undefined,
          required: true,
          source: "previous-step",
          validation: "Must exist for the species at the given weight",
        },
        {
          inputId: "weightKg",
          name: "Animal Weight",
          description:
            "Animal weight in kilograms (ignored for weightless species like rabbit).",
          dataType: "number",
          unit: "kg",
          required: true,
          source: "caller",
          validation: "Must be finite and > 0 for weight-based species",
        },
      ],
      outputs: [
        {
          outputId: "requirements",
          name: "Nutrient Requirements",
          description:
            "Map of nutrient key to NutrientRequirementEntry with normalized units.",
          dataType: "ReadonlyMap<string, NutrientRequirementEntry>",
          unit: undefined,
          origin: "looked-up",
          consumerStepId: "NUTRIENT_REQUIREMENTS-03",
        },
        {
          outputId: "source",
          name: "Source Metadata",
          description:
            "Source format, species, weight key, file, and data version.",
          dataType: "RequirementsSource",
          unit: undefined,
          origin: "looked-up",
          consumerStepId: "NUTRIENT_REQUIREMENTS-03",
        },
        {
          outputId: "warnings",
          name: "Warnings",
          description: "Non-blocking warnings (e.g. no nutrients found).",
          dataType: "ReadonlyArray<string>",
          unit: undefined,
          origin: "generated",
          consumerStepId: "NUTRIENT_REQUIREMENTS-03",
        },
      ],
      dataSources: [
        {
          category: "canonical",
          sourceName: "@vetwo/feed-data-horse",
          sourcePath: "packages/feed-data-horse/src/requirements.ts",
          provider: "RequirementsProvider.register",
          datasetId: "requirements",
          species: "horse",
          description:
            "Canonical Horse nutrient requirements from generated package.",
        },
        {
          category: "canonical",
          sourceName: "@vetwo/feed-data-dairy",
          sourcePath: "packages/feed-data-dairy/src/requirements.ts",
          provider: "RequirementsProvider.register",
          datasetId: "requirements",
          species: "dairy",
          description:
            "Canonical Dairy nutrient requirements from generated package.",
        },
        {
          category: "canonical",
          sourceName: "@vetwo/feed-data-beef",
          sourcePath: "packages/feed-data-beef/src/requirements.ts",
          provider: "RequirementsProvider.register",
          datasetId: "requirements",
          species: "beef",
          description:
            "Canonical Beef nutrient requirements from generated package.",
        },
        {
          category: "canonical",
          sourceName: "@vetwo/feed-data-goat",
          sourcePath: "packages/feed-data-goat/src/requirements.ts",
          provider: "RequirementsProvider.register",
          datasetId: "requirements",
          species: "goat",
          description:
            "Canonical Goat nutrient requirements from generated package.",
        },
        {
          category: "canonical",
          sourceName: "@vetwo/feed-data-sheep",
          sourcePath: "packages/feed-data-sheep/src/requirements.ts",
          provider: "RequirementsProvider.register",
          datasetId: "requirements",
          species: "sheep",
          description:
            "Canonical Sheep nutrient requirements from generated package.",
        },
        {
          category: "canonical",
          sourceName: "@vetwo/feed-data-rabbit",
          sourcePath: "packages/feed-data-rabbit/src/requirements.ts",
          provider: "RequirementsProvider.register",
          datasetId: "requirements",
          species: "rabbit",
          description:
            "Canonical Rabbit nutrient requirements from generated package (weightless).",
        },
        {
          category: "canonical",
          sourceName: "@vetwo/feed-data-poultry",
          sourcePath: "packages/feed-data-poultry/src/requirements.ts",
          provider: "RequirementsProvider.register",
          datasetId: "requirements",
          species: "poultry",
          description:
            "Canonical Poultry nutrient requirements from generated package (empty).",
        },
      ],
      formulas: [],
      validationRules: [
        "Species must be registered in the provider",
        "Status must exist for the species at the given weight",
        "Weight must be valid for weight-based species",
        "Unit must be supported by @vetwo/units",
        "Nutritional basis must be valid (Rabbit DE Kcal is rejected)",
      ],
      preconditions: ["NUTRIENT_REQUIREMENTS-01 succeeded"],
      successTransitions: ["NUTRIENT_REQUIREMENTS-03"],
      failureTransitions: [],
      relatedSteps: [],
    },
    {
      stepId: "NUTRIENT_REQUIREMENTS-03",
      order: 3,
      title: "Result Construction",
      description:
        "Construct the combined success result with stage 'complete', or " +
        "return a structured error with the failing stage (" +
        "'animalStatus' or 'nutrientRequirements').",
      operationType: "orchestration",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/requirements/workflow.ts",
        filePath: "packages/core/calc/requirements/workflow.ts",
        exportedName: "resolveNutrientRequirements",
        verified: true,
      },
      inputs: [
        {
          inputId: "animal-status-result",
          name: "Animal Status Result",
          description: "Output from NUTRIENT_REQUIREMENTS-01.",
          dataType: "AnimalStatusResultSuccess",
          unit: undefined,
          required: true,
          source: "previous-step",
          validation: "Must be a success result",
        },
        {
          inputId: "requirements",
          name: "Nutrient Requirements",
          description: "Output from NUTRIENT_REQUIREMENTS-02.",
          dataType: "ReadonlyMap<string, NutrientRequirementEntry>",
          unit: undefined,
          required: true,
          source: "previous-step",
          validation: "Must contain entries for the lookup",
        },
      ],
      outputs: [
        {
          outputId: "workflow-result",
          name: "Workflow Result",
          description:
            "ResolveNutrientRequirementsOutput (success or error with stage info).",
          dataType: "ResolveNutrientRequirementsOutput",
          unit: undefined,
          origin: "constructed",
          consumerStepId: undefined,
        },
      ],
      dataSources: [],
      formulas: [],
      validationRules: [
        "If Animal Status failed, return error with stage 'animalStatus'",
        "If Nutrient Requirements lookup failed, return error with stage 'nutrientRequirements'",
        "If both succeeded, return success with stage 'complete'",
      ],
      preconditions: ["NUTRIENT_REQUIREMENTS-02 succeeded"],
      successTransitions: [],
      failureTransitions: [],
      relatedSteps: [],
      educationalExplanation:
        "Terminal step. Returns a discriminated union. The stage field tells " +
        "callers which stage of the workflow produced the result or error.",
    },
  ],
};
