//==========================================================================================//
//  Educational Explanation Metadata — Nutrient Requirements                                  //
//  Human-authored educational explanations linked to the NUTRIENT_REQUIREMENTS             //
//  canonical definition. Separate from canonical W2 definitions; references stable          //
//  workflow and step IDs.                                                                  //
//==========================================================================================//

import type { EducationalWorkflow } from "./schema";

export const NUTRIENT_REQUIREMENTS_EDUCATIONAL: EducationalWorkflow = {
  workflowId: "NUTRIENT_REQUIREMENTS",
  title: "Nutrient Requirements Resolution",
  domain: "nutrient-requirements",
  introduction:
    "The Nutrient Requirements Resolution workflow determines an animal's " +
    "nutritional requirements. It resolves the animal's status (via the Animal " +
    "Status workflow), looks up nutrient requirements for the species, status, " +
    "and weight, and returns a combined result. The workflow supports all seven " +
    "project species: horse, dairy, beef, goat, sheep, rabbit, and poultry.",
  learningObjectives: [
    "Explain how nutrient requirements are resolved for different species.",
    "Describe the relationship between Animal Status and Nutrient Requirements workflows.",
    "Understand how CP (crude protein) is normalized to kg and DE (digestible energy) to Mcal/kg.",
    "Describe how requirements data is retrieved and structured.",
    "Understand what happens when data is missing or incompatible.",
  ],
  prerequisites: [
    "Understanding of animal nutritional requirements (protein, energy).",
    "Familiarity with units: kg, Mcal, %, and unit conversion.",
    "Understanding of the Animal Status Resolution workflow output.",
  ],
  overview:
    "The workflow has three steps: (1) Animal Status Resolution — delegates to " +
    "resolveAnimalStatus() to get the resolved status, (2) Nutrient Requirements " +
    "Lookup — looks up requirements for the species, status, and weight using " +
    "the RequirementsProvider, normalizing CP to kg and DE to Mcal/kg where " +
    "applicable, and (3) Result Construction — constructs the combined result " +
    "or returns a structured error with the failing stage.",
  diagramReference: "docs/diagrams/NUTRIENT_REQUIREMENTS.svg",
  steps: [
    {
      stepId: "NUTRIENT_REQUIREMENTS-01",
      stepNumber: 1,
      title: "Animal Status Resolution",
      learningObjective:
        "Understand how animal status resolution fits into the nutrient requirements workflow.",
      purpose:
        "Validate animal input and resolve the species-specific status using " +
        "the registered species resolver. If this stage fails, the nutrient " +
        "requirements stage is not called.",
      whyNecessary:
        "Nutrient requirements are species- and status-specific. The workflow " +
        "must resolve the animal's status before it can look up the correct " +
        "requirements data.",
      inputs: [
        {
          inputId: "animal-input",
          name: "Animal Status Input",
          meaning:
            "AnimalStatusInput (species, season, weightKg, plus species-specific params).",
          expectedType: "AnimalStatusInput",
          required: true,
          source: "user",
          validation: "Validated by resolveAnimalStatus shared input schema",
          usage:
            "Passed to resolveAnimalStatus() to resolve the animal's status.",
        },
        {
          inputId: "provider",
          name: "Requirements Provider",
          meaning:
            "Optional custom RequirementsProvider (defaults to built-in provider with all seven species).",
          expectedType: "RequirementsProvider | undefined",
          required: false,
          source: "user",
          validation: "Must implement RequirementsProvider interface",
          usage: "Used to look up nutrient requirements in step 02.",
        },
      ],
      inputOrigins: [
        "animal-input: provided directly by the caller.",
        "provider: optional caller input; defaults to built-in provider.",
      ],
      logicalExplanation:
        "The workflow delegates to resolveAnimalStatus() from the Animal Status " +
        "workflow. If animal status resolution fails (e.g. invalid input, " +
        "unregistered species, age below 4 months), the nutrient requirements " +
        "stage is not called and the error is propagated. If successful, " +
        "the resolved status ID and species are used for the requirements lookup.",
      dataSource: {
        category: "canonical",
        sourceName: "Animal Status Resolution (ANIMAL_STATUS workflow)",
        sourcePath: "packages/core/calc/animal-status/engine.ts",
        fields: ["species", "statusId"],
        description:
          "Species-agnostic status resolution pipeline. The provider is resolveAnimalStatus.",
      },
      retrievalExplanation:
        "resolveAnimalStatus() is called with the animal input. " +
        "It returns a resolved status ID (e.g. 'adult_average' for horse) " +
        "which is used as a lookup key in the next step.",
      validationRules: [
        "Animal input must be valid (validated by resolveAnimalStatus).",
        "Species must have a registered resolver.",
      ],
      failureConditions: [
        "Animal status resolution fails → error propagated, nutrient requirements not called.",
      ],
      commonMistakes: [
        "Assuming nutrient requirements can be looked up without resolving status first.",
        "Expecting all species to have the same status logic.",
      ],
      outputInterpretation:
        "The animal status result contains the resolved status ID, species, " +
        "and other context needed for the requirements lookup.",
      relationshipWithNextStep:
        "The resolved status and species are passed to NUTRIENT_REQUIREMENTS-02 " +
        "for nutrient requirements lookup.",
      completeness: "complete",
      missingFields: [],
    },
    {
      stepId: "NUTRIENT_REQUIREMENTS-02",
      stepNumber: 2,
      title: "Nutrient Requirements Lookup",
      learningObjective:
        "Understand how nutrient requirements are retrieved, normalized, and structured for each species.",
      purpose:
        "Look up nutrient requirements for the resolved species, status, and " +
        "weight using the RequirementsProvider. Normalizes CP to kg and DE " +
        "to Mcal/kg where applicable. Preserves original source values.",
      whyNecessary:
        "Different species store nutrient requirements in different units and " +
        "formats. The lookup must normalize to a canonical contract so that " +
        "downstream consumers can compare requirements across species.",
      inputs: [
        {
          inputId: "species",
          name: "Species Identifier",
          meaning: "Species string from the resolved animal status.",
          expectedType: "string",
          required: true,
          source: "previous-step",
          validation: "Must match a registered species",
          usage: "Used to select the correct species requirements dataset.",
        },
        {
          inputId: "status",
          name: "Status Identifier",
          meaning: "Resolved status ID from step 01.",
          expectedType: "string",
          required: true,
          source: "previous-step",
          validation: "Must exist in species requirements data",
          usage: "Used to select the correct status-specific requirements.",
        },
        {
          inputId: "weightKg",
          name: "Animal Weight",
          meaning: "Animal weight in kilograms.",
          expectedType: "number",
          unit: "kg",
          required: true,
          source: "user",
          validation: "Finite and > 0",
          usage: "Used for weight-dependent requirements (e.g. DE per kg).",
        },
      ],
      inputOrigins: [
        "species: output from NUTRIENT_REQUIREMENTS-01.",
        "status: output from NUTRIENT_REQUIREMENTS-01.",
        "weightKg: original caller input.",
      ],
      logicalExplanation:
        "The workflow calls the RequirementsProvider to look up nutrient " +
        "requirements for the species, status, and weight. The provider " +
        "returns raw requirements data which is then normalized: CP is " +
        "reported in kg, Horse DE is converted from Mcal/day to Mcal/kg " +
        "using the actual animal weight, and original source values/units " +
        "remain attached to each entry. Weightless species (rabbit) use " +
        "status-only lookup. Some species/data combinations may be empty " +
        "or unsupported (e.g. sheep dm_percent '% Body Weight' is unsupported, " +
        "Beef/Goat cp/de absent, Poultry requirements empty).",
      dataSource: {
        category: "canonical",
        sourceName: "@vetwo/feed-data-* packages",
        sourcePath: "packages/feed-data-*/requirements.json",
        fields: ["species", "statusId", "weightKg"],
        description:
          "JSON and TypeScript sources normalize to a canonical contract for all seven species. The provider is RequirementsProvider.",
      },
      retrievalExplanation:
        "The provider looks up requirements by species, status, and weight key. " +
        "For example, horse requirements use exact weight keys from the " +
        "canonical dataset. Retrieved values are normalized: CP → kg, Horse " +
        "DE → Mcal/kg (from Mcal/day using actual weight). Original values " +
        "and units are preserved alongside normalized values.",
      validationRules: [
        "Species must have requirements data.",
        "Status must exist in species requirements.",
        "Weight must be finite and > 0.",
      ],
      failureConditions: [
        "Species/Status not found → lookup error.",
        "Unsupported unit (e.g. sheep dm_percent '% Body Weight') → blocked lookup.",
      ],
      commonMistakes: [
        "Assuming all species have complete requirements data.",
        "Expecting interpolated values between weight keys — exact keys only.",
        "Assuming rabbit requirements use weight — rabbit is weightless (status-only lookup).",
      ],
      outputInterpretation:
        "The nutrient requirements are returned as a structured set of entries, " +
        "each with normalized values (CP in kg, Horse DE in Mcal/kg) and " +
        "original source values/units preserved.",
      relationshipWithNextStep:
        "The nutrient requirements are passed to NUTRIENT_REQUIREMENTS-03 " +
        "for result construction.",
      completeness: "complete",
      missingFields: [],
    },
    {
      stepId: "NUTRIENT_REQUIREMENTS-03",
      stepNumber: 3,
      title: "Result Construction",
      learningObjective:
        "Understand how the final nutrient requirements result is constructed and how errors are represented.",
      purpose:
        "Construct the combined success result with stage 'complete', or " +
        "return a structured error with the failing stage ('animalStatus' or " +
        "'nutrientRequirements').",
      whyNecessary:
        "The caller needs to know whether the complete workflow succeeded " +
        "and, if not, which stage failed. The discriminated union result " +
        "provides stage information for error propagation.",
      inputs: [
        {
          inputId: "animal-status-result",
          name: "Animal Status Result",
          meaning: "Output from NUTRIENT_REQUIREMENTS-01.",
          expectedType: "AnimalStatusResult",
          required: true,
          source: "previous-step",
          validation: "Valid status result",
          usage: "If failed, returned as-is with stage 'animalStatus'.",
        },
        {
          inputId: "nutrient-requirements",
          name: "Nutrient Requirements",
          meaning: "Output from NUTRIENT_REQUIREMENTS-02.",
          expectedType: "NutrientRequirementsResult",
          required: true,
          source: "previous-step",
          validation: "Valid requirements",
          usage: "Included in the success result with stage 'complete'.",
        },
      ],
      inputOrigins: [
        "animal-status-result: output from NUTRIENT_REQUIREMENTS-01.",
        "nutrient-requirements: output from NUTRIENT_REQUIREMENTS-02.",
      ],
      logicalExplanation:
        "The workflow constructs a discriminated union result. If step 01 " +
        "failed, the error is returned with stage 'animalStatus'. If step 02 " +
        "failed, the error is returned with stage 'nutrientRequirements'. " +
        "If both succeeded, a success result with stage 'complete' is returned " +
        "containing the nutrient requirements.",
      validationRules: [
        "Result is a discriminated union with stage information.",
        "Error propagation preserves original error codes.",
      ],
      failureConditions: [
        "Step 01 failed → error with stage 'animalStatus'.",
        "Step 02 failed → error with stage 'nutrientRequirements'.",
      ],
      commonMistakes: [
        "Assuming the result is always success — stage field indicates success or failure.",
        "Expecting a flat structure — the result is a discriminated union.",
      ],
      outputInterpretation:
        "The final result tells the caller whether nutrient requirements were " +
        "successfully resolved and, if so, provides the normalized requirements " +
        "data. If failed, the stage field identifies which step failed.",
      relationshipWithNextStep:
        "Terminal step — result is returned to the caller.",
      completeness: "complete",
      missingFields: [],
    },
  ],
  summary:
    "The Nutrient Requirements Resolution workflow resolves animal status, " +
    "looks up nutrient requirements for the species/status/weight, normalizes " +
    "units (CP to kg, Horse DE to Mcal/kg), and returns a combined result " +
    "with stage information for error propagation. Supports all seven species.",
  glossary: [
    {
      term: "CP",
      definition: "Crude Protein — a measure of protein content in feed.",
    },
    {
      term: "DE",
      definition:
        "Digestible Energy — the energy available to the animal after digestion.",
    },
    {
      term: "RequirementsProvider",
      definition:
        "Interface for looking up nutrient requirements by species, status, and weight.",
    },
    {
      term: "Discriminated Union",
      definition:
        "A result type that is either success or failure, distinguished by a 'stage' field.",
    },
  ],
  relatedWorkflows: ["ANIMAL_STATUS"],
  references: [
    "packages/core/calc/requirements/workflow.ts — resolveNutrientRequirements implementation.",
    "packages/feed-data-*/requirements.json — Canonical requirements data for all seven species.",
  ],
  completeness: "complete",
  missingFields: [],
};
