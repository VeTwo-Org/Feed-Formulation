// src/definitions/animal-status.ts
var ANIMAL_STATUS_WORKFLOW = {
  workflowId: "ANIMAL_STATUS",
  name: "Animal Status Resolution",
  description: "Resolve a standardized feed-formulation status for an animal through a species-agnostic pipeline: validate generic input, resolve species, enforce minimum formulation age, delegate to species resolver, verify status against authoritative definitions, and return standardized output.",
  domain: "animal-status",
  version: "1.0.0",
  supportedSpecies: ["horse"],
  status: "verified",
  entryPoints: ["ANIMAL_STATUS-01"],
  exitPoints: ["ANIMAL_STATUS-07"],
  relatedWorkflows: ["NUTRIENT_REQUIREMENTS"],
  documentationMetadata: {
    phase: "W2",
    reportPath: "docs/workflows/animal-status-architecture.md"
  },
  steps: [
    {
      stepId: "ANIMAL_STATUS-01",
      order: 1,
      title: "Validate generic input structure",
      description: "Validate the incoming AnimalStatusInput against the shared Zod schema (species, season, weightKg). Reject malformed input with INVALID_PARAMETERS.",
      operationType: "validation",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/animal-status/engine.ts",
        filePath: "packages/core/calc/animal-status/engine.ts",
        exportedName: "resolveAnimalStatus",
        verified: true
      },
      inputs: [
        {
          inputId: "animal-input",
          name: "Animal Status Input",
          description: "Raw animal input (species, season, weightKg, plus species-specific params).",
          dataType: "AnimalStatusInput",
          unit: void 0,
          required: true,
          source: "caller",
          validation: "SharedInputSchema (Zod)"
        }
      ],
      outputs: [
        {
          outputId: "validated-input",
          name: "Validated Animal Input",
          description: "Input that passed generic schema validation.",
          dataType: "AnimalStatusInput",
          unit: void 0,
          origin: "validated",
          consumerStepId: "ANIMAL_STATUS-02"
        }
      ],
      dataSources: [],
      formulas: [],
      validationRules: [
        "species must be a non-empty string",
        "season must be 'summer' or 'winter'",
        "weightKg must be a finite number greater than zero"
      ],
      preconditions: [],
      successTransitions: ["ANIMAL_STATUS-02"],
      failureTransitions: [],
      relatedSteps: [],
      educationalExplanation: "This is the entry point of the Animal Status workflow. All input validation is species-agnostic and performed before any species specific logic runs."
    },
    {
      stepId: "ANIMAL_STATUS-02",
      order: 2,
      title: "Validate six-field contract fields",
      description: "When the six-field user contract is used (age, sex, working are present), validate age as non-negative finite number, sex as 'male' or 'female', and working as boolean.",
      operationType: "validation",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/animal-status/engine.ts",
        filePath: "packages/core/calc/animal-status/engine.ts",
        exportedName: "resolveAnimalStatus",
        verified: true
      },
      inputs: [
        {
          inputId: "validated-input",
          name: "Validated Animal Input",
          description: "Output from ANIMAL_STATUS-01.",
          dataType: "AnimalStatusInput",
          unit: void 0,
          required: true,
          source: "previous-step",
          validation: "Six-field contract validation"
        }
      ],
      outputs: [
        {
          outputId: "species-params",
          name: "Species Parameters",
          description: "Extracted species-specific parameters (age, sex, working, etc.).",
          dataType: "Record<string, unknown>",
          unit: void 0,
          origin: "extracted",
          consumerStepId: "ANIMAL_STATUS-04"
        }
      ],
      dataSources: [],
      formulas: [],
      validationRules: [
        "age must be non-negative finite number when present",
        "sex must be 'male' or 'female' when present",
        "working must be boolean when present"
      ],
      preconditions: ["ANIMAL_STATUS-01 succeeded"],
      successTransitions: ["ANIMAL_STATUS-03"],
      failureTransitions: [],
      relatedSteps: []
    },
    {
      stepId: "ANIMAL_STATUS-03",
      order: 3,
      title: "Lookup species registration",
      description: "Look up the species resolver in the SpeciesResolverRegistry. Reject with UNREGISTERED_SPECIES if no resolver is registered.",
      operationType: "lookup",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/animal-status/registry.ts",
        filePath: "packages/core/calc/animal-status/registry.ts",
        exportedName: "speciesResolverRegistry",
        verified: true
      },
      inputs: [
        {
          inputId: "species",
          name: "Species Identifier",
          description: "Species string from validated input.",
          dataType: "string",
          unit: void 0,
          required: true,
          source: "validated-input",
          validation: "Must match a registered species"
        }
      ],
      outputs: [
        {
          outputId: "resolver",
          name: "Species Resolver",
          description: "Registered SpeciesResolverConfig for the species.",
          dataType: "SpeciesResolverConfig",
          unit: void 0,
          origin: "looked-up",
          consumerStepId: "ANIMAL_STATUS-04"
        }
      ],
      dataSources: [
        {
          category: "canonical",
          sourceName: "speciesResolverRegistry",
          sourcePath: "packages/core/calc/animal-status/registry.ts",
          provider: "SpeciesResolverRegistry",
          description: "Registry of species resolvers; Horse is registered explicitly via registerHorseResolver()."
        }
      ],
      formulas: [],
      validationRules: ["Species must have a registered resolver"],
      preconditions: ["ANIMAL_STATUS-02 succeeded"],
      successTransitions: ["ANIMAL_STATUS-04"],
      failureTransitions: [],
      relatedSteps: []
    },
    {
      stepId: "ANIMAL_STATUS-04",
      order: 4,
      title: "Enforce minimum formulation age",
      description: "Reject animals younger than 4 months (AGE_BELOW_FORMULATION_MINIMUM) before any species-specific resolver hook runs. Age is never rounded.",
      operationType: "validation",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/animal-status/engine.ts",
        filePath: "packages/core/calc/animal-status/engine.ts",
        exportedName: "resolveAnimalStatus",
        verified: true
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
          validation: "Must be >= 4 if present and numeric"
        }
      ],
      outputs: [
        {
          outputId: "age-cleared",
          name: "Age Clearance",
          description: "Confirmation that the animal meets the minimum formulation age.",
          dataType: "boolean",
          unit: void 0,
          origin: "validated",
          consumerStepId: "ANIMAL_STATUS-05"
        }
      ],
      dataSources: [],
      formulas: [],
      validationRules: [
        "ageInMonths < 4 \u2192 reject with AGE_BELOW_FORMULATION_MINIMUM",
        "age exactly 4 \u2192 accepted",
        "Age is never rounded or modified"
      ],
      preconditions: ["ANIMAL_STATUS-03 succeeded"],
      successTransitions: ["ANIMAL_STATUS-05"],
      failureTransitions: [],
      relatedSteps: []
    },
    {
      stepId: "ANIMAL_STATUS-05",
      order: 5,
      title: "Load authoritative definitions",
      description: "Load the species-specific authoritative status definitions via the resolver's loadDefinitions() method. Reject if definitions are missing or malformed.",
      operationType: "lookup",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/animal-status/horse/definitions.ts",
        filePath: "packages/core/calc/animal-status/horse/definitions.ts",
        exportedName: "loadHorseStatusDefinitions",
        verified: true
      },
      inputs: [
        {
          inputId: "resolver",
          name: "Species Resolver",
          description: "Output from ANIMAL_STATUS-03.",
          dataType: "SpeciesResolverConfig",
          unit: void 0,
          required: true,
          source: "previous-step",
          validation: "Must have loadDefinitions method"
        }
      ],
      outputs: [
        {
          outputId: "definitions",
          name: "Authoritative Definitions",
          description: "Flat map of statusId \u2192 definition for the species.",
          dataType: "Record<string, unknown>",
          unit: void 0,
          origin: "looked-up",
          consumerStepId: "ANIMAL_STATUS-07"
        }
      ],
      dataSources: [
        {
          category: "canonical",
          sourceName: "Horse status definitions",
          sourcePath: "packages/core/calc/animal-status/horse/definitions.ts",
          provider: "loadHorseStatusDefinitions",
          datasetId: "HORSE_STATUS_IDS",
          description: "Authoritative Horse status definitions (37 status IDs)."
        }
      ],
      formulas: [],
      validationRules: [
        "Definitions must be a non-empty object",
        "Each status ID must map to a definition"
      ],
      preconditions: ["ANIMAL_STATUS-04 succeeded"],
      successTransitions: ["ANIMAL_STATUS-06"],
      failureTransitions: [],
      relatedSteps: []
    },
    {
      stepId: "ANIMAL_STATUS-06",
      order: 6,
      title: "Delegate to species resolver",
      description: "Validate species-specific parameters against the resolver's Zod schema, then call resolveStatusId() to calculate the status ID.",
      operationType: "calculation",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/animal-status/horse/resolver.ts",
        filePath: "packages/core/calc/animal-status/horse/resolver.ts",
        exportedName: "horseResolverConfig",
        methodName: "resolveStatusId",
        verified: true
      },
      inputs: [
        {
          inputId: "species-params",
          name: "Species Parameters",
          description: "Output from ANIMAL_STATUS-02.",
          dataType: "Record<string, unknown>",
          unit: void 0,
          required: true,
          source: "previous-step",
          validation: "Must pass resolver parameterSchema"
        }
      ],
      outputs: [
        {
          outputId: "status-id",
          name: "Resolved Status ID",
          description: "Calculated status identifier from the species resolver.",
          dataType: "string",
          unit: void 0,
          origin: "computed",
          consumerStepId: "ANIMAL_STATUS-07"
        },
        {
          outputId: "metadata",
          name: "Resolver Metadata",
          description: "Optional metadata from the resolver.",
          dataType: "Record<string, unknown> | undefined",
          unit: void 0,
          origin: "computed",
          consumerStepId: "ANIMAL_STATUS-07"
        }
      ],
      dataSources: [],
      formulas: [],
      validationRules: [
        "All required parameters must be present",
        "Parameters must pass the resolver's Zod schema",
        "Calculated status ID must exist in authoritative definitions"
      ],
      preconditions: ["ANIMAL_STATUS-05 succeeded"],
      successTransitions: ["ANIMAL_STATUS-07"],
      failureTransitions: [],
      relatedSteps: []
    },
    {
      stepId: "ANIMAL_STATUS-07",
      order: 7,
      title: "Verify status and return result",
      description: "Verify the calculated status ID exists in authoritative definitions and return a standardized success or error result.",
      operationType: "orchestration",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/animal-status/engine.ts",
        filePath: "packages/core/calc/animal-status/engine.ts",
        exportedName: "resolveAnimalStatus",
        verified: true
      },
      inputs: [
        {
          inputId: "status-id",
          name: "Resolved Status ID",
          description: "Output from ANIMAL_STATUS-06.",
          dataType: "string",
          unit: void 0,
          required: true,
          source: "previous-step",
          validation: "Must exist in authoritative definitions"
        },
        {
          inputId: "definitions",
          name: "Authoritative Definitions",
          description: "Output from ANIMAL_STATUS-05.",
          dataType: "Record<string, unknown>",
          unit: void 0,
          required: true,
          source: "previous-step",
          validation: "Must contain the status ID"
        }
      ],
      outputs: [
        {
          outputId: "result",
          name: "Animal Status Result",
          description: "Standardized AnimalStatusResult (success or error).",
          dataType: "AnimalStatusResult",
          unit: void 0,
          origin: "constructed",
          consumerStepId: void 0
        }
      ],
      dataSources: [],
      formulas: [],
      validationRules: [
        "Status ID must exist in definitions (INVALID_STATUS_RESULT if not)",
        "Return AnimalStatusResultSuccess or AnimalStatusResultError"
      ],
      preconditions: ["ANIMAL_STATUS-06 succeeded"],
      successTransitions: [],
      failureTransitions: [],
      relatedSteps: [],
      educationalExplanation: "Terminal step. Returns a discriminated union result. Callers (e.g. Nutrient Requirements workflow) inspect the success flag to decide whether to proceed."
    }
  ]
};

