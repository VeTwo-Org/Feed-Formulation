//==========================================================================================//
//  Workflow Definition — Horse DFI                                                         //
//  Canonical definition of the Horse Daily Feed Intake workflow.                           //
//  Implemented by: dailyFeedIntake() in packages/core/calc/consumption/workflow.ts         //
//  Canonical home: @vetwo/feed-workflow-learning                                           //
//==========================================================================================//

import type { WorkflowDefinition } from "../schema";

export const HORSE_DFI_WORKFLOW: WorkflowDefinition = {
  workflowId: "HORSE_DFI",
  name: "Horse Daily Feed Intake",
  description:
    "Calculate the daily feed intake range for a horse with a resolved " +
    "status. Orchestrates consumption range resolution and DFI calculation. " +
    "Does NOT resolve animal status itself — the resolved status ID is " +
    "received as input.",
  domain: "consumption",
  version: "1.0.0",
  supportedSpecies: ["horse"],
  status: "verified",
  entryPoints: ["HORSE_DFI-01"],
  exitPoints: ["HORSE_DFI-04"],
  relatedWorkflows: ["ANIMAL_STATUS"],
  documentationMetadata: {
    phase: "W2",
    reportPath: "docs/nutrients/phase-09-horse-dfi-public-api-and-e2e.md",
  },
  steps: [
    {
      stepId: "HORSE_DFI-01",
      order: 1,
      title: "Validate species",
      description:
        "Verify the species is 'horse'. Reject unsupported species with " +
        "UNSUPPORTED_SPECIES.",
      operationType: "validation",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/consumption/workflow.ts",
        filePath: "packages/core/calc/consumption/workflow.ts",
        exportedName: "dailyFeedIntake",
        verified: true,
      },
      inputs: [
        {
          inputId: "species",
          name: "Species Identifier",
          description: "Species string from the caller.",
          dataType: "string",
          unit: undefined,
          required: true,
          source: "caller",
          validation: "Must equal 'horse'",
        },
      ],
      outputs: [
        {
          outputId: "species-cleared",
          name: "Species Clearance",
          description: "Confirmation that the species is supported.",
          dataType: "boolean",
          unit: undefined,
          origin: "validated",
          consumerStepId: "HORSE_DFI-02",
        },
      ],
      dataSources: [],
      formulas: [],
      validationRules: ["species must equal 'horse'"],
      preconditions: [],
      successTransitions: ["HORSE_DFI-02"],
      failureTransitions: [],
      relatedSteps: [],
    },
    {
      stepId: "HORSE_DFI-02",
      order: 2,
      title: "Resolve consumption range",
      description:
        "Retrieve the total consumption range (percentage of body weight) " +
        "for the resolved Horse status from the HorseConsumptionProvider.",
      operationType: "lookup",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/consumption/resolver.ts",
        filePath: "packages/core/calc/consumption/resolver.ts",
        exportedName: "resolveConsumptionRange",
        verified: true,
      },
      inputs: [
        {
          inputId: "species",
          name: "Species Identifier",
          description: "Output from HORSE_DFI-01.",
          dataType: "string",
          unit: undefined,
          required: true,
          source: "previous-step",
          validation: "Must equal 'horse'",
        },
        {
          inputId: "status",
          name: "Resolved Status ID",
          description:
            "Animal status ID resolved by resolveAnimalStatus() (prerequisite, not called by this workflow).",
          dataType: "string",
          unit: undefined,
          required: true,
          source: "caller",
          validation: "Must exist in Horse consumption data",
        },
      ],
      outputs: [
        {
          outputId: "consumption-range",
          name: "Consumption Range",
          description:
            "Total consumption range { lowEnd, highEnd, unit: '%' }.",
          dataType: "ConsumptionRange",
          unit: "%",
          origin: "looked-up",
          consumerStepId: "HORSE_DFI-03",
        },
      ],
      dataSources: [
        {
          category: "canonical",
          sourceName: "data/horse/consumption.json",
          sourcePath: "data/horse/consumption.json",
          description: "Canonical Horse consumption dataset (37 statuses).",
        },
        {
          category: "generated",
          sourceName: "@vetwo/feed-data-horse/consumption.json",
          sourcePath: "packages/feed-data-horse/consumption.json",
          provider: "HorseConsumptionProvider.fromCanonical",
          description:
            "Generated Horse consumption data from pnpm data:generate.",
        },
      ],
      formulas: [],
      validationRules: [
        "Species must be 'horse' (UNSUPPORTED_SPECIES)",
        "Status must exist in provider data (HORSE_STATUS_NOT_FOUND)",
        "Range must be well-formed (two finite non-negative numbers, low ≤ high)",
      ],
      preconditions: ["HORSE_DFI-01 succeeded"],
      successTransitions: ["HORSE_DFI-03"],
      failureTransitions: [],
      relatedSteps: [],
      educationalExplanation:
        "Only the 'total' range is used; 'forage' and 'concentrate' are " +
        "intentionally ignored. Values are source percentages unconverted " +
        "(no division by 100 in this step).",
    },
    {
      stepId: "HORSE_DFI-03",
      order: 3,
      title: "Calculate daily feed intake",
      description:
        "Calculate DFI bounds from the consumption range and actual animal " +
        "weight using @vetwo/units '%' unit conversion (toBaseFactor 0.01).",
      operationType: "calculation",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/consumption/calculator.ts",
        filePath: "packages/core/calc/consumption/calculator.ts",
        exportedName: "calculateDailyFeedIntake",
        verified: true,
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
          validation: "Endpoints finite, non-negative, low ≤ high, unit '%'",
        },
        {
          inputId: "weightKg",
          name: "Animal Weight",
          description: "Actual animal weight in kilograms.",
          dataType: "number",
          unit: "kg",
          required: true,
          source: "caller",
          validation: "Must be finite and > 0",
        },
      ],
      outputs: [
        {
          outputId: "dfi-calculation",
          name: "DFI Calculation",
          description:
            "Daily feed intake range { lowEnd, highEnd, unit: 'kg/day' }.",
          dataType: "DailyFeedIntakeCalculation",
          unit: "kg/day",
          origin: "computed",
          consumerStepId: "HORSE_DFI-04",
        },
      ],
      dataSources: [],
      formulas: [
        {
          formulaId: "HORSE_DFI-FORMULA-01",
          name: "Daily Feed Intake Formula",
          expression: "DFI = (consumption / 100) × weight",
          variables: [
            {
              name: "consumption",
              unit: "%",
              description:
                "Consumption percentage of body weight (e.g. 1.5 = 1.5%).",
              source: "Horse consumption data (total range)",
            },
            {
              name: "weight",
              unit: "kg",
              description: "Actual animal weight in kilograms.",
              source: "Caller input",
            },
          ],
          inputRefs: ["consumption-range", "weightKg"],
          outputRefs: ["dfi-calculation"],
          unit: "kg/day",
          conversions: [
            {
              fromUnit: "%",
              toUnit: "fraction",
              operation:
                "toBaseFactor 0.01 via @vetwo/units Quantity.of(value, '%').toBase()",
              description:
                "Converts percentage points (1.5) to fraction (0.015).",
            },
          ],
          precision: undefined,
          roundingPolicy: "Full precision preserved; no rounding applied.",
          explanation:
            "The division by 100 is performed through the @vetwo/units '%' " +
            "unit (toBaseFactor 0.01), so no magic number appears in the " +
            "calculation code.",
        },
      ],
      validationRules: [
        "Weight must be finite and > 0 (INVALID_CONSUMPTION_WEIGHT)",
        "Range endpoints must be finite and non-negative (INVALID_CONSUMPTION_RANGE)",
        "Low end must not exceed high end (INVALID_CONSUMPTION_RANGE)",
        "Range unit must be '%' (INVALID_CONSUMPTION_RANGE)",
      ],
      preconditions: ["HORSE_DFI-02 succeeded"],
      successTransitions: ["HORSE_DFI-04"],
      failureTransitions: [],
      relatedSteps: [],
    },
    {
      stepId: "HORSE_DFI-04",
      order: 4,
      title: "Return DFI result",
      description:
        "Construct and return the DailyFeedIntakeResult with species, " +
        "status ID, weight, consumption range, and DFI range.",
      operationType: "orchestration",
      implementationRef: {
        package: "@vetwo/feed-core",
        module: "calc/consumption/workflow.ts",
        filePath: "packages/core/calc/consumption/workflow.ts",
        exportedName: "dailyFeedIntake",
        verified: true,
      },
      inputs: [
        {
          inputId: "species",
          name: "Species Identifier",
          description: "Original caller input.",
          dataType: "string",
          unit: undefined,
          required: true,
          source: "caller",
          validation: "Equals 'horse'",
        },
        {
          inputId: "status",
          name: "Resolved Status ID",
          description:
            "Original caller input (resolved by resolveAnimalStatus externally).",
          dataType: "string",
          unit: undefined,
          required: true,
          source: "caller",
          validation: "Non-empty string",
        },
        {
          inputId: "weightKg",
          name: "Animal Weight",
          description: "Original caller input.",
          dataType: "number",
          unit: "kg",
          required: true,
          source: "caller",
          validation: "Finite and > 0",
        },
        {
          inputId: "consumption-range",
          name: "Consumption Range",
          description: "Output from HORSE_DFI-02.",
          dataType: "ConsumptionRange",
          unit: "%",
          required: true,
          source: "previous-step",
          validation: "Valid range",
        },
        {
          inputId: "dfi-calculation",
          name: "DFI Calculation",
          description: "Output from HORSE_DFI-03.",
          dataType: "DailyFeedIntakeCalculation",
          unit: "kg/day",
          required: true,
          source: "previous-step",
          validation: "Valid calculation",
        },
      ],
      outputs: [
        {
          outputId: "dfi-result",
          name: "Daily Feed Intake Result",
          description:
            "DailyFeedIntakeResult { species, statusId, weightKg, consumptionRange, dailyFeedIntake }.",
          dataType: "DailyFeedIntakeResult",
          unit: undefined,
          origin: "constructed",
          consumerStepId: undefined,
        },
      ],
      dataSources: [],
      formulas: [],
      validationRules: [
        "Result is Object.freeze()d",
        "Errors from HORSE_DFI-02/HORSE_DFI-03 propagate with original codes",
      ],
      preconditions: ["HORSE_DFI-03 succeeded"],
      successTransitions: [],
      failureTransitions: [],
      relatedSteps: [],
      educationalExplanation:
        "Terminal step. Does NOT call resolveAnimalStatus() — the resolved " +
        "status ID is received as input. E2E integration calls " +
        "resolveAnimalStatus() separately and passes the result here.",
    },
  ],
};
