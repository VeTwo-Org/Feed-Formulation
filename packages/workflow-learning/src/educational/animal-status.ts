//==========================================================================================//
//  Educational Explanation Metadata — Animal Status                                          //
//  Human-authored educational explanations linked to the ANIMAL_STATUS canonical definition.//
//  Separate from canonical W2 definitions; references stable workflow and step IDs.        //
//==========================================================================================//

import type { EducationalWorkflow } from "./schema";

export const ANIMAL_STATUS_EDUCATIONAL: EducationalWorkflow = {
  workflowId: "ANIMAL_STATUS",
  title: "Animal Status Resolution",
  domain: "animal-status",
  introduction:
    "The Animal Status Resolution workflow determines a standardized feed-formulation " +
    "status for an animal. It validates the animal's input, enforces a minimum " +
    "formulation age, looks up the species resolver, loads authoritative status " +
    "definitions, delegates to the species-specific resolver, and verifies the " +
    "result. The workflow is species-agnostic in its core pipeline but delegates " +
    "species-specific calculations to registered resolvers.",
  learningObjectives: [
    "Explain why animal status resolution is required before feed formulation.",
    "Describe the species-agnostic validation pipeline.",
    "Explain the minimum formulation age rule and its rationale.",
    "Describe how species resolvers are registered and looked up.",
    "Understand how the final standardized status result is produced.",
  ],
  prerequisites: [
    "Understanding of animal attributes: species, age, sex, weight, season.",
    "Familiarity with the concept of feed formulation status (e.g. growing, adult, senior).",
    "Basic understanding of validation pipelines and error handling.",
  ],
  overview:
    "The workflow has seven steps: (1) validate the generic input structure, " +
    "(2) validate six-field contract fields if present, (3) look up the species " +
    "resolver in the registry, (4) enforce the minimum formulation age of 4 " +
    "months, (5) load authoritative status definitions, (6) delegate to the " +
    "species resolver to calculate the status ID, and (7) verify the status and " +
    "return the result. Only Horse has a built-in resolver; other species " +
    "reject with UNREGISTERED_SPECIES.",
  diagramReference: "docs/diagrams/ANIMAL_STATUS.svg",
  steps: [
    {
      stepId: "ANIMAL_STATUS-01",
      stepNumber: 1,
      title: "Validate generic input structure",
      learningObjective:
        "Understand what input the Animal Status workflow accepts and how it is validated.",
      purpose:
        "Validate the incoming AnimalStatusInput against the shared Zod schema " +
        "(species, season, weightKg).",
      whyNecessary:
        "All downstream steps depend on well-formed input. Validating at the " +
        "entry point fails fast with INVALID_PARAMETERS instead of propagating " +
        "malformed data through the pipeline.",
      inputs: [
        {
          inputId: "animal-input",
          name: "Animal Status Input",
          meaning:
            "Raw animal data including species, season, weightKg, and species-specific parameters.",
          expectedType: "AnimalStatusInput",
          required: true,
          source: "user",
          validation:
            "SharedInputSchema (Zod): species non-empty string, season 'summer' or 'winter', weightKg finite > 0",
          usage:
            "Validated against the Zod schema; if invalid, rejected with INVALID_PARAMETERS.",
        },
      ],
      inputOrigins: ["Provided directly by the caller as a function argument."],
      logicalExplanation:
        "The workflow receives an AnimalStatusInput object and validates it " +
        "against SharedInputSchema using Zod. This schema checks that species is " +
        "a non-empty string, season is 'summer' or 'winter', and weightKg is a " +
        "finite number greater than zero. Species-specific parameters are passed " +
        "through without validation at this stage — they are validated later by " +
        "the species resolver.",
      validationRules: [
        "species must be a non-empty string",
        "season must be 'summer' or 'winter'",
        "weightKg must be a finite number greater than zero",
      ],
      failureConditions: [
        "Malformed input → INVALID_PARAMETERS error, workflow stops.",
      ],
      commonMistakes: [
        "Passing weightKg as a string instead of a number.",
        "Using an invalid season value (e.g. 'spring' instead of 'summer'/'winter').",
      ],
      relationshipWithNextStep:
        "Validated input is passed to ANIMAL_STATUS-02 for six-field contract validation.",
      completeness: "complete",
      missingFields: [],
    },
    {
      stepId: "ANIMAL_STATUS-02",
      stepNumber: 2,
      title: "Validate six-field contract fields",
      learningObjective:
        "Understand the optional six-field user contract (age, sex, working) and how it is validated.",
      purpose:
        "When the six-field user contract is used (age, sex, working are " +
        "present), validate age as a non-negative finite number, sex as " +
        "'male' or 'female', and working as boolean.",
      whyNecessary:
        "The six-field contract is an optional, simplified input format. " +
        "When used, its fields must be validated before being passed to the " +
        "species resolver to prevent invalid parameter values.",
      inputs: [
        {
          inputId: "validated-input",
          name: "Validated Animal Input",
          meaning:
            "Output from ANIMAL_STATUS-01 that passed generic schema validation.",
          expectedType: "AnimalStatusInput",
          required: true,
          source: "previous-step",
          validation: "Six-field contract validation",
          usage: "Age, sex, and working fields are validated if present.",
        },
      ],
      inputOrigins: ["Output from ANIMAL_STATUS-01."],
      logicalExplanation:
        "If the six-field contract fields (age, sex, working) are present in " +
        "the input, they are validated: age must be a non-negative finite " +
        "number, sex must be 'male' or 'female', and working must be boolean. " +
        "Missing fields are acceptable — only present fields are validated.",
      validationRules: [
        "age must be non-negative finite number when present",
        "sex must be 'male' or 'female' when present",
        "working must be boolean when present",
      ],
      failureConditions: [
        "Invalid six-field field → validation error, workflow stops.",
      ],
      commonMistakes: [
        "Assuming all six fields are required — they are optional.",
        "Passing age as a negative number.",
      ],
      relationshipWithNextStep:
        "Species-specific parameters (including age, sex, working) are passed " +
        "to ANIMAL_STATUS-03 for species resolver lookup.",
      completeness: "complete",
      missingFields: [],
    },
    {
      stepId: "ANIMAL_STATUS-03",
      stepNumber: 3,
      title: "Lookup species registration",
      learningObjective:
        "Understand how species resolvers are registered and looked up, and why unregistered species are rejected.",
      purpose:
        "Look up the species resolver in the SpeciesResolverRegistry. " +
        "Reject with UNREGISTERED_SPECIES if no resolver is registered.",
      whyNecessary:
        "Each species has its own resolver with species-specific logic. " +
        "The workflow must find the correct resolver before it can calculate " +
        "the status. Unregistered species cannot be processed.",
      inputs: [
        {
          inputId: "species",
          name: "Species Identifier",
          meaning: "Species string from the validated input.",
          expectedType: "string",
          required: true,
          source: "user",
          validation: "Must match a registered species",
          usage:
            "Used as the key to look up the species resolver in the registry.",
        },
      ],
      inputOrigins: [
        "Extracted from the validated input (output from ANIMAL_STATUS-01).",
      ],
      logicalExplanation:
        "The workflow looks up the species in the SpeciesResolverRegistry. " +
        "The registry maps species names to resolver configurations. Horse is " +
        "registered explicitly via registerHorseResolver(). If the species is " +
        "not registered, the workflow rejects with UNREGISTERED_SPECIES.",
      dataSource: {
        category: "canonical",
        sourceName: "speciesResolverRegistry",
        sourcePath: "packages/core/calc/animal-status/registry.ts",
        fields: ["species", "resolverConfig"],
        description:
          "Registry of species resolvers; Horse is registered explicitly via registerHorseResolver(). The provider is SpeciesResolverRegistry.",
      },
      retrievalExplanation:
        "The species string is used as a key into the registry. " +
        "For 'horse', the lookup returns the HorseResolverConfig with its " +
        "parameterSchema, loadDefinitions, and resolveStatusId method.",
      validationRules: ["Species must have a registered resolver"],
      failureConditions: [
        "Species not in registry → UNREGISTERED_SPECIES error.",
      ],
      commonMistakes: [
        "Assuming all species are supported — only Horse has a built-in resolver.",
        "Passing a misspelled species name.",
      ],
      relationshipWithNextStep:
        "The resolver is passed to ANIMAL_STATUS-04 (age enforcement) and " +
        "ANIMAL_STATUS-05 (load definitions).",
      completeness: "complete",
      missingFields: [],
    },
    {
      stepId: "ANIMAL_STATUS-04",
      stepNumber: 4,
      title: "Enforce minimum formulation age",
      learningObjective:
        "Understand the 4-month minimum formulation age rule and why age is never rounded.",
      purpose:
        "Reject animals younger than 4 months (AGE_BELOW_FORMULATION_MINIMUM) " +
        "before any species-specific resolver hook runs. Age is never rounded.",
      whyNecessary:
        "Feed formulation for animals below 4 months may not be scientifically " +
        "valid. The minimum age protects against formulating rations for " +
        "animals too young for the standard status categories.",
      inputs: [
        {
          inputId: "ageInMonths",
          name: "Age in Months",
          meaning: "Animal age extracted from species-specific parameters.",
          expectedType: "number | undefined",
          unit: "months",
          required: false,
          source: "previous-step",
          validation: "Must be >= 4 if present and numeric",
          usage: "Compared against the threshold of 4 months.",
        },
      ],
      inputOrigins: [
        "Extracted from species parameters (output from ANIMAL_STATUS-02).",
      ],
      logicalExplanation:
        "The workflow extracts the animal's age in months from the species " +
        "parameters. If age is present and less than 4 months, the workflow " +
        "rejects with AGE_BELOW_FORMULATION_MINIMUM. Age exactly 4 months is " +
        "accepted. Age is never rounded or modified — the raw value is used.",
      validationRules: [
        "ageInMonths < 4 → reject with AGE_BELOW_FORMULATION_MINIMUM",
        "age exactly 4 → accepted",
        "Age is never rounded or modified",
      ],
      failureConditions: [
        "Age < 4 months → AGE_BELOW_FORMULATION_MINIMUM error.",
      ],
      commonMistakes: [
        "Assuming age is rounded up to 4 months — it is not.",
        "Assuming animals under 4 months get a default status — they are rejected.",
      ],
      relationshipWithNextStep:
        "If age passes, the workflow proceeds to ANIMAL_STATUS-05 to load " +
        "authoritative status definitions.",
      completeness: "complete",
      missingFields: [],
    },
    {
      stepId: "ANIMAL_STATUS-05",
      stepNumber: 5,
      title: "Load authoritative definitions",
      learningObjective:
        "Understand where authoritative status definitions come from and how they are loaded.",
      purpose:
        "Load the species-specific authoritative status definitions via the " +
        "resolver's loadDefinitions() method. Reject if definitions are missing " +
        "or malformed.",
      whyNecessary:
        "The workflow needs to know all valid status IDs for the species to " +
        "verify the resolver's output later. Authoritative definitions are the " +
        "source of truth for valid statuses.",
      inputs: [
        {
          inputId: "resolver",
          name: "Species Resolver",
          meaning: "Registered species resolver from ANIMAL_STATUS-03.",
          expectedType: "SpeciesResolverConfig",
          required: true,
          source: "previous-step",
          validation: "Must have loadDefinitions method",
          usage: "Called to load the species-specific status definitions.",
        },
      ],
      inputOrigins: ["Output from ANIMAL_STATUS-03 (species resolver lookup)."],
      logicalExplanation:
        "The workflow calls the resolver's loadDefinitions() method to retrieve " +
        "a flat map of status ID → definition for the species. For Horse, this " +
        "returns 37 status IDs. The definitions must be a non-empty object where " +
        "each status ID maps to a definition.",
      dataSource: {
        category: "canonical",
        sourceName: "Horse status definitions",
        sourcePath: "packages/core/calc/animal-status/horse/definitions.ts",
        fields: ["statusId", "definition"],
        datasetId: "HORSE_STATUS_IDS",
        description:
          "Authoritative Horse status definitions (37 status IDs). The provider is loadHorseStatusDefinitions.",
      },
      retrievalExplanation:
        "The resolver's loadDefinitions() method returns all valid status " +
        "IDs for the species. These are stored and used in ANIMAL_STATUS-07 " +
        "to verify the resolver's output.",
      validationRules: [
        "Definitions must be a non-empty object",
        "Each status ID must map to a definition",
      ],
      failureConditions: [
        "Definitions missing or malformed → validation error.",
      ],
      commonMistakes: [
        "Assuming definitions are loaded from a database — they are hardcoded in the resolver.",
        "Assuming all species share the same status IDs — each species has its own.",
      ],
      relationshipWithNextStep:
        "Definitions are passed to ANIMAL_STATUS-07 for status verification.",
      completeness: "complete",
      missingFields: [],
    },
    {
      stepId: "ANIMAL_STATUS-06",
      stepNumber: 6,
      title: "Delegate to species resolver",
      learningObjective:
        "Understand how species-specific parameters are validated and how the status ID is calculated.",
      purpose:
        "Validate species-specific parameters against the resolver's Zod " +
        "schema, then call resolveStatusId() to calculate the status ID.",
      whyNecessary:
        "Each species has unique parameters and calculation logic. The resolver " +
        "encapsulates this species-specific behavior behind a common interface.",
      inputs: [
        {
          inputId: "species-params",
          name: "Species Parameters",
          meaning:
            "Extracted species-specific parameters (age, sex, working, etc.).",
          expectedType: "Record<string, unknown>",
          required: true,
          source: "previous-step",
          validation: "Must pass resolver parameterSchema",
          usage:
            "Validated against the resolver's Zod schema, then passed to resolveStatusId().",
        },
      ],
      inputOrigins: [
        "Output from ANIMAL_STATUS-02 (six-field contract validation).",
      ],
      logicalExplanation:
        "The workflow validates the species-specific parameters against the " +
        "resolver's Zod parameterSchema. If valid, it calls the resolver's " +
        "resolveStatusId() method to calculate the status ID. For Horse, this " +
        "uses age, sex, working, weight, season, and species to determine " +
        "the appropriate status (e.g. growing, adult, senior).",
      validationRules: [
        "All required parameters must be present",
        "Parameters must pass the resolver's Zod schema",
        "Calculated status ID must exist in authoritative definitions",
      ],
      failureConditions: [
        "Parameters fail Zod schema → validation error.",
        "Calculated status ID not in definitions → INVALID_STATUS_RESULT.",
      ],
      commonMistakes: [
        "Assuming all species use the same parameters — each species has its own schema.",
        "Expecting the workflow to calculate the status itself — it delegates to the resolver.",
      ],
      relationshipWithNextStep:
        "The calculated status ID and optional metadata are passed to " +
        "ANIMAL_STATUS-07 for verification.",
      completeness: "complete",
      missingFields: [],
    },
    {
      stepId: "ANIMAL_STATUS-07",
      stepNumber: 7,
      title: "Verify status and return result",
      learningObjective:
        "Understand how the calculated status is verified and how the final result is structured.",
      purpose:
        "Verify the calculated status ID exists in authoritative definitions " +
        "and return a standardized success or error result.",
      whyNecessary:
        "The resolver's output must be validated against the authoritative " +
        "definitions before being returned. This ensures the status ID is " +
        "legitimate for the species.",
      inputs: [
        {
          inputId: "status-id",
          name: "Resolved Status ID",
          meaning: "Calculated status identifier from the species resolver.",
          expectedType: "string",
          required: true,
          source: "previous-step",
          validation: "Must exist in authoritative definitions",
          usage: "Checked against the definitions loaded in ANIMAL_STATUS-05.",
        },
        {
          inputId: "definitions",
          name: "Authoritative Definitions",
          meaning: "Flat map of status ID → definition from ANIMAL_STATUS-05.",
          expectedType: "Record<string, unknown>",
          required: true,
          source: "previous-step",
          validation: "Must contain the status ID",
          usage: "Used to verify the status ID exists.",
        },
      ],
      inputOrigins: [
        "status-id: output from ANIMAL_STATUS-06.",
        "definitions: output from ANIMAL_STATUS-05.",
      ],
      logicalExplanation:
        "The workflow checks that the calculated status ID exists in the " +
        "authoritative definitions loaded in ANIMAL_STATUS-05. If it exists, " +
        "the workflow returns a standardized success result with the status ID. " +
        "If not, it returns an error result with INVALID_STATUS_RESULT.",
      validationRules: [
        "Status ID must exist in definitions (INVALID_STATUS_RESULT if not)",
        "Return AnimalStatusResultSuccess or AnimalStatusResultError",
      ],
      failureConditions: [
        "Status ID not in definitions → INVALID_STATUS_RESULT error.",
      ],
      commonMistakes: [
        "Assuming any status ID from the resolver is valid — it must be verified.",
        "Expecting a plain string result — the result is a discriminated union.",
      ],
      outputInterpretation:
        "The result is a standardized AnimalStatusResult — either success " +
        "(with status ID) or error (with error code). Callers inspect the " +
        "success flag to decide whether to proceed.",
      relationshipWithNextStep:
        "Terminal step — result is returned to the caller. Downstream " +
        "workflows (e.g. Nutrient Requirements) use the resolved status ID.",
      completeness: "complete",
      missingFields: [],
    },
  ],
  summary:
    "The Animal Status Resolution workflow validates animal input, enforces " +
    "a 4-month minimum formulation age, looks up the species resolver, loads " +
    "authoritative definitions, delegates to the species resolver, and returns " +
    "a standardized status result. Only Horse has a built-in resolver.",
  glossary: [
    {
      term: "Animal Status",
      definition:
        "A standardized feed-formulation status for an animal (e.g. growing, adult, senior).",
    },
    {
      term: "Species Resolver",
      definition:
        "A species-specific component that calculates status IDs from animal parameters.",
    },
    {
      term: "Minimum Formulation Age",
      definition:
        "The minimum age (4 months) below which feed formulation is not performed.",
    },
    {
      term: "Authoritative Definitions",
      definition: "The source of truth for valid status IDs for a species.",
    },
  ],
  relatedWorkflows: ["NUTRIENT_REQUIREMENTS"],
  references: [
    "packages/core/calc/animal-status/engine.ts — resolveAnimalStatus implementation.",
    "packages/core/calc/animal-status/registry.ts — SpeciesResolverRegistry.",
  ],
  completeness: "complete",
  missingFields: [],
};