// src/definitions/horse-dfi.ts
var HORSE_DFI_WORKFLOW = {
  workflowId: "HORSE_DFI",
  name: "Horse Daily Feed Intake",
  description: "Calculate the daily feed intake range for a horse with a resolved status. Orchestrates consumption range resolution and DFI calculation. Does NOT resolve animal status itself \u2014 the resolved status ID is received as input.",
  domain: "consumption",
  version: "1.0.0",
  supportedSpecies: ["horse"],
  status: "verified",
  entryPoints: ["HORSE_DFI-01"],
  exitPoints: ["HORSE_DFI-04"],
  relatedWorkflows: ["ANIMAL_STATUS"],
  documentationMetadata: {
    phase: "W2",
    reportPath: "docs/nutrients/phase-09-horse-dfi-public-api-and-e2e.md"
  },
  steps: [
    {
      stepId: "HORSE_DFI-01",
      order: 1,
      title: "Validate species",
      description: "Verify the species is 'horse'. Reject unsupported species with UNSUPPORTED_SPECIES.",
      operationType: "validation",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/consumption/workflow.ts",
        filePath: "packages/core/calc/consumption/workflow.ts",
        exportedName: "dailyFeedIntake",
        verified: true
      },
      inputs: [
        {
          inputId: "species",
          name: "Species Identifier",
          description: "Species string from the caller.",
          dataType: "string",
          unit: void 0,
          required: true,
          source: "caller",
          validation: "Must equal 'horse'"
        }
      ],
      outputs: [
        {
          outputId: "species-cleared",
          name: "Species Clearance",
          description: "Confirmation that the species is supported.",
          dataType: "boolean",
          unit: void 0,
          origin: "validated",
          consumerStepId: "HORSE_DFI-02"
        }
      ],
      dataSources: [],
      formulas: [],
      validationRules: ["species must equal 'horse'"],
      preconditions: [],
      successTransitions: ["HORSE_DFI-02"],
      failureTransitions: [],
      relatedSteps: []
    },
    {
      stepId: "HORSE_DFI-02",
      order: 2,
      title: "Resolve consumption range",
      description: "Retrieve the total consumption range (percentage of body weight) for the resolved Horse status from the HorseConsumptionProvider.",
      operationType: "lookup",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/consumption/resolver.ts",
        filePath: "packages/core/calc/consumption/resolver.ts",
        exportedName: "resolveConsumptionRange",
        verified: true
      },
      inputs: [
        {
          inputId: "species",
          name: "Species Identifier",
          description: "Output from HORSE_DFI-01.",
          dataType: "string",
          unit: void 0,
          required: true,
          source: "previous-step",
          validation: "Must equal 'horse'"
        },
        {
          inputId: "status",
          name: "Resolved Status ID",
          description: "Animal status ID resolved by resolveAnimalStatus() (prerequisite, not called by this workflow).",
          dataType: "string",
          unit: void 0,
          required: true,
          source: "caller",
          validation: "Must exist in Horse consumption data"
        }
      ],
      outputs: [
        {
          outputId: "consumption-range",
          name: "Consumption Range",
          description: "Total consumption range { lowEnd, highEnd, unit: '%' }.",
          dataType: "ConsumptionRange",
          unit: "%",
          origin: "looked-up",
          consumerStepId: "HORSE_DFI-03"
        }
      ],
      dataSources: [
        {
          category: "canonical",
          sourceName: "data/horse/consumption.json",
          sourcePath: "data/horse/consumption.json",
          description: "Canonical Horse consumption dataset (37 statuses)."
        },
        {
          category: "generated",
          sourceName: "@vetwo/feed-data-horse/consumption.json",
          sourcePath: "packages/feed-data-horse/consumption.json",
          provider: "HorseConsumptionProvider.fromCanonical",
          description: "Generated Horse consumption data from pnpm data:generate."
        }
      ],
      formulas: [],
      validationRules: [
        "Species must be 'horse' (UNSUPPORTED_SPECIES)",
        "Status must exist in provider data (HORSE_STATUS_NOT_FOUND)",
        "Range must be well-formed (two finite non-negative numbers, low \u2264 high)"
      ],
      preconditions: ["HORSE_DFI-01 succeeded"],
      successTransitions: ["HORSE_DFI-03"],
      failureTransitions: [],
      relatedSteps: [],
      educationalExplanation: "Only the 'total' range is used; 'forage' and 'concentrate' are intentionally ignored. Values are source percentages unconverted (no division by 100 in this step)."
    },
    {
      stepId: "HORSE_DFI-03",
      order: 3,
      title: "Calculate daily feed intake",
      description: "Calculate DFI bounds from the consumption range and actual animal weight using @vetwo/units '%' unit conversion (toBaseFactor 0.01).",
      operationType: "calculation",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/consumption/calculator.ts",
        filePath: "packages/core/calc/consumption/calculator.ts",
        exportedName: "calculateDailyFeedIntake",
        verified: true
      },
      inputs: [
        {
          inputId: "consumption-range",
          name: "Consumption Range",
          description: "Output from HORSE_DFI-02.",
          dataType: "ConsumptionRange",
          unit: "%",
          required: true,
          source: "previous-step",
          validation: "Endpoints finite, non-negative, low \u2264 high, unit '%'"
        },
        {
          inputId: "weightKg",
          name: "Animal Weight",
          description: "Actual animal weight in kilograms.",
          dataType: "number",
          unit: "kg",
          required: true,
          source: "caller",
          validation: "Must be finite and > 0"
        }
      ],
      outputs: [
        {
          outputId: "dfi-calculation",
          name: "DFI Calculation",
          description: "Daily feed intake range { lowEnd, highEnd, unit: 'kg/day' }.",
          dataType: "DailyFeedIntakeCalculation",
          unit: "kg/day",
          origin: "computed",
          consumerStepId: "HORSE_DFI-04"
        }
      ],
      dataSources: [],
      formulas: [
        {
          formulaId: "HORSE_DFI-FORMULA-01",
          name: "Daily Feed Intake Formula",
          expression: "DFI = (consumption / 100) \xD7 weight",
          variables: [
            {
              name: "consumption",
              unit: "%",
              description: "Consumption percentage of body weight (e.g. 1.5 = 1.5%).",
              source: "Horse consumption data (total range)"
            },
            {
              name: "weight",
              unit: "kg",
              description: "Actual animal weight in kilograms.",
              source: "Caller input"
            }
          ],
          inputRefs: ["consumption-range", "weightKg"],
          outputRefs: ["dfi-calculation"],
          unit: "kg/day",
          conversions: [
            {
              fromUnit: "%",
              toUnit: "fraction",
              operation: "toBaseFactor 0.01 via @vetwo/units Quantity.of(value, '%').toBase()",
              description: "Converts percentage points (1.5) to fraction (0.015)."
            }
          ],
          precision: void 0,
          roundingPolicy: "Full precision preserved; no rounding applied.",
          explanation: "The division by 100 is performed through the @vetwo/units '%' unit (toBaseFactor 0.01), so no magic number appears in the calculation code."
        }
      ],
      validationRules: [
        "Weight must be finite and > 0 (INVALID_CONSUMPTION_WEIGHT)",
        "Range endpoints must be finite and non-negative (INVALID_CONSUMPTION_RANGE)",
        "Low end must not exceed high end (INVALID_CONSUMPTION_RANGE)",
        "Range unit must be '%' (INVALID_CONSUMPTION_RANGE)"
      ],
      preconditions: ["HORSE_DFI-02 succeeded"],
      successTransitions: ["HORSE_DFI-04"],
      failureTransitions: [],
      relatedSteps: []
    },
    {
      stepId: "HORSE_DFI-04",
      order: 4,
      title: "Return DFI result",
      description: "Construct and return the DailyFeedIntakeResult with species, status ID, weight, consumption range, and DFI range.",
      operationType: "orchestration",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/consumption/workflow.ts",
        filePath: "packages/core/calc/consumption/workflow.ts",
        exportedName: "dailyFeedIntake",
        verified: true
      },
      inputs: [
        {
          inputId: "species",
          name: "Species Identifier",
          description: "Original caller input.",
          dataType: "string",
          unit: void 0,
          required: true,
          source: "caller",
          validation: "Equals 'horse'"
        },
        {
          inputId: "status",
          name: "Resolved Status ID",
          description: "Original caller input (resolved by resolveAnimalStatus externally).",
          dataType: "string",
          unit: void 0,
          required: true,
          source: "caller",
          validation: "Non-empty string"
        },
        {
          inputId: "weightKg",
          name: "Animal Weight",
          description: "Original caller input.",
          dataType: "number",
          unit: "kg",
          required: true,
          source: "caller",
          validation: "Finite and > 0"
        },
        {
          inputId: "consumption-range",
          name: "Consumption Range",
          description: "Output from HORSE_DFI-02.",
          dataType: "ConsumptionRange",
          unit: "%",
          required: true,
          source: "previous-step",
          validation: "Valid range"
        },
        {
          inputId: "dfi-calculation",
          name: "DFI Calculation",
          description: "Output from HORSE_DFI-03.",
          dataType: "DailyFeedIntakeCalculation",
          unit: "kg/day",
          required: true,
          source: "previous-step",
          validation: "Valid calculation"
        }
      ],
      outputs: [
        {
          outputId: "dfi-result",
          name: "Daily Feed Intake Result",
          description: "DailyFeedIntakeResult { species, statusId, weightKg, consumptionRange, dailyFeedIntake }.",
          dataType: "DailyFeedIntakeResult",
          unit: void 0,
          origin: "constructed",
          consumerStepId: void 0
        }
      ],
      dataSources: [],
      formulas: [],
      validationRules: [
        "Result is Object.freeze()d",
        "Errors from HORSE_DFI-02/HORSE_DFI-03 propagate with original codes"
      ],
      preconditions: ["HORSE_DFI-03 succeeded"],
      successTransitions: [],
      failureTransitions: [],
      relatedSteps: [],
      educationalExplanation: "Terminal step. Does NOT call resolveAnimalStatus() \u2014 the resolved status ID is received as input. E2E integration calls resolveAnimalStatus() separately and passes the result here."
    }
  ]
};

