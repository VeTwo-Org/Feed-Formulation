//==========================================================================================//
//  Educational Explanation Metadata — Horse DFI                                            //
//  Human-authored educational explanations linked to the HORSE_DFI canonical definition.   //
//  Separate from canonical W2 definitions; references stable workflow and step IDs.        //
//==========================================================================================//

import type { EducationalWorkflow } from "./schema";

export const HORSE_DFI_EDUCATIONAL: EducationalWorkflow = {
  workflowId: "HORSE_DFI",
  title: "Horse Daily Feed Intake",
  domain: "consumption",
  introduction:
    "The Horse Daily Feed Intake (DFI) workflow calculates how much feed a " +
    "horse should eat each day, expressed as a range in kilograms per day. " +
    "It takes a resolved horse status, the horse's weight, and a consumption " +
    "range (percentage of body weight) from the canonical horse consumption " +
    "data, then applies a unit conversion and multiplication to produce the " +
    "daily feed intake range.",
  learningObjectives: [
    "Explain what daily feed intake (DFI) means and why it matters.",
    "Describe how the consumption range is retrieved from horse consumption data.",
    "Explain how percentage values are converted to fractions using @vetwo/units.",
    "Calculate the low-end and high-end DFI from a consumption range and weight.",
    "Interpret the DFI result as a range in kg/day.",
  ],
  prerequisites: [
    "Understanding of percentages and their conversion to fractions.",
    "Basic multiplication and unit handling (kg, %).",
    "Familiarity with the concept of body-weight-relative feed intake.",
  ],
  overview:
    "The workflow has four steps: (1) validate that the species is horse, " +
    "(2) look up the total consumption range for the resolved horse status " +
    "from canonical consumption data, (3) calculate the DFI range from the " +
    "consumption range and the horse's weight using a percentage-to-fraction " +
    "conversion, and (4) construct and return the DFI result. The workflow " +
    "does not resolve animal status itself — it expects a resolved status ID " +
    "as input.",
  diagramReference: "docs/diagrams/HORSE_DFI.svg",
  steps: [
    {
      stepId: "HORSE_DFI-01",
      stepNumber: 1,
      title: "Validate species",
      learningObjective:
        "Understand why species validation is the first step and what happens when it fails.",
      purpose:
        "Confirm that the caller is requesting a horse DFI calculation. " +
        "The DFI workflow is horse-specific and cannot be applied to other species.",
      whyNecessary:
        "DFI calculations are species-specific. Different species have different " +
        "metabolism, digestive systems, and feed intake patterns. Running a horse " +
        "DFI formula on a non-horse would produce scientifically invalid results.",
      inputs: [
        {
          inputId: "species",
          name: "Species Identifier",
          meaning:
            "The species of the animal for which DFI is being calculated.",
          expectedType: "string",
          required: true,
          source: "user",
          validation: "Must equal 'horse'",
          usage:
            "Compared against the literal string 'horse'. If it does not match, " +
            "the workflow rejects with UNSUPPORTED_SPECIES and stops.",
        },
      ],
      inputOrigins: ["Provided directly by the caller as a function argument."],
      logicalExplanation:
        "The workflow receives a species string from the caller and checks " +
        "whether it exactly equals 'horse'. This is a gatekeeping step: all " +
        "subsequent steps assume horse-specific data and formulas. If the " +
        "species is not 'horse', the workflow returns an error immediately " +
        "without accessing any consumption data or performing calculations.",
      validationRules: ["species must equal 'horse'"],
      failureConditions: [
        "Species is not 'horse' → UNSUPPORTED_SPECIES error, workflow stops.",
      ],
      commonMistakes: [
        "Assuming the workflow works for all species — it is horse-only.",
        "Passing species as a number or object instead of a string.",
      ],
      relationshipWithNextStep:
        "If validation passes, the species value 'horse' is passed to HORSE_DFI-02 " +
        "to look up horse-specific consumption data.",
      completeness: "complete",
      missingFields: [],
    },
    {
      stepId: "HORSE_DFI-02",
      stepNumber: 2,
      title: "Resolve consumption range",
      learningObjective:
        "Understand how consumption data is retrieved from canonical sources and what the total range represents.",
      purpose:
        "Look up the total consumption range (percentage of body weight) for " +
        "the resolved horse status from the canonical horse consumption dataset.",
      whyNecessary:
        "The DFI calculation needs to know what percentage of body weight a " +
        "horse of a given status typically eats. This percentage comes from " +
        "authoritative consumption data, not from the caller.",
      inputs: [
        {
          inputId: "species",
          name: "Species Identifier",
          meaning: "Confirmed species from HORSE_DFI-01.",
          expectedType: "string",
          required: true,
          source: "previous-step",
          validation: "Must equal 'horse'",
          usage: "Confirms the lookup is for horse data.",
        },
        {
          inputId: "status",
          name: "Resolved Status ID",
          meaning:
            "The horse status identifier resolved by resolveAnimalStatus() " +
            "(a separate workflow called by the caller before this one).",
          expectedType: "string",
          required: true,
          source: "user",
          validation: "Must exist in Horse consumption data",
          usage:
            "Used as the key to look up the consumption range in the canonical " +
            "horse consumption dataset.",
        },
      ],
      inputOrigins: [
        "species: output from HORSE_DFI-01.",
        "status: provided by the caller (resolved externally by resolveAnimalStatus()).",
      ],
      logicalExplanation:
        "The workflow looks up the resolved status ID in the canonical horse " +
        "consumption dataset (data/horse/consumption.json). It retrieves the " +
        "'total' consumption range — a low and high percentage of body weight. " +
        "The 'forage' and 'concentrate' ranges are intentionally ignored; only " +
        "the total range is used for DFI. If the status ID is not found in the " +
        "dataset, the workflow rejects with HORSE_STATUS_NOT_FOUND.",
      dataSource: {
        category: "canonical",
        sourceName: "data/horse/consumption.json",
        sourcePath: "data/horse/consumption.json",
        fields: ["statusId", "total", "unit"],
        description: "Canonical Horse consumption dataset (37 statuses).",
      },
      retrievalExplanation:
        "The status ID is used as a key into the consumption dataset. " +
        "For example, the status 'adult_average' maps to a total range of " +
        "[1.5, 2] percent. The lookup returns both endpoints of the range " +
        "as a { lowEnd, highEnd, unit: '%' } structure.",
      validationRules: [
        "Species must be 'horse' (UNSUPPORTED_SPECIES).",
        "Status must exist in provider data (HORSE_STATUS_NOT_FOUND).",
        "Range must be well-formed (two finite non-negative numbers, low ≤ high).",
      ],
      failureConditions: [
        "Status not found in consumption data → HORSE_STATUS_NOT_FOUND error.",
        "Range malformed → INVALID_CONSUMPTION_RANGE error.",
      ],
      commonMistakes: [
        "Confusing 'total' with 'forage' or 'concentrate' — only total is used.",
        "Assuming the status ID can be any string — it must match a dataset key.",
      ],
      outputInterpretation:
        "The consumption range is a low-to-high percentage of body weight " +
        "(e.g. 1.5–2% means the horse eats 1.5% to 2% of its body weight daily).",
      relationshipWithNextStep:
        "The consumption range and its unit ('%') are passed to HORSE_DFI-03 " +
        "for the DFI calculation.",
      completeness: "complete",
      missingFields: [],
    },
    {
      stepId: "HORSE_DFI-03",
      stepNumber: 3,
      title: "Calculate daily feed intake",
      learningObjective:
        "Understand how percentage values are converted to fractions and how " +
        "the DFI range is calculated from consumption and weight.",
      purpose:
        "Calculate the daily feed intake range in kg/day from the consumption " +
        "range and the horse's actual weight.",
      whyNecessary:
        "The consumption range is a percentage of body weight. To get the " +
        "actual feed amount in kilograms, the percentage must be converted to " +
        "a fraction and multiplied by the horse's weight.",
      inputs: [
        {
          inputId: "consumption-range",
          name: "Consumption Range",
          meaning:
            "Total consumption range { lowEnd, highEnd, unit: '%' } from HORSE_DFI-02.",
          expectedType: "ConsumptionRange",
          unit: "%",
          required: true,
          source: "previous-step",
          validation: "Endpoints finite, non-negative, low ≤ high, unit '%'",
          usage:
            "Each endpoint is converted from percentage to fraction, then " +
            "multiplied by the weight to produce the DFI range in kg/day.",
        },
        {
          inputId: "weightKg",
          name: "Animal Weight",
          meaning: "The horse's actual weight in kilograms.",
          expectedType: "number",
          unit: "kg",
          required: true,
          source: "user",
          validation: "Must be finite and > 0",
          usage:
            "Multiplied by each consumption fraction endpoint to produce the " +
            "low-end and high-end DFI in kg/day.",
        },
      ],
      inputOrigins: [
        "consumption-range: output from HORSE_DFI-02.",
        "weightKg: provided directly by the caller as a function argument.",
      ],
      logicalExplanation:
        "The workflow applies the DFI formula to both endpoints of the " +
        "consumption range. Each percentage endpoint is converted to a fraction " +
        "(divided by 100) using @vetwo/units '%' unit handling (toBaseFactor " +
        "0.01), then multiplied by the weight. This preserves the range as a " +
        "low-to-high pair in kg/day.",
      formula: {
        formulaId: "HORSE_DFI-FORMULA-01",
        name: "Daily Feed Intake Formula",
        purpose:
          "Convert a consumption percentage of body weight into a daily feed " +
          "intake mass in kg/day.",
        expression: "DFI = (consumption / 100) × weight",
        symbols: [
          {
            name: "DFI",
            meaning: "Daily feed intake",
            unit: "kg/day",
          },
          {
            name: "consumption",
            meaning: "Consumption percentage of body weight",
            unit: "%",
          },
          {
            name: "weight",
            meaning: "Animal weight",
            unit: "kg",
          },
        ],
        inputValues: [
          {
            symbol: "consumption",
            value: "1.5–2 (example, % of body weight)",
            source: "Example from canonical adult_average status total range",
          },
          {
            symbol: "weight",
            value: "400 (example, kg)",
            source: "Synthetic example value — not from runtime execution",
          },
        ],
        substitution:
          "DFI_low = (1.5 / 100) × 400 = 6 kg/day\n" +
          "DFI_high = (2.0 / 100) × 400 = 8 kg/day",
        intermediateResults: [
          {
            step: "Convert low end",
            expression: "1.5% → 0.015",
            result: "0.015",
            unit: "fraction",
          },
          {
            step: "Convert high end",
            expression: "2.0% → 0.020",
            result: "0.020",
            unit: "fraction",
          },
          {
            step: "Calculate low-end DFI",
            expression: "0.015 × 400 kg",
            result: "6",
            unit: "kg/day",
          },
          {
            step: "Calculate high-end DFI",
            expression: "0.020 × 400 kg",
            result: "8",
            unit: "kg/day",
          },
        ],
        finalResult: "6–8",
        finalUnit: "kg/day",
        interpretation:
          "A 400 kg horse with adult_average status eats between 6 and 8 " +
          "kg of feed per day. The result is a range because the consumption " +
          "data provides a low-to-high range, not a single value.",
        precision:
          "Full precision preserved; no rounding applied. The division by 100 " +
          "is performed through @vetwo/units '%' unit (toBaseFactor 0.01).",
        ranges: ["1.5–2% consumption", "6–8 kg/day DFI (example)"],
      },
      validationRules: [
        "Weight must be finite and > 0 (INVALID_CONSUMPTION_WEIGHT).",
        "Range endpoints must be finite and non-negative (INVALID_CONSUMPTION_RANGE).",
        "Low end must not exceed high end (INVALID_CONSUMPTION_RANGE).",
        "Range unit must be '%' (INVALID_CONSUMPTION_RANGE).",
      ],
      failureConditions: [
        "Weight ≤ 0 or non-finite → INVALID_CONSUMPTION_WEIGHT error.",
        "Range endpoints invalid → INVALID_CONSUMPTION_RANGE error.",
      ],
      commonMistakes: [
        "Forgetting to convert percentage to fraction before multiplying.",
        "Treating the range as a single average value instead of low-to-high.",
        "Assuming the example weight (400 kg) is a required or default value.",
      ],
      outputInterpretation:
        "The DFI result is a range in kg/day, representing the minimum and " +
        "maximum daily feed intake for the horse at the given status and weight.",
      relationshipWithNextStep:
        "The DFI calculation result is passed to HORSE_DFI-04 to construct " +
        "the final DFI result object.",
      completeness: "complete",
      missingFields: [],
    },
    {
      stepId: "HORSE_DFI-04",
      stepNumber: 4,
      title: "Return DFI result",
      learningObjective:
        "Understand how the final DFI result is structured and returned to the caller.",
      purpose:
        "Construct and return the DailyFeedIntakeResult with all relevant " +
        "information: species, status ID, weight, consumption range, and DFI range.",
      whyNecessary:
        "The caller needs a structured result that includes not just the DFI " +
        "range but also the context (species, status, weight, consumption " +
        "range) needed to interpret and use the result downstream.",
      inputs: [
        {
          inputId: "species",
          name: "Species Identifier",
          meaning: "Original caller input.",
          expectedType: "string",
          unit: undefined,
          required: true,
          source: "user",
          validation: "Equals 'horse'",
          usage: "Included in the result for caller reference.",
        },
        {
          inputId: "status",
          name: "Resolved Status ID",
          meaning: "Original caller input (resolved externally).",
          expectedType: "string",
          unit: undefined,
          required: true,
          source: "user",
          validation: "Non-empty string",
          usage: "Included in the result for caller reference.",
        },
        {
          inputId: "weightKg",
          name: "Animal Weight",
          meaning: "Original caller input.",
          expectedType: "number",
          unit: "kg",
          required: true,
          source: "user",
          validation: "Finite and > 0",
          usage: "Included in the result for caller reference.",
        },
        {
          inputId: "consumption-range",
          name: "Consumption Range",
          meaning: "Output from HORSE_DFI-02.",
          expectedType: "ConsumptionRange",
          unit: "%",
          required: true,
          source: "previous-step",
          validation: "Valid range",
          usage: "Included in the result for caller reference.",
        },
        {
          inputId: "dfi-calculation",
          name: "DFI Calculation",
          meaning: "Output from HORSE_DFI-03.",
          expectedType: "DailyFeedIntakeCalculation",
          unit: "kg/day",
          required: true,
          source: "previous-step",
          validation: "Valid calculation",
          usage: "The daily feed intake range in kg/day.",
        },
      ],
      inputOrigins: [
        "species, status, weightKg: original caller inputs.",
        "consumption-range: output from HORSE_DFI-02.",
        "dfi-calculation: output from HORSE_DFI-03.",
      ],
      logicalExplanation:
        "The workflow constructs a DailyFeedIntakeResult object containing " +
        "the species, status ID, weight, consumption range, and DFI range. " +
        "The result is Object.freeze()d to prevent mutation. Errors from " +
        "HORSE_DFI-02 or HORSE_DFI-03 propagate with their original error codes.",
      validationRules: [
        "Result is Object.freeze()d.",
        "Errors from HORSE_DFI-02/HORSE_DFI-03 propagate with original codes.",
      ],
      failureConditions: ["Errors from previous steps propagate unchanged."],
      commonMistakes: [
        "Assuming this step recalculates DFI — it only assembles the result.",
        "Expecting this step to resolve animal status — it does not.",
      ],
      outputInterpretation:
        "The final DailyFeedIntakeResult contains all information needed to " +
        "interpret the DFI: the horse's species, status, weight, the " +
        "consumption range used, and the calculated DFI range in kg/day.",
      relationshipWithNextStep:
        "Terminal step — no next step. The result is returned to the caller.",
      completeness: "complete",
      missingFields: [],
    },
  ],
  summary:
    "The Horse Daily Feed Intake workflow takes a resolved horse status, " +
    "the horse's weight, and looks up the consumption range from canonical " +
    "data. It converts the consumption percentage to a fraction, multiplies " +
    "by weight, and returns the DFI range in kg/day. The result is a range " +
    "because consumption data provides low-to-high endpoints.",
  glossary: [
    {
      term: "DFI",
      definition:
        "Daily Feed Intake — the amount of feed an animal eats per day, in kg/day.",
    },
    {
      term: "Consumption range",
      definition:
        "A low-to-high percentage of body weight that an animal of a given status typically eats.",
    },
    {
      term: "Resolved status ID",
      definition:
        "A status identifier resolved by resolveAnimalStatus() from the Animal Status workflow.",
    },
    {
      term: "toBaseFactor",
      definition:
        "@vetwo/units conversion factor; for '%', 0.01 converts percentage points to a fraction.",
    },
  ],
  relatedWorkflows: ["ANIMAL_STATUS"],
  references: [
    "data/horse/consumption.json — Canonical horse consumption dataset.",
    "@vetwo/units — Unit handling library for percentage-to-fraction conversion.",
  ],
  completeness: "complete",
  missingFields: [],
};