// src/definitions/nutrient-requirements.ts
var NUTRIENT_REQUIREMENTS_WORKFLOW = {
  workflowId: "NUTRIENT_REQUIREMENTS",
  name: "Nutrient Requirements Resolution",
  description: "Resolve nutritional requirements for an animal through a three-stage workflow: Animal Status Resolver \u2192 Nutrient Requirement Resolver \u2192 Result Construction. Returns a discriminated union with stage information for error propagation.",
  domain: "nutrient-requirements",
  version: "1.0.0",
  supportedSpecies: [
    "horse",
    "dairy",
    "beef",
    "goat",
    "sheep",
    "rabbit",
    "poultry"
  ],
  status: "verified",
  entryPoints: ["NUTRIENT_REQUIREMENTS-01"],
  exitPoints: ["NUTRIENT_REQUIREMENTS-03"],
  relatedWorkflows: ["ANIMAL_STATUS"],
  documentationMetadata: {
    phase: "W2",
    reportPath: "docs/nutrients/phase-04-end-to-end-integration.md"
  },
  steps: [
    {
      stepId: "NUTRIENT_REQUIREMENTS-01",
      order: 1,
      title: "Animal Status Resolution",
      description: "Validate animal input and resolve the species-specific status using the registered species resolver. If this stage fails, the nutrient requirements stage is not called.",
      operationType: "orchestration",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/requirements/workflow.ts",
        filePath: "packages/core/calc/requirements/workflow.ts",
        exportedName: "resolveNutrientRequirements",
        verified: true
      },
      inputs: [
        {
          inputId: "animal-input",
          name: "Animal Status Input",
          description: "AnimalStatusInput (species, season, weightKg, plus species-specific params).",
          dataType: "AnimalStatusInput",
          unit: void 0,
          required: true,
          source: "caller",
          validation: "Validated by resolveAnimalStatus shared input schema"
        },
        {
          inputId: "provider",
          name: "Requirements Provider",
          description: "Optional custom RequirementsProvider (defaults to built-in provider with all seven species).",
          dataType: "RequirementsProvider | undefined",
          unit: void 0,
          required: false,
          source: "caller",
          validation: "Must implement RequirementsProvider interface"
        }
      ],
      outputs: [
        {
          outputId: "animal-status-result",
          name: "Animal Status Result",
          description: "Resolved species, status ID, and parameters from the Animal Status resolver.",
          dataType: "AnimalStatusResultSuccess",
          unit: void 0,
          origin: "resolved",
          consumerStepId: "NUTRIENT_REQUIREMENTS-02"
        }
      ],
      dataSources: [
        {
          category: "canonical",
          sourceName: "speciesResolverRegistry",
          sourcePath: "packages/core/calc/animal-status/registry.ts",
          provider: "SpeciesResolverRegistry",
          description: "Registry of species resolvers; only Horse ships a built-in resolver."
        },
        {
          category: "canonical",
          sourceName: "Horse status definitions",
          sourcePath: "packages/core/calc/animal-status/horse/definitions.ts",
          provider: "loadHorseStatusDefinitions",
          description: "Authoritative Horse status definitions used by the Horse resolver."
        }
      ],
      formulas: [],
      validationRules: [
        "Animal input must pass shared schema validation",
        "Species must have a registered resolver",
        "Minimum formulation age (4 months) must be met",
        "All required species parameters must be present"
      ],
      preconditions: [],
      successTransitions: ["NUTRIENT_REQUIREMENTS-02"],
      failureTransitions: [],
      relatedSteps: [],
      educationalExplanation: "Stage 1 of the workflow. Delegates to resolveAnimalStatus(). If this stage fails, the workflow returns with stage 'animalStatus' and does not proceed to nutrient lookup."
    },
    {
      stepId: "NUTRIENT_REQUIREMENTS-02",
      order: 2,
      title: "Nutrient Requirements Lookup",
      description: "Look up nutrient requirements for the resolved species, status, and weight using the RequirementsProvider. Normalizes CP to kg and DE to Mcal/kg where applicable. Preserves original source values.",
      operationType: "lookup",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/requirements/resolver.ts",
        filePath: "packages/core/calc/requirements/resolver.ts",
        exportedName: "nutrientRequirement",
        verified: true
      },
      inputs: [
        {
          inputId: "species",
          name: "Species Identifier",
          description: "Resolved species from Animal Status result.",
          dataType: "string",
          unit: void 0,
          required: true,
          source: "previous-step",
          validation: "Must be a registered species"
        },
        {
          inputId: "status",
          name: "Status Identifier",
          description: "Resolved status ID from Animal Status result.",
          dataType: "string",
          unit: void 0,
          required: true,
          source: "previous-step",
          validation: "Must exist for the species at the given weight"
        },
        {
          inputId: "weightKg",
          name: "Animal Weight",
          description: "Animal weight in kilograms (ignored for weightless species like rabbit).",
          dataType: "number",
          unit: "kg",
          required: true,
          source: "caller",
          validation: "Must be finite and > 0 for weight-based species"
        }
      ],
      outputs: [
        {
          outputId: "requirements",
          name: "Nutrient Requirements",
          description: "Map of nutrient key to NutrientRequirementEntry with normalized units.",
          dataType: "ReadonlyMap<string, NutrientRequirementEntry>",
          unit: void 0,
          origin: "looked-up",
          consumerStepId: "NUTRIENT_REQUIREMENTS-03"
        },
        {
          outputId: "source",
          name: "Source Metadata",
          description: "Source format, species, weight key, file, and data version.",
          dataType: "RequirementsSource",
          unit: void 0,
          origin: "looked-up",
          consumerStepId: "NUTRIENT_REQUIREMENTS-03"
        },
        {
          outputId: "warnings",
          name: "Warnings",
          description: "Non-blocking warnings (e.g. no nutrients found).",
          dataType: "ReadonlyArray<string>",
          unit: void 0,
          origin: "generated",
          consumerStepId: "NUTRIENT_REQUIREMENTS-03"
        }
      ],
      dataSources: [
        {
          category: "canonical",
          sourceName: "@vetwo/feed-data-horse",
          sourcePath: "packages/feed-data-horse/src/requirements.ts",
          provider: "RequirementsProvider.register",
          datasetId: "requirements",
          species: "horse",
          description: "Canonical Horse nutrient requirements from generated package."
        },
        {
          category: "canonical",
          sourceName: "@vetwo/feed-data-dairy",
          sourcePath: "packages/feed-data-dairy/src/requirements.ts",
          provider: "RequirementsProvider.register",
          datasetId: "requirements",
          species: "dairy",
          description: "Canonical Dairy nutrient requirements from generated package."
        },
        {
          category: "canonical",
          sourceName: "@vetwo/feed-data-beef",
          sourcePath: "packages/feed-data-beef/src/requirements.ts",
          provider: "RequirementsProvider.register",
          datasetId: "requirements",
          species: "beef",
          description: "Canonical Beef nutrient requirements from generated package."
        },
        {
          category: "canonical",
          sourceName: "@vetwo/feed-data-goat",
          sourcePath: "packages/feed-data-goat/src/requirements.ts",
          provider: "RequirementsProvider.register",
          datasetId: "requirements",
          species: "goat",
          description: "Canonical Goat nutrient requirements from generated package."
        },
        {
          category: "canonical",
          sourceName: "@vetwo/feed-data-sheep",
          sourcePath: "packages/feed-data-sheep/src/requirements.ts",
          provider: "RequirementsProvider.register",
          datasetId: "requirements",
          species: "sheep",
          description: "Canonical Sheep nutrient requirements from generated package."
        },
        {
          category: "canonical",
          sourceName: "@vetwo/feed-data-rabbit",
          sourcePath: "packages/feed-data-rabbit/src/requirements.ts",
          provider: "RequirementsProvider.register",
          datasetId: "requirements",
          species: "rabbit",
          description: "Canonical Rabbit nutrient requirements from generated package (weightless)."
        },
        {
          category: "canonical",
          sourceName: "@vetwo/feed-data-poultry",
          sourcePath: "packages/feed-data-poultry/src/requirements.ts",
          provider: "RequirementsProvider.register",
          datasetId: "requirements",
          species: "poultry",
          description: "Canonical Poultry nutrient requirements from generated package (empty)."
        }
      ],
      formulas: [],
      validationRules: [
        "Species must be registered in the provider",
        "Status must exist for the species at the given weight",
        "Weight must be valid for weight-based species",
        "Unit must be supported by @vetwo/units",
        "Nutritional basis must be valid (Rabbit DE Kcal is rejected)"
      ],
      preconditions: ["NUTRIENT_REQUIREMENTS-01 succeeded"],
      successTransitions: ["NUTRIENT_REQUIREMENTS-03"],
      failureTransitions: [],
      relatedSteps: []
    },
    {
      stepId: "NUTRIENT_REQUIREMENTS-03",
      order: 3,
      title: "Result Construction",
      description: "Construct the combined success result with stage 'complete', or return a structured error with the failing stage ('animalStatus' or 'nutrientRequirements').",
      operationType: "orchestration",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/requirements/workflow.ts",
        filePath: "packages/core/calc/requirements/workflow.ts",
        exportedName: "resolveNutrientRequirements",
        verified: true
      },
      inputs: [
        {
          inputId: "animal-status-result",
          name: "Animal Status Result",
          description: "Output from NUTRIENT_REQUIREMENTS-01.",
          dataType: "AnimalStatusResultSuccess",
          unit: void 0,
          required: true,
          source: "previous-step",
          validation: "Must be a success result"
        },
        {
          inputId: "requirements",
          name: "Nutrient Requirements",
          description: "Output from NUTRIENT_REQUIREMENTS-02.",
          dataType: "ReadonlyMap<string, NutrientRequirementEntry>",
          unit: void 0,
          required: true,
          source: "previous-step",
          validation: "Must contain entries for the lookup"
        }
      ],
      outputs: [
        {
          outputId: "workflow-result",
          name: "Workflow Result",
          description: "ResolveNutrientRequirementsOutput (success or error with stage info).",
          dataType: "ResolveNutrientRequirementsOutput",
          unit: void 0,
          origin: "constructed",
          consumerStepId: void 0
        }
      ],
      dataSources: [],
      formulas: [],
      validationRules: [
        "If Animal Status failed, return error with stage 'animalStatus'",
        "If Nutrient Requirements lookup failed, return error with stage 'nutrientRequirements'",
        "If both succeeded, return success with stage 'complete'"
      ],
      preconditions: ["NUTRIENT_REQUIREMENTS-02 succeeded"],
      successTransitions: [],
      failureTransitions: [],
      relatedSteps: [],
      educationalExplanation: "Terminal step. Returns a discriminated union. The stage field tells callers which stage of the workflow produced the result or error."
    }
  ]
};
export {
  ANIMAL_STATUS_WORKFLOW,
  HORSE_DFI_WORKFLOW,
  NUTRIENT_REQUIREMENTS_WORKFLOW
};
//# sourceMappingURL=index.js.map