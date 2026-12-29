// calc/formulation/types.ts
function isPresent(analysis) {
  return analysis.kind === "present";
}
function isMissing(analysis) {
  return analysis.kind === "missing";
}
function isNotAvailable(analysis) {
  return analysis.kind === "notAvailable";
}
var __validatedFormulationInputBrand = /* @__PURE__ */ Symbol(
  "__validatedFormulationInput"
);

// calc/formulation/errors.ts
var FormulationErrorCode = {
  // Animal context
  MISSING_ANIMAL_CONTEXT: "MISSING_ANIMAL_CONTEXT",
  UNSUPPORTED_SPECIES: "UNSUPPORTED_SPECIES",
  // Requirements
  MISSING_CP_REQUIREMENT: "MISSING_CP_REQUIREMENT",
  MISSING_DE_REQUIREMENT: "MISSING_DE_REQUIREMENT",
  MISSING_DFI_LOWER: "MISSING_DFI_LOWER",
  MISSING_DFI_UPPER: "MISSING_DFI_UPPER",
  DFI_LOWER_GT_UPPER: "DFI_LOWER_GT_UPPER",
  // Feed selection
  EMPTY_FEED_LIST: "EMPTY_FEED_LIST",
  UNKNOWN_FEED_ID: "UNKNOWN_FEED_ID",
  DUPLICATE_FEED_ID: "DUPLICATE_FEED_ID",
  MISSING_CLASSIFICATION: "MISSING_CLASSIFICATION",
  // Feed analysis
  MISSING_CP_ANALYSIS: "MISSING_CP_ANALYSIS",
  MISSING_DE_ANALYSIS: "MISSING_DE_ANALYSIS",
  MISSING_DRY_MATTER: "MISSING_DRY_MATTER",
  // Units and bases
  UNKNOWN_UNIT: "UNKNOWN_UNIT",
  UNSUPPORTED_MEASUREMENT_BASIS: "UNSUPPORTED_MEASUREMENT_BASIS",
  INCOMPATIBLE_UNIT_CONVERSION: "INCOMPATIBLE_UNIT_CONVERSION",
  // Numeric validity
  NON_FINITE_NUMERIC_VALUE: "NON_FINITE_NUMERIC_VALUE",
  NEGATIVE_QUANTITY_OR_ANALYSIS: "NEGATIVE_QUANTITY_OR_ANALYSIS",
  INVALID_DRY_MATTER_FRACTION: "INVALID_DRY_MATTER_FRACTION",
  // Energy system
  ENERGY_SYSTEM_MISMATCH: "ENERGY_SYSTEM_MISMATCH",
  AMBIGUOUS_REQUIREMENT_SEMANTICS: "AMBIGUOUS_REQUIREMENT_SEMANTICS",
  // Capability
  UNSUPPORTED_CAPABILITY: "UNSUPPORTED_CAPABILITY",
  // Phase 03 — horse requirements / DFI adapter
  AMBIGUOUS_REQUIREMENT_SELECTION: "AMBIGUOUS_REQUIREMENT_SELECTION",
  NON_CANONICAL_REQUIREMENT_KEY: "NON_CANONICAL_REQUIREMENT_KEY",
  UNKNOWN_REQUIREMENT_SEMANTICS: "UNKNOWN_REQUIREMENT_SEMANTICS",
  INVALID_REQUIREMENT_VALUE: "INVALID_REQUIREMENT_VALUE",
  UNSUPPORTED_HORSE_SCENARIO: "UNSUPPORTED_HORSE_SCENARIO",
  UNRESOLVED_MEASUREMENT_BASIS: "UNRESOLVED_MEASUREMENT_BASIS",
  UPSTREAM_DOMAIN_FAILURE: "UPSTREAM_DOMAIN_FAILURE",
  UPSTREAM_STATUS_FAILURE: "UPSTREAM_STATUS_FAILURE",
  // Phase 04 — formulation request assembly
  MISSING_REQUEST_ID: "MISSING_REQUEST_ID",
  INVALID_REQUEST_ID: "INVALID_REQUEST_ID",
  UNSUPPORTED_REQUEST_SCHEMA_VERSION: "UNSUPPORTED_REQUEST_SCHEMA_VERSION",
  INVALID_SELECTED_ITEM_ID: "INVALID_SELECTED_ITEM_ID",
  INVALID_SOURCE_FEED_IDENTITY: "INVALID_SOURCE_FEED_IDENTITY",
  MISSING_FEED_SOURCE_REFERENCE: "MISSING_FEED_SOURCE_REFERENCE",
  DUPLICATE_SELECTED_ITEM_ID: "DUPLICATE_SELECTED_ITEM_ID",
  DUPLICATE_SOURCE_FEED_IDENTITY: "DUPLICATE_SOURCE_FEED_IDENTITY",
  CONFLICTING_SOURCE_FEED_IDENTITY: "CONFLICTING_SOURCE_FEED_IDENTITY",
  FEED_ID_SHARED_ACROSS_NAMESPACES: "FEED_ID_SHARED_ACROSS_NAMESPACES",
  UNRESOLVED_FEED_CLASSIFICATION: "UNRESOLVED_FEED_CLASSIFICATION",
  MISSING_FEED_CP_ANALYSIS: "MISSING_FEED_CP_ANALYSIS",
  MISSING_FEED_DE_ANALYSIS: "MISSING_FEED_DE_ANALYSIS",
  MISSING_FEED_DM_ANALYSIS: "MISSING_FEED_DM_ANALYSIS",
  INVALID_FEED_NUTRIENT_ANALYSIS: "INVALID_FEED_NUTRIENT_ANALYSIS",
  AMBIGUOUS_FEED_NUTRIENT_ANALYSIS: "AMBIGUOUS_FEED_NUTRIENT_ANALYSIS",
  UNKNOWN_FEED_NUTRIENT_UNIT: "UNKNOWN_FEED_NUTRIENT_UNIT",
  UNSUPPORTED_FEED_MEASUREMENT_BASIS: "UNSUPPORTED_FEED_MEASUREMENT_BASIS",
  MISSING_HORSE_SNAPSHOT: "MISSING_HORSE_SNAPSHOT",
  INCOMPLETE_HORSE_SNAPSHOT: "INCOMPLETE_HORSE_SNAPSHOT",
  UNRESOLVED_CP_REQUIREMENT: "UNRESOLVED_CP_REQUIREMENT",
  UNRESOLVED_DE_REQUIREMENT: "UNRESOLVED_DE_REQUIREMENT",
  UNRESOLVED_DFI_LOWER: "UNRESOLVED_DFI_LOWER",
  UNRESOLVED_DFI_UPPER: "UNRESOLVED_DFI_UPPER",
  UNSUPPORTED_FORMULATION_SETTING: "UNSUPPORTED_FORMULATION_SETTING",
  // Phase 05 — request validation
  INVALID_REQUEST_STRUCTURE: "INVALID_REQUEST_STRUCTURE",
  INCONSISTENT_REQUEST_COMPLETENESS: "INCONSISTENT_REQUEST_COMPLETENESS",
  INCONSISTENT_HORSE_REFERENCE: "INCONSISTENT_HORSE_REFERENCE",
  INCONSISTENT_REQUIREMENT_OBSERVATION: "INCONSISTENT_REQUIREMENT_OBSERVATION",
  FEED_INPUT_MUTATED: "FEED_INPUT_MUTATED",
  INVALID_FEED_DM_VALUE: "INVALID_FEED_DM_VALUE",
  MISSING_REQUIREMENT_OBSERVATIONS: "MISSING_REQUIREMENT_OBSERVATIONS",
  // Phase 06 — unit/basis normalization
  QUANTITY_BASIS_NOT_DECLARED: "QUANTITY_BASIS_NOT_DECLARED",
  UNSUPPORTED_QUANTITY_BASIS: "UNSUPPORTED_QUANTITY_BASIS",
  MISSING_DM_FOR_NORMALIZATION: "MISSING_DM_FOR_NORMALIZATION",
  NORMALIZATION_BASIS_CONFLICT: "NORMALIZATION_BASIS_CONFLICT",
  // Phase 10 — CP/DE nutrient constraints
  UNSUPPORTED_REQUIREMENT_SEMANTICS: "UNSUPPORTED_REQUIREMENT_SEMANTICS",
  UNRESOLVED_REQUIREMENT_TIME_BASIS: "UNRESOLVED_REQUIREMENT_TIME_BASIS",
  MISSING_COEFFICIENT_SET: "MISSING_COEFFICIENT_SET",
  MISSING_VARIABLE_SET: "MISSING_VARIABLE_SET",
  MISSING_NUTRIENT_COEFFICIENT: "MISSING_NUTRIENT_COEFFICIENT",
  UNKNOWN_NUTRIENT_ID: "UNKNOWN_NUTRIENT_ID",
  UNKNOWN_COEFFICIENT_ITEM_ID: "UNKNOWN_COEFFICIENT_ITEM_ID",
  MISSING_COEFFICIENT_VARIABLE_ASSOCIATION: "MISSING_COEFFICIENT_VARIABLE_ASSOCIATION",
  INCONSISTENT_SELECTED_ITEM_IDENTITY: "INCONSISTENT_SELECTED_ITEM_IDENTITY",
  UNSUPPORTED_VARIABLE_QUANTITY: "UNSUPPORTED_VARIABLE_QUANTITY",
  // Phase 11 — solver-independent model assembly
  INVALID_MODEL_INPUT: "INVALID_MODEL_INPUT",
  MISSING_DFI_CONSTRAINT: "MISSING_DFI_CONSTRAINT",
  MISSING_CP_CONSTRAINT: "MISSING_CP_CONSTRAINT",
  MISSING_DE_CONSTRAINT: "MISSING_DE_CONSTRAINT",
  DUPLICATE_MODEL_ID: "DUPLICATE_MODEL_ID",
  UNKNOWN_MODEL_VARIABLE: "UNKNOWN_MODEL_VARIABLE",
  MISSING_OBJECTIVE_POLICY: "MISSING_OBJECTIVE_POLICY",
  OBJECTIVE_POLICY_UNRESOLVED: "OBJECTIVE_POLICY_UNRESOLVED",
  UNSUPPORTED_OBJECTIVE_TYPE: "UNSUPPORTED_OBJECTIVE_TYPE",
  UNSUPPORTED_OBJECTIVE_DIRECTION: "UNSUPPORTED_OBJECTIVE_DIRECTION",
  MISSING_OBJECTIVE_COEFFICIENT: "MISSING_OBJECTIVE_COEFFICIENT",
  NON_FINITE_OBJECTIVE_COEFFICIENT: "NON_FINITE_OBJECTIVE_COEFFICIENT",
  INCOMPATIBLE_OBJECTIVE_CURRENCY: "INCOMPATIBLE_OBJECTIVE_CURRENCY",
  INCOMPATIBLE_OBJECTIVE_QUANTITY_BASIS: "INCOMPATIBLE_OBJECTIVE_QUANTITY_BASIS",
  MISSING_PRICE_CONVERSION: "MISSING_PRICE_CONVERSION",
  MISSING_COST_CONTRACT: "MISSING_COST_CONTRACT",
  INVALID_MODEL_BOUNDS: "INVALID_MODEL_BOUNDS",
  INCONSISTENT_MODEL_IDENTITY: "INCONSISTENT_MODEL_IDENTITY",
  UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY: "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
  // Phase 12 — solver-independent pre-solve validation
  MODEL_INFEASIBLE_PROVEN: "MODEL_INFEASIBLE_PROVEN",
  OBJECTIVE_UNBOUNDED: "OBJECTIVE_UNBOUNDED",
  // Phase 13 — HiGHS solver adapter and result contract
  SOLVER_INVALID_OPTIONS: "SOLVER_INVALID_OPTIONS",
  SOLVER_GATE_NOT_READY: "SOLVER_GATE_NOT_READY",
  SOLVER_TRANSLATION_FAILED: "SOLVER_TRANSLATION_FAILED",
  SOLVER_BACKEND_UNAVAILABLE: "SOLVER_BACKEND_UNAVAILABLE",
  SOLVER_RESULT_MALFORMED: "SOLVER_RESULT_MALFORMED",
  SOLVER_VERIFICATION_FAILED: "SOLVER_VERIFICATION_FAILED",
  SOLVER_STATUS_UNSUPPORTED: "SOLVER_STATUS_UNSUPPORTED",
  // Phase 14 — solver-independent result reconstruction and numerical verification
  MODEL_IDENTITY_UNAVAILABLE: "MODEL_IDENTITY_UNAVAILABLE",
  RECONSTRUCTION_CONSTRAINT_VIOLATION: "RECONSTRUCTION_CONSTRAINT_VIOLATION",
  RECONSTRUCTION_OBJECTIVE_MISMATCH: "RECONSTRUCTION_OBJECTIVE_MISMATCH",
  RECONSTRUCTION_POLICY_VIOLATION: "RECONSTRUCTION_POLICY_VIOLATION",
  RECONSTRUCTION_NUMERICAL_POLICY_UNAVAILABLE: "RECONSTRUCTION_NUMERICAL_POLICY_UNAVAILABLE",
  RECONSTRUCTION_NUMERICAL_VERIFICATION_FAILED: "RECONSTRUCTION_NUMERICAL_VERIFICATION_FAILED",
  RECONSTRUCTION_RESULT_UNAVAILABLE: "RECONSTRUCTION_RESULT_UNAVAILABLE"
};
var FormulationError = class extends Error {
  code;
  severity;
  feedId;
  animalId;
  fieldPath;
  blocksProgression;
  source;
  constructor(entry) {
    super(entry.message);
    this.name = "FormulationError";
    this.code = entry.code;
    this.severity = entry.severity;
    this.feedId = entry.feedId;
    this.animalId = entry.animalId;
    this.fieldPath = entry.fieldPath;
    this.blocksProgression = entry.blocksProgression;
    this.source = entry.source;
  }
};
function fatalError(code, message, options) {
  return {
    code,
    severity: "fatal",
    feedId: options?.feedId,
    animalId: options?.animalId,
    fieldPath: options?.fieldPath,
    message,
    blocksProgression: true,
    source: options?.source,
    ...options?.variableId !== void 0 ? { variableId: options.variableId } : {},
    ...options?.constraintId !== void 0 ? { constraintId: options.constraintId } : {},
    ...options?.objectiveId !== void 0 ? { objectiveId: options.objectiveId } : {},
    ...options?.expected !== void 0 ? { expected: options.expected } : {},
    ...options?.actual !== void 0 ? { actual: options.actual } : {},
    ...options?.expectedUnit !== void 0 ? { expectedUnit: options.expectedUnit } : {},
    ...options?.actualUnit !== void 0 ? { actualUnit: options.actualUnit } : {},
    ...options?.basis !== void 0 ? { basis: options.basis } : {}
  };
}
function warningError(code, message, options) {
  return {
    code,
    severity: "warning",
    feedId: options?.feedId,
    animalId: options?.animalId,
    fieldPath: options?.fieldPath,
    message,
    blocksProgression: false,
    source: options?.source,
    ...options?.variableId !== void 0 ? { variableId: options.variableId } : {},
    ...options?.constraintId !== void 0 ? { constraintId: options.constraintId } : {},
    ...options?.objectiveId !== void 0 ? { objectiveId: options.objectiveId } : {},
    ...options?.expected !== void 0 ? { expected: options.expected } : {},
    ...options?.actual !== void 0 ? { actual: options.actual } : {},
    ...options?.expectedUnit !== void 0 ? { expectedUnit: options.expectedUnit } : {},
    ...options?.actualUnit !== void 0 ? { actualUnit: options.actualUnit } : {},
    ...options?.basis !== void 0 ? { basis: options.basis } : {}
  };
}

// calc/formulation/guards.ts
function assertPresent(analysis, options) {
  if (analysis.kind !== "present") {
    throw new FormulationError(
      fatalError(
        FormulationErrorCode.MISSING_CP_ANALYSIS,
        `Expected a present numeric analysis, received ${analysis.kind}`,
        {
          feedId: options?.feedId,
          fieldPath: options?.fieldPath,
          source: options?.source
        }
      )
    );
  }
}
function assertFiniteNumber(value, options) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new FormulationError(
      fatalError(
        FormulationErrorCode.NON_FINITE_NUMERIC_VALUE,
        `Expected a finite number, received ${JSON.stringify(value)}`,
        {
          feedId: options?.feedId,
          animalId: options?.animalId,
          fieldPath: options?.fieldPath,
          source: options?.source
        }
      )
    );
  }
}
function assertNonNegative(value, options) {
  if (value < 0) {
    throw new FormulationError(
      fatalError(
        FormulationErrorCode.NEGATIVE_QUANTITY_OR_ANALYSIS,
        `Expected a non-negative number, received ${value}`,
        {
          feedId: options?.feedId,
          animalId: options?.animalId,
          fieldPath: options?.fieldPath,
          source: options?.source
        }
      )
    );
  }
}
function assertValidDryMatterFraction(fraction, options) {
  assertFiniteNumber(fraction, options);
  if (fraction <= 0 || fraction > 1) {
    throw new FormulationError(
      fatalError(
        FormulationErrorCode.INVALID_DRY_MATTER_FRACTION,
        `Dry matter fraction must be in (0, 1], received ${fraction}`,
        {
          feedId: options?.feedId,
          fieldPath: options?.fieldPath,
          source: options?.source
        }
      )
    );
  }
}
var SUPPORTED_UNITS = /* @__PURE__ */ new Set([
  "kg",
  "kg/day",
  "kg DM/day",
  "g",
  "g/day",
  "g/kg",
  "g/kg DM",
  "Mcal",
  "Mcal/day",
  "Mcal/kg",
  "Mcal/kg DM",
  "%"
]);
function assertUnitSupported(unit, options) {
  if (!SUPPORTED_UNITS.has(unit)) {
    throw new FormulationError(
      fatalError(
        FormulationErrorCode.UNKNOWN_UNIT,
        `Unsupported unit symbol: "${unit}"`,
        {
          feedId: options?.feedId,
          fieldPath: options?.fieldPath,
          source: options?.source
        }
      )
    );
  }
}
var SUPPORTED_BASES = /* @__PURE__ */ new Set([
  "asFed",
  "DM"
]);
function assertBasisSupported(basis, options) {
  if (basis === void 0 || !SUPPORTED_BASES.has(basis)) {
    throw new FormulationError(
      fatalError(
        FormulationErrorCode.UNSUPPORTED_MEASUREMENT_BASIS,
        `Unsupported or missing measurement basis: ${String(basis)}`,
        {
          feedId: options?.feedId,
          fieldPath: options?.fieldPath,
          source: options?.source
        }
      )
    );
  }
}
function assertDfiBounds(lower, upper, options) {
  assertFiniteNumber(lower, options);
  assertFiniteNumber(upper, options);
  assertNonNegative(lower, options);
  assertNonNegative(upper, options);
  if (lower > upper) {
    throw new FormulationError(
      fatalError(
        FormulationErrorCode.DFI_LOWER_GT_UPPER,
        `DFI lower bound ${lower} exceeds upper bound ${upper}`,
        {
          animalId: options?.animalId,
          fieldPath: options?.fieldPath,
          source: options?.source
        }
      )
    );
  }
}

// calc/formulation/classification/types.ts
var RECOGNIZED_CLASSIFICATIONS = /* @__PURE__ */ new Set([
  "roughage",
  "energy",
  "protein",
  "mineral_calcium",
  "mineral_phosphorus"
]);
function isFeedClassification(value) {
  return typeof value === "string" && RECOGNIZED_CLASSIFICATIONS.has(value);
}

// calc/formulation/classification/classifier.ts
var CP_UNIT = "%";
var CP_BASIS = "asFed";
var DE_UNIT = "Mcal/kg";
var DE_BASIS = "asFed";
var DM_UNIT = "%";
var DM_BASIS = "asFed";
var SOURCE_DATASET = "data/horse/feeds.json";
var SOURCE_REF = "data/horse/feeds.json";
var SPECIES_SCOPE = "horse";
function buildNutrientDescriptor(value, fieldPath, unit, basis) {
  if (value === void 0 || value === null) {
    return {
      status: "missing",
      fieldPath,
      unit,
      basis,
      source: SOURCE_DATASET,
      diagnostic: {
        code: "MISSING_NUTRIENT_VALUE",
        message: `Nutrient field "${fieldPath}" is missing from feed record`,
        severity: "warning"
      }
    };
  }
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return {
      status: "invalid",
      fieldPath,
      unit,
      basis,
      source: SOURCE_DATASET,
      diagnostic: {
        code: "INVALID_NUTRIENT_VALUE",
        message: `Nutrient field "${fieldPath}" is not a finite number: ${JSON.stringify(value)}`,
        severity: "error"
      }
    };
  }
  if (value < 0) {
    return {
      status: "invalid",
      fieldPath,
      unit,
      basis,
      source: SOURCE_DATASET,
      diagnostic: {
        code: "NEGATIVE_NUTRIENT_VALUE",
        message: `Nutrient field "${fieldPath}" is negative: ${value}`,
        severity: "error"
      }
    };
  }
  return {
    status: "present",
    value,
    unit,
    basis,
    fieldPath,
    source: SOURCE_DATASET
  };
}
function buildCpDescriptor(value) {
  return buildNutrientDescriptor(value, "cp", CP_UNIT, CP_BASIS);
}
function buildDeDescriptor(value) {
  return buildNutrientDescriptor(value, "de", DE_UNIT, DE_BASIS);
}
function buildDryMatterDescriptor(value) {
  return buildNutrientDescriptor(value, "dm", DM_UNIT, DM_BASIS);
}
function normalizeTypeValues(type) {
  if (Array.isArray(type)) {
    return type.slice();
  }
  return [type];
}
function classifyTypeValues(values, feedId) {
  const recognized = values.filter((v) => {
    switch (v) {
      case "roughage":
      case "energy":
      case "protein":
      case "mineral_calcium":
      case "mineral_phosphorus":
        return true;
      default:
        return false;
    }
  });
  const unrecognized = values.filter((v) => !recognized.includes(v));
  const distinctRecognized = [...new Set(recognized)];
  if (values.length === 0) {
    return {
      status: "missing",
      diagnostics: [
        {
          code: "MISSING_CLASSIFICATION",
          message: `Feed "${feedId}" has no classification type field`,
          severity: "error"
        }
      ]
    };
  }
  if (unrecognized.length > 0) {
    return {
      status: "unknown",
      diagnostics: [
        {
          code: "UNKNOWN_CLASSIFICATION",
          message: `Feed "${feedId}" has unrecognized classification value(s): ${unrecognized.join(", ")}`,
          severity: "warning"
        }
      ]
    };
  }
  if (distinctRecognized.length > 1) {
    return {
      status: "conflicting",
      classification: distinctRecognized[0],
      conflictingValues: distinctRecognized,
      diagnostics: [
        {
          code: "CONFLICTING_CLASSIFICATION",
          message: `Feed "${feedId}" has multiple distinct classification values: ${distinctRecognized.join(", ")}`,
          severity: "warning"
        }
      ]
    };
  }
  return {
    status: "known",
    classification: distinctRecognized[0],
    diagnostics: []
  };
}
function classifyFeedType(type, feedId) {
  if (type === void 0 || type === null) {
    return {
      status: "missing",
      diagnostics: [
        {
          code: "MISSING_CLASSIFICATION",
          message: `Feed "${feedId}" has no classification type field`,
          severity: "error"
        }
      ]
    };
  }
  const values = normalizeTypeValues(type);
  return classifyTypeValues(values, feedId);
}
function classifyFeedRecord(record) {
  const { feedId, displayName, cp, de, dm, type } = record;
  const classification = classifyFeedType(type, feedId);
  const cpDescriptor = buildCpDescriptor(cp);
  const deDescriptor = buildDeDescriptor(de);
  const dryMatterDescriptor = buildDryMatterDescriptor(dm);
  const identity = {
    feedId,
    displayName,
    speciesScope: SPECIES_SCOPE,
    sourceDataset: SOURCE_DATASET,
    sourceRef: SOURCE_REF
  };
  return {
    identity,
    classification,
    cp: cpDescriptor,
    de: deDescriptor,
    dryMatter: dryMatterDescriptor,
    inputUnmutated: true
  };
}
function classifyFeedCatalog(records) {
  const classified = [];
  const diagnostics = [];
  for (const record of records) {
    const result = classifyFeedRecord(record);
    classified.push(result);
    if (result.classification.status !== "known") {
      for (const d of result.classification.diagnostics) {
        diagnostics.push({
          feedId: record.feedId,
          code: d.code,
          message: d.message,
          severity: d.severity
        });
      }
    }
  }
  return {
    classified,
    diagnostics,
    inputCount: records.length,
    classifiedCount: classified.length
  };
}

// ../feed-data-horse/dist/index.js
var feeds = {
  alfalfa_fresh_full_bloom: {
    ca: 0.488,
    cf: 7.2,
    cp: 4.6,
    de: 0.55,
    displayName: "Alfalfa Fresh, Full Bloom",
    dm: 23.8,
    ee: 0.6,
    lys: 0,
    p: 0.038,
    type: "roughage"
  },
  alfalfa_fresh_late_vegetation: {
    ca: 0.4,
    cf: 5,
    cp: 5.1,
    de: 0.68,
    displayName: "Alfalfa Fresh, Late Vegetation",
    dm: 23.2,
    ee: 0.7,
    lys: 0.29,
    p: 0.07,
    type: "roughage"
  },
  alfalfa_hay_early_bloom: {
    ca: 1.28,
    cf: 20.8,
    cp: 18,
    de: 2.24,
    displayName: "Alfalfa Hay, Early Bloom",
    dm: 90.5,
    ee: 2.6,
    lys: 0.81,
    p: 0.19,
    type: "roughage"
  },
  alfalfa_hay_full_bloom: {
    ca: 1.08,
    cf: 27.3,
    cp: 15.5,
    de: 1.97,
    displayName: "Alfalfa Hay, Full Bloom",
    dm: 90.9,
    ee: 1.8,
    lys: 0.79,
    p: 0.22,
    type: "roughage"
  },
  alfalfa_hay_midbloom: {
    ca: 1.24,
    cf: 25.5,
    cp: 17,
    de: 2.07,
    displayName: "Alfalfa Hay, Midbloom",
    dm: 91,
    ee: 2.4,
    lys: 0,
    p: 0.22,
    type: "roughage"
  },
  barley_grain: {
    ca: 0.05,
    cf: 4.9,
    cp: 11.7,
    de: 3.26,
    displayName: "Barley Grain",
    dm: 88.6,
    ee: 1.8,
    lys: 0.4,
    p: 0.34,
    type: "energy"
  },
  barley_hay: {
    ca: 0.21,
    cf: 23.6,
    cp: 7.8,
    de: 1.78,
    displayName: "Barley Hay",
    dm: 88.4,
    ee: 1.9,
    lys: 0,
    p: 0.25,
    type: "roughage"
  },
  barley_straw_horse: {
    ca: 0.27,
    cf: 37.8,
    cp: 4,
    de: 1.47,
    displayName: "Barley Straw, Horse",
    dm: 91.2,
    ee: 1.7,
    lys: 0,
    p: 0.06,
    type: "roughage"
  },
  barseem_green: {
    ca: 0.25,
    cf: 3.8,
    cp: 2.5,
    de: 0.42,
    displayName: "Barseem Green",
    dm: 18.4,
    ee: 0.6,
    lys: 0,
    p: 0.07,
    type: "roughage"
  },
  barseem_hay: {
    ca: 1.27,
    cf: 21,
    cp: 13.4,
    de: 2,
    displayName: "Barseem Hay",
    dm: 91.7,
    ee: 2.7,
    lys: 0,
    p: 0.28,
    type: "roughage"
  },
  beet: {
    ca: 0.62,
    cf: 18.2,
    cp: 8.9,
    de: 2.33,
    displayName: "Beet",
    dm: 91,
    ee: 0.5,
    lys: 0.54,
    p: 0.09,
    type: "energy"
  },
  bone_meal_horse: {
    ca: 30.71,
    cf: 0,
    cp: 0,
    de: 0,
    displayName: "Bone Meal, Horse",
    dm: 0,
    ee: 0,
    lys: 0,
    p: 12.86,
    type: "mineral_phosphorus"
  },
  calcium_arbonate: {
    ca: 39.39,
    cf: 0,
    cp: 0,
    de: 0,
    displayName: "Calcium Arbonate",
    dm: 0,
    ee: 0,
    lys: 0,
    p: 0,
    type: "mineral_calcium"
  },
  corn: {
    ca: 0.41,
    cf: 20.4,
    cp: 7.2,
    de: 1.67,
    displayName: "Corn",
    dm: 81,
    ee: 1.9,
    lys: 0,
    p: 0.2,
    type: "roughage"
  },
  corn_grain: {
    ca: 0.05,
    cf: 2.2,
    cp: 9.1,
    de: 3.38,
    displayName: "Corn Grain",
    dm: 88,
    ee: 3.6,
    lys: 0.25,
    p: 0.27,
    type: "energy"
  },
  corn_silage_horse: {
    ca: 0.09,
    cf: 7.2,
    cp: 2.4,
    de: 0.82,
    displayName: "Corn Silage, Horse",
    dm: 30.4,
    ee: 1,
    lys: 0.13,
    p: 0.07,
    type: "roughage"
  },
  corn_stove: {
    ca: 0.07,
    cf: 6,
    cp: 1.3,
    de: 0.46,
    displayName: "Corn Stove",
    dm: 22.7,
    ee: 0.4,
    lys: 0,
    p: 0.01,
    type: "roughage"
  },
  cotton_seeds: {
    ca: 0.17,
    cf: 12.2,
    cp: 41.3,
    de: 2.74,
    displayName: "Cotton Seeds",
    dm: 91,
    ee: 1.5,
    lys: 1.68,
    p: 1.11,
    type: "protein"
  },
  dicalcium_phosphate: {
    ca: 22,
    cf: 0,
    cp: 0,
    de: 0,
    displayName: "Dicalcium Phosphate",
    dm: 0,
    ee: 0,
    lys: 0,
    p: 19.03,
    type: ["mineral_phosphorus", "mineral_calcium"]
  },
  fats_animal: {
    ca: 0,
    cf: 0,
    cp: 0,
    de: 7.94,
    displayName: "Fats, Animal",
    dm: 99.2,
    ee: 98.4,
    lys: 0,
    p: 0,
    type: "energy"
  },
  fats_oil_vegetable: {
    ca: 0,
    cf: 0,
    cp: 0,
    de: 8.98,
    displayName: "Fats, Oil Vegetable",
    dm: 99.8,
    ee: 99.7,
    lys: 0,
    p: 0,
    type: "energy"
  },
  fish_menhaden: {
    ca: 5.01,
    cf: 0.7,
    cp: 62.2,
    de: 2.93,
    displayName: "Fish Meal, Menhaden",
    dm: 91.7,
    ee: 9.8,
    lys: 4.74,
    p: 2.87,
    type: "protein"
  },
  horse_beans: {
    ca: 0.13,
    cf: 8.2,
    cp: 25.7,
    de: 3.23,
    displayName: "Horse Beans",
    dm: 87.5,
    ee: 1.4,
    lys: 0,
    p: 0.54,
    type: "protein"
  },
  limestone: {
    ca: 34,
    cf: 0,
    cp: 0,
    de: 0,
    displayName: "Limestone",
    dm: 0,
    ee: 0,
    lys: 0,
    p: 0,
    type: "mineral_calcium"
  },
  linseed_meal: {
    ca: 0.39,
    cf: 9.1,
    cp: 34.6,
    de: 2.74,
    displayName: "Linseed Meal",
    dm: 90.2,
    ee: 1.4,
    lys: 1.16,
    p: 0.8,
    type: "protein"
  },
  millet_horse: {
    ca: 0,
    cf: 6.5,
    cp: 2.1,
    de: 0.35,
    displayName: "Millet, Horse",
    dm: 20.7,
    ee: 0.6,
    lys: 0,
    p: 0,
    type: "roughage"
  },
  molasses: {
    ca: 0.74,
    cf: 0.4,
    cp: 4.3,
    de: 2.6,
    displayName: "Molasses",
    dm: 74.3,
    ee: 0.2,
    lys: 0,
    p: 0.08,
    type: "energy"
  },
  oats_grain: {
    ca: 0.08,
    cf: 10.7,
    cp: 11.8,
    de: 2.85,
    displayName: "Oats Grain",
    dm: 89.2,
    ee: 4.6,
    lys: 0.39,
    p: 0.34,
    type: "energy"
  },
  oats_hay: {
    ca: 0.29,
    cf: 27.3,
    cp: 8.6,
    de: 1.75,
    displayName: "Oats Hay",
    dm: 90.7,
    ee: 2.3,
    lys: 0,
    p: 0.23,
    type: "roughage"
  },
  oats_straw: {
    ca: 0.22,
    cf: 37.2,
    cp: 4.1,
    de: 1.49,
    displayName: "Oats Straw",
    dm: 92.2,
    ee: 2,
    lys: 0,
    p: 0.08,
    type: "roughage"
  },
  oystershell: {
    ca: 38,
    cf: 0,
    cp: 0,
    de: 0,
    displayName: "Oystershell",
    dm: 0,
    ee: 0,
    lys: 0,
    p: 0,
    type: "mineral_calcium"
  },
  peanut_oil_meal: {
    ca: 0.29,
    cf: 7.7,
    cp: 48.9,
    de: 3,
    displayName: "Peanut Oil Meal",
    dm: 92.4,
    ee: 2.1,
    lys: 1.45,
    p: 0.61,
    type: "protein"
  },
  rice_bran_horse: {
    ca: 0.09,
    cf: 11.7,
    cp: 13,
    de: 2.62,
    displayName: "Rice Bran, Horse",
    dm: 90.5,
    ee: 13.6,
    lys: 0.57,
    p: 1.57,
    type: "energy"
  },
  rice_grain: {
    ca: 0.07,
    cf: 8.6,
    cp: 7.5,
    de: 3.38,
    displayName: "Rice Grain",
    dm: 89,
    ee: 1.6,
    lys: 0.24,
    p: 0.32,
    type: "energy"
  },
  sodium_phosphate: {
    ca: 0,
    cf: 0,
    cp: 0,
    de: 0,
    displayName: "Sodium Phosphate",
    dm: 0,
    ee: 0,
    lys: 0,
    p: 22.5,
    type: "mineral_phosphorus"
  },
  sorghum_grain: {
    ca: 0.04,
    cf: 2.6,
    cp: 11.5,
    de: 3.21,
    displayName: "Sorghum Grain",
    dm: 90.1,
    ee: 2.7,
    lys: 0.26,
    p: 0.32,
    type: "energy"
  },
  soybean_oil_meal: {
    ca: 0.26,
    cf: 3.5,
    cp: 49.5,
    de: 3.36,
    displayName: "Soybean Oil Meal",
    dm: 89.9,
    ee: 1,
    lys: 3.09,
    p: 0.64,
    type: "protein"
  },
  sunflower_oil_meal: {
    ca: 0.42,
    cf: 11.7,
    cp: 45.2,
    de: 2.5,
    displayName: "Sunflower Oil Meal",
    dm: 92.5,
    ee: 2.7,
    lys: 1.68,
    p: 0.94,
    type: "protein"
  },
  wheat_bran_horse: {
    ca: 0.13,
    cf: 10,
    cp: 15.4,
    de: 2.94,
    displayName: "Wheat Bran, Horse",
    dm: 89,
    ee: 3.8,
    lys: 0.5,
    p: 1.13,
    type: "energy"
  },
  wheat_grain: {
    ca: 0.04,
    cf: 2.5,
    cp: 13,
    de: 3.43,
    displayName: "Wheat Grain",
    dm: 88.9,
    ee: 1.6,
    lys: 0.4,
    p: 0.38,
    type: "energy"
  },
  wheat_straw_horse: {
    ca: 0.16,
    cf: 38,
    cp: 3.2,
    de: 1.48,
    displayName: "Wheat Straw, Horse",
    dm: 91.3,
    ee: 1.8,
    lys: 0,
    p: 0.04,
    type: "roughage"
  }
};
var requirements = {
  200: {
    adult_average: {
      ca: 8,
      cl: 16,
      cp: 252,
      de: 6.7,
      k: 10,
      lys: 10.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    adult_high: {
      ca: 8,
      cl: 16,
      cp: 288,
      de: 7.3,
      k: 10,
      lys: 12.4,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    adult_minimum: {
      ca: 8,
      cl: 16,
      cp: 216,
      de: 6.1,
      k: 10,
      lys: 9.3,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    growing_12m: {
      ca: 15.1,
      cl: 10.6,
      cp: 338,
      de: 7.5,
      k: 7,
      lys: 14.5,
      mg: 2.2,
      na: 2.8,
      p: 8.4,
      s: 4.8
    },
    growing_18m: {
      ca: 14.8,
      cl: 12.8,
      cp: 320,
      de: 7.7,
      k: 8.1,
      lys: 13.7,
      mg: 2.5,
      na: 3.2,
      p: 8.2,
      s: 5.8
    },
    growing_18m_light: {
      ca: 14.8,
      cl: 14.8,
      cp: 341,
      de: 8.8,
      k: 9.2,
      lys: 14.7,
      mg: 4.6,
      na: 4.4,
      p: 8.2,
      s: 5.8
    },
    growing_18m_moderate: {
      ca: 14.8,
      cl: 16.9,
      cp: 362,
      de: 10,
      k: 10.3,
      lys: 15.6,
      mg: 4.6,
      na: 5.6,
      p: 8.2,
      s: 5.8
    },
    growing_24m: {
      ca: 14.7,
      cl: 14.2,
      cp: 308,
      de: 7.5,
      k: 8.8,
      lys: 13.2,
      mg: 2.7,
      na: 3.5,
      p: 8.1,
      s: 6.4
    },
    growing_24m_heavy: {
      ca: 14.7,
      cl: 23.3,
      cp: 387,
      de: 11.2,
      k: 13.6,
      lys: 16.7,
      mg: 5.2,
      na: 8.8,
      p: 8.1,
      s: 6.4
    },
    growing_24m_light: {
      ca: 14.7,
      cl: 16.4,
      cp: 332,
      de: 8.7,
      k: 10,
      lys: 14.3,
      mg: 5.2,
      na: 4.8,
      p: 8.1,
      s: 6.4
    },
    growing_24m_moderate: {
      ca: 14.7,
      cl: 18.7,
      cp: 355,
      de: 9.9,
      k: 11.2,
      lys: 15.3,
      mg: 5.2,
      na: 6.2,
      p: 8.1,
      s: 6.4
    },
    growing_24m_very_heavy: {
      ca: 14.7,
      cl: 32.4,
      cp: 436,
      de: 13,
      k: 18.4,
      lys: 18.8,
      mg: 5.2,
      na: 14.1,
      p: 8.1,
      s: 6.4
    },
    growing_4m: {
      ca: 15.6,
      cl: 6.3,
      cp: 268,
      de: 5.3,
      k: 4.4,
      lys: 11.5,
      mg: 1.4,
      na: 1.7,
      p: 8.7,
      s: 2.5
    },
    growing_6m: {
      ca: 15.5,
      cl: 8,
      cp: 270,
      de: 6.2,
      k: 5.2,
      lys: 11.6,
      mg: 1.7,
      na: 2,
      p: 8.6,
      s: 3.2
    },
    lactating_1m: {
      ca: 23.6,
      cl: 18.2,
      cp: 614,
      de: 12.7,
      k: 19.1,
      lys: 33.9,
      mg: 4.5,
      na: 5.1,
      p: 15.3,
      s: 7.5
    },
    lactating_2m: {
      ca: 23.6,
      cl: 18.2,
      cp: 612,
      de: 12.7,
      k: 19.1,
      lys: 33.8,
      mg: 4.5,
      na: 5.1,
      p: 15.2,
      s: 7.5
    },
    lactating_3m: {
      ca: 22.4,
      cl: 18.2,
      cp: 587,
      de: 12.2,
      k: 18.4,
      lys: 32.1,
      mg: 4.3,
      na: 5,
      p: 14.4,
      s: 7.5
    },
    lactating_4m: {
      ca: 16.7,
      cl: 18.2,
      cp: 559,
      de: 11.8,
      k: 14.3,
      lys: 30.3,
      mg: 4.2,
      na: 4.8,
      p: 10.5,
      s: 7.5
    },
    lactating_5m: {
      ca: 15.8,
      cl: 18.2,
      cp: 532,
      de: 11.3,
      k: 13.9,
      lys: 28.5,
      mg: 4.1,
      na: 4.7,
      p: 9.9,
      s: 7.5
    },
    lactating_6m: {
      ca: 15,
      cl: 18.2,
      cp: 506,
      de: 10.9,
      k: 13.5,
      lys: 26.8,
      mg: 3.5,
      na: 4.6,
      p: 9.3,
      s: 7.5
    },
    pregnant_10m: {
      ca: 14.4,
      cl: 16.4,
      cp: 336,
      de: 8.1,
      k: 10.3,
      lys: 14.5,
      mg: 3.1,
      na: 4.4,
      p: 10.5,
      s: 6
    },
    pregnant_11m: {
      ca: 14.4,
      cl: 16.4,
      cp: 357,
      de: 8.6,
      k: 10.3,
      lys: 15.4,
      mg: 3.1,
      na: 4.4,
      p: 10.5,
      s: 6
    },
    pregnant_1m: {
      ca: 8,
      cl: 16,
      cp: 252,
      de: 6.7,
      k: 10,
      lys: 10.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_2m: {
      ca: 8,
      cl: 16,
      cp: 252,
      de: 6.7,
      k: 10,
      lys: 10.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_3m: {
      ca: 8,
      cl: 16,
      cp: 252,
      de: 6.7,
      k: 10,
      lys: 10.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_4m: {
      ca: 8,
      cl: 16,
      cp: 252,
      de: 6.7,
      k: 10,
      lys: 10.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_5m: {
      ca: 8,
      cl: 16,
      cp: 274,
      de: 6.8,
      k: 10,
      lys: 11.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_6m: {
      ca: 8,
      cl: 16,
      cp: 282,
      de: 7,
      k: 10,
      lys: 12.1,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_7m: {
      ca: 11.2,
      cl: 16,
      cp: 291,
      de: 7.2,
      k: 10,
      lys: 12.5,
      mg: 3,
      na: 4,
      p: 8,
      s: 6
    },
    pregnant_8m: {
      ca: 11.2,
      cl: 16,
      cp: 304,
      de: 7.4,
      k: 10,
      lys: 13.1,
      mg: 3,
      na: 4,
      p: 8,
      s: 6
    },
    pregnant_9m: {
      ca: 14.4,
      cl: 16.4,
      cp: 319,
      de: 7.7,
      k: 10.3,
      lys: 13.7,
      mg: 3.1,
      na: 4.4,
      p: 10.5,
      s: 6
    },
    stallions_breeding: {
      ca: 12,
      cl: 18.7,
      cp: 316,
      de: 8.7,
      k: 11.4,
      lys: 13.6,
      mg: 3.8,
      na: 5.6,
      p: 7.2,
      s: 6
    },
    stallions_nonbreeding: {
      ca: 8,
      cl: 16,
      cp: 288,
      de: 7.3,
      k: 10,
      lys: 12.4,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    working_heavy: {
      ca: 16,
      cl: 26.6,
      cp: 345,
      de: 10.7,
      k: 15.6,
      lys: 14.8,
      mg: 6,
      na: 10.2,
      p: 11.6,
      s: 7.5
    },
    working_light: {
      ca: 12,
      cl: 18.7,
      cp: 280,
      de: 8,
      k: 11.4,
      lys: 12,
      mg: 3.8,
      na: 5.6,
      p: 7.2,
      s: 6
    },
    working_moderate: {
      ca: 14,
      cl: 21.3,
      cp: 307,
      de: 9.3,
      k: 12.8,
      lys: 13.2,
      mg: 4.6,
      na: 7.1,
      p: 8.4,
      s: 6.8
    },
    working_very_heavy: {
      ca: 16,
      cl: 37.2,
      cp: 402,
      de: 13.8,
      k: 16.4,
      lys: 17.3,
      mg: 6,
      na: 16.4,
      p: 11.6,
      s: 7.5
    }
  },
  400: {
    adult_average: {
      ca: 16,
      cl: 32,
      cp: 504,
      de: 13.3,
      k: 20,
      lys: 21.7,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    adult_high: {
      ca: 16,
      cl: 32,
      cp: 576,
      de: 14.5,
      k: 20,
      lys: 24.8,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    adult_minimum: {
      ca: 16,
      cl: 32,
      cp: 432,
      de: 12.1,
      k: 20,
      lys: 18.6,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    growing_12m: {
      ca: 30.1,
      cl: 21.2,
      cp: 677,
      de: 15,
      k: 13.9,
      lys: 29.1,
      mg: 4.3,
      na: 5.5,
      p: 16.7,
      s: 9.6
    },
    growing_18m: {
      ca: 29.6,
      cl: 25.6,
      cp: 639,
      de: 15.4,
      k: 16.2,
      lys: 27.5,
      mg: 4.9,
      na: 6.4,
      p: 16.5,
      s: 11.6
    },
    growing_18m_light: {
      ca: 29.6,
      cl: 29.7,
      cp: 682,
      de: 17.7,
      k: 18.4,
      lys: 29.3,
      mg: 9.3,
      na: 8.8,
      p: 16.5,
      s: 11.6
    },
    growing_18m_moderate: {
      ca: 29.6,
      cl: 33.8,
      cp: 725,
      de: 20,
      k: 20.5,
      lys: 31.2,
      mg: 9.3,
      na: 11.2,
      p: 16.5,
      s: 11.6
    },
    growing_24m: {
      ca: 29.3,
      cl: 28.3,
      cp: 616,
      de: 15,
      k: 17.6,
      lys: 26.5,
      mg: 5.3,
      na: 7,
      p: 16.3,
      s: 12.9
    },
    growing_24m_heavy: {
      ca: 29.3,
      cl: 46.5,
      cp: 775,
      de: 22.3,
      k: 27.2,
      lys: 33.3,
      mg: 10.3,
      na: 17.7,
      p: 16.3,
      s: 12.9
    },
    growing_24m_light: {
      ca: 29.3,
      cl: 32.9,
      cp: 663,
      de: 17.4,
      k: 20,
      lys: 28.5,
      mg: 10.3,
      na: 9.7,
      p: 16.3,
      s: 12.9
    },
    growing_24m_moderate: {
      ca: 29.3,
      cl: 37.4,
      cp: 710,
      de: 19.9,
      k: 22.4,
      lys: 30.6,
      mg: 10.3,
      na: 12.3,
      p: 16.3,
      s: 12.9
    },
    growing_24m_very_heavy: {
      ca: 29.3,
      cl: 64.7,
      cp: 873,
      de: 26,
      k: 36.8,
      lys: 37.5,
      mg: 10.3,
      na: 28.3,
      p: 16.3,
      s: 12.9
    },
    growing_4m: {
      ca: 31.3,
      cl: 12.5,
      cp: 535,
      de: 10.6,
      k: 8.8,
      lys: 23,
      mg: 2.9,
      na: 3.4,
      p: 17.4,
      s: 5.1
    },
    growing_6m: {
      ca: 30.9,
      cl: 16.1,
      cp: 541,
      de: 12.4,
      k: 10.4,
      lys: 23.3,
      mg: 3.3,
      na: 4,
      p: 17.2,
      s: 6.5
    },
    lactating_1m: {
      ca: 47.3,
      cl: 36.4,
      cp: 1228,
      de: 25.4,
      k: 38.3,
      lys: 67.8,
      mg: 8.9,
      na: 10.2,
      p: 30.6,
      s: 15
    },
    lactating_2m: {
      ca: 47.1,
      cl: 36.4,
      cp: 1224,
      de: 25.3,
      k: 38.1,
      lys: 67.5,
      mg: 8.9,
      na: 10.2,
      p: 30.5,
      s: 15
    },
    lactating_3m: {
      ca: 44.7,
      cl: 36.4,
      cp: 1174,
      de: 24.5,
      k: 36.7,
      lys: 64.2,
      mg: 8.7,
      na: 10,
      p: 28.8,
      s: 15
    },
    lactating_4m: {
      ca: 33.3,
      cl: 36.4,
      cp: 1118,
      de: 23.6,
      k: 28.7,
      lys: 60.5,
      mg: 8.4,
      na: 9.5,
      p: 20.9,
      s: 15
    },
    lactating_5m: {
      ca: 31.6,
      cl: 36.4,
      cp: 1064,
      de: 22.7,
      k: 27.8,
      lys: 57,
      mg: 8.2,
      na: 9.4,
      p: 19.7,
      s: 15
    },
    lactating_6m: {
      ca: 30,
      cl: 36.4,
      cp: 1012,
      de: 21.8,
      k: 27,
      lys: 53.5,
      mg: 7,
      na: 9.2,
      p: 18.6,
      s: 15
    },
    pregnant_10m: {
      ca: 28.8,
      cl: 32.8,
      cp: 673,
      de: 16.2,
      k: 20.7,
      lys: 28.9,
      mg: 6.1,
      na: 8.8,
      p: 21,
      s: 12
    },
    pregnant_11m: {
      ca: 28.8,
      cl: 32.8,
      cp: 714,
      de: 17.1,
      k: 20.7,
      lys: 30.7,
      mg: 6.1,
      na: 8.8,
      p: 21,
      s: 12
    },
    pregnant_1m: {
      ca: 16,
      cl: 32,
      cp: 504,
      de: 13.3,
      k: 20,
      lys: 21.7,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_2m: {
      ca: 16,
      cl: 32,
      cp: 504,
      de: 13.3,
      k: 20,
      lys: 21.7,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_3m: {
      ca: 16,
      cl: 32,
      cp: 504,
      de: 13.3,
      k: 20,
      lys: 21.7,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_4m: {
      ca: 16,
      cl: 32,
      cp: 504,
      de: 13.3,
      k: 20,
      lys: 21.7,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_5m: {
      ca: 16,
      cl: 32,
      cp: 548,
      de: 13.7,
      k: 20,
      lys: 23.6,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_6m: {
      ca: 16,
      cl: 32,
      cp: 563,
      de: 13.9,
      k: 20,
      lys: 24.2,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_7m: {
      ca: 22.4,
      cl: 32,
      cp: 583,
      de: 14.3,
      k: 20,
      lys: 25.1,
      mg: 6.1,
      na: 8,
      p: 16,
      s: 12
    },
    pregnant_8m: {
      ca: 22.4,
      cl: 32,
      cp: 607,
      de: 14.8,
      k: 20,
      lys: 26.1,
      mg: 6.1,
      na: 8,
      p: 16,
      s: 12
    },
    pregnant_9m: {
      ca: 28.8,
      cl: 32.8,
      cp: 637,
      de: 15.4,
      k: 20.7,
      lys: 27.4,
      mg: 6.1,
      na: 8.8,
      p: 21,
      s: 12
    },
    stallions_breeding: {
      ca: 24,
      cl: 37.3,
      cp: 631,
      de: 17.4,
      k: 22.8,
      lys: 27.1,
      mg: 7.6,
      na: 11.1,
      p: 14.4,
      s: 12
    },
    stallions_nonbreeding: {
      ca: 16,
      cl: 32,
      cp: 576,
      de: 14.5,
      k: 20,
      lys: 24.8,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    working_heavy: {
      ca: 32,
      cl: 53.2,
      cp: 689,
      de: 21.3,
      k: 31.2,
      lys: 29.6,
      mg: 12,
      na: 20.4,
      p: 23.2,
      s: 15
    },
    working_light: {
      ca: 24,
      cl: 37.3,
      cp: 559,
      de: 16,
      k: 22.8,
      lys: 24.1,
      mg: 7.6,
      na: 11.1,
      p: 14.4,
      s: 12
    },
    working_moderate: {
      ca: 28,
      cl: 42.6,
      cp: 614,
      de: 18.6,
      k: 25.6,
      lys: 26.4,
      mg: 9.2,
      na: 14.2,
      p: 16.8,
      s: 13.5
    },
    working_very_heavy: {
      ca: 32,
      cl: 74.4,
      cp: 804,
      de: 27.6,
      k: 42.4,
      lys: 34.6,
      mg: 12,
      na: 32.8,
      p: 23.2,
      s: 15
    }
  },
  500: {
    adult_average: {
      ca: 20,
      cl: 40,
      cp: 630,
      de: 16.7,
      k: 25,
      lys: 27.1,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    adult_high: {
      ca: 20,
      cl: 40,
      cp: 720,
      de: 18.2,
      k: 25,
      lys: 31,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    adult_minimum: {
      ca: 20,
      cl: 40,
      cp: 540,
      de: 15.2,
      k: 25,
      lys: 23.2,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    growing_12m: {
      ca: 37.7,
      cl: 26.5,
      cp: 846,
      de: 18.8,
      k: 17.4,
      lys: 36.4,
      mg: 5.4,
      na: 6.9,
      p: 20.9,
      s: 12
    },
    growing_18m: {
      ca: 37,
      cl: 32,
      cp: 799,
      de: 19.2,
      k: 20.2,
      lys: 34.4,
      mg: 6.2,
      na: 8,
      p: 20.6,
      s: 14.5
    },
    growing_18m_light: {
      ca: 37,
      cl: 37.1,
      cp: 853,
      de: 22.1,
      k: 22.9,
      lys: 36.7,
      mg: 11.6,
      na: 11,
      p: 20.6,
      s: 14.5
    },
    growing_18m_moderate: {
      ca: 37,
      cl: 42.2,
      cp: 906,
      de: 25,
      k: 25.7,
      lys: 39,
      mg: 11.6,
      na: 14,
      p: 20.6,
      s: 14.5
    },
    growing_24m: {
      ca: 36.7,
      cl: 35.4,
      cp: 770,
      de: 18.7,
      k: 22,
      lys: 33.1,
      mg: 6.7,
      na: 8.8,
      p: 20.4,
      s: 16.1
    },
    growing_24m_heavy: {
      ca: 36.7,
      cl: 58.2,
      cp: 969,
      de: 27.9,
      k: 34,
      lys: 41.7,
      mg: 12.9,
      na: 22.1,
      p: 20.4,
      s: 16.1
    },
    growing_24m_light: {
      ca: 36.7,
      cl: 41.1,
      cp: 829,
      de: 21.8,
      k: 25,
      lys: 35.7,
      mg: 12.9,
      na: 12.1,
      p: 20.4,
      s: 16.1
    },
    growing_24m_moderate: {
      ca: 36.7,
      cl: 46.8,
      cp: 888,
      de: 24.8,
      k: 28,
      lys: 38.2,
      mg: 12.9,
      na: 15.4,
      p: 20.4,
      s: 16.1
    },
    growing_24m_very_heavy: {
      ca: 36.7,
      cl: 80.9,
      cp: 1091,
      de: 32.5,
      k: 46,
      lys: 46.9,
      mg: 12.9,
      na: 35.4,
      p: 20.4,
      s: 16.1
    },
    growing_4m: {
      ca: 39.1,
      cl: 15.7,
      cp: 669,
      de: 13.3,
      k: 10.9,
      lys: 28.8,
      mg: 3.6,
      na: 4.2,
      p: 21.7,
      s: 6.3
    },
    growing_6m: {
      ca: 38.6,
      cl: 20.1,
      cp: 676,
      de: 15.5,
      k: 13,
      lys: 29.1,
      mg: 4.1,
      na: 5,
      p: 21.5,
      s: 8.1
    },
    lactating_1m: {
      ca: 59.1,
      cl: 45.5,
      cp: 1535,
      de: 31.7,
      k: 47.8,
      lys: 84.8,
      mg: 11.2,
      na: 12.8,
      p: 38.3,
      s: 18.8
    },
    lactating_2m: {
      ca: 58.9,
      cl: 45.5,
      cp: 1530,
      de: 31.7,
      k: 47.7,
      lys: 84.4,
      mg: 11.1,
      na: 12.8,
      p: 38.1,
      s: 18.8
    },
    lactating_3m: {
      ca: 55.9,
      cl: 45.5,
      cp: 1468,
      de: 30.6,
      k: 45.9,
      lys: 80.3,
      mg: 10.9,
      na: 12.5,
      p: 36,
      s: 18.8
    },
    lactating_4m: {
      ca: 41.7,
      cl: 45.5,
      cp: 1398,
      de: 29.4,
      k: 35.8,
      lys: 75.7,
      mg: 10.5,
      na: 11.9,
      p: 26.2,
      s: 18.8
    },
    lactating_5m: {
      ca: 39.5,
      cl: 45.5,
      cp: 1330,
      de: 28.3,
      k: 34.8,
      lys: 71.2,
      mg: 10.2,
      na: 11.7,
      p: 24.7,
      s: 18.8
    },
    lactating_6m: {
      ca: 37.4,
      cl: 45.5,
      cp: 1265,
      de: 27.2,
      k: 33.7,
      lys: 66.9,
      mg: 8.7,
      na: 11.5,
      p: 23.2,
      s: 18.8
    },
    pregnant_10m: {
      ca: 36,
      cl: 41,
      cp: 841,
      de: 20.2,
      k: 25.9,
      lys: 36.2,
      mg: 7.7,
      na: 11,
      p: 26.3,
      s: 15
    },
    pregnant_11m: {
      ca: 36,
      cl: 41,
      cp: 893,
      de: 21.4,
      k: 25.9,
      lys: 38.4,
      mg: 7.7,
      na: 11,
      p: 26.3,
      s: 15
    },
    pregnant_1m: {
      ca: 20,
      cl: 40,
      cp: 630,
      de: 16.7,
      k: 25,
      lys: 27.1,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_2m: {
      ca: 20,
      cl: 40,
      cp: 630,
      de: 16.7,
      k: 25,
      lys: 27.1,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_3m: {
      ca: 20,
      cl: 40,
      cp: 630,
      de: 16.7,
      k: 25,
      lys: 27.1,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_4m: {
      ca: 20,
      cl: 40,
      cp: 630,
      de: 16.7,
      k: 25,
      lys: 27.1,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_5m: {
      ca: 20,
      cl: 40,
      cp: 685,
      de: 17.1,
      k: 25,
      lys: 29.5,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_6m: {
      ca: 20,
      cl: 40,
      cp: 704,
      de: 17.4,
      k: 25,
      lys: 30.3,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_7m: {
      ca: 28,
      cl: 40,
      cp: 729,
      de: 17.9,
      k: 25,
      lys: 31.3,
      mg: 7.6,
      na: 10,
      p: 20,
      s: 15
    },
    pregnant_8m: {
      ca: 28,
      cl: 40,
      cp: 759,
      de: 18.5,
      k: 25,
      lys: 32.7,
      mg: 7.6,
      na: 10,
      p: 20,
      s: 15
    },
    pregnant_9m: {
      ca: 36,
      cl: 41,
      cp: 797,
      de: 19.2,
      k: 25.9,
      lys: 34.3,
      mg: 7.7,
      na: 11,
      p: 26.3,
      s: 15
    },
    stallions_breeding: {
      ca: 30,
      cl: 46.6,
      cp: 789,
      de: 21.8,
      k: 28.5,
      lys: 33.9,
      mg: 9.5,
      na: 13.9,
      p: 18,
      s: 15
    },
    stallions_nonbreeding: {
      ca: 20,
      cl: 40,
      cp: 720,
      de: 18.2,
      k: 25,
      lys: 31,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    working_heavy: {
      ca: 40,
      cl: 66.5,
      cp: 862,
      de: 26.6,
      k: 39,
      lys: 37.1,
      mg: 15,
      na: 25.5,
      p: 29,
      s: 18.8
    },
    working_light: {
      ca: 30,
      cl: 46.6,
      cp: 699,
      de: 20,
      k: 28.5,
      lys: 30.1,
      mg: 9.5,
      na: 13.9,
      p: 18,
      s: 15
    },
    working_moderate: {
      ca: 35,
      cl: 53.3,
      cp: 768,
      de: 23.3,
      k: 32,
      lys: 33,
      mg: 11.5,
      na: 17.8,
      p: 21,
      s: 16.9
    },
    working_very_heavy: {
      ca: 40,
      cl: 93,
      cp: 1004,
      de: 34.5,
      k: 53,
      lys: 43.2,
      mg: 15,
      na: 41,
      p: 29,
      s: 18.8
    }
  },
  600: {
    adult_average: {
      ca: 24,
      cl: 48,
      cp: 756,
      de: 20,
      k: 30,
      lys: 32.5,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    adult_high: {
      ca: 24,
      cl: 48,
      cp: 864,
      de: 21.8,
      k: 30,
      lys: 37.2,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    adult_minimum: {
      ca: 24,
      cl: 48,
      cp: 648,
      de: 18.2,
      k: 30,
      lys: 27.8,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    growing_12m: {
      ca: 45.2,
      cl: 31.8,
      cp: 1015,
      de: 22.6,
      k: 20.9,
      lys: 43.7,
      mg: 6.5,
      na: 8.3,
      p: 25.1,
      s: 14.4
    },
    growing_18m: {
      ca: 44.4,
      cl: 38.4,
      cp: 959,
      de: 23,
      k: 24.2,
      lys: 41.3,
      mg: 7.4,
      na: 9.6,
      p: 24.7,
      s: 17.4
    },
    growing_18m_light: {
      ca: 44.4,
      cl: 44.5,
      cp: 1024,
      de: 26.5,
      k: 27.5,
      lys: 44,
      mg: 13.9,
      na: 13.2,
      p: 24.7,
      s: 17.4
    },
    growing_18m_moderate: {
      ca: 44.4,
      cl: 50.6,
      cp: 1087,
      de: 30,
      k: 30.8,
      lys: 46.8,
      mg: 13.9,
      na: 16.8,
      p: 24.7,
      s: 17.4
    },
    growing_24m: {
      ca: 44,
      cl: 42.5,
      cp: 924,
      de: 22.4,
      k: 26.4,
      lys: 39.7,
      mg: 8,
      na: 10.6,
      p: 24.5,
      s: 19.3
    },
    growing_24m_heavy: {
      ca: 44,
      cl: 69.8,
      cp: 1163,
      de: 33.5,
      k: 40.8,
      lys: 50,
      mg: 15.5,
      na: 26.5,
      p: 24.5,
      s: 19.3
    },
    growing_24m_light: {
      ca: 44,
      cl: 49.3,
      cp: 995,
      de: 26.2,
      k: 30,
      lys: 42.8,
      mg: 15.5,
      na: 14.5,
      p: 24.5,
      s: 19.3
    },
    growing_24m_moderate: {
      ca: 44,
      cl: 56.2,
      cp: 1066,
      de: 29.8,
      k: 33.6,
      lys: 45.8,
      mg: 15.5,
      na: 18.5,
      p: 24.5,
      s: 19.3
    },
    growing_24m_very_heavy: {
      ca: 44,
      cl: 97.1,
      cp: 1309,
      de: 39,
      k: 55.2,
      lys: 56.3,
      mg: 15.5,
      na: 42.5,
      p: 24.5,
      s: 19.3
    },
    growing_4m: {
      ca: 46.9,
      cl: 18.8,
      cp: 803,
      de: 16,
      k: 13.1,
      lys: 34.6,
      mg: 4.3,
      na: 5,
      p: 26,
      s: 7.6
    },
    growing_6m: {
      ca: 46.3,
      cl: 24.1,
      cp: 811,
      de: 18.6,
      k: 15.6,
      lys: 34.9,
      mg: 4.9,
      na: 6,
      p: 25.8,
      s: 9.7
    },
    lactating_1m: {
      ca: 70.9,
      cl: 54.6,
      cp: 1842,
      de: 38,
      k: 57.4,
      lys: 101.8,
      mg: 13.4,
      na: 15.4,
      p: 46,
      s: 22.6
    },
    lactating_2m: {
      ca: 70.7,
      cl: 54.6,
      cp: 1836,
      de: 38,
      k: 57.2,
      lys: 101.3,
      mg: 13.3,
      na: 15.4,
      p: 45.7,
      s: 22.6
    },
    lactating_3m: {
      ca: 67.1,
      cl: 54.6,
      cp: 1762,
      de: 36.7,
      k: 55.1,
      lys: 96.4,
      mg: 13.1,
      na: 15,
      p: 43.2,
      s: 22.6
    },
    lactating_4m: {
      ca: 50,
      cl: 54.6,
      cp: 1678,
      de: 35.3,
      k: 43,
      lys: 90.8,
      mg: 12.6,
      na: 14.3,
      p: 31.4,
      s: 22.6
    },
    lactating_5m: {
      ca: 47.4,
      cl: 54.6,
      cp: 1596,
      de: 34,
      k: 41.8,
      lys: 85.4,
      mg: 12.2,
      na: 14,
      p: 29.6,
      s: 22.6
    },
    lactating_6m: {
      ca: 44.9,
      cl: 54.6,
      cp: 1518,
      de: 32.6,
      k: 40.4,
      lys: 80.3,
      mg: 10.4,
      na: 13.8,
      p: 27.8,
      s: 22.6
    },
    pregnant_10m: {
      ca: 43.2,
      cl: 49.2,
      cp: 1009,
      de: 24.2,
      k: 31.1,
      lys: 43.4,
      mg: 9.2,
      na: 13.2,
      p: 31.6,
      s: 18
    },
    pregnant_11m: {
      ca: 43.2,
      cl: 49.2,
      cp: 1072,
      de: 25.7,
      k: 31.1,
      lys: 46.1,
      mg: 9.2,
      na: 13.2,
      p: 31.6,
      s: 18
    },
    pregnant_1m: {
      ca: 24,
      cl: 48,
      cp: 756,
      de: 20,
      k: 30,
      lys: 32.5,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_2m: {
      ca: 24,
      cl: 48,
      cp: 756,
      de: 20,
      k: 30,
      lys: 32.5,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_3m: {
      ca: 24,
      cl: 48,
      cp: 756,
      de: 20,
      k: 30,
      lys: 32.5,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_4m: {
      ca: 24,
      cl: 48,
      cp: 756,
      de: 20,
      k: 30,
      lys: 32.5,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_5m: {
      ca: 24,
      cl: 48,
      cp: 822,
      de: 20.5,
      k: 30,
      lys: 35.4,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_6m: {
      ca: 24,
      cl: 48,
      cp: 845,
      de: 20.9,
      k: 30,
      lys: 36.4,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_7m: {
      ca: 33.6,
      cl: 48,
      cp: 875,
      de: 21.5,
      k: 30,
      lys: 37.6,
      mg: 9.1,
      na: 12,
      p: 24,
      s: 18
    },
    pregnant_8m: {
      ca: 33.6,
      cl: 48,
      cp: 911,
      de: 22.2,
      k: 30,
      lys: 39.2,
      mg: 9.1,
      na: 12,
      p: 24,
      s: 18
    },
    pregnant_9m: {
      ca: 43.2,
      cl: 49.2,
      cp: 956,
      de: 23,
      k: 31.1,
      lys: 41.2,
      mg: 9.2,
      na: 13.2,
      p: 31.6,
      s: 18
    },
    stallions_breeding: {
      ca: 36,
      cl: 55.9,
      cp: 947,
      de: 26.2,
      k: 34.2,
      lys: 40.7,
      mg: 11.4,
      na: 16.7,
      p: 21.6,
      s: 18
    },
    stallions_nonbreeding: {
      ca: 24,
      cl: 48,
      cp: 864,
      de: 21.8,
      k: 30,
      lys: 37.2,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    working_heavy: {
      ca: 48,
      cl: 79.8,
      cp: 1034,
      de: 31.9,
      k: 46.8,
      lys: 44.5,
      mg: 18,
      na: 30.6,
      p: 34.8,
      s: 22.6
    },
    working_light: {
      ca: 36,
      cl: 55.9,
      cp: 839,
      de: 24,
      k: 34.2,
      lys: 36.1,
      mg: 11.4,
      na: 16.7,
      p: 21.6,
      s: 18
    },
    working_moderate: {
      ca: 42,
      cl: 64,
      cp: 922,
      de: 28,
      k: 38.4,
      lys: 39.6,
      mg: 13.8,
      na: 21.4,
      p: 25.2,
      s: 20.3
    },
    working_very_heavy: {
      ca: 48,
      cl: 111.6,
      cp: 1205,
      de: 41.4,
      k: 63.6,
      lys: 51.8,
      mg: 18,
      na: 49.2,
      p: 34.8,
      s: 22.6
    }
  },
  700: {
    adult_average: {
      ca: 28,
      cl: 56,
      cp: 882,
      de: 23.4,
      k: 35,
      lys: 37.9,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    adult_high: {
      ca: 28,
      cl: 56,
      cp: 1008,
      de: 25.5,
      k: 35,
      lys: 43.4,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    adult_minimum: {
      ca: 28,
      cl: 56,
      cp: 756,
      de: 21.3,
      k: 35,
      lys: 32.5,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    growing_12m: {
      ca: 52.7,
      cl: 37.1,
      cp: 1185,
      de: 26.3,
      k: 24.3,
      lys: 51,
      mg: 7.5,
      na: 9.6,
      p: 29.2,
      s: 16.8
    },
    growing_18m: {
      ca: 51.8,
      cl: 44.8,
      cp: 1118,
      de: 26.8,
      k: 28.4,
      lys: 48.1,
      mg: 8.6,
      na: 11.2,
      p: 28.9,
      s: 20.3
    },
    growing_18m_light: {
      ca: 51.8,
      cl: 51.9,
      cp: 1194,
      de: 30.9,
      k: 32.2,
      lys: 51.3,
      mg: 16.3,
      na: 15.4,
      p: 28.9,
      s: 20.3
    },
    growing_18m_moderate: {
      ca: 51.8,
      cl: 59.2,
      cp: 1269,
      de: 35,
      k: 35.9,
      lys: 54.6,
      mg: 16.3,
      na: 19.6,
      p: 28.9,
      s: 20.3
    },
    growing_24m: {
      ca: 51.3,
      cl: 49.5,
      cp: 1078,
      de: 26.2,
      k: 30.8,
      lys: 46.4,
      mg: 9.3,
      na: 12.3,
      p: 28.5,
      s: 22.6
    },
    growing_24m_heavy: {
      ca: 51.3,
      cl: 81.4,
      cp: 1356,
      de: 39,
      k: 47.6,
      lys: 58.3,
      mg: 18,
      na: 31,
      p: 28.5,
      s: 22.6
    },
    growing_24m_light: {
      ca: 51.3,
      cl: 57.6,
      cp: 1160,
      de: 30.5,
      k: 35,
      lys: 49.9,
      mg: 18,
      na: 16.9,
      p: 28.5,
      s: 22.6
    },
    growing_24m_moderate: {
      ca: 51.3,
      cl: 65.5,
      cp: 1243,
      de: 34.8,
      k: 39.2,
      lys: 53.6,
      mg: 18,
      na: 21.5,
      p: 28.5,
      s: 22.6
    },
    growing_24m_very_heavy: {
      ca: 51.3,
      cl: 113.2,
      cp: 1528,
      de: 45.5,
      k: 64.4,
      lys: 65.6,
      mg: 18,
      na: 49.5,
      p: 28.5,
      s: 22.6
    },
    growing_4m: {
      ca: 54.8,
      cl: 21.9,
      cp: 936,
      de: 18.6,
      k: 15.4,
      lys: 40.3,
      mg: 5.1,
      na: 6,
      p: 30.5,
      s: 8.9
    },
    growing_6m: {
      ca: 54.1,
      cl: 28.2,
      cp: 947,
      de: 21.7,
      k: 18.2,
      lys: 40.8,
      mg: 5.8,
      na: 7,
      p: 30.1,
      s: 11.4
    },
    lactating_1m: {
      ca: 82.8,
      cl: 63.7,
      cp: 2149,
      de: 44.4,
      k: 67,
      lys: 118.7,
      mg: 15.6,
      na: 17.9,
      p: 53.6,
      s: 26.3
    },
    lactating_2m: {
      ca: 82.4,
      cl: 63.7,
      cp: 2142,
      de: 44.3,
      k: 66.7,
      lys: 118.1,
      mg: 15.6,
      na: 17.9,
      p: 53.4,
      s: 26.3
    },
    lactating_3m: {
      ca: 78.2,
      cl: 63.7,
      cp: 2055,
      de: 42.9,
      k: 64.2,
      lys: 112.4,
      mg: 15.2,
      na: 17.5,
      p: 50.4,
      s: 26.3
    },
    lactating_4m: {
      ca: 58.3,
      cl: 63.7,
      cp: 1957,
      de: 41.3,
      k: 50.2,
      lys: 105.9,
      mg: 14.7,
      na: 16.6,
      p: 36.6,
      s: 26.3
    },
    lactating_5m: {
      ca: 55.3,
      cl: 63.7,
      cp: 1862,
      de: 39.7,
      k: 48.7,
      lys: 99.8,
      mg: 14.4,
      na: 16.5,
      p: 34.5,
      s: 26.3
    },
    lactating_6m: {
      ca: 52.5,
      cl: 63.7,
      cp: 1771,
      de: 38.2,
      k: 47.3,
      lys: 93.6,
      mg: 12.3,
      na: 16.1,
      p: 32.6,
      s: 26.3
    },
    pregnant_10m: {
      ca: 50.4,
      cl: 57.4,
      cp: 1177,
      de: 28.3,
      k: 36.2,
      lys: 50.6,
      mg: 10.7,
      na: 15.4,
      p: 36.8,
      s: 21
    },
    pregnant_11m: {
      ca: 50.4,
      cl: 57.4,
      cp: 1250,
      de: 30,
      k: 36.2,
      lys: 53.8,
      mg: 10.7,
      na: 15.4,
      p: 36.8,
      s: 21
    },
    pregnant_1m: {
      ca: 28,
      cl: 56,
      cp: 882,
      de: 23.4,
      k: 35,
      lys: 37.9,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_2m: {
      ca: 28,
      cl: 56,
      cp: 882,
      de: 23.4,
      k: 35,
      lys: 37.9,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_3m: {
      ca: 28,
      cl: 56,
      cp: 882,
      de: 23.4,
      k: 35,
      lys: 37.9,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_4m: {
      ca: 28,
      cl: 56,
      cp: 882,
      de: 23.4,
      k: 35,
      lys: 37.9,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_5m: {
      ca: 28,
      cl: 56,
      cp: 959,
      de: 23.9,
      k: 35,
      lys: 41.3,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_6m: {
      ca: 28,
      cl: 56,
      cp: 985,
      de: 24.4,
      k: 35,
      lys: 42.4,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_7m: {
      ca: 39.2,
      cl: 56,
      cp: 1021,
      de: 25.1,
      k: 35,
      lys: 43.9,
      mg: 10.7,
      na: 14,
      p: 28,
      s: 21
    },
    pregnant_8m: {
      ca: 39.2,
      cl: 56,
      cp: 1062,
      de: 25.9,
      k: 35,
      lys: 45.7,
      mg: 10.7,
      na: 14,
      p: 28,
      s: 21
    },
    pregnant_9m: {
      ca: 50.4,
      cl: 57.4,
      cp: 1115,
      de: 26.9,
      k: 36.2,
      lys: 48,
      mg: 10.7,
      na: 15.4,
      p: 36.8,
      s: 21
    },
    stallions_breeding: {
      ca: 42,
      cl: 65.2,
      cp: 1104,
      de: 30.5,
      k: 39.9,
      lys: 47.5,
      mg: 13.3,
      na: 19.5,
      p: 25.2,
      s: 21
    },
    stallions_nonbreeding: {
      ca: 28,
      cl: 56,
      cp: 1008,
      de: 25.5,
      k: 35,
      lys: 43.4,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    working_heavy: {
      ca: 56,
      cl: 93.1,
      cp: 1207,
      de: 37.2,
      k: 54.6,
      lys: 51.9,
      mg: 21,
      na: 35.7,
      p: 40.6,
      s: 26.3
    },
    working_light: {
      ca: 42,
      cl: 65.2,
      cp: 979,
      de: 28,
      k: 39.9,
      lys: 42.1,
      mg: 13.3,
      na: 19.5,
      p: 25.2,
      s: 21
    },
    working_moderate: {
      ca: 49,
      cl: 74.6,
      cp: 1075,
      de: 32.6,
      k: 44.8,
      lys: 46.2,
      mg: 16.1,
      na: 24.9,
      p: 29.4,
      s: 23.7
    },
    working_very_heavy: {
      ca: 56,
      cl: 130.2,
      cp: 1406,
      de: 48.3,
      k: 74.2,
      lys: 60.5,
      mg: 21,
      na: 57.4,
      p: 40.6,
      s: 26.3
    }
  },
  800: {
    adult_average: {
      ca: 32,
      cl: 64,
      cp: 1008,
      de: 26.7,
      k: 40,
      lys: 43.4,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    adult_high: {
      ca: 32,
      cl: 64,
      cp: 1152,
      de: 29.1,
      k: 40,
      lys: 49.6,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    adult_minimum: {
      ca: 32,
      cl: 64,
      cp: 864,
      de: 24.3,
      k: 40,
      lys: 37.1,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    growing_12m: {
      ca: 60.3,
      cl: 42.4,
      cp: 1354,
      de: 30.1,
      k: 27.8,
      lys: 58.2,
      mg: 8.6,
      na: 11,
      p: 33.4,
      s: 19.2
    },
    growing_18m: {
      ca: 59.2,
      cl: 51.2,
      cp: 1278,
      de: 30.7,
      k: 32.3,
      lys: 55,
      mg: 9.9,
      na: 12.8,
      p: 33,
      s: 23.2
    },
    growing_18m_light: {
      ca: 59.2,
      cl: 59.4,
      cp: 1365,
      de: 35.4,
      k: 36.6,
      lys: 58.7,
      mg: 18.6,
      na: 17.6,
      p: 33,
      s: 23.2
    },
    growing_18m_moderate: {
      ca: 59.2,
      cl: 67.5,
      cp: 1450,
      de: 40,
      k: 41.1,
      lys: 62.4,
      mg: 18.6,
      na: 22.4,
      p: 33,
      s: 23.2
    },
    growing_24m: {
      ca: 58.7,
      cl: 56.6,
      cp: 1232,
      de: 29.9,
      k: 35.2,
      lys: 53,
      mg: 10.7,
      na: 14.1,
      p: 32.6,
      s: 25.8
    },
    growing_24m_heavy: {
      ca: 58.7,
      cl: 93,
      cp: 1550,
      de: 44.6,
      k: 54.4,
      lys: 66.7,
      mg: 20.6,
      na: 35.4,
      p: 32.6,
      s: 25.8
    },
    growing_24m_light: {
      ca: 58.7,
      cl: 65.8,
      cp: 1326,
      de: 34.9,
      k: 40,
      lys: 57.1,
      mg: 20.6,
      na: 19.4,
      p: 32.6,
      s: 25.8
    },
    growing_24m_moderate: {
      ca: 58.7,
      cl: 74.9,
      cp: 1421,
      de: 39.7,
      k: 44.8,
      lys: 61.1,
      mg: 20.6,
      na: 24.6,
      p: 32.6,
      s: 25.8
    },
    growing_24m_very_heavy: {
      ca: 58.7,
      cl: 129.4,
      cp: 1746,
      de: 52,
      k: 73.6,
      lys: 75,
      mg: 20.6,
      na: 56.6,
      p: 32.6,
      s: 25.8
    },
    growing_4m: {
      ca: 62.6,
      cl: 25.1,
      cp: 1070,
      de: 21.3,
      k: 17.4,
      lys: 46.1,
      mg: 5.8,
      na: 6.7,
      p: 34.7,
      s: 10.1
    },
    growing_6m: {
      ca: 61.8,
      cl: 32.2,
      cp: 1082,
      de: 24.8,
      k: 20.8,
      lys: 46.6,
      mg: 6.6,
      na: 8,
      p: 34.4,
      s: 13
    },
    lactating_1m: {
      ca: 94.6,
      cl: 72.8,
      cp: 2456,
      de: 50.7,
      k: 76.5,
      lys: 135.7,
      mg: 17.9,
      na: 20.5,
      p: 61.3,
      s: 30.1
    },
    lactating_2m: {
      ca: 94.2,
      cl: 72.8,
      cp: 2448,
      de: 50.7,
      k: 76.3,
      lys: 135,
      mg: 17.8,
      na: 20.5,
      p: 61,
      s: 30.1
    },
    lactating_3m: {
      ca: 89.4,
      cl: 72.8,
      cp: 2349,
      de: 49,
      k: 73.4,
      lys: 128.5,
      mg: 17.4,
      na: 20,
      p: 57.6,
      s: 30.1
    },
    lactating_4m: {
      ca: 66.7,
      cl: 72.8,
      cp: 2237,
      de: 47,
      k: 57.3,
      lys: 121.1,
      mg: 16.8,
      na: 19,
      p: 41.9,
      s: 30.1
    },
    lactating_5m: {
      ca: 63.2,
      cl: 72.8,
      cp: 2128,
      de: 45.3,
      k: 55.7,
      lys: 113.9,
      mg: 16.3,
      na: 18.7,
      p: 39.5,
      s: 30.1
    },
    lactating_6m: {
      ca: 59.8,
      cl: 72.8,
      cp: 2024,
      de: 43.5,
      k: 53.9,
      lys: 107,
      mg: 13.9,
      na: 18.4,
      p: 37.1,
      s: 30.1
    },
    pregnant_10m: {
      ca: 57.6,
      cl: 65.6,
      cp: 1346,
      de: 32.3,
      k: 41.4,
      lys: 57.9,
      mg: 12.3,
      na: 17.6,
      p: 42.1,
      s: 24
    },
    pregnant_11m: {
      ca: 57.6,
      cl: 65.6,
      cp: 1429,
      de: 34.2,
      k: 41.4,
      lys: 61.4,
      mg: 12.3,
      na: 17.6,
      p: 42.1,
      s: 24
    },
    pregnant_1m: {
      ca: 32,
      cl: 64,
      cp: 1008,
      de: 26.7,
      k: 40,
      lys: 43.4,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_2m: {
      ca: 32,
      cl: 64,
      cp: 1008,
      de: 26.7,
      k: 40,
      lys: 43.4,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_3m: {
      ca: 32,
      cl: 64,
      cp: 1008,
      de: 26.7,
      k: 40,
      lys: 43.4,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_4m: {
      ca: 32,
      cl: 64,
      cp: 1008,
      de: 26.7,
      k: 40,
      lys: 43.4,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_5m: {
      ca: 32,
      cl: 64,
      cp: 1096,
      de: 27.4,
      k: 40,
      lys: 47.2,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_6m: {
      ca: 32,
      cl: 64,
      cp: 1126,
      de: 27.8,
      k: 40,
      lys: 48.5,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_7m: {
      ca: 44.8,
      cl: 64,
      cp: 1166,
      de: 28.6,
      k: 40,
      lys: 50.1,
      mg: 12.2,
      na: 16,
      p: 32,
      s: 24
    },
    pregnant_8m: {
      ca: 44.8,
      cl: 64,
      cp: 1214,
      de: 29.6,
      k: 40,
      lys: 52.3,
      mg: 12.2,
      na: 16,
      p: 32,
      s: 24
    },
    pregnant_9m: {
      ca: 57.6,
      cl: 65.6,
      cp: 1275,
      de: 30.7,
      k: 41.4,
      lys: 54.9,
      mg: 12.3,
      na: 17.6,
      p: 42.1,
      s: 24
    },
    stallions_breeding: {
      ca: 48,
      cl: 74.6,
      cp: 1262,
      de: 34.9,
      k: 45.6,
      lys: 54.2,
      mg: 15.2,
      na: 22.2,
      p: 28.8,
      s: 24
    },
    stallions_nonbreeding: {
      ca: 32,
      cl: 64,
      cp: 1152,
      de: 29.1,
      k: 40,
      lys: 49.6,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    working_heavy: {
      ca: 64,
      cl: 106.4,
      cp: 1379,
      de: 42.6,
      k: 62.4,
      lys: 59.4,
      mg: 24,
      na: 40.8,
      p: 46.4,
      s: 30.1
    },
    working_light: {
      ca: 48,
      cl: 74.6,
      cp: 1118,
      de: 32,
      k: 45.6,
      lys: 48.2,
      mg: 15.2,
      na: 22.2,
      p: 28.8,
      s: 24
    },
    working_moderate: {
      ca: 56,
      cl: 85.3,
      cp: 1229,
      de: 37.3,
      k: 51.2,
      lys: 52.8,
      mg: 18.4,
      na: 28.5,
      p: 33.6,
      s: 27
    },
    working_very_heavy: {
      ca: 64,
      cl: 148.8,
      cp: 1606,
      de: 55.2,
      k: 84.8,
      lys: 69.1,
      mg: 24,
      na: 65.6,
      p: 46.4,
      s: 30.1
    }
  },
  900: {
    adult_average: {
      ca: 36,
      cl: 72,
      cp: 1134,
      de: 30,
      k: 45,
      lys: 48.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    adult_high: {
      ca: 36,
      cl: 72,
      cp: 1296,
      de: 32.7,
      k: 45,
      lys: 55.7,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    adult_minimum: {
      ca: 36,
      cl: 72,
      cp: 972,
      de: 27.3,
      k: 45,
      lys: 41.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    lactating_1m: {
      ca: 106.4,
      cl: 81.9,
      cp: 2763,
      de: 54.4,
      k: 86.1,
      lys: 152.6,
      mg: 20.1,
      na: 23,
      p: 68.9,
      s: 33.8
    },
    lactating_2m: {
      ca: 106,
      cl: 81.9,
      cp: 2754,
      de: 54.3,
      k: 85.8,
      lys: 152,
      mg: 20.1,
      na: 23,
      p: 68.6,
      s: 33.8
    },
    lactating_3m: {
      ca: 100.6,
      cl: 81.9,
      cp: 2642,
      de: 52.4,
      k: 82.7,
      lys: 144.5,
      mg: 19.6,
      na: 22.6,
      p: 64.9,
      s: 33.8
    },
    lactating_4m: {
      ca: 75,
      cl: 81.9,
      cp: 2516,
      de: 50.3,
      k: 64.5,
      lys: 136.2,
      mg: 19,
      na: 21.4,
      p: 47.1,
      s: 33.8
    },
    lactating_5m: {
      ca: 71.1,
      cl: 81.9,
      cp: 2394,
      de: 48.3,
      k: 62.6,
      lys: 128.2,
      mg: 18.4,
      na: 21.1,
      p: 44.4,
      s: 33.8
    },
    lactating_6m: {
      ca: 67.4,
      cl: 81.9,
      cp: 2277,
      de: 46.3,
      k: 60.7,
      lys: 120.5,
      mg: 15.7,
      na: 20.7,
      p: 41.8,
      s: 33.8
    },
    pregnant_10m: {
      ca: 64.8,
      cl: 73.8,
      cp: 1514,
      de: 36.4,
      k: 46.5,
      lys: 65.1,
      mg: 13.8,
      na: 19.8,
      p: 47.3,
      s: 27
    },
    pregnant_11m: {
      ca: 64.8,
      cl: 73.8,
      cp: 1607,
      de: 38.5,
      k: 46.5,
      lys: 69.1,
      mg: 13.8,
      na: 19.8,
      p: 47.3,
      s: 27
    },
    pregnant_1m: {
      ca: 36,
      cl: 72,
      cp: 1134,
      de: 30,
      k: 45,
      lys: 48.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_2m: {
      ca: 36,
      cl: 72,
      cp: 1134,
      de: 30,
      k: 45,
      lys: 48.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_3m: {
      ca: 36,
      cl: 72,
      cp: 1134,
      de: 30,
      k: 45,
      lys: 48.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_4m: {
      ca: 36,
      cl: 72,
      cp: 1134,
      de: 30,
      k: 45,
      lys: 48.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_5m: {
      ca: 36,
      cl: 72,
      cp: 1233,
      de: 30.8,
      k: 45,
      lys: 53,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_6m: {
      ca: 36,
      cl: 72,
      cp: 1267,
      de: 31.4,
      k: 45,
      lys: 54.5,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_7m: {
      ca: 50.4,
      cl: 72,
      cp: 1311,
      de: 32.2,
      k: 45,
      lys: 56.4,
      mg: 13.7,
      na: 18,
      p: 36,
      s: 27
    },
    pregnant_8m: {
      ca: 50.4,
      cl: 72,
      cp: 1367,
      de: 33.3,
      k: 45,
      lys: 58.8,
      mg: 13.7,
      na: 18,
      p: 36,
      s: 27
    },
    pregnant_9m: {
      ca: 64.8,
      cl: 73.8,
      cp: 1434,
      de: 34.6,
      k: 46.5,
      lys: 61.7,
      mg: 13.8,
      na: 19.8,
      p: 47.3,
      s: 27
    },
    stallions_breeding: {
      ca: 54,
      cl: 83.9,
      cp: 1421,
      de: 39.2,
      k: 51.3,
      lys: 61.1,
      mg: 17.1,
      na: 25,
      p: 32.4,
      s: 27
    },
    stallions_nonbreeding: {
      ca: 36,
      cl: 72,
      cp: 1296,
      de: 32.7,
      k: 45,
      lys: 55.7,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    working_heavy: {
      ca: 72,
      cl: 119.7,
      cp: 1551,
      de: 48,
      k: 72,
      lys: 66.7,
      mg: 27,
      na: 45.9,
      p: 52.2,
      s: 33.8
    },
    working_light: {
      ca: 54,
      cl: 83.9,
      cp: 1259,
      de: 36,
      k: 51.3,
      lys: 54.1,
      mg: 17.1,
      na: 25,
      p: 32.4,
      s: 27
    },
    working_moderate: {
      ca: 63,
      cl: 95.9,
      cp: 1382,
      de: 42,
      k: 57.6,
      lys: 59.4,
      mg: 20.7,
      na: 32,
      p: 37.8,
      s: 30.4
    },
    working_very_heavy: {
      ca: 72,
      cl: 167.4,
      cp: 1808,
      de: 62.1,
      k: 95.4,
      lys: 77.7,
      mg: 27,
      na: 73.8,
      p: 52.2,
      s: 33.8
    }
  }
};
var units = {
  animal: {
    bodyWeight: "kg",
    dailyIntake: "kg/day",
    dryMatterIntake: "kg DM/day",
    milkYield: "kg/day",
    weightGain: "kg/day"
  },
  dryMatterBasis: {
    ca: "%",
    conc: "%",
    cp: "%",
    de: "Mcal",
    hay: "%",
    k: "%",
    lys: "%",
    mg: "%",
    p: "%",
    vita: "IU"
  },
  economics: {
    dietCost: "currency/day",
    feedPrice: "currency/kg"
  },
  feed: {
    asFed: {
      adf: "%",
      amount: "kg",
      ash: "%",
      availableP: "%",
      ca: "%",
      cf: "%",
      cl: "%",
      co: "mg/kg",
      cp: "%",
      cu: "mg/kg",
      de: "Mcal/kg",
      dm: "%",
      ee: "%",
      fe: "mg/kg",
      i: "mg/kg",
      k: "%",
      lys: "%",
      me: "Kcal/kg",
      metCys: "%",
      methionine: "%",
      mg: "%",
      mn: "mg/kg",
      na: "%",
      ndf: "%",
      nel: "Mcal/kg",
      p: "%",
      s: "%",
      se: "mg/kg",
      starch: "%",
      sugar: "%",
      tdn: "%",
      vitA: "IU/kg",
      vitD: "IU/kg",
      vitE: "IU/kg",
      zn: "mg/kg"
    },
    dryMatterBasis: {
      adf: "%DM",
      ash: "%DM",
      availableP: "%DM",
      ca: "%DM",
      cf: "%DM",
      cl: "%DM",
      co: "mg/kg DM",
      cp: "%DM",
      cu: "mg/kg DM",
      de: "Mcal/kg DM",
      ee: "%DM",
      fe: "mg/kg DM",
      i: "mg/kg DM",
      k: "%DM",
      lys: "%DM",
      me: "Kcal/kg DM",
      metCys: "%DM",
      methionine: "%DM",
      mg: "%DM",
      mn: "mg/kg DM",
      na: "%DM",
      ndf: "%DM",
      nel: "Mcal/kg DM",
      p: "%DM",
      s: "%DM",
      se: "mg/kg DM",
      starch: "%DM",
      sugar: "%DM",
      tdn: "%DM",
      vitA: "IU/kg DM",
      vitD: "IU/kg DM",
      vitE: "IU/kg DM",
      zn: "mg/kg DM"
    }
  },
  feedConstraints: {
    fraction: "%",
    maxFraction: "%",
    maxKg: "kg/day",
    minKg: "kg/day",
    warningFraction: "%",
    warningKg: "kg/day"
  },
  mineralUnits: {
    co: "mg/Kg",
    cu: "mg/Kg",
    fe: "mg/Kg",
    i: ["mg/Kg", "mg/Kg"],
    mn: "mg/Kg",
    na: "%",
    s: "%",
    se: "mg/Kg",
    zn: "mg/Kg"
  },
  mineralsLimits: {
    max: "g/day",
    min: "g/day",
    tolerance: "%"
  },
  requirements: {
    availableP: "g/day",
    ca: "g/day",
    cl: "g/day",
    co: "mg/day",
    cp: "g/day",
    cu: "mg/day",
    de: "Mcal/day",
    fe: "mg/day",
    i: "mg/day",
    k: "g/day",
    lys: "g/day",
    me: "Kcal/day",
    metCys: "g/day",
    methionine: "g/day",
    mg: "g/day",
    mn: "mg/day",
    na: "g/day",
    nel: "Mcal/day",
    p: "g/day",
    s: "g/day",
    se: "mg/day",
    vitA: "IU/day",
    vitD: "IU/day",
    vitE: "IU/day",
    zn: "mg/day"
  },
  requirementsUnits: {
    ca: "g",
    cl: "g",
    cp: "g",
    de: "Mcal",
    k: "g",
    lys: "g",
    mg: "g",
    na: "g",
    p: "g",
    s: "g"
  },
  solver: {
    caEquation: "g/day",
    clEquation: "g/day",
    cpEquation: "kg/day",
    deEquation: "Mcal/day",
    decisionVariable: "kg/day",
    kEquation: "g/day",
    mgEquation: "g/day",
    naEquation: "g/day",
    objectiveCost: "currency/day",
    pEquation: "g/day",
    sEquation: "g/day",
    traceMinerals: "mg/day"
  }
};
var consumption = {
  adult_average: {
    concentrate: [0, 0.5],
    forage: [1.5, 2],
    total: [1.5, 2]
  },
  adult_high: {
    concentrate: [0.25, 0.75],
    forage: [1.5, 2],
    total: [1.75, 2.25]
  },
  adult_minimum: {
    concentrate: [0, 0],
    forage: [1.5, 1.75],
    total: [1.5, 1.75]
  },
  growing_12m: {
    concentrate: [1, 2],
    forage: [1, 1.5],
    total: [2, 3]
  },
  growing_18m: {
    concentrate: [1, 1.5],
    forage: [1, 1.5],
    total: [2, 2.5]
  },
  growing_18m_light: {
    concentrate: [1, 1.75],
    forage: [1, 1.5],
    total: [2, 2.75]
  },
  growing_18m_moderate: {
    concentrate: [1.25, 2],
    forage: [1, 1.5],
    total: [2.25, 3]
  },
  growing_24m: {
    concentrate: [1, 1.5],
    forage: [1, 1.5],
    total: [1.75, 2.5]
  },
  growing_24m_heavy: {
    concentrate: [1.25, 2],
    forage: [1, 1.5],
    total: [2.25, 3]
  },
  growing_24m_light: {
    concentrate: [1, 1.5],
    forage: [1, 1.5],
    total: [2, 2.5]
  },
  growing_24m_moderate: {
    concentrate: [1, 1.75],
    forage: [1, 1.5],
    total: [2, 2.75]
  },
  growing_24m_very_heavy: {
    concentrate: [1.5, 2.25],
    forage: [0.75, 1.25],
    total: [2.25, 3.25]
  },
  growing_4m: {
    concentrate: [2, 3],
    forage: [0.5, 1],
    total: [2.5, 3.5]
  },
  growing_6m: {
    concentrate: [1.5, 3],
    forage: [0.5, 1],
    total: [2, 3.5]
  },
  lactating_1m: {
    concentrate: [1, 2],
    forage: [1, 2],
    total: [2, 3.25]
  },
  lactating_2m: {
    concentrate: [1, 2],
    forage: [1, 2],
    total: [2, 3.25]
  },
  lactating_3m: {
    concentrate: [0.5, 1.5],
    forage: [1, 2],
    total: [2, 2.75]
  },
  lactating_4m: {
    concentrate: [0.25, 1.25],
    forage: [1.25, 2],
    total: [1.75, 2.5]
  },
  lactating_5m: {
    concentrate: [0.25, 1],
    forage: [1.25, 2],
    total: [1.75, 2.25]
  },
  lactating_6m: {
    concentrate: [0, 0.75],
    forage: [1.5, 2],
    total: [1.5, 2.25]
  },
  pregnant_10m: {
    concentrate: [0.5, 1],
    forage: [1, 1.5],
    total: [1.5, 2]
  },
  pregnant_11m: {
    concentrate: [0.75, 1.25],
    forage: [1, 1.25],
    total: [1.75, 2.25]
  },
  pregnant_1m: {
    concentrate: [0, 0.5],
    forage: [1.5, 2],
    total: [1.5, 2]
  },
  pregnant_2m: {
    concentrate: [0, 0.5],
    forage: [1.5, 2],
    total: [1.5, 2]
  },
  pregnant_3m: {
    concentrate: [0, 0.5],
    forage: [1.5, 2],
    total: [1.5, 2]
  },
  pregnant_4m: {
    concentrate: [0, 0.5],
    forage: [1.5, 2],
    total: [1.5, 2]
  },
  pregnant_5m: {
    concentrate: [0.25, 0.5],
    forage: [1.25, 1.75],
    total: [1.5, 2]
  },
  pregnant_6m: {
    concentrate: [0.25, 0.5],
    forage: [1.25, 1.75],
    total: [1.5, 2]
  },
  pregnant_7m: {
    concentrate: [0.25, 0.75],
    forage: [1.25, 1.75],
    total: [1.75, 2.25]
  },
  pregnant_8m: {
    concentrate: [0.25, 0.75],
    forage: [1.25, 1.75],
    total: [1.75, 2.25]
  },
  pregnant_9m: {
    concentrate: [0.5, 1],
    forage: [1, 1.5],
    total: [1.5, 2]
  },
  stallions_breeding: {
    concentrate: [0.5, 1.25],
    forage: [1.25, 2],
    total: [1.75, 2.5]
  },
  stallions_nonbreeding: {
    concentrate: [0, 0.5],
    forage: [1.5, 2],
    total: [1.5, 2]
  },
  working_heavy: {
    concentrate: [1, 2],
    forage: [0.75, 1.5],
    total: [2, 3]
  },
  working_light: {
    concentrate: [0.5, 1],
    forage: [1, 2],
    total: [1.5, 2.5]
  },
  working_moderate: {
    concentrate: [0.75, 1.5],
    forage: [1, 2],
    total: [1.75, 2.5]
  },
  working_very_heavy: {
    concentrate: [1.5, 2.25],
    forage: [0.75, 1.25],
    total: [2.25, 3.25]
  }
};

// calc/formulation/classification/feedDataAdapter.ts
var FEED_UNITS = {
  cp: "%",
  de: "Mcal/kg",
  dm: "%"
};
function loadFeeds() {
  const feedRecord = feeds;
  const records = [];
  for (const [feedId, value] of Object.entries(feedRecord)) {
    const typed = value;
    records.push({
      feedId,
      cp: typed.cp,
      de: typed.de,
      dm: typed.dm,
      displayName: typed.displayName,
      type: typed.type
    });
  }
  return records;
}
function loadFeedUnits() {
  return FEED_UNITS;
}
function getFeedCatalog() {
  return loadFeeds().map((r) => ({
    feedId: r.feedId,
    displayName: r.displayName ?? r.feedId
  }));
}
function getFeedById(feedId) {
  return loadFeeds().find((r) => r.feedId === feedId);
}

// ../feed-data-dairy/dist/index.js
var requirements2 = {
  maintenance_mature_lactating_cows: {
    400: {
      ca: 16,
      cp: 318,
      me: 12,
      ne_l: 7,
      p: 11,
      tdn: 3,
      vit_a: 3e4,
      vit_d: 12e3
    },
    450: {
      ca: 18,
      cp: 341,
      me: 13,
      ne_l: 8,
      p: 13,
      tdn: 3,
      vit_a: 34e3,
      vit_d: 14e3
    },
    500: {
      ca: 20,
      cp: 364,
      me: 14,
      ne_l: 8,
      p: 14,
      tdn: 4,
      vit_a: 38e3,
      vit_d: 15e3
    },
    550: {
      ca: 22,
      cp: 386,
      me: 15,
      ne_l: 9,
      p: 16,
      tdn: 4,
      vit_a: 42e3,
      vit_d: 17e3
    },
    600: {
      ca: 24,
      cp: 406,
      me: 16,
      ne_l: 10,
      p: 17,
      tdn: 4,
      vit_a: 46e3,
      vit_d: 18e3
    },
    650: {
      ca: 26,
      cp: 428,
      me: 17,
      ne_l: 10,
      p: 19,
      tdn: 5,
      vit_a: 49e3,
      vit_d: 2e4
    },
    700: {
      ca: 28,
      cp: 449,
      me: 18,
      ne_l: 11,
      p: 20,
      tdn: 5,
      vit_a: 53e3,
      vit_d: 21e3
    },
    750: {
      ca: 30,
      cp: 468,
      me: 19,
      ne_l: 11,
      p: 21,
      tdn: 5,
      vit_a: 57e3,
      vit_d: 23e3
    },
    800: {
      ca: 32,
      cp: 486,
      me: 20,
      ne_l: 12,
      p: 23,
      tdn: 5,
      vit_a: 61e3,
      vit_d: 24e3
    }
  },
  maintenance_plus_last_2_months_gestation: {
    400: {
      ca: 26,
      cp: 890,
      me: 15,
      ne_l: 9,
      p: 16,
      tdn: 4,
      vit_a: 3e4,
      vit_d: 12e3
    },
    450: {
      ca: 30,
      cp: 973,
      me: 17,
      ne_l: 10,
      p: 18,
      tdn: 5,
      vit_a: 34e3,
      vit_d: 14e3
    },
    500: {
      ca: 33,
      cp: 1053,
      me: 18,
      ne_l: 11,
      p: 20,
      tdn: 5,
      vit_a: 38e3,
      vit_d: 15e3
    },
    550: {
      ca: 36,
      cp: 1131,
      me: 19,
      ne_l: 12,
      p: 22,
      tdn: 5,
      vit_a: 42e3,
      vit_d: 17e3
    },
    600: {
      ca: 39,
      cp: 1207,
      me: 21,
      ne_l: 13,
      p: 24,
      tdn: 6,
      vit_a: 46e3,
      vit_d: 18e3
    },
    650: {
      ca: 43,
      cp: 1281,
      me: 22,
      ne_l: 13,
      p: 26,
      tdn: 6,
      vit_a: 49e3,
      vit_d: 2e4
    },
    700: {
      ca: 46,
      cp: 1355,
      me: 23,
      ne_l: 14,
      p: 28,
      tdn: 6,
      vit_a: 53e3,
      vit_d: 21e3
    },
    750: {
      ca: 49,
      cp: 1427,
      me: 24,
      ne_l: 15,
      p: 30,
      tdn: 7,
      vit_a: 57e3,
      vit_d: 23e3
    },
    800: {
      ca: 53,
      cp: 1497,
      me: 26,
      ne_l: 16,
      p: 32,
      tdn: 7,
      vit_a: 61e3,
      vit_d: 24e3
    }
  }
};
var units2 = {
  animal: {
    bodyWeight: "kg",
    dailyIntake: "kg/day",
    dryMatterIntake: "kg DM/day",
    milkYield: "kg/day",
    weightGain: "kg/day"
  },
  dryMatterIntake: {
    units: "% BW"
  },
  economics: {
    dietCost: "currency/day",
    feedPrice: "currency/kg"
  },
  feed: {
    asFed: {
      adf: "%",
      amount: "kg",
      ash: "%",
      availableP: "%",
      ca: "%",
      cf: "%",
      cl: "%",
      co: "mg/kg",
      cp: "%",
      cu: "mg/kg",
      de: "Mcal/kg",
      dm: "%",
      ee: "%",
      fe: "mg/kg",
      i: "mg/kg",
      k: "%",
      lys: "%",
      me: "Kcal/kg",
      metCys: "%",
      methionine: "%",
      mg: "%",
      mn: "mg/kg",
      na: "%",
      ndf: "%",
      nel: "Mcal/kg",
      p: "%",
      s: "%",
      se: "mg/kg",
      starch: "%",
      sugar: "%",
      tdn: "%",
      vitA: "IU/kg",
      vitD: "IU/kg",
      vitE: "IU/kg",
      zn: "mg/kg"
    },
    dryMatterBasis: {
      adf: "%DM",
      ash: "%DM",
      availableP: "%DM",
      ca: "%DM",
      cf: "%DM",
      cl: "%DM",
      co: "mg/kg DM",
      cp: "%DM",
      cu: "mg/kg DM",
      de: "Mcal/kg DM",
      ee: "%DM",
      fe: "mg/kg DM",
      i: "mg/kg DM",
      k: "%DM",
      lys: "%DM",
      me: "Kcal/kg DM",
      metCys: "%DM",
      methionine: "%DM",
      mg: "%DM",
      mn: "mg/kg DM",
      na: "%DM",
      ndf: "%DM",
      nel: "Mcal/kg DM",
      p: "%DM",
      s: "%DM",
      se: "mg/kg DM",
      starch: "%DM",
      sugar: "%DM",
      tdn: "%DM",
      vitA: "IU/kg DM",
      vitD: "IU/kg DM",
      vitE: "IU/kg DM",
      zn: "mg/kg DM"
    }
  },
  feedConstraints: {
    fraction: "%",
    maxFraction: "%",
    maxKg: "kg/day",
    minKg: "kg/day",
    warningFraction: "%",
    warningKg: "kg/day"
  },
  mineralsLimits: {
    max: "g/day",
    min: "g/day",
    tolerance: "%"
  },
  requirements: {
    availableP: "g/day",
    ca: "g/day",
    cl: "g/day",
    co: "mg/day",
    cp: "g/day",
    cu: "mg/day",
    de: "Mcal/day",
    fe: "mg/day",
    i: "mg/day",
    k: "g/day",
    lys: "g/day",
    me: "Kcal/day",
    metCys: "g/day",
    methionine: "g/day",
    mg: "g/day",
    mn: "mg/day",
    na: "g/day",
    nel: "Mcal/day",
    p: "g/day",
    s: "g/day",
    se: "mg/day",
    vitA: "IU/day",
    vitD: "IU/day",
    vitE: "IU/day",
    zn: "mg/day"
  },
  requirementsUnits: {
    ca: "g",
    cp: "g",
    me: "Mcal",
    ne_l: "Mcal",
    p: "g",
    tdn: "Kg",
    vit_a: "UI",
    vit_d: "UI"
  },
  solver: {
    caEquation: "g/day",
    clEquation: "g/day",
    cpEquation: "kg/day",
    deEquation: "Mcal/day",
    decisionVariable: "kg/day",
    kEquation: "g/day",
    mgEquation: "g/day",
    naEquation: "g/day",
    objectiveCost: "currency/day",
    pEquation: "g/day",
    sEquation: "g/day",
    traceMinerals: "mg/day"
  }
};

// ../feed-data-beef/dist/index.js
var requirements3 = {
  heifer: {
    requirements: {
      100: [
        {
          ca: 4,
          daily_gain: 0,
          digestible_protein: 0.1,
          dm: 2.1,
          neg: 0,
          nem: 2.43,
          p: 4,
          roughage: 100,
          tdn: 1.2,
          total_protein: 0.18
        },
        {
          ca: 14,
          daily_gain: 0.5,
          digestible_protein: 0.25,
          dm: 3,
          neg: 0.99,
          nem: 2.43,
          p: 11,
          roughage: 70,
          tdn: 1.9,
          total_protein: 0.37
        },
        {
          ca: 19,
          daily_gain: 0.7,
          digestible_protein: 0.29,
          dm: 2.9,
          neg: 1.44,
          nem: 2.43,
          p: 14,
          roughage: 50,
          tdn: 2.1,
          total_protein: 0.42
        },
        {
          ca: 24,
          daily_gain: 0.9,
          digestible_protein: 0.34,
          dm: 3,
          neg: 1.92,
          nem: 2.43,
          p: 19,
          roughage: 25,
          tdn: 2.3,
          total_protein: 0.48
        },
        {
          ca: 29,
          daily_gain: 1.1,
          digestible_protein: 0.39,
          dm: 3,
          neg: 2.43,
          nem: 2.43,
          p: 19,
          roughage: 15,
          tdn: 2.5,
          total_protein: 0.53
        }
      ],
      150: [
        {
          ca: 5,
          daily_gain: 0,
          digestible_protein: 0.14,
          dm: 2.8,
          neg: 0,
          nem: 3.3,
          p: 4,
          roughage: 100,
          tdn: 1.6,
          total_protein: 0.24
        },
        {
          ca: 14,
          daily_gain: 0.5,
          digestible_protein: 0.29,
          dm: 4.1,
          neg: 1.34,
          nem: 3.3,
          p: 12,
          roughage: 70,
          tdn: 2.6,
          total_protein: 0.45
        },
        {
          ca: 18,
          daily_gain: 0.7,
          digestible_protein: 0.33,
          dm: 4,
          neg: 1.95,
          nem: 3.3,
          p: 14,
          roughage: 50,
          tdn: 2.8,
          total_protein: 0.5
        },
        {
          ca: 23,
          daily_gain: 0.9,
          digestible_protein: 0.37,
          dm: 4,
          neg: 2.6,
          nem: 3.3,
          p: 17,
          roughage: 25,
          tdn: 3.1,
          total_protein: 0.54
        },
        {
          ca: 28,
          daily_gain: 1.1,
          digestible_protein: 0.42,
          dm: 4,
          neg: 3.3,
          nem: 3.3,
          p: 20,
          roughage: 15,
          tdn: 3.4,
          total_protein: 0.6
        }
      ],
      200: [
        {
          ca: 6,
          daily_gain: 0,
          digestible_protein: 0.17,
          dm: 3.5,
          neg: 0,
          nem: 4.1,
          p: 6,
          roughage: 100,
          tdn: 1.9,
          total_protein: 0.3
        },
        {
          ca: 10,
          daily_gain: 0.3,
          digestible_protein: 0.29,
          dm: 5.4,
          neg: 0.95,
          nem: 4.1,
          p: 10,
          roughage: 100,
          tdn: 3,
          total_protein: 0.49
        },
        {
          ca: 14,
          daily_gain: 0.5,
          digestible_protein: 0.35,
          dm: 6,
          neg: 1.66,
          nem: 4.1,
          p: 13,
          roughage: 80,
          tdn: 3.5,
          total_protein: 0.58
        },
        {
          ca: 18,
          daily_gain: 0.7,
          digestible_protein: 0.39,
          dm: 6,
          neg: 2.42,
          nem: 4.1,
          p: 16,
          roughage: 70,
          tdn: 3.8,
          total_protein: 0.61
        },
        {
          ca: 22,
          daily_gain: 0.9,
          digestible_protein: 0.4,
          dm: 5.3,
          neg: 3.23,
          nem: 4.1,
          p: 17,
          roughage: 35,
          tdn: 4,
          total_protein: 0.62
        },
        {
          ca: 25,
          daily_gain: 1.1,
          digestible_protein: 0.43,
          dm: 5,
          neg: 4.09,
          nem: 4.1,
          p: 19,
          roughage: 15,
          tdn: 4.3,
          total_protein: 0.64
        }
      ],
      250: [
        {
          ca: 7,
          daily_gain: 0,
          digestible_protein: 0.2,
          dm: 4.1,
          neg: 0,
          nem: 4.84,
          p: 7,
          roughage: 100,
          tdn: 2.3,
          total_protein: 0.35
        },
        {
          ca: 12,
          daily_gain: 0.3,
          digestible_protein: 0.33,
          dm: 6.4,
          neg: 1.13,
          nem: 4.84,
          p: 12,
          roughage: 100,
          tdn: 3.5,
          total_protein: 0.57
        },
        {
          ca: 13,
          daily_gain: 0.5,
          digestible_protein: 0.37,
          dm: 6,
          neg: 1.66,
          nem: 4.84,
          p: 13,
          roughage: 80,
          tdn: 3.5,
          total_protein: 0.62
        },
        {
          ca: 17,
          daily_gain: 0.7,
          digestible_protein: 0.38,
          dm: 5.8,
          neg: 2.86,
          nem: 4.84,
          p: 15,
          roughage: 55,
          tdn: 4.1,
          total_protein: 0.62
        },
        {
          ca: 21,
          daily_gain: 0.9,
          digestible_protein: 0.42,
          dm: 5.9,
          neg: 3.81,
          nem: 4.84,
          p: 17,
          roughage: 45,
          tdn: 4.6,
          total_protein: 0.65
        },
        {
          ca: 25,
          daily_gain: 1.1,
          digestible_protein: 0.48,
          dm: 6.2,
          neg: 4.84,
          nem: 4.84,
          p: 20,
          roughage: 20,
          tdn: 5.2,
          total_protein: 0.74
        },
        {
          ca: 27,
          daily_gain: 1.2,
          digestible_protein: 0.49,
          dm: 6.3,
          neg: 5.37,
          nem: 4.84,
          p: 21,
          roughage: 15,
          tdn: 5.4,
          total_protein: 0.75
        }
      ],
      300: [
        {
          ca: 9,
          daily_gain: 0,
          digestible_protein: 0.23,
          dm: 4.7,
          neg: 0,
          nem: 5.55,
          p: 9,
          roughage: 100,
          tdn: 2.6,
          total_protein: 0.4
        },
        {
          ca: 13,
          daily_gain: 0.3,
          digestible_protein: 0.36,
          dm: 7.4,
          neg: 1.29,
          nem: 5.55,
          p: 13,
          roughage: 100,
          tdn: 4,
          total_protein: 0.63
        },
        {
          ca: 14,
          daily_gain: 0.3,
          digestible_protein: 0.4,
          dm: 7.4,
          neg: 2.25,
          nem: 5.55,
          p: 14,
          roughage: 80,
          tdn: 4.5,
          total_protein: 0.65
        },
        {
          ca: 16,
          daily_gain: 0.7,
          digestible_protein: 0.4,
          dm: 6.6,
          neg: 3.37,
          nem: 5.55,
          p: 15,
          roughage: 55,
          tdn: 4.7,
          total_protein: 0.67
        },
        {
          ca: 20,
          daily_gain: 0.9,
          digestible_protein: 0.44,
          dm: 7.9,
          neg: 4.37,
          nem: 5.55,
          p: 17,
          roughage: 45,
          tdn: 5,
          total_protein: 0.7
        },
        {
          ca: 23,
          daily_gain: 1.1,
          digestible_protein: 0.49,
          dm: 7.5,
          neg: 5.55,
          nem: 5.55,
          p: 20,
          roughage: 20,
          tdn: 6,
          total_protein: 0.78
        },
        {
          ca: 24,
          daily_gain: 1.2,
          digestible_protein: 0.5,
          dm: 7.2,
          neg: 6.16,
          nem: 5.55,
          p: 20,
          roughage: 15,
          tdn: 6.2,
          total_protein: 0.79
        }
      ],
      350: [
        {
          ca: 10,
          daily_gain: 0,
          digestible_protein: 0.26,
          dm: 5.3,
          neg: 0,
          nem: 6.24,
          p: 10,
          roughage: 100,
          tdn: 2.9,
          total_protein: 0.46
        },
        {
          ca: 15,
          daily_gain: 0.3,
          digestible_protein: 0.39,
          dm: 8.2,
          neg: 1.45,
          nem: 6.24,
          p: 15,
          roughage: 100,
          tdn: 4.6,
          total_protein: 0.69
        },
        {
          ca: 15,
          daily_gain: 0.5,
          digestible_protein: 0.42,
          dm: 8.3,
          neg: 2.52,
          nem: 6.24,
          p: 15,
          roughage: 80,
          tdn: 5.4,
          total_protein: 0.73
        },
        {
          ca: 17,
          daily_gain: 0.7,
          digestible_protein: 0.43,
          dm: 7.9,
          neg: 3.68,
          nem: 6.24,
          p: 16,
          roughage: 55,
          tdn: 5.4,
          total_protein: 0.73
        },
        {
          ca: 17,
          daily_gain: 0.9,
          digestible_protein: 0.46,
          dm: 8.1,
          neg: 4.91,
          nem: 6.24,
          p: 17,
          roughage: 35,
          tdn: 6,
          total_protein: 0.77
        },
        {
          ca: 20,
          daily_gain: 1.1,
          digestible_protein: 0.5,
          dm: 8.3,
          neg: 6.23,
          nem: 6.24,
          p: 19,
          roughage: 20,
          tdn: 6.6,
          total_protein: 0.81
        },
        {
          ca: 21,
          daily_gain: 1.2,
          digestible_protein: 0.5,
          dm: 8.3,
          neg: 6.91,
          nem: 6.24,
          p: 20,
          roughage: 15,
          tdn: 6.9,
          total_protein: 0.81
        }
      ],
      400: [
        {
          ca: 11,
          daily_gain: 0,
          digestible_protein: 0.29,
          dm: 5.9,
          neg: 0,
          nem: 6.89,
          p: 11,
          roughage: 100,
          tdn: 3.3,
          total_protein: 0.51
        },
        {
          ca: 16,
          daily_gain: 0.3,
          digestible_protein: 0.43,
          dm: 9.1,
          neg: 1.61,
          nem: 6.89,
          p: 16,
          roughage: 100,
          tdn: 5,
          total_protein: 0.76
        },
        {
          ca: 16,
          daily_gain: 0.5,
          digestible_protein: 0.46,
          dm: 8.7,
          neg: 2.79,
          nem: 6.89,
          p: 15,
          roughage: 80,
          tdn: 5.4,
          total_protein: 0.79
        },
        {
          ca: 16,
          daily_gain: 0.7,
          digestible_protein: 0.46,
          dm: 8.7,
          neg: 4.06,
          nem: 6.89,
          p: 16,
          roughage: 55,
          tdn: 6,
          total_protein: 0.79
        },
        {
          ca: 17,
          daily_gain: 0.9,
          digestible_protein: 0.46,
          dm: 8.4,
          neg: 5.43,
          nem: 6.89,
          p: 17,
          roughage: 20,
          tdn: 6.5,
          total_protein: 0.79
        },
        {
          ca: 19,
          daily_gain: 1.1,
          digestible_protein: 0.49,
          dm: 8.3,
          neg: 6.88,
          nem: 6.89,
          p: 18,
          roughage: 15,
          tdn: 7.2,
          total_protein: 0.81
        }
      ],
      450: [
        {
          ca: 12,
          daily_gain: 0,
          digestible_protein: 0.31,
          dm: 6.4,
          neg: 0,
          nem: 7.52,
          p: 12,
          roughage: 100,
          tdn: 3.6,
          total_protein: 0.55
        },
        {
          ca: 16,
          daily_gain: 0.2,
          digestible_protein: 0.42,
          dm: 8.7,
          neg: 1.14,
          nem: 7.52,
          p: 16,
          roughage: 100,
          tdn: 4.8,
          total_protein: 0.72
        },
        {
          ca: 17,
          daily_gain: 0.5,
          digestible_protein: 0.46,
          dm: 9.3,
          neg: 3.05,
          nem: 7.52,
          p: 16,
          roughage: 75,
          tdn: 5.9,
          total_protein: 0.8
        },
        {
          ca: 18,
          daily_gain: 0.8,
          digestible_protein: 0.48,
          dm: 9.1,
          neg: 5.17,
          nem: 7.52,
          p: 17,
          roughage: 40,
          tdn: 6.8,
          total_protein: 0.82
        },
        {
          ca: 19,
          daily_gain: 1,
          digestible_protein: 0.48,
          dm: 8.3,
          neg: 6.71,
          nem: 7.52,
          p: 19,
          roughage: 12,
          tdn: 7.4,
          total_protein: 0.83
        }
      ]
    }
  },
  steer: {
    requirements: {
      100: [
        {
          ca: 4,
          daily_gain: 0,
          digestible_protein: 0.1,
          dm: 2.1,
          neg: 0,
          nem: 2.43,
          p: 4,
          roughage: 100,
          tdn: 1.2,
          total_protein: 0.18
        },
        {
          ca: 14,
          daily_gain: 0.5,
          digestible_protein: 0.24,
          dm: 2.9,
          neg: 0.89,
          nem: 2.43,
          p: 11,
          roughage: 70,
          tdn: 1.8,
          total_protein: 0.36
        },
        {
          ca: 19,
          daily_gain: 0.7,
          digestible_protein: 0.28,
          dm: 2.7,
          neg: 1.27,
          nem: 2.43,
          p: 13,
          roughage: 50,
          tdn: 2,
          total_protein: 0.4
        },
        {
          ca: 24,
          daily_gain: 0.9,
          digestible_protein: 0.33,
          dm: 2.8,
          neg: 1.68,
          nem: 2.43,
          p: 16,
          roughage: 25,
          tdn: 2.1,
          total_protein: 0.46
        },
        {
          ca: 28,
          daily_gain: 1.1,
          digestible_protein: 0.36,
          dm: 2.7,
          neg: 2.1,
          nem: 2.43,
          p: 19,
          roughage: 15,
          tdn: 2.3,
          total_protein: 0.49
        }
      ],
      150: [
        {
          ca: 5,
          daily_gain: 0,
          digestible_protein: 0.13,
          dm: 2.8,
          neg: 0,
          nem: 3.3,
          p: 5,
          roughage: 100,
          tdn: 1.6,
          total_protein: 0.23
        },
        {
          ca: 14,
          daily_gain: 0.5,
          digestible_protein: 0.28,
          dm: 4,
          neg: 1.2,
          nem: 3.3,
          p: 12,
          roughage: 70,
          tdn: 2.5,
          total_protein: 0.44
        },
        {
          ca: 18,
          daily_gain: 0.7,
          digestible_protein: 0.33,
          dm: 3.9,
          neg: 1.73,
          nem: 3.3,
          p: 14,
          roughage: 50,
          tdn: 2.7,
          total_protein: 0.49
        },
        {
          ca: 23,
          daily_gain: 0.9,
          digestible_protein: 0.37,
          dm: 3.8,
          neg: 2.27,
          nem: 3.3,
          p: 17,
          roughage: 25,
          tdn: 3,
          total_protein: 0.54
        },
        {
          ca: 28,
          daily_gain: 1.1,
          digestible_protein: 0.41,
          dm: 3.7,
          neg: 2.84,
          nem: 3.3,
          p: 20,
          roughage: 15,
          tdn: 3.1,
          total_protein: 0.58
        }
      ],
      200: [
        {
          ca: 6,
          daily_gain: 0,
          digestible_protein: 0.17,
          dm: 3.5,
          neg: 0,
          nem: 4.1,
          p: 6,
          roughage: 100,
          tdn: 1.9,
          total_protein: 0.3
        },
        {
          ca: 14,
          daily_gain: 0.5,
          digestible_protein: 0.35,
          dm: 5.8,
          neg: 1.49,
          nem: 4.1,
          p: 13,
          roughage: 80,
          tdn: 3.4,
          total_protein: 0.57
        },
        {
          ca: 18,
          daily_gain: 0.7,
          digestible_protein: 0.39,
          dm: 5.7,
          neg: 2.14,
          nem: 4.1,
          p: 16,
          roughage: 70,
          tdn: 3.6,
          total_protein: 0.61
        },
        {
          ca: 23,
          daily_gain: 0.9,
          digestible_protein: 0.41,
          dm: 4.9,
          neg: 2.82,
          nem: 4.1,
          p: 18,
          roughage: 35,
          tdn: 3.7,
          total_protein: 0.61
        },
        {
          ca: 27,
          daily_gain: 1.1,
          digestible_protein: 0.43,
          dm: 4.6,
          neg: 3.52,
          nem: 4.1,
          p: 20,
          roughage: 15,
          tdn: 3.9,
          total_protein: 0.63
        }
      ],
      250: [
        {
          ca: 8,
          daily_gain: 0,
          digestible_protein: 0.2,
          dm: 4.4,
          neg: 0,
          nem: 4.84,
          p: 8,
          roughage: 100,
          tdn: 2.3,
          total_protein: 0.35
        },
        {
          ca: 18,
          daily_gain: 0.7,
          digestible_protein: 0.39,
          dm: 5.8,
          neg: 2.53,
          nem: 4.84,
          p: 16,
          roughage: 55,
          tdn: 4,
          total_protein: 0.62
        },
        {
          ca: 22,
          daily_gain: 0.9,
          digestible_protein: 0.44,
          dm: 6.2,
          neg: 3.33,
          nem: 4.84,
          p: 19,
          roughage: 45,
          tdn: 4.5,
          total_protein: 0.69
        },
        {
          ca: 26,
          daily_gain: 1.1,
          digestible_protein: 0.48,
          dm: 6,
          neg: 4.17,
          nem: 4.84,
          p: 21,
          roughage: 20,
          tdn: 4.7,
          total_protein: 0.73
        },
        {
          ca: 30,
          daily_gain: 1.3,
          digestible_protein: 0.51,
          dm: 6,
          neg: 5.04,
          nem: 4.84,
          p: 23,
          roughage: 15,
          tdn: 5,
          total_protein: 0.76
        }
      ],
      300: [
        {
          ca: 9,
          daily_gain: 0,
          digestible_protein: 0.23,
          dm: 4.7,
          neg: 0,
          nem: 5.55,
          p: 9,
          roughage: 100,
          tdn: 2.6,
          total_protein: 0.4
        },
        {
          ca: 22,
          daily_gain: 0.9,
          digestible_protein: 0.5,
          dm: 4.7,
          neg: 3.82,
          nem: 5.55,
          p: 19,
          roughage: 45,
          tdn: 5.4,
          total_protein: 0.81
        },
        {
          ca: 25,
          daily_gain: 1.1,
          digestible_protein: 0.52,
          dm: 7.6,
          neg: 4.78,
          nem: 5.55,
          p: 22,
          roughage: 20,
          tdn: 6,
          total_protein: 0.82
        },
        {
          ca: 29,
          daily_gain: 1.3,
          digestible_protein: 0.54,
          dm: 7.1,
          neg: 5.77,
          nem: 5.55,
          p: 23,
          roughage: 15,
          tdn: 6.1,
          total_protein: 0.83
        },
        {
          ca: 31,
          daily_gain: 1.4,
          digestible_protein: 0.57,
          dm: 7.3,
          neg: 6.29,
          nem: 5.55,
          p: 25,
          roughage: 15,
          tdn: 6.2,
          total_protein: 0.87
        }
      ],
      350: [
        {
          ca: 10,
          daily_gain: 0,
          digestible_protein: 0.26,
          dm: 5.3,
          neg: 0,
          nem: 6.24,
          p: 10,
          roughage: 100,
          tdn: 2.9,
          total_protein: 0.46
        },
        {
          ca: 20,
          daily_gain: 0.9,
          digestible_protein: 0.49,
          dm: 8,
          neg: 4.29,
          nem: 6.24,
          p: 18,
          roughage: 45,
          tdn: 5.8,
          total_protein: 0.8
        },
        {
          ca: 23,
          daily_gain: 1.1,
          digestible_protein: 0.52,
          dm: 8,
          neg: 5.36,
          nem: 6.24,
          p: 20,
          roughage: 20,
          tdn: 6.2,
          total_protein: 0.83
        },
        {
          ca: 26,
          daily_gain: 1.3,
          digestible_protein: 0.55,
          dm: 8.2,
          neg: 6.48,
          nem: 6.24,
          p: 22,
          roughage: 15,
          tdn: 6.8,
          total_protein: 0.87
        },
        {
          ca: 28,
          daily_gain: 1.4,
          digestible_protein: 0.57,
          dm: 8.2,
          neg: 7.06,
          nem: 6.24,
          p: 24,
          roughage: 15,
          tdn: 7,
          total_protein: 0.9
        }
      ],
      400: [
        {
          ca: 11,
          daily_gain: 0,
          digestible_protein: 0.29,
          dm: 5.9,
          neg: 0,
          nem: 6.89,
          p: 11,
          roughage: 100,
          tdn: 3.3,
          total_protein: 0.51
        },
        {
          ca: 21,
          daily_gain: 0.9,
          digestible_protein: 0.54,
          dm: 10,
          neg: 5.33,
          nem: 6.89,
          p: 20,
          roughage: 45,
          tdn: 6.8,
          total_protein: 0.87
        },
        {
          ca: 23,
          daily_gain: 1.1,
          digestible_protein: 0.54,
          dm: 8.5,
          neg: 6.54,
          nem: 6.89,
          p: 21,
          roughage: 20,
          tdn: 7,
          total_protein: 0.87
        },
        {
          ca: 25,
          daily_gain: 1.3,
          digestible_protein: 0.56,
          dm: 8.6,
          neg: 7.16,
          nem: 6.89,
          p: 22,
          roughage: 15,
          tdn: 7.3,
          total_protein: 0.9
        },
        {
          ca: 26,
          daily_gain: 1.4,
          digestible_protein: 0.59,
          dm: 9,
          neg: 7.8,
          nem: 6.89,
          p: 23,
          roughage: 15,
          tdn: 7.7,
          total_protein: 0.94
        }
      ],
      450: [
        {
          ca: 12,
          daily_gain: 0,
          digestible_protein: 0.31,
          dm: 6.4,
          neg: 0,
          nem: 7.52,
          p: 12,
          roughage: 100,
          tdn: 3.6,
          total_protein: 0.54
        },
        {
          ca: 22,
          daily_gain: 1,
          digestible_protein: 0.57,
          dm: 10.3,
          neg: 5.82,
          nem: 7.52,
          p: 20,
          roughage: 45,
          tdn: 7.4,
          total_protein: 0.96
        },
        {
          ca: 23,
          daily_gain: 1.2,
          digestible_protein: 0.58,
          dm: 10.2,
          neg: 7.14,
          nem: 7.52,
          p: 22,
          roughage: 20,
          tdn: 7.9,
          total_protein: 0.97
        },
        {
          ca: 24,
          daily_gain: 1.3,
          digestible_protein: 0.59,
          dm: 9.3,
          neg: 7.83,
          nem: 7.52,
          p: 23,
          roughage: 15,
          tdn: 8,
          total_protein: 0.97
        },
        {
          ca: 25,
          daily_gain: 1.4,
          digestible_protein: 0.6,
          dm: 9.8,
          neg: 8.52,
          nem: 7.52,
          p: 23,
          roughage: 15,
          tdn: 8.4,
          total_protein: 0.98
        }
      ],
      500: [
        {
          ca: 13,
          daily_gain: 0,
          digestible_protein: 0.34,
          dm: 7,
          neg: 0,
          nem: 8.14,
          p: 13,
          roughage: 100,
          tdn: 3.8,
          total_protein: 0.6
        },
        {
          ca: 19,
          daily_gain: 0.9,
          digestible_protein: 0.56,
          dm: 10.5,
          neg: 5.6,
          nem: 8.14,
          p: 19,
          roughage: 45,
          tdn: 7.5,
          total_protein: 0.95
        },
        {
          ca: 20,
          daily_gain: 1.1,
          digestible_protein: 0.57,
          dm: 10.4,
          neg: 7.01,
          nem: 8.14,
          p: 20,
          roughage: 20,
          tdn: 8.1,
          total_protein: 0.96
        },
        {
          ca: 21,
          daily_gain: 1.2,
          digestible_protein: 0.58,
          dm: 9.6,
          neg: 7.73,
          nem: 8.14,
          p: 21,
          roughage: 15,
          tdn: 8,
          total_protein: 0.97
        },
        {
          ca: 22,
          daily_gain: 1.3,
          digestible_protein: 0.6,
          dm: 10,
          neg: 8.47,
          nem: 8.14,
          p: 22,
          roughage: 15,
          tdn: 8.7,
          total_protein: 0.97
        }
      ]
    }
  }
};
var units3 = {
  animal: {
    bodyWeight: "kg",
    dailyIntake: "kg/day",
    dryMatterIntake: "kg DM/day",
    milkYield: "kg/day",
    weightGain: "kg/day"
  },
  economics: {
    dietCost: "currency/day",
    feedPrice: "currency/kg"
  },
  feed: {
    asFed: {
      adf: "%",
      amount: "kg",
      ash: "%",
      availableP: "%",
      ca: "%",
      cf: "%",
      cl: "%",
      co: "mg/kg",
      cp: "%",
      cu: "mg/kg",
      de: "Mcal/kg",
      dm: "%",
      ee: "%",
      fe: "mg/kg",
      i: "mg/kg",
      k: "%",
      lys: "%",
      me: "Kcal/kg",
      metCys: "%",
      methionine: "%",
      mg: "%",
      mn: "mg/kg",
      na: "%",
      ndf: "%",
      nel: "Mcal/kg",
      p: "%",
      s: "%",
      se: "mg/kg",
      starch: "%",
      sugar: "%",
      tdn: "%",
      vitA: "IU/kg",
      vitD: "IU/kg",
      vitE: "IU/kg",
      zn: "mg/kg"
    },
    dryMatterBasis: {
      adf: "%DM",
      ash: "%DM",
      availableP: "%DM",
      ca: "%DM",
      cf: "%DM",
      cl: "%DM",
      co: "mg/kg DM",
      cp: "%DM",
      cu: "mg/kg DM",
      de: "Mcal/kg DM",
      ee: "%DM",
      fe: "mg/kg DM",
      i: "mg/kg DM",
      k: "%DM",
      lys: "%DM",
      me: "Kcal/kg DM",
      metCys: "%DM",
      methionine: "%DM",
      mg: "%DM",
      mn: "mg/kg DM",
      na: "%DM",
      ndf: "%DM",
      nel: "Mcal/kg DM",
      p: "%DM",
      s: "%DM",
      se: "mg/kg DM",
      starch: "%DM",
      sugar: "%DM",
      tdn: "%DM",
      vitA: "IU/kg DM",
      vitD: "IU/kg DM",
      vitE: "IU/kg DM",
      zn: "mg/kg DM"
    }
  },
  feedConstraints: {
    fraction: "%",
    maxFraction: "%",
    maxKg: "kg/day",
    minKg: "kg/day",
    warningFraction: "%",
    warningKg: "kg/day"
  },
  mineralsLimits: {
    max: "g/day",
    min: "g/day",
    tolerance: "%"
  },
  requirements: {
    availableP: "g/day",
    ca: "g/day",
    cl: "g/day",
    co: "mg/day",
    cp: "g/day",
    cu: "mg/day",
    de: "Mcal/day",
    fe: "mg/day",
    i: "mg/day",
    k: "g/day",
    lys: "g/day",
    me: "Kcal/day",
    metCys: "g/day",
    methionine: "g/day",
    mg: "g/day",
    mn: "mg/day",
    na: "g/day",
    nel: "Mcal/day",
    p: "g/day",
    s: "g/day",
    se: "mg/day",
    vitA: "IU/day",
    vitD: "IU/day",
    vitE: "IU/day",
    zn: "mg/day"
  },
  requirementsUnits: {
    heifer: {
      ca: "g",
      daily_gain: "Kg",
      digestible_protein: "Kg",
      dm: "Kg",
      neg: "Mcal",
      nem: "Mcal",
      p: "g",
      roughage: "%",
      tdn: "Kg",
      total_protein: "Kg"
    },
    steer: {
      ca: "g",
      daily_gain: "Kg",
      digestible_protein: "Kg",
      dm: "Kg",
      neg: "Mcal",
      nem: "Mcal",
      p: "g",
      roughage: "%",
      tdn: "Kg",
      total_protein: "Kg"
    }
  },
  solver: {
    caEquation: "g/day",
    clEquation: "g/day",
    cpEquation: "kg/day",
    deEquation: "Mcal/day",
    decisionVariable: "kg/day",
    kEquation: "g/day",
    mgEquation: "g/day",
    naEquation: "g/day",
    objectiveCost: "currency/day",
    pEquation: "g/day",
    sEquation: "g/day",
    traceMinerals: "mg/day"
  }
};

// ../feed-data-goat/dist/index.js
var requirements4 = {
  additional_requirements: {
    growth_weight_gain: {
      "100g_per_day": {
        ca: 1,
        dm_2_0_bw: 0,
        dm_2_0_total: 0.36,
        dm_2_4_bw: 0,
        dm_2_4_total: 0.3,
        p: 0.7,
        tdn: 200,
        tp: 28
      },
      "300g_per_day": {
        ca: 2,
        dm_2_0_bw: 0,
        dm_2_0_total: 0.54,
        dm_2_4_bw: 0,
        dm_2_4_total: 0.45,
        p: 1.4,
        tdn: 300,
        tp: 42
      },
      "50g_per_day": {
        ca: 1,
        dm_2_0_bw: 0,
        dm_2_0_total: 0.18,
        dm_2_4_bw: 0,
        dm_2_4_total: 0.15,
        p: 0.7,
        tdn: 100,
        tp: 14
      }
    },
    late_pregnancy: {
      all_sizes: {
        ca: 2,
        dm_2_0_bw: 0,
        dm_2_0_total: 0.71,
        dm_2_4_bw: 0,
        dm_2_4_total: 0.59,
        p: 1.4,
        tdn: 397,
        tp: 82
      }
    },
    milk_production_per_kg: {
      "2.5_fat": {
        ca: 2,
        dm_2_0_bw: 0,
        dm_2_0_total: 0,
        dm_2_4_bw: 0,
        dm_2_4_total: 0,
        p: 1.4,
        tdn: 333,
        tp: 59
      },
      "3.0_fat": {
        ca: 2,
        dm_2_0_bw: 0,
        dm_2_0_total: 0,
        dm_2_4_bw: 0,
        dm_2_4_total: 0,
        p: 1.4,
        tdn: 337,
        tp: 64
      },
      "3.5_fat": {
        ca: 2,
        dm_2_0_bw: 0,
        dm_2_0_total: 0,
        dm_2_4_bw: 0,
        dm_2_4_total: 0,
        p: 1.4,
        tdn: 342,
        tp: 68
      },
      "4.0_fat": {
        ca: 3,
        dm_2_0_bw: 0,
        dm_2_0_total: 0,
        dm_2_4_bw: 0,
        dm_2_4_total: 0,
        p: 2.1,
        tdn: 346,
        tp: 72
      },
      "4.5_fat": {
        ca: 3,
        dm_2_0_bw: 0,
        dm_2_0_total: 0,
        dm_2_4_bw: 0,
        dm_2_4_total: 0,
        p: 2.1,
        tdn: 351,
        tp: 77
      },
      "5.0_fat": {
        ca: 3,
        dm_2_0_bw: 0,
        dm_2_0_total: 0,
        dm_2_4_bw: 0,
        dm_2_4_total: 0,
        p: 2.1,
        tdn: 356,
        tp: 82
      }
    }
  },
  goat_requirements: {
    maintenance_only: {
      "10_kg": {
        ca: 1,
        dm_2_0_bw: 2.8,
        dm_2_0_total: 0.28,
        dm_2_4_bw: 2.4,
        dm_2_4_total: 0.24,
        p: 0.7,
        tdn: 159,
        tp: 22
      },
      "20_kg": {
        ca: 1,
        dm_2_0_bw: 2.4,
        dm_2_0_total: 0.48,
        dm_2_4_bw: 2,
        dm_2_4_total: 0.4,
        p: 0.7,
        tdn: 267,
        tp: 38
      },
      "30_kg": {
        ca: 2,
        dm_2_0_bw: 2.2,
        dm_2_0_total: 0.65,
        dm_2_4_bw: 1.8,
        dm_2_4_total: 0.54,
        p: 1.4,
        tdn: 362,
        tp: 51
      },
      "40_kg": {
        ca: 2,
        dm_2_0_bw: 2,
        dm_2_0_total: 0.81,
        dm_2_4_bw: 1.7,
        dm_2_4_total: 0.67,
        p: 1.4,
        tdn: 448,
        tp: 63
      },
      "50_kg": {
        ca: 3,
        dm_2_0_bw: 1.9,
        dm_2_0_total: 0.95,
        dm_2_4_bw: 1.6,
        dm_2_4_total: 0.79,
        p: 2.1,
        tdn: 530,
        tp: 75
      },
      "60_kg": {
        ca: 3,
        dm_2_0_bw: 1.8,
        dm_2_0_total: 1.09,
        dm_2_4_bw: 1.5,
        dm_2_4_total: 0.91,
        p: 2.1,
        tdn: 608,
        tp: 86
      },
      "70_kg": {
        ca: 4,
        dm_2_0_bw: 1.8,
        dm_2_0_total: 1.23,
        dm_2_4_bw: 1.5,
        dm_2_4_total: 1.02,
        p: 2.8,
        tdn: 682,
        tp: 96
      }
    },
    maintenance_plus_high_activity: {
      "100_kg": {
        ca: 8,
        dm_2_0_bw: 2.8,
        dm_2_0_total: 2.81,
        dm_2_4_bw: 2.3,
        dm_2_4_total: 2.34,
        p: 5.6,
        tdn: 1559,
        tp: 215
      },
      "10_kg": {
        ca: 2,
        dm_2_0_bw: 5,
        dm_2_0_total: 0.5,
        dm_2_4_bw: 4.2,
        dm_2_4_total: 0.42,
        p: 1.4,
        tdn: 278,
        tp: 38
      },
      "20_kg": {
        ca: 2,
        dm_2_0_bw: 4.2,
        dm_2_0_total: 0.84,
        dm_2_4_bw: 3.5,
        dm_2_4_total: 0.7,
        p: 1.4,
        tdn: 467,
        tp: 64
      },
      "30_kg": {
        ca: 3,
        dm_2_0_bw: 3.8,
        dm_2_0_total: 1.14,
        dm_2_4_bw: 3.2,
        dm_2_4_total: 0.95,
        p: 2.1,
        tdn: 634,
        tp: 87
      },
      "40_kg": {
        ca: 4,
        dm_2_0_bw: 3.5,
        dm_2_0_total: 1.41,
        dm_2_4_bw: 3,
        dm_2_4_total: 1.18,
        p: 2.8,
        tdn: 784,
        tp: 108
      },
      "50_kg": {
        ca: 5,
        dm_2_0_bw: 3.3,
        dm_2_0_total: 1.67,
        dm_2_4_bw: 2.7,
        dm_2_4_total: 1.39,
        p: 3.5,
        tdn: 928,
        tp: 128
      },
      "60_kg": {
        ca: 6,
        dm_2_0_bw: 3.2,
        dm_2_0_total: 1.92,
        dm_2_4_bw: 2.7,
        dm_2_4_total: 1.6,
        p: 4.2,
        tdn: 1064,
        tp: 146
      },
      "70_kg": {
        ca: 6,
        dm_2_0_bw: 3,
        dm_2_0_total: 2.14,
        dm_2_4_bw: 2.6,
        dm_2_4_total: 1.79,
        p: 4.2,
        tdn: 1194,
        tp: 165
      },
      "80_kg": {
        ca: 7,
        dm_2_0_bw: 3,
        dm_2_0_total: 2.37,
        dm_2_4_bw: 2.5,
        dm_2_4_total: 1.98,
        p: 4.9,
        tdn: 1320,
        tp: 182
      },
      "90_kg": {
        ca: 8,
        dm_2_0_bw: 2.9,
        dm_2_0_total: 2.59,
        dm_2_4_bw: 2.4,
        dm_2_4_total: 2.16,
        p: 5.6,
        tdn: 1442,
        tp: 198
      }
    },
    maintenance_plus_low_activity: {
      "100_kg": {
        ca: 6,
        dm_2_0_bw: 2,
        dm_2_0_total: 2,
        dm_2_4_bw: 1.7,
        dm_2_4_total: 1.67,
        p: 4.2,
        tdn: 1114,
        tp: 153
      },
      "10_kg": {
        ca: 1,
        dm_2_0_bw: 3.6,
        dm_2_0_total: 0.36,
        dm_2_4_bw: 3,
        dm_2_4_total: 0.3,
        p: 0.7,
        tdn: 199,
        tp: 27
      },
      "20_kg": {
        ca: 2,
        dm_2_0_bw: 3,
        dm_2_0_total: 0.6,
        dm_2_4_bw: 2.5,
        dm_2_4_total: 0.5,
        p: 1.4,
        tdn: 334,
        tp: 46
      },
      "30_kg": {
        ca: 2,
        dm_2_0_bw: 2.7,
        dm_2_0_total: 0.81,
        dm_2_4_bw: 2.2,
        dm_2_4_total: 0.67,
        p: 1.4,
        tdn: 452,
        tp: 62
      },
      "40_kg": {
        ca: 3,
        dm_2_0_bw: 2.5,
        dm_2_0_total: 1.01,
        dm_2_4_bw: 2.1,
        dm_2_4_total: 0.84,
        p: 2.1,
        tdn: 560,
        tp: 77
      },
      "50_kg": {
        ca: 4,
        dm_2_0_bw: 2.4,
        dm_2_0_total: 1.19,
        dm_2_4_bw: 2,
        dm_2_4_total: 0.99,
        p: 2.8,
        tdn: 662,
        tp: 91
      },
      "60_kg": {
        ca: 4,
        dm_2_0_bw: 2.3,
        dm_2_0_total: 1.36,
        dm_2_4_bw: 1.9,
        dm_2_4_total: 1.14,
        p: 2.8,
        tdn: 760,
        tp: 105
      },
      "70_kg": {
        ca: 5,
        dm_2_0_bw: 2.2,
        dm_2_0_total: 1.54,
        dm_2_4_bw: 1.8,
        dm_2_4_total: 1.28,
        p: 3.5,
        tdn: 852,
        tp: 118
      },
      "80_kg": {
        ca: 5,
        dm_2_0_bw: 2.1,
        dm_2_0_total: 1.7,
        dm_2_4_bw: 1.8,
        dm_2_4_total: 1.41,
        p: 3.5,
        tdn: 942,
        tp: 130
      },
      "90_kg": {
        ca: 6,
        dm_2_0_bw: 2.1,
        dm_2_0_total: 1.85,
        dm_2_4_bw: 1.7,
        dm_2_4_total: 1.54,
        p: 4.2,
        tdn: 1030,
        tp: 142
      }
    },
    maintenance_plus_medium_activity: {
      "100_kg": {
        ca: 7,
        dm_2_0_bw: 2.4,
        dm_2_0_total: 2.41,
        dm_2_4_bw: 2,
        dm_2_4_total: 2.01,
        p: 4.9,
        tdn: 1336,
        tp: 184
      },
      "10_kg": {
        ca: 1,
        dm_2_0_bw: 4.3,
        dm_2_0_total: 0.43,
        dm_2_4_bw: 3.6,
        dm_2_4_total: 0.36,
        p: 0.7,
        tdn: 239,
        tp: 33
      },
      "20_kg": {
        ca: 2,
        dm_2_0_bw: 3.6,
        dm_2_0_total: 0.72,
        dm_2_4_bw: 3,
        dm_2_4_total: 0.6,
        p: 1.4,
        tdn: 400,
        tp: 55
      },
      "30_kg": {
        ca: 3,
        dm_2_0_bw: 3.3,
        dm_2_0_total: 0.98,
        dm_2_4_bw: 2.7,
        dm_2_4_total: 0.81,
        p: 2.1,
        tdn: 543,
        tp: 74
      },
      "40_kg": {
        ca: 4,
        dm_2_0_bw: 3,
        dm_2_0_total: 1.21,
        dm_2_4_bw: 2.5,
        dm_2_4_total: 1.01,
        p: 2.8,
        tdn: 672,
        tp: 93
      },
      "50_kg": {
        ca: 4,
        dm_2_0_bw: 2.9,
        dm_2_0_total: 1.43,
        dm_2_4_bw: 2.4,
        dm_2_4_total: 1.19,
        p: 2.8,
        tdn: 795,
        tp: 110
      },
      "60_kg": {
        ca: 5,
        dm_2_0_bw: 2.7,
        dm_2_0_total: 1.64,
        dm_2_4_bw: 2.3,
        dm_2_4_total: 1.37,
        p: 3.5,
        tdn: 912,
        tp: 126
      },
      "70_kg": {
        ca: 6,
        dm_2_0_bw: 2.6,
        dm_2_0_total: 1.84,
        dm_2_4_bw: 2.2,
        dm_2_4_total: 1.53,
        p: 4.2,
        tdn: 1023,
        tp: 141
      },
      "80_kg": {
        ca: 6,
        dm_2_0_bw: 2.5,
        dm_2_0_total: 2.03,
        dm_2_4_bw: 2.1,
        dm_2_4_total: 1.69,
        p: 4.2,
        tdn: 1131,
        tp: 156
      },
      "90_kg": {
        ca: 7,
        dm_2_0_bw: 2.5,
        dm_2_0_total: 2.22,
        dm_2_4_bw: 2,
        dm_2_4_total: 1.85,
        p: 4.9,
        tdn: 1236,
        tp: 170
      }
    }
  }
};
var units4 = {
  animal: {
    bodyWeight: "kg",
    dailyIntake: "kg/day",
    dryMatterIntake: "kg DM/day",
    milkYield: "kg/day",
    weightGain: "kg/day"
  },
  economics: {
    dietCost: "currency/day",
    feedPrice: "currency/kg"
  },
  feed: {
    asFed: {
      adf: "%",
      amount: "kg",
      ash: "%",
      availableP: "%",
      ca: "%",
      cf: "%",
      cl: "%",
      co: "mg/kg",
      cp: "%",
      cu: "mg/kg",
      de: "Mcal/kg",
      dm: "%",
      ee: "%",
      fe: "mg/kg",
      i: "mg/kg",
      k: "%",
      lys: "%",
      me: "Kcal/kg",
      metCys: "%",
      methionine: "%",
      mg: "%",
      mn: "mg/kg",
      na: "%",
      ndf: "%",
      nel: "Mcal/kg",
      p: "%",
      s: "%",
      se: "mg/kg",
      starch: "%",
      sugar: "%",
      tdn: "%",
      vitA: "IU/kg",
      vitD: "IU/kg",
      vitE: "IU/kg",
      zn: "mg/kg"
    },
    dryMatterBasis: {
      adf: "%DM",
      ash: "%DM",
      availableP: "%DM",
      ca: "%DM",
      cf: "%DM",
      cl: "%DM",
      co: "mg/kg DM",
      cp: "%DM",
      cu: "mg/kg DM",
      de: "Mcal/kg DM",
      ee: "%DM",
      fe: "mg/kg DM",
      i: "mg/kg DM",
      k: "%DM",
      lys: "%DM",
      me: "Kcal/kg DM",
      metCys: "%DM",
      methionine: "%DM",
      mg: "%DM",
      mn: "mg/kg DM",
      na: "%DM",
      ndf: "%DM",
      nel: "Mcal/kg DM",
      p: "%DM",
      s: "%DM",
      se: "mg/kg DM",
      starch: "%DM",
      sugar: "%DM",
      tdn: "%DM",
      vitA: "IU/kg DM",
      vitD: "IU/kg DM",
      vitE: "IU/kg DM",
      zn: "mg/kg DM"
    }
  },
  feedConstraints: {
    fraction: "%",
    maxFraction: "%",
    maxKg: "kg/day",
    minKg: "kg/day",
    warningFraction: "%",
    warningKg: "kg/day"
  },
  mineralsLimits: {
    max: "g/day",
    min: "g/day",
    tolerance: "%"
  },
  requirements: {
    availableP: "g/day",
    ca: "g/day",
    cl: "g/day",
    co: "mg/day",
    cp: "g/day",
    cu: "mg/day",
    de: "Mcal/day",
    fe: "mg/day",
    i: "mg/day",
    k: "g/day",
    lys: "g/day",
    me: "Kcal/day",
    metCys: "g/day",
    methionine: "g/day",
    mg: "g/day",
    mn: "mg/day",
    na: "g/day",
    nel: "Mcal/day",
    p: "g/day",
    s: "g/day",
    se: "mg/day",
    vitA: "IU/day",
    vitD: "IU/day",
    vitE: "IU/day",
    zn: "mg/day"
  },
  solver: {
    caEquation: "g/day",
    clEquation: "g/day",
    cpEquation: "kg/day",
    deEquation: "Mcal/day",
    decisionVariable: "kg/day",
    kEquation: "g/day",
    mgEquation: "g/day",
    naEquation: "g/day",
    objectiveCost: "currency/day",
    pEquation: "g/day",
    sEquation: "g/day",
    traceMinerals: "mg/day"
  }
};

// ../feed-data-sheep/dist/index.js
var requirements5 = {
  concentrationsPercent: {
    early_weaned_lambs: {
      10: {
        ca: 0.82,
        concentrate: 90,
        cp: 26.2,
        forage: 10,
        p: 0.38,
        tdn: 80
      },
      20: {
        ca: 0.54,
        concentrate: 85,
        cp: 16.9,
        forage: 15,
        p: 0.24,
        tdn: 78
      },
      30: {
        ca: 0.51,
        concentrate: 85,
        cp: 15.1,
        forage: 15,
        p: 0.24,
        tdn: 78
      },
      40: {
        ca: 0.55,
        concentrate: 85,
        cp: 14.5,
        forage: 15,
        p: 0.28,
        tdn: 78
      },
      50: {
        ca: 0.55,
        concentrate: 85,
        cp: 14.5,
        forage: 15,
        p: 0.28,
        tdn: 78
      },
      60: {
        ca: 0.55,
        concentrate: 85,
        cp: 14.5,
        forage: 15,
        p: 0.28,
        tdn: 78
      }
    },
    ewe_lambs: {
      gestation_early: {
        55: {
          ca: 0.35,
          concentrate: 15,
          cp: 10.6,
          forage: 85,
          p: 0.22,
          tdn: 59
        }
      },
      gestation_late_high_rate: {
        55: {
          ca: 0.48,
          concentrate: 40,
          cp: 12.8,
          forage: 60,
          p: 0.25,
          tdn: 66
        }
      },
      gestation_late_moderate_rate: {
        55: {
          ca: 0.39,
          concentrate: 30,
          cp: 11.8,
          forage: 70,
          p: 0.22,
          tdn: 63
        }
      },
      lactation_early_singles: {
        55: {
          ca: 0.3,
          concentrate: 40,
          cp: 13.1,
          forage: 60,
          p: 0.22,
          tdn: 66
        }
      },
      lactation_early_twins: {
        55: {
          ca: 0.37,
          concentrate: 50,
          cp: 13.7,
          forage: 50,
          p: 0.26,
          tdn: 69
        }
      }
    },
    ewes: {
      flushing: {
        70: {
          ca: 0.32,
          concentrate: 15,
          cp: 9.1,
          forage: 85,
          p: 0.18,
          tdn: 59
        }
      },
      gestation_early: {
        70: {
          ca: 0.25,
          concentrate: 0,
          cp: 9.3,
          forage: 100,
          p: 0.2,
          tdn: 55
        }
      },
      gestation_late_singles_or_lactation_late_singles: {
        70: {
          ca: 0.35,
          concentrate: 15,
          cp: 10.7,
          forage: 85,
          p: 0.23,
          tdn: 59
        }
      },
      gestation_late_twins_high_rate: {
        70: {
          ca: 0.4,
          concentrate: 35,
          cp: 11.3,
          forage: 65,
          p: 0.24,
          tdn: 65
        }
      },
      lactation_early_singles_or_lactation_late_twins: {
        70: {
          ca: 0.32,
          concentrate: 35,
          cp: 13.4,
          forage: 65,
          p: 0.26,
          tdn: 65
        }
      },
      lactation_early_twins: {
        70: {
          ca: 0.39,
          concentrate: 35,
          cp: 15,
          forage: 65,
          p: 0.29,
          tdn: 65
        }
      },
      maintenance: {
        70: {
          ca: 0.2,
          concentrate: 0,
          cp: 9.4,
          forage: 100,
          p: 0.2,
          tdn: 55
        }
      }
    },
    lambs_finishing: {
      30: {
        ca: 0.51,
        concentrate: 60,
        cp: 14.7,
        forage: 40,
        p: 0.24,
        tdn: 72
      },
      40: {
        ca: 0.42,
        concentrate: 75,
        cp: 11.6,
        forage: 25,
        p: 0.21,
        tdn: 76
      },
      50: {
        ca: 0.35,
        concentrate: 80,
        cp: 10,
        forage: 20,
        p: 0.19,
        tdn: 77
      }
    },
    replacement_ewe_lambs: {
      30: {
        ca: 0.53,
        concentrate: 35,
        cp: 12.8,
        forage: 65,
        p: 0.22,
        tdn: 65
      },
      40: {
        ca: 0.42,
        concentrate: 35,
        cp: 10.2,
        forage: 65,
        p: 0.18,
        tdn: 65
      },
      50: {
        ca: 0.31,
        concentrate: 15,
        cp: 9.1,
        forage: 85,
        p: 0.17,
        tdn: 59
      },
      60: {
        ca: 0.31,
        concentrate: 15,
        cp: 9.1,
        forage: 85,
        p: 0.17,
        tdn: 59
      },
      70: {
        ca: 0.31,
        concentrate: 15,
        cp: 9.1,
        forage: 85,
        p: 0.17,
        tdn: 59
      }
    },
    replacement_ram_lambs: {
      40: {
        ca: 0.43,
        concentrate: 30,
        cp: 13.5,
        forage: 70,
        p: 0.21,
        tdn: 63
      },
      60: {
        ca: 0.35,
        concentrate: 30,
        cp: 11,
        forage: 70,
        p: 0.18,
        tdn: 63
      },
      80: {
        ca: 0.3,
        concentrate: 30,
        cp: 9.6,
        forage: 70,
        p: 0.16,
        tdn: 63
      },
      90: {
        ca: 0.3,
        concentrate: 30,
        cp: 9.6,
        forage: 70,
        p: 0.16,
        tdn: 63
      },
      100: {
        ca: 0.3,
        concentrate: 30,
        cp: 9.6,
        forage: 70,
        p: 0.16,
        tdn: 63
      }
    }
  },
  requirements: {
    first_lambs_gestation_early: {
      40: {
        ca: 5.5,
        cp: 156,
        dm: 1.4,
        dm_percent: 3.5,
        p: 3,
        tdn: 0.83
      },
      50: {
        ca: 5.2,
        cp: 159,
        dm: 1.5,
        dm_percent: 3,
        p: 3.1,
        tdn: 0.88
      },
      60: {
        ca: 5.5,
        cp: 161,
        dm: 1.6,
        dm_percent: 2.7,
        p: 3.4,
        tdn: 0.94
      }
    },
    first_lambs_gestation_late: {
      40: {
        ca: 6.4,
        cp: 187,
        dm: 1.5,
        dm_percent: 3.8,
        p: 3.1,
        tdn: 0.94
      },
      50: {
        ca: 6.3,
        cp: 189,
        dm: 1.6,
        dm_percent: 3.2,
        p: 3.4,
        tdn: 1
      },
      60: {
        ca: 6.6,
        cp: 192,
        dm: 1.7,
        dm_percent: 2.8,
        p: 3.8,
        tdn: 1.07
      }
    },
    first_lambs_lactation_singles: {
      40: {
        ca: 6,
        cp: 257,
        dm: 1.7,
        dm_percent: 4.2,
        p: 4.3,
        tdn: 1.12
      },
      50: {
        ca: 6.5,
        cp: 282,
        dm: 2.1,
        dm_percent: 4.2,
        p: 4.7,
        tdn: 1.39
      },
      60: {
        ca: 6.8,
        cp: 295,
        dm: 2.3,
        dm_percent: 3.8,
        p: 5.1,
        tdn: 1.52
      }
    },
    first_lambs_lactation_twins: {
      40: {
        ca: 8.4,
        cp: 306,
        dm: 2.1,
        dm_percent: 5.2,
        p: 5.6,
        tdn: 1.45
      },
      50: {
        ca: 8.7,
        cp: 321,
        dm: 2.3,
        dm_percent: 4.6,
        p: 6,
        tdn: 1.59
      },
      60: {
        ca: 9,
        cp: 336,
        dm: 2.5,
        dm_percent: 4.2,
        p: 6.4,
        tdn: 1.72
      }
    },
    flushing: {
      50: {
        ca: 5.3,
        cp: 150,
        dm: 1.6,
        dm_percent: 3.2,
        p: 2.6,
        tdn: 0.94
      },
      60: {
        ca: 5.5,
        cp: 157,
        dm: 1.7,
        dm_percent: 2.8,
        p: 2.9,
        tdn: 1
      },
      70: {
        ca: 5.7,
        cp: 164,
        dm: 1.8,
        dm_percent: 2.6,
        p: 3.2,
        tdn: 1.06
      }
    },
    gestation_early: {
      50: {
        ca: 2.9,
        cp: 112,
        dm: 1.2,
        dm_percent: 2.4,
        p: 2.1,
        tdn: 0.67
      },
      60: {
        ca: 3.2,
        cp: 121,
        dm: 1.3,
        dm_percent: 2.2,
        p: 2.5,
        tdn: 0.72
      },
      70: {
        ca: 3.5,
        cp: 130,
        dm: 1.4,
        dm_percent: 2,
        p: 2.9,
        tdn: 0.77
      }
    },
    gestation_late_singles: {
      50: {
        ca: 5.9,
        cp: 175,
        dm: 1.6,
        dm_percent: 3.2,
        p: 4.8,
        tdn: 0.94
      },
      60: {
        ca: 6,
        cp: 184,
        dm: 1.7,
        dm_percent: 2.8,
        p: 5.2,
        tdn: 1
      },
      70: {
        ca: 6.2,
        cp: 193,
        dm: 1.8,
        dm_percent: 2.6,
        p: 5.6,
        tdn: 1.06
      }
    },
    lactation_early_singles: {
      50: {
        ca: 8.9,
        cp: 304,
        dm: 2.1,
        dm_percent: 4.2,
        p: 6.1,
        tdn: 1.36
      },
      60: {
        ca: 9.1,
        cp: 319,
        dm: 2.3,
        dm_percent: 3.8,
        p: 6.6,
        tdn: 1.5
      },
      70: {
        ca: 9.3,
        cp: 334,
        dm: 2.5,
        dm_percent: 3.6,
        p: 7,
        tdn: 1.63
      }
    },
    lactation_early_twins: {
      50: {
        ca: 10.5,
        cp: 389,
        dm: 2.4,
        dm_percent: 4.8,
        p: 7.3,
        tdn: 1.56
      },
      60: {
        ca: 10.7,
        cp: 405,
        dm: 2.6,
        dm_percent: 4.3,
        p: 7.7,
        tdn: 1.69
      },
      70: {
        ca: 11,
        cp: 420,
        dm: 2.8,
        dm_percent: 4,
        p: 8.1,
        tdn: 1.82
      }
    },
    lactation_late_singles: {
      50: {
        ca: 5.9,
        cp: 175,
        dm: 1.6,
        dm_percent: 3.2,
        p: 4.8,
        tdn: 0.94
      },
      60: {
        ca: 6,
        cp: 184,
        dm: 1.7,
        dm_percent: 2.8,
        p: 5.2,
        tdn: 1
      },
      70: {
        ca: 6.2,
        cp: 193,
        dm: 1.8,
        dm_percent: 2.6,
        p: 5.6,
        tdn: 1.06
      }
    },
    lactation_late_twins: {
      50: {
        ca: 8.9,
        cp: 304,
        dm: 2.1,
        dm_percent: 4.2,
        p: 6.1,
        tdn: 1.36
      },
      60: {
        ca: 9.1,
        cp: 319,
        dm: 2.3,
        dm_percent: 3.8,
        p: 6.6,
        tdn: 1.5
      },
      70: {
        ca: 9.3,
        cp: 334,
        dm: 2.5,
        dm_percent: 3.6,
        p: 7,
        tdn: 1.63
      }
    },
    lambs_early_weaned_moderate: {
      10: {
        ca: 4,
        cp: 127,
        dm: 0.5,
        dm_percent: 5,
        p: 1.9,
        tdn: 0.4
      },
      20: {
        ca: 5.4,
        cp: 167,
        dm: 1,
        dm_percent: 5,
        p: 2.5,
        tdn: 0.8
      },
      30: {
        ca: 6.7,
        cp: 191,
        dm: 1.3,
        dm_percent: 4.3,
        p: 3.2,
        tdn: 1
      },
      40: {
        ca: 7.7,
        cp: 202,
        dm: 1.5,
        dm_percent: 3.8,
        p: 3.9,
        tdn: 1.16
      },
      50: {
        ca: 7,
        cp: 181,
        dm: 1.5,
        dm_percent: 3,
        p: 3.8,
        tdn: 1.16
      }
    },
    lambs_early_weaned_rapid: {
      10: {
        ca: 4.9,
        cp: 157,
        dm: 0.6,
        dm_percent: 6,
        p: 2.2,
        tdn: 0.48
      },
      20: {
        ca: 6.5,
        cp: 205,
        dm: 1.2,
        dm_percent: 6,
        p: 2.9,
        tdn: 0.92
      },
      30: {
        ca: 7.2,
        cp: 216,
        dm: 1.4,
        dm_percent: 4.7,
        p: 3.4,
        tdn: 1.1
      },
      40: {
        ca: 8.6,
        cp: 234,
        dm: 1.5,
        dm_percent: 3.8,
        p: 4.3,
        tdn: 1.14
      },
      50: {
        ca: 9.4,
        cp: 240,
        dm: 1.7,
        dm_percent: 3.4,
        p: 4.8,
        tdn: 1.29
      },
      60: {
        ca: 8.2,
        cp: 240,
        dm: 1.7,
        dm_percent: 2.8,
        p: 4.5,
        tdn: 1.29
      }
    },
    lambs_finishing: {
      30: {
        ca: 6.6,
        cp: 191,
        dm: 1.3,
        dm_percent: 4.3,
        p: 3.2,
        tdn: 0.94
      },
      40: {
        ca: 6.6,
        cp: 185,
        dm: 1.6,
        dm_percent: 4,
        p: 3.3,
        tdn: 1.22
      },
      50: {
        ca: 5.6,
        cp: 160,
        dm: 1.6,
        dm_percent: 3.2,
        p: 3,
        tdn: 1.23
      }
    },
    maintenance: {
      50: {
        ca: 2,
        cp: 95,
        dm: 1,
        dm_percent: 2,
        p: 1.8,
        tdn: 0.55
      },
      60: {
        ca: 2.3,
        cp: 104,
        dm: 1.1,
        dm_percent: 1.8,
        p: 2.1,
        tdn: 0.61
      },
      70: {
        ca: 2.5,
        cp: 113,
        dm: 1.2,
        dm_percent: 1.7,
        p: 2.4,
        tdn: 0.66
      }
    },
    replacement_ewe_lambs: {
      30: {
        ca: 6.4,
        cp: 185,
        dm: 1.2,
        dm_percent: 4,
        p: 2.6,
        tdn: 0.78
      },
      40: {
        ca: 5.9,
        cp: 176,
        dm: 1.4,
        dm_percent: 3.5,
        p: 2.6,
        tdn: 0.91
      },
      50: {
        ca: 4.8,
        cp: 136,
        dm: 1.5,
        dm_percent: 3,
        p: 2.4,
        tdn: 0.88
      }
    },
    replacement_ram_lambs: {
      40: {
        ca: 7.8,
        cp: 243,
        dm: 1.8,
        dm_percent: 4.5,
        p: 3.7,
        tdn: 1.1
      },
      60: {
        ca: 8.4,
        cp: 263,
        dm: 2.4,
        dm_percent: 4,
        p: 4.2,
        tdn: 1.5
      },
      80: {
        ca: 8.5,
        cp: 268,
        dm: 2.8,
        dm_percent: 3.5,
        p: 4.6,
        tdn: 1.8
      }
    }
  }
};
var units5 = {
  animal: {
    bodyWeight: "kg",
    dailyIntake: "kg/day",
    dryMatterIntake: "kg DM/day",
    milkYield: "kg/day",
    weightGain: "kg/day"
  },
  economics: {
    dietCost: "currency/day",
    feedPrice: "currency/kg"
  },
  feed: {
    asFed: {
      adf: "%",
      amount: "kg",
      ash: "%",
      availableP: "%",
      ca: "%",
      cf: "%",
      cl: "%",
      co: "mg/kg",
      cp: "%",
      cu: "mg/kg",
      de: "Mcal/kg",
      dm: "%",
      ee: "%",
      fe: "mg/kg",
      i: "mg/kg",
      k: "%",
      lys: "%",
      me: "Kcal/kg",
      metCys: "%",
      methionine: "%",
      mg: "%",
      mn: "mg/kg",
      na: "%",
      ndf: "%",
      nel: "Mcal/kg",
      p: "%",
      s: "%",
      se: "mg/kg",
      starch: "%",
      sugar: "%",
      tdn: "%",
      vitA: "IU/kg",
      vitD: "IU/kg",
      vitE: "IU/kg",
      zn: "mg/kg"
    },
    dryMatterBasis: {
      adf: "%DM",
      ash: "%DM",
      availableP: "%DM",
      ca: "%DM",
      cf: "%DM",
      cl: "%DM",
      co: "mg/kg DM",
      cp: "%DM",
      cu: "mg/kg DM",
      de: "Mcal/kg DM",
      ee: "%DM",
      fe: "mg/kg DM",
      i: "mg/kg DM",
      k: "%DM",
      lys: "%DM",
      me: "Kcal/kg DM",
      metCys: "%DM",
      methionine: "%DM",
      mg: "%DM",
      mn: "mg/kg DM",
      na: "%DM",
      ndf: "%DM",
      nel: "Mcal/kg DM",
      p: "%DM",
      s: "%DM",
      se: "mg/kg DM",
      starch: "%DM",
      sugar: "%DM",
      tdn: "%DM",
      vitA: "IU/kg DM",
      vitD: "IU/kg DM",
      vitE: "IU/kg DM",
      zn: "mg/kg DM"
    }
  },
  feedConstraints: {
    fraction: "%",
    maxFraction: "%",
    maxKg: "kg/day",
    minKg: "kg/day",
    warningFraction: "%",
    warningKg: "kg/day"
  },
  mineralsLimits: {
    max: "g/day",
    min: "g/day",
    tolerance: "%"
  },
  requirements: {
    availableP: "g/day",
    ca: "g/day",
    cl: "g/day",
    co: "mg/day",
    cp: "g/day",
    cu: "mg/day",
    de: "Mcal/day",
    fe: "mg/day",
    i: "mg/day",
    k: "g/day",
    lys: "g/day",
    me: "Kcal/day",
    metCys: "g/day",
    methionine: "g/day",
    mg: "g/day",
    mn: "mg/day",
    na: "g/day",
    nel: "Mcal/day",
    p: "g/day",
    s: "g/day",
    se: "mg/day",
    vitA: "IU/day",
    vitD: "IU/day",
    vitE: "IU/day",
    zn: "mg/day"
  },
  requirementsUnits: {
    ca: "g",
    cp: "g",
    dm: "Kg",
    dm_percent: "% Body Weight",
    p: "g",
    tdn: "Kg"
  },
  solver: {
    caEquation: "g/day",
    clEquation: "g/day",
    cpEquation: "kg/day",
    deEquation: "Mcal/day",
    decisionVariable: "kg/day",
    kEquation: "g/day",
    mgEquation: "g/day",
    naEquation: "g/day",
    objectiveCost: "currency/day",
    pEquation: "g/day",
    sEquation: "g/day",
    traceMinerals: "mg/day"
  }
};

// ../feed-data-rabbit/dist/index.js
var requirements6 = {
  gestation: {
    ca: 0.45,
    carotene: 0.83,
    cl: 0.3,
    cu: 3,
    de: 2500,
    fat: 2,
    fiber: 11,
    i: 0.2,
    na: 0.2,
    p: 0.37,
    protein: 15,
    tdn: 58,
    vit_a: 1160
  },
  growth: {
    ca: 0.4,
    carotene: 0.83,
    cl: 0.3,
    cu: 3,
    de: 2500,
    fat: 2,
    fiber: 11,
    i: 0.2,
    lysine: 0.65,
    methionine: 0.6,
    na: 0.2,
    p: 0.22,
    protein: 16,
    tdn: 65,
    vit_a: 580
  },
  lactation: {
    ca: 0.75,
    cl: 0.3,
    cu: 3,
    de: 2500,
    fat: 2,
    fiber: 11,
    i: 0.2,
    na: 0.2,
    p: 0.5,
    protein: 17,
    tdn: 70
  },
  maintenance: {
    cl: 0.3,
    cu: 3,
    de: 2100,
    fat: 2,
    fiber: 14,
    i: 0.2,
    na: 0.2,
    protein: 12,
    tdn: 55
  }
};
var units6 = {
  animal: {
    bodyWeight: "kg",
    dailyIntake: "kg/day",
    dryMatterIntake: "kg DM/day",
    milkYield: "kg/day",
    weightGain: "kg/day"
  },
  economics: {
    dietCost: "currency/day",
    feedPrice: "currency/kg"
  },
  feed: {
    asFed: {
      adf: "%",
      amount: "kg",
      ash: "%",
      availableP: "%",
      ca: "%",
      cf: "%",
      cl: "%",
      co: "mg/kg",
      cp: "%",
      cu: "mg/kg",
      de: "Mcal/kg",
      dm: "%",
      ee: "%",
      fe: "mg/kg",
      i: "mg/kg",
      k: "%",
      lys: "%",
      me: "Kcal/kg",
      metCys: "%",
      methionine: "%",
      mg: "%",
      mn: "mg/kg",
      na: "%",
      ndf: "%",
      nel: "Mcal/kg",
      p: "%",
      s: "%",
      se: "mg/kg",
      starch: "%",
      sugar: "%",
      tdn: "%",
      vitA: "IU/kg",
      vitD: "IU/kg",
      vitE: "IU/kg",
      zn: "mg/kg"
    },
    dryMatterBasis: {
      adf: "%DM",
      ash: "%DM",
      availableP: "%DM",
      ca: "%DM",
      cf: "%DM",
      cl: "%DM",
      co: "mg/kg DM",
      cp: "%DM",
      cu: "mg/kg DM",
      de: "Mcal/kg DM",
      ee: "%DM",
      fe: "mg/kg DM",
      i: "mg/kg DM",
      k: "%DM",
      lys: "%DM",
      me: "Kcal/kg DM",
      metCys: "%DM",
      methionine: "%DM",
      mg: "%DM",
      mn: "mg/kg DM",
      na: "%DM",
      ndf: "%DM",
      nel: "Mcal/kg DM",
      p: "%DM",
      s: "%DM",
      se: "mg/kg DM",
      starch: "%DM",
      sugar: "%DM",
      tdn: "%DM",
      vitA: "IU/kg DM",
      vitD: "IU/kg DM",
      vitE: "IU/kg DM",
      zn: "mg/kg DM"
    }
  },
  feedConstraints: {
    fraction: "%",
    maxFraction: "%",
    maxKg: "kg/day",
    minKg: "kg/day",
    warningFraction: "%",
    warningKg: "kg/day"
  },
  mineralsLimits: {
    max: "g/day",
    min: "g/day",
    tolerance: "%"
  },
  requirements: {
    availableP: "g/day",
    ca: "g/day",
    cl: "g/day",
    co: "mg/day",
    cp: "g/day",
    cu: "mg/day",
    de: "Mcal/day",
    fe: "mg/day",
    i: "mg/day",
    k: "g/day",
    lys: "g/day",
    me: "Kcal/day",
    metCys: "g/day",
    methionine: "g/day",
    mg: "g/day",
    mn: "mg/day",
    na: "g/day",
    nel: "Mcal/day",
    p: "g/day",
    s: "g/day",
    se: "mg/day",
    vitA: "IU/day",
    vitD: "IU/day",
    vitE: "IU/day",
    zn: "mg/day"
  },
  requirementsUnits: {
    ca: "%",
    carotene: "mg",
    cl: "%",
    cu: "mg",
    de: "Kcal",
    fat: "%",
    fiber: "%",
    i: "mg",
    lysine: "%",
    methionine: "%",
    na: "%",
    p: "%",
    protein: "%",
    tdn: "%",
    vit_a: "IU"
  },
  solver: {
    caEquation: "g/day",
    clEquation: "g/day",
    cpEquation: "kg/day",
    deEquation: "Mcal/day",
    decisionVariable: "kg/day",
    kEquation: "g/day",
    mgEquation: "g/day",
    naEquation: "g/day",
    objectiveCost: "currency/day",
    pEquation: "g/day",
    sEquation: "g/day",
    traceMinerals: "mg/day"
  }
};

// ../feed-data-poultry/dist/index.js
var requirements7 = {};
var units7 = {
  animal: {
    bodyWeight: "kg",
    dailyIntake: "kg/day",
    dryMatterIntake: "kg DM/day",
    milkYield: "kg/day",
    weightGain: "kg/day"
  },
  economics: {
    dietCost: "currency/day",
    feedPrice: "currency/kg"
  },
  feed: {
    asFed: {
      adf: "%",
      amount: "kg",
      ash: "%",
      availableP: "%",
      ca: "%",
      cf: "%",
      cl: "%",
      co: "mg/kg",
      cp: "%",
      cu: "mg/kg",
      de: "Mcal/kg",
      dm: "%",
      ee: "%",
      fe: "mg/kg",
      i: "mg/kg",
      k: "%",
      lys: "%",
      me: "Kcal/kg",
      metCys: "%",
      methionine: "%",
      mg: "%",
      mn: "mg/kg",
      na: "%",
      ndf: "%",
      nel: "Mcal/kg",
      p: "%",
      s: "%",
      se: "mg/kg",
      starch: "%",
      sugar: "%",
      tdn: "%",
      vitA: "IU/kg",
      vitD: "IU/kg",
      vitE: "IU/kg",
      zn: "mg/kg"
    },
    dryMatterBasis: {
      adf: "%DM",
      ash: "%DM",
      availableP: "%DM",
      ca: "%DM",
      cf: "%DM",
      cl: "%DM",
      co: "mg/kg DM",
      cp: "%DM",
      cu: "mg/kg DM",
      de: "Mcal/kg DM",
      ee: "%DM",
      fe: "mg/kg DM",
      i: "mg/kg DM",
      k: "%DM",
      lys: "%DM",
      me: "Kcal/kg DM",
      metCys: "%DM",
      methionine: "%DM",
      mg: "%DM",
      mn: "mg/kg DM",
      na: "%DM",
      ndf: "%DM",
      nel: "Mcal/kg DM",
      p: "%DM",
      s: "%DM",
      se: "mg/kg DM",
      starch: "%DM",
      sugar: "%DM",
      tdn: "%DM",
      vitA: "IU/kg DM",
      vitD: "IU/kg DM",
      vitE: "IU/kg DM",
      zn: "mg/kg DM"
    }
  },
  feedConstraints: {
    fraction: "%",
    maxFraction: "%",
    maxKg: "kg/day",
    minKg: "kg/day",
    warningFraction: "%",
    warningKg: "kg/day"
  },
  mineralsLimits: {
    max: "g/day",
    min: "g/day",
    tolerance: "%"
  },
  requirements: {
    availableP: "g/day",
    ca: "g/day",
    cl: "g/day",
    co: "mg/day",
    cp: "g/day",
    cu: "mg/day",
    de: "Mcal/day",
    fe: "mg/day",
    i: "mg/day",
    k: "g/day",
    lys: "g/day",
    me: "Kcal/day",
    metCys: "g/day",
    methionine: "g/day",
    mg: "g/day",
    mn: "mg/day",
    na: "g/day",
    nel: "Mcal/day",
    p: "g/day",
    s: "g/day",
    se: "mg/day",
    vitA: "IU/day",
    vitD: "IU/day",
    vitE: "IU/day",
    zn: "mg/day"
  },
  solver: {
    caEquation: "g/day",
    clEquation: "g/day",
    cpEquation: "kg/day",
    deEquation: "Mcal/day",
    decisionVariable: "kg/day",
    kEquation: "g/day",
    mgEquation: "g/day",
    naEquation: "g/day",
    objectiveCost: "currency/day",
    pEquation: "g/day",
    sEquation: "g/day",
    traceMinerals: "mg/day"
  }
};

// calc/requirements/types.ts
function recordKey(weightKg, statusId) {
  const w = weightKg === void 0 ? "n/a" : String(weightKg);
  return `${w}|${statusId}`;
}

// calc/requirements/errors.ts
import { parseUnit } from "@vetwo/units";
var RequirementsError = class extends Error {
  code;
  details;
  constructor(code, message, details = {}) {
    super(message);
    this.name = "RequirementsError";
    this.code = code;
    this.details = details;
  }
  toJSON() {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      details: this.details
    };
  }
};
var UnregisteredSpeciesError = class extends RequirementsError {
  constructor(species, registered) {
    super(
      "UNREGISTERED_SPECIES",
      `Species "${String(species)}" is not registered. Registered species: ${registered.join(", ")}`,
      { species, registered }
    );
  }
};
var WeightNotFoundError = class extends RequirementsError {
  constructor(species, weightKg, availableWeights) {
    super(
      "WEIGHT_NOT_FOUND",
      `Weight ${weightKg} kg not found for species "${species}". Available weights: ${availableWeights.join(", ")}`,
      { species, weightKg, availableWeights }
    );
  }
};
var StatusNotFoundError = class extends RequirementsError {
  constructor(species, weightKg, statusId, availableStatuses) {
    const w = weightKg === void 0 ? "n/a" : `${weightKg} kg`;
    super(
      "STATUS_NOT_FOUND",
      `Status "${statusId}" not found for species "${species}" at weight ${w}. Available statuses: ${availableStatuses.join(", ")}`,
      { species, weightKg, statusId, availableStatuses }
    );
  }
};
var InvalidRequirementsDataError = class extends RequirementsError {
  constructor(species, field, reason, value) {
    super(
      "INVALID_REQUIREMENTS_DATA",
      `Invalid requirements data for species "${species}" at field "${field}": ${reason}`,
      { species, field, reason, value }
    );
  }
};
var UnsupportedDataSourceError = class extends RequirementsError {
  constructor(source, supported) {
    super(
      "UNSUPPORTED_DATA_SOURCE",
      `Unsupported data source "${stringOrUnknown(source)}". Supported: ${supported.join(", ")}`,
      { source, supported }
    );
  }
};
var UndeclaredUnitError = class extends RequirementsError {
  constructor(species, nutrientKey, declaredUnits) {
    super(
      "UNDECLARED_UNIT",
      `Nutrient "${nutrientKey}" for species "${species}" has no declared unit in the shared requirements unit map. Declared units: ${declaredUnits.join(", ")}`,
      { species, nutrientKey, declaredUnits }
    );
  }
};
var UnsupportedUnitError = class extends RequirementsError {
  constructor(species, unitSymbol, reason) {
    super(
      "UNSUPPORTED_UNIT",
      `Unit "${unitSymbol}" for species "${species}" is not supported by the unit engine${reason ? `: ${reason}` : ""}`,
      { species, unitSymbol, reason }
    );
  }
};
var InvalidQuantityError = class extends RequirementsError {
  constructor(species, field, value) {
    super(
      "INVALID_QUANTITY",
      `Invalid quantity value for species "${species}" at field "${field}": expected a finite number, received ${JSON.stringify(value)}`,
      { species, field, value }
    );
  }
};
var InvalidNutritionalBasisError = class extends RequirementsError {
  constructor(species, nutrientKey, basis) {
    super(
      "INVALID_NUTRITIONAL_BASIS",
      `Invalid nutritional basis for nutrient "${nutrientKey}" in species "${species}": expected "asFed" or "DM", received ${JSON.stringify(basis)}`,
      { species, nutrientKey, basis }
    );
  }
};
var UnsupportedNutritionalBasisError = class extends RequirementsError {
  constructor(species, nutrientKey, unit, reason) {
    super(
      "UNSUPPORTED_NUTRITIONAL_BASIS",
      `Cannot normalize nutrient "${nutrientKey}" for species "${species}" from unit "${unit}": ${reason}`,
      { species, nutrientKey, unit, reason }
    );
  }
};
var MissingRequiredMetadataError = class extends RequirementsError {
  constructor(species, nutrientKey, field) {
    super(
      "MISSING_REQUIRED_METADATA",
      `Missing required metadata "${field}" for nutrient "${nutrientKey}" in species "${species}"`,
      { species, nutrientKey, field }
    );
  }
};
function stringOrUnknown(value) {
  return value === null || value === void 0 ? String(value) : String(value);
}
function assertFiniteNumber2(value, species, field) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new InvalidRequirementsDataError(
      species,
      field,
      `expected a finite number, received ${typeof value}: ${JSON.stringify(value)}`,
      value
    );
  }
}
function assertDeclaredUnit(unitSymbol, species, declaredUnits) {
  if (!(unitSymbol in declaredUnits)) {
    throw new UndeclaredUnitError(
      species,
      unitSymbol,
      Object.keys(declaredUnits)
    );
  }
}
function assertValidQuantity(value, species, field) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new InvalidQuantityError(species, field, value);
  }
}
function assertSupportedUnit(unitSymbol, species) {
  try {
    parseUnit(unitSymbol);
  } catch (error2) {
    throw new UnsupportedUnitError(
      species,
      unitSymbol,
      error2 instanceof Error ? error2.message : String(error2)
    );
  }
}
function assertValidNutritionalBasis(basis, species, nutrientKey) {
  if (basis !== void 0 && basis !== "asFed" && basis !== "DM") {
    throw new InvalidNutritionalBasisError(species, nutrientKey, basis);
  }
}

// calc/requirements/loader.ts
function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function isNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function resolveUnit(nutrientKey, species, unitMap) {
  if (!(nutrientKey in unitMap)) {
    throw new UndeclaredUnitError(species, nutrientKey, Object.keys(unitMap));
  }
  return unitMap[nutrientKey];
}
function normalizeNutrientValues(species, nutrients, unitMap) {
  const result = /* @__PURE__ */ new Map();
  for (const [key, rawValue] of Object.entries(nutrients)) {
    assertFiniteNumber2(rawValue, species, key);
    const unit = resolveUnit(key, species, unitMap);
    result.set(key, {
      key,
      value: rawValue,
      unit
    });
  }
  return Object.freeze(result);
}
function normalizeHorse(species, data, unitMap, dataVersion) {
  const records = [];
  for (const [weightStr, statuses] of Object.entries(data)) {
    if (!isPlainObject(statuses)) {
      throw new InvalidRequirementsDataError(
        species,
        `$.${weightStr}`,
        "expected an object of statuses",
        statuses
      );
    }
    const weightKg = Number(weightStr);
    if (!isNumber(weightKg)) {
      throw new InvalidRequirementsDataError(
        species,
        `$.${weightStr}`,
        `invalid weight key "${weightStr}"`,
        weightStr
      );
    }
    for (const [statusId, nutrients] of Object.entries(statuses)) {
      if (!isPlainObject(nutrients)) {
        throw new InvalidRequirementsDataError(
          species,
          `$.${weightStr}.${statusId}`,
          "expected an object of nutrients",
          nutrients
        );
      }
      records.push({
        species,
        weightKg,
        statusId,
        nutrients: normalizeNutrientValues(species, nutrients, unitMap),
        source: { file: `${species}/requirements.json`, dataVersion }
      });
    }
  }
  return records;
}
function normalizeDairy(species, data, unitMap, dataVersion) {
  const records = [];
  for (const [statusId, weights] of Object.entries(data)) {
    if (!isPlainObject(weights)) {
      throw new InvalidRequirementsDataError(
        species,
        `$.${statusId}`,
        "expected an object of weights",
        weights
      );
    }
    for (const [weightStr, nutrients] of Object.entries(weights)) {
      if (!isPlainObject(nutrients)) {
        throw new InvalidRequirementsDataError(
          species,
          `$.${statusId}.${weightStr}`,
          "expected an object of nutrients",
          nutrients
        );
      }
      const weightKg = Number(weightStr);
      if (!isNumber(weightKg)) {
        throw new InvalidRequirementsDataError(
          species,
          `$.${statusId}.${weightStr}`,
          `invalid weight key "${weightStr}"`,
          weightStr
        );
      }
      records.push({
        species,
        weightKg,
        statusId,
        nutrients: normalizeNutrientValues(species, nutrients, unitMap),
        source: { file: `${species}/requirements.json`, dataVersion }
      });
    }
  }
  return records;
}
function normalizeBeef(species, data, unitMap, dataVersion) {
  const records = [];
  for (const [group, groupData] of Object.entries(data)) {
    if (!isPlainObject(groupData)) {
      throw new InvalidRequirementsDataError(
        species,
        `$.${group}`,
        "expected an object with requirements array",
        groupData
      );
    }
    const requirements8 = groupData["requirements"];
    if (!Array.isArray(requirements8)) {
      throw new InvalidRequirementsDataError(
        species,
        `$.${group}.requirements`,
        "expected an array of requirement entries",
        requirements8
      );
    }
    for (const entry of requirements8) {
      if (!isPlainObject(entry)) {
        throw new InvalidRequirementsDataError(
          species,
          `$.${group}.requirements[?]`,
          "expected an object entry",
          entry
        );
      }
      const rawWeight = entry["weight"];
      const weightKg = isNumber(rawWeight) ? rawWeight : void 0;
      const statusId = `${group}_${String(rawWeight)}`;
      const nutrientKeys = Object.keys(entry).filter(
        (k) => k !== "weight" && k !== "daily_gain"
      );
      const nutrients = {};
      for (const k of nutrientKeys) {
        nutrients[k] = entry[k];
      }
      records.push({
        species,
        weightKg,
        statusId,
        nutrients: normalizeNutrientValues(species, nutrients, unitMap),
        source: { file: `${species}/requirements.json`, dataVersion }
      });
    }
  }
  return records;
}
function normalizeGoat(species, data, unitMap, dataVersion) {
  const records = [];
  const goatReq = data["goat_requirements"];
  if (isPlainObject(goatReq)) {
    for (const [statusId, weights] of Object.entries(goatReq)) {
      if (!isPlainObject(weights)) {
        throw new InvalidRequirementsDataError(
          species,
          `$.goat_requirements.${statusId}`,
          "expected an object of weights",
          weights
        );
      }
      for (const [weightStr, nutrients] of Object.entries(weights)) {
        if (!isPlainObject(nutrients)) {
          throw new InvalidRequirementsDataError(
            species,
            `$.goat_requirements.${statusId}.${weightStr}`,
            "expected an object of nutrients",
            nutrients
          );
        }
        const weightKg = Number(weightStr);
        if (!isNumber(weightKg)) {
          throw new InvalidRequirementsDataError(
            species,
            `$.goat_requirements.${statusId}.${weightStr}`,
            `invalid weight key "${weightStr}"`,
            weightStr
          );
        }
        records.push({
          species,
          weightKg,
          statusId,
          nutrients: normalizeNutrientValues(species, nutrients, unitMap),
          source: { file: `${species}/requirements.json`, dataVersion }
        });
      }
    }
  }
  const additional = data["additional_requirements"];
  if (isPlainObject(additional)) {
    for (const [sectionName, sectionData] of Object.entries(additional)) {
      if (!isPlainObject(sectionData)) continue;
      for (const [weightStr, nutrients] of Object.entries(sectionData)) {
        if (!isPlainObject(nutrients)) continue;
        const weightKg = Number(weightStr);
        if (!isNumber(weightKg)) continue;
        records.push({
          species,
          weightKg,
          statusId: `${sectionName}`,
          nutrients: normalizeNutrientValues(species, nutrients, unitMap),
          source: { file: `${species}/requirements.json`, dataVersion }
        });
      }
    }
  }
  return records;
}
function normalizeSheep(species, data, unitMap, dataVersion) {
  const records = [];
  const requirements8 = data["requirements"];
  if (isPlainObject(requirements8)) {
    for (const [statusId, weights] of Object.entries(requirements8)) {
      if (!isPlainObject(weights)) {
        throw new InvalidRequirementsDataError(
          species,
          `$.requirements.${statusId}`,
          "expected an object of weights",
          weights
        );
      }
      for (const [weightStr, nutrients] of Object.entries(weights)) {
        if (!isPlainObject(nutrients)) {
          throw new InvalidRequirementsDataError(
            species,
            `$.requirements.${statusId}.${weightStr}`,
            "expected an object of nutrients",
            nutrients
          );
        }
        const weightKg = Number(weightStr);
        if (!isNumber(weightKg)) {
          throw new InvalidRequirementsDataError(
            species,
            `$.requirements.${statusId}.${weightStr}`,
            `invalid weight key "${weightStr}"`,
            weightStr
          );
        }
        records.push({
          species,
          weightKg,
          statusId,
          nutrients: normalizeNutrientValues(species, nutrients, unitMap),
          source: { file: `${species}/requirements.json`, dataVersion }
        });
      }
    }
  }
  return records;
}
function normalizeRabbit(species, data, unitMap, dataVersion) {
  const records = [];
  for (const [statusId, nutrients] of Object.entries(data)) {
    if (!isPlainObject(nutrients)) {
      throw new InvalidRequirementsDataError(
        species,
        `$.${statusId}`,
        "expected an object of nutrients",
        nutrients
      );
    }
    records.push({
      species,
      weightKg: void 0,
      statusId,
      nutrients: normalizeNutrientValues(species, nutrients, unitMap),
      source: { file: `${species}/requirements.json`, dataVersion }
    });
  }
  return records;
}
function normalizePoultry(dataVersion) {
  return [];
}
var NORMALIZERS = {
  horse: (data, unitMap, dataVersion) => normalizeHorse(
    "horse",
    data,
    unitMap,
    dataVersion
  ),
  dairy: (data, unitMap, dataVersion) => normalizeDairy(
    "dairy",
    data,
    unitMap,
    dataVersion
  ),
  beef: (data, unitMap, dataVersion) => normalizeBeef(
    "beef",
    data,
    unitMap,
    dataVersion
  ),
  goat: (data, unitMap, dataVersion) => normalizeGoat(
    "goat",
    data,
    unitMap,
    dataVersion
  ),
  sheep: (data, unitMap, dataVersion) => normalizeSheep(
    "sheep",
    data,
    unitMap,
    dataVersion
  ),
  rabbit: (data, unitMap, dataVersion) => normalizeRabbit(
    "rabbit",
    data,
    unitMap,
    dataVersion
  ),
  poultry: (data, unitMap, dataVersion) => normalizePoultry(dataVersion)
};
function normalizeSpeciesRequirements(species, data, unitMap, dataVersion) {
  const normalizer = NORMALIZERS[species];
  if (!normalizer) {
    throw new InvalidRequirementsDataError(
      species,
      "$",
      `no normalizer registered for species "${species}"`,
      species
    );
  }
  return normalizer(data, unitMap, dataVersion);
}

// calc/requirements/provider.ts
var RequirementsProvider = class {
  speciesData = /* @__PURE__ */ new Map();
  unitMaps = /* @__PURE__ */ new Map();
  /** Register requirements data for a species. */
  register(species, raw) {
    if (this.speciesData.has(species)) {
      throw new InvalidRequirementsDataError(
        species,
        "register",
        `Species "${species}" is already registered`,
        species
      );
    }
    const records = normalizeSpeciesRequirements(
      species,
      raw.data,
      raw.units,
      raw.dataVersion
    );
    const weights = /* @__PURE__ */ new Set();
    const statusesByWeight = /* @__PURE__ */ new Map();
    const recordMap = /* @__PURE__ */ new Map();
    for (const rec of records) {
      recordMap.set(recordKey(rec.weightKg, rec.statusId), rec);
      if (rec.weightKg !== void 0) {
        weights.add(rec.weightKg);
        let set = statusesByWeight.get(rec.weightKg);
        if (!set) {
          set = /* @__PURE__ */ new Set();
          statusesByWeight.set(rec.weightKg, set);
        }
        set.add(rec.statusId);
      }
    }
    this.speciesData.set(species, {
      records: recordMap,
      weights,
      statusesByWeight,
      source: raw
    });
    this.unitMaps.set(species, raw.units);
  }
  /** List all registered species identifiers. */
  listSpecies() {
    return [...this.speciesData.keys()].sort();
  }
  /** Check whether a species is registered. */
  hasSpecies(species) {
    return this.speciesData.has(species);
  }
  /** List available weights for a species. */
  listWeights(species) {
    const data = this.speciesData.get(species);
    if (!data) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }
    return [...data.weights].sort((a, b) => a - b);
  }
  /** List available statuses for a species and weight. */
  listStatuses(species, weightKg) {
    const data = this.speciesData.get(species);
    if (!data) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }
    const set = data.statusesByWeight.get(weightKg);
    if (!set) {
      throw new WeightNotFoundError(
        species,
        weightKg,
        this.listWeights(species)
      );
    }
    return [...set].sort();
  }
  /** List available statuses for a species with no weight dimension (e.g. rabbit). */
  listStatusesWithoutWeight(species) {
    const data = this.speciesData.get(species);
    if (!data) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }
    const statuses = /* @__PURE__ */ new Set();
    for (const [key, rec] of data.records) {
      if (rec.weightKg === void 0) {
        statuses.add(rec.statusId);
      }
    }
    if (statuses.size === 0) {
      throw new WeightNotFoundError(species, 0, []);
    }
    return [...statuses].sort();
  }
  /** Retrieve the exact requirements record for a species, weight, and status. */
  getRequirements(species, weightKg, statusId) {
    const data = this.speciesData.get(species);
    if (!data) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }
    if (weightKg === void 0) {
      const rec2 = [...data.records.values()].find(
        (r) => r.weightKg === void 0 && r.statusId === statusId
      );
      if (!rec2) {
        const available = [...data.records.values()].filter((r) => r.weightKg === void 0).map((r) => r.statusId);
        throw new StatusNotFoundError(species, void 0, statusId, available);
      }
      return this.toLookupResult(rec2);
    }
    const key = recordKey(weightKg, statusId);
    const rec = data.records.get(key);
    if (!rec) {
      const availableWeights = this.listWeights(species);
      if (!availableWeights.includes(weightKg)) {
        throw new WeightNotFoundError(species, weightKg, availableWeights);
      }
      const availableStatuses = data.statusesByWeight.get(weightKg) ?? /* @__PURE__ */ new Set();
      throw new StatusNotFoundError(species, weightKg, statusId, [
        ...availableStatuses
      ]);
    }
    return this.toLookupResult(rec);
  }
  /** Get all nutrient keys declared for a species (from unit map). */
  listDeclaredNutrients(species) {
    const data = this.speciesData.get(species);
    if (!data) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }
    return Object.keys(data.source.units).sort();
  }
  /** Validate that a nutrient key has a declared unit for the species. */
  validateNutrientUnit(species, nutrientKey) {
    const unitMap = this.unitMaps.get(species);
    if (!unitMap) {
      throw new UnregisteredSpeciesError(species, this.listSpecies());
    }
    assertDeclaredUnit(nutrientKey, species, unitMap);
  }
  /** Validate that a value is a finite number. */
  validateNumericValue(species, field, value) {
    assertFiniteNumber2(value, species, field);
  }
  toLookupResult(rec) {
    return {
      species: rec.species,
      weightKg: rec.weightKg,
      statusId: rec.statusId,
      nutrients: rec.nutrients,
      source: rec.source
    };
  }
};

// calc/requirements/resolver.ts
import { parseUnit as parseUnit2, Quantity } from "@vetwo/units";
import {
  defaultTargetUnitRegistry
} from "@vetwo/nutrition-units";

// calc/workflow/trace/trace-context.ts
function redactValue(policy, key, value) {
  if (policy.redactFields.has(key)) {
    return "[REDACTED]";
  }
  if (policy.redactValues && !policy.allowScientificInputs) {
    return "[REDACTED]";
  }
  return value;
}
function isTracingEnabled(context) {
  return !!context && context.enabled === true;
}

// calc/workflow/trace/trace-provenance.ts
function recordProvenanceValue(options) {
  const { context } = options;
  if (!context.enabled) {
    return false;
  }
  const safeValue = redactValue(
    context.recordingPolicy,
    options.key ?? options.valueId,
    options.actualValue
  );
  const value = {
    valueId: options.valueId,
    actualValue: safeValue,
    type: options.type,
    unit: options.unit,
    provenance: options.provenance,
    producingStepId: options.producingStepId,
    consumingStepIds: options.consumingStepIds ? Array.from(options.consumingStepIds) : []
  };
  return context.collector.addValue(value);
}
function canonicalProvenance(fields) {
  return {
    category: "canonical",
    sourceName: fields.sourceName,
    sourcePath: fields.sourcePath,
    datasetId: fields.datasetId,
    provider: fields.provider,
    lookupKey: fields.lookupKey,
    field: fields.field,
    recordId: fields.recordId,
    species: fields.species,
    status: fields.status,
    unit: fields.unit
  };
}
function generatedProvenance(fields) {
  return {
    category: "generated",
    sourceName: fields.sourceName,
    sourcePath: fields.sourcePath,
    datasetId: fields.datasetId,
    provider: fields.provider,
    lookupKey: fields.lookupKey,
    field: fields.field,
    recordId: fields.recordId,
    species: fields.species,
    status: fields.status,
    unit: fields.unit
  };
}
function runtimeProvenance(fields) {
  return {
    category: "runtime",
    sourceName: fields.sourceName,
    sourcePath: fields.sourcePath,
    lookupKey: fields.lookupKey,
    field: fields.field,
    recordId: fields.recordId,
    species: fields.species,
    status: fields.status,
    unit: fields.unit
  };
}
function derivedProvenance(fields) {
  return {
    category: "derived",
    sourceName: fields.sourceName,
    sourcePath: fields.sourcePath,
    lookupKey: fields.lookupKey,
    field: fields.field,
    recordId: fields.recordId,
    species: fields.species,
    status: fields.status,
    unit: fields.unit
  };
}

// calc/workflow/trace/trace-calculation.ts
function recordCalculation(options) {
  const { context } = options;
  if (!context.enabled) {
    return false;
  }
  const operandsData = {};
  const operandUnitsData = {};
  const substitutedData = {};
  const operandValueIds = [];
  for (const [symbol, value] of options.operands) {
    const valueId = `calc:${options.formulaId}:operand:${symbol}`;
    operandsData[symbol] = value;
    if (options.operandUnits?.has(symbol)) {
      operandUnitsData[symbol] = options.operandUnits.get(symbol);
    }
    substitutedData[symbol] = redactValue(
      context.recordingPolicy,
      valueId,
      options.substitutedValues.get(symbol) ?? value
    );
    operandValueIds.push(valueId);
    context.collector.addValue({
      valueId,
      actualValue: redactValue(context.recordingPolicy, valueId, value),
      type: typeof value,
      unit: options.operandUnits?.get(symbol),
      provenance: {
        category: "runtime",
        sourceName: "domain-calculation-operand",
        field: symbol
      },
      producingStepId: options.stepId,
      consumingStepIds: [options.stepId].filter(Boolean)
    });
  }
  const intermediateResultsData = options.intermediateResults?.map(
    (ir, idx) => {
      const valueId = `calc:${options.formulaId}:intermediate:${idx}`;
      context.collector.addValue({
        valueId,
        actualValue: redactValue(context.recordingPolicy, valueId, ir.result),
        type: typeof ir.result,
        unit: ir.unit,
        provenance: {
          category: "derived",
          sourceName: `calculation:${options.formulaId}`,
          field: ir.label
        },
        producingStepId: options.stepId,
        consumingStepIds: [options.stepId].filter(Boolean)
      });
      return {
        label: ir.label,
        expression: ir.expression,
        result: redactValue(context.recordingPolicy, valueId, ir.result),
        unit: ir.unit
      };
    }
  );
  const finalValueId = `calc:${options.formulaId}:result`;
  context.collector.addValue({
    valueId: finalValueId,
    actualValue: redactValue(
      context.recordingPolicy,
      finalValueId,
      options.finalResult
    ),
    type: typeof options.finalResult,
    unit: options.outputUnit,
    provenance: {
      category: "derived",
      sourceName: `calculation:${options.formulaId}`,
      field: "result"
    },
    producingStepId: options.stepId,
    consumingStepIds: [options.stepId].filter(Boolean)
  });
  const data = {
    formulaId: options.formulaId,
    expression: options.expression,
    operands: operandsData,
    operandUnits: operandUnitsData,
    substitutedValues: substitutedData,
    intermediateResults: intermediateResultsData ?? [],
    finalResult: redactValue(
      context.recordingPolicy,
      finalValueId,
      options.finalResult
    ),
    outputUnit: options.outputUnit
  };
  return context.collector.add({
    eventId: crypto.randomUUID(),
    traceId: context.traceId,
    executionId: context.executionId,
    parentExecutionId: context.parentExecutionId,
    stepId: options.stepId,
    sequence: context.collector.getEventCount(),
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    category: "calculation",
    type: "calculation.completed",
    status: "completed",
    data,
    values: [],
    lineage: []
  });
}

// calc/requirements/resolver.ts
var DEFAULT_DATA_VERSION = "1.0.0";
var DEFAULT_FORMAT = "typescript";
var SOURCE_UNIT_ALIASES = {
  Kg: "kg",
  UI: "IU"
};
var KNOWN_NUTRIENT_KEYS = /* @__PURE__ */ new Set([
  "cp",
  "lys",
  "methionine",
  "metCys",
  "ee",
  "cf",
  "ndf",
  "adf",
  "ash",
  "starch",
  "sugar",
  "tdn",
  "ca",
  "p",
  "availableP",
  "mg",
  "k",
  "na",
  "cl",
  "s",
  "fe",
  "mn",
  "cu",
  "zn",
  "co",
  "i",
  "se",
  "vitA",
  "vitD",
  "vitE",
  "de",
  "me",
  "nel",
  "cost"
]);
var speciesRawData = /* @__PURE__ */ new Map([
  [
    "horse",
    {
      species: "horse",
      dataVersion: DEFAULT_DATA_VERSION,
      data: requirements,
      units: mergeRequirementsUnits(units, "horse"),
      format: DEFAULT_FORMAT
    }
  ],
  [
    "dairy",
    {
      species: "dairy",
      dataVersion: DEFAULT_DATA_VERSION,
      data: requirements2,
      units: mergeRequirementsUnits(units2, "dairy"),
      format: DEFAULT_FORMAT
    }
  ],
  [
    "beef",
    {
      species: "beef",
      dataVersion: DEFAULT_DATA_VERSION,
      data: requirements3,
      units: mergeRequirementsUnits(units3, "beef"),
      format: DEFAULT_FORMAT
    }
  ],
  [
    "goat",
    {
      species: "goat",
      dataVersion: DEFAULT_DATA_VERSION,
      data: requirements4,
      units: mergeRequirementsUnits(units4, "goat"),
      format: DEFAULT_FORMAT
    }
  ],
  [
    "sheep",
    {
      species: "sheep",
      dataVersion: DEFAULT_DATA_VERSION,
      data: requirements5,
      units: mergeRequirementsUnits(units5, "sheep"),
      format: DEFAULT_FORMAT
    }
  ],
  [
    "rabbit",
    {
      species: "rabbit",
      dataVersion: DEFAULT_DATA_VERSION,
      data: requirements6,
      units: mergeRequirementsUnits(units6, "rabbit"),
      format: DEFAULT_FORMAT
    }
  ],
  [
    "poultry",
    {
      species: "poultry",
      dataVersion: DEFAULT_DATA_VERSION,
      data: requirements7,
      units: mergeRequirementsUnits(units7, "poultry"),
      format: DEFAULT_FORMAT
    }
  ]
]);
function createDefaultProvider() {
  const provider = new RequirementsProvider();
  const speciesEntries = Array.from(speciesRawData.entries());
  for (const [species, raw] of speciesEntries) {
    try {
      provider.register(species, raw);
    } catch {
    }
  }
  return provider;
}
var defaultProvider = null;
function getDefaultProvider() {
  if (!defaultProvider) {
    defaultProvider = createDefaultProvider();
  }
  return defaultProvider;
}
function getSourceFormat(species) {
  return speciesRawData.get(species)?.format ?? DEFAULT_FORMAT;
}
function nutrientRequirement(input, provider = getDefaultProvider(), traceContext) {
  const { species, status, weightKg } = input;
  const enabled = isTracingEnabled(traceContext);
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "workflow",
      type: "workflow.started",
      status: "started",
      data: {
        workflowId: "NUTRIENT_REQUIREMENTS",
        stepId: "NUTRIENT_REQUIREMENTS-02",
        title: "Nutrient Requirements Lookup",
        inputs: { species, status, weightKg }
      }
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "req:input:species",
      actualValue: species,
      type: "string",
      key: "species",
      provenance: runtimeProvenance({
        sourceName: "caller input (resolved by Animal Status)",
        field: "species"
      }),
      producingStepId: "NUTRIENT_REQUIREMENTS-02"
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "req:input:status",
      actualValue: status,
      type: "string",
      key: "status",
      provenance: runtimeProvenance({
        sourceName: "caller input (resolved by Animal Status)",
        field: "status"
      }),
      producingStepId: "NUTRIENT_REQUIREMENTS-02"
    });
    if (typeof weightKg === "number") {
      recordProvenanceValue({
        context: traceContext,
        valueId: "req:input:weightKg",
        actualValue: weightKg,
        type: "number",
        unit: "kg",
        key: "weightKg",
        provenance: runtimeProvenance({
          sourceName: "caller input",
          field: "weightKg",
          unit: "kg"
        }),
        producingStepId: "NUTRIENT_REQUIREMENTS-02"
      });
    }
  }
  if (typeof species !== "string" || species.length === 0) {
    return errorResult(
      "INVALID_PARAMETERS",
      `Species must be a non-empty string, received: ${JSON.stringify(species)}`,
      { field: "species", value: species }
    );
  }
  if (!provider.hasSpecies(species)) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "NUTRIENT_REQUIREMENTS-02",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "NUTRIENT_REQUIREMENTS-02",
          reason: "unregistered species",
          species,
          registered: provider.listSpecies()
        },
        error: {
          category: "lookup",
          code: "UNREGISTERED_SPECIES",
          message: `Species "${species}" is not registered.`,
          stepId: "NUTRIENT_REQUIREMENTS-02",
          executionId: traceContext.executionId,
          terminated: true
        }
      });
    }
    return errorResult(
      "UNREGISTERED_SPECIES",
      `Species "${species}" is not registered. Registered species: ${provider.listSpecies().join(", ")}`,
      { species, registered: provider.listSpecies() }
    );
  }
  if (typeof status !== "string" || status.length === 0) {
    return errorResult(
      "INVALID_PARAMETERS",
      `Status must be a non-empty string, received: ${JSON.stringify(status)}`,
      { field: "status", value: status }
    );
  }
  const availableWeights = provider.listWeights(species);
  const isWeightless = availableWeights.length === 0;
  if (!isWeightless) {
    if (typeof weightKg !== "number" || !Number.isFinite(weightKg)) {
      return errorResult(
        "INVALID_PARAMETERS",
        `Weight must be a finite number, received: ${JSON.stringify(weightKg)}`,
        { field: "weightKg", value: weightKg }
      );
    }
    if (weightKg <= 0) {
      return errorResult(
        "INVALID_PARAMETERS",
        `Weight must be greater than zero, received: ${weightKg}`,
        { field: "weightKg", value: weightKg }
      );
    }
  }
  const lookupWeight = isWeightless ? void 0 : weightKg;
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "dataRetrieval",
      type: "dataRetrieval.started",
      status: "started",
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-02",
        source: "RequirementsProvider",
        lookupKey: { species, weight: lookupWeight, status },
        isWeightless
      }
    });
  }
  let lookup;
  try {
    lookup = provider.getRequirements(species, lookupWeight, status);
  } catch (error2) {
    const err = error2;
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "NUTRIENT_REQUIREMENTS-02",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "dataRetrieval",
        type: "dataRetrieval.failed",
        status: "failed",
        data: {
          stepId: "NUTRIENT_REQUIREMENTS-02",
          source: "RequirementsProvider",
          lookupKey: { species, weight: lookupWeight, status },
          error: String(error2)
        },
        error: {
          category: "lookup",
          code: err instanceof RequirementsError ? err.code : "INVALID_REQUIREMENTS_DATA",
          message: err.message,
          stepId: "NUTRIENT_REQUIREMENTS-02",
          executionId: traceContext.executionId,
          terminated: true
        }
      });
    }
    if (err instanceof UnregisteredSpeciesError) {
      return errorResult("UNREGISTERED_SPECIES", err.message, {
        species,
        registered: provider.listSpecies()
      });
    }
    if (err instanceof WeightNotFoundError) {
      return errorResult("WEIGHT_NOT_FOUND", err.message, {
        species,
        weightKg,
        availableWeights: err.details.availableWeights
      });
    }
    if (err instanceof StatusNotFoundError) {
      return errorResult("STATUS_NOT_FOUND", err.message, {
        species,
        weightKg,
        statusId: err.details.statusId,
        availableStatuses: err.details.availableStatuses
      });
    }
    if (err instanceof InvalidRequirementsDataError) {
      return errorResult("INVALID_REQUIREMENTS_DATA", err.message, {
        species: err.details.species,
        field: err.details.field,
        reason: err.details.reason,
        value: err.details.value
      });
    }
    if (err instanceof UnsupportedDataSourceError) {
      return errorResult("UNSUPPORTED_DATA_SOURCE", err.message, {
        source: err.details.source,
        supported: err.details.supported
      });
    }
    return errorResult(
      "INVALID_REQUIREMENTS_DATA",
      `Unexpected lookup error for species "${species}": ${String(error2)}`,
      { species, weightKg, status }
    );
  }
  if (enabled) {
    recordProvenanceValue({
      context: traceContext,
      valueId: "req:lookup:result",
      actualValue: {
        species: lookup.species,
        statusId: lookup.statusId,
        weightKg: lookup.weightKg,
        nutrientCount: lookup.nutrients.size,
        sourceFile: lookup.source.file,
        dataVersion: lookup.source.dataVersion
      },
      type: "object",
      key: "lookupResult",
      provenance: canonicalProvenance({
        sourceName: `@vetwo/feed-data-${species}`,
        sourcePath: `packages/feed-data-${species}/src/requirements.ts`,
        provider: "RequirementsProvider.getRequirements",
        datasetId: "requirements",
        lookupKey: `${species}:${lookupWeight === void 0 ? status : lookupWeight + ":" + status}`,
        recordId: lookup.statusId,
        species,
        status: lookup.statusId
      }),
      producingStepId: "NUTRIENT_REQUIREMENTS-02",
      consumingStepIds: ["NUTRIENT_REQUIREMENTS-03"]
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "dataRetrieval",
      type: "dataRetrieval.completed",
      status: "completed",
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-02",
        source: "RequirementsProvider",
        lookupKey: { species, weight: lookupWeight, status },
        recordId: lookup.statusId,
        fieldsRetrieved: Array.from(lookup.nutrients.keys()),
        nutrientCount: lookup.nutrients.size,
        sourceFile: lookup.source.file,
        dataVersion: lookup.source.dataVersion
      }
    });
  }
  let source;
  let requirements8;
  try {
    source = {
      format: getSourceFormat(species),
      species: lookup.species,
      weightKey: lookup.weightKg === void 0 ? void 0 : String(lookup.weightKg),
      file: lookup.source.file,
      dataVersion: lookup.source.dataVersion
    };
    requirements8 = buildRequirementsMap(species, lookup.nutrients, weightKg);
  } catch (error2) {
    if (error2 instanceof UnsupportedUnitError) {
      return errorResult("UNSUPPORTED_UNIT", error2.message, error2.details);
    }
    if (error2 instanceof InvalidQuantityError) {
      return errorResult("INVALID_QUANTITY", error2.message, error2.details);
    }
    if (error2 instanceof InvalidNutritionalBasisError) {
      return errorResult(
        "INVALID_NUTRITIONAL_BASIS",
        error2.message,
        error2.details
      );
    }
    if (error2 instanceof UnsupportedNutritionalBasisError) {
      return errorResult(error2.code, error2.message, error2.details);
    }
    if (error2 instanceof MissingRequiredMetadataError) {
      return errorResult(
        "MISSING_REQUIRED_METADATA",
        error2.message,
        error2.details
      );
    }
    return errorResult(
      "INVALID_REQUIREMENTS_DATA",
      `Unexpected result-building error for species "${species}": ${String(error2)}`,
      { species, weightKg, status }
    );
  }
  const warnings = [];
  if (lookup.nutrients.size === 0) {
    warnings.push(
      `No nutrient requirements found for species "${species}" status "${status}" at weight ${weightKg} kg.`
    );
  }
  if (enabled) {
    const requirementEntries = {};
    for (const [key, entry] of requirements8) {
      requirementEntries[key] = {
        value: entry.value,
        unit: entry.unit,
        sourceValue: entry.sourceValue,
        sourceUnit: entry.sourceUnit,
        targetUnit: entry.targetUnit,
        identity: entry.identity
      };
    }
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "NUTRIENT_REQUIREMENTS-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "output",
      type: "output.produced",
      status: "completed",
      data: {
        stepId: "NUTRIENT_REQUIREMENTS-02",
        output: "requirements",
        requirements: requirementEntries,
        source,
        warnings,
        nutrientCount: requirements8.size
      }
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "workflow",
      type: "workflow.completed",
      status: "completed",
      data: {
        workflowId: "NUTRIENT_REQUIREMENTS",
        output: {
          species: lookup.species,
          status: lookup.statusId,
          weightKg: lookup.weightKg,
          nutrientCount: requirements8.size,
          source
        }
      }
    });
  }
  return {
    ok: true,
    result: {
      species: lookup.species,
      status: lookup.statusId,
      weightKg: lookup.weightKg,
      requirements: requirements8,
      source,
      warnings
    }
  };
}
function errorResult(code, message, details = {}) {
  return {
    ok: false,
    code,
    message,
    details
  };
}
function buildRequirementsMap(species, nutrients, animalWeightKg) {
  const result = /* @__PURE__ */ new Map();
  for (const [key, value] of nutrients) {
    assertValidQuantity(value.value, species, `nutrients.${key}.value`);
    assertSupportedUnit(value.unit, species);
    assertValidNutritionalBasis(value.basis, species, key);
    let normalizedValue = value.value;
    let normalizedUnit = value.unit;
    let quantity;
    if (key === "cp") {
      const sourceMassUnit = CP_MASS_UNITS[value.unit];
      if (!sourceMassUnit) {
        throw new InvalidNutritionalBasisError(species, key, value.unit);
      }
      quantity = Quantity.of(value.value, sourceMassUnit).to("kg");
      normalizedValue = quantity.value;
      normalizedUnit = "kg";
    } else if (key === "de") {
      if (species === "rabbit" && value.unit === "Kcal") {
        throw new UnsupportedNutritionalBasisError(
          species,
          key,
          value.unit,
          "Rabbit source declares Kcal but does not document a daily or per-body-weight basis"
        );
      }
      if (value.unit === "Mcal/kg") {
        quantity = Quantity.of(value.value, value.unit);
        normalizedValue = quantity.value;
        normalizedUnit = "Mcal/kg";
      } else {
        if (value.unit !== "Mcal/day") {
          throw new InvalidNutritionalBasisError(species, key, value.unit);
        }
        if (typeof animalWeightKg !== "number" || !Number.isFinite(animalWeightKg) || animalWeightKg <= 0) {
          throw new MissingRequiredMetadataError(
            species,
            key,
            "finite positive animal weight in kg"
          );
        }
        const perBodyWeight = Quantity.of(value.value, "Mcal").divide(
          Quantity.of(animalWeightKg, "kg")
        );
        normalizedValue = perBodyWeight.value;
        quantity = Quantity.of(normalizedValue, "Mcal/kg");
        normalizedUnit = "Mcal/kg";
      }
    } else {
      quantity = Quantity.of(value.value, value.unit);
    }
    let identity;
    if (KNOWN_NUTRIENT_KEYS.has(key)) {
      identity = key;
    }
    let targetUnit;
    if (identity) {
      targetUnit = defaultTargetUnitRegistry.getTargetUnit(identity);
    }
    result.set(key, {
      key: value.key,
      identity,
      basis: value.basis,
      context: void 0,
      // Not provided by source data; preserved as absent.
      value: normalizedValue,
      unit: normalizedUnit,
      quantity,
      sourceValue: value.value,
      sourceUnit: value.unit,
      targetUnit: key === "cp" ? "kg" : key === "de" ? "Mcal/kg" : targetUnit
    });
  }
  return result;
}
var CP_MASS_UNITS = {
  g: "g",
  "g/day": "g",
  kg: "kg"
};
function mergeRequirementsUnits(units8, species) {
  const merged = { ...units8.requirements };
  const sourceUnits = units8.requirementsUnits;
  const visit = (candidate2) => {
    if (!candidate2 || typeof candidate2 !== "object" || Array.isArray(candidate2))
      return;
    for (const [key, rawUnit] of Object.entries(candidate2)) {
      if (typeof rawUnit === "string") {
        if (key === "de" && species !== "rabbit") continue;
        const normalized = SOURCE_UNIT_ALIASES[rawUnit] ?? rawUnit;
        try {
          parseUnit2(normalized);
          if (key === "cp" || key === "de" && species === "rabbit" || !(key in merged)) {
            merged[key] = normalized;
          }
        } catch {
        }
      } else {
        visit(rawUnit);
      }
    }
  };
  visit(sourceUnits);
  return merged;
}

// calc/consumption/errors.ts
var ConsumptionError = class extends Error {
  code;
  details;
  constructor(code, message, details = {}) {
    super(message);
    this.name = "ConsumptionError";
    this.code = code;
    this.details = details;
  }
  toJSON() {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      details: this.details
    };
  }
};
var InvalidConsumptionDataError = class extends ConsumptionError {
  constructor(species, field, reason, value) {
    super(
      "INVALID_CONSUMPTION_DATA",
      `Invalid consumption data for species "${species}" at field "${field}": ${reason}`,
      { species, field, reason, value }
    );
  }
};
var UnknownHorseStatusError = class extends ConsumptionError {
  constructor(statusId, availableStatuses) {
    super(
      "HORSE_STATUS_NOT_FOUND",
      `Horse status "${statusId}" is not supported. Available statuses: ${availableStatuses.join(", ")}`,
      { statusId, availableStatuses }
    );
  }
};
var MissingTotalConsumptionError = class extends ConsumptionError {
  constructor(statusId) {
    super(
      "MISSING_TOTAL_CONSUMPTION",
      `Missing "total" consumption range for horse status "${statusId}"`,
      { statusId }
    );
  }
};
var InvalidConsumptionRangeError = class extends ConsumptionError {
  constructor(statusId, field, reason, value) {
    super(
      "INVALID_CONSUMPTION_RANGE",
      `Invalid consumption range for horse status "${statusId}" at field "${field}": ${reason}`,
      { statusId, field, reason, value }
    );
  }
};
var ConsumptionDataLoadError = class extends ConsumptionError {
  constructor(message, details = {}, cause) {
    super("CONSUMPTION_DATA_LOAD_ERROR", message, { ...details, cause });
  }
};
var UnsupportedConsumptionSpeciesError = class extends ConsumptionError {
  constructor(species, supported) {
    super(
      "UNSUPPORTED_SPECIES",
      `Species "${species}" is not supported for consumption. Supported species: ${supported.join(", ")}`,
      { species, supported }
    );
  }
};
var InvalidConsumptionWeightError = class extends ConsumptionError {
  constructor(field, reason, value) {
    super(
      "INVALID_CONSUMPTION_WEIGHT",
      `Invalid weight at field "${field}": ${reason}`,
      { field, reason, value }
    );
  }
};

// calc/consumption/provider.ts
var SPECIES = "horse";
function isPlainObject2(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function validateRange(statusId, field, range) {
  if (!Array.isArray(range)) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `expected an array of two numbers, received ${JSON.stringify(range)}`,
      range
    );
  }
  if (range.length !== 2) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `expected exactly two values, received ${range.length}`,
      range
    );
  }
  const [lowEnd, highEnd] = range;
  if (!isFiniteNumber(lowEnd)) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `low-end value must be a finite number, received ${JSON.stringify(lowEnd)}`,
      lowEnd
    );
  }
  if (!isFiniteNumber(highEnd)) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `high-end value must be a finite number, received ${JSON.stringify(highEnd)}`,
      highEnd
    );
  }
  if (lowEnd < 0) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `low-end value must be non-negative, received ${lowEnd}`,
      lowEnd
    );
  }
  if (highEnd < 0) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `high-end value must be non-negative, received ${highEnd}`,
      highEnd
    );
  }
  if (lowEnd > highEnd) {
    throw new InvalidConsumptionRangeError(
      statusId,
      field,
      `low-end ${lowEnd} exceeds high-end ${highEnd} (reversed range)`,
      range
    );
  }
  return [lowEnd, highEnd];
}
function validateEntry(statusId, entry) {
  if (!isPlainObject2(entry)) {
    throw new InvalidConsumptionDataError(
      SPECIES,
      `$.${statusId}`,
      "expected an object with forage/concentrate/total ranges",
      entry
    );
  }
  const raw = entry;
  if (!("total" in raw)) {
    throw new MissingTotalConsumptionError(statusId);
  }
  const forage = validateRange(statusId, "forage", raw.forage);
  const concentrate = validateRange(statusId, "concentrate", raw.concentrate);
  const [lowEnd, highEnd] = validateRange(statusId, "total", raw.total);
  const total = [lowEnd, highEnd];
  return Object.freeze({
    forage,
    concentrate,
    total
  });
}
function validateHorseConsumptionData(raw) {
  if (!isPlainObject2(raw)) {
    throw new InvalidConsumptionDataError(
      SPECIES,
      "$",
      "expected an object of Horse statuses",
      raw
    );
  }
  const data = /* @__PURE__ */ new Map();
  for (const [statusId, entry] of Object.entries(raw)) {
    if (typeof statusId !== "string" || statusId.length === 0) {
      throw new InvalidConsumptionDataError(
        SPECIES,
        `$["${String(statusId)}"]`,
        "status id must be a non-empty string",
        statusId
      );
    }
    if (data.has(statusId)) {
      throw new InvalidConsumptionDataError(
        SPECIES,
        `$.${statusId}`,
        "duplicate status entry",
        entry
      );
    }
    data.set(statusId, validateEntry(statusId, entry));
  }
  if (data.size === 0) {
    throw new InvalidConsumptionDataError(
      SPECIES,
      "$",
      "dataset contains no Horse statuses",
      raw
    );
  }
  return Object.freeze(data);
}
function loadCanonicalHorseConsumption() {
  try {
    const data = validateHorseConsumptionData(consumption);
    const plain = {};
    for (const [key, value] of data) {
      plain[key] = value;
    }
    return Object.freeze(plain);
  } catch (error2) {
    if (error2 instanceof ConsumptionError) {
      throw error2;
    }
    throw new ConsumptionDataLoadError(
      `Failed to load canonical Horse Consumption data: ${String(error2)}`,
      {},
      error2
    );
  }
}
var HorseConsumptionProvider = class _HorseConsumptionProvider {
  data;
  constructor(raw) {
    this.data = validateHorseConsumptionData(raw);
  }
  /** Build a provider pre-populated with the canonical Horse Consumption
   *  dataset from @vetwo/feed-data-horse. */
  static fromCanonical() {
    return new _HorseConsumptionProvider(loadCanonicalHorseConsumption());
  }
  /** List all supported Horse status identifiers, sorted. */
  listHorseStatuses() {
    return [...this.data.keys()].sort();
  }
  /** Check whether a Horse status id is supported. */
  hasHorseStatus(statusId) {
    return this.data.has(statusId);
  }
  /** Retrieve the total consumption range for a Horse status.
   *
   *  Returns the source values exactly as stored (percent of body weight).
   *  No division by 100 or other conversion is applied; that belongs to the
   *  future DFI calculation layer.
   *
   *  @param statusId — Horse status id (e.g. "adult_average")
   *  @returns { lowEnd, highEnd } consumption percentages of body weight
   *  @throws UnknownHorseStatusError when the status id is not supported
   */
  getTotalConsumption(statusId) {
    if (typeof statusId !== "string" || statusId.length === 0) {
      throw new UnknownHorseStatusError(statusId, this.listHorseStatuses());
    }
    const entry = this.data.get(statusId);
    if (!entry) {
      throw new UnknownHorseStatusError(statusId, this.listHorseStatuses());
    }
    return { lowEnd: entry.total[0], highEnd: entry.total[1] };
  }
};

// calc/consumption/resolver.ts
var SUPPORTED_SPECIES = ["horse"];
function resolveConsumptionRange(input, provider = HorseConsumptionProvider.fromCanonical(), traceContext) {
  const { species, status } = input;
  const enabled = isTracingEnabled(traceContext);
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "HORSE_DFI-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "HORSE_DFI-02",
        title: "Resolve consumption range",
        operation: "resolveConsumptionRange"
      }
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "dfi:input:species",
      actualValue: species,
      type: "string",
      key: "species",
      provenance: runtimeProvenance({
        sourceName: "caller input",
        field: "species"
      }),
      producingStepId: "HORSE_DFI-02"
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "dfi:input:status",
      actualValue: status,
      type: "string",
      key: "status",
      provenance: runtimeProvenance({
        sourceName: "caller input (resolved by resolveAnimalStatus)",
        field: "status"
      }),
      producingStepId: "HORSE_DFI-02"
    });
  }
  if (typeof species !== "string" || !SUPPORTED_SPECIES.includes(species)) {
    throw new UnsupportedConsumptionSpeciesError(species, SUPPORTED_SPECIES);
  }
  const { lowEnd, highEnd } = provider.getTotalConsumption(status);
  if (enabled) {
    recordProvenanceValue({
      context: traceContext,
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
        unit: "%"
      }),
      producingStepId: "HORSE_DFI-02",
      consumingStepIds: ["HORSE_DFI-03"]
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "HORSE_DFI-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "HORSE_DFI-02",
        output: { lowEnd, highEnd, unit: "%" }
      }
    });
  }
  return Object.freeze({ lowEnd, highEnd, unit: "%" });
}

// calc/consumption/calculator.ts
import { Quantity as Quantity2 } from "@vetwo/units";
function isFiniteNumber2(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function validateWeight(weightKg) {
  if (!isFiniteNumber2(weightKg)) {
    throw new InvalidConsumptionWeightError(
      "weightKg",
      `expected a finite number, received ${JSON.stringify(weightKg)}`,
      weightKg
    );
  }
  if (weightKg <= 0) {
    throw new InvalidConsumptionWeightError(
      "weightKg",
      `must be greater than zero, received ${weightKg}`,
      weightKg
    );
  }
  return weightKg;
}
function validateRange2(range) {
  if (range === null || typeof range !== "object" || Array.isArray(range)) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range",
      "expected a consumption range object",
      range
    );
  }
  const r = range;
  if (!isFiniteNumber2(r.lowEnd)) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range.lowEnd",
      `expected a finite number, received ${JSON.stringify(r.lowEnd)}`,
      r.lowEnd
    );
  }
  if (!isFiniteNumber2(r.highEnd)) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range.highEnd",
      `expected a finite number, received ${JSON.stringify(r.highEnd)}`,
      r.highEnd
    );
  }
  if (r.lowEnd < 0) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range.lowEnd",
      `must be non-negative, received ${r.lowEnd}`,
      r.lowEnd
    );
  }
  if (r.highEnd < 0) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range.highEnd",
      `must be non-negative, received ${r.highEnd}`,
      r.highEnd
    );
  }
  if (r.lowEnd > r.highEnd) {
    throw new InvalidConsumptionRangeError(
      "input",
      "range",
      `low-end ${r.lowEnd} exceeds high-end ${r.highEnd} (reversed range)`,
      [r.lowEnd, r.highEnd]
    );
  }
  if (r.unit !== "%") {
    throw new InvalidConsumptionRangeError(
      "input",
      "range.unit",
      `expected "%", received ${JSON.stringify(r.unit)}`,
      r.unit
    );
  }
  return Object.freeze({
    lowEnd: r.lowEnd,
    highEnd: r.highEnd,
    unit: "%"
  });
}
function calculateDailyFeedIntake(input, traceContext) {
  const enabled = isTracingEnabled(traceContext);
  const weightKg = validateWeight(input.weightKg);
  const range = validateRange2(input.range);
  if (enabled) {
    recordCalculation({
      context: traceContext,
      stepId: "HORSE_DFI-03",
      formulaId: "HORSE_DFI-FORMULA-01",
      expression: "DFI = (consumption / 100) \xD7 weight",
      operands: /* @__PURE__ */ new Map([
        ["consumptionLow", range.lowEnd],
        ["consumptionHigh", range.highEnd],
        ["weightKg", weightKg]
      ]),
      operandUnits: /* @__PURE__ */ new Map([
        ["consumptionLow", "%"],
        ["consumptionHigh", "%"],
        ["weightKg", "kg"]
      ]),
      substitutedValues: /* @__PURE__ */ new Map([
        ["consumptionLow", range.lowEnd],
        ["consumptionHigh", range.highEnd],
        ["weightKg", weightKg]
      ]),
      intermediateResults: [
        {
          label: "lowEndFraction",
          expression: "Quantity.of(consumptionLow, '%').toBase().value",
          result: Quantity2.of(range.lowEnd, "%").toBase().value,
          unit: "fraction"
        },
        {
          label: "highEndFraction",
          expression: "Quantity.of(consumptionHigh, '%').toBase().value",
          result: Quantity2.of(range.highEnd, "%").toBase().value,
          unit: "fraction"
        },
        {
          label: "lowEndDFI",
          expression: "lowEndFraction * weightKg",
          result: Quantity2.of(range.lowEnd, "%").toBase().value * weightKg,
          unit: "kg/day"
        },
        {
          label: "highEndDFI",
          expression: "highEndFraction * weightKg",
          result: Quantity2.of(range.highEnd, "%").toBase().value * weightKg,
          unit: "kg/day"
        }
      ],
      finalResult: {
        lowEnd: Quantity2.of(range.lowEnd, "%").toBase().value * weightKg,
        highEnd: Quantity2.of(range.highEnd, "%").toBase().value * weightKg,
        unit: "kg/day"
      },
      outputUnit: "kg/day",
      producingStepId: "HORSE_DFI-03"
    });
  }
  const lowFraction = Quantity2.of(range.lowEnd, "%").toBase().value;
  const highFraction = Quantity2.of(range.highEnd, "%").toBase().value;
  return Object.freeze({
    lowEnd: lowFraction * weightKg,
    highEnd: highFraction * weightKg,
    unit: "kg/day"
  });
}

// calc/consumption/workflow.ts
function dailyFeedIntake(input, traceContext) {
  const { species, status, weightKg } = input;
  const enabled = isTracingEnabled(traceContext);
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "workflow",
      type: "workflow.started",
      status: "started",
      data: {
        workflowId: "HORSE_DFI",
        title: "Horse Daily Feed Intake",
        inputs: { species, status, weightKg }
      }
    });
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "HORSE_DFI-01",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: { stepId: "HORSE_DFI-01", title: "Validate species" }
    });
  }
  if (typeof species !== "string" || species !== "horse") {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "HORSE_DFI-01",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "HORSE_DFI-01",
          reason: "unsupported species",
          species
        },
        error: {
          category: "validation",
          code: "UNSUPPORTED_SPECIES",
          message: `Species "${species}" is not supported for consumption. Supported species: horse`,
          stepId: "HORSE_DFI-01",
          executionId: traceContext.executionId,
          terminated: true
        }
      });
    }
    throw new UnsupportedConsumptionSpeciesError(species, ["horse"]);
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "HORSE_DFI-01",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: { stepId: "HORSE_DFI-01", result: "species cleared: horse" }
    });
  }
  const consumptionRange = resolveConsumptionRange(
    { species, status },
    void 0,
    traceContext
  );
  const dfi = calculateDailyFeedIntake(
    { range: consumptionRange, weightKg },
    traceContext
  );
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "HORSE_DFI-04",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "HORSE_DFI-04",
        result: {
          species,
          statusId: status,
          weightKg,
          consumptionRange,
          dailyFeedIntake: dfi
        }
      }
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "workflow",
      type: "workflow.completed",
      status: "completed",
      data: {
        workflowId: "HORSE_DFI",
        output: {
          species,
          statusId: status,
          weightKg,
          consumptionRange,
          dailyFeedIntake: dfi
        }
      }
    });
  }
  return Object.freeze({
    species,
    statusId: status,
    weightKg,
    consumptionRange,
    dailyFeedIntake: dfi
  });
}

// calc/animal-status/types.ts
import { z } from "zod";
var MINIMUM_FORMULATION_AGE_MONTHS = 4;
var AnimalStatusErrorCode = {
  UNSUPPORTED_SPECIES: "UNSUPPORTED_SPECIES",
  UNREGISTERED_SPECIES: "UNREGISTERED_SPECIES",
  MISSING_DEFINITIONS: "MISSING_DEFINITIONS",
  MALFORMED_DEFINITIONS: "MALFORMED_DEFINITIONS",
  INVALID_PARAMETERS: "INVALID_PARAMETERS",
  MISSING_REQUIRED_PARAMETER: "MISSING_REQUIRED_PARAMETER",
  INSUFFICIENT_INFORMATION: "INSUFFICIENT_INFORMATION",
  INVALID_STATUS_RESULT: "INVALID_STATUS_RESULT",
  RESOLVER_ERROR: "RESOLVER_ERROR",
  AGE_BELOW_FORMULATION_MINIMUM: "AGE_BELOW_FORMULATION_MINIMUM"
};
var AnimalStatusError = class extends Error {
  code;
  species;
  field;
  parameterDetails;
  constructor({
    code,
    message,
    species,
    field,
    parameterDetails
  }) {
    super(message);
    this.name = "AnimalStatusError";
    this.code = code;
    this.species = species;
    this.field = field;
    this.parameterDetails = parameterDetails;
  }
};
var SharedInputSchema = z.object({
  species: z.string().min(1, "Species is required."),
  season: z.enum(["summer", "winter"]),
  weightKg: z.number().finite("Weight must be a finite number.").gt(0, "Weight must be greater than zero.")
});

// calc/animal-status/registry.ts
var SpeciesResolverRegistry = class {
  resolvers = /* @__PURE__ */ new Map();
  /**
   * Register a species resolver.
   * Throws if the species is already registered (no silent replacement).
   */
  register(config) {
    if (this.resolvers.has(config.species)) {
      throw new Error(
        `Species resolver already registered for "${config.species}". Duplicate registration is not permitted.`
      );
    }
    this.resolvers.set(config.species, config);
  }
  /**
   * Retrieve a registered resolver by species.
   * Returns undefined when the species is not registered.
   */
  get(species) {
    return this.resolvers.get(species);
  }
  /**
   * Check whether a species has a registered resolver.
   */
  has(species) {
    return this.resolvers.has(species);
  }
  /**
   * List all registered species identifiers.
   */
  listSpecies() {
    return Array.from(this.resolvers.keys());
  }
};
var speciesResolverRegistry = new SpeciesResolverRegistry();

// calc/animal-status/engine.ts
function resolveAnimalStatus(input, traceContext) {
  const enabled = isTracingEnabled(traceContext);
  const rawInput = input;
  const species = typeof rawInput.species === "string" ? rawInput.species : void 0;
  const season = rawInput.season;
  const weightKg = rawInput.weightKg;
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "workflow",
      type: "workflow.started",
      status: "started",
      data: {
        workflowId: "ANIMAL_STATUS",
        title: "Animal Status Resolution",
        inputs: { species, season, weightKg }
      }
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "as:input:animal",
      actualValue: input,
      type: typeof input,
      key: "animalInput",
      provenance: runtimeProvenance({
        sourceName: "caller input",
        field: "AnimalStatusInput"
      }),
      producingStepId: "ANIMAL_STATUS-01"
    });
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-01",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-01",
        title: "Validate generic input structure",
        input: { species, season, weightKg }
      }
    });
  }
  const genericResult = SharedInputSchema.safeParse(input);
  if (!genericResult.success) {
    const issues = genericResult.error.issues.map((issue) => ({
      field: issue.path.join("."),
      code: issue.code,
      message: issue.message
    }));
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-01",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-01",
          validationIssues: issues
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.INVALID_PARAMETERS,
          message: "Generic input validation failed.",
          stepId: "ANIMAL_STATUS-01",
          executionId: traceContext.executionId,
          terminated: true,
          diagnosticContext: { issues }
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.INVALID_PARAMETERS,
      message: "Generic input validation failed.",
      parameterDetails: { issues }
    });
  }
  const validated = genericResult.data;
  const vSpecies = validated.species;
  const vSeason = validated.season;
  const vWeightKg = validated.weightKg;
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-01",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-01",
        output: "validated input",
        validatedInput: {
          species: vSpecies,
          season: vSeason,
          weightKg: vWeightKg
        }
      }
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-02",
        title: "Validate six-field contract fields",
        input: {
          age: rawInput.age,
          sex: rawInput.sex,
          working: rawInput.working
        }
      }
    });
  }
  const sixFieldIssues = [];
  const age = rawInput.age;
  const usingSixFieldContract = age !== void 0;
  if (usingSixFieldContract && (typeof age !== "number" || !Number.isFinite(age) || age < 0)) {
    sixFieldIssues.push({
      field: "age",
      code: "INVALID_AGE",
      message: "age must be a non-negative finite number."
    });
  }
  const sex = rawInput.sex;
  if (usingSixFieldContract && sex !== "male" && sex !== "female") {
    sixFieldIssues.push({
      field: "sex",
      code: "INVALID_SEX",
      message: 'sex must be "male" or "female".'
    });
  }
  const working = rawInput.working;
  if (usingSixFieldContract && typeof working !== "boolean") {
    sixFieldIssues.push({
      field: "working",
      code: "INVALID_WORKING",
      message: "working must be a boolean."
    });
  }
  if (sixFieldIssues.length > 0) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-02",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-02",
          validationIssues: sixFieldIssues
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.INVALID_PARAMETERS,
          message: "Six-field contract validation failed.",
          stepId: "ANIMAL_STATUS-02",
          executionId: traceContext.executionId,
          terminated: true,
          diagnosticContext: { issues: sixFieldIssues }
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.INVALID_PARAMETERS,
      message: "Six-field contract validation failed.",
      parameterDetails: { issues: sixFieldIssues }
    });
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-02",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-02",
        output: "species parameters extracted",
        speciesParams: { ...rawInput }
      }
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-03",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-03",
        title: "Lookup species registration",
        input: { species: vSpecies }
      }
    });
  }
  const resolver = speciesResolverRegistry.get(vSpecies);
  if (!resolver) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-03",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-03",
          species: vSpecies,
          registeredSpecies: speciesResolverRegistry.listSpecies()
        },
        error: {
          category: "lookup",
          code: AnimalStatusErrorCode.UNREGISTERED_SPECIES,
          message: `No resolver registered for species "${vSpecies}".`,
          stepId: "ANIMAL_STATUS-03",
          executionId: traceContext.executionId,
          terminated: true
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.UNREGISTERED_SPECIES,
      message: `No resolver registered for species "${vSpecies}".`,
      species: vSpecies
    });
  }
  if (enabled) {
    recordProvenanceValue({
      context: traceContext,
      valueId: "as:lookup:resolver",
      actualValue: { species: vSpecies, hasResolver: true },
      type: "object",
      key: "resolver",
      provenance: canonicalProvenance({
        sourceName: "speciesResolverRegistry",
        sourcePath: "packages/core/calc/animal-status/registry.ts",
        provider: "SpeciesResolverRegistry",
        lookupKey: vSpecies
      }),
      producingStepId: "ANIMAL_STATUS-03",
      consumingStepIds: ["ANIMAL_STATUS-04", "ANIMAL_STATUS-05"]
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-03",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-03",
        output: "species resolver",
        species: vSpecies
      }
    });
  }
  const speciesParams = {};
  for (const [key, value] of Object.entries(rawInput)) {
    if (key !== "species" && key !== "season" && key !== "weightKg") {
      speciesParams[key] = value;
    }
  }
  if (speciesParams.age !== void 0 && speciesParams.ageInMonths === void 0) {
    speciesParams.ageInMonths = speciesParams.age;
    delete speciesParams.age;
  }
  const ageInMonths = speciesParams.ageInMonths;
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-04",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-04",
        title: "Enforce minimum formulation age",
        input: { ageInMonths }
      }
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "as:input:ageInMonths",
      actualValue: ageInMonths,
      type: typeof ageInMonths,
      unit: "months",
      key: "ageInMonths",
      provenance: runtimeProvenance({
        sourceName: "species parameters (from caller input)",
        field: "ageInMonths",
        unit: "months"
      }),
      producingStepId: "ANIMAL_STATUS-04"
    });
  }
  if (typeof ageInMonths === "number" && Number.isFinite(ageInMonths) && ageInMonths >= 0 && ageInMonths < MINIMUM_FORMULATION_AGE_MONTHS) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-04",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.rejected",
        status: "rejected",
        data: {
          stepId: "ANIMAL_STATUS-04",
          receivedAgeInMonths: ageInMonths,
          minimumAgeInMonths: MINIMUM_FORMULATION_AGE_MONTHS,
          reason: "Animals younger than 4 months are not eligible for feed formulation."
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.AGE_BELOW_FORMULATION_MINIMUM,
          message: `Animal is younger than the minimum formulation age (${ageInMonths} months < ${MINIMUM_FORMULATION_AGE_MONTHS} months). Animals younger than 4 months are not eligible for feed formulation.`,
          stepId: "ANIMAL_STATUS-04",
          executionId: traceContext.executionId,
          terminated: true,
          parameterDetails: {
            receivedAgeInMonths: ageInMonths,
            minimumAgeInMonths: MINIMUM_FORMULATION_AGE_MONTHS,
            reason: "Animals younger than 4 months are not eligible for feed formulation."
          }
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.AGE_BELOW_FORMULATION_MINIMUM,
      message: `Animal is younger than the minimum formulation age (${ageInMonths} months < ${MINIMUM_FORMULATION_AGE_MONTHS} months). Animals younger than 4 months are not eligible for feed formulation.`,
      species: vSpecies,
      field: "ageInMonths",
      parameterDetails: {
        receivedAgeInMonths: ageInMonths,
        minimumAgeInMonths: MINIMUM_FORMULATION_AGE_MONTHS,
        reason: "Animals younger than 4 months are not eligible for feed formulation."
      }
    });
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-04",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-04",
        output: "age cleared",
        ageInMonths
      }
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-05",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-05",
        title: "Load authoritative definitions",
        input: { resolver: "loaded from registry" }
      }
    });
  }
  let definitions;
  try {
    definitions = resolver.loadDefinitions();
  } catch (error2) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-05",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-05",
          species: vSpecies,
          error: String(error2)
        },
        error: {
          category: "lookup",
          code: AnimalStatusErrorCode.MISSING_DEFINITIONS,
          message: `Failed to load authoritative definitions for species "${vSpecies}".`,
          stepId: "ANIMAL_STATUS-05",
          executionId: traceContext.executionId,
          terminated: true,
          parameterDetails: { error: String(error2) }
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.MISSING_DEFINITIONS,
      message: `Failed to load authoritative definitions for species "${vSpecies}".`,
      species: vSpecies,
      parameterDetails: { error: String(error2) }
    });
  }
  if (!definitions || typeof definitions !== "object" || Object.keys(definitions).length === 0) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-05",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-05",
          species: vSpecies,
          reason: "definitions empty or malformed"
        },
        error: {
          category: "lookup",
          code: AnimalStatusErrorCode.MALFORMED_DEFINITIONS,
          message: `Authoritative definitions for species "${vSpecies}" are empty or malformed.`,
          stepId: "ANIMAL_STATUS-05",
          executionId: traceContext.executionId,
          terminated: true
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.MALFORMED_DEFINITIONS,
      message: `Authoritative definitions for species "${vSpecies}" are empty or malformed.`,
      species: vSpecies
    });
  }
  if (enabled) {
    recordProvenanceValue({
      context: traceContext,
      valueId: "as:lookup:definitions",
      actualValue: {
        species: vSpecies,
        definitionCount: Object.keys(definitions).length,
        statusIds: Object.keys(definitions)
      },
      type: "object",
      key: "definitions",
      provenance: canonicalProvenance({
        sourceName: "Horse status definitions",
        sourcePath: "packages/core/calc/animal-status/horse/definitions.ts",
        provider: "loadHorseStatusDefinitions",
        datasetId: "HORSE_STATUS_IDS",
        species: "horse"
      }),
      producingStepId: "ANIMAL_STATUS-05",
      consumingStepIds: ["ANIMAL_STATUS-07"]
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-05",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-05",
        output: "authoritative definitions",
        definitionCount: Object.keys(definitions).length
      }
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-06",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-06",
        title: "Delegate to species resolver",
        input: { speciesParams }
      }
    });
  }
  const missingRequired = resolver.requiredParameters.filter(
    (p) => speciesParams[p] === void 0
  );
  if (missingRequired.length > 0) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-06",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-06",
          missing: missingRequired
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.MISSING_REQUIRED_PARAMETER,
          message: `Missing required parameter(s) for species "${vSpecies}": ${missingRequired.join(", ")}.`,
          stepId: "ANIMAL_STATUS-06",
          executionId: traceContext.executionId,
          terminated: true,
          parameterDetails: { missing: missingRequired }
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.MISSING_REQUIRED_PARAMETER,
      message: `Missing required parameter(s) for species "${vSpecies}": ${missingRequired.join(", ")}.`,
      species: vSpecies,
      field: missingRequired[0],
      parameterDetails: { missing: missingRequired }
    });
  }
  const paramResult = resolver.parameterSchema.safeParse(speciesParams);
  if (!paramResult.success) {
    const issues = paramResult.error.issues.map((issue) => ({
      field: issue.path.join("."),
      code: issue.code,
      message: issue.message
    }));
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-06",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-06",
          validationIssues: issues
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.INVALID_PARAMETERS,
          message: `Parameter validation failed for species "${vSpecies}".`,
          stepId: "ANIMAL_STATUS-06",
          executionId: traceContext.executionId,
          terminated: true,
          diagnosticContext: { issues }
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.INVALID_PARAMETERS,
      message: `Parameter validation failed for species "${vSpecies}".`,
      species: vSpecies,
      parameterDetails: { issues }
    });
  }
  const validatedParams = paramResult.data;
  let statusId;
  let metadata;
  try {
    const resolution = resolver.resolveStatusId(validatedParams, traceContext);
    statusId = resolution.statusId;
    metadata = resolution.metadata;
  } catch (error2) {
    if (error2 instanceof AnimalStatusError) {
      if (enabled) {
        traceContext.collector.add({
          eventId: crypto.randomUUID(),
          traceId: traceContext.traceId,
          executionId: traceContext.executionId,
          parentExecutionId: traceContext.parentExecutionId,
          stepId: "ANIMAL_STATUS-06",
          sequence: traceContext.collector.getEventCount(),
          timestamp: (/* @__PURE__ */ new Date()).toISOString(),
          category: "step",
          type: "step.failed",
          status: "failed",
          data: {
            stepId: "ANIMAL_STATUS-06",
            species: vSpecies,
            errorCode: error2.code,
            errorMessage: error2.message,
            field: error2.field,
            parameterDetails: error2.parameterDetails
          },
          error: {
            category: "calculation",
            code: error2.code,
            message: error2.message,
            stepId: "ANIMAL_STATUS-06",
            executionId: traceContext.executionId,
            terminated: true,
            field: error2.field,
            parameterDetails: error2.parameterDetails
          }
        });
      }
      return buildError({
        code: error2.code,
        message: error2.message,
        species: error2.species ?? vSpecies,
        field: error2.field,
        parameterDetails: error2.parameterDetails
      });
    }
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-06",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-06",
          species: vSpecies,
          error: String(error2)
        },
        error: {
          category: "calculation",
          code: AnimalStatusErrorCode.RESOLVER_ERROR,
          message: `Species resolver for "${vSpecies}" threw an error: ${String(error2)}`,
          stepId: "ANIMAL_STATUS-06",
          executionId: traceContext.executionId,
          terminated: true
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.RESOLVER_ERROR,
      message: `Species resolver for "${vSpecies}" threw an error: ${String(error2)}`,
      species: vSpecies
    });
  }
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-06",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-06",
        output: { statusId, metadata }
      }
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "as:result:statusId",
      actualValue: statusId,
      type: "string",
      key: "statusId",
      provenance: derivedProvenance({
        sourceName: `species resolver:${vSpecies}`,
        producingStepId: "ANIMAL_STATUS-06",
        field: "statusId",
        species: vSpecies
      }),
      producingStepId: "ANIMAL_STATUS-06",
      consumingStepIds: ["ANIMAL_STATUS-07"]
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-07",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.started",
      status: "started",
      data: {
        stepId: "ANIMAL_STATUS-07",
        title: "Verify status and return result",
        input: { statusId, hasDefinitions: !!definitions }
      }
    });
  }
  if (!(statusId in definitions)) {
    if (enabled) {
      traceContext.collector.add({
        eventId: crypto.randomUUID(),
        traceId: traceContext.traceId,
        executionId: traceContext.executionId,
        parentExecutionId: traceContext.parentExecutionId,
        stepId: "ANIMAL_STATUS-07",
        sequence: traceContext.collector.getEventCount(),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        category: "step",
        type: "step.failed",
        status: "failed",
        data: {
          stepId: "ANIMAL_STATUS-07",
          statusId,
          availableStatusIds: Object.keys(definitions)
        },
        error: {
          category: "validation",
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message: `Calculated status "${statusId}" is not present in authoritative definitions for species "${vSpecies}".`,
          stepId: "ANIMAL_STATUS-07",
          executionId: traceContext.executionId,
          terminated: true,
          parameterDetails: { calculatedStatusId: statusId }
        }
      });
    }
    return buildError({
      code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
      message: `Calculated status "${statusId}" is not present in authoritative definitions for species "${vSpecies}".`,
      species: vSpecies,
      field: "statusId",
      parameterDetails: { calculatedStatusId: statusId }
    });
  }
  const result = buildSuccess({
    species: vSpecies,
    statusId,
    statusDefinition: definitions[statusId],
    parametersUsed: validatedParams,
    metadata
  });
  if (enabled) {
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      stepId: "ANIMAL_STATUS-07",
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "step",
      type: "step.completed",
      status: "completed",
      data: {
        stepId: "ANIMAL_STATUS-07",
        output: {
          success: true,
          species: vSpecies,
          statusId
        }
      }
    });
    recordProvenanceValue({
      context: traceContext,
      valueId: "as:output:result",
      actualValue: result,
      type: "object",
      key: "result",
      provenance: derivedProvenance({
        sourceName: "resolveAnimalStatus engine",
        producingStepId: "ANIMAL_STATUS-07",
        field: "result",
        species: vSpecies,
        status: statusId
      }),
      producingStepId: "ANIMAL_STATUS-07"
    });
    traceContext.collector.add({
      eventId: crypto.randomUUID(),
      traceId: traceContext.traceId,
      executionId: traceContext.executionId,
      parentExecutionId: traceContext.parentExecutionId,
      sequence: traceContext.collector.getEventCount(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      category: "workflow",
      type: "workflow.completed",
      status: "completed",
      data: {
        workflowId: "ANIMAL_STATUS",
        output: { success: true, species: vSpecies, statusId }
      }
    });
  }
  return result;
}
function buildSuccess(data) {
  return {
    success: true,
    species: data.species,
    statusId: data.statusId,
    statusDefinition: data.statusDefinition,
    parametersUsed: data.parametersUsed,
    ...data.metadata ? { metadata: data.metadata } : {}
  };
}
function buildError(data) {
  return {
    success: false,
    code: data.code,
    message: data.message,
    ...data.species ? { species: data.species } : {},
    ...data.field ? { field: data.field } : {},
    ...data.parameterDetails ? { parameterDetails: data.parameterDetails } : {}
  };
}

// calc/formulation/horseRequirements.ts
function createDiagnostic(code, message, options = {}) {
  if (options.severity === "warning") {
    return warningError(code, message, {
      animalId: options.animalId,
      fieldPath: options.fieldPath,
      source: options.source
    });
  }
  if (options.severity === "error") {
    return {
      code,
      severity: "error",
      animalId: options.animalId,
      fieldPath: options.fieldPath,
      message,
      blocksProgression: true,
      source: options.source
    };
  }
  return fatalError(code, message, {
    animalId: options.animalId,
    fieldPath: options.fieldPath,
    source: options.source
  });
}
function mapUpstreamCode(code) {
  switch (code) {
    case "UNSUPPORTED_SPECIES":
      return "UNSUPPORTED_SPECIES";
    case "HORSE_STATUS_NOT_FOUND":
    case "UNSUPPORTED_HORSE_SCENARIO":
      return "UNSUPPORTED_HORSE_SCENARIO";
    case "INVALID_CONSUMPTION_WEIGHT":
      return "INVALID_REQUIREMENT_VALUE";
    case "INVALID_CONSUMPTION_RANGE":
      return "DFI_LOWER_GT_UPPER";
    case "MISSING_TOTAL_CONSUMPTION":
      return "MISSING_DFI_LOWER";
    case "MISSING_CP_REQUIREMENT":
    case "MISSING_DE_REQUIREMENT":
      return code;
    case "AMBIGUOUS_REQUIREMENT_SELECTION":
    case "UNKNOWN_REQUIREMENT_SEMANTICS":
    case "UNRESOLVED_MEASUREMENT_BASIS":
    case "UPSTREAM_DOMAIN_FAILURE":
    case "UPSTREAM_STATUS_FAILURE":
      return code;
    default:
      return "UPSTREAM_DOMAIN_FAILURE";
  }
}
function upstreamFailure(stage, code, message, statusId, source) {
  const mapped = mapUpstreamCode(code);
  const suffix = code ? ` (upstream code: ${code})` : "";
  return createDiagnostic(
    mapped,
    `${stage} failed upstream: ${message}${suffix}`,
    {
      animalId: statusId,
      fieldPath: stage,
      source: { field: stage, value: code ?? message, ...source }
    }
  );
}
function selectRequirement(entries, nutrientKey) {
  const exact = entries.get(nutrientKey);
  if (exact) {
    return { ok: true, entry: exact };
  }
  const identityMatches = Array.from(entries.entries()).filter(
    ([key, entry]) => entry.identity === nutrientKey && key !== nutrientKey
  );
  if (identityMatches.length === 1) {
    const [key, entry] = identityMatches[0];
    return {
      ok: true,
      entry,
      note: warningError(
        "NON_CANONICAL_REQUIREMENT_KEY",
        `No exact "${nutrientKey}" requirement entry; used the unique identity match "${key}".`,
        { fieldPath: `requirements.${nutrientKey}` }
      )
    };
  }
  if (identityMatches.length > 1) {
    return {
      ok: false,
      diagnostic: createDiagnostic(
        "AMBIGUOUS_REQUIREMENT_SELECTION",
        `Multiple entries with identity "${nutrientKey}" and no exact "${nutrientKey}" entry; selection is ambiguous.`,
        { fieldPath: `requirements.${nutrientKey}` }
      )
    };
  }
  return {
    ok: false,
    diagnostic: createDiagnostic(
      nutrientKey === "cp" ? "MISSING_CP_REQUIREMENT" : "MISSING_DE_REQUIREMENT",
      `Missing ${nutrientKey.toUpperCase()} requirement in the upstream result.`,
      { fieldPath: `requirements.${nutrientKey}` }
    )
  };
}
function classifyRequirement(semantics, _nutrientKey, options = {}) {
  if (semantics === void 0) {
    return {
      semantics: "minimum",
      evidence: options.synthetic ? "Synthetic fixture: minimum defaulted because the fixture declares it." : "Horse CP/DE are single daily totals with minimum semantics (project audit Q2)."
    };
  }
  if (semantics === "minimum" || semantics === "maximum" || semantics === "range" || semantics === "target") {
    return {
      semantics,
      evidence: options.synthetic ? "Synthetic fixture semantics override (test-only)." : "Declared requirement semantics."
    };
  }
  return {
    semantics: "unresolved",
    evidence: `Unrecognized semantics "${String(semantics)}"; refusing to guess.`
  };
}
function isDailyTotalSourceUnit(nutrientKey, unit) {
  if (nutrientKey === "cp") {
    return unit === "g" || unit === "kg" || unit === "g/day" || unit === "kg/day";
  }
  return unit === "Mcal/day" || unit === "Mcal";
}
function toDailyTotalUnit(nutrientKey, unit) {
  if (nutrientKey === "cp") {
    if (unit === "g") return "g/day";
    if (unit === "kg") return "kg/day";
    return unit;
  }
  return unit === "Mcal" ? "Mcal/day" : unit;
}
function isDailyTotalReportedUnit(nutrientKey, unit) {
  if (nutrientKey === "cp") {
    return unit === "g/day" || unit === "kg/day";
  }
  return unit === "Mcal/day";
}
function adaptRequirementEntry(entry, nutrientKey, options) {
  const classified = classifyRequirement(
    options.semanticsOverride,
    nutrientKey,
    { synthetic: Boolean(options.semanticsOverride) }
  );
  if (classified.semantics === "unresolved") {
    return {
      diagnostic: createDiagnostic(
        "UNKNOWN_REQUIREMENT_SEMANTICS",
        `${nutrientKey.toUpperCase()} semantics unresolved: ${classified.evidence}`,
        { fieldPath: `requirements.${nutrientKey}.semantics` }
      )
    };
  }
  const hasSource = typeof entry.sourceValue === "number" && typeof entry.sourceUnit === "string";
  const sourceValue = hasSource ? entry.sourceValue : void 0;
  const sourceUnit = hasSource ? entry.sourceUnit : void 0;
  let value;
  let unit;
  let timeBasis;
  let normalization;
  if (hasSource && sourceValue !== void 0 && sourceUnit !== void 0) {
    if (!isDailyTotalSourceUnit(nutrientKey, sourceUnit)) {
      return {
        diagnostic: createDiagnostic(
          "INCOMPATIBLE_UNIT_CONVERSION",
          `${nutrientKey.toUpperCase()} source unit "${sourceUnit}" is not a daily-total unit; refusing to treat it as a daily total.`,
          { fieldPath: `requirements.${nutrientKey}.sourceUnit` }
        )
      };
    }
    value = sourceValue;
    unit = toDailyTotalUnit(nutrientKey, sourceUnit);
    timeBasis = "dailyTotal";
    normalization = `Preserved original daily total ${sourceValue} ${sourceUnit}; reported as ${entry.value} ${entry.unit} (reporting unit ${unit}).`;
  } else if (isDailyTotalReportedUnit(nutrientKey, entry.unit)) {
    value = entry.value;
    unit = entry.unit;
    timeBasis = "dailyTotal";
    normalization = `No source value/unit declared; used reported daily total ${entry.value} ${entry.unit}.`;
  } else {
    return {
      diagnostic: createDiagnostic(
        "UNRESOLVED_MEASUREMENT_BASIS",
        `${nutrientKey.toUpperCase()} has no source value/unit and the reported unit "${entry.unit}" does not declare a daily total; refusing to guess.`,
        { fieldPath: `requirements.${nutrientKey}` }
      )
    };
  }
  if (!Number.isFinite(value) || value < 0) {
    return {
      diagnostic: createDiagnostic(
        "NON_FINITE_NUMERIC_VALUE",
        `${nutrientKey.toUpperCase()} daily total must be a finite non-negative number, received ${value}.`,
        { fieldPath: `requirements.${nutrientKey}.value` }
      )
    };
  }
  return {
    observation: {
      nutrientKey,
      semantics: classified.semantics,
      value,
      unit,
      reportedValue: entry.value,
      reportedUnit: entry.unit,
      sourceValue,
      sourceUnit,
      normalization,
      basis: entry.basis,
      timeBasis,
      semanticEvidence: classified.evidence,
      identity: entry.identity,
      source: options.sourceLabel,
      diagnostics: []
    }
  };
}
function validateDfiBounds(lower, upper) {
  if (!Number.isFinite(lower) || !Number.isFinite(upper)) {
    return createDiagnostic(
      "NON_FINITE_NUMERIC_VALUE",
      `DFI bounds must be finite, received lower=${lower}, upper=${upper}.`,
      { fieldPath: "dfi" }
    );
  }
  if (lower < 0 || upper < 0) {
    return createDiagnostic(
      "NEGATIVE_QUANTITY_OR_ANALYSIS",
      `DFI bounds must be non-negative, received lower=${lower}, upper=${upper}.`,
      { fieldPath: "dfi" }
    );
  }
  if (lower > upper) {
    return createDiagnostic(
      "DFI_LOWER_GT_UPPER",
      `DFI lower bound ${lower} exceeds upper bound ${upper}.`,
      { fieldPath: "dfi" }
    );
  }
  return void 0;
}
function adaptDfi(result, statusId, weightKg, sourceLabel) {
  const diagnostics = [];
  const lower = result.dailyFeedIntake.lowEnd;
  const upper = result.dailyFeedIntake.highEnd;
  if (lower === null || lower === void 0) {
    diagnostics.push(
      createDiagnostic("MISSING_DFI_LOWER", "DFI lower bound is missing.", {
        fieldPath: "dfi.lowEnd"
      })
    );
    return { observation: void 0, diagnostics };
  }
  if (upper === null || upper === void 0) {
    diagnostics.push(
      createDiagnostic("MISSING_DFI_UPPER", "DFI upper bound is missing.", {
        fieldPath: "dfi.highEnd"
      })
    );
    return { observation: void 0, diagnostics };
  }
  const invalid2 = validateDfiBounds(lower, upper);
  if (invalid2) {
    diagnostics.push(invalid2);
    return { observation: void 0, diagnostics };
  }
  return {
    observation: {
      species: "horse",
      statusId,
      weightKg,
      consumptionRange: {
        lowEnd: result.consumptionRange.lowEnd,
        highEnd: result.consumptionRange.highEnd,
        unit: "%"
      },
      dailyFeedIntake: {
        lowEnd: result.dailyFeedIntake.lowEnd,
        highEnd: result.dailyFeedIntake.highEnd,
        unit: "kg/day"
      },
      basis: "asFed",
      basisEvidence: "Q1: horse DFI is % body weight -> kg/day as-fed; calculateDailyFeedIntake() performs no DM conversion.",
      source: sourceLabel,
      diagnostics
    },
    diagnostics
  };
}
function callNutrientRequirement(statusId, weightKg, options) {
  try {
    return (options.nutrientRequirementFn ?? nutrientRequirement)(
      { species: "horse", status: statusId, weightKg },
      options.provider,
      options.traceContext
    );
  } catch (error2) {
    const message = error2 instanceof Error ? error2.message : String(error2);
    const code = error2 instanceof Error && "code" in error2 ? String(error2.code) : void 0;
    return { ok: false, code: code ?? "UPSTREAM_THROW", message, details: {} };
  }
}
function callDailyFeedIntake(statusId, weightKg, options) {
  try {
    const result = (options.dailyFeedIntakeFn ?? dailyFeedIntake)(
      { species: "horse", status: statusId, weightKg },
      options.traceContext
    );
    return { result };
  } catch (error2) {
    const message = error2 instanceof Error ? error2.message : String(error2);
    const code = error2 instanceof Error && "code" in error2 ? String(error2.code) : void 0;
    return {
      diagnostic: upstreamFailure("dailyFeedIntake", code, message, statusId)
    };
  }
}
function adaptRequirements(output, statusId, options = {}) {
  const diagnostics = [];
  const observations = {};
  if (!output.ok) {
    diagnostics.push(
      upstreamFailure(
        "nutrientRequirement",
        output.code,
        output.message,
        statusId,
        { dataset: "requirements" }
      )
    );
    return { observations, diagnostics };
  }
  const sourceLabel = `nutrientRequirement() [${output.result.source.format} ${output.result.source.file}]`;
  const overrides = options.syntheticSemanticsOverride;
  for (const nutrientKey of ["cp", "de"]) {
    const selection = selectRequirement(
      output.result.requirements,
      nutrientKey
    );
    if (!selection.ok) {
      diagnostics.push(selection.diagnostic);
      continue;
    }
    if (selection.note) diagnostics.push(selection.note);
    const adapted = adaptRequirementEntry(selection.entry, nutrientKey, {
      semanticsOverride: overrides?.[nutrientKey],
      sourceLabel
    });
    if ("diagnostic" in adapted) {
      diagnostics.push(adapted.diagnostic);
    } else {
      observations[nutrientKey] = adapted.observation;
    }
  }
  return { observations, diagnostics };
}
function requirementFromObservation(observation) {
  if (observation.semantics === "unresolved") {
    return { kind: "missing" };
  }
  return {
    semantics: observation.semantics,
    value: observation.value,
    unit: observation.unit,
    basis: observation.basis,
    source: observation.source
  };
}
function buildSnapshot(horse, observations, state, diagnostics) {
  const dfi = observations.dfi;
  return {
    horse,
    cp: observations.cp ? requirementFromObservation(observations.cp) : { kind: "missing" },
    de: observations.de ? requirementFromObservation(observations.de) : { kind: "missing" },
    dfiLower: dfi ? {
      semantics: "minimum",
      value: dfi.dailyFeedIntake.lowEnd,
      unit: "kg/day",
      source: dfi.source
    } : { kind: "missing" },
    dfiUpper: dfi ? {
      semantics: "maximum",
      value: dfi.dailyFeedIntake.highEnd,
      unit: "kg/day",
      source: dfi.source
    } : { kind: "missing" },
    source: "horse-requirements adapter (nutrientRequirement + dailyFeedIntake)",
    state,
    diagnostics,
    observations
  };
}
function adaptHorseRequirements(input, options = {}) {
  const statusId = input.statusResult.statusId;
  const weightKg = input.weightKg;
  const observations = {};
  const diagnostics = [];
  if (!Number.isFinite(weightKg) || weightKg <= 0) {
    diagnostics.push(
      createDiagnostic(
        "INVALID_REQUIREMENT_VALUE",
        `Body weight must be a finite positive number, received ${weightKg}.`,
        { animalId: statusId, fieldPath: "weightKg" }
      )
    );
    return { state: "failed", observations, diagnostics };
  }
  const requirements8 = adaptRequirements(
    callNutrientRequirement(statusId, weightKg, options),
    statusId,
    options
  );
  diagnostics.push(...requirements8.diagnostics);
  if (requirements8.observations.cp)
    observations.cp = requirements8.observations.cp;
  if (requirements8.observations.de)
    observations.de = requirements8.observations.de;
  const dfi = callDailyFeedIntake(statusId, weightKg, options);
  if (dfi.diagnostic) {
    diagnostics.push(dfi.diagnostic);
  } else if (dfi.result) {
    const adapted = adaptDfi(
      dfi.result,
      statusId,
      weightKg,
      `dailyFeedIntake() [status ${statusId}, ${weightKg} kg]`
    );
    diagnostics.push(...adapted.diagnostics);
    if (adapted.observation) observations.dfi = adapted.observation;
  }
  const horse = {
    species: "horse",
    statusId,
    weightKg,
    source: "resolveAnimalStatus()"
  };
  const hasAny = Boolean(
    observations.cp || observations.de || observations.dfi
  );
  const allPresent = Boolean(
    observations.cp && observations.de && observations.dfi
  );
  const blocking = diagnostics.some((d) => d.blocksProgression);
  let state;
  if (!hasAny) {
    state = "failed";
  } else if (allPresent && !blocking) {
    state = "complete";
  } else {
    state = "partial";
  }
  if (state === "failed") {
    return { state: "failed", horse, observations, diagnostics };
  }
  const snapshot = buildSnapshot(horse, observations, state, diagnostics);
  const frozenResult = Object.freeze({
    state,
    horse,
    snapshot,
    observations,
    diagnostics
  });
  return frozenResult;
}
function adaptHorseRequirementsFromStatusInput(input, options = {}) {
  const statusResult = resolveAnimalStatus(input, options.traceContext);
  if (!statusResult.success) {
    return {
      state: "failed",
      observations: {},
      diagnostics: [
        createDiagnostic(
          "UPSTREAM_STATUS_FAILURE",
          `Animal status resolution failed: ${statusResult.message}`,
          {
            animalId: statusResult.species,
            fieldPath: "resolveAnimalStatus",
            source: { field: "resolveAnimalStatus", value: statusResult.code }
          }
        )
      ]
    };
  }
  return adaptHorseRequirements(
    { statusResult, weightKg: input.weightKg },
    options
  );
}

// calc/formulation/requestAssembly.ts
import { defaultUnitRegistry, parseUnit as parseUnit3, unitsCompatible } from "@vetwo/units";

// calc/formulation/policy.ts
var PHASE_06_QUANTITY_BASIS = "kgAsFedPerDay";
function effectiveQuantityBasis(settings) {
  const basis = settings?.quantityBasis;
  return basis === "kgDMPerDay" || basis === "kgAsFedPerDay" ? basis : PHASE_06_QUANTITY_BASIS;
}
function requiresDmForNormalization(settings) {
  return effectiveQuantityBasis(settings) === "kgDMPerDay";
}

// calc/formulation/requestAssembly.ts
var FORMULATION_REQUEST_SCHEMA_VERSION = "1.0";
function getScopedFeedIdentity(feed) {
  const { feedId, speciesScope, sourceDataset } = feed.identity;
  return `${sourceDataset}\0${speciesScope}\0${feedId}`;
}
function describeScopedFeedIdentity(feed) {
  return `${feed.identity.sourceDataset}/${feed.identity.speciesScope}/${feed.identity.feedId}`;
}
function isPlainObject3(value) {
  if (value === null || typeof value !== "object") return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}
function cloneImmutable(value, seen = /* @__PURE__ */ new WeakMap()) {
  if (typeof value !== "object" || value === null) return value;
  const seenValue = seen.get(value);
  if (seenValue !== void 0) return seenValue;
  if (Array.isArray(value)) {
    const copy2 = [];
    seen.set(value, copy2);
    for (const item of value) copy2.push(cloneImmutable(item, seen));
    return copy2;
  }
  if (!isPlainObject3(value)) return value;
  const copy = {};
  seen.set(value, copy);
  for (const [key, item] of Object.entries(value)) {
    copy[key] = cloneImmutable(item, seen);
  }
  return copy;
}
function deepFreeze(value, seen = /* @__PURE__ */ new WeakSet()) {
  if (typeof value !== "object" || value === null) return value;
  if (seen.has(value)) return value;
  seen.add(value);
  if (Array.isArray(value)) {
    for (const item of value) deepFreeze(item, seen);
  } else if (isPlainObject3(value)) {
    for (const item of Object.values(value)) deepFreeze(item, seen);
  }
  return Object.freeze(value);
}
function stableStringify(value) {
  if (value === void 0) return "undefined";
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const record = value;
  const keys = Object.keys(record).sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`).join(",")}
  }`;
}
function feedFingerprint(feed) {
  return stableStringify(feed);
}
function feedDiagnostic(code, message, options) {
  const {
    feed,
    itemId,
    index,
    fieldPath,
    severity = "warning",
    value
  } = options;
  const source = {
    dataset: feed.identity.sourceDataset,
    file: feed.identity.sourceRef,
    field: `selectedFeeds[${index}].feed`,
    value
  };
  const entry = {
    feedId: feed.identity.feedId,
    animalId: void 0,
    fieldPath,
    message: `${message} (selected item: ${itemId})`,
    source
  };
  return severity === "fatal" ? fatalError(code, entry.message, {
    feedId: entry.feedId,
    fieldPath: entry.fieldPath,
    source: entry.source
  }) : warningError(code, entry.message, {
    feedId: entry.feedId,
    fieldPath: entry.fieldPath,
    source: entry.source
  });
}
function isMissingRequirement(requirement) {
  return requirement.kind === "missing";
}
function isCompatibleFeedUnit(unit, nutrient) {
  try {
    const parsed = parseUnit3(unit, defaultUnitRegistry);
    const expected = parseUnit3(FEED_UNITS[nutrient], defaultUnitRegistry);
    return unitsCompatible(parsed, expected);
  } catch {
    return false;
  }
}
function checkFeedDescriptor(descriptor, nutrient, context) {
  const fieldPath = nutrient === "dm" ? `selectedFeeds[${context.index}].feed.dryMatter` : `selectedFeeds[${context.index}].feed.${nutrient}`;
  const codeByName = {
    cp: "MISSING_FEED_CP_ANALYSIS",
    de: "MISSING_FEED_DE_ANALYSIS",
    dm: "MISSING_FEED_DM_ANALYSIS"
  };
  const dmNotRequired = nutrient === "dm" && !context.requiresDm;
  if (dmNotRequired) {
    if (descriptor.status === "present") return;
    context.diagnostics.push(
      feedDiagnostic(
        codeByName[nutrient],
        descriptor.diagnostic?.message ?? `${nutrient.toUpperCase()} analysis is ${descriptor.status}; not required for the as-fed basis.`,
        { ...context, fieldPath }
      )
    );
    return;
  }
  if (descriptor.status === "missing") {
    context.diagnostics.push(
      feedDiagnostic(
        codeByName[nutrient],
        descriptor.diagnostic?.message ?? `${nutrient.toUpperCase()} analysis is missing.`,
        { ...context, fieldPath }
      )
    );
    context.markUnresolved();
    return;
  }
  if (descriptor.status === "invalid") {
    context.diagnostics.push(
      feedDiagnostic(
        "INVALID_FEED_NUTRIENT_ANALYSIS",
        descriptor.diagnostic?.message ?? `${nutrient.toUpperCase()} analysis is invalid.`,
        { ...context, fieldPath }
      )
    );
    context.markUnresolved();
    return;
  }
  if (descriptor.status === "ambiguous") {
    context.diagnostics.push(
      feedDiagnostic(
        "AMBIGUOUS_FEED_NUTRIENT_ANALYSIS",
        descriptor.diagnostic?.message ?? `${nutrient.toUpperCase()} analysis is ambiguous.`,
        { ...context, fieldPath }
      )
    );
    context.markUnresolved();
    return;
  }
  if (descriptor.status !== "present") {
    return;
  }
  if (typeof descriptor.unit !== "string" || descriptor.unit.trim() === "" || !isCompatibleFeedUnit(descriptor.unit, nutrient)) {
    context.diagnostics.push(
      feedDiagnostic(
        "UNKNOWN_FEED_NUTRIENT_UNIT",
        `Unsupported or missing nutrient unit "${String(descriptor.unit)}" for ${nutrient.toUpperCase()}.`,
        { ...context, fieldPath, value: descriptor.unit }
      )
    );
    context.markUnresolved();
    return;
  }
  if (descriptor.basis === void 0 || !SUPPORTED_BASES.has(descriptor.basis)) {
    context.diagnostics.push(
      feedDiagnostic(
        "UNSUPPORTED_FEED_MEASUREMENT_BASIS",
        `Missing or unsupported measurement basis for ${nutrient.toUpperCase()}.`,
        { ...context, fieldPath, value: descriptor.basis }
      )
    );
    context.markUnresolved();
    return;
  }
}
function assembleFormulationRequest(input) {
  const diagnostics = [];
  let unresolvedUpstream = false;
  const markUnresolved = () => {
    unresolvedUpstream = true;
  };
  const requiresDm = requiresDmForNormalization(input.settings);
  const rawIdentity = input.identity;
  if (rawIdentity === null || typeof rawIdentity !== "object") {
    diagnostics.push(
      fatalError("MISSING_REQUEST_ID", "Request identity is missing.", {
        fieldPath: "identity"
      })
    );
  } else {
    const identity = rawIdentity;
    if (identity.id === void 0 || identity.id === null) {
      diagnostics.push(
        fatalError("MISSING_REQUEST_ID", "Request id is missing.", {
          fieldPath: "identity.id"
        })
      );
    } else if (typeof identity.id !== "string") {
      diagnostics.push(
        fatalError("INVALID_REQUEST_ID", "Request id must be a string.", {
          fieldPath: "identity.id",
          source: { value: identity.id }
        })
      );
    } else if (identity.id.trim() === "") {
      diagnostics.push(
        fatalError("INVALID_REQUEST_ID", "Request id must not be blank.", {
          fieldPath: "identity.id",
          source: { value: identity.id }
        })
      );
    } else if (!/^[^\u0000-\u001f\u007f]*$/.test(identity.id)) {
      diagnostics.push(
        fatalError(
          "INVALID_REQUEST_ID",
          "Request id must not contain control characters.",
          { fieldPath: "identity.id", source: { value: identity.id } }
        )
      );
    } else {
    }
    if (identity.schemaVersion !== FORMULATION_REQUEST_SCHEMA_VERSION) {
      diagnostics.push(
        fatalError(
          "UNSUPPORTED_REQUEST_SCHEMA_VERSION",
          `Unsupported request schema version "${String(identity.schemaVersion)}"; expected "${FORMULATION_REQUEST_SCHEMA_VERSION}".`,
          {
            fieldPath: "identity.schemaVersion",
            source: { value: identity.schemaVersion }
          }
        )
      );
    }
    if (identity.correlationId !== void 0 && identity.correlationId !== null && (typeof identity.correlationId !== "string" || identity.correlationId.trim() === "")) {
      diagnostics.push(
        fatalError(
          "INVALID_REQUEST_ID",
          "correlationId must be a non-empty string when supplied.",
          {
            fieldPath: "identity.correlationId",
            source: { value: identity.correlationId }
          }
        )
      );
    }
  }
  const horse = input.horse;
  let horseSnapshot;
  if (horse === null || typeof horse !== "object") {
    diagnostics.push(
      fatalError(
        "MISSING_HORSE_SNAPSHOT",
        "Horse requirements result is missing.",
        {
          fieldPath: "horse"
        }
      )
    );
  } else {
    const horseResult = horse;
    horseSnapshot = horseResult.snapshot;
    if (horseSnapshot == null) {
      diagnostics.push(
        fatalError(
          "MISSING_HORSE_SNAPSHOT",
          `Horse requirements result state "${horseResult.state}" has no snapshot.`,
          {
            fieldPath: "horse.snapshot",
            animalId: horseResult.horse?.statusId,
            source: { field: "state", value: horseResult.state }
          }
        )
      );
    } else {
      const snapshotHorse = horseSnapshot.horse;
      if (snapshotHorse?.species !== "horse" || horseResult.horse?.species !== "horse") {
        diagnostics.push(
          fatalError(
            "UNSUPPORTED_SPECIES",
            "Only horse formulations are supported.",
            {
              fieldPath: "horse.snapshot.horse.species",
              animalId: snapshotHorse?.statusId
            }
          )
        );
      } else {
        if (horseResult.state !== "complete") {
          diagnostics.push(
            warningError(
              "INCOMPLETE_HORSE_SNAPSHOT",
              `Horse requirements adapter state is "${horseResult.state}"; the snapshot is incomplete and must not be treated as ready for formulation. Missing: ${describeMissingHorse(horseSnapshot)}.`,
              {
                fieldPath: "horse.state",
                animalId: snapshotHorse.statusId,
                source: { field: "state", value: horseResult.state }
              }
            )
          );
          markUnresolved();
        }
        if (isMissingRequirement(horseSnapshot.cp)) {
          diagnostics.push(
            warningError(
              "UNRESOLVED_CP_REQUIREMENT",
              "CP requirement is unresolved or missing in the Phase 03 snapshot.",
              {
                fieldPath: "horse.snapshot.cp",
                animalId: snapshotHorse.statusId
              }
            )
          );
          markUnresolved();
        }
        if (isMissingRequirement(horseSnapshot.de)) {
          diagnostics.push(
            warningError(
              "UNRESOLVED_DE_REQUIREMENT",
              "DE requirement is unresolved or missing in the Phase 03 snapshot.",
              {
                fieldPath: "horse.snapshot.de",
                animalId: snapshotHorse.statusId
              }
            )
          );
          markUnresolved();
        }
        if (isMissingRequirement(horseSnapshot.dfiLower)) {
          diagnostics.push(
            warningError(
              "UNRESOLVED_DFI_LOWER",
              "DFI lower bound is unresolved or missing in the Phase 03 snapshot.",
              {
                fieldPath: "horse.snapshot.dfiLower",
                animalId: snapshotHorse.statusId
              }
            )
          );
          markUnresolved();
        }
        if (isMissingRequirement(horseSnapshot.dfiUpper)) {
          diagnostics.push(
            warningError(
              "UNRESOLVED_DFI_UPPER",
              "DFI upper bound is unresolved or missing in the Phase 03 snapshot.",
              {
                fieldPath: "horse.snapshot.dfiUpper",
                animalId: snapshotHorse.statusId
              }
            )
          );
          markUnresolved();
        }
      }
    }
  }
  const selections = Array.isArray(input.selectedFeeds) ? input.selectedFeeds : [];
  const items = selections;
  if (items.length === 0) {
    diagnostics.push(
      fatalError("EMPTY_FEED_LIST", "No selected feeds were supplied.", {
        fieldPath: "selectedFeeds"
      })
    );
  }
  const itemIds = /* @__PURE__ */ new Map();
  const byScopedIdentity = /* @__PURE__ */ new Map();
  const byFeedId = /* @__PURE__ */ new Map();
  items.forEach((selection, index) => {
    const selectionValue = selection;
    if (selectionValue === null || typeof selectionValue !== "object" || typeof selectionValue.itemId !== "string") {
      diagnostics.push(
        fatalError(
          "INVALID_SELECTED_ITEM_ID",
          `Selected feed at index ${index} has no string itemId.`,
          {
            fieldPath: `selectedFeeds[${index}].itemId`
          }
        )
      );
      return;
    }
    const itemId = selectionValue.itemId;
    if (itemId.trim() === "") {
      diagnostics.push(
        fatalError(
          "INVALID_SELECTED_ITEM_ID",
          `Selected item id at index ${index} must not be blank.`,
          {
            fieldPath: `selectedFeeds[${index}].itemId`,
            source: { value: itemId }
          }
        )
      );
      return;
    }
    if (itemIds.has(itemId)) {
      diagnostics.push(
        fatalError(
          "DUPLICATE_SELECTED_ITEM_ID",
          `Duplicate selected item id "${itemId}" at indices ${itemIds.get(itemId)} and ${index}.`,
          {
            fieldPath: `selectedFeeds[${index}].itemId`,
            source: { value: itemId }
          }
        )
      );
    } else {
      itemIds.set(itemId, index);
    }
    const feed = selectionValue.feed;
    if (feed === null || typeof feed !== "object") {
      diagnostics.push(
        fatalError(
          "INVALID_SOURCE_FEED_IDENTITY",
          `Selected feed at index ${index} has no source record.`,
          {
            fieldPath: `selectedFeeds[${index}].feed`
          }
        )
      );
      return;
    }
    const identity = feed.identity;
    const identityValid = identity !== null && typeof identity === "object" && typeof identity.feedId === "string" && identity.feedId.trim() !== "" && typeof identity.sourceDataset === "string" && identity.sourceDataset.trim() !== "" && typeof identity.speciesScope === "string" && identity.speciesScope.trim() !== "";
    if (!identityValid) {
      diagnostics.push(
        fatalError(
          "INVALID_SOURCE_FEED_IDENTITY",
          `Selected feed at index ${index} has an invalid source feed identity.`,
          {
            fieldPath: `selectedFeeds[${index}].feed.identity`,
            source: { value: identity }
          }
        )
      );
      if (identity === null || typeof identity !== "object") return;
    }
    if (typeof identity.sourceRef !== "string" || identity.sourceRef.trim() === "") {
      diagnostics.push(
        fatalError(
          "MISSING_FEED_SOURCE_REFERENCE",
          `Selected feed "${identity.feedId}" has no source reference.`,
          {
            fieldPath: `selectedFeeds[${index}].feed.identity.sourceRef`,
            feedId: identity.feedId,
            source: {
              dataset: identity.sourceDataset,
              file: identity.sourceRef
            }
          }
        )
      );
    }
    const classification = feed.classification;
    if (classification === null || typeof classification !== "object" || classification.status === void 0) {
      diagnostics.push(
        feedDiagnostic(
          "UNRESOLVED_FEED_CLASSIFICATION",
          `Feed "${identity.feedId}" has no classification result.`,
          {
            feed,
            itemId,
            index,
            fieldPath: `selectedFeeds[${index}].feed.classification`,
            value: null
          }
        )
      );
      markUnresolved();
    } else if (classification.status !== "known") {
      diagnostics.push(
        feedDiagnostic(
          "UNRESOLVED_FEED_CLASSIFICATION",
          classification.diagnostics[0]?.message ?? `Feed "${identity.feedId}" has unresolved classification status "${classification.status}".`,
          {
            feed,
            itemId,
            index,
            fieldPath: `selectedFeeds[${index}].feed.classification`,
            value: classification.status
          }
        )
      );
      markUnresolved();
    }
    const checkDescriptor = (descriptor, nutrient) => {
      if (descriptor === null || typeof descriptor !== "object") {
        diagnostics.push(
          feedDiagnostic(
            "INVALID_FEED_NUTRIENT_ANALYSIS",
            `${nutrient.toUpperCase()} analysis descriptor is missing.`,
            {
              feed,
              itemId,
              index,
              fieldPath: `selectedFeeds[${index}].feed.${nutrient === "dm" ? "dryMatter" : nutrient}`,
              value: null
            }
          )
        );
        markUnresolved();
        return;
      }
      checkFeedDescriptor(descriptor, nutrient, {
        feed,
        itemId,
        index,
        diagnostics,
        markUnresolved,
        requiresDm
      });
    };
    checkDescriptor(feed.cp, "cp");
    checkDescriptor(feed.de, "de");
    checkDescriptor(feed.dryMatter, "dm");
    if (identityValid) {
      const scoped = getScopedFeedIdentity(feed);
      const scopedEntries = byScopedIdentity.get(scoped);
      if (scopedEntries) scopedEntries.push({ index, feed });
      else byScopedIdentity.set(scoped, [{ index, feed }]);
      const feedIdEntries = byFeedId.get(identity.feedId);
      if (feedIdEntries) feedIdEntries.push({ index, feed });
      else byFeedId.set(identity.feedId, [{ index, feed }]);
    }
  });
  for (const [scoped, entries] of byScopedIdentity) {
    if (entries.length < 2) continue;
    const first = entries[0].feed;
    const identical = entries.every(
      (entry) => entry.feed === first || feedFingerprint(entry.feed) === feedFingerprint(first)
    );
    const itemIdsText = entries.map((entry) => `selectedFeeds[${entry.index}]`).join(", ");
    if (identical) {
      diagnostics.push(
        warningError(
          "DUPLICATE_SOURCE_FEED_IDENTITY",
          `Source feed ${describeScopedFeedIdentity(first)} is selected more than once (${itemIdsText}); each selection has a distinct itemId and is preserved explicitly.`,
          {
            feedId: first.identity.feedId,
            fieldPath: `selectedFeeds[${entries[0].index}].feed.identity`,
            source: {
              dataset: first.identity.sourceDataset,
              file: first.identity.sourceRef,
              value: entries.map((entry) => entry.index)
            }
          }
        )
      );
    } else {
      diagnostics.push(
        fatalError(
          "CONFLICTING_SOURCE_FEED_IDENTITY",
          `Source feed ${describeScopedFeedIdentity(first)} is claimed by multiple distinct records (${itemIdsText}).`,
          {
            feedId: first.identity.feedId,
            fieldPath: `selectedFeeds[${entries[0].index}].feed.identity`,
            source: {
              dataset: first.identity.sourceDataset,
              file: first.identity.sourceRef,
              value: entries.map((entry) => entry.index)
            }
          }
        )
      );
    }
  }
  for (const [feedId, entries] of byFeedId) {
    const scoped = new Set(
      entries.map((entry) => getScopedFeedIdentity(entry.feed))
    );
    if (scoped.size < 2) continue;
    diagnostics.push(
      warningError(
        "FEED_ID_SHARED_ACROSS_NAMESPACES",
        `Feed id "${feedId}" appears in multiple source namespaces; they remain distinct scoped identities.`,
        {
          feedId,
          fieldPath: `selectedFeeds[${entries[0].index}].feed.identity`,
          source: {
            dataset: entries[0].feed.identity.sourceDataset,
            file: entries[0].feed.identity.sourceRef,
            value: [...scoped]
          }
        }
      )
    );
  }
  let settingsCopy;
  if (input.settings !== void 0 && input.settings !== null) {
    if (typeof input.settings !== "object") {
      diagnostics.push(
        fatalError(
          "UNSUPPORTED_FORMULATION_SETTING",
          "Formulation settings must be an object.",
          {
            fieldPath: "settings"
          }
        )
      );
    } else {
      const settings = input.settings;
      if (settings.quantityBasis !== void 0 && settings.quantityBasis !== "kgDMPerDay" && settings.quantityBasis !== "kgAsFedPerDay") {
        diagnostics.push(
          fatalError(
            "UNSUPPORTED_FORMULATION_SETTING",
            `Unsupported quantityBasis "${String(settings.quantityBasis)}".`,
            {
              fieldPath: "settings.quantityBasis",
              source: { value: settings.quantityBasis }
            }
          )
        );
      }
      if (settings.objectivePolicy !== void 0 && settings.objectivePolicy !== "feasibility" && settings.objectivePolicy !== "cost") {
        diagnostics.push(
          fatalError(
            "UNSUPPORTED_FORMULATION_SETTING",
            `Unsupported objectivePolicy "${String(settings.objectivePolicy)}".`,
            {
              fieldPath: "settings.objectivePolicy",
              source: { value: settings.objectivePolicy }
            }
          )
        );
      }
      settingsCopy = {
        ...settings.quantityBasis !== void 0 ? { quantityBasis: settings.quantityBasis } : {},
        ...settings.objectivePolicy !== void 0 ? { objectivePolicy: settings.objectivePolicy } : {}
      };
    }
  }
  if (diagnostics.some((diagnostic) => diagnostic.blocksProgression)) {
    return { ok: false, diagnostics };
  }
  const completeness = unresolvedUpstream ? "partial" : "complete";
  const request = deepFreeze({
    id: input.identity.id,
    schemaVersion: FORMULATION_REQUEST_SCHEMA_VERSION,
    ...input.identity.correlationId !== void 0 ? {
      correlationId: input.identity.correlationId
    } : {},
    horse: cloneImmutable(input.horse),
    selectedFeeds: items.map(
      (selection) => deepFreeze({
        itemId: selection.itemId,
        feed: cloneImmutable(selection.feed)
      })
    ),
    ...settingsCopy !== void 0 ? { settings: deepFreeze(settingsCopy) } : {},
    completeness,
    diagnostics: diagnostics.filter(
      (diagnostic) => !diagnostic.blocksProgression
    )
  });
  return { ok: true, request };
}
function describeMissingHorse(snapshot) {
  const missing = [];
  if (isMissingRequirement(snapshot.cp)) missing.push("CP");
  if (isMissingRequirement(snapshot.de)) missing.push("DE");
  if (isMissingRequirement(snapshot.dfiLower)) missing.push("DFI lower");
  if (isMissingRequirement(snapshot.dfiUpper)) missing.push("DFI upper");
  return missing.length > 0 ? missing.join(", ") : "none reported by the snapshot state";
}

// calc/formulation/validation/types.ts
var FORMULATION_VALIDATOR_VERSION = "1.0";

// calc/formulation/validation/diagnostics.ts
var SEVERITY_RANK = /* @__PURE__ */ new Map([
  ["fatal", 0],
  ["error", 1],
  ["warning", 2]
]);
function rank(severity) {
  return SEVERITY_RANK.get(severity);
}
var BLOCKING_CODES = /* @__PURE__ */ new Set([
  "INCONSISTENT_REQUEST_COMPLETENESS",
  "INCONSISTENT_HORSE_REFERENCE",
  "INCONSISTENT_REQUIREMENT_OBSERVATION",
  "INVALID_FEED_DM_VALUE",
  "INCOMPATIBLE_UNIT_CONVERSION",
  "MISSING_HORSE_SNAPSHOT",
  "INCOMPLETE_HORSE_SNAPSHOT",
  "UNRESOLVED_CP_REQUIREMENT",
  "UNRESOLVED_DE_REQUIREMENT",
  "UNRESOLVED_DFI_LOWER",
  "UNRESOLVED_DFI_UPPER",
  "UNRESOLVED_FEED_CLASSIFICATION",
  "MISSING_FEED_CP_ANALYSIS",
  "MISSING_FEED_DE_ANALYSIS",
  "INVALID_FEED_NUTRIENT_ANALYSIS",
  "AMBIGUOUS_FEED_NUTRIENT_ANALYSIS",
  "UNKNOWN_FEED_NUTRIENT_UNIT",
  "UNSUPPORTED_FEED_MEASUREMENT_BASIS",
  "FEED_INPUT_MUTATED",
  // Phase 10 — CP/DE nutrient constraints
  "UNSUPPORTED_REQUIREMENT_SEMANTICS",
  "UNKNOWN_REQUIREMENT_SEMANTICS",
  "UNRESOLVED_REQUIREMENT_TIME_BASIS",
  "UNRESOLVED_MEASUREMENT_BASIS",
  "MISSING_COEFFICIENT_SET",
  "MISSING_VARIABLE_SET",
  "MISSING_NUTRIENT_COEFFICIENT",
  "UNKNOWN_NUTRIENT_ID",
  "UNKNOWN_COEFFICIENT_ITEM_ID",
  "MISSING_COEFFICIENT_VARIABLE_ASSOCIATION",
  "INCONSISTENT_SELECTED_ITEM_IDENTITY",
  "UNSUPPORTED_VARIABLE_QUANTITY",
  // Phase 11 — solver-independent model assembly
  "INVALID_MODEL_INPUT",
  "MISSING_DFI_CONSTRAINT",
  "MISSING_CP_CONSTRAINT",
  "MISSING_DE_CONSTRAINT",
  "DUPLICATE_MODEL_ID",
  "UNKNOWN_MODEL_VARIABLE",
  "MISSING_OBJECTIVE_POLICY",
  "OBJECTIVE_POLICY_UNRESOLVED",
  "UNSUPPORTED_OBJECTIVE_TYPE",
  "UNSUPPORTED_OBJECTIVE_DIRECTION",
  "MISSING_OBJECTIVE_COEFFICIENT",
  "NON_FINITE_OBJECTIVE_COEFFICIENT",
  "INCOMPATIBLE_OBJECTIVE_CURRENCY",
  "INCOMPATIBLE_OBJECTIVE_QUANTITY_BASIS",
  "MISSING_PRICE_CONVERSION",
  "MISSING_COST_CONTRACT",
  "INVALID_MODEL_BOUNDS",
  "INCONSISTENT_MODEL_IDENTITY",
  "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
  // Phase 12 — solver-independent pre-solve validation
  "MODEL_INFEASIBLE_PROVEN",
  // Phase 13 — HiGHS solver adapter and result contract
  "SOLVER_INVALID_OPTIONS",
  "SOLVER_GATE_NOT_READY",
  "SOLVER_TRANSLATION_FAILED",
  "SOLVER_BACKEND_UNAVAILABLE",
  "SOLVER_RESULT_MALFORMED",
  "SOLVER_VERIFICATION_FAILED",
  "SOLVER_STATUS_UNSUPPORTED",
  // Phase 14 — solver-independent result reconstruction and numerical verification
  "MODEL_IDENTITY_UNAVAILABLE",
  "RECONSTRUCTION_CONSTRAINT_VIOLATION",
  "RECONSTRUCTION_OBJECTIVE_MISMATCH",
  "RECONSTRUCTION_POLICY_VIOLATION",
  "RECONSTRUCTION_NUMERICAL_POLICY_UNAVAILABLE",
  "RECONSTRUCTION_NUMERICAL_VERIFICATION_FAILED",
  "RECONSTRUCTION_RESULT_UNAVAILABLE"
]);
function entryKey(entry) {
  return [
    entry.code,
    entry.modelId ?? "",
    entry.variableId ?? "",
    entry.constraintId ?? "",
    entry.objectiveId ?? "",
    entry.feedId ?? "",
    entry.animalId ?? "",
    entry.fieldPath ?? ""
  ].join("\0");
}
function normalizeEntry(entry) {
  const blocking = BLOCKING_CODES.has(entry.code);
  const severity = entry.severity === "fatal" ? "fatal" : blocking || entry.severity === "error" ? "error" : "warning";
  return {
    ...entry,
    severity,
    blocksProgression: blocking || severity === "fatal" || severity === "error"
  };
}
function mergeDiagnostic(entries, entry) {
  const normalized = normalizeEntry(entry);
  const key = entryKey(normalized);
  const existingIndex = entries.findIndex(
    (existing2) => entryKey(existing2) === key
  );
  if (existingIndex === -1) {
    entries.push(normalized);
    return;
  }
  const existing = entries[existingIndex];
  if (rank(normalized.severity) < rank(existing.severity)) {
    existing.severity = normalized.severity;
  }
  if (normalized.blocksProgression) {
    existing.blocksProgression = true;
  }
}
function collectDiagnostics(...batches) {
  const merged = [];
  for (const batch of batches) {
    for (const entry of batch) {
      mergeDiagnostic(merged, entry);
    }
  }
  return merged.slice().sort((a, b) => {
    const ra = rank(a.severity);
    const rb = rank(b.severity);
    if (ra !== rb) return ra - rb;
    if (a.code !== b.code) return a.code < b.code ? -1 : 1;
    const fa = a.feedId ?? "";
    const fb = b.feedId ?? "";
    if (fa !== fb) return fa < fb ? -1 : 1;
    const aa = a.animalId ?? "";
    const ba = b.animalId ?? "";
    if (aa !== ba) return aa < ba ? -1 : 1;
    const pa = a.fieldPath ?? "";
    const pb = b.fieldPath ?? "";
    if (pa !== pb) return pa < pb ? -1 : 1;
    return a.message < b.message ? -1 : 1;
  });
}
function structuralError(code, message, options) {
  return fatalError(code, message, {
    feedId: options?.feedId,
    animalId: options?.animalId,
    fieldPath: options?.fieldPath,
    source: options?.source
  });
}

// calc/formulation/validation/units.ts
import {
  defaultUnitRegistry as defaultUnitRegistry2,
  parseUnit as parseUnit4,
  unitsCompatible as unitsCompatible2
} from "@vetwo/units";
import { defaultBasisRegistry } from "@vetwo/nutrition-units";
var EXPECTED_SOURCE_UNIT = /* @__PURE__ */ new Map([
  ["cp", FEED_UNITS.cp],
  ["de", FEED_UNITS.de],
  ["dm", FEED_UNITS.dm]
]);
function parseCanonical(unit) {
  try {
    return parseUnit4(unit, defaultUnitRegistry2);
  } catch {
    return null;
  }
}
var PARSED_EXPECTED = new Map(
  Array.from(EXPECTED_SOURCE_UNIT.entries()).map(([nutrient, unit]) => [
    nutrient,
    parseCanonical(unit)
  ])
);
function validateFeedNumericValue(descriptor, nutrient, options) {
  const { value } = descriptor;
  if (typeof value !== "number" || !Number.isFinite(value)) {
    const code = nutrient === "dm" ? "INVALID_FEED_DM_VALUE" : "INVALID_FEED_NUTRIENT_ANALYSIS";
    return fatalError(
      code,
      `${nutrient.toUpperCase()} analysis value must be a finite number, received ${JSON.stringify(value)}.`,
      {
        feedId: options.feedId,
        fieldPath: options.fieldPath,
        source: { field: options.fieldPath, value }
      }
    );
  }
  if (value < 0) {
    const code = nutrient === "dm" ? "INVALID_FEED_DM_VALUE" : "NEGATIVE_QUANTITY_OR_ANALYSIS";
    return fatalError(
      code,
      `${nutrient.toUpperCase()} analysis value must be non-negative, received ${value}.`,
      {
        feedId: options.feedId,
        fieldPath: options.fieldPath,
        source: { field: options.fieldPath, value }
      }
    );
  }
  if (nutrient === "dm" && value > 100) {
    return fatalError(
      "INVALID_FEED_DM_VALUE",
      `Dry matter value must be 0..100 percent, received ${value}.`,
      {
        feedId: options.feedId,
        fieldPath: options.fieldPath,
        source: { field: options.fieldPath, value }
      }
    );
  }
  return void 0;
}
function validateFeedUnit(descriptor, nutrient, options) {
  const unit = descriptor.unit;
  if (typeof unit !== "string" || unit.trim() === "") {
    return fatalError(
      "UNKNOWN_FEED_NUTRIENT_UNIT",
      `${nutrient.toUpperCase()} analysis unit is missing or empty.`,
      {
        feedId: options.feedId,
        fieldPath: options.fieldPath,
        source: { field: options.fieldPath, value: unit }
      }
    );
  }
  const parsed = parseCanonical(unit);
  if (parsed === null) {
    return fatalError(
      "UNKNOWN_FEED_NUTRIENT_UNIT",
      `${nutrient.toUpperCase()} analysis unit "${unit}" could not be parsed.`,
      {
        feedId: options.feedId,
        fieldPath: options.fieldPath,
        source: { field: options.fieldPath, value: unit }
      }
    );
  }
  const expected = PARSED_EXPECTED.get(nutrient);
  if (expected === null || expected === void 0) {
    return fatalError(
      "INCOMPATIBLE_UNIT_CONVERSION",
      `Canonical source unit for ${nutrient.toUpperCase()} is not parseable; cannot validate "${unit}".`,
      {
        feedId: options.feedId,
        fieldPath: options.fieldPath,
        source: { field: options.fieldPath, value: unit }
      }
    );
  }
  if (!unitsCompatible2(parsed, expected)) {
    return fatalError(
      "INCOMPATIBLE_UNIT_CONVERSION",
      `${nutrient.toUpperCase()} analysis unit "${unit}" is not compatible with the canonical source unit "${EXPECTED_SOURCE_UNIT.get(nutrient)}".`,
      {
        feedId: options.feedId,
        fieldPath: options.fieldPath,
        source: { field: options.fieldPath, value: unit }
      }
    );
  }
  return void 0;
}
function validateFeedBasis(descriptor, nutrient, options) {
  const basis = descriptor.basis;
  if (basis === void 0 || !defaultBasisRegistry.has(basis)) {
    return fatalError(
      "UNSUPPORTED_FEED_MEASUREMENT_BASIS",
      `${nutrient.toUpperCase()} analysis measurement basis is missing or unsupported: ${JSON.stringify(basis)}.`,
      {
        feedId: options.feedId,
        fieldPath: options.fieldPath,
        source: { field: options.fieldPath, value: basis }
      }
    );
  }
  return void 0;
}

// calc/formulation/validation/checks.ts
var REQUIRED_SEMANTICS = /* @__PURE__ */ new Set(["minimum", "maximum", "range", "target"]);
function isMissingRequirement2(value) {
  return isPlainObject4(value) && value.kind === "missing";
}
function isPresentRequirement(value) {
  return isPlainObject4(value) && typeof value.semantics === "string";
}
function isPlainObject4(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value) && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
}
function descriptorFieldPath(index, nutrient) {
  const key = nutrient === "dm" ? "dryMatter" : nutrient;
  return `selectedFeeds[${index}].feed.${key}`;
}
function checkRequestStructure(request) {
  const entries = [];
  if (!isPlainObject4(request)) {
    entries.push(
      structuralError(
        "INVALID_REQUEST_STRUCTURE",
        "Formulation request must be a plain object.",
        { fieldPath: "" }
      )
    );
    return entries;
  }
  const req = request;
  const selectedFeeds = req.selectedFeeds;
  if (!Array.isArray(selectedFeeds)) {
    entries.push(
      structuralError(
        "INVALID_REQUEST_STRUCTURE",
        "selectedFeeds must be an array.",
        { fieldPath: "selectedFeeds" }
      )
    );
  }
  const horse = req.horse;
  if (!isPlainObject4(horse)) {
    entries.push(
      structuralError("INVALID_REQUEST_STRUCTURE", "horse must be an object.", {
        fieldPath: "horse"
      })
    );
  }
  const settings = req.settings;
  if (settings !== void 0 && settings !== null && !isPlainObject4(settings)) {
    entries.push(
      structuralError(
        "INVALID_REQUEST_STRUCTURE",
        "settings must be an object when supplied.",
        { fieldPath: "settings" }
      )
    );
  }
  const diagnostics = req.diagnostics;
  if (diagnostics !== void 0 && diagnostics !== null && !Array.isArray(diagnostics)) {
    entries.push(
      structuralError(
        "INVALID_REQUEST_STRUCTURE",
        "diagnostics must be an array when supplied.",
        { fieldPath: "diagnostics" }
      )
    );
  }
  const completeness = req.completeness;
  if (completeness !== void 0 && completeness !== null && completeness !== "complete" && completeness !== "partial") {
    entries.push(
      structuralError(
        "INVALID_REQUEST_STRUCTURE",
        'completeness must be "complete" or "partial" when supplied.',
        { fieldPath: "completeness" }
      )
    );
  }
  return entries;
}
function checkRequestIdentity(request) {
  const entries = [];
  const id = request.id;
  if (typeof id !== "string") {
    entries.push(
      fatalError("INVALID_REQUEST_ID", "Request id must be a string.", {
        fieldPath: "identity.id",
        source: { value: id }
      })
    );
  } else if (id.trim() === "") {
    entries.push(
      fatalError("INVALID_REQUEST_ID", "Request id must not be blank.", {
        fieldPath: "identity.id",
        source: { value: id }
      })
    );
  } else if (!/^[^\u0000-\u001f\u007f]*$/.test(id)) {
    entries.push(
      fatalError(
        "INVALID_REQUEST_ID",
        "Request id must not contain control characters.",
        { fieldPath: "identity.id", source: { value: id } }
      )
    );
  }
  if (request.schemaVersion !== "1.0") {
    entries.push(
      fatalError(
        "UNSUPPORTED_REQUEST_SCHEMA_VERSION",
        `Unsupported request schema version "${String(request.schemaVersion)}"; expected "1.0".`,
        {
          fieldPath: "identity.schemaVersion",
          source: { value: request.schemaVersion }
        }
      )
    );
  }
  const correlationId = request.correlationId;
  if (correlationId !== void 0 && correlationId !== null && (typeof correlationId !== "string" || correlationId.trim() === "")) {
    entries.push(
      fatalError(
        "INVALID_REQUEST_ID",
        "correlationId must be a non-empty string when supplied.",
        {
          fieldPath: "identity.correlationId",
          source: { value: correlationId }
        }
      )
    );
  }
  return entries;
}
function requirementIsValid(req, nutrient, context) {
  if (typeof req.value !== "number" || !Number.isFinite(req.value) || req.value < 0) {
    return fatalError(
      "INVALID_FEED_NUTRIENT_ANALYSIS",
      `${nutrient.toUpperCase()} requirement value must be a finite non-negative number, received ${JSON.stringify(req.value)}.`,
      {
        feedId: context.feedId,
        animalId: context.animalId,
        fieldPath: context.fieldPath,
        source: { field: context.fieldPath, value: req.value }
      }
    );
  }
  if (!REQUIRED_SEMANTICS.has(req.semantics)) {
    return fatalError(
      "AMBIGUOUS_REQUIREMENT_SEMANTICS",
      `${nutrient.toUpperCase()} requirement semantics "${String(req.semantics)}" is not a recognized semantics.`,
      {
        feedId: context.feedId,
        animalId: context.animalId,
        fieldPath: `${context.fieldPath}.semantics`,
        source: {
          field: `${context.fieldPath}.semantics`,
          value: req.semantics
        }
      }
    );
  }
  if (typeof req.unit !== "string" || req.unit.trim() === "") {
    return fatalError(
      "UNKNOWN_FEED_NUTRIENT_UNIT",
      `${nutrient.toUpperCase()} requirement unit is missing or empty.`,
      {
        feedId: context.feedId,
        animalId: context.animalId,
        fieldPath: `${context.fieldPath}.unit`,
        source: { field: `${context.fieldPath}.unit`, value: req.unit }
      }
    );
  }
  return void 0;
}
function checkHorse(request) {
  const entries = [];
  const horse = request.horse;
  if (!isPlainObject4(horse)) {
    entries.push(
      fatalError(
        "MISSING_HORSE_SNAPSHOT",
        "Horse requirements result is missing.",
        { fieldPath: "horse" }
      )
    );
    return entries;
  }
  const ref = horse.horse;
  const snapshot = horse.snapshot;
  if (!isPlainObject4(ref)) {
    entries.push(
      fatalError(
        "INCONSISTENT_HORSE_REFERENCE",
        "Horse reference is missing or not an object.",
        { fieldPath: "horse.horse" }
      )
    );
  } else {
    if (typeof ref.species !== "string" || ref.species !== "horse") {
      entries.push(
        fatalError(
          "INCONSISTENT_HORSE_REFERENCE",
          `Horse reference species must be "horse", received ${JSON.stringify(ref.species)}.`,
          {
            animalId: ref.statusId,
            fieldPath: "horse.horse.species",
            source: { field: "horse.horse.species", value: ref.species }
          }
        )
      );
    }
    if (typeof ref.statusId !== "string" || ref.statusId.trim() === "") {
      entries.push(
        fatalError(
          "INCONSISTENT_HORSE_REFERENCE",
          "Horse reference statusId must be a non-empty string.",
          {
            animalId: ref.statusId,
            fieldPath: "horse.horse.statusId",
            source: { field: "horse.horse.statusId", value: ref.statusId }
          }
        )
      );
    }
    if (typeof ref.weightKg !== "number" || !Number.isFinite(ref.weightKg) || ref.weightKg <= 0) {
      entries.push(
        fatalError(
          "INVALID_REQUIREMENT_VALUE",
          `Horse reference weightKg must be a finite positive number, received ${JSON.stringify(ref.weightKg)}.`,
          {
            animalId: ref.statusId,
            fieldPath: "horse.horse.weightKg",
            source: { field: "horse.horse.weightKg", value: ref.weightKg }
          }
        )
      );
    }
  }
  if (snapshot == null || !isPlainObject4(snapshot)) {
    entries.push(
      fatalError(
        "MISSING_HORSE_SNAPSHOT",
        "Horse requirement snapshot is missing.",
        { fieldPath: "horse.snapshot" }
      )
    );
    return entries;
  }
  const snap = snapshot;
  const snapHorse = snap.horse;
  if (isPlainObject4(ref) && isPlainObject4(snapHorse) && (ref.statusId !== snapHorse.statusId || ref.weightKg !== snapHorse.weightKg || ref.species !== snapHorse.species)) {
    entries.push(
      fatalError(
        "INCONSISTENT_HORSE_REFERENCE",
        "Horse snapshot reference does not match the adapter horse reference.",
        {
          animalId: ref.statusId,
          fieldPath: "horse.snapshot.horse",
          source: {
            field: "horse.snapshot.horse",
            value: { adapter: ref, snapshot: snapHorse }
          }
        }
      )
    );
  }
  if (horse.state !== "complete") {
    entries.push(
      fatalError(
        "INCOMPLETE_HORSE_SNAPSHOT",
        `Horse adapter state is "${horse.state}"; all CP, DE, and DFI requirements must be resolved for formulation readiness.`,
        {
          animalId: isPlainObject4(ref) && typeof ref.statusId === "string" ? ref.statusId : void 0,
          fieldPath: "horse.state",
          source: { field: "horse.state", value: horse.state }
        }
      )
    );
  }
  for (const nutrient of ["cp", "de"]) {
    const req = snap[nutrient];
    const fieldPath = `horse.snapshot.${nutrient}`;
    const code = nutrient === "cp" ? "UNRESOLVED_CP_REQUIREMENT" : "UNRESOLVED_DE_REQUIREMENT";
    if (isMissingRequirement2(req)) {
      entries.push(
        fatalError(
          code,
          `${nutrient.toUpperCase()} requirement is unresolved in the snapshot.`,
          { fieldPath, source: { field: fieldPath, value: req } }
        )
      );
      continue;
    }
    if (isPresentRequirement(req)) {
      const invalid2 = requirementIsValid(req, nutrient, {
        fieldPath,
        source: { field: fieldPath, value: req }
      });
      if (invalid2) entries.push(invalid2);
    }
  }
  const dfiLower = snap.dfiLower;
  const dfiUpper = snap.dfiUpper;
  const lowerField = "horse.snapshot.dfiLower";
  const upperField = "horse.snapshot.dfiUpper";
  if (isMissingRequirement2(dfiLower)) {
    entries.push(
      fatalError(
        "UNRESOLVED_DFI_LOWER",
        "DFI lower bound is unresolved in the snapshot.",
        {
          fieldPath: lowerField,
          source: { field: lowerField, value: dfiLower }
        }
      )
    );
  } else if (isPresentRequirement(dfiLower)) {
    const invalid2 = requirementIsValid(dfiLower, "de", {
      fieldPath: lowerField,
      source: { field: lowerField, value: dfiLower }
    });
    if (invalid2) entries.push(invalid2);
    if (dfiLower.semantics !== "minimum") {
      entries.push(
        fatalError(
          "INCONSISTENT_REQUIREMENT_OBSERVATION",
          'DFI lower bound semantics must be "minimum".',
          { fieldPath: `${lowerField}.semantics` }
        )
      );
    }
  }
  if (isMissingRequirement2(dfiUpper)) {
    entries.push(
      fatalError(
        "UNRESOLVED_DFI_UPPER",
        "DFI upper bound is unresolved in the snapshot.",
        {
          fieldPath: upperField,
          source: { field: upperField, value: dfiUpper }
        }
      )
    );
  } else if (isPresentRequirement(dfiUpper)) {
    const invalid2 = requirementIsValid(dfiUpper, "de", {
      fieldPath: upperField,
      source: { field: upperField, value: dfiUpper }
    });
    if (invalid2) entries.push(invalid2);
    if (dfiUpper.semantics !== "maximum") {
      entries.push(
        fatalError(
          "INCONSISTENT_REQUIREMENT_OBSERVATION",
          'DFI upper bound semantics must be "maximum".',
          { fieldPath: `${upperField}.semantics` }
        )
      );
    }
  }
  if (isPresentRequirement(dfiLower) && isPresentRequirement(dfiUpper)) {
    if (dfiLower.value > dfiUpper.value) {
      entries.push(
        fatalError(
          "DFI_LOWER_GT_UPPER",
          `DFI lower bound ${dfiLower.value} exceeds upper bound ${dfiUpper.value}.`,
          {
            fieldPath: "horse.snapshot.dfi",
            source: {
              field: "horse.snapshot.dfi",
              value: { lower: dfiLower.value, upper: dfiUpper.value }
            }
          }
        )
      );
    }
  }
  return entries;
}
function checkObservations(request) {
  const entries = [];
  const horse = request.horse;
  if (!isPlainObject4(horse) || !isPlainObject4(horse.snapshot)) {
    return entries;
  }
  const ref = horse.horse;
  const snapshot = horse.snapshot;
  const observations = horse.observations;
  const stateComplete = horse.state === "complete";
  const snap = snapshot;
  if (!isPlainObject4(observations)) {
    return entries;
  }
  const refStatusId = isPlainObject4(ref) && typeof ref.statusId === "string" ? ref.statusId : void 0;
  const refWeightKg = isPlainObject4(ref) && typeof ref.weightKg === "number" ? ref.weightKg : void 0;
  for (const nutrient of ["cp", "de"]) {
    const obs = observations[nutrient];
    const snapReq = snap[nutrient];
    const fieldPath = `horse.observations.${nutrient}`;
    if (isPlainObject4(obs)) {
      const obsValue = obs.value;
      const obsUnit = obs.unit;
      const obsSemantics = obs.semantics;
      const obsTimeBasis = obs.timeBasis;
      if (isMissingRequirement2(snapReq)) {
        entries.push(
          fatalError(
            "INCONSISTENT_REQUIREMENT_OBSERVATION",
            `${nutrient.toUpperCase()} observation exists but the snapshot requirement is missing.`,
            {
              fieldPath,
              source: { field: fieldPath, value: obs }
            }
          )
        );
        continue;
      }
      if (isPresentRequirement(snapReq)) {
        if (obsValue !== snapReq.value) {
          entries.push(
            fatalError(
              "INCONSISTENT_REQUIREMENT_OBSERVATION",
              `${nutrient.toUpperCase()} observation value ${JSON.stringify(obsValue)} does not match snapshot value ${snapReq.value}.`,
              { fieldPath: `${fieldPath}.value` }
            )
          );
        }
        if (obsUnit !== snapReq.unit) {
          entries.push(
            fatalError(
              "INCONSISTENT_REQUIREMENT_OBSERVATION",
              `${nutrient.toUpperCase()} observation unit "${String(obsUnit)}" does not match snapshot unit "${snapReq.unit}".`,
              { fieldPath: `${fieldPath}.unit` }
            )
          );
        }
        if (obsSemantics !== snapReq.semantics) {
          entries.push(
            fatalError(
              "INCONSISTENT_REQUIREMENT_OBSERVATION",
              `${nutrient.toUpperCase()} observation semantics "${String(obsSemantics)}" does not match snapshot semantics "${snapReq.semantics}".`,
              { fieldPath: `${fieldPath}.semantics` }
            )
          );
        }
        if (obsTimeBasis !== "dailyTotal") {
          entries.push(
            fatalError(
              "INCONSISTENT_REQUIREMENT_OBSERVATION",
              `${nutrient.toUpperCase()} observation timeBasis must be "dailyTotal", received ${JSON.stringify(obsTimeBasis)}.`,
              { fieldPath: `${fieldPath}.timeBasis` }
            )
          );
        }
      }
    } else if (stateComplete && isPresentRequirement(snapReq)) {
      entries.push(
        warningError(
          "MISSING_REQUIREMENT_OBSERVATIONS",
          `${nutrient.toUpperCase()} requirement observation is missing although the horse state is complete.`,
          {
            fieldPath,
            source: { field: fieldPath }
          }
        )
      );
    }
  }
  const obsDfi = observations["dfi"];
  const snapLower = snap.dfiLower;
  const snapUpper = snap.dfiUpper;
  if (isPlainObject4(obsDfi)) {
    const obsLower = obsDfi.dailyFeedIntake.lowEnd;
    const obsUpper = obsDfi.dailyFeedIntake.highEnd;
    const obsStatusId = obsDfi.statusId;
    const obsWeightKg = obsDfi.weightKg;
    const obsBasis = obsDfi.basis;
    if (isMissingRequirement2(snapLower) || isMissingRequirement2(snapUpper)) {
      entries.push(
        fatalError(
          "INCONSISTENT_REQUIREMENT_OBSERVATION",
          "DFI observation exists but the snapshot DFI bounds are missing.",
          {
            fieldPath: "horse.observations.dfi",
            source: { field: "horse.observations.dfi", value: obsDfi }
          }
        )
      );
    } else if (isPresentRequirement(snapLower) && isPresentRequirement(snapUpper)) {
      if (obsLower !== snapLower.value) {
        entries.push(
          fatalError(
            "INCONSISTENT_REQUIREMENT_OBSERVATION",
            `DFI observation lower bound ${JSON.stringify(obsLower)} does not match snapshot ${snapLower.value}.`,
            {
              fieldPath: "horse.observations.dfi.dailyFeedIntake.lowEnd"
            }
          )
        );
      }
      if (obsUpper !== snapUpper.value) {
        entries.push(
          fatalError(
            "INCONSISTENT_REQUIREMENT_OBSERVATION",
            `DFI observation upper bound ${JSON.stringify(obsUpper)} does not match snapshot ${snapUpper.value}.`,
            {
              fieldPath: "horse.observations.dfi.dailyFeedIntake.highEnd"
            }
          )
        );
      }
      if (refStatusId !== void 0 && obsStatusId !== refStatusId) {
        entries.push(
          fatalError(
            "INCONSISTENT_REQUIREMENT_OBSERVATION",
            `DFI observation statusId "${String(obsStatusId)}" does not match horse reference "${refStatusId}".`,
            {
              fieldPath: "horse.observations.dfi.statusId"
            }
          )
        );
      }
      if (refWeightKg !== void 0 && obsWeightKg !== refWeightKg) {
        entries.push(
          fatalError(
            "INCONSISTENT_REQUIREMENT_OBSERVATION",
            `DFI observation weightKg ${JSON.stringify(obsWeightKg)} does not match horse reference ${refWeightKg}.`,
            {
              fieldPath: "horse.observations.dfi.weightKg"
            }
          )
        );
      }
      if (obsBasis !== "asFed") {
        entries.push(
          fatalError(
            "INCONSISTENT_REQUIREMENT_OBSERVATION",
            `DFI observation basis must be "asFed", received ${JSON.stringify(obsBasis)}.`,
            {
              fieldPath: "horse.observations.dfi.basis"
            }
          )
        );
      }
      if (typeof obsLower === "number" && typeof obsUpper === "number" && Number.isFinite(obsLower) && Number.isFinite(obsUpper)) {
        if (obsLower < 0 || obsUpper < 0) {
          entries.push(
            fatalError(
              "NEGATIVE_QUANTITY_OR_ANALYSIS",
              `DFI observation bounds must be non-negative, received lower=${obsLower}, upper=${obsUpper}.`,
              { fieldPath: "horse.observations.dfi" }
            )
          );
        }
        if (obsLower > obsUpper) {
          entries.push(
            fatalError(
              "DFI_LOWER_GT_UPPER",
              `DFI observation lower bound ${obsLower} exceeds upper bound ${obsUpper}.`,
              { fieldPath: "horse.observations.dfi" }
            )
          );
        }
      }
    }
  } else if (stateComplete && (isPresentRequirement(snapLower) || isPresentRequirement(snapUpper))) {
    entries.push(
      warningError(
        "MISSING_REQUIREMENT_OBSERVATIONS",
        "DFI observation is missing although the horse state is complete.",
        {
          fieldPath: "horse.observations.dfi",
          source: { field: "horse.observations.dfi" }
        }
      )
    );
  }
  return entries;
}
function checkFeedDescriptor2(descriptor, nutrient, context) {
  const { feed, itemId, index, diagnostics } = context;
  const fieldPath = descriptorFieldPath(index, nutrient);
  const feedId = feed.identity.feedId;
  const dmNotRequired = nutrient === "dm" && !context.requiresDm;
  if (dmNotRequired) {
    if (descriptor == null || !isPlainObject4(descriptor) || descriptor.status !== "present") {
      diagnostics.push(
        warningError(
          "MISSING_FEED_DM_ANALYSIS",
          "Dry matter analysis is missing or not required for the as-fed basis.",
          {
            feedId,
            fieldPath,
            source: {
              field: fieldPath,
              value: descriptor == null ? null : descriptor.status,
              dataset: isPlainObject4(descriptor) ? descriptor.source : void 0
            }
          }
        )
      );
    }
    return;
  }
  if (descriptor == null || !isPlainObject4(descriptor)) {
    diagnostics.push(
      fatalError(
        "INVALID_FEED_NUTRIENT_ANALYSIS",
        `${nutrient.toUpperCase()} analysis descriptor is missing.`,
        {
          feedId,
          fieldPath,
          source: { field: fieldPath, value: null }
        }
      )
    );
    return;
  }
  const status = descriptor.status;
  const diagnostic = descriptor.diagnostic;
  const defaultMessage = `${nutrient.toUpperCase()} analysis is ${status}.`;
  if (status === "missing") {
    diagnostics.push(
      fatalError(
        `MISSING_FEED_${nutrient.toUpperCase()}_ANALYSIS`,
        diagnostic?.message ?? defaultMessage,
        {
          feedId,
          fieldPath,
          source: {
            field: fieldPath,
            value: diagnostic?.code ?? null,
            dataset: descriptor.source
          }
        }
      )
    );
    return;
  }
  if (status === "invalid") {
    const code = nutrient === "dm" ? "INVALID_FEED_DM_VALUE" : "INVALID_FEED_NUTRIENT_ANALYSIS";
    diagnostics.push(
      fatalError(code, diagnostic?.message ?? defaultMessage, {
        feedId,
        fieldPath,
        source: {
          field: fieldPath,
          value: descriptor.value ?? null,
          dataset: descriptor.source
        }
      })
    );
    return;
  }
  if (status === "ambiguous") {
    diagnostics.push(
      fatalError(
        "AMBIGUOUS_FEED_NUTRIENT_ANALYSIS",
        diagnostic?.message ?? defaultMessage,
        {
          feedId,
          fieldPath,
          source: { field: fieldPath, value: descriptor.value ?? null }
        }
      )
    );
    return;
  }
  if (status !== "present") {
    return;
  }
  const numeric = validateFeedNumericValue(descriptor, nutrient, {
    feedId,
    fieldPath
  });
  if (numeric) diagnostics.push(numeric);
  const unit = validateFeedUnit(descriptor, nutrient, {
    feedId,
    fieldPath
  });
  if (unit) diagnostics.push(unit);
  const basis = validateFeedBasis(descriptor, nutrient, {
    feedId,
    fieldPath
  });
  if (basis) diagnostics.push(basis);
  if (typeof descriptor.source !== "string" || descriptor.source.trim() === "") {
    diagnostics.push(
      structuralError(
        "INVALID_REQUEST_STRUCTURE",
        `${nutrient.toUpperCase()} analysis source provenance is missing.`,
        { feedId, fieldPath }
      )
    );
  }
  if (typeof descriptor.fieldPath !== "string" || descriptor.fieldPath.trim() === "") {
    diagnostics.push(
      structuralError(
        "INVALID_REQUEST_STRUCTURE",
        `${nutrient.toUpperCase()} analysis fieldPath is missing.`,
        { feedId, fieldPath }
      )
    );
  }
}
function checkSelectedFeeds(request) {
  const entries = [];
  const feeds2 = request.selectedFeeds;
  const requiresDm = requiresDmForNormalization(request.settings);
  if (!Array.isArray(feeds2)) {
    entries.push(
      structuralError(
        "INVALID_REQUEST_STRUCTURE",
        "selectedFeeds must be an array.",
        { fieldPath: "selectedFeeds" }
      )
    );
    return entries;
  }
  if (feeds2.length === 0) {
    entries.push(
      fatalError("EMPTY_FEED_LIST", "No selected feeds were supplied.", {
        fieldPath: "selectedFeeds"
      })
    );
  }
  const itemIds = /* @__PURE__ */ new Set();
  const byScopedIdentity = /* @__PURE__ */ new Map();
  const byFeedId = /* @__PURE__ */ new Map();
  feeds2.forEach((selection, index) => {
    const sel = selection;
    if (sel == null || typeof sel !== "object") {
      entries.push(
        fatalError(
          "INVALID_SELECTED_ITEM_ID",
          `Selected feed at index ${index} is not an object.`,
          { fieldPath: `selectedFeeds[${index}]` }
        )
      );
      return;
    }
    const itemId = sel.itemId;
    if (typeof itemId !== "string" || itemId.trim() === "") {
      entries.push(
        fatalError(
          "INVALID_SELECTED_ITEM_ID",
          `Selected feed at index ${index} has no string itemId.`,
          {
            fieldPath: `selectedFeeds[${index}].itemId`,
            source: { value: itemId }
          }
        )
      );
      return;
    }
    if (itemIds.has(itemId)) {
      entries.push(
        fatalError(
          "DUPLICATE_SELECTED_ITEM_ID",
          `Duplicate selected item id "${itemId}" at indices ${itemIds.size} and ${index}.`,
          {
            fieldPath: `selectedFeeds[${index}].itemId`,
            source: { value: itemId }
          }
        )
      );
    } else {
      itemIds.add(itemId);
    }
    const feed = sel.feed;
    if (feed == null || typeof feed !== "object") {
      entries.push(
        fatalError(
          "INVALID_SOURCE_FEED_IDENTITY",
          `Selected feed at index ${index} has no source record.`,
          { fieldPath: `selectedFeeds[${index}].feed` }
        )
      );
      return;
    }
    const classified = feed;
    const identity = classified.identity;
    if (!isPlainObject4(identity)) {
      entries.push(
        fatalError(
          "INVALID_SOURCE_FEED_IDENTITY",
          `Selected feed at index ${index} has no source feed identity.`,
          {
            fieldPath: `selectedFeeds[${index}].feed.identity`,
            source: { value: identity }
          }
        )
      );
      return;
    }
    const feedId = identity.feedId;
    if (typeof feedId !== "string" || feedId.trim() === "") {
      entries.push(
        fatalError(
          "INVALID_SOURCE_FEED_IDENTITY",
          `Selected feed at index ${index} has no feed id.`,
          {
            fieldPath: `selectedFeeds[${index}].feed.identity.feedId`,
            source: { value: feedId }
          }
        )
      );
    }
    if (typeof identity.sourceDataset !== "string" || identity.sourceDataset.trim() === "") {
      entries.push(
        fatalError(
          "INVALID_SOURCE_FEED_IDENTITY",
          `Selected feed "${feedId}" has no source dataset.`,
          {
            fieldPath: `selectedFeeds[${index}].feed.identity.sourceDataset`,
            feedId,
            source: {
              field: "feed.identity.sourceDataset",
              value: identity.sourceDataset
            }
          }
        )
      );
    }
    if (typeof identity.speciesScope !== "string" || identity.speciesScope.trim() === "") {
      entries.push(
        fatalError(
          "INVALID_SOURCE_FEED_IDENTITY",
          `Selected feed "${feedId}" has no species scope.`,
          {
            fieldPath: `selectedFeeds[${index}].feed.identity.speciesScope`,
            feedId
          }
        )
      );
    }
    if (typeof identity.sourceRef !== "string" || identity.sourceRef.trim() === "") {
      entries.push(
        fatalError(
          "MISSING_FEED_SOURCE_REFERENCE",
          `Selected feed "${feedId}" has no source reference.`,
          {
            fieldPath: `selectedFeeds[${index}].feed.identity.sourceRef`,
            feedId,
            source: {
              dataset: identity.sourceDataset,
              field: "feed.identity.sourceRef",
              file: identity.sourceRef
            }
          }
        )
      );
    }
    if (classified.inputUnmutated !== true) {
      entries.push(
        fatalError(
          "FEED_INPUT_MUTATED",
          `Selected feed "${feedId}" input was mutated during classification; input integrity is required.`,
          {
            feedId,
            fieldPath: `selectedFeeds[${index}].feed.inputUnmutated`,
            source: {
              field: "feed.inputUnmutated",
              value: classified.inputUnmutated
            }
          }
        )
      );
    }
    const classification = classified.classification;
    if (!isPlainObject4(classification) || typeof classification.status !== "string") {
      entries.push(
        fatalError(
          "UNRESOLVED_FEED_CLASSIFICATION",
          `Feed "${feedId}" has no classification result.`,
          {
            feedId,
            fieldPath: `selectedFeeds[${index}].feed.classification`,
            source: { field: "feed.classification", value: null }
          }
        )
      );
    } else if (classification.status !== "known") {
      entries.push(
        fatalError(
          "UNRESOLVED_FEED_CLASSIFICATION",
          `Feed "${feedId}" has unresolved classification status "${classification.status}".`,
          {
            feedId,
            fieldPath: `selectedFeeds[${index}].feed.classification`,
            source: {
              field: "feed.classification.status",
              value: classification.status
            }
          }
        )
      );
    }
    checkFeedDescriptor2(classified.cp, "cp", {
      feed: classified,
      itemId,
      index,
      diagnostics: entries,
      requiresDm
    });
    checkFeedDescriptor2(classified.de, "de", {
      feed: classified,
      itemId,
      index,
      diagnostics: entries,
      requiresDm
    });
    checkFeedDescriptor2(classified.dryMatter, "dm", {
      feed: classified,
      itemId,
      index,
      diagnostics: entries,
      requiresDm
    });
    if (typeof feedId === "string" && typeof identity.sourceDataset === "string" && typeof identity.speciesScope === "string") {
      const scoped = `${identity.sourceDataset}\0${identity.speciesScope}\0${feedId}`;
      const scopedEntries = byScopedIdentity.get(scoped);
      if (scopedEntries) scopedEntries.push({ index, feed: classified });
      else byScopedIdentity.set(scoped, [{ index, feed: classified }]);
      const feedIdEntries = byFeedId.get(feedId);
      if (feedIdEntries) feedIdEntries.push({ index, feed: classified });
      else byFeedId.set(feedId, [{ index, feed: classified }]);
    }
  });
  for (const [scoped, scopedEntries] of byScopedIdentity) {
    if (scopedEntries.length < 2) continue;
    const first = scopedEntries[0].feed;
    const identical = scopedEntries.every(
      (entry) => entry.feed === first || JSON.stringify(entry.feed) === JSON.stringify(first)
    );
    const itemIdsText = scopedEntries.map((entry) => `selectedFeeds[${entry.index}]`).join(", ");
    if (identical) {
      entries.push(
        warningError(
          "DUPLICATE_SOURCE_FEED_IDENTITY",
          `Source feed ${describeScopedIdentity(first)} is selected more than once (${itemIdsText}); each selection has a distinct itemId and is preserved explicitly.`,
          {
            feedId: first.identity.feedId,
            fieldPath: `selectedFeeds[${scopedEntries[0].index}].feed.identity`,
            source: {
              dataset: first.identity.sourceDataset,
              field: first.identity.sourceRef,
              value: scopedEntries.map((entry) => entry.index)
            }
          }
        )
      );
    } else {
      entries.push(
        fatalError(
          "CONFLICTING_SOURCE_FEED_IDENTITY",
          `Source feed ${describeScopedIdentity(first)} is claimed by multiple distinct records (${itemIdsText}).`,
          {
            feedId: first.identity.feedId,
            fieldPath: `selectedFeeds[${scopedEntries[0].index}].feed.identity`,
            source: {
              dataset: first.identity.sourceDataset,
              field: first.identity.sourceRef,
              value: scopedEntries.map((entry) => entry.index)
            }
          }
        )
      );
    }
  }
  for (const [feedId, feedIdEntries] of byFeedId) {
    const scoped = new Set(
      feedIdEntries.map(
        (entry) => `${entry.feed.identity.sourceDataset}\0${entry.feed.identity.speciesScope}\0${entry.feed.identity.feedId}`
      )
    );
    if (scoped.size < 2) continue;
    entries.push(
      warningError(
        "FEED_ID_SHARED_ACROSS_NAMESPACES",
        `Feed id "${feedId}" appears in multiple source namespaces; they remain distinct scoped identities.`,
        {
          feedId,
          fieldPath: `selectedFeeds[${feedIdEntries[0].index}].feed.identity`,
          source: {
            dataset: feedIdEntries[0].feed.identity.sourceDataset,
            field: feedIdEntries[0].feed.identity.sourceRef,
            value: [...scoped]
          }
        }
      )
    );
  }
  return entries;
}
function describeScopedIdentity(feed) {
  return `${feed.identity.sourceDataset}/${feed.identity.speciesScope}/${feed.identity.feedId}`;
}
function checkSettings(request) {
  const entries = [];
  const settings = request.settings;
  if (settings == null || !isPlainObject4(settings)) {
    if (settings !== void 0 && settings !== null) {
      entries.push(
        fatalError(
          "UNSUPPORTED_FORMULATION_SETTING",
          "Formulation settings must be an object.",
          { fieldPath: "settings" }
        )
      );
    }
    return entries;
  }
  const quantityBasis = settings.quantityBasis;
  if (quantityBasis !== void 0 && quantityBasis !== "kgDMPerDay" && quantityBasis !== "kgAsFedPerDay") {
    entries.push(
      fatalError(
        "UNSUPPORTED_FORMULATION_SETTING",
        `Unsupported quantityBasis "${String(quantityBasis)}".`,
        {
          fieldPath: "settings.quantityBasis",
          source: { value: quantityBasis }
        }
      )
    );
  }
  const objectivePolicy = settings.objectivePolicy;
  if (objectivePolicy !== void 0 && objectivePolicy !== "feasibility" && objectivePolicy !== "cost") {
    entries.push(
      fatalError(
        "UNSUPPORTED_FORMULATION_SETTING",
        `Unsupported objectivePolicy "${String(objectivePolicy)}".`,
        {
          fieldPath: "settings.objectivePolicy",
          source: { value: objectivePolicy }
        }
      )
    );
  }
  return entries;
}
function computeCompleteness(request) {
  const horse = request.horse;
  if (!isPlainObject4(horse) || horse.state !== "complete") {
    return "partial";
  }
  const snapshot = horse.snapshot;
  if (!isPlainObject4(snapshot)) return "partial";
  const snap = snapshot;
  if (isMissingRequirement2(snap.cp) || isMissingRequirement2(snap.de) || isMissingRequirement2(snap.dfiLower) || isMissingRequirement2(snap.dfiUpper)) {
    return "partial";
  }
  for (const selection of request.selectedFeeds) {
    const feed = selection.feed;
    if (!isPlainObject4(feed) || feed.classification.status !== "known") {
      return "partial";
    }
    if (!isPlainObject4(feed.cp) || feed.cp.status !== "present" || !isPlainObject4(feed.de) || feed.de.status !== "present") {
      return "partial";
    }
    if (requiresDmForNormalization(request.settings)) {
      if (!isPlainObject4(feed.dryMatter) || feed.dryMatter.status !== "present") {
        return "partial";
      }
    }
  }
  return "complete";
}

// calc/formulation/validation/validate.ts
function validateFormulationRequest(request) {
  const entries = [];
  const structure = checkRequestStructure(request);
  entries.push(...structure);
  let typedRequest;
  if (isShapeUsable(request)) {
    typedRequest = request;
    entries.push(...checkRequestIdentity(typedRequest));
    entries.push(...checkHorse(typedRequest));
    entries.push(...checkSelectedFeeds(typedRequest));
    entries.push(...checkObservations(typedRequest));
    entries.push(...checkSettings(typedRequest));
  }
  const upstream = typedRequest && Array.isArray(typedRequest.diagnostics) ? typedRequest.diagnostics : [];
  let diagnostics = collectDiagnostics(entries, upstream);
  const declared = typedRequest?.completeness === "complete" || typedRequest?.completeness === "partial" ? typedRequest.completeness : void 0;
  const computed = computeCompleteness(
    typedRequest ?? {}
  );
  if (declared !== void 0 && declared !== computed) {
    const inconsistency = {
      code: "INCONSISTENT_REQUEST_COMPLETENESS",
      severity: "error",
      fieldPath: "completeness",
      message: `Declared completeness "${declared}" is inconsistent with the computed readiness "${computed}".`,
      blocksProgression: true
    };
    mergeDiagnostic(diagnostics, inconsistency);
    diagnostics = collectDiagnostics(diagnostics);
  }
  const blocking = diagnostics.filter((entry) => entry.blocksProgression);
  const warnings = diagnostics.filter((entry) => !entry.blocksProgression);
  const ok = computed === "complete" && blocking.length === 0;
  return {
    ok,
    completeness: computed,
    request: typedRequest ?? {},
    diagnostics,
    blocking,
    warnings,
    metadata: buildMetadata(typedRequest, computed),
    stoppedEarly: false
  };
}
function isShapeUsable(request) {
  return isPlainObjectLike(request);
}
function isPlainObjectLike(value) {
  return value !== null && typeof value === "object";
}
function asQuantityBasis(value) {
  return value === "kgDMPerDay" || value === "kgAsFedPerDay" ? value : void 0;
}
function asObjectivePolicy(value) {
  return value === "feasibility" || value === "cost" ? value : void 0;
}
function asHorseState(value) {
  return value === "complete" || value === "partial" || value === "failed" ? value : void 0;
}
function buildMetadata(request, completeness) {
  const horse = request?.horse;
  const horseRef = horse?.horse;
  const snapshotHorse = horse?.snapshot?.horse;
  let statusId;
  let weightKg;
  const pick = (source) => {
    if (source === void 0) return;
    if (statusId === void 0 && typeof source.statusId === "string") {
      statusId = source.statusId;
    }
    if (weightKg === void 0 && typeof source.weightKg === "number") {
      weightKg = source.weightKg;
    }
  };
  pick(horseRef);
  pick(snapshotHorse);
  const settings = request?.settings;
  return {
    validatorVersion: FORMULATION_VALIDATOR_VERSION,
    requestId: typeof request?.id === "string" ? request.id : "",
    schemaVersion: typeof request?.schemaVersion === "string" ? request.schemaVersion : "",
    completeness,
    horseState: horse ? asHorseState(horse.state) ?? "missing" : "missing",
    statusId,
    weightKg,
    feedCount: request?.selectedFeeds?.length ?? 0,
    quantityBasis: settings ? asQuantityBasis(settings.quantityBasis) : void 0,
    objectivePolicy: settings ? asObjectivePolicy(settings.objectivePolicy) : void 0
  };
}

// calc/formulation/normalization/units.ts
import {
  defaultUnitRegistry as defaultUnitRegistry3,
  parseUnit as parseUnit5,
  Quantity as Quantity3,
  unitsCompatible as unitsCompatible3
} from "@vetwo/units";
var NORMALIZED_UNITS = {
  cp: "g/kg",
  de: "Mcal/kg",
  dfi: "kg/day",
  cpRequirement: "g/day",
  deRequirement: "Mcal/day"
};
var NormalizationConversionError = class extends Error {
  code;
  constructor(code, message) {
    super(message);
    this.name = "NormalizationConversionError";
    this.code = code;
  }
};
function parseUnitSafe(unit) {
  try {
    return parseUnit5(unit, defaultUnitRegistry3);
  } catch {
    return null;
  }
}
var PARSED_SOURCE_UNITS = /* @__PURE__ */ new Map([
  ["cp", parseUnitSafe(FEED_UNITS.cp)],
  ["de", parseUnitSafe(FEED_UNITS.de)]
]);
function expectCompatible(unit, nutrient) {
  const parsed = parseUnitSafe(unit);
  const expected = PARSED_SOURCE_UNITS.get(nutrient);
  if (parsed === null || expected === void 0 || expected === null || !unitsCompatible3(parsed, expected)) {
    throw new NormalizationConversionError(
      "INCOMPATIBLE_UNIT_CONVERSION",
      `${nutrient.toUpperCase()} unit "${unit}" is not compatible with the canonical source unit "${FEED_UNITS[nutrient]}".`
    );
  }
  return parsed;
}
function cpToGPerKgAsFed(value, unit) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new NormalizationConversionError(
      "INVALID_FEED_NUTRIENT_ANALYSIS",
      `CP value must be a finite non-negative number, received ${JSON.stringify(value)}.`
    );
  }
  if (typeof unit !== "string" || unit.trim() === "") {
    throw new NormalizationConversionError(
      "UNKNOWN_FEED_NUTRIENT_UNIT",
      "CP analysis unit is missing or empty."
    );
  }
  expectCompatible(unit, "cp");
  try {
    return Quantity3.of(value, unit).multiply(Quantity3.of(1, "kg")).to("g").value;
  } catch {
    throw new NormalizationConversionError(
      "INCOMPATIBLE_UNIT_CONVERSION",
      `CP value ${value} ${unit} could not be converted to g/kg as-fed.`
    );
  }
}
function deToMcalPerKgAsFed(value, unit) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new NormalizationConversionError(
      "INVALID_FEED_NUTRIENT_ANALYSIS",
      `DE value must be a finite non-negative number, received ${JSON.stringify(value)}.`
    );
  }
  if (typeof unit !== "string" || unit.trim() === "") {
    throw new NormalizationConversionError(
      "UNKNOWN_FEED_NUTRIENT_UNIT",
      "DE analysis unit is missing or empty."
    );
  }
  expectCompatible(unit, "de");
  try {
    return Quantity3.of(value, unit).to("Mcal/kg").value;
  } catch {
    throw new NormalizationConversionError(
      "INCOMPATIBLE_UNIT_CONVERSION",
      `DE value ${value} ${unit} could not be converted to Mcal/kg as-fed.`
    );
  }
}
function isDmFractionUsable(value, unit) {
  return unit === "%" && typeof value === "number" && Number.isFinite(value) && value > 0 && value <= 100;
}

// calc/formulation/normalization/types.ts
var FORMULATION_NORMALIZER_VERSION = "1.0";

// calc/formulation/normalization/normalizer.ts
function normalizeFormulationRequest(request) {
  const validation = validateFormulationRequest(request);
  if (!validation.ok || validation.completeness !== "complete" || validation.blocking.length > 0) {
    return failure(
      validation,
      [],
      buildMetadata2(request, validation.completeness),
      validation.stoppedEarly,
      validation.stoppedAtCode
    );
  }
  const declared = request.settings?.quantityBasis;
  if (requiresDmForNormalization(request.settings)) {
    const entry = fatalError(
      "UNSUPPORTED_QUANTITY_BASIS",
      'quantityBasis "kgDMPerDay" is not supported by Phase 06; DM-basis/ration-DM normalization is deferred.',
      {
        fieldPath: "settings.quantityBasis",
        source: { value: declared }
      }
    );
    return failure(
      validation,
      [entry],
      buildMetadata2(request, validation.completeness),
      false,
      "UNSUPPORTED_QUANTITY_BASIS"
    );
  }
  const warnings = [];
  if (declared === void 0) {
    warnings.push(
      warningError(
        "QUANTITY_BASIS_NOT_DECLARED",
        "quantityBasis was omitted; Phase 06 uses the canonical as-fed basis (kg/day as-fed).",
        { fieldPath: "settings.quantityBasis" }
      )
    );
  }
  const feeds2 = [];
  const cpCoefficients = [];
  const deCoefficients = [];
  const traceability = [];
  let conversionOperationCount = 0;
  for (let index = 0; index < request.selectedFeeds.length; index += 1) {
    const selection = request.selectedFeeds[index];
    const feed = selection.feed;
    const itemId = selection.itemId;
    const feedId = feed.identity.feedId;
    const displayName = feed.identity.displayName;
    feeds2.push(
      displayName === void 0 ? { itemId, feedId } : { itemId, feedId, displayName }
    );
    const cp = normalizeFeedNutrient(
      feed.cp,
      "cp",
      feed,
      itemId,
      index,
      NORMALIZED_UNITS.cp
    );
    if (!cp.ok) {
      return failure(
        validation,
        [cp.entry, ...warnings],
        buildMetadata2(
          request,
          validation.completeness,
          conversionOperationCount,
          feeds2.length
        ),
        false,
        cp.entry.code
      );
    }
    const de = normalizeFeedNutrient(
      feed.de,
      "de",
      feed,
      itemId,
      index,
      NORMALIZED_UNITS.de
    );
    if (!de.ok) {
      return failure(
        validation,
        [de.entry, ...warnings],
        buildMetadata2(
          request,
          validation.completeness,
          conversionOperationCount,
          feeds2.length
        ),
        false,
        de.entry.code
      );
    }
    cpCoefficients.push({
      feedId,
      itemId,
      value: cp.value,
      unit: "g/kg",
      basis: "asFed",
      traceability: cp.traceability
    });
    deCoefficients.push({
      feedId,
      itemId,
      value: de.value,
      unit: "Mcal/kg",
      basis: "asFed",
      traceability: de.traceability
    });
    traceability.push(cp.traceability, de.traceability);
    if (cp.converted) conversionOperationCount += 1;
    if (de.converted) conversionOperationCount += 1;
  }
  const snapshot = request.horse.snapshot;
  const snapshotCheck = assertHorseSnapshot(snapshot, request);
  if (snapshotCheck !== void 0) {
    return failure(
      validation,
      [snapshotCheck, ...warnings],
      buildMetadata2(
        request,
        validation.completeness,
        conversionOperationCount,
        feeds2.length
      ),
      false,
      snapshotCheck.code
    );
  }
  const safeSnapshot = snapshot;
  const cpRequirement = safeSnapshot.cp;
  const deRequirement = safeSnapshot.de;
  const dfiLower = safeSnapshot.dfiLower;
  const dfiUpper = safeSnapshot.dfiUpper;
  const horseReference = request.horse.horse;
  const cpRequirementOutput = {
    semantics: cpRequirement.semantics,
    value: cpRequirement.value,
    unit: cpRequirement.unit,
    ...cpRequirement.basis !== void 0 ? { basis: cpRequirement.basis } : {},
    ...cpRequirement.source !== void 0 ? { source: cpRequirement.source } : {}
  };
  const deRequirementOutput = {
    semantics: deRequirement.semantics,
    value: deRequirement.value,
    unit: deRequirement.unit,
    ...deRequirement.basis !== void 0 ? { basis: deRequirement.basis } : {},
    ...deRequirement.source !== void 0 ? { source: deRequirement.source } : {}
  };
  const cpRequirementTraceability = requirementTraceability(
    cpRequirement,
    "cp",
    NORMALIZED_UNITS.cpRequirement,
    request
  );
  const deRequirementTraceability = requirementTraceability(
    deRequirement,
    "de",
    NORMALIZED_UNITS.deRequirement,
    request
  );
  const dfiLowerTraceability = dfiTraceability(dfiLower, "minimum", request);
  const dfiUpperTraceability = dfiTraceability(dfiUpper, "maximum", request);
  const dfiLowerBound = {
    value: dfiLower.value,
    unit: "kg/day",
    basis: "asFed",
    semantics: "minimum",
    traceability: dfiLowerTraceability
  };
  const dfiUpperBound = {
    value: dfiUpper.value,
    unit: "kg/day",
    basis: "asFed",
    semantics: "maximum",
    traceability: dfiUpperTraceability
  };
  const normalized = deepFreeze2({
    horse: {
      species: horseReference.species,
      statusId: horseReference.statusId,
      weightKg: horseReference.weightKg,
      ...horseReference.source !== void 0 ? { source: horseReference.source } : {}
    },
    quantityBasis: "kgAsFedPerDay",
    feeds: feeds2,
    cpCoefficients,
    deCoefficients,
    dfiLower: dfiLowerBound,
    dfiUpper: dfiUpperBound,
    cpRequirement: cpRequirementOutput,
    deRequirement: deRequirementOutput,
    traceability: [
      ...traceability,
      cpRequirementTraceability,
      deRequirementTraceability,
      dfiLowerTraceability,
      dfiUpperTraceability
    ]
  });
  const diagnostics = collectDiagnostics(validation.diagnostics, warnings);
  const blocking = diagnostics.filter((entry) => entry.blocksProgression);
  if (blocking.length > 0) {
    return failure(
      validation,
      [...warnings],
      buildMetadata2(
        request,
        validation.completeness,
        conversionOperationCount,
        feeds2.length
      ),
      false,
      blocking[0].code
    );
  }
  return {
    ok: true,
    normalized,
    diagnostics,
    blocking: [],
    warnings: diagnostics.filter((entry) => !entry.blocksProgression),
    metadata: {
      ...buildMetadata2(
        request,
        "complete",
        conversionOperationCount,
        feeds2.length
      ),
      coefficientCount: feeds2.length
    },
    stoppedEarly: false
  };
}
function normalizeFeedNutrient(descriptor, nutrient, feed, itemId, index, targetUnit) {
  const feedId = feed.identity.feedId;
  const fieldPath = `selectedFeeds[${index}].feed.${nutrient}`;
  const fail3 = (code, message, source) => ({
    ok: false,
    entry: fatalError(code, message, { feedId, fieldPath, source })
  });
  if (descriptor == null || typeof descriptor !== "object") {
    return fail3(
      "INVALID_FEED_NUTRIENT_ANALYSIS",
      `${nutrient.toUpperCase()} analysis descriptor is missing.`
    );
  }
  if (descriptor.status !== "present") {
    return fail3(
      nutrient === "cp" ? "MISSING_FEED_CP_ANALYSIS" : "MISSING_FEED_DE_ANALYSIS",
      `${nutrient.toUpperCase()} analysis is ${descriptor.status}.`
    );
  }
  const value = descriptor.value;
  const unit = descriptor.unit;
  const basis = descriptor.basis;
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    return fail3(
      "INVALID_FEED_NUTRIENT_ANALYSIS",
      `${nutrient.toUpperCase()} analysis value must be a finite non-negative number, received ${JSON.stringify(value)}.`
    );
  }
  if (typeof unit !== "string" || unit.trim() === "") {
    return fail3(
      "UNKNOWN_FEED_NUTRIENT_UNIT",
      `${nutrient.toUpperCase()} analysis unit is missing or empty.`
    );
  }
  if (basis !== "asFed" && basis !== "DM") {
    return fail3(
      "UNSUPPORTED_FEED_MEASUREMENT_BASIS",
      `${nutrient.toUpperCase()} analysis basis is missing or unsupported: ${JSON.stringify(basis)}.`
    );
  }
  if (basis === "DM") {
    const dm = feed.dryMatter;
    const dmPresent = dm != null && typeof dm === "object" && dm.status === "present" && typeof dm.value === "number" && isDmFractionUsable(dm.value, dm.unit ?? "");
    if (!dmPresent) {
      return fail3(
        "MISSING_DM_FOR_NORMALIZATION",
        `Feed "${feedId}" ${nutrient.toUpperCase()} is DM-basis and its DM analysis is missing, zero, or unusable; as-fed conversion requires a usable DM fraction.`,
        { field: fieldPath, value: basis }
      );
    }
    return fail3(
      "NORMALIZATION_BASIS_CONFLICT",
      `Feed "${feedId}" ${nutrient.toUpperCase()} is DM-basis, but Phase 06 emits as-fed coefficients; DM-to-as-fed conversion is deferred.`,
      { field: fieldPath, value: basis }
    );
  }
  let converted;
  let valueOut;
  try {
    if (nutrient === "cp") {
      valueOut = cpToGPerKgAsFed(value, unit);
      converted = unit !== NORMALIZED_UNITS.cp;
    } else {
      valueOut = deToMcalPerKgAsFed(value, unit);
      converted = unit !== NORMALIZED_UNITS.de;
    }
  } catch (error2) {
    if (error2 instanceof NormalizationConversionError) {
      return fail3(error2.code, error2.message, { field: fieldPath, value });
    }
    throw error2;
  }
  const transform = nutrient === "cp" ? unit === NORMALIZED_UNITS.cp ? "as-fed CP passthrough" : `as-fed ${unit} \u2192 g/kg as-fed` : unit === NORMALIZED_UNITS.de ? "as-fed DE passthrough" : `as-fed ${unit} \u2192 Mcal/kg as-fed`;
  return {
    ok: true,
    value: valueOut,
    traceability: {
      originalValue: value,
      originalUnit: unit,
      originalBasis: basis,
      normalizedValue: valueOut,
      normalizedUnit: targetUnit,
      normalizedBasis: "asFed",
      feedId,
      itemId,
      fieldPath,
      source: descriptor.source ?? feed.identity.sourceRef,
      transform
    },
    converted
  };
}
function assertHorseSnapshot(snapshot, request) {
  if (snapshot == null || typeof snapshot !== "object") {
    return fatalError(
      "INCOMPLETE_HORSE_SNAPSHOT",
      "Horse requirement snapshot is missing.",
      {
        fieldPath: "horse.snapshot"
      }
    );
  }
  const cp = assertDailyRequirement(
    snapshot.cp,
    "cp",
    NORMALIZED_UNITS.cpRequirement,
    "minimum"
  );
  if (cp !== void 0) return cp;
  const de = assertDailyRequirement(
    snapshot.de,
    "de",
    NORMALIZED_UNITS.deRequirement,
    "minimum"
  );
  if (de !== void 0) return de;
  const lower = assertDfiBound(snapshot.dfiLower, "minimum");
  if (lower !== void 0) return lower;
  return assertDfiBound(snapshot.dfiUpper, "maximum");
}
function isMissingRequirement3(value) {
  return typeof value === "object" && value !== null && value.kind === "missing";
}
function assertDailyRequirement(requirement, nutrient, expectedUnit, expectedSemantics) {
  if (isMissingRequirement3(requirement)) {
    return fatalError(
      nutrient === "cp" ? "UNRESOLVED_CP_REQUIREMENT" : "UNRESOLVED_DE_REQUIREMENT",
      `${nutrient.toUpperCase()} requirement is unresolved in the snapshot.`,
      { fieldPath: `horse.snapshot.${nutrient}` }
    );
  }
  if (requirement.semantics !== expectedSemantics) {
    return fatalError(
      "NORMALIZATION_BASIS_CONFLICT",
      `${nutrient.toUpperCase()} requirement semantics must be "${expectedSemantics}", received "${requirement.semantics}".`,
      {
        fieldPath: `horse.snapshot.${nutrient}.semantics`,
        source: { value: requirement.semantics }
      }
    );
  }
  if (requirement.unit !== expectedUnit) {
    return fatalError(
      "NORMALIZATION_BASIS_CONFLICT",
      `${nutrient.toUpperCase()} requirement unit must be "${expectedUnit}", received "${requirement.unit}".`,
      {
        fieldPath: `horse.snapshot.${nutrient}.unit`,
        source: { value: requirement.unit }
      }
    );
  }
  if (requirement.basis !== void 0 && requirement.basis !== "asFed") {
    return fatalError(
      "NORMALIZATION_BASIS_CONFLICT",
      `${nutrient.toUpperCase()} requirement basis must be "asFed" or undefined, received "${requirement.basis}".`,
      {
        fieldPath: `horse.snapshot.${nutrient}.basis`,
        source: { value: requirement.basis }
      }
    );
  }
  if (!Number.isFinite(requirement.value) || requirement.value < 0) {
    return fatalError(
      "INVALID_FEED_NUTRIENT_ANALYSIS",
      `${nutrient.toUpperCase()} requirement value must be a finite non-negative number, received ${JSON.stringify(requirement.value)}.`,
      { fieldPath: `horse.snapshot.${nutrient}.value` }
    );
  }
  return void 0;
}
function assertDfiBound(requirement, expectedSemantics) {
  if (isMissingRequirement3(requirement)) {
    return fatalError(
      expectedSemantics === "minimum" ? "UNRESOLVED_DFI_LOWER" : "UNRESOLVED_DFI_UPPER",
      `DFI ${expectedSemantics} bound is unresolved in the snapshot.`,
      {
        fieldPath: expectedSemantics === "minimum" ? "horse.snapshot.dfiLower" : "horse.snapshot.dfiUpper"
      }
    );
  }
  if (requirement.semantics !== expectedSemantics) {
    return fatalError(
      "INCONSISTENT_REQUIREMENT_OBSERVATION",
      `DFI bound semantics must be "${expectedSemantics}", received "${requirement.semantics}".`,
      {
        fieldPath: `horse.snapshot.dfi${expectedSemantics === "minimum" ? "Lower" : "Upper"}.semantics`,
        source: { value: requirement.semantics }
      }
    );
  }
  if (requirement.unit !== "kg/day") {
    return fatalError(
      "NORMALIZATION_BASIS_CONFLICT",
      `DFI bound unit must be "kg/day", received "${requirement.unit}".`,
      {
        fieldPath: `horse.snapshot.dfi${expectedSemantics === "minimum" ? "Lower" : "Upper"}.unit`,
        source: { value: requirement.unit }
      }
    );
  }
  if (requirement.basis !== void 0 && requirement.basis !== "asFed") {
    return fatalError(
      "NORMALIZATION_BASIS_CONFLICT",
      `DFI bound basis must be "asFed" or undefined, received "${requirement.basis}".`,
      {
        fieldPath: `horse.snapshot.dfi${expectedSemantics === "minimum" ? "Lower" : "Upper"}.basis`,
        source: { value: requirement.basis }
      }
    );
  }
  if (!Number.isFinite(requirement.value) || requirement.value < 0) {
    return fatalError(
      "INVALID_FEED_NUTRIENT_ANALYSIS",
      `DFI bound value must be a finite non-negative number, received ${JSON.stringify(requirement.value)}.`,
      {
        fieldPath: `horse.snapshot.dfi${expectedSemantics === "minimum" ? "Lower" : "Upper"}.value`
      }
    );
  }
  return void 0;
}
function requirementTraceability(requirement, nutrient, targetUnit, request) {
  const observation = request.horse.observations?.[nutrient];
  return {
    originalValue: requirement.value,
    originalUnit: requirement.unit,
    originalBasis: requirement.basis ?? "asFed",
    normalizedValue: requirement.value,
    normalizedUnit: targetUnit,
    normalizedBasis: "asFed",
    feedId: "horse",
    itemId: "horse",
    fieldPath: `horse.snapshot.${nutrient}`,
    source: requirement.source ?? observation?.source ?? "horse requirements",
    transform: nutrient === "cp" ? "daily-total CP passthrough (g/day)" : "daily-total DE passthrough (Mcal/day)",
    evidence: observation && typeof observation === "object" ? `observation value=${observation.value}` : void 0
  };
}
function dfiTraceability(requirement, semantics, request) {
  const observations = request.horse.observations;
  const dfi = observations?.dfi;
  const consumption2 = dfi != null && typeof dfi === "object" ? dfi.consumptionRange : void 0;
  const daily = dfi != null && typeof dfi === "object" ? dfi.dailyFeedIntake : void 0;
  const evidence = consumption2 != null && daily != null ? `consumptionRange=${JSON.stringify(consumption2)}; dailyFeedIntake=${JSON.stringify(daily)}` : void 0;
  return {
    originalValue: requirement.value,
    originalUnit: requirement.unit,
    originalBasis: "asFed",
    normalizedValue: requirement.value,
    normalizedUnit: "kg/day",
    normalizedBasis: "asFed",
    feedId: "horse",
    itemId: "horse",
    fieldPath: semantics === "minimum" ? "horse.snapshot.dfiLower" : "horse.snapshot.dfiUpper",
    source: requirement.source ?? (dfi != null && typeof dfi === "object" ? dfi.source : void 0) ?? "horse DFI observation",
    transform: `as-fed DFI ${semantics} passthrough (kg/day)`,
    evidence
  };
}
function failure(validation, extra, metadata, stoppedEarly, stoppedAtCode) {
  const diagnostics = collectDiagnostics(validation.diagnostics, extra);
  const blocking = diagnostics.filter((entry) => entry.blocksProgression);
  const warnings = diagnostics.filter((entry) => !entry.blocksProgression);
  return {
    ok: false,
    normalized: null,
    diagnostics,
    blocking,
    warnings,
    metadata,
    stoppedEarly,
    stoppedAtCode: stoppedAtCode ?? blocking[0]?.code
  };
}
function buildMetadata2(request, completeness, conversionOperationCount = 0, coefficientCount = 0) {
  const settings = request.settings !== null && typeof request.settings === "object" ? request.settings : void 0;
  const declared = settings?.quantityBasis;
  const declaredBasis = declared === "kgAsFedPerDay" || declared === "kgDMPerDay" ? declared : void 0;
  return {
    normalizerVersion: FORMULATION_NORMALIZER_VERSION,
    requestId: typeof request.id === "string" ? request.id : "",
    requestSchemaVersion: typeof request.schemaVersion === "string" ? request.schemaVersion : "",
    declaredQuantityBasis: declaredBasis,
    quantityBasisDeclared: declared !== void 0,
    effectiveQuantityBasis: declaredBasis === "kgDMPerDay" ? "kgDMPerDay" : "kgAsFedPerDay",
    feedCount: Array.isArray(request.selectedFeeds) ? request.selectedFeeds.length : 0,
    coefficientCount,
    conversionOperationCount,
    completeness
  };
}
function deepFreeze2(value) {
  if (value === null || typeof value !== "object") return value;
  const record = value;
  for (const nested of Object.values(record)) {
    deepFreeze2(nested);
  }
  return Object.freeze(value);
}

// calc/formulation/decisionVariables/generator.ts
var VARIABLE_ID_PREFIX = "feedQty:";
function failure2(entries, quantityBasis, metadata) {
  const diagnostics = collectDiagnostics(entries);
  const blocking = diagnostics.filter((e) => e.blocksProgression);
  const warnings = diagnostics.filter((e) => !e.blocksProgression);
  return {
    ok: false,
    quantityBasis,
    variables: null,
    diagnostics,
    blocking,
    warnings,
    metadata
  };
}
function generateDecisionVariables(coefficientResult) {
  const entries = [];
  if (!coefficientResult || typeof coefficientResult !== "object" || coefficientResult.ok !== true) {
    entries.push(
      fatalError(
        "INVALID_REQUEST_STRUCTURE",
        "Decision variable generation requires a successful coefficient-generation result.",
        {
          fieldPath: "coefficientResult"
        }
      )
    );
    return failure2(entries, null, null);
  }
  const quantityBasis = coefficientResult.quantityBasis;
  if (quantityBasis !== "kgAsFedPerDay") {
    entries.push(
      fatalError(
        "NORMALIZATION_BASIS_CONFLICT",
        `Decision variable generation requires canonical basis "kgAsFedPerDay", received ${JSON.stringify(quantityBasis)}.`,
        {
          fieldPath: "coefficientResult.quantityBasis",
          source: { value: quantityBasis }
        }
      )
    );
    return failure2(entries, null, null);
  }
  const feeds2 = coefficientResult.feeds;
  if (!Array.isArray(feeds2) || feeds2.length === 0) {
    entries.push(
      fatalError(
        "EMPTY_FEED_LIST",
        "Decision variable generation requires at least one selected feed.",
        {
          fieldPath: "coefficientResult.feeds"
        }
      )
    );
    return failure2(entries, "kgAsFedPerDay", null);
  }
  const seen = /* @__PURE__ */ new Set();
  for (const feed of feeds2) {
    if (seen.has(feed.selectedItemId)) {
      entries.push(
        fatalError(
          "DUPLICATE_SELECTED_ITEM_ID",
          `Duplicate selected item id "${feed.selectedItemId}" in the coefficient set.`,
          {
            fieldPath: "coefficientResult.feeds",
            source: { value: feed.selectedItemId }
          }
        )
      );
    }
    seen.add(feed.selectedItemId);
  }
  if (entries.length > 0) {
    return failure2(entries, "kgAsFedPerDay", null);
  }
  const selectedIds = feeds2.map((f) => f.selectedItemId);
  const uniqueIds = new Set(selectedIds);
  if (uniqueIds.size !== selectedIds.length) {
  }
  const variables = [];
  const seenVariableIds = /* @__PURE__ */ new Set();
  for (const feed of feeds2) {
    const selectedItemId = feed.selectedItemId;
    if (typeof selectedItemId !== "string" || selectedItemId.trim() === "") {
      entries.push(
        fatalError(
          "INVALID_SELECTED_ITEM_ID",
          "Selected item id is missing or invalid.",
          {
            fieldPath: "coefficientResult.feeds.selectedItemId"
          }
        )
      );
      continue;
    }
    if (typeof feed.sourceFeedId !== "string" || feed.sourceFeedId.trim() === "") {
      entries.push(
        fatalError(
          "INVALID_SOURCE_FEED_IDENTITY",
          "Source feed id is missing or invalid.",
          {
            fieldPath: "coefficientResult.feeds.sourceFeedId"
          }
        )
      );
      continue;
    }
    const cp = feed.cp;
    const de = feed.de;
    if (!cp || cp.coefficientUnit !== "g/kg" || cp.basis !== "asFed" || cp.denominatorUnit !== "kg") {
      entries.push(
        fatalError(
          "INCOMPATIBLE_UNIT_CONVERSION",
          `CP coefficient for "${selectedItemId}" is incompatible with the canonical basis.`,
          { fieldPath: "coefficientResult.feeds.cp", source: { value: cp } }
        )
      );
      continue;
    }
    if (!de || de.coefficientUnit !== "Mcal/kg" || de.basis !== "asFed" || de.denominatorUnit !== "kg") {
      entries.push(
        fatalError(
          "INCOMPATIBLE_UNIT_CONVERSION",
          `DE coefficient for "${selectedItemId}" is incompatible with the canonical basis.`,
          { fieldPath: "coefficientResult.feeds.de", source: { value: de } }
        )
      );
      continue;
    }
    const variableId = `${VARIABLE_ID_PREFIX}${selectedItemId}`;
    if (seenVariableIds.has(variableId)) {
      entries.push(
        fatalError(
          "DUPLICATE_SELECTED_ITEM_ID",
          `Logical variable id collision for "${variableId}".`,
          {
            fieldPath: "coefficientResult.feeds",
            source: { value: variableId }
          }
        )
      );
      continue;
    }
    seenVariableIds.add(variableId);
    variables.push({
      variableId,
      selectedItemId,
      sourceFeedId: feed.sourceFeedId,
      displayName: feed.displayName,
      kind: "feedQuantity",
      domain: "continuous",
      quantityUnit: "kg/day",
      quantityBasis: "kgAsFedPerDay",
      lowerBound: 0,
      upperBound: null,
      coefficientSelectedItemId: selectedItemId
    });
  }
  if (entries.length > 0) {
    return failure2(entries, "kgAsFedPerDay", null);
  }
  if (variables.length !== feeds2.length) {
    entries.push(
      fatalError(
        "INCONSISTENT_REQUEST_COMPLETENESS",
        `Variable count (${variables.length}) does not match coefficient feed count (${feeds2.length}).`,
        { fieldPath: "coefficientResult.feeds" }
      )
    );
    return failure2(entries, "kgAsFedPerDay", null);
  }
  const metadata = {
    generatorVersion: "1.0",
    quantityBasis: "kgAsFedPerDay",
    variableCount: variables.length,
    unboundedUpperCount: variables.filter((v) => v.upperBound === null).length
  };
  const diagnostics = collectDiagnostics(entries);
  const blocking = diagnostics.filter((e) => e.blocksProgression);
  const warnings = diagnostics.filter((e) => !e.blocksProgression);
  return {
    ok: true,
    quantityBasis: "kgAsFedPerDay",
    variables,
    diagnostics,
    blocking,
    warnings,
    metadata
  };
}

// calc/formulation/dfiConstraint/builder.ts
var CONSTRAINT_ID = "dfi-total";
var CONSTRAINT_KIND = "daily-feed-intake";
var CANONICAL_QUANTITY_UNIT = "kg/day";
var CANONICAL_QUANTITY_BASIS = "kgAsFedPerDay";
var CANONICAL_DFI_BOUND_BASIS = "asFed";
var TERM_COEFFICIENT = 1;
function failure3(entries, metadata) {
  const diagnostics = collectDiagnostics(entries);
  const blocking = diagnostics.filter((e) => e.blocksProgression);
  const warnings = diagnostics.filter((e) => !e.blocksProgression);
  return {
    ok: false,
    constraint: null,
    diagnostics,
    blocking,
    warnings,
    metadata
  };
}
function validateDfiBound(bound, label, entries) {
  if (!bound || typeof bound !== "object") {
    entries.push(
      fatalError(
        "INVALID_REQUEST_STRUCTURE",
        `${label} DFI bound is missing or not an object.`,
        { fieldPath: `dfi.${label}` }
      )
    );
    return false;
  }
  let ok = true;
  const value = bound.value;
  if (typeof value !== "number" || !Number.isFinite(value)) {
    entries.push(
      fatalError(
        "NON_FINITE_NUMERIC_VALUE",
        `${label} DFI bound must be a finite number, received ${JSON.stringify(value)}.`,
        { fieldPath: `dfi.${label}.value` }
      )
    );
    ok = false;
  } else if (value < 0) {
    entries.push(
      fatalError(
        "NEGATIVE_QUANTITY_OR_ANALYSIS",
        `${label} DFI bound must be non-negative, received ${value}.`,
        { fieldPath: `dfi.${label}.value`, source: { value } }
      )
    );
    ok = false;
  }
  const unit = bound.unit;
  if (unit !== CANONICAL_QUANTITY_UNIT) {
    entries.push(
      fatalError(
        "INCOMPATIBLE_UNIT_CONVERSION",
        `${label} DFI bound unit must be "${CANONICAL_QUANTITY_UNIT}", received ${JSON.stringify(unit)}.`,
        { fieldPath: `dfi.${label}.unit`, source: { value: unit } }
      )
    );
    ok = false;
  }
  const basis = bound.basis;
  if (basis !== CANONICAL_DFI_BOUND_BASIS) {
    entries.push(
      fatalError(
        "NORMALIZATION_BASIS_CONFLICT",
        `${label} DFI bound basis must be "${CANONICAL_DFI_BOUND_BASIS}", received ${JSON.stringify(basis)}.`,
        { fieldPath: `dfi.${label}.basis`, source: { value: basis } }
      )
    );
    ok = false;
  }
  return ok;
}
function buildDailyFeedIntakeConstraint(input) {
  const entries = [];
  const variables = input.variables;
  if (!Array.isArray(variables) || variables.length === 0) {
    entries.push(
      fatalError(
        "EMPTY_FEED_LIST",
        "DFI constraint requires at least one decision variable.",
        {
          fieldPath: "variables"
        }
      )
    );
    return failure3(entries, null);
  }
  const seenVariableIds = /* @__PURE__ */ new Set();
  const seenSelectedIds = /* @__PURE__ */ new Set();
  let variablesOk = true;
  for (let index = 0; index < variables.length; index += 1) {
    const variable = variables[index];
    if (!variable || typeof variable !== "object") {
      entries.push(
        fatalError(
          "INVALID_REQUEST_STRUCTURE",
          `Variable at index ${index} is missing or invalid.`,
          {
            fieldPath: `variables[${index}]`
          }
        )
      );
      variablesOk = false;
      continue;
    }
    const variableId = variable.variableId;
    if (typeof variableId !== "string" || variableId.trim() === "") {
      entries.push(
        fatalError(
          "INVALID_REQUEST_STRUCTURE",
          `Variable at index ${index} is missing a variable id.`,
          {
            fieldPath: `variables[${index}].variableId`
          }
        )
      );
      variablesOk = false;
    } else if (seenVariableIds.has(variableId)) {
      entries.push(
        fatalError(
          "DUPLICATE_SELECTED_ITEM_ID",
          `Duplicate variable id "${variableId}" in the decision variable set.`,
          {
            fieldPath: `variables[${index}].variableId`,
            source: { value: variableId }
          }
        )
      );
      variablesOk = false;
    } else {
      seenVariableIds.add(variableId);
    }
    const selectedItemId = variable.selectedItemId;
    if (typeof selectedItemId !== "string" || selectedItemId.trim() === "") {
      entries.push(
        fatalError(
          "INVALID_REQUEST_STRUCTURE",
          `Variable "${variableId}" is missing a selected-item id.`,
          {
            fieldPath: `variables[${index}].selectedItemId`
          }
        )
      );
      variablesOk = false;
    } else if (seenSelectedIds.has(selectedItemId)) {
      entries.push(
        fatalError(
          "DUPLICATE_SELECTED_ITEM_ID",
          `Duplicate selected-item id "${selectedItemId}" in the decision variable set.`,
          {
            fieldPath: `variables[${index}].selectedItemId`,
            source: { value: selectedItemId }
          }
        )
      );
      variablesOk = false;
    } else {
      seenSelectedIds.add(selectedItemId);
    }
    const quantityUnit = variable.quantityUnit;
    if (quantityUnit !== CANONICAL_QUANTITY_UNIT) {
      entries.push(
        fatalError(
          "INCOMPATIBLE_UNIT_CONVERSION",
          `Variable "${variableId}" quantity unit must be "${CANONICAL_QUANTITY_UNIT}", received ${JSON.stringify(quantityUnit)}.`,
          {
            fieldPath: `variables[${index}].quantityUnit`,
            source: { value: quantityUnit }
          }
        )
      );
      variablesOk = false;
    }
    const quantityBasis = variable.quantityBasis;
    if (quantityBasis !== CANONICAL_QUANTITY_BASIS) {
      entries.push(
        fatalError(
          "NORMALIZATION_BASIS_CONFLICT",
          `Variable "${variableId}" quantity basis must be "${CANONICAL_QUANTITY_BASIS}", received ${JSON.stringify(quantityBasis)}.`,
          {
            fieldPath: `variables[${index}].quantityBasis`,
            source: { value: quantityBasis }
          }
        )
      );
      variablesOk = false;
    }
  }
  if (!variablesOk) {
    return failure3(entries, null);
  }
  const lowerOk = validateDfiBound(input.dfiLower, "lower", entries);
  const upperOk = validateDfiBound(input.dfiUpper, "upper", entries);
  if (!lowerOk || !upperOk) {
    return failure3(entries, null);
  }
  const lowerBound = input.dfiLower.value;
  const upperBound = input.dfiUpper.value;
  if (lowerBound > upperBound) {
    entries.push(
      fatalError(
        "DFI_LOWER_GT_UPPER",
        `DFI lower bound ${lowerBound} is greater than upper bound ${upperBound}.`,
        { fieldPath: "dfi" }
      )
    );
    return failure3(entries, null);
  }
  const terms = [];
  for (let index = 0; index < variables.length; index += 1) {
    const variable = variables[index];
    terms.push({
      variableId: variable.variableId,
      selectedItemId: variable.selectedItemId,
      coefficient: TERM_COEFFICIENT
    });
  }
  const constraint = {
    id: CONSTRAINT_ID,
    kind: CONSTRAINT_KIND,
    lowerBound,
    upperBound,
    quantityUnit: CANONICAL_QUANTITY_UNIT,
    quantityBasis: CANONICAL_QUANTITY_BASIS,
    terms
  };
  const metadata = {
    generatorVersion: "1.0",
    quantityBasis: CANONICAL_QUANTITY_BASIS,
    termCount: terms.length,
    lowerBound,
    upperBound
  };
  const diagnostics = collectDiagnostics(entries);
  const blocking = diagnostics.filter((e) => e.blocksProgression);
  const warnings = diagnostics.filter((e) => !e.blocksProgression);
  return {
    ok: true,
    constraint,
    diagnostics,
    blocking,
    warnings,
    metadata
  };
}

// calc/formulation/nutrientConstraints/bounds.ts
var DAILY_UNIT_BY_NUTRIENT = Object.freeze({
  cp: "g/day",
  de: "Mcal/day"
});
var UNSUPPORTED_SEMANTICS = /* @__PURE__ */ new Set([
  "range",
  "target",
  "equality"
]);
function isMissing2(value) {
  return value !== null && typeof value === "object" && value.kind === "missing";
}
function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function requireString(value) {
  return typeof value === "string" && value.trim() !== "";
}
function mapRequirementToBounds(requirement, nutrient, context) {
  const entries = [];
  const expectedUnit = DAILY_UNIT_BY_NUTRIENT[nutrient];
  const label = nutrient.toUpperCase();
  if (requirement === void 0 || requirement === null || isMissing2(requirement)) {
    entries.push(
      fatalError(
        nutrient === "cp" ? "MISSING_CP_REQUIREMENT" : "MISSING_DE_REQUIREMENT",
        `${label} requirement is missing; it is not zero-filled.`,
        {
          fieldPath: context.fieldPath,
          animalId: context.animalId,
          feedId: context.feedId
        }
      )
    );
    return { ok: false, bounds: null, diagnostics: entries };
  }
  if (!isRecord(requirement)) {
    entries.push(
      fatalError(
        "INVALID_REQUEST_STRUCTURE",
        `${label} requirement must be a requirement object or the missing sentinel.`,
        { fieldPath: context.fieldPath }
      )
    );
    return { ok: false, bounds: null, diagnostics: entries };
  }
  const semantics = requirement.semantics;
  if (semantics !== "minimum" && semantics !== "maximum") {
    const code = UNSUPPORTED_SEMANTICS.has(semantics) ? "UNSUPPORTED_REQUIREMENT_SEMANTICS" : "UNKNOWN_REQUIREMENT_SEMANTICS";
    entries.push(
      fatalError(
        code,
        `${label} requirement semantics "${String(semantics)}" is not supported for formulation constraints. The approved Requirement<number> contract carries a single value and cannot represent a bound pair or a target; refusing to guess.`,
        {
          fieldPath: `${context.fieldPath}.semantics`,
          source: { value: semantics }
        }
      )
    );
    return { ok: false, bounds: null, diagnostics: entries };
  }
  const value = requirement.value;
  if (typeof value !== "number" || !Number.isFinite(value)) {
    entries.push(
      fatalError(
        "NON_FINITE_NUMERIC_VALUE",
        `${label} requirement value must be a finite number; received ${JSON.stringify(value)}.`,
        { fieldPath: `${context.fieldPath}.value`, source: { value } }
      )
    );
    return { ok: false, bounds: null, diagnostics: entries };
  }
  if (value < 0) {
    entries.push(
      fatalError(
        "NEGATIVE_QUANTITY_OR_ANALYSIS",
        `${label} requirement value must be non-negative; received ${value}.`,
        { fieldPath: `${context.fieldPath}.value`, source: { value } }
      )
    );
    return { ok: false, bounds: null, diagnostics: entries };
  }
  const unit = requirement.unit;
  if (!requireString(unit)) {
    entries.push(
      fatalError(
        "INVALID_REQUEST_STRUCTURE",
        `${label} requirement unit is missing or blank.`,
        { fieldPath: `${context.fieldPath}.unit` }
      )
    );
    return { ok: false, bounds: null, diagnostics: entries };
  }
  const hasDailyDimension = unit.includes("/day");
  if (!hasDailyDimension) {
    const concentration = unit.includes("/kg");
    entries.push(
      fatalError(
        "UNRESOLVED_REQUIREMENT_TIME_BASIS",
        `${label} requirement unit "${unit}" is not a daily total${concentration ? " (it is a concentration); refusing to treat it as a daily requirement." : " and its time dimension is unresolved."} Expected "${expectedUnit}".`,
        {
          fieldPath: `${context.fieldPath}.unit`,
          source: { value: unit }
        }
      )
    );
    return { ok: false, bounds: null, diagnostics: entries };
  }
  if (unit !== expectedUnit) {
    entries.push(
      fatalError(
        "INCOMPATIBLE_UNIT_CONVERSION",
        `${label} requirement unit "${unit}" is not compatible with the ${expectedUnit} expression; no unit conversion is performed here. Expected "${expectedUnit}".`,
        {
          fieldPath: `${context.fieldPath}.unit`,
          source: { value: unit }
        }
      )
    );
    return { ok: false, bounds: null, diagnostics: entries };
  }
  if (requirement.basis !== void 0 && requirement.basis !== "asFed") {
    entries.push(
      fatalError(
        "UNRESOLVED_MEASUREMENT_BASIS",
        `${label} daily-total requirement basis must be "asFed" or undefined; received "${requirement.basis}".`,
        {
          fieldPath: `${context.fieldPath}.basis`,
          source: { value: requirement.basis }
        }
      )
    );
    return { ok: false, bounds: null, diagnostics: entries };
  }
  const bounds = semantics === "minimum" ? {
    lower: value,
    upper: null,
    lowerInclusive: true,
    upperInclusive: true,
    semantics: "minimum"
  } : {
    lower: null,
    upper: value,
    lowerInclusive: true,
    upperInclusive: true,
    semantics: "maximum"
  };
  return { ok: true, bounds, diagnostics: [] };
}

// calc/formulation/nutrientConstraints/builder.ts
function createAccumulator() {
  return { fatal: [], warnings: [] };
}
function addEntry(accumulator, entry) {
  if (entry.blocksProgression) {
    accumulator.fatal.push(entry);
  } else {
    accumulator.warnings.push(entry);
  }
}
function addEntries(accumulator, entries) {
  for (const entry of entries) addEntry(accumulator, entry);
}
function failure4(accumulator, metadata) {
  const diagnostics = collectDiagnostics([
    ...accumulator.fatal,
    ...accumulator.warnings
  ]);
  return {
    ok: false,
    constraint: null,
    diagnostics,
    blocking: diagnostics.filter((entry) => entry.blocksProgression),
    warnings: diagnostics.filter((entry) => !entry.blocksProgression),
    metadata
  };
}
function success(constraint, accumulator, metadata) {
  const diagnostics = collectDiagnostics([
    ...accumulator.fatal,
    ...accumulator.warnings
  ]);
  return {
    ok: true,
    constraint,
    diagnostics,
    blocking: [],
    warnings: diagnostics.filter((entry) => !entry.blocksProgression),
    metadata
  };
}
function isRecord2(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function requireNonEmptyString(value) {
  return typeof value === "string" && value.trim() !== "";
}
function indexBySelectedItemId(items, label, accumulator) {
  const index = /* @__PURE__ */ new Map();
  for (const item of items) {
    if (!requireNonEmptyString(item.selectedItemId)) {
      addEntry(
        accumulator,
        fatalError(
          "INVALID_REQUEST_STRUCTURE",
          `${label} contains an item without a valid selectedItemId.`,
          { fieldPath: label }
        )
      );
      continue;
    }
    if (index.has(item.selectedItemId)) {
      addEntry(
        accumulator,
        fatalError(
          "DUPLICATE_SELECTED_ITEM_ID",
          `Duplicate selected-item id "${item.selectedItemId}" in ${label}.`,
          { fieldPath: label, source: { value: item.selectedItemId } }
        )
      );
      continue;
    }
    index.set(item.selectedItemId, item);
  }
  return index;
}
function validateCoefficient(feed, nutrient, accumulator) {
  const coefficient = nutrient === "cp" ? feed.cp : feed.de;
  const expectedUnit = nutrient === "cp" ? "g/kg" : "Mcal/kg";
  const expectedNumerator = nutrient === "cp" ? "g" : "Mcal";
  if (coefficient == null || typeof coefficient !== "object") {
    addEntry(
      accumulator,
      fatalError(
        "MISSING_NUTRIENT_COEFFICIENT",
        `${nutrient.toUpperCase()} coefficient for selected item "${feed.selectedItemId}" is missing.`,
        {
          feedId: feed.sourceFeedId,
          fieldPath: `coefficients.${feed.selectedItemId}.${nutrient}`
        }
      )
    );
    return null;
  }
  if (coefficient.nutrientId !== nutrient) {
    addEntry(
      accumulator,
      fatalError(
        "UNKNOWN_NUTRIENT_ID",
        `Coefficient nutrient identity "${String(coefficient.nutrientId)}" does not match "${nutrient}" for selected item "${feed.selectedItemId}".`,
        {
          feedId: feed.sourceFeedId,
          fieldPath: `coefficients.${feed.selectedItemId}.nutrientId`,
          source: { value: coefficient.nutrientId }
        }
      )
    );
    return null;
  }
  if (typeof coefficient.value !== "number" || !Number.isFinite(coefficient.value)) {
    addEntry(
      accumulator,
      fatalError(
        "NON_FINITE_NUMERIC_VALUE",
        `${nutrient.toUpperCase()} coefficient for selected item "${feed.selectedItemId}" must be a finite number; received ${JSON.stringify(coefficient.value)}.`,
        {
          feedId: feed.sourceFeedId,
          fieldPath: `coefficients.${feed.selectedItemId}.value`,
          source: { value: coefficient.value }
        }
      )
    );
    return null;
  }
  if (coefficient.value < 0) {
    addEntry(
      accumulator,
      fatalError(
        "NEGATIVE_QUANTITY_OR_ANALYSIS",
        `${nutrient.toUpperCase()} coefficient for selected item "${feed.selectedItemId}" must be non-negative; received ${coefficient.value}.`,
        {
          feedId: feed.sourceFeedId,
          fieldPath: `coefficients.${feed.selectedItemId}.value`,
          source: { value: coefficient.value }
        }
      )
    );
    return null;
  }
  if (coefficient.numeratorUnit !== expectedNumerator || coefficient.denominatorUnit !== "kg" || coefficient.coefficientUnit !== expectedUnit) {
    addEntry(
      accumulator,
      fatalError(
        "INCOMPATIBLE_UNIT_CONVERSION",
        `${nutrient.toUpperCase()} coefficient for selected item "${feed.selectedItemId}" has units ${coefficient.numeratorUnit}/${coefficient.denominatorUnit} (${coefficient.coefficientUnit}), expected ${expectedNumerator}/kg (${expectedUnit}).`,
        {
          feedId: feed.sourceFeedId,
          fieldPath: `coefficients.${feed.selectedItemId}.coefficientUnit`,
          source: {
            value: {
              numeratorUnit: coefficient.numeratorUnit,
              denominatorUnit: coefficient.denominatorUnit,
              coefficientUnit: coefficient.coefficientUnit
            }
          }
        }
      )
    );
    return null;
  }
  if (coefficient.basis !== "asFed") {
    addEntry(
      accumulator,
      fatalError(
        "NORMALIZATION_BASIS_CONFLICT",
        `${nutrient.toUpperCase()} coefficient for selected item "${feed.selectedItemId}" has basis "${String(coefficient.basis)}"; expected "asFed".`,
        {
          feedId: feed.sourceFeedId,
          fieldPath: `coefficients.${feed.selectedItemId}.basis`,
          source: { value: coefficient.basis }
        }
      )
    );
    return null;
  }
  if (typeof coefficient.sourceNormalizedValue !== "number" || !Number.isFinite(coefficient.sourceNormalizedValue)) {
    addEntry(
      accumulator,
      fatalError(
        "NON_FINITE_NUMERIC_VALUE",
        `${nutrient.toUpperCase()} coefficient source-normalized value for selected item "${feed.selectedItemId}" must be a finite number; received ${JSON.stringify(coefficient.sourceNormalizedValue)}.`,
        {
          feedId: feed.sourceFeedId,
          fieldPath: `coefficients.${feed.selectedItemId}.sourceNormalizedValue`,
          source: { value: coefficient.sourceNormalizedValue }
        }
      )
    );
    return null;
  }
  if (coefficient.sourceNormalizedUnit !== expectedUnit || coefficient.sourceNormalizedBasis !== "asFed") {
    addEntry(
      accumulator,
      fatalError(
        "INCOMPATIBLE_UNIT_CONVERSION",
        `${nutrient.toUpperCase()} coefficient source-normalized units for selected item "${feed.selectedItemId}" are ${coefficient.sourceNormalizedUnit} (${coefficient.sourceNormalizedBasis}); expected ${expectedUnit} ("asFed").`,
        {
          feedId: feed.sourceFeedId,
          fieldPath: `coefficients.${feed.selectedItemId}.sourceNormalized`,
          source: {
            value: {
              unit: coefficient.sourceNormalizedUnit,
              basis: coefficient.sourceNormalizedBasis
            }
          }
        }
      )
    );
    return null;
  }
  return coefficient;
}
function validateVariable(variable, accumulator) {
  if (!requireNonEmptyString(variable.variableId) || !requireNonEmptyString(variable.selectedItemId) || !requireNonEmptyString(variable.sourceFeedId)) {
    addEntry(
      accumulator,
      fatalError(
        "INVALID_REQUEST_STRUCTURE",
        "Decision variable is missing a non-empty variableId, selectedItemId, or sourceFeedId.",
        { fieldPath: "variables" }
      )
    );
    return null;
  }
  if (variable.kind !== "feedQuantity" || variable.domain !== "continuous" || variable.quantityUnit !== "kg/day" || variable.quantityBasis !== "kgAsFedPerDay" || variable.coefficientSelectedItemId !== variable.selectedItemId) {
    addEntry(
      accumulator,
      fatalError(
        "UNSUPPORTED_VARIABLE_QUANTITY",
        `Decision variable "${variable.variableId}" has unsupported quantity semantics for nutrient constraints (kind="${variable.kind}", domain="${variable.domain}", quantityUnit="${variable.quantityUnit}", quantityBasis="${variable.quantityBasis}", coefficientSelectedItemId="${variable.coefficientSelectedItemId}").`,
        {
          fieldPath: `variables.${variable.variableId}`,
          source: {
            value: {
              kind: variable.kind,
              domain: variable.domain,
              quantityUnit: variable.quantityUnit,
              quantityBasis: variable.quantityBasis,
              coefficientSelectedItemId: variable.coefficientSelectedItemId
            }
          }
        }
      )
    );
    return null;
  }
  if (typeof variable.lowerBound !== "number" || !Number.isFinite(variable.lowerBound)) {
    addEntry(
      accumulator,
      fatalError(
        "NON_FINITE_NUMERIC_VALUE",
        `Decision variable "${variable.variableId}" lowerBound must be a finite number; received ${JSON.stringify(variable.lowerBound)}.`,
        { fieldPath: `variables.${variable.variableId}.lowerBound` }
      )
    );
    return null;
  }
  if (variable.lowerBound < 0) {
    addEntry(
      accumulator,
      fatalError(
        "NEGATIVE_QUANTITY_OR_ANALYSIS",
        `Decision variable "${variable.variableId}" lowerBound must be non-negative; received ${variable.lowerBound}.`,
        { fieldPath: `variables.${variable.variableId}.lowerBound` }
      )
    );
    return null;
  }
  if (variable.upperBound !== null) {
    if (typeof variable.upperBound !== "number" || !Number.isFinite(variable.upperBound)) {
      addEntry(
        accumulator,
        fatalError(
          "NON_FINITE_NUMERIC_VALUE",
          `Decision variable "${variable.variableId}" upperBound must be null or a finite number; received ${JSON.stringify(variable.upperBound)}.`,
          { fieldPath: `variables.${variable.variableId}.upperBound` }
        )
      );
      return null;
    }
    if (variable.upperBound < 0) {
      addEntry(
        accumulator,
        fatalError(
          "NEGATIVE_QUANTITY_OR_ANALYSIS",
          `Decision variable "${variable.variableId}" upperBound must be non-negative; received ${variable.upperBound}.`,
          { fieldPath: `variables.${variable.variableId}.upperBound` }
        )
      );
      return null;
    }
  }
  return variable;
}
function buildSingle(input, nutrient) {
  const accumulator = createAccumulator();
  const normalized = input.normalized;
  const coefficientsResult = input.coefficients;
  const variablesResult = input.variables;
  if (!isRecord2(normalized) || normalized.quantityBasis !== "kgAsFedPerDay" || !Array.isArray(normalized.feeds)) {
    addEntry(
      accumulator,
      fatalError(
        "INVALID_REQUEST_STRUCTURE",
        "Normalized formulation input is missing, is not an object, or does not use the kgAsFedPerDay basis.",
        {
          fieldPath: "normalized",
          source: {
            value: isRecord2(normalized) ? normalized.quantityBasis : void 0
          }
        }
      )
    );
    return failure4(accumulator, null);
  }
  if (!isRecord2(coefficientsResult) || coefficientsResult.ok !== true) {
    if (isRecord2(coefficientsResult) && Array.isArray(coefficientsResult.diagnostics)) {
      addEntries(
        accumulator,
        coefficientsResult.diagnostics
      );
    }
    addEntry(
      accumulator,
      fatalError(
        "MISSING_COEFFICIENT_SET",
        "Nutrient coefficient generation result is missing, invalid, or not successful.",
        { fieldPath: "coefficients" }
      )
    );
    return failure4(accumulator, null);
  }
  if (coefficientsResult.quantityBasis !== "kgAsFedPerDay") {
    addEntry(
      accumulator,
      fatalError(
        "NORMALIZATION_BASIS_CONFLICT",
        `Coefficient quantity basis is "${String(coefficientsResult.quantityBasis)}"; expected "kgAsFedPerDay".`,
        { fieldPath: "coefficients.quantityBasis" }
      )
    );
    return failure4(accumulator, null);
  }
  if (!Array.isArray(coefficientsResult.feeds) || coefficientsResult.feeds.length === 0) {
    addEntry(
      accumulator,
      fatalError(
        "EMPTY_FEED_LIST",
        "Nutrient coefficient set contains no feeds.",
        { fieldPath: "coefficients.feeds" }
      )
    );
    return failure4(accumulator, null);
  }
  if (!isRecord2(variablesResult) || variablesResult.ok !== true) {
    if (isRecord2(variablesResult) && Array.isArray(variablesResult.diagnostics)) {
      addEntries(
        accumulator,
        variablesResult.diagnostics
      );
    }
    addEntry(
      accumulator,
      fatalError(
        "MISSING_VARIABLE_SET",
        "Decision variable generation result is missing, invalid, or not successful.",
        { fieldPath: "variables" }
      )
    );
    return failure4(accumulator, null);
  }
  if (variablesResult.quantityBasis !== "kgAsFedPerDay") {
    addEntry(
      accumulator,
      fatalError(
        "NORMALIZATION_BASIS_CONFLICT",
        `Variable quantity basis is "${String(variablesResult.quantityBasis)}"; expected "kgAsFedPerDay".`,
        { fieldPath: "variables.quantityBasis" }
      )
    );
    return failure4(accumulator, null);
  }
  if (!Array.isArray(variablesResult.variables) || variablesResult.variables.length === 0) {
    addEntry(
      accumulator,
      fatalError(
        "EMPTY_FEED_LIST",
        "Decision variable set contains no variables.",
        { fieldPath: "variables.variables" }
      )
    );
    return failure4(accumulator, null);
  }
  const normalizedFeeds = normalized.feeds;
  const coefficientFeeds = coefficientsResult.feeds;
  const variables = variablesResult.variables;
  if (normalizedFeeds.length !== coefficientFeeds.length || normalizedFeeds.length !== variables.length) {
    addEntry(
      accumulator,
      fatalError(
        "INCONSISTENT_REQUEST_COMPLETENESS",
        `Normalized feed count (${normalizedFeeds.length}), coefficient feed count (${coefficientFeeds.length}), and variable count (${variables.length}) differ; refusing to associate terms by position.`,
        { fieldPath: "inputs.counts" }
      )
    );
    return failure4(accumulator, null);
  }
  const normalizedById = /* @__PURE__ */ new Map();
  for (const feed of normalizedFeeds) {
    if (!requireNonEmptyString(feed.itemId) || !requireNonEmptyString(feed.feedId)) {
      addEntry(
        accumulator,
        fatalError(
          "INVALID_REQUEST_STRUCTURE",
          "Normalized feed entry is missing a non-empty itemId or feedId.",
          { fieldPath: "normalized.feeds" }
        )
      );
      continue;
    }
    if (normalizedById.has(feed.itemId)) {
      addEntry(
        accumulator,
        fatalError(
          "DUPLICATE_SELECTED_ITEM_ID",
          `Duplicate selected-item id "${feed.itemId}" in normalized feeds.`,
          { fieldPath: "normalized.feeds", source: { value: feed.itemId } }
        )
      );
      continue;
    }
    normalizedById.set(feed.itemId, feed);
  }
  const coefficientById = indexBySelectedItemId(
    coefficientFeeds,
    "coefficients",
    accumulator
  );
  const variableById = indexBySelectedItemId(
    variables,
    "variables",
    accumulator
  );
  const variableIds = /* @__PURE__ */ new Set();
  for (const variable of variables) {
    if (!requireNonEmptyString(variable.variableId)) continue;
    if (variableIds.has(variable.variableId)) {
      addEntry(
        accumulator,
        fatalError(
          "DUPLICATE_SELECTED_ITEM_ID",
          `Duplicate decision-variable id "${variable.variableId}".`,
          { fieldPath: "variables", source: { value: variable.variableId } }
        )
      );
      continue;
    }
    variableIds.add(variable.variableId);
  }
  for (const feed of normalizedFeeds) {
    if (!requireNonEmptyString(feed.itemId)) continue;
    if (!coefficientById.has(feed.itemId)) {
      addEntry(
        accumulator,
        fatalError(
          "MISSING_COEFFICIENT_VARIABLE_ASSOCIATION",
          `No nutrient coefficient for selected item "${feed.itemId}".`,
          { fieldPath: "coefficients" }
        )
      );
    }
    if (!variableById.has(feed.itemId)) {
      addEntry(
        accumulator,
        fatalError(
          "MISSING_COEFFICIENT_VARIABLE_ASSOCIATION",
          `No decision variable for selected item "${feed.itemId}".`,
          { fieldPath: "variables" }
        )
      );
    }
  }
  for (const feed of coefficientFeeds) {
    if (!requireNonEmptyString(feed.selectedItemId)) continue;
    if (!variableById.has(feed.selectedItemId)) {
      addEntry(
        accumulator,
        fatalError(
          "UNKNOWN_COEFFICIENT_ITEM_ID",
          `Coefficient references an unknown selected item "${feed.selectedItemId}".`,
          {
            feedId: feed.sourceFeedId,
            fieldPath: `coefficients.${feed.selectedItemId}`
          }
        )
      );
    }
  }
  for (const variable of variables) {
    if (!requireNonEmptyString(variable.selectedItemId)) continue;
    if (!coefficientById.has(variable.selectedItemId)) {
      addEntry(
        accumulator,
        fatalError(
          "MISSING_COEFFICIENT_VARIABLE_ASSOCIATION",
          `Decision variable "${variable.variableId}" references selected item "${variable.selectedItemId}" with no nutrient coefficient.`,
          { fieldPath: `variables.${variable.variableId}` }
        )
      );
    }
  }
  for (const feed of normalizedFeeds) {
    if (!requireNonEmptyString(feed.itemId)) continue;
    const coefficient = coefficientById.get(feed.itemId);
    const variable = variableById.get(feed.itemId);
    if (coefficient === void 0 || variable === void 0) continue;
    if (coefficient.sourceFeedId !== feed.feedId || variable.sourceFeedId !== feed.feedId) {
      addEntry(
        accumulator,
        fatalError(
          "INCONSISTENT_SELECTED_ITEM_IDENTITY",
          `Selected item "${feed.itemId}" has conflicting source feed ids (normalized "${feed.feedId}", coefficient "${coefficient.sourceFeedId}", variable "${variable.sourceFeedId}").`,
          { feedId: feed.feedId, fieldPath: "selectedItemIdentity" }
        )
      );
    }
  }
  if (accumulator.fatal.length > 0) return failure4(accumulator, null);
  const terms = [];
  for (const variable of variables) {
    const feed = coefficientById.get(variable.selectedItemId);
    if (feed === void 0) continue;
    const coefficient = validateCoefficient(feed, nutrient, accumulator);
    if (coefficient === null) continue;
    const validatedVariable = validateVariable(variable, accumulator);
    if (validatedVariable === null) continue;
    if (validatedVariable.sourceFeedId !== feed.sourceFeedId) {
      addEntry(
        accumulator,
        fatalError(
          "INCONSISTENT_SELECTED_ITEM_IDENTITY",
          `Selected item "${validatedVariable.selectedItemId}" has conflicting source feed ids (coefficient "${feed.sourceFeedId}", variable "${validatedVariable.sourceFeedId}").`,
          { feedId: feed.sourceFeedId, fieldPath: "selectedItemIdentity" }
        )
      );
      continue;
    }
    terms.push({
      variableId: validatedVariable.variableId,
      selectedItemId: validatedVariable.selectedItemId,
      sourceFeedId: validatedVariable.sourceFeedId,
      coefficient: coefficient.value,
      coefficientUnit: coefficient.coefficientUnit,
      coefficientBasis: coefficient.basis,
      sourceNormalizedValue: coefficient.sourceNormalizedValue,
      sourceNormalizedUnit: coefficient.sourceNormalizedUnit,
      sourceNormalizedBasis: coefficient.sourceNormalizedBasis
    });
  }
  if (accumulator.fatal.length > 0) return failure4(accumulator, null);
  if (terms.length !== variables.length) {
    addEntry(
      accumulator,
      fatalError(
        "INCONSISTENT_REQUEST_COMPLETENESS",
        `Expected ${variables.length} nutrient terms but produced ${terms.length}.`,
        { fieldPath: "terms" }
      )
    );
    return failure4(accumulator, null);
  }
  const requirementField = nutrient === "cp" ? "cpRequirement" : "deRequirement";
  const requirement = nutrient === "cp" ? normalized.cpRequirement : normalized.deRequirement;
  const mapped = mapRequirementToBounds(requirement, nutrient, {
    fieldPath: `normalized.${requirementField}`
  });
  addEntries(accumulator, mapped.diagnostics);
  if (!mapped.ok || mapped.bounds === null) return failure4(accumulator, null);
  const requirementSource = requirement;
  const constraint = {
    id: nutrient === "cp" ? "cp-daily-total" : "de-daily-total",
    kind: "nutrient",
    nutrient,
    bounds: mapped.bounds,
    expressionUnit: nutrient === "cp" ? "g/day" : "Mcal/day",
    quantityBasis: "kgAsFedPerDay",
    terms,
    provenance: {
      generatorVersion: "1.0",
      canonicalQuantityBasis: "kgAsFedPerDay",
      requirement: {
        nutrient,
        semantics: mapped.bounds.semantics,
        value: requirementSource.value,
        unit: requirementSource.unit,
        timeBasis: "dailyTotal",
        basis: requirementSource.basis === "DM" ? void 0 : requirementSource.basis,
        source: requirementSource.source,
        horse: normalized.horse
      },
      coefficientCount: terms.length
    }
  };
  const buildMetadata3 = {
    generatorVersion: "1.0",
    nutrient,
    semantics: mapped.bounds.semantics,
    lowerBound: mapped.bounds.lower,
    upperBound: mapped.bounds.upper,
    expressionUnit: constraint.expressionUnit,
    quantityBasis: "kgAsFedPerDay",
    termCount: terms.length,
    coefficientCount: terms.length
  };
  return success(constraint, accumulator, buildMetadata3);
}
function buildCrudeProteinConstraint(input) {
  return buildSingle(input, "cp");
}
function buildDigestibleEnergyConstraint(input) {
  return buildSingle(input, "de");
}
function buildHorseNutrientConstraints(input) {
  const cpResult = buildCrudeProteinConstraint(input);
  const deResult = buildDigestibleEnergyConstraint(input);
  const diagnostics = collectDiagnostics(
    cpResult.diagnostics,
    deResult.diagnostics
  );
  const blocking = diagnostics.filter((entry) => entry.blocksProgression);
  const warnings = diagnostics.filter((entry) => !entry.blocksProgression);
  if (cpResult.ok && deResult.ok && blocking.length === 0) {
    const metadata = {
      generatorVersion: "1.0",
      quantityBasis: "kgAsFedPerDay",
      constraintCount: 2,
      cpTermCount: cpResult.constraint.terms.length,
      deTermCount: deResult.constraint.terms.length
    };
    return {
      ok: true,
      constraints: { cp: cpResult.constraint, de: deResult.constraint },
      diagnostics,
      blocking: [],
      warnings,
      metadata
    };
  }
  return {
    ok: false,
    constraints: null,
    diagnostics,
    blocking,
    warnings,
    metadata: null
  };
}

// calc/formulation/model/validation/rational.ts
var ZERO = Object.freeze({ numerator: 0n, denominator: 1n });
var ONE = Object.freeze({ numerator: 1n, denominator: 1n });
function gcd(a, b) {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const remainder = x % y;
    x = y;
    y = remainder;
  }
  return x;
}
function normalize(numerator, denominator) {
  if (denominator < 0n) {
    return Object.freeze({
      numerator: -numerator,
      denominator: -denominator
    });
  }
  const divisor = gcd(numerator, denominator);
  return Object.freeze({
    numerator: numerator / divisor,
    denominator: denominator / divisor
  });
}
function rationalZero() {
  return ZERO;
}
function rationalFromNumber(value) {
  if (typeof value !== "number" || !Number.isFinite(value) || value === 0) {
    return value === 0 ? ZERO : null;
  }
  const match = /^([+-]?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(
    value.toString()
  );
  if (match === null) return null;
  const sign = match[1] === "-" ? -1n : 1n;
  const integer = match[2] ?? "0";
  const fraction = match[3] ?? "";
  const exponent = Number(match[4] ?? "0");
  if (!Number.isSafeInteger(exponent)) return null;
  let numerator = BigInt(`${integer}${fraction}`);
  let denominator = 10n ** BigInt(fraction.length);
  if (exponent > 0) {
    numerator *= 10n ** BigInt(exponent);
  } else if (exponent < 0) {
    denominator *= 10n ** BigInt(-exponent);
  }
  return normalize(sign * numerator, denominator);
}
function rationalAdd(left, right) {
  return normalize(
    left.numerator * right.denominator + right.numerator * left.denominator,
    left.denominator * right.denominator
  );
}
function rationalMultiply(left, right) {
  return normalize(
    left.numerator * right.numerator,
    left.denominator * right.denominator
  );
}
function rationalDivide(left, right) {
  if (right.numerator === 0n) return null;
  return normalize(
    left.numerator * right.denominator,
    left.denominator * right.numerator
  );
}
function rationalCompare(left, right) {
  const lhs = left.numerator * right.denominator;
  const rhs = right.numerator * left.denominator;
  return lhs < rhs ? -1 : lhs > rhs ? 1 : 0;
}
function rationalIsZero(value) {
  return value.numerator === 0n;
}
function rationalIsPositive(value) {
  return value.numerator > 0n;
}
function rationalIsNegative(value) {
  return value.numerator < 0n;
}
function rationalGreaterThan(left, right) {
  return rationalCompare(left, right) > 0;
}
function rationalLessThan(left, right) {
  return rationalCompare(left, right) < 0;
}

// calc/formulation/model/validation/analysis.ts
function unknownAnalysis(notes) {
  return {
    feasibility: "unknown",
    objective: {
      status: "unknown",
      unboundedSides: [],
      boundedForDirection: "unknown"
    },
    regionBounded: "unknown",
    method: "exact-rational-interval-arithmetic",
    notes
  };
}
function buildAnalysisInput(model) {
  const variables = [];
  for (const variable of model.variables) {
    const lower = rationalFromNumber(variable.lowerBound);
    if (lower === null) return null;
    if (variable.upperBound === null) {
      variables.push({ variableId: variable.variableId, lower, upper: null });
      continue;
    }
    const upper = rationalFromNumber(variable.upperBound);
    if (upper === null) return null;
    variables.push({ variableId: variable.variableId, lower, upper });
  }
  const variableIndexes = new Map(
    variables.map((variable, index) => [variable.variableId, index])
  );
  const constraints = [];
  for (const constraint of model.constraints) {
    const terms = [];
    for (const term of constraint.terms) {
      const index = variableIndexes.get(term.variableId);
      const coefficient = rationalFromNumber(term.coefficient);
      if (index === void 0 || coefficient === null) return null;
      terms.push({ variableIndex: index, coefficient });
    }
    if (constraint.kind === "daily-feed-intake") {
      const dfi = constraint;
      const lower2 = rationalFromNumber(dfi.lowerBound);
      const upper2 = rationalFromNumber(dfi.upperBound);
      if (lower2 === null && upper2 === null) return null;
      constraints.push({
        id: dfi.id,
        terms,
        lower: lower2,
        upper: upper2
      });
      continue;
    }
    const nutrient = constraint;
    const lower = nutrient.bounds.lower === null ? null : rationalFromNumber(nutrient.bounds.lower);
    const upper = nutrient.bounds.upper === null ? null : rationalFromNumber(nutrient.bounds.upper);
    if (nutrient.bounds.lower !== null && lower === null || nutrient.bounds.upper !== null && upper === null) {
      return null;
    }
    constraints.push({ id: nutrient.id, terms, lower, upper });
  }
  return { variables, constraints, objective: model.objective };
}
function tightenBounds(variables, constraints) {
  const lowers = variables.map((variable) => variable.lower);
  const uppers = variables.map((variable) => variable.upper);
  const maxIterations = Math.max(
    100,
    variables.length * Math.max(1, constraints.length) * 4
  );
  let converged = false;
  for (let iteration = 0; iteration < maxIterations; iteration += 1) {
    let changed = false;
    for (const constraint of constraints) {
      for (const term of constraint.terms) {
        const coefficient = term.coefficient;
        if (rationalIsZero(coefficient)) continue;
        if (rationalIsNegative(coefficient)) {
          continue;
        }
        if (constraint.upper === null) continue;
        const candidate2 = rationalDivide(constraint.upper, coefficient);
        if (candidate2 === null) continue;
        const current = uppers[term.variableIndex];
        if (current === void 0 || current === null || rationalLessThan(candidate2, current)) {
          uppers[term.variableIndex] = candidate2;
          changed = true;
        }
      }
    }
    if (!changed) {
      converged = true;
      break;
    }
  }
  return { lowers, uppers, converged };
}
function constraintRange(constraint, bounds) {
  let min = rationalZero();
  let max = rationalZero();
  let supported = true;
  let unboundedAbove = false;
  for (const term of constraint.terms) {
    const coefficient = term.coefficient;
    if (rationalIsZero(coefficient)) continue;
    if (rationalIsNegative(coefficient)) {
      supported = false;
      continue;
    }
    const lower = bounds.lowers[term.variableIndex];
    if (lower === void 0) {
      supported = false;
      continue;
    }
    min = rationalAdd(min, rationalMultiply(coefficient, lower));
    const upper = bounds.uppers[term.variableIndex];
    if (upper === void 0) {
      supported = false;
      continue;
    }
    if (upper === null) {
      if (rationalIsPositive(coefficient)) unboundedAbove = true;
    } else {
      max = rationalAdd(max, rationalMultiply(coefficient, upper));
    }
  }
  return { min, max: unboundedAbove ? null : max, supported };
}
function analyzeFeasibility(constraints, bounds) {
  const notes = [];
  for (let index = 0; index < bounds.lowers.length; index += 1) {
    const lower = bounds.lowers[index];
    const upper = bounds.uppers[index];
    if (lower !== void 0 && upper !== void 0 && upper !== null && rationalGreaterThan(lower, upper)) {
      return {
        status: "proven-infeasible",
        notes: [
          `Variable "${index}" has a lower bound greater than its tightened upper bound.`
        ]
      };
    }
  }
  for (const constraint of constraints) {
    const range = constraintRange(constraint, bounds);
    if (!range.supported) {
      notes.push(
        `Constraint "${constraint.id}" contains an unsupported coefficient sign; feasibility is unknown.`
      );
      continue;
    }
    if (constraint.upper !== null && rationalGreaterThan(range.min, constraint.upper)) {
      return {
        status: "proven-infeasible",
        notes: [
          `Constraint "${constraint.id}" has a minimum possible expression greater than its upper bound.`
        ]
      };
    }
    if (constraint.lower !== null && range.max !== null && rationalLessThan(range.max, constraint.lower)) {
      return {
        status: "proven-infeasible",
        notes: [
          `Constraint "${constraint.id}" has a maximum possible expression less than its lower bound.`
        ]
      };
    }
  }
  if (!bounds.converged) {
    notes.push(
      "Bound tightening did not converge; feasibility is unknown, not proven feasible."
    );
  } else {
    notes.push(
      "No contradiction was proven; feasibility is unknown, not proven feasible."
    );
  }
  return { status: "unknown", notes };
}
function analyzeObjective(objective, variables, bounds) {
  const notes = [];
  const indexes = new Map(
    variables.map((variable, index) => [variable.variableId, index])
  );
  if (objective.policy === "feasibility") {
    if (objective.terms.length === 0) {
      return {
        status: "bounded",
        unboundedSides: [],
        boundedForDirection: true
      };
    }
    notes.push(
      "A feasibility-only objective contains terms; boundedness is unknown."
    );
    return {
      status: "unknown",
      unboundedSides: [],
      boundedForDirection: "unknown"
    };
  }
  const sides = /* @__PURE__ */ new Set();
  let possiblyUnbounded = false;
  let hasNonzeroTerm = false;
  for (const term of objective.terms) {
    const index = indexes.get(term.variableId);
    const coefficient = rationalFromNumber(term.coefficient);
    if (index === void 0 || coefficient === null) {
      notes.push(
        "An objective term references an unknown variable or a non-finite coefficient; boundedness is unknown."
      );
      return {
        status: "unknown",
        unboundedSides: [],
        boundedForDirection: "unknown"
      };
    }
    if (rationalIsZero(coefficient)) continue;
    hasNonzeroTerm = true;
    const upper = bounds.uppers[index];
    if (upper === null) {
      if (bounds.converged) {
        sides.add(rationalIsPositive(coefficient) ? "above" : "below");
      } else {
        possiblyUnbounded = true;
      }
    }
  }
  if (!hasNonzeroTerm) {
    return {
      status: "bounded",
      unboundedSides: [],
      boundedForDirection: true,
      notes: [
        "The objective has no nonzero terms; it is constant and bounded."
      ]
    };
  }
  if (sides.size > 0) {
    const problematic = objective.direction === "minimize" ? "below" : "above";
    const unboundedSide = sides.has(problematic) ? problematic : sides.values().next().value;
    const sideList = [...sides];
    return {
      status: "unbounded",
      unboundedSides: sideList,
      unboundedSide,
      boundedForDirection: sides.has(problematic) ? false : true,
      notes: [
        `The objective is unbounded ${sideList.map((side) => side === "below" ? "below" : "above").join(" and ")}; this does not by itself fail validation.`
      ]
    };
  }
  if (possiblyUnbounded) {
    notes.push(
      "Bound tightening did not converge and an objective variable has an unbounded upper bound; boundedness is unknown."
    );
    return {
      status: "unknown",
      unboundedSides: [],
      boundedForDirection: "unknown"
    };
  }
  return {
    status: "bounded",
    unboundedSides: [],
    boundedForDirection: true,
    notes: ["The objective is bounded over the tightened variable bounds."]
  };
}
function analyzeFormulationModel(model) {
  const input = buildAnalysisInput(model);
  if (input === null) {
    return unknownAnalysis([
      "Model data could not be represented in exact rational arithmetic."
    ]);
  }
  const bounds = tightenBounds(input.variables, input.constraints);
  const feasibility = analyzeFeasibility(input.constraints, bounds);
  const objective = analyzeObjective(input.objective, input.variables, bounds);
  const regionBounded = bounds.converged ? bounds.uppers.every((upper) => upper !== null) : "unknown";
  const notes = [
    ...feasibility.notes,
    ...objective.notes ?? [],
    bounds.converged ? "Bound tightening used constraint upper bounds with non-negative coefficients." : "Bound tightening was incomplete; analysis results may be unknown."
  ];
  return {
    feasibility: feasibility.status,
    objective,
    regionBounded,
    method: "exact-rational-interval-arithmetic",
    notes
  };
}

// calc/formulation/model/validation/validate.ts
function makeEntry(code, message, severity, context = {}) {
  return {
    code,
    severity,
    feedId: context.feedId,
    animalId: context.animalId,
    fieldPath: context.fieldPath,
    message,
    blocksProgression: severity === "fatal",
    ...context.source !== void 0 ? { source: context.source } : {},
    ...context.modelId !== void 0 ? { modelId: context.modelId } : {},
    ...context.variableId !== void 0 ? { variableId: context.variableId } : {},
    ...context.constraintId !== void 0 ? { constraintId: context.constraintId } : {},
    ...context.objectiveId !== void 0 ? { objectiveId: context.objectiveId } : {},
    ...context.expected !== void 0 ? { expected: context.expected } : {},
    ...context.actual !== void 0 ? { actual: context.actual } : {},
    ...context.expectedUnit !== void 0 ? { expectedUnit: context.expectedUnit } : {},
    ...context.actualUnit !== void 0 ? { actualUnit: context.actualUnit } : {},
    ...context.basis !== void 0 ? { basis: context.basis } : {}
  };
}
function asRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function isNonEmptyString(value) {
  return typeof value === "string" && value.trim() !== "";
}
function isFiniteNumber3(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function isNullableFiniteNumber(value) {
  return value === null || isFiniteNumber3(value);
}
function isBoolean(value) {
  return typeof value === "boolean";
}
function unknown(notes) {
  return unknownAnalysis(notes);
}
function finalize(entries, model, analysis) {
  const diagnostics = collectDiagnostics(entries);
  const blocking = diagnostics.filter((entry) => entry.blocksProgression);
  const warnings = diagnostics.filter((entry) => !entry.blocksProgression);
  if (blocking.length > 0 || model === null) {
    return {
      ok: false,
      valid: false,
      model: null,
      diagnostics,
      blocking,
      warnings,
      analysis
    };
  }
  return {
    ok: true,
    valid: true,
    model,
    diagnostics,
    blocking: [],
    warnings,
    analysis
  };
}
function checkMetadata(metadata, variableCount, constraintCount, objectivePolicy, entries) {
  const record = asRecord(metadata);
  if (record === null) {
    entries.push(
      makeEntry("INVALID_MODEL_INPUT", "metadata must be an object.", "fatal", {
        fieldPath: "metadata"
      })
    );
    return;
  }
  if (record.assemblyVersion !== "1.0") {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        `Unsupported model assembly version ${JSON.stringify(record.assemblyVersion)}; expected "1.0".`,
        "fatal",
        {
          fieldPath: "metadata.assemblyVersion",
          expected: "1.0",
          actual: record.assemblyVersion
        }
      )
    );
  }
  if (record.canonicalQuantityBasis !== "kgAsFedPerDay") {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        `Unsupported canonical quantity basis ${JSON.stringify(
          record.canonicalQuantityBasis
        )}; expected "kgAsFedPerDay".`,
        "fatal",
        {
          fieldPath: "metadata.canonicalQuantityBasis",
          expected: "kgAsFedPerDay",
          actual: record.canonicalQuantityBasis
        }
      )
    );
  }
  if (record.variableCount !== variableCount) {
    entries.push(
      makeEntry(
        "INCONSISTENT_MODEL_IDENTITY",
        "metadata.variableCount does not match the variables array.",
        "fatal",
        {
          fieldPath: "metadata.variableCount",
          expected: variableCount,
          actual: record.variableCount
        }
      )
    );
  }
  if (record.constraintCount !== constraintCount) {
    entries.push(
      makeEntry(
        "INCONSISTENT_MODEL_IDENTITY",
        "metadata.constraintCount does not match the constraints array.",
        "fatal",
        {
          fieldPath: "metadata.constraintCount",
          expected: constraintCount,
          actual: record.constraintCount
        }
      )
    );
  }
  if (record.objectivePolicy !== objectivePolicy) {
    entries.push(
      makeEntry(
        "INCONSISTENT_MODEL_IDENTITY",
        "metadata.objectivePolicy does not match the objective policy.",
        "fatal",
        {
          fieldPath: "metadata.objectivePolicy",
          expected: objectivePolicy,
          actual: record.objectivePolicy
        }
      )
    );
  }
  const provenance = asRecord(record.provenance);
  if (provenance === null) {
    entries.push(
      makeEntry(
        "INCONSISTENT_MODEL_IDENTITY",
        "metadata.provenance must be an object.",
        "fatal",
        {
          fieldPath: "metadata.provenance"
        }
      )
    );
    return;
  }
  const expectedProvenance = {
    variables: "phase-08-decision-variables",
    dfi: "phase-09-daily-feed-intake",
    nutrients: "phase-10-cp-de"
  };
  for (const key of Object.keys(expectedProvenance)) {
    if (provenance[key] !== expectedProvenance[key]) {
      entries.push(
        makeEntry(
          "INCONSISTENT_MODEL_IDENTITY",
          `metadata.provenance.${key} does not match the expected Phase pipeline provenance.`,
          "fatal",
          {
            fieldPath: `metadata.provenance.${key}`,
            expected: expectedProvenance[key],
            actual: provenance[key]
          }
        )
      );
    }
  }
  if (!isNonEmptyString(provenance.objective)) {
    entries.push(
      makeEntry(
        "INCONSISTENT_MODEL_IDENTITY",
        "metadata.provenance.objective must be a non-empty string.",
        "fatal",
        {
          fieldPath: "metadata.provenance.objective",
          actual: provenance.objective
        }
      )
    );
  }
}
function checkVariables(variables, entries) {
  if (variables.length === 0) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "A formulation model must contain at least one variable.",
        "fatal",
        {
          fieldPath: "variables"
        }
      )
    );
    return;
  }
  const variableIds = /* @__PURE__ */ new Set();
  const selectedItemIds = /* @__PURE__ */ new Set();
  for (let index = 0; index < variables.length; index += 1) {
    const record = asRecord(variables[index]);
    if (record === null) {
      entries.push(
        makeEntry(
          "INVALID_MODEL_INPUT",
          `Variable at index ${index} must be an object.`,
          "fatal",
          {
            fieldPath: `variables[${index}]`
          }
        )
      );
      continue;
    }
    const variableId = record.variableId;
    if (!isNonEmptyString(variableId)) {
      entries.push(
        makeEntry(
          "INVALID_MODEL_INPUT",
          "Variable id must be a non-empty string.",
          "fatal",
          {
            fieldPath: `variables[${index}].variableId`,
            actual: variableId
          }
        )
      );
    } else if (variableIds.has(variableId)) {
      entries.push(
        makeEntry(
          "DUPLICATE_MODEL_ID",
          `Duplicate variable id "${variableId}".`,
          "fatal",
          {
            variableId,
            fieldPath: `variables[${index}].variableId`,
            expected: "unique variable id",
            actual: variableId
          }
        )
      );
    } else {
      variableIds.add(variableId);
    }
    const safeVariableId = isNonEmptyString(variableId) ? variableId : "";
    const selectedItemId = record.selectedItemId;
    if (!isNonEmptyString(selectedItemId)) {
      entries.push(
        makeEntry(
          "INVALID_MODEL_INPUT",
          "Variable selectedItemId must be a non-empty string.",
          "fatal",
          {
            fieldPath: `variables[${index}].selectedItemId`,
            actual: selectedItemId
          }
        )
      );
    } else if (selectedItemIds.has(selectedItemId)) {
      entries.push(
        makeEntry(
          "DUPLICATE_MODEL_ID",
          `Duplicate selectedItemId "${selectedItemId}".`,
          "fatal",
          {
            variableId: safeVariableId,
            fieldPath: `variables[${index}].selectedItemId`,
            expected: "unique selectedItemId",
            actual: selectedItemId
          }
        )
      );
    } else {
      selectedItemIds.add(selectedItemId);
    }
    const safeSelectedItemId = isNonEmptyString(selectedItemId) ? selectedItemId : "";
    if (safeVariableId === "" || safeSelectedItemId === "") continue;
    if (!isNonEmptyString(record.sourceFeedId)) {
      entries.push(
        makeEntry(
          "INVALID_MODEL_INPUT",
          "Variable sourceFeedId must be a non-empty string.",
          "fatal",
          {
            variableId: safeVariableId,
            fieldPath: `variables[${index}].sourceFeedId`,
            actual: record.sourceFeedId
          }
        )
      );
    }
    if (record.kind !== "feedQuantity" || record.domain !== "continuous" || record.quantityUnit !== "kg/day" || record.quantityBasis !== "kgAsFedPerDay") {
      entries.push(
        makeEntry(
          "UNSUPPORTED_VARIABLE_QUANTITY",
          `Variable "${safeVariableId}" has unsupported kind/domain/quantity unit/basis.`,
          "fatal",
          {
            variableId: safeVariableId,
            fieldPath: `variables[${index}]`,
            expected: {
              kind: "feedQuantity",
              domain: "continuous",
              quantityUnit: "kg/day",
              quantityBasis: "kgAsFedPerDay"
            },
            actual: {
              kind: record.kind,
              domain: record.domain,
              quantityUnit: record.quantityUnit,
              quantityBasis: record.quantityBasis
            }
          }
        )
      );
    }
    if (record.coefficientSelectedItemId !== safeSelectedItemId) {
      entries.push(
        makeEntry(
          "INCONSISTENT_MODEL_IDENTITY",
          `Variable "${safeVariableId}" coefficientSelectedItemId does not match selectedItemId.`,
          "fatal",
          {
            variableId: safeVariableId,
            fieldPath: `variables[${index}].coefficientSelectedItemId`,
            expected: safeSelectedItemId,
            actual: record.coefficientSelectedItemId
          }
        )
      );
    }
    const lower = record.lowerBound;
    if (!isFiniteNumber3(lower)) {
      entries.push(
        makeEntry(
          "NON_FINITE_NUMERIC_VALUE",
          `Variable "${safeVariableId}" lowerBound must be finite.`,
          "fatal",
          {
            variableId: safeVariableId,
            fieldPath: `variables[${index}].lowerBound`,
            actual: lower
          }
        )
      );
    } else if (lower < 0) {
      entries.push(
        makeEntry(
          "INVALID_MODEL_BOUNDS",
          `Variable "${safeVariableId}" has a negative lower bound.`,
          "fatal",
          {
            variableId: safeVariableId,
            fieldPath: `variables[${index}].lowerBound`,
            expected: ">= 0",
            actual: lower
          }
        )
      );
    }
    const upper = record.upperBound;
    if (upper !== null) {
      if (!isFiniteNumber3(upper)) {
        entries.push(
          makeEntry(
            "NON_FINITE_NUMERIC_VALUE",
            `Variable "${safeVariableId}" upperBound must be finite or null.`,
            "fatal",
            {
              variableId: safeVariableId,
              fieldPath: `variables[${index}].upperBound`,
              actual: upper
            }
          )
        );
      } else if (isFiniteNumber3(lower) && upper < lower) {
        entries.push(
          makeEntry(
            "INVALID_MODEL_BOUNDS",
            `Variable "${safeVariableId}" upperBound is less than lowerBound.`,
            "fatal",
            {
              variableId: safeVariableId,
              fieldPath: `variables[${index}].upperBound`,
              expected: ">= lowerBound",
              actual: upper
            }
          )
        );
      }
    }
  }
}
function buildVariableRecords(variables) {
  const map = /* @__PURE__ */ new Map();
  for (const variable of variables) {
    const record = asRecord(variable);
    if (record === null) continue;
    const variableId = record.variableId;
    if (isNonEmptyString(variableId) && !map.has(variableId)) {
      map.set(variableId, record);
    }
  }
  return map;
}
function checkConstraintList(constraints, variablesById, entries) {
  if (constraints.length !== 3) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "A formulation model must contain exactly three constraints.",
        "fatal",
        {
          fieldPath: "constraints",
          expected: 3,
          actual: constraints.length
        }
      )
    );
  }
  const expectedIds = [
    "dfi-total",
    "cp-daily-total",
    "de-daily-total"
  ];
  for (let index = 0; index < Math.min(constraints.length, 3); index += 1) {
    const record = asRecord(constraints[index]);
    if (record === null) {
      entries.push(
        makeEntry(
          "INVALID_MODEL_INPUT",
          `Constraint at index ${index} must be an object.`,
          "fatal",
          {
            fieldPath: `constraints[${index}]`
          }
        )
      );
      continue;
    }
    if (record.id !== expectedIds[index]) {
      entries.push(
        makeEntry(
          "INVALID_MODEL_INPUT",
          `Constraint at index ${index} has an unexpected id.`,
          "fatal",
          {
            fieldPath: `constraints[${index}].id`,
            expected: expectedIds[index],
            actual: record.id
          }
        )
      );
    }
  }
  if (constraints.length === 3) {
    checkDfi(constraints[0], variablesById, entries);
    checkNutrient(constraints[1], "cp", variablesById, entries);
    checkNutrient(constraints[2], "de", variablesById, entries);
  }
}
function checkDfi(constraint, variablesById, entries) {
  const record = asRecord(constraint);
  if (record === null) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "DFI constraint must be an object.",
        "fatal",
        {
          fieldPath: "constraints[0]"
        }
      )
    );
    return;
  }
  if (record.id !== "dfi-total" || record.kind !== "daily-feed-intake") {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "The first constraint must be dfi-total / daily-feed-intake.",
        "fatal",
        {
          fieldPath: "constraints[0]",
          expected: { id: "dfi-total", kind: "daily-feed-intake" },
          actual: { id: record.id, kind: record.kind }
        }
      )
    );
  }
  if (record.quantityUnit !== "kg/day" || record.quantityBasis !== "kgAsFedPerDay") {
    entries.push(
      makeEntry(
        "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
        "DFI constraint must use kg/day and kgAsFedPerDay.",
        "fatal",
        {
          fieldPath: "constraints[0]",
          expected: { quantityUnit: "kg/day", quantityBasis: "kgAsFedPerDay" },
          actual: {
            quantityUnit: record.quantityUnit,
            quantityBasis: record.quantityBasis
          }
        }
      )
    );
  }
  const lower = record.lowerBound;
  const upper = record.upperBound;
  if (!isFiniteNumber3(lower) || !isFiniteNumber3(upper) || lower < 0 || upper < 0 || lower > upper) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_BOUNDS",
        "DFI bounds must be finite, non-negative, and lower <= upper.",
        "fatal",
        {
          fieldPath: "constraints[0].bounds",
          expected: "finite, non-negative, lower <= upper",
          actual: { lowerBound: lower, upperBound: upper }
        }
      )
    );
  }
  const terms = record.terms;
  if (!Array.isArray(terms)) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "DFI constraint terms must be an array.",
        "fatal",
        {
          fieldPath: "constraints[0].terms"
        }
      )
    );
    return;
  }
  const seen = /* @__PURE__ */ new Set();
  for (let index = 0; index < terms.length; index += 1) {
    const term = asRecord(terms[index]);
    if (term === null) {
      entries.push(
        makeEntry(
          "INVALID_MODEL_INPUT",
          `DFI term at index ${index} must be an object.`,
          "fatal",
          {
            fieldPath: `constraints[0].terms[${index}]`
          }
        )
      );
      continue;
    }
    const variableId = term.variableId;
    if (!isNonEmptyString(variableId)) {
      entries.push(
        makeEntry(
          "INVALID_MODEL_INPUT",
          "DFI term variableId must be a non-empty string.",
          "fatal",
          {
            fieldPath: `constraints[0].terms[${index}].variableId`,
            actual: variableId
          }
        )
      );
      continue;
    }
    const variable = variablesById.get(variableId);
    if (variable === void 0) {
      entries.push(
        makeEntry(
          "UNKNOWN_MODEL_VARIABLE",
          `DFI term references unknown variable "${variableId}".`,
          "fatal",
          {
            variableId,
            fieldPath: `constraints[0].terms[${index}].variableId`,
            actual: variableId
          }
        )
      );
      continue;
    }
    if (seen.has(variableId)) {
      entries.push(
        makeEntry(
          "DUPLICATE_MODEL_ID",
          `Duplicate DFI term for variable "${variableId}".`,
          "fatal",
          {
            variableId,
            constraintId: "dfi-total",
            fieldPath: `constraints[0].terms[${index}].variableId`
          }
        )
      );
    } else {
      seen.add(variableId);
    }
    if (term.selectedItemId !== variable.selectedItemId) {
      entries.push(
        makeEntry(
          "INCONSISTENT_MODEL_IDENTITY",
          `DFI term selectedItemId does not match variable "${variableId}".`,
          "fatal",
          {
            variableId,
            constraintId: "dfi-total",
            fieldPath: `constraints[0].terms[${index}].selectedItemId`,
            expected: variable.selectedItemId,
            actual: term.selectedItemId
          }
        )
      );
    }
    const coefficient = term.coefficient;
    if (!isFiniteNumber3(coefficient)) {
      entries.push(
        makeEntry(
          "NON_FINITE_NUMERIC_VALUE",
          `DFI coefficient for "${variableId}" must be finite.`,
          "fatal",
          {
            variableId,
            constraintId: "dfi-total",
            fieldPath: `constraints[0].terms[${index}].coefficient`,
            actual: coefficient
          }
        )
      );
    } else if (coefficient !== 1) {
      entries.push(
        makeEntry(
          "INVALID_MODEL_INPUT",
          `DFI coefficient for "${variableId}" must be 1.`,
          "fatal",
          {
            variableId,
            constraintId: "dfi-total",
            fieldPath: `constraints[0].terms[${index}].coefficient`,
            expected: 1,
            actual: coefficient
          }
        )
      );
    }
  }
  const missing = variablesById.size === 0 ? [] : Array.from(variablesById.keys()).filter(
    (variableId) => !seen.has(variableId)
  );
  if (missing.length > 0) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        `DFI constraint is missing variables: ${missing.join(", ")}.`,
        "fatal",
        {
          constraintId: "dfi-total",
          fieldPath: "constraints[0].terms",
          expected: "dense coverage of all variables",
          actual: missing
        }
      )
    );
  }
}
function checkNutrient(constraint, nutrient, variablesById, entries) {
  const record = asRecord(constraint);
  if (record === null) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        `${nutrient} constraint must be an object.`,
        "fatal",
        {
          fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}]`
        }
      )
    );
    return;
  }
  const expectedId = nutrient === "cp" ? "cp-daily-total" : "de-daily-total";
  if (record.id !== expectedId || record.kind !== "nutrient" || record.nutrient !== nutrient) {
    entries.push(
      makeEntry(
        "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
        `Constraint ${expectedId} must be a nutrient constraint for ${nutrient}.`,
        "fatal",
        {
          constraintId: expectedId,
          fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}]`,
          expected: { id: expectedId, kind: "nutrient", nutrient },
          actual: {
            id: record.id,
            kind: record.kind,
            nutrient: record.nutrient
          }
        }
      )
    );
  }
  const expectedExpressionUnit = nutrient === "cp" ? "g/day" : "Mcal/day";
  const expectedCoefficientUnit = nutrient === "cp" ? "g/kg" : "Mcal/kg";
  if (record.expressionUnit !== expectedExpressionUnit || record.quantityBasis !== "kgAsFedPerDay") {
    entries.push(
      makeEntry(
        "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
        `${nutrient} constraint must use ${expectedExpressionUnit} and kgAsFedPerDay.`,
        "fatal",
        {
          constraintId: expectedId,
          fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}]`,
          expected: {
            expressionUnit: expectedExpressionUnit,
            quantityBasis: "kgAsFedPerDay"
          },
          actual: {
            expressionUnit: record.expressionUnit,
            quantityBasis: record.quantityBasis
          }
        }
      )
    );
  }
  const bounds = asRecord(record.bounds);
  if (bounds === null) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        `${nutrient} constraint bounds must be an object.`,
        "fatal",
        {
          constraintId: expectedId,
          fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].bounds`
        }
      )
    );
  } else {
    const lower = bounds.lower;
    const upper = bounds.upper;
    if (!isNullableFiniteNumber(lower) || !isNullableFiniteNumber(upper) || lower !== null && lower < 0 || upper !== null && upper < 0 || lower !== null && upper !== null && lower > upper) {
      entries.push(
        makeEntry(
          "INVALID_MODEL_BOUNDS",
          `${nutrient} bounds must be nullable, non-negative, and lower <= upper.`,
          "fatal",
          {
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].bounds`,
            expected: "nullable, non-negative, lower <= upper",
            actual: { lower: bounds.lower, upper: bounds.upper }
          }
        )
      );
    }
    if (!isBoolean(bounds.lowerInclusive) || !isBoolean(bounds.upperInclusive)) {
      entries.push(
        makeEntry(
          "INVALID_MODEL_INPUT",
          `${nutrient} bound inclusivity flags must be booleans.`,
          "fatal",
          {
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].bounds`,
            expected: "boolean lowerInclusive/upperInclusive",
            actual: {
              lowerInclusive: bounds.lowerInclusive,
              upperInclusive: bounds.upperInclusive
            }
          }
        )
      );
    }
  }
  const provenance = asRecord(record.provenance);
  if (provenance === null) {
    entries.push(
      makeEntry(
        "INCONSISTENT_MODEL_IDENTITY",
        `${nutrient} constraint provenance must be an object.`,
        "fatal",
        {
          constraintId: expectedId,
          fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].provenance`
        }
      )
    );
  } else {
    if (provenance.generatorVersion !== "1.0" || provenance.canonicalQuantityBasis !== "kgAsFedPerDay") {
      entries.push(
        makeEntry(
          "INCONSISTENT_MODEL_IDENTITY",
          `${nutrient} provenance has an unsupported generator version or canonical basis.`,
          "fatal",
          {
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].provenance`,
            expected: {
              generatorVersion: "1.0",
              canonicalQuantityBasis: "kgAsFedPerDay"
            },
            actual: {
              generatorVersion: provenance.generatorVersion,
              canonicalQuantityBasis: provenance.canonicalQuantityBasis
            }
          }
        )
      );
    }
    const requirement = asRecord(provenance.requirement);
    if (requirement === null) {
      entries.push(
        makeEntry(
          "INCONSISTENT_MODEL_IDENTITY",
          `${nutrient} provenance.requirement must be an object.`,
          "fatal",
          {
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].provenance.requirement`
          }
        )
      );
    } else {
      if (requirement.nutrient !== nutrient) {
        entries.push(
          makeEntry(
            "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
            `${nutrient} provenance.requirement.nutrient does not match the constraint nutrient.`,
            "fatal",
            {
              constraintId: expectedId,
              fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].provenance.requirement.nutrient`,
              expected: nutrient,
              actual: requirement.nutrient
            }
          )
        );
      }
      if (requirement.semantics !== "minimum" && requirement.semantics !== "maximum") {
        entries.push(
          makeEntry(
            "UNSUPPORTED_REQUIREMENT_SEMANTICS",
            `${nutrient} requirement semantics must be minimum or maximum.`,
            "fatal",
            {
              constraintId: expectedId,
              fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].provenance.requirement.semantics`,
              actual: requirement.semantics
            }
          )
        );
      }
      if (requirement.unit !== expectedExpressionUnit) {
        entries.push(
          makeEntry(
            "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
            `${nutrient} requirement unit does not match the expression unit.`,
            "fatal",
            {
              constraintId: expectedId,
              fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].provenance.requirement.unit`,
              expected: expectedExpressionUnit,
              actual: requirement.unit
            }
          )
        );
      }
      if (requirement.timeBasis !== "dailyTotal") {
        entries.push(
          makeEntry(
            "UNRESOLVED_REQUIREMENT_TIME_BASIS",
            `${nutrient} requirement time basis must be dailyTotal.`,
            "fatal",
            {
              constraintId: expectedId,
              fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].provenance.requirement.timeBasis`,
              actual: requirement.timeBasis
            }
          )
        );
      }
      if (requirement.basis !== void 0 && requirement.basis !== "asFed") {
        entries.push(
          makeEntry(
            "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
            `${nutrient} requirement basis must be asFed when present.`,
            "fatal",
            {
              constraintId: expectedId,
              fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].provenance.requirement.basis`,
              expected: "asFed",
              actual: requirement.basis
            }
          )
        );
      }
      if (!isFiniteNumber3(requirement.value)) {
        entries.push(
          makeEntry(
            "NON_FINITE_NUMERIC_VALUE",
            `${nutrient} requirement value must be finite.`,
            "fatal",
            {
              constraintId: expectedId,
              fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].provenance.requirement.value`,
              actual: requirement.value
            }
          )
        );
      } else if (requirement.semantics === "minimum" && bounds?.lower !== null && bounds?.lower !== void 0) {
        if (requirement.value !== bounds.lower) {
          entries.push(
            makeEntry(
              "INCONSISTENT_MODEL_IDENTITY",
              `${nutrient} minimum requirement value does not match the lower bound.`,
              "fatal",
              {
                constraintId: expectedId,
                fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].provenance.requirement.value`,
                expected: bounds.lower,
                actual: requirement.value
              }
            )
          );
        }
      } else if (requirement.semantics === "maximum" && bounds?.upper !== null && bounds?.upper !== void 0) {
        if (requirement.value !== bounds.upper) {
          entries.push(
            makeEntry(
              "INCONSISTENT_MODEL_IDENTITY",
              `${nutrient} maximum requirement value does not match the upper bound.`,
              "fatal",
              {
                constraintId: expectedId,
                fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].provenance.requirement.value`,
                expected: bounds.upper,
                actual: requirement.value
              }
            )
          );
        }
      }
    }
    if (provenance.coefficientCount !== (Array.isArray(record.terms) ? record.terms.length : -1)) {
      entries.push(
        makeEntry(
          "INCONSISTENT_MODEL_IDENTITY",
          `${nutrient} provenance.coefficientCount does not match the terms array.`,
          "fatal",
          {
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].provenance.coefficientCount`,
            expected: Array.isArray(record.terms) ? record.terms.length : -1,
            actual: provenance.coefficientCount
          }
        )
      );
    }
  }
  const terms = record.terms;
  if (!Array.isArray(terms)) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        `${nutrient} constraint terms must be an array.`,
        "fatal",
        {
          constraintId: expectedId,
          fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].terms`
        }
      )
    );
    return;
  }
  const seen = /* @__PURE__ */ new Set();
  for (let index = 0; index < terms.length; index += 1) {
    const term = asRecord(terms[index]);
    if (term === null) {
      entries.push(
        makeEntry(
          "INVALID_MODEL_INPUT",
          `${nutrient} term at index ${index} must be an object.`,
          "fatal",
          {
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].terms[${index}]`
          }
        )
      );
      continue;
    }
    const variableId = term.variableId;
    if (!isNonEmptyString(variableId)) {
      entries.push(
        makeEntry(
          "INVALID_MODEL_INPUT",
          `${nutrient} term variableId must be a non-empty string.`,
          "fatal",
          {
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].terms[${index}].variableId`,
            actual: variableId
          }
        )
      );
      continue;
    }
    const variable = variablesById.get(variableId);
    if (variable === void 0) {
      entries.push(
        makeEntry(
          "UNKNOWN_MODEL_VARIABLE",
          `${nutrient} term references unknown variable "${variableId}".`,
          "fatal",
          {
            variableId,
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].terms[${index}].variableId`,
            actual: variableId
          }
        )
      );
      continue;
    }
    if (seen.has(variableId)) {
      entries.push(
        makeEntry(
          "DUPLICATE_MODEL_ID",
          `Duplicate ${nutrient} term for variable "${variableId}".`,
          "fatal",
          {
            variableId,
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].terms[${index}].variableId`
          }
        )
      );
    } else {
      seen.add(variableId);
    }
    if (term.selectedItemId !== variable.selectedItemId) {
      entries.push(
        makeEntry(
          "INCONSISTENT_MODEL_IDENTITY",
          `${nutrient} term selectedItemId does not match variable "${variableId}".`,
          "fatal",
          {
            variableId,
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].terms[${index}].selectedItemId`,
            expected: variable.selectedItemId,
            actual: term.selectedItemId
          }
        )
      );
    }
    if (term.sourceFeedId !== variable.sourceFeedId) {
      entries.push(
        makeEntry(
          "INCONSISTENT_MODEL_IDENTITY",
          `${nutrient} term sourceFeedId does not match variable "${variableId}".`,
          "fatal",
          {
            variableId,
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].terms[${index}].sourceFeedId`,
            expected: variable.sourceFeedId,
            actual: term.sourceFeedId
          }
        )
      );
    }
    const coefficient = term.coefficient;
    if (!isFiniteNumber3(coefficient)) {
      entries.push(
        makeEntry(
          "NON_FINITE_NUMERIC_VALUE",
          `${nutrient} coefficient for "${variableId}" must be finite.`,
          "fatal",
          {
            variableId,
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].terms[${index}].coefficient`,
            actual: coefficient
          }
        )
      );
    } else if (coefficient < 0) {
      entries.push(
        makeEntry(
          "INVALID_MODEL_INPUT",
          `${nutrient} coefficient for "${variableId}" must be non-negative.`,
          "fatal",
          {
            variableId,
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].terms[${index}].coefficient`,
            expected: ">= 0",
            actual: coefficient
          }
        )
      );
    }
    if (term.coefficientUnit !== expectedCoefficientUnit) {
      entries.push(
        makeEntry(
          "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
          `${nutrient} coefficient unit is unsupported.`,
          "fatal",
          {
            variableId,
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].terms[${index}].coefficientUnit`,
            expected: expectedCoefficientUnit,
            actual: term.coefficientUnit
          }
        )
      );
    }
    if (term.coefficientBasis !== "asFed") {
      entries.push(
        makeEntry(
          "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
          `${nutrient} coefficient basis must be asFed.`,
          "fatal",
          {
            variableId,
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].terms[${index}].coefficientBasis`,
            expected: "asFed",
            actual: term.coefficientBasis
          }
        )
      );
    }
    if (!isFiniteNumber3(term.sourceNormalizedValue)) {
      entries.push(
        makeEntry(
          "NON_FINITE_NUMERIC_VALUE",
          `${nutrient} sourceNormalizedValue must be finite.`,
          "fatal",
          {
            variableId,
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].terms[${index}].sourceNormalizedValue`,
            actual: term.sourceNormalizedValue
          }
        )
      );
    } else if (term.sourceNormalizedValue !== coefficient) {
      entries.push(
        makeEntry(
          "INCONSISTENT_MODEL_IDENTITY",
          `${nutrient} sourceNormalizedValue does not match the coefficient.`,
          "fatal",
          {
            variableId,
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].terms[${index}].sourceNormalizedValue`,
            expected: coefficient,
            actual: term.sourceNormalizedValue
          }
        )
      );
    }
    if (term.sourceNormalizedUnit !== expectedCoefficientUnit) {
      entries.push(
        makeEntry(
          "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
          `${nutrient} sourceNormalizedUnit does not match the coefficient unit.`,
          "fatal",
          {
            variableId,
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].terms[${index}].sourceNormalizedUnit`,
            expected: expectedCoefficientUnit,
            actual: term.sourceNormalizedUnit
          }
        )
      );
    }
    if (term.sourceNormalizedBasis !== "asFed") {
      entries.push(
        makeEntry(
          "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
          `${nutrient} sourceNormalizedBasis must be asFed.`,
          "fatal",
          {
            variableId,
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].terms[${index}].sourceNormalizedBasis`,
            expected: "asFed",
            actual: term.sourceNormalizedBasis
          }
        )
      );
    }
  }
  const missing = Array.from(variablesById.keys()).filter(
    (variableId) => !seen.has(variableId)
  );
  if (missing.length > 0) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        `${nutrient} constraint is missing variables: ${missing.join(", ")}.`,
        "fatal",
        {
          constraintId: expectedId,
          fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].terms`,
          expected: "dense coverage of all variables",
          actual: missing
        }
      )
    );
  }
}
function checkObjective(objective, variablesById, variableOrder, entries) {
  const record = asRecord(objective);
  if (record === null) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "objective must be an object.",
        "fatal",
        {
          fieldPath: "objective"
        }
      )
    );
    return;
  }
  const policy = record.policy;
  if (policy === "undecided") {
    entries.push(
      makeEntry(
        "OBJECTIVE_POLICY_UNRESOLVED",
        "The objective policy is undecided; no model objective may be assumed.",
        "fatal",
        {
          fieldPath: "objective.policy"
        }
      )
    );
    return;
  }
  if (policy !== "feasibility" && policy !== "cost") {
    entries.push(
      makeEntry(
        "UNSUPPORTED_OBJECTIVE_TYPE",
        `Unsupported objective policy ${JSON.stringify(policy)}.`,
        "fatal",
        {
          fieldPath: "objective.policy",
          actual: policy
        }
      )
    );
    return;
  }
  const direction = record.direction;
  if (direction !== "minimize" && direction !== "maximize") {
    entries.push(
      makeEntry(
        "UNSUPPORTED_OBJECTIVE_DIRECTION",
        `Unsupported objective direction ${JSON.stringify(direction)}.`,
        "fatal",
        {
          fieldPath: "objective.direction",
          expected: ["minimize", "maximize"],
          actual: direction
        }
      )
    );
  }
  const terms = record.terms;
  if (!Array.isArray(terms)) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "objective.terms must be an array.",
        "fatal",
        {
          fieldPath: "objective.terms"
        }
      )
    );
    return;
  }
  const provenance = asRecord(record.provenance);
  if (provenance === null) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "objective.provenance must be an object.",
        "fatal",
        {
          fieldPath: "objective.provenance"
        }
      )
    );
    return;
  }
  if (provenance.policy !== policy) {
    entries.push(
      makeEntry(
        "INCONSISTENT_MODEL_IDENTITY",
        "objective.provenance.policy does not match the objective policy.",
        "fatal",
        {
          fieldPath: "objective.provenance.policy",
          expected: policy,
          actual: provenance.policy
        }
      )
    );
  }
  if (!isNonEmptyString(provenance.approvalSource)) {
    entries.push(
      makeEntry(
        "MISSING_OBJECTIVE_POLICY",
        "objective.provenance.approvalSource must be a non-empty string.",
        "fatal",
        {
          fieldPath: "objective.provenance.approvalSource",
          actual: provenance.approvalSource
        }
      )
    );
  }
  if (policy === "feasibility") {
    if (record.direction !== "minimize") {
      entries.push(
        makeEntry(
          "UNSUPPORTED_OBJECTIVE_DIRECTION",
          "A feasibility-only objective must minimize.",
          "fatal",
          {
            fieldPath: "objective.direction",
            expected: "minimize",
            actual: record.direction
          }
        )
      );
    }
    if (terms.length !== 0) {
      entries.push(
        makeEntry(
          "INVALID_MODEL_INPUT",
          "A feasibility-only objective must have zero terms.",
          "fatal",
          {
            fieldPath: "objective.terms",
            expected: 0,
            actual: terms.length
          }
        )
      );
    }
    if (record.expressionUnit !== "none") {
      entries.push(
        makeEntry(
          "INVALID_MODEL_INPUT",
          'A feasibility-only objective must use expressionUnit "none".',
          "fatal",
          {
            fieldPath: "objective.expressionUnit",
            expected: "none",
            actual: record.expressionUnit
          }
        )
      );
    }
    return;
  }
  if (terms.length === 0) {
    entries.push(
      makeEntry(
        "MISSING_OBJECTIVE_COEFFICIENT",
        "A cost objective must include at least one priced term.",
        "fatal",
        {
          fieldPath: "objective.terms"
        }
      )
    );
  }
  if (!isNonEmptyString(record.expressionUnit)) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "objective.expressionUnit must be a non-empty string.",
        "fatal",
        {
          fieldPath: "objective.expressionUnit"
        }
      )
    );
  }
  const seen = /* @__PURE__ */ new Set();
  const seenOrder = [];
  for (let index = 0; index < terms.length; index += 1) {
    const term = asRecord(terms[index]);
    if (term === null) {
      entries.push(
        makeEntry(
          "INVALID_MODEL_INPUT",
          `Objective term at index ${index} must be an object.`,
          "fatal",
          {
            fieldPath: `objective.terms[${index}]`
          }
        )
      );
      continue;
    }
    const variableId = term.variableId;
    if (!isNonEmptyString(variableId)) {
      entries.push(
        makeEntry(
          "INVALID_MODEL_INPUT",
          "Objective term variableId must be a non-empty string.",
          "fatal",
          {
            fieldPath: `objective.terms[${index}].variableId`,
            actual: variableId
          }
        )
      );
      continue;
    }
    const variable = variablesById.get(variableId);
    if (variable === void 0) {
      entries.push(
        makeEntry(
          "UNKNOWN_MODEL_VARIABLE",
          `Objective term references unknown variable "${variableId}".`,
          "fatal",
          {
            variableId,
            objectiveId: "objective",
            fieldPath: `objective.terms[${index}].variableId`,
            actual: variableId
          }
        )
      );
      continue;
    }
    if (seen.has(variableId)) {
      entries.push(
        makeEntry(
          "DUPLICATE_MODEL_ID",
          `Duplicate objective term for variable "${variableId}".`,
          "fatal",
          {
            variableId,
            objectiveId: "objective",
            fieldPath: `objective.terms[${index}].variableId`
          }
        )
      );
    } else {
      seen.add(variableId);
      seenOrder.push(variableId);
    }
    const coefficient = term.coefficient;
    if (!isFiniteNumber3(coefficient)) {
      entries.push(
        makeEntry(
          "NON_FINITE_OBJECTIVE_COEFFICIENT",
          `Objective coefficient for "${variableId}" must be finite.`,
          "fatal",
          {
            variableId,
            objectiveId: "objective",
            fieldPath: `objective.terms[${index}].coefficient`,
            actual: coefficient
          }
        )
      );
    }
    if (term.unit !== record.expressionUnit) {
      entries.push(
        makeEntry(
          "INCOMPATIBLE_OBJECTIVE_CURRENCY",
          `Objective term unit does not match objective.expressionUnit for "${variableId}".`,
          "fatal",
          {
            variableId,
            objectiveId: "objective",
            fieldPath: `objective.terms[${index}].unit`,
            expected: record.expressionUnit,
            actual: term.unit
          }
        )
      );
    }
    if (term.provenance !== provenance.approvalSource) {
      entries.push(
        makeEntry(
          "INCONSISTENT_MODEL_IDENTITY",
          `Objective term provenance does not match the objective approval source for "${variableId}".`,
          "fatal",
          {
            variableId,
            objectiveId: "objective",
            fieldPath: `objective.terms[${index}].provenance`,
            expected: provenance.approvalSource,
            actual: term.provenance
          }
        )
      );
    }
  }
  const missing = variableOrder.filter((variableId) => !seen.has(variableId));
  if (missing.length > 0) {
    entries.push(
      makeEntry(
        "MISSING_OBJECTIVE_COEFFICIENT",
        `Cost objective is missing terms for variables: ${missing.join(", ")}.`,
        "fatal",
        {
          objectiveId: "objective",
          fieldPath: "objective.terms",
          expected: "one term per variable in variable order",
          actual: missing
        }
      )
    );
  }
  if (seenOrder.join("\0") !== variableOrder.join("\0")) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "Cost objective terms must be in variable order.",
        "fatal",
        {
          objectiveId: "objective",
          fieldPath: "objective.terms",
          expected: variableOrder,
          actual: seenOrder
        }
      )
    );
  }
}
function validateFormulationModel(model) {
  const entries = [];
  const raw = model;
  if (asRecord(raw) === null) {
    return finalize(
      [
        makeEntry(
          "INVALID_MODEL_INPUT",
          "A formulation model must be an object.",
          "fatal",
          { fieldPath: "" }
        )
      ],
      null,
      unknown(["The model could not be inspected as an object."])
    );
  }
  const candidate2 = raw;
  const variables = candidate2.variables;
  const constraints = candidate2.constraints;
  const objective = candidate2.objective;
  const metadata = candidate2.metadata;
  if (!Array.isArray(variables)) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "model.variables must be an array.",
        "fatal",
        {
          fieldPath: "variables"
        }
      )
    );
    return finalize(
      entries,
      null,
      unknown(["Model structure is invalid; analysis was not run."])
    );
  }
  if (!Array.isArray(constraints)) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "model.constraints must be an array.",
        "fatal",
        {
          fieldPath: "constraints"
        }
      )
    );
    return finalize(
      entries,
      null,
      unknown(["Model structure is invalid; analysis was not run."])
    );
  }
  if (asRecord(objective) === null) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "model.objective must be an object.",
        "fatal",
        {
          fieldPath: "objective"
        }
      )
    );
    return finalize(
      entries,
      null,
      unknown(["Model structure is invalid; analysis was not run."])
    );
  }
  if (asRecord(metadata) === null) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "model.metadata must be an object.",
        "fatal",
        {
          fieldPath: "metadata"
        }
      )
    );
    return finalize(
      entries,
      null,
      unknown(["Model structure is invalid; analysis was not run."])
    );
  }
  const objectiveRecord = asRecord(objective);
  const objectivePolicy = objectiveRecord?.policy;
  checkMetadata(
    metadata,
    variables.length,
    constraints.length,
    objectivePolicy,
    entries
  );
  checkVariables(variables, entries);
  const variablesById = buildVariableRecords(variables);
  const variableOrder = variables.map((variable) => {
    const record = asRecord(variable);
    return isNonEmptyString(record?.variableId) ? record.variableId : "";
  }).filter((variableId) => variableId !== "");
  checkConstraintList(constraints, variablesById, entries);
  checkObjective(objective, variablesById, variableOrder, entries);
  if (entries.some((entry) => entry.blocksProgression)) {
    return finalize(
      entries,
      null,
      unknown(["Model failed structural validation; analysis was not run."])
    );
  }
  const analysis = analyzeFormulationModel(candidate2);
  const diagnostics = [...entries];
  if (analysis.feasibility === "proven-infeasible") {
    diagnostics.push(
      makeEntry(
        "MODEL_INFEASIBLE_PROVEN",
        "The model is provably infeasible by safe exact interval analysis.",
        "fatal",
        {
          fieldPath: "analysis",
          expected: "a feasible assignment",
          actual: "no assignment within the proven bounds"
        }
      )
    );
  }
  if (analysis.objective.status === "unbounded") {
    const sides = analysis.objective.unboundedSides.join(" and ");
    diagnostics.push(
      makeEntry(
        "OBJECTIVE_UNBOUNDED",
        `The objective is unbounded ${sides}; this does not by itself fail validation.`,
        "warning",
        {
          fieldPath: "objective",
          objectiveId: "objective",
          expected: "bounded objective",
          actual: `unbounded ${sides}`
        }
      )
    );
  }
  return finalize(diagnostics, candidate2, analysis);
}

// calc/formulation/model/objective.ts
function fail(entries) {
  return { ok: false, objective: null, diagnostics: entries };
}
function isNonEmptyString2(value) {
  return typeof value === "string" && value.trim() !== "";
}
function resolveCostObjective(input, variables, entries) {
  const contract = input.contract;
  if (contract === void 0 || contract === null) {
    entries.push(
      fatalError(
        "MISSING_COST_CONTRACT",
        "Cost objective requires an approved cost contract declaring currency, quantity basis, direction, and a price term for every selected variable.",
        { fieldPath: "objective.contract" }
      )
    );
    return null;
  }
  if (!isNonEmptyString2(input.approvalSource)) {
    entries.push(
      fatalError(
        "MISSING_OBJECTIVE_POLICY",
        "Cost objective requires a non-empty approval source.",
        { fieldPath: "objective.approvalSource" }
      )
    );
    return null;
  }
  if (contract.direction !== "minimize" && contract.direction !== "maximize") {
    entries.push(
      fatalError(
        "UNSUPPORTED_OBJECTIVE_DIRECTION",
        `Unsupported objective direction ${JSON.stringify(contract.direction)}; expected "minimize" or "maximize".`,
        {
          fieldPath: "objective.contract.direction",
          source: { value: contract.direction }
        }
      )
    );
    return null;
  }
  if (!isNonEmptyString2(contract.currency)) {
    entries.push(
      fatalError(
        "INCOMPATIBLE_OBJECTIVE_CURRENCY",
        "Cost objective contract must declare a non-empty currency.",
        { fieldPath: "objective.contract.currency" }
      )
    );
    return null;
  }
  if (contract.quantityBasis !== "kgAsFedPerDay") {
    entries.push(
      fatalError(
        "INCOMPATIBLE_OBJECTIVE_QUANTITY_BASIS",
        `Cost objective quantity basis must be "kgAsFedPerDay", received ${JSON.stringify(contract.quantityBasis)}.`,
        {
          fieldPath: "objective.contract.quantityBasis",
          source: { value: contract.quantityBasis }
        }
      )
    );
    return null;
  }
  if (!Array.isArray(contract.terms) || contract.terms.length === 0) {
    entries.push(
      fatalError(
        "MISSING_OBJECTIVE_COEFFICIENT",
        "Cost objective contract must include at least one priced term.",
        { fieldPath: "objective.contract.terms" }
      )
    );
    return null;
  }
  const variablesById = new Map(
    variables.map((variable) => [variable.variableId, variable])
  );
  const seenVariableIds = /* @__PURE__ */ new Set();
  const suppliedTerms = [];
  for (let index = 0; index < contract.terms.length; index += 1) {
    const term = contract.terms[index];
    const path = `objective.contract.terms[${index}]`;
    if (term === null || typeof term !== "object") {
      entries.push(
        fatalError(
          "MISSING_OBJECTIVE_COEFFICIENT",
          `Objective term at index ${index} is missing or invalid.`,
          { fieldPath: path }
        )
      );
      return null;
    }
    if (!isNonEmptyString2(term.variableId)) {
      entries.push(
        fatalError(
          "MISSING_OBJECTIVE_COEFFICIENT",
          `Objective term at index ${index} is missing a variable id.`,
          { fieldPath: `${path}.variableId` }
        )
      );
      return null;
    }
    const variable = variablesById.get(term.variableId);
    if (variable === void 0) {
      entries.push(
        fatalError(
          "UNKNOWN_MODEL_VARIABLE",
          `Objective term references unknown variable "${term.variableId}".`,
          {
            fieldPath: `${path}.variableId`,
            source: { value: term.variableId }
          }
        )
      );
      return null;
    }
    if (seenVariableIds.has(term.variableId)) {
      entries.push(
        fatalError(
          "DUPLICATE_MODEL_ID",
          `Duplicate objective term for variable "${term.variableId}".`,
          {
            fieldPath: `${path}.variableId`,
            source: { value: term.variableId }
          }
        )
      );
      return null;
    }
    seenVariableIds.add(term.variableId);
    if (typeof term.coefficient !== "number" || !Number.isFinite(term.coefficient)) {
      entries.push(
        fatalError(
          "NON_FINITE_OBJECTIVE_COEFFICIENT",
          `Objective coefficient for "${term.variableId}" must be a finite number; received ${JSON.stringify(term.coefficient)}.`,
          {
            fieldPath: `${path}.coefficient`,
            source: { value: term.coefficient }
          }
        )
      );
      return null;
    }
    if (term.currency !== contract.currency) {
      entries.push(
        fatalError(
          "INCOMPATIBLE_OBJECTIVE_CURRENCY",
          `Objective term currency "${term.currency}" does not match contract currency "${contract.currency}" for variable "${term.variableId}".`,
          { fieldPath: `${path}.currency`, source: { value: term.currency } }
        )
      );
      return null;
    }
    if (term.quantityBasis !== "kgAsFedPerDay") {
      entries.push(
        fatalError(
          "INCOMPATIBLE_OBJECTIVE_QUANTITY_BASIS",
          `Objective term quantity basis must be "kgAsFedPerDay", received ${JSON.stringify(term.quantityBasis)} for variable "${term.variableId}".`,
          {
            fieldPath: `${path}.quantityBasis`,
            source: { value: term.quantityBasis }
          }
        )
      );
      return null;
    }
    suppliedTerms.push({
      variableId: term.variableId,
      coefficient: term.coefficient,
      unit: contract.currency,
      provenance: input.approvalSource
    });
  }
  const missing = variables.filter(
    (variable) => !seenVariableIds.has(variable.variableId)
  );
  if (missing.length > 0) {
    entries.push(
      fatalError(
        "MISSING_OBJECTIVE_COEFFICIENT",
        `Cost objective is missing a price term for selected variable "${missing[0].variableId}".`,
        {
          fieldPath: "objective.contract.terms",
          source: { value: missing[0].variableId }
        }
      )
    );
    return null;
  }
  const orderedTerms = variables.map((variable) => {
    const term = suppliedTerms.find(
      (candidate2) => candidate2.variableId === variable.variableId
    );
    if (term === void 0) {
      throw new Error(
        `missing validated objective term for "${variable.variableId}"`
      );
    }
    return term;
  });
  return {
    policy: "cost",
    direction: contract.direction,
    terms: orderedTerms,
    expressionUnit: contract.currency,
    provenance: {
      policy: "cost",
      approvalSource: input.approvalSource
    }
  };
}
function resolveObjective(input, variables) {
  const entries = [];
  const policyValue = input?.policy;
  if (input === void 0 || input === null) {
    entries.push(
      fatalError(
        "MISSING_OBJECTIVE_POLICY",
        "Model assembly requires an explicit objective policy.",
        { fieldPath: "objective" }
      )
    );
    return fail(entries);
  }
  switch (input.policy) {
    case "feasibility": {
      if (input.approved !== true || !isNonEmptyString2(input.approvalSource)) {
        entries.push(
          fatalError(
            "MISSING_OBJECTIVE_POLICY",
            "Explicit feasibility-only objective requires approved: true and a non-empty approval source.",
            { fieldPath: "objective.approvalSource" }
          )
        );
        return fail(entries);
      }
      return {
        ok: true,
        objective: {
          policy: "feasibility",
          direction: "minimize",
          terms: [],
          expressionUnit: "none",
          provenance: {
            policy: "feasibility",
            approvalSource: input.approvalSource
          }
        },
        diagnostics: []
      };
    }
    case "cost": {
      const objective = resolveCostObjective(input, variables, entries);
      if (objective === null) return fail(entries);
      return { ok: true, objective, diagnostics: [] };
    }
    case "undecided":
      entries.push(
        fatalError(
          "OBJECTIVE_POLICY_UNRESOLVED",
          "The objective policy is undecided; no model objective may be assumed.",
          { fieldPath: "objective.policy" }
        )
      );
      return fail(entries);
    default: {
      entries.push(
        fatalError(
          "UNSUPPORTED_OBJECTIVE_TYPE",
          `Unsupported objective policy ${JSON.stringify(policyValue)}.`,
          { fieldPath: "objective.policy" }
        )
      );
      return fail(entries);
    }
  }
}

// calc/formulation/model/assembly.ts
var DFI_ID = "dfi-total";
var DFI_KIND = "daily-feed-intake";
var CP_ID = "cp-daily-total";
var DE_ID = "de-daily-total";
var CANONICAL_QUANTITY_UNIT2 = "kg/day";
var CANONICAL_QUANTITY_BASIS2 = "kgAsFedPerDay";
var DFI_TERM_COEFFICIENT = 1;
var ASSEMBLY_VERSION = "1.0";
function isRecord3(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function pushUpstreamDiagnostics(entries, result) {
  if (!isRecord3(result)) return;
  const diagnostics = result.diagnostics;
  if (Array.isArray(diagnostics)) {
    for (const entry of diagnostics) {
      if (entry !== null && typeof entry === "object") {
        entries.push(entry);
      }
    }
  }
}
function extractUpstream(input, entries) {
  const variablesResult = input.variables;
  if (variablesResult === void 0 || variablesResult === null || variablesResult.ok !== true || !Array.isArray(variablesResult.variables) || variablesResult.variables.length === 0) {
    entries.push(
      fatalError(
        "MISSING_VARIABLE_SET",
        "Model assembly requires a successful, non-empty decision-variable set.",
        { fieldPath: "variables" }
      )
    );
    pushUpstreamDiagnostics(entries, variablesResult);
  } else if (variablesResult.blocking.length > 0) {
    entries.push(...variablesResult.blocking);
  }
  const dfiResult = input.dfi;
  if (dfiResult === void 0 || dfiResult === null || dfiResult.ok !== true || dfiResult.constraint === null) {
    entries.push(
      fatalError(
        "MISSING_DFI_CONSTRAINT",
        "Model assembly requires a successful daily-feed-intake constraint.",
        { fieldPath: "dfi" }
      )
    );
    pushUpstreamDiagnostics(entries, dfiResult);
  } else if (dfiResult.blocking.length > 0) {
    entries.push(...dfiResult.blocking);
  }
  const nutrientsResult = input.nutrients;
  if (nutrientsResult === void 0 || nutrientsResult === null || nutrientsResult.ok !== true || nutrientsResult.constraints === null) {
    entries.push(
      fatalError(
        "MISSING_CP_CONSTRAINT",
        "Model assembly requires a successful CP/DE nutrient constraint set.",
        { fieldPath: "nutrients" }
      )
    );
    pushUpstreamDiagnostics(entries, nutrientsResult);
  } else if (nutrientsResult.blocking.length > 0) {
    entries.push(...nutrientsResult.blocking);
  } else {
    if (nutrientsResult.constraints.cp === null) {
      entries.push(
        fatalError(
          "MISSING_CP_CONSTRAINT",
          "The CP nutrient constraint is missing.",
          {
            fieldPath: "nutrients.constraints.cp"
          }
        )
      );
    }
    if (nutrientsResult.constraints.de === null) {
      entries.push(
        fatalError(
          "MISSING_DE_CONSTRAINT",
          "The DE nutrient constraint is missing.",
          {
            fieldPath: "nutrients.constraints.de"
          }
        )
      );
    }
  }
  if (entries.some((entry) => entry.blocksProgression)) return null;
  const variables = variablesResult !== void 0 && variablesResult !== null && variablesResult.ok === true ? variablesResult.variables : null;
  const dfi = dfiResult !== void 0 && dfiResult !== null && dfiResult.ok === true && dfiResult.constraint !== null ? dfiResult.constraint : null;
  const nutrients = nutrientsResult !== void 0 && nutrientsResult !== null && nutrientsResult.ok === true && nutrientsResult.constraints !== null ? nutrientsResult.constraints : null;
  if (variables === null || dfi === null || nutrients === null) return null;
  if (nutrients.cp === null || nutrients.de === null) return null;
  const warnings = collectDiagnostics([
    ...variablesResult.ok === true ? variablesResult.warnings : [],
    ...dfiResult.ok === true ? dfiResult.warnings : [],
    ...nutrientsResult.ok === true ? nutrientsResult.warnings : []
  ]).filter((entry) => !entry.blocksProgression);
  return { variables, dfi, cp: nutrients.cp, de: nutrients.de, warnings };
}
function validateVariables(variables, entries) {
  let ok = true;
  const variableIds = /* @__PURE__ */ new Set();
  const selectedItemIds = /* @__PURE__ */ new Set();
  for (let index = 0; index < variables.length; index += 1) {
    const variable = variables[index];
    const path = `variables[${index}]`;
    if (typeof variable.variableId !== "string" || variable.variableId.trim() === "") {
      entries.push(
        fatalError(
          "INVALID_MODEL_INPUT",
          `Variable at ${path} is missing a variable id.`,
          {
            fieldPath: `${path}.variableId`
          }
        )
      );
      ok = false;
      continue;
    }
    if (variableIds.has(variable.variableId)) {
      entries.push(
        fatalError(
          "DUPLICATE_MODEL_ID",
          `Duplicate variable id "${variable.variableId}".`,
          {
            fieldPath: `${path}.variableId`,
            source: { value: variable.variableId }
          }
        )
      );
      ok = false;
    } else {
      variableIds.add(variable.variableId);
    }
    if (typeof variable.selectedItemId !== "string" || variable.selectedItemId.trim() === "") {
      entries.push(
        fatalError(
          "INVALID_MODEL_INPUT",
          `Variable "${variable.variableId}" is missing a selected item id.`,
          {
            fieldPath: `${path}.selectedItemId`
          }
        )
      );
      ok = false;
    } else if (selectedItemIds.has(variable.selectedItemId)) {
      entries.push(
        fatalError(
          "DUPLICATE_MODEL_ID",
          `Duplicate selected item id "${variable.selectedItemId}".`,
          {
            fieldPath: `${path}.selectedItemId`,
            source: { value: variable.selectedItemId }
          }
        )
      );
      ok = false;
    } else {
      selectedItemIds.add(variable.selectedItemId);
    }
    if (variable.kind !== "feedQuantity" || variable.domain !== "continuous") {
      entries.push(
        fatalError(
          "INVALID_MODEL_INPUT",
          `Variable "${variable.variableId}" must be a continuous "feedQuantity" variable; received kind="${variable.kind}", domain="${variable.domain}".`,
          { fieldPath: `${path}.kind` }
        )
      );
      ok = false;
    }
    if (variable.quantityUnit !== CANONICAL_QUANTITY_UNIT2 || variable.quantityBasis !== CANONICAL_QUANTITY_BASIS2) {
      entries.push(
        fatalError(
          "UNSUPPORTED_VARIABLE_QUANTITY",
          `Variable "${variable.variableId}" must use ${CANONICAL_QUANTITY_UNIT2} on ${CANONICAL_QUANTITY_BASIS2}; received ${variable.quantityUnit}/${variable.quantityBasis}.`,
          { fieldPath: `${path}.quantityUnit` }
        )
      );
      ok = false;
    }
    if (variable.coefficientSelectedItemId !== variable.selectedItemId) {
      entries.push(
        fatalError(
          "INCONSISTENT_MODEL_IDENTITY",
          `Variable "${variable.variableId}" coefficientSelectedItemId "${variable.coefficientSelectedItemId}" does not match selectedItemId "${variable.selectedItemId}".`,
          {
            fieldPath: `${path}.coefficientSelectedItemId`,
            source: { value: variable.coefficientSelectedItemId }
          }
        )
      );
      ok = false;
    }
    if (typeof variable.lowerBound !== "number" || !Number.isFinite(variable.lowerBound) || variable.lowerBound < 0) {
      entries.push(
        fatalError(
          "INVALID_MODEL_BOUNDS",
          `Variable "${variable.variableId}" lower bound must be a finite non-negative number; received ${JSON.stringify(variable.lowerBound)}.`,
          {
            fieldPath: `${path}.lowerBound`,
            source: { value: variable.lowerBound }
          }
        )
      );
      ok = false;
    }
    const upperBound = variable.upperBound;
    if (upperBound !== null) {
      if (typeof upperBound !== "number" || !Number.isFinite(upperBound) || upperBound < variable.lowerBound) {
        entries.push(
          fatalError(
            "INVALID_MODEL_BOUNDS",
            `Variable "${variable.variableId}" upper bound must be finite and at least the lower bound; received ${JSON.stringify(upperBound)}.`,
            { fieldPath: `${path}.upperBound`, source: { value: upperBound } }
          )
        );
        ok = false;
      }
    }
  }
  return ok;
}
function validateCoverage(constraint, variables, entries, path) {
  let ok = true;
  const seen = /* @__PURE__ */ new Set();
  for (let index = 0; index < constraint.length; index += 1) {
    const term = constraint[index];
    const termPath = `${path}.terms[${index}]`;
    if (seen.has(term.variableId)) {
      entries.push(
        fatalError(
          "DUPLICATE_MODEL_ID",
          `Duplicate term for variable "${term.variableId}" in ${path}.`,
          {
            fieldPath: `${path}.terms[${index}].variableId`,
            source: { value: term.variableId }
          }
        )
      );
      ok = false;
    } else {
      seen.add(term.variableId);
    }
  }
  for (const variable of variables) {
    if (!seen.has(variable.variableId)) {
      entries.push(
        fatalError(
          "INVALID_MODEL_INPUT",
          `Missing term for variable "${variable.variableId}" in ${path}; every variable must appear exactly once.`,
          {
            fieldPath: `${path}.terms`,
            source: { value: variable.variableId }
          }
        )
      );
      ok = false;
    }
  }
  return ok;
}
function validateDfi(constraint, variables, variablesById, entries) {
  let ok = true;
  if (constraint.id !== DFI_ID) {
    entries.push(
      fatalError(
        "INVALID_MODEL_INPUT",
        `DFI constraint id must be "${DFI_ID}", received ${JSON.stringify(constraint.id)}.`,
        {
          fieldPath: "dfi.id",
          source: { value: constraint.id }
        }
      )
    );
    ok = false;
  }
  if (constraint.kind !== DFI_KIND) {
    entries.push(
      fatalError(
        "INVALID_MODEL_INPUT",
        `DFI constraint kind must be "${DFI_KIND}", received ${JSON.stringify(constraint.kind)}.`,
        {
          fieldPath: "dfi.kind",
          source: { value: constraint.kind }
        }
      )
    );
    ok = false;
  }
  if (constraint.quantityUnit !== CANONICAL_QUANTITY_UNIT2 || constraint.quantityBasis !== CANONICAL_QUANTITY_BASIS2) {
    entries.push(
      fatalError(
        "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
        `DFI constraint must use ${CANONICAL_QUANTITY_UNIT2} on ${CANONICAL_QUANTITY_BASIS2}; received ${constraint.quantityUnit}/${constraint.quantityBasis}.`,
        { fieldPath: "dfi.quantityUnit" }
      )
    );
    ok = false;
  }
  if (typeof constraint.lowerBound !== "number" || !Number.isFinite(constraint.lowerBound) || typeof constraint.upperBound !== "number" || !Number.isFinite(constraint.upperBound) || constraint.lowerBound < 0 || constraint.upperBound < 0 || constraint.lowerBound > constraint.upperBound) {
    entries.push(
      fatalError(
        "INVALID_MODEL_BOUNDS",
        `DFI bounds must be finite non-negative numbers with lower <= upper; received [${constraint.lowerBound}, ${constraint.upperBound}].`,
        { fieldPath: "dfi.bounds" }
      )
    );
    ok = false;
  }
  if (!validateCoverage(constraint.terms, variables, entries, "dfi"))
    ok = false;
  for (let index = 0; index < constraint.terms.length; index += 1) {
    const term = constraint.terms[index];
    const path = `dfi.terms[${index}]`;
    const variable = variablesById.get(term.variableId);
    if (variable === void 0) {
      entries.push(
        fatalError(
          "UNKNOWN_MODEL_VARIABLE",
          `DFI term references unknown variable "${term.variableId}".`,
          {
            fieldPath: `${path}.variableId`,
            source: { value: term.variableId }
          }
        )
      );
      ok = false;
      continue;
    }
    if (term.selectedItemId !== variable.selectedItemId) {
      entries.push(
        fatalError(
          "INCONSISTENT_MODEL_IDENTITY",
          `DFI term for "${term.variableId}" selectedItemId "${term.selectedItemId}" does not match variable "${term.variableId}".`,
          {
            fieldPath: `${path}.selectedItemId`,
            source: { value: term.selectedItemId }
          }
        )
      );
      ok = false;
    }
    if (term.coefficient !== DFI_TERM_COEFFICIENT) {
      entries.push(
        fatalError(
          "INVALID_MODEL_INPUT",
          `DFI term for "${term.variableId}" must have coefficient ${DFI_TERM_COEFFICIENT}; received ${JSON.stringify(term.coefficient)}.`,
          {
            fieldPath: `${path}.coefficient`,
            source: { value: term.coefficient }
          }
        )
      );
      ok = false;
    }
  }
  return ok;
}
function validateNutrient(constraint, expectedNutrient, expectedId, expectedExpressionUnit, variables, variablesById, entries) {
  let ok = true;
  if (constraint.id !== expectedId) {
    entries.push(
      fatalError(
        "INVALID_MODEL_INPUT",
        `Nutrient constraint id must be "${expectedId}", received ${JSON.stringify(constraint.id)}.`,
        {
          fieldPath: "nutrients.id",
          source: { value: constraint.id }
        }
      )
    );
    ok = false;
  }
  if (constraint.kind !== "nutrient") {
    entries.push(
      fatalError(
        "INVALID_MODEL_INPUT",
        `Nutrient constraint kind must be "nutrient", received ${JSON.stringify(constraint.kind)}.`,
        {
          fieldPath: "nutrients.kind",
          source: { value: constraint.kind }
        }
      )
    );
    ok = false;
  }
  if (constraint.nutrient !== expectedNutrient) {
    entries.push(
      fatalError(
        "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
        `Nutrient constraint identity must be "${expectedNutrient}", received ${JSON.stringify(constraint.nutrient)}.`,
        {
          fieldPath: "nutrients.nutrient",
          source: { value: constraint.nutrient }
        }
      )
    );
    ok = false;
  }
  if (constraint.expressionUnit !== expectedExpressionUnit) {
    entries.push(
      fatalError(
        "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
        `Nutrient "${expectedNutrient}" expression unit must be "${expectedExpressionUnit}", received ${JSON.stringify(constraint.expressionUnit)}.`,
        {
          fieldPath: "nutrients.expressionUnit",
          source: { value: constraint.expressionUnit }
        }
      )
    );
    ok = false;
  }
  if (constraint.quantityBasis !== CANONICAL_QUANTITY_BASIS2) {
    entries.push(
      fatalError(
        "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
        `Nutrient "${expectedNutrient}" quantity basis must be "${CANONICAL_QUANTITY_BASIS2}", received ${JSON.stringify(constraint.quantityBasis)}.`,
        {
          fieldPath: "nutrients.quantityBasis",
          source: { value: constraint.quantityBasis }
        }
      )
    );
    ok = false;
  }
  if (constraint.provenance.canonicalQuantityBasis !== CANONICAL_QUANTITY_BASIS2) {
    entries.push(
      fatalError(
        "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
        `Nutrient "${expectedNutrient}" provenance basis must be "${CANONICAL_QUANTITY_BASIS2}", received ${JSON.stringify(constraint.provenance.canonicalQuantityBasis)}.`,
        { fieldPath: "nutrients.provenance.canonicalQuantityBasis" }
      )
    );
    ok = false;
  }
  const { lower, upper, lowerInclusive, upperInclusive } = constraint.bounds;
  if (lower !== null && (typeof lower !== "number" || !Number.isFinite(lower) || lower < 0) || upper !== null && (typeof upper !== "number" || !Number.isFinite(upper) || upper < 0) || lower !== null && upper !== null && lower > upper || typeof lowerInclusive !== "boolean" || typeof upperInclusive !== "boolean") {
    entries.push(
      fatalError(
        "INVALID_MODEL_BOUNDS",
        `Nutrient "${expectedNutrient}" bounds must be finite non-null values with lower <= upper and explicit inclusivity; received [${JSON.stringify(lower)}, ${JSON.stringify(upper)}].`,
        { fieldPath: "nutrients.bounds" }
      )
    );
    ok = false;
  }
  if (!validateCoverage(
    constraint.terms,
    variables,
    entries,
    `nutrients.${expectedNutrient}`
  ))
    ok = false;
  for (let index = 0; index < constraint.terms.length; index += 1) {
    const term = constraint.terms[index];
    const path = `nutrients.${expectedNutrient}.terms[${index}]`;
    const variable = variablesById.get(term.variableId);
    if (variable === void 0) {
      entries.push(
        fatalError(
          "UNKNOWN_MODEL_VARIABLE",
          `Nutrient term references unknown variable "${term.variableId}".`,
          {
            fieldPath: `${path}.variableId`,
            source: { value: term.variableId }
          }
        )
      );
      ok = false;
      continue;
    }
    if (term.selectedItemId !== variable.selectedItemId || term.sourceFeedId !== variable.sourceFeedId) {
      entries.push(
        fatalError(
          "INCONSISTENT_MODEL_IDENTITY",
          `Nutrient term for "${term.variableId}" does not match the variable identity (selectedItemId="${term.selectedItemId}", sourceFeedId="${term.sourceFeedId}").`,
          {
            fieldPath: `${path}.selectedItemId`,
            source: { value: term.selectedItemId }
          }
        )
      );
      ok = false;
    }
    if (typeof term.coefficient !== "number" || !Number.isFinite(term.coefficient) || term.coefficient < 0) {
      entries.push(
        fatalError(
          "INVALID_MODEL_INPUT",
          `Nutrient "${expectedNutrient}" coefficient for "${term.variableId}" must be a finite non-negative number; received ${JSON.stringify(term.coefficient)}.`,
          {
            fieldPath: `${path}.coefficient`,
            source: { value: term.coefficient }
          }
        )
      );
      ok = false;
    }
  }
  return ok;
}
function cloneDfi(constraint) {
  return {
    id: constraint.id,
    kind: constraint.kind,
    lowerBound: constraint.lowerBound,
    upperBound: constraint.upperBound,
    quantityUnit: constraint.quantityUnit,
    quantityBasis: constraint.quantityBasis,
    terms: constraint.terms.map((term) => ({ ...term }))
  };
}
function cloneNutrient(constraint) {
  return {
    id: constraint.id,
    kind: constraint.kind,
    nutrient: constraint.nutrient,
    bounds: { ...constraint.bounds },
    expressionUnit: constraint.expressionUnit,
    quantityBasis: constraint.quantityBasis,
    terms: constraint.terms.map((term) => ({ ...term })),
    provenance: {
      generatorVersion: constraint.provenance.generatorVersion,
      canonicalQuantityBasis: constraint.provenance.canonicalQuantityBasis,
      requirement: {
        nutrient: constraint.provenance.requirement.nutrient,
        semantics: constraint.provenance.requirement.semantics,
        value: constraint.provenance.requirement.value,
        unit: constraint.provenance.requirement.unit,
        timeBasis: constraint.provenance.requirement.timeBasis,
        basis: constraint.provenance.requirement.basis,
        source: constraint.provenance.requirement.source,
        horse: constraint.provenance.requirement.horse === void 0 ? void 0 : structuredClone(constraint.provenance.requirement.horse)
      },
      coefficientCount: constraint.provenance.coefficientCount
    }
  };
}
function cloneObjective(objective) {
  const terms = objective.terms.map((term) => ({
    ...term
  }));
  return {
    policy: objective.policy,
    direction: objective.direction,
    terms,
    expressionUnit: objective.expressionUnit,
    provenance: { ...objective.provenance }
  };
}
function deepFreeze3(value) {
  if (value === null || typeof value !== "object") return value;
  const record = value;
  for (const key of Object.keys(record)) {
    const child = record[key];
    if (child !== null && typeof child === "object") deepFreeze3(child);
  }
  return Object.freeze(record);
}
function finalizeFailure(entries) {
  const diagnostics = collectDiagnostics([...entries]);
  const blocking = diagnostics.filter((entry) => entry.blocksProgression);
  const warnings = diagnostics.filter((entry) => !entry.blocksProgression);
  return {
    ok: false,
    model: null,
    diagnostics,
    blocking,
    warnings,
    metadata: null
  };
}
function assembleFormulationModel(input) {
  const entries = [];
  const upstream = extractUpstream(input, entries);
  if (upstream === null) return finalizeFailure(entries);
  const objectiveResult = resolveObjective(input.objective, upstream.variables);
  if (!objectiveResult.ok) {
    return finalizeFailure([...entries, ...objectiveResult.diagnostics]);
  }
  const objective = objectiveResult.objective;
  if (!validateVariables(upstream.variables, entries)) {
    return finalizeFailure(entries);
  }
  const variablesById = new Map(
    upstream.variables.map((variable) => [variable.variableId, variable])
  );
  if (!validateDfi(upstream.dfi, upstream.variables, variablesById, entries) || !validateNutrient(
    upstream.cp,
    "cp",
    CP_ID,
    "g/day",
    upstream.variables,
    variablesById,
    entries
  ) || !validateNutrient(
    upstream.de,
    "de",
    DE_ID,
    "Mcal/day",
    upstream.variables,
    variablesById,
    entries
  )) {
    return finalizeFailure(entries);
  }
  const variables = structuredClone(upstream.variables);
  const dfi = cloneDfi(upstream.dfi);
  const cp = cloneNutrient(upstream.cp);
  const de = cloneNutrient(upstream.de);
  const clonedObjective = cloneObjective(objective);
  const constraints = [dfi, cp, de];
  const metadata = {
    assemblyVersion: ASSEMBLY_VERSION,
    canonicalQuantityBasis: CANONICAL_QUANTITY_BASIS2,
    variableCount: variables.length,
    constraintCount: constraints.length,
    objectivePolicy: objective.policy,
    provenance: {
      variables: "phase-08-decision-variables",
      dfi: "phase-09-daily-feed-intake",
      nutrients: "phase-10-cp-de",
      objective: objective.policy === "feasibility" ? "explicit-feasibility-approval" : objective.provenance.approvalSource
    }
  };
  const model = {
    variables,
    constraints,
    objective: clonedObjective,
    metadata
  };
  deepFreeze3(model);
  return {
    ok: true,
    model,
    diagnostics: [],
    blocking: [],
    warnings: upstream.warnings,
    metadata
  };
}

// calc/formulation/solver/highsBackend.ts
import highs from "highs";
var highsPromise = null;
var highsVersion = "unknown";
function getHighs() {
  if (highsPromise === null) {
    highsPromise = highs().then((runtime) => {
      highsVersion = runtime.version.string;
      return runtime;
    }).catch((error2) => {
      highsPromise = null;
      throw error2;
    });
  }
  return highsPromise;
}
function mapBackendStatus(statusCode, runtime) {
  const status = runtime.constants.modelStatus;
  switch (statusCode) {
    case status.optimal:
      return "optimal";
    case status.infeasible:
      return "infeasible";
    case status.unbounded:
      return "unbounded";
    case status.unboundedOrInfeasible:
      return "infeasibleOrUnbounded";
    case status.objectiveBound:
      return "boundReached";
    case status.objectiveTarget:
      return "targetReached";
    case status.timeLimit:
      return "timeLimit";
    case status.iterationLimit:
      return "iterationLimit";
    case status.solutionLimit:
      return "solutionCountLimit";
    case status.interrupted:
      return "interrupted";
    case status.unknown:
      return "unknown";
    case status.notSet:
      return "notSet";
    case status.empty:
      return "empty";
    case status.loadError:
      return "loadError";
    case status.modelError:
      return "modelError";
    case status.presolveError:
      return "presolveError";
    case status.solveError:
      return "solveError";
    case status.postsolveError:
      return "postsolveError";
    default:
      return "unknown";
  }
}
function mayHavePrimal(status) {
  return !(status === "infeasible" || status === "notSet" || status === "empty" || status === "loadError" || status === "modelError" || status === "presolveError" || status === "solveError" || status === "postsolveError" || status === "error");
}
function toHiGhsModelData(input, runtime) {
  const numCols = input.variables.length;
  const numRows = input.constraints.length;
  const colCost = new Float64Array(numCols);
  const colLower = new Float64Array(numCols);
  const colUpper = new Float64Array(numCols);
  const rowLower = new Float64Array(numRows);
  const rowUpper = new Float64Array(numRows);
  const colNames = input.variables.map((variable) => variable.variableId);
  const rowNames = input.constraints.map(
    (constraint) => constraint.constraintId
  );
  for (let index = 0; index < numCols; index += 1) {
    const variable = input.variables[index];
    colLower[index] = variable.lowerBound;
    colUpper[index] = variable.upperBound === null ? runtime.infinity : variable.upperBound;
  }
  for (let index = 0; index < numRows; index += 1) {
    const constraint = input.constraints[index];
    rowLower[index] = constraint.lowerBound === null ? -runtime.infinity : constraint.lowerBound;
    rowUpper[index] = constraint.upperBound === null ? runtime.infinity : constraint.upperBound;
  }
  for (const term of input.objective.terms) {
    colCost[term.variableIndex] = term.coefficient;
  }
  const columns = Array.from(
    { length: numCols },
    () => []
  );
  input.constraints.forEach((constraint, row) => {
    for (const term of constraint.terms) {
      if (term.coefficient !== 0) {
        columns[term.variableIndex].push({ row, value: term.coefficient });
      }
    }
  });
  const starts = new Int32Array(numCols + 1);
  const indices = [];
  const values = [];
  for (let column = 0; column < numCols; column += 1) {
    starts[column] = indices.length;
    const entries = columns[column];
    entries.sort((left, right) => left.row - right.row);
    for (const entry of entries) {
      indices.push(entry.row);
      values.push(entry.value);
    }
    starts[column + 1] = indices.length;
  }
  return {
    numCols,
    numRows,
    colCost,
    colLower,
    colUpper,
    rowLower,
    rowUpper,
    matrix: {
      format: "csc",
      numRows,
      numCols,
      starts,
      indices: Int32Array.from(indices),
      values: Float64Array.from(values)
    },
    colNames,
    rowNames,
    sense: input.objective.direction === "minimize" ? runtime.constants.objectiveSense.minimize : runtime.constants.objectiveSense.maximize
  };
}
var highsBackend = {
  id: "highs",
  get version() {
    return highsVersion;
  },
  async solve(input, options) {
    const runtime = await getHighs();
    let status = "unknown";
    let objectiveValue = null;
    let variableValues;
    let primalAvailable = false;
    let tolerances = null;
    let message;
    try {
      const data = toHiGhsModelData(input, runtime);
      runtime.withModel(data, (model) => {
        if (options.timeLimitSeconds !== void 0) {
          model.options.set("time_limit", options.timeLimitSeconds);
        }
        model.run();
        tolerances = {
          primalFeasibility: Number(
            model.options.get("primal_feasibility_tolerance")
          ),
          dualFeasibility: Number(
            model.options.get("dual_feasibility_tolerance")
          )
        };
        const statusCode = model.getModelStatus();
        status = mapBackendStatus(statusCode, runtime);
        if (status === "optimal") {
          try {
            const solution = model.getSolution();
            variableValues = Array.from(solution.colValue);
            objectiveValue = model.getObjectiveValue();
            primalAvailable = true;
          } catch (error2) {
            primalAvailable = false;
            message = error2 instanceof Error ? error2.message : String(error2);
          }
        } else if (mayHavePrimal(status)) {
          try {
            const solution = model.getSolution();
            variableValues = Array.from(solution.colValue);
            objectiveValue = model.getObjectiveValue();
            primalAvailable = true;
          } catch {
            primalAvailable = false;
          }
        }
      });
    } catch (error2) {
      return {
        status: "error",
        objectiveValue: null,
        primalAvailable: false,
        tolerances: {
          primalFeasibility: Number.NaN,
          dualFeasibility: Number.NaN
        },
        backendVersion: highsVersion,
        message: error2 instanceof Error ? error2.message : String(error2)
      };
    }
    if (tolerances === null) {
      return {
        status: "error",
        objectiveValue: null,
        primalAvailable: false,
        tolerances: {
          primalFeasibility: Number.NaN,
          dualFeasibility: Number.NaN
        },
        backendVersion: highsVersion,
        message: "HiGHS tolerances were not available."
      };
    }
    return {
      status,
      objectiveValue,
      variableValues,
      primalAvailable,
      tolerances,
      backendVersion: highsVersion,
      message
    };
  }
};

// calc/formulation/solver/translator.ts
var TranslationFailure = class extends Error {
  constructor(diagnostics) {
    super(diagnostics[0]?.message ?? "Solver translation failed.");
    this.diagnostics = diagnostics;
    this.name = "TranslationFailure";
  }
  diagnostics;
};
function failure5(fieldPath, message, expected, actual) {
  throw new TranslationFailure([
    {
      code: "SOLVER_TRANSLATION_FAILED",
      severity: "fatal",
      fieldPath,
      message,
      blocksProgression: true,
      ...expected !== void 0 ? { expected } : {},
      ...actual !== void 0 ? { actual } : {}
    }
  ]);
}
function isBound(value) {
  return value === null || typeof value === "number" && Number.isFinite(value);
}
function isFiniteNumber4(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function translateUnchecked(model) {
  if (model.variables.length === 0) {
    failure5("variables", "The model has no decision variables.");
  }
  if (model.constraints.length === 0) {
    failure5("constraints", "The model has no constraints.");
  }
  const variableIndex = /* @__PURE__ */ new Map();
  model.variables.forEach((variable, index) => {
    if (variableIndex.has(variable.variableId)) {
      failure5(
        `variables[${index}].variableId`,
        `Duplicate variable identifier "${variable.variableId}".`,
        variable.variableId,
        [...variableIndex.keys()].find((id) => id === variable.variableId)
      );
    }
    variableIndex.set(variable.variableId, index);
  });
  const translatedVariables = model.variables.map((variable, index) => {
    if (variable.kind !== "feedQuantity" || variable.domain !== "continuous" || variable.quantityUnit !== "kg/day" || variable.quantityBasis !== "kgAsFedPerDay") {
      failure5(
        `variables[${index}]`,
        "Only continuous feed-quantity variables on the kg/day as-fed basis are supported.",
        {
          kind: "feedQuantity",
          domain: "continuous",
          quantityUnit: "kg/day",
          quantityBasis: "kgAsFedPerDay"
        },
        {
          kind: variable.kind,
          domain: variable.domain,
          quantityUnit: variable.quantityUnit,
          quantityBasis: variable.quantityBasis
        }
      );
    }
    if (!isFiniteNumber4(variable.lowerBound) || variable.lowerBound < 0) {
      failure5(
        `variables[${index}].lowerBound`,
        "Variable lower bounds must be finite and non-negative.",
        "finite non-negative number",
        variable.lowerBound
      );
    }
    if (variable.upperBound !== null && (!isFiniteNumber4(variable.upperBound) || variable.upperBound < variable.lowerBound)) {
      failure5(
        `variables[${index}].upperBound`,
        "Variable upper bounds must be finite and not below the lower bound.",
        `>= ${variable.lowerBound}`,
        variable.upperBound
      );
    }
    return {
      variableId: variable.variableId,
      lowerBound: variable.lowerBound,
      upperBound: variable.upperBound
    };
  });
  const constraintIndex = /* @__PURE__ */ new Map();
  const translatedConstraints = model.constraints.map((constraint, index) => {
    if (constraintIndex.has(constraint.id)) {
      failure5(
        `constraints[${index}].id`,
        `Duplicate constraint identifier "${constraint.id}".`,
        constraint.id,
        [...constraintIndex.keys()].find((id) => id === constraint.id)
      );
    }
    constraintIndex.set(constraint.id, index);
    const constraintKind = constraint.kind;
    let lowerBound;
    let upperBound;
    if (constraintKind === "daily-feed-intake") {
      const daily = constraint;
      lowerBound = daily.lowerBound;
      upperBound = daily.upperBound;
    } else if (constraintKind === "nutrient") {
      const nutrient = constraint;
      lowerBound = nutrient.bounds.lower;
      upperBound = nutrient.bounds.upper;
    } else {
      failure5(
        `constraints[${index}].kind`,
        "Unsupported constraint kind.",
        "daily-feed-intake or nutrient",
        constraintKind
      );
    }
    if (!isBound(lowerBound) || !isBound(upperBound)) {
      failure5(
        `constraints[${index}].bounds`,
        "Constraint bounds must be finite or explicitly null.",
        "finite number or null",
        { lowerBound, upperBound }
      );
    }
    if (lowerBound !== null && upperBound !== null && lowerBound > upperBound) {
      failure5(
        `constraints[${index}].bounds`,
        "Constraint lower bound must not exceed its upper bound.",
        { lowerBound, upperBound },
        { lowerBound, upperBound }
      );
    }
    const termIndices = /* @__PURE__ */ new Set();
    const terms = constraint.terms.map((term, termIndex) => {
      const variableIndexValue = variableIndex.get(term.variableId);
      if (variableIndexValue === void 0) {
        failure5(
          `constraints[${index}].terms[${termIndex}].variableId`,
          `Unknown variable identifier "${term.variableId}".`,
          [...variableIndex.keys()],
          term.variableId
        );
      }
      if (termIndices.has(variableIndexValue)) {
        failure5(
          `constraints[${index}].terms[${termIndex}].variableId`,
          `Duplicate term for variable "${term.variableId}" in constraint "${constraint.id}".`,
          term.variableId,
          term.variableId
        );
      }
      termIndices.add(variableIndexValue);
      if (!isFiniteNumber4(term.coefficient)) {
        failure5(
          `constraints[${index}].terms[${termIndex}].coefficient`,
          "Constraint coefficients must be finite.",
          "finite number",
          term.coefficient
        );
      }
      return {
        variableIndex: variableIndexValue,
        coefficient: term.coefficient
      };
    });
    if (terms.length === 0) {
      failure5(
        `constraints[${index}].terms`,
        `Constraint "${constraint.id}" has no terms.`,
        "at least one term",
        0
      );
    }
    return {
      constraintId: constraint.id,
      lowerBound,
      upperBound,
      terms
    };
  });
  const objectiveTermIndices = /* @__PURE__ */ new Set();
  const objectiveTerms = model.objective.terms.map((term, index) => {
    const variableIndexValue = variableIndex.get(term.variableId);
    if (variableIndexValue === void 0) {
      failure5(
        `objective.terms[${index}].variableId`,
        `Unknown objective variable identifier "${term.variableId}".`,
        [...variableIndex.keys()],
        term.variableId
      );
    }
    if (objectiveTermIndices.has(variableIndexValue)) {
      failure5(
        `objective.terms[${index}].variableId`,
        `Duplicate objective term for variable "${term.variableId}".`,
        term.variableId,
        term.variableId
      );
    }
    objectiveTermIndices.add(variableIndexValue);
    if (!isFiniteNumber4(term.coefficient)) {
      failure5(
        `objective.terms[${index}].coefficient`,
        "Objective coefficients must be finite.",
        "finite number",
        term.coefficient
      );
    }
    return {
      variableIndex: variableIndexValue,
      coefficient: term.coefficient
    };
  });
  if (model.objective.direction !== "minimize" && model.objective.direction !== "maximize") {
    failure5(
      "objective.direction",
      "Unsupported objective direction.",
      "minimize or maximize",
      model.objective.direction
    );
  }
  return {
    ok: true,
    input: {
      variables: translatedVariables,
      constraints: translatedConstraints,
      objective: {
        direction: model.objective.direction,
        terms: objectiveTerms
      }
    }
  };
}
function translateModel(model) {
  try {
    return translateUnchecked(model);
  } catch (error2) {
    if (error2 instanceof TranslationFailure) {
      return { ok: false, diagnostics: error2.diagnostics };
    }
    throw error2;
  }
}

// calc/formulation/solver/verification.ts
function fail2(fieldPath, expected, actual, tolerance, variableId, constraintId) {
  return {
    ok: false,
    code: "SOLVER_VERIFICATION_FAILED",
    fieldPath,
    expected,
    actual,
    tolerance,
    ...variableId !== void 0 ? { variableId } : {},
    ...constraintId !== void 0 ? { constraintId } : {}
  };
}
function objectiveRecomputeTolerance(reported, recomputed, termCount) {
  const scale = Math.max(1, Math.abs(reported), Math.abs(recomputed));
  return Math.max(
    Number.EPSILON,
    Number.EPSILON * Math.max(64, termCount + 2) * scale
  );
}
function computeObjective(input, values) {
  let total = 0;
  for (const term of input.objective.terms) {
    const variable = input.variables[term.variableIndex];
    total += term.coefficient * values[variable.variableId];
  }
  return total;
}
function verifySolution(input, values, objectiveValue, tolerances) {
  if (!Number.isFinite(tolerances.primalFeasibility) || tolerances.primalFeasibility < 0 || !Number.isFinite(tolerances.dualFeasibility) || tolerances.dualFeasibility < 0) {
    return fail2("tolerances", Number.NaN, Number.NaN, 0);
  }
  for (const variable of input.variables) {
    const value = values[variable.variableId];
    if (value === void 0 || !Number.isFinite(value)) {
      return fail2(
        `variables[${input.variables.indexOf(variable)}].value`,
        Number.NaN,
        Number.NaN,
        tolerances.primalFeasibility,
        variable.variableId
      );
    }
    if (value < variable.lowerBound - tolerances.primalFeasibility) {
      return fail2(
        `variables[${input.variables.indexOf(variable)}].lowerBound`,
        variable.lowerBound,
        value,
        tolerances.primalFeasibility,
        variable.variableId
      );
    }
    if (variable.upperBound !== null && value > variable.upperBound + tolerances.primalFeasibility) {
      return fail2(
        `variables[${input.variables.indexOf(variable)}].upperBound`,
        variable.upperBound,
        value,
        tolerances.primalFeasibility,
        variable.variableId
      );
    }
  }
  for (const constraint of input.constraints) {
    let activity = 0;
    for (const term of constraint.terms) {
      const variable = input.variables[term.variableIndex];
      activity += term.coefficient * values[variable.variableId];
    }
    if (constraint.lowerBound !== null && activity < constraint.lowerBound - tolerances.primalFeasibility) {
      return fail2(
        `constraints[${input.constraints.indexOf(constraint)}].lowerBound`,
        constraint.lowerBound,
        activity,
        tolerances.primalFeasibility,
        void 0,
        constraint.constraintId
      );
    }
    if (constraint.upperBound !== null && activity > constraint.upperBound + tolerances.primalFeasibility) {
      return fail2(
        `constraints[${input.constraints.indexOf(constraint)}].upperBound`,
        constraint.upperBound,
        activity,
        tolerances.primalFeasibility,
        void 0,
        constraint.constraintId
      );
    }
  }
  const recomputed = computeObjective(input, values);
  if (!Number.isFinite(recomputed)) {
    return fail2(
      "objective.recomputed",
      objectiveValue,
      recomputed,
      Number.EPSILON
    );
  }
  if (!Number.isFinite(objectiveValue)) {
    return fail2(
      "objective.recomputed",
      objectiveValue,
      recomputed,
      Number.EPSILON
    );
  }
  const tolerance = objectiveRecomputeTolerance(
    objectiveValue,
    recomputed,
    input.objective.terms.length
  );
  if (Math.abs(recomputed - objectiveValue) > tolerance) {
    return fail2("objective.recomputed", objectiveValue, recomputed, tolerance);
  }
  const verification = {
    feasible: true,
    variableCount: input.variables.length,
    constraintCount: input.constraints.length,
    objectiveRecomputed: recomputed,
    objectiveReported: objectiveValue,
    bounds: "verified",
    constraints: "verified",
    tolerances: {
      primalFeasibility: tolerances.primalFeasibility,
      dualFeasibility: tolerances.dualFeasibility,
      objectiveRecompute: tolerance
    }
  };
  return { ok: true, verification };
}

// calc/formulation/solver/solve.ts
function deepFreeze4(value) {
  if (value === null || typeof value !== "object") {
    return value;
  }
  const record = value;
  if (!Object.isFrozen(record)) {
    for (const key of Reflect.ownKeys(record)) {
      const child = record[key];
      if (child !== null && typeof child === "object") {
        deepFreeze4(child);
      }
    }
    Object.freeze(record);
  }
  return value;
}
function createResult(init) {
  const result = {
    ok: init.outcome === "optimal" && init.accepted !== null,
    outcome: init.outcome,
    candidate: init.candidate ?? null,
    accepted: init.accepted ?? null,
    model: init.model ?? null,
    validation: init.validation ?? null,
    diagnostics: collectDiagnostics(init.diagnostics),
    backend: init.backend ?? null,
    options: init.options,
    failureStage: init.failureStage
  };
  return deepFreeze4(result);
}
function snapshotModel(model) {
  return deepFreeze4(structuredClone(model));
}
function normalizeOptions(options) {
  const value = options.timeLimitSeconds;
  if (value === void 0) {
    return { ok: true, timeLimitSeconds: null };
  }
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    return {
      ok: false,
      diagnostic: {
        code: "SOLVER_INVALID_OPTIONS",
        severity: "fatal",
        fieldPath: "timeLimitSeconds",
        message: "timeLimitSeconds must be a finite positive number.",
        blocksProgression: true,
        expected: "finite positive number",
        actual: value
      }
    };
  }
  return { ok: true, timeLimitSeconds: value };
}
function extractPrimal(input, result) {
  if (!result.primalAvailable) {
    return { ok: false, reason: "no-primal" };
  }
  if (result.variableValues === void 0) {
    return {
      ok: false,
      reason: "malformed",
      message: "The backend reported a primal without variable values."
    };
  }
  if (result.variableValues.length !== input.variables.length) {
    return {
      ok: false,
      reason: "malformed",
      message: "The backend primal length does not match the translated variables."
    };
  }
  const values = {};
  for (let index = 0; index < input.variables.length; index += 1) {
    const value = result.variableValues[index];
    if (typeof value !== "number" || !Number.isFinite(value)) {
      return {
        ok: false,
        reason: "malformed",
        message: "The backend primal contains a missing or non-finite value."
      };
    }
    values[input.variables[index].variableId] = value;
  }
  if (result.objectiveValue === null || !Number.isFinite(result.objectiveValue)) {
    return {
      ok: false,
      reason: "malformed",
      message: "The backend primal has no finite objective value."
    };
  }
  return { ok: true, values, objectiveValue: result.objectiveValue };
}
function candidate(input, extraction) {
  return {
    status: "candidate",
    variableValues: extraction.values,
    objectiveValue: extraction.objectiveValue
  };
}
function verificationDiagnostic(failure9) {
  return {
    code: "SOLVER_VERIFICATION_FAILED",
    severity: "error",
    fieldPath: failure9.fieldPath,
    message: `Solution verification failed at ${failure9.fieldPath} (expected ${failure9.expected}, actual ${failure9.actual}, tolerance ${failure9.tolerance}).`,
    blocksProgression: true,
    ...failure9.variableId !== void 0 ? { variableId: failure9.variableId } : {},
    ...failure9.constraintId !== void 0 ? { constraintId: failure9.constraintId } : {},
    expected: failure9.expected,
    actual: failure9.actual
  };
}
function outcomeForBackendStatus(status) {
  switch (status) {
    case "optimal":
      return "optimal";
    case "infeasible":
      return "infeasible";
    case "unbounded":
      return "unbounded";
    case "infeasibleOrUnbounded":
      return "infeasibleOrUnbounded";
    case "boundReached":
    case "targetReached":
    case "timeLimit":
    case "iterationLimit":
    case "solutionCountLimit":
      return "limitReached";
    case "interrupted":
      return "interrupted";
    case "unknown":
      return "unknown";
    case "notSet":
    case "empty":
      return "malformedResult";
    case "loadError":
    case "modelError":
    case "presolveError":
    case "solveError":
    case "postsolveError":
    case "error":
      return "backendUnavailable";
  }
}
async function solveFormulationModel(model, options = {}, backend = highsBackend) {
  const normalized = normalizeOptions(options);
  if (!normalized.ok) {
    return createResult({
      outcome: "error",
      failureStage: "options",
      diagnostics: [normalized.diagnostic],
      options: { timeLimitSeconds: null }
    });
  }
  const executionOptions = { timeLimitSeconds: normalized.timeLimitSeconds };
  let snapshot;
  try {
    snapshot = snapshotModel(model);
  } catch (error2) {
    return createResult({
      outcome: "translationFailed",
      failureStage: "translation",
      diagnostics: [
        fatalError(
          "SOLVER_TRANSLATION_FAILED",
          "The formulation model could not be snapshotted for execution.",
          { fieldPath: "model" }
        )
      ],
      options: executionOptions
    });
  }
  const validation = validateFormulationModel(snapshot);
  if (!validation.ok) {
    const outcome = validation.analysis.feasibility === "proven-infeasible" ? "infeasible" : "gateFailed";
    return createResult({
      outcome,
      failureStage: outcome === "infeasible" ? null : "gate",
      diagnostics: validation.diagnostics,
      validation,
      options: executionOptions
    });
  }
  const translated = translateModel(validation.model);
  if (!translated.ok) {
    return createResult({
      outcome: "translationFailed",
      failureStage: "translation",
      diagnostics: translated.diagnostics,
      model: snapshot,
      validation,
      options: executionOptions
    });
  }
  const backendOptions = {
    timeLimitSeconds: normalized.timeLimitSeconds ?? void 0
  };
  let backendResult;
  try {
    backendResult = await backend.solve(translated.input, backendOptions);
  } catch (error2) {
    return createResult({
      outcome: "backendUnavailable",
      failureStage: "backend",
      diagnostics: [
        fatalError(
          "SOLVER_BACKEND_UNAVAILABLE",
          "The solver backend failed before returning a result.",
          { fieldPath: "backend" }
        )
      ],
      model: snapshot,
      validation,
      backend: { id: backend.id, version: backend.version },
      options: executionOptions
    });
  }
  const backendInfo = {
    id: backend.id,
    version: backendResult.backendVersion ?? backend.version
  };
  if (backendResult.status === "error" || backendResult.status === "loadError" || backendResult.status === "modelError" || backendResult.status === "presolveError" || backendResult.status === "solveError" || backendResult.status === "postsolveError") {
    return createResult({
      outcome: "backendUnavailable",
      failureStage: "backend",
      diagnostics: [
        fatalError(
          "SOLVER_BACKEND_UNAVAILABLE",
          backendResult.message ?? "The solver backend returned an error status.",
          { fieldPath: "backend" }
        )
      ],
      model: snapshot,
      validation,
      backend: backendInfo,
      options: executionOptions
    });
  }
  if (backendResult.status === "notSet" || backendResult.status === "empty") {
    return createResult({
      outcome: "malformedResult",
      failureStage: "result",
      diagnostics: [
        fatalError(
          "SOLVER_RESULT_MALFORMED",
          "The solver returned no usable model or status.",
          { fieldPath: "solution" }
        )
      ],
      model: snapshot,
      validation,
      backend: backendInfo,
      options: executionOptions
    });
  }
  const extraction = extractPrimal(translated.input, backendResult);
  if (backendResult.status === "optimal") {
    if (!extraction.ok) {
      return createResult({
        outcome: "malformedResult",
        failureStage: "result",
        diagnostics: [
          fatalError(
            "SOLVER_RESULT_MALFORMED",
            extraction.message ?? "The optimal solver result has no usable primal solution.",
            { fieldPath: "solution" }
          )
        ],
        model: snapshot,
        validation,
        backend: backendInfo,
        options: executionOptions
      });
    }
    const verification = verifySolution(
      translated.input,
      extraction.values,
      extraction.objectiveValue,
      backendResult.tolerances
    );
    if (!verification.ok) {
      return createResult({
        outcome: "verificationFailed",
        failureStage: "verification",
        diagnostics: [verificationDiagnostic(verification)],
        model: snapshot,
        validation,
        candidate: candidate(translated.input, extraction),
        backend: backendInfo,
        options: executionOptions
      });
    }
    const accepted = {
      status: "accepted",
      variableValues: extraction.values,
      objectiveValue: extraction.objectiveValue,
      verification: verification.verification
    };
    return createResult({
      outcome: "optimal",
      failureStage: null,
      diagnostics: [],
      model: snapshot,
      validation,
      accepted,
      backend: backendInfo,
      options: executionOptions
    });
  }
  if (backendResult.status === "infeasible") {
    return createResult({
      outcome: "infeasible",
      failureStage: null,
      diagnostics: [],
      model: snapshot,
      validation,
      backend: backendInfo,
      options: executionOptions
    });
  }
  if (!extraction.ok) {
    if (extraction.reason === "malformed") {
      return createResult({
        outcome: "malformedResult",
        failureStage: "result",
        diagnostics: [
          fatalError(
            "SOLVER_RESULT_MALFORMED",
            extraction.message ?? "The solver result has no usable primal solution.",
            { fieldPath: "solution" }
          )
        ],
        model: snapshot,
        validation,
        backend: backendInfo,
        options: executionOptions
      });
    }
    return createResult({
      outcome: outcomeForBackendStatus(backendResult.status),
      failureStage: null,
      diagnostics: [],
      model: snapshot,
      validation,
      backend: backendInfo,
      options: executionOptions
    });
  }
  return createResult({
    outcome: outcomeForBackendStatus(backendResult.status),
    failureStage: null,
    diagnostics: [],
    model: snapshot,
    validation,
    candidate: candidate(translated.input, extraction),
    backend: backendInfo,
    options: executionOptions
  });
}

// calc/formulation/resultReconstruction/canonical.ts
import { createHash } from "crypto";
var MODEL_FINGERPRINT_DOMAIN = "vetwo.feed.formulation.model";
var MODEL_FINGERPRINT_VERSION = "1";
function stableStringify2(value) {
  if (value === void 0) return "undefined";
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value) ?? "undefined";
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify2(item)).join(",")}]`;
  }
  const record = value;
  const keys = Object.keys(record).filter((key) => record[key] !== void 0).sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${stableStringify2(record[key])}`).join(",")}}`;
}
function canonicalJson(value) {
  return stableStringify2(value);
}
function computeModelFingerprint(model) {
  const payload = {
    domain: MODEL_FINGERPRINT_DOMAIN,
    version: MODEL_FINGERPRINT_VERSION,
    model
  };
  return createHash("sha256").update(canonicalJson(payload), "utf8").digest("hex");
}
function stableEqual(left, right) {
  return canonicalJson(left) === canonicalJson(right);
}

// calc/formulation/resultReconstruction/mapping.ts
function isNonEmptyString3(value) {
  return typeof value === "string" && value.trim() !== "";
}
function invalid(message, context = {}) {
  return fatalError("INVALID_MODEL_INPUT", message, {
    fieldPath: context.fieldPath,
    ...context.variableId !== void 0 ? { variableId: context.variableId } : {},
    ...context.constraintId !== void 0 ? { constraintId: context.constraintId } : {},
    ...context.feedId !== void 0 ? { feedId: context.feedId } : {},
    source: {
      field: context.fieldPath,
      value: context.actual,
      dataset: "phase-14-reconstruction"
    }
  });
}
function indexModelVariables(model) {
  const byId = /* @__PURE__ */ new Map();
  const bySelectedItemId = /* @__PURE__ */ new Map();
  const diagnostics = [];
  for (const variable of model.variables) {
    if (!isNonEmptyString3(variable.variableId)) {
      diagnostics.push(
        invalid("Model variable id must be a non-empty string.", {
          fieldPath: "variables[].variableId"
        })
      );
      continue;
    }
    if (byId.has(variable.variableId)) {
      diagnostics.push(
        invalid(`Duplicate model variable id "${variable.variableId}".`, {
          variableId: variable.variableId,
          fieldPath: "variables[].variableId",
          expected: "unique",
          actual: variable.variableId
        })
      );
      continue;
    }
    byId.set(variable.variableId, variable);
    if (!isNonEmptyString3(variable.selectedItemId)) {
      diagnostics.push(
        invalid("Model variable selectedItemId must be a non-empty string.", {
          variableId: variable.variableId,
          fieldPath: "variables[].selectedItemId"
        })
      );
      continue;
    }
    if (bySelectedItemId.has(variable.selectedItemId)) {
      diagnostics.push(
        invalid(
          `Duplicate model selectedItemId "${variable.selectedItemId}".`,
          {
            variableId: variable.variableId,
            fieldPath: "variables[].selectedItemId",
            expected: "unique",
            actual: variable.selectedItemId
          }
        )
      );
      continue;
    }
    bySelectedItemId.set(variable.selectedItemId, variable);
  }
  return diagnostics.length === 0 ? { byId, bySelectedItemId } : null;
}
function indexRequest(request) {
  const byItemId = /* @__PURE__ */ new Map();
  for (const selected of request.selectedFeeds) {
    if (!isNonEmptyString3(selected.itemId)) return null;
    if (byItemId.has(selected.itemId)) return null;
    byItemId.set(selected.itemId, selected);
  }
  return { byItemId };
}
function indexNormalized(normalized) {
  const byItemId = /* @__PURE__ */ new Map();
  const cpByItemId = /* @__PURE__ */ new Map();
  const deByItemId = /* @__PURE__ */ new Map();
  for (const feed of normalized.feeds) {
    if (!isNonEmptyString3(feed.itemId)) return null;
    if (byItemId.has(feed.itemId)) return null;
    byItemId.set(feed.itemId, feed);
  }
  for (const coefficient of normalized.cpCoefficients) {
    if (cpByItemId.has(coefficient.itemId)) return null;
    cpByItemId.set(coefficient.itemId, coefficient.value);
  }
  for (const coefficient of normalized.deCoefficients) {
    if (deByItemId.has(coefficient.itemId)) return null;
    deByItemId.set(coefficient.itemId, coefficient.value);
  }
  return {
    byItemId,
    cpByItemId,
    deByItemId,
    dfiLower: normalized.dfiLower.value,
    dfiUpper: normalized.dfiUpper.value
  };
}
function metadataFor(variable, requestIndex, normalizedIndex, diagnostics) {
  const requestSelected = requestIndex?.byItemId.get(variable.selectedItemId) ?? null;
  const normalizedSelected = normalizedIndex?.byItemId.get(variable.selectedItemId) ?? null;
  if (requestSelected === null && normalizedSelected === null) {
    if (requestIndex === null && normalizedIndex === null) {
      return {
        feedId: variable.sourceFeedId,
        displayName: variable.displayName,
        dryMatter: void 0
      };
    }
    diagnostics.push(
      invalid(
        `No request/normalized feed metadata for item "${variable.selectedItemId}".`,
        {
          variableId: variable.variableId,
          fieldPath: `variables[${variable.variableId}]`,
          expected: "request or normalized feed metadata",
          actual: null
        }
      )
    );
    return null;
  }
  let feedId = "";
  let displayName;
  let dryMatter;
  if (requestSelected !== null) {
    const feed = requestSelected.feed;
    feedId = feed.identity.feedId;
    displayName = feed.identity.displayName;
    dryMatter = feed.dryMatter ? {
      status: feed.dryMatter.status,
      value: feed.dryMatter.value,
      unit: feed.dryMatter.unit,
      basis: feed.dryMatter.basis,
      source: feed.dryMatter.source
    } : void 0;
  }
  if (normalizedSelected !== null) {
    const normalizedFeedId = normalizedSelected.feedId;
    if (requestSelected !== null && feedId !== normalizedFeedId) {
      diagnostics.push(
        invalid(
          `Request and normalized feed ids differ for item "${variable.selectedItemId}".`,
          {
            variableId: variable.variableId,
            selectedItemId: variable.selectedItemId,
            fieldPath: "selectedFeeds/feeds",
            expected: normalizedFeedId,
            actual: feedId
          }
        )
      );
      return null;
    }
    feedId = normalizedFeedId;
    displayName = displayName ?? normalizedSelected.displayName;
  }
  if (!isNonEmptyString3(feedId)) {
    diagnostics.push(
      invalid("Selected feed has no non-empty feedId.", {
        variableId: variable.variableId,
        expected: "non-empty feedId",
        actual: feedId
      })
    );
    return null;
  }
  if (variable.sourceFeedId !== feedId) {
    diagnostics.push(
      invalid(
        `Model variable "${variable.variableId}" sourceFeedId "${variable.sourceFeedId}" does not match feed "${feedId}".`,
        {
          variableId: variable.variableId,
          feedId,
          fieldPath: `variables[${variable.variableId}].sourceFeedId`,
          expected: feedId,
          actual: variable.sourceFeedId
        }
      )
    );
    return null;
  }
  return { feedId, displayName, dryMatter };
}
function nutrientCoefficientMap(model, nutrient) {
  const constraint = model.constraints.find(
    (candidate2) => candidate2.kind === "nutrient" && candidate2.nutrient === nutrient
  );
  if (constraint === void 0) return null;
  const map = /* @__PURE__ */ new Map();
  for (const term of constraint.terms) {
    if (map.has(term.variableId)) return null;
    map.set(term.variableId, term.coefficient);
  }
  return map;
}
function crossCheckNormalized(model, normalizedIndex, diagnostics) {
  if (model.variables.length !== normalizedIndex.byItemId.size) {
    diagnostics.push(
      invalid(
        `Model has ${model.variables.length} variables but normalized input has ${normalizedIndex.byItemId.size} feeds.`,
        {
          fieldPath: "model.variables",
          expected: normalizedIndex.byItemId.size,
          actual: model.variables.length
        }
      )
    );
  }
  const cp = nutrientCoefficientMap(model, "cp");
  const de = nutrientCoefficientMap(model, "de");
  if (cp === null || de === null) {
    diagnostics.push(
      invalid("Model is missing a dense CP or DE nutrient constraint.", {
        fieldPath: "model.constraints"
      })
    );
    return;
  }
  for (const variable of model.variables) {
    const expectedCp = normalizedIndex.cpByItemId.get(variable.selectedItemId);
    const expectedDe = normalizedIndex.deByItemId.get(variable.selectedItemId);
    if (expectedCp === void 0 || expectedDe === void 0) {
      diagnostics.push(
        invalid(
          `Normalized coefficients are missing for item "${variable.selectedItemId}".`,
          {
            variableId: variable.variableId,
            selectedItemId: variable.selectedItemId,
            expected: "CP and DE coefficients",
            actual: null
          }
        )
      );
      continue;
    }
    if (cp.get(variable.variableId) !== expectedCp) {
      diagnostics.push(
        invalid(
          `CP coefficient for "${variable.variableId}" does not match the normalized pipeline.`,
          {
            variableId: variable.variableId,
            fieldPath: "constraints[cp-daily-total].terms",
            expected: expectedCp,
            actual: cp.get(variable.variableId)
          }
        )
      );
    }
    if (de.get(variable.variableId) !== expectedDe) {
      diagnostics.push(
        invalid(
          `DE coefficient for "${variable.variableId}" does not match the normalized pipeline.`,
          {
            variableId: variable.variableId,
            fieldPath: "constraints[de-daily-total].terms",
            expected: expectedDe,
            actual: de.get(variable.variableId)
          }
        )
      );
    }
  }
  const dfi = model.constraints.find(
    (candidate2) => candidate2.kind === "daily-feed-intake"
  );
  if (dfi === void 0) {
    diagnostics.push(
      invalid("Model is missing the DFI constraint.", {
        fieldPath: "model.constraints"
      })
    );
    return;
  }
  if (dfi.lowerBound !== normalizedIndex.dfiLower) {
    diagnostics.push(
      invalid("DFI lower bound does not match the normalized pipeline.", {
        constraintId: "dfi-total",
        fieldPath: "constraints[0].lowerBound",
        expected: normalizedIndex.dfiLower,
        actual: dfi.lowerBound
      })
    );
  }
  if (dfi.upperBound !== normalizedIndex.dfiUpper) {
    diagnostics.push(
      invalid("DFI upper bound does not match the normalized pipeline.", {
        constraintId: "dfi-total",
        fieldPath: "constraints[0].upperBound",
        expected: normalizedIndex.dfiUpper,
        actual: dfi.upperBound
      })
    );
  }
}
function mapSolution(result, context) {
  const diagnostics = [];
  const warnings = [];
  const modelIndex = indexModelVariables(context.model);
  if (modelIndex === null) {
    return {
      ok: false,
      variables: null,
      diagnostics: collectDiagnostics(diagnostics),
      warnings
    };
  }
  const requestIndex = context.request !== void 0 ? indexRequest(context.request) : null;
  if (context.request !== void 0 && requestIndex === null) {
    diagnostics.push(
      invalid("Request selected feeds contain duplicate/invalid item ids.", {
        fieldPath: "selectedFeeds"
      })
    );
  }
  const normalizedIndex = context.normalized !== void 0 ? indexNormalized(context.normalized) : null;
  if (context.normalized !== void 0 && normalizedIndex === null) {
    diagnostics.push(
      invalid(
        "Normalized input contains duplicate/invalid feed or coefficient entries.",
        {
          fieldPath: "normalized"
        }
      )
    );
  }
  if (context.request !== void 0) {
    if (context.model.variables.length !== context.request.selectedFeeds.length) {
      diagnostics.push(
        invalid(
          `Model has ${context.model.variables.length} variables but request has ${context.request.selectedFeeds.length} selected feeds.`,
          {
            fieldPath: "model.variables",
            expected: context.request.selectedFeeds.length,
            actual: context.model.variables.length
          }
        )
      );
    }
    for (const selected of context.request.selectedFeeds) {
      if (!modelIndex.bySelectedItemId.has(selected.itemId)) {
        diagnostics.push(
          invalid(
            `Request selected feed "${selected.itemId}" has no corresponding model variable.`,
            {
              selectedItemId: selected.itemId,
              feedId: selected.feed.identity.feedId,
              fieldPath: "selectedFeeds",
              expected: "model variable",
              actual: null
            }
          )
        );
      }
    }
  }
  if (normalizedIndex !== null) {
    if (context.model.variables.length !== normalizedIndex.byItemId.size) {
      diagnostics.push(
        invalid(
          `Model has ${context.model.variables.length} variables but normalized input has ${normalizedIndex.byItemId.size} feeds.`,
          {
            fieldPath: "model.variables",
            expected: normalizedIndex.byItemId.size,
            actual: context.model.variables.length
          }
        )
      );
    }
    crossCheckNormalized(context.model, normalizedIndex, diagnostics);
  }
  if (diagnostics.length > 0) {
    return {
      ok: false,
      variables: null,
      diagnostics: collectDiagnostics(diagnostics),
      warnings
    };
  }
  const accepted = result.accepted;
  if (accepted === null) {
    return {
      ok: false,
      variables: null,
      diagnostics: collectDiagnostics([
        fatalError(
          "RECONSTRUCTION_RESULT_UNAVAILABLE",
          "No accepted solver solution is available to reconstruct."
        )
      ]),
      warnings
    };
  }
  const variables = [];
  for (const variable of context.model.variables) {
    if (!Object.prototype.hasOwnProperty.call(
      accepted.variableValues,
      variable.variableId
    )) {
      diagnostics.push(
        invalid(
          `Accepted solution is missing variable "${variable.variableId}".`,
          {
            variableId: variable.variableId,
            fieldPath: "accepted.variableValues",
            expected: "value for every model variable",
            actual: null
          }
        )
      );
      continue;
    }
    const value = accepted.variableValues[variable.variableId];
    if (typeof value !== "number" || !Number.isFinite(value)) {
      diagnostics.push(
        invalid(
          `Accepted solution value for "${variable.variableId}" is not finite.`,
          {
            variableId: variable.variableId,
            fieldPath: `accepted.variableValues.${variable.variableId}`,
            expected: "finite number",
            actual: value
          }
        )
      );
      continue;
    }
    const feed = metadataFor(
      variable,
      requestIndex,
      normalizedIndex,
      diagnostics
    );
    if (feed === null) continue;
    if (variable.kind !== "feedQuantity" || variable.domain !== "continuous" || variable.quantityUnit !== "kg/day" || variable.quantityBasis !== "kgAsFedPerDay" || variable.coefficientSelectedItemId !== variable.selectedItemId) {
      diagnostics.push(
        invalid(
          `Model variable "${variable.variableId}" is not a continuous kg/day as-fed feed quantity.`,
          {
            variableId: variable.variableId,
            fieldPath: `variables[${variable.variableId}]`,
            expected: {
              kind: "feedQuantity",
              domain: "continuous",
              quantityUnit: "kg/day",
              quantityBasis: "kgAsFedPerDay",
              coefficientSelectedItemId: variable.selectedItemId
            },
            actual: {
              kind: variable.kind,
              domain: variable.domain,
              quantityUnit: variable.quantityUnit,
              quantityBasis: variable.quantityBasis,
              coefficientSelectedItemId: variable.coefficientSelectedItemId
            }
          }
        )
      );
      continue;
    }
    variables.push({ variable, value, feed });
  }
  for (const key of Object.keys(accepted.variableValues)) {
    if (!modelIndex.byId.has(key)) {
      diagnostics.push(
        invalid(`Accepted solution contains unknown variable "${key}".`, {
          variableId: key,
          fieldPath: `accepted.variableValues.${key}`,
          expected: "model variable id",
          actual: key
        })
      );
    }
  }
  return {
    ok: diagnostics.length === 0,
    variables: diagnostics.length === 0 ? variables : null,
    diagnostics: collectDiagnostics(diagnostics),
    warnings
  };
}

// calc/formulation/resultReconstruction/quantities.ts
import "@vetwo/units";
import "@vetwo/nutrition-units";
function resolveDryMatter(feed) {
  const dm = feed.dryMatter;
  if (dm === void 0) {
    return { kind: "missing" };
  }
  if (dm.status === "missing" || dm.status === "ambiguous") {
    return { kind: "missing", source: dm.source };
  }
  if (dm.status === "invalid") {
    return {
      kind: "invalid",
      source: dm.source,
      message: "Feed dry-matter descriptor is invalid."
    };
  }
  const value = dm.value;
  const unit = dm.unit;
  const basis = dm.basis;
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return {
      kind: "invalid",
      source: dm.source,
      message: "Feed dry-matter value must be finite."
    };
  }
  if (unit !== "%") {
    return {
      kind: "invalid",
      source: dm.source,
      message: `Feed dry-matter unit "${String(unit)}" is unsupported; expected "%".`
    };
  }
  if (basis !== "asFed") {
    return {
      kind: "invalid",
      source: dm.source,
      message: `Feed dry-matter basis "${String(basis)}" is unsupported; expected "asFed".`
    };
  }
  if (value <= 0 || value > 100) {
    return {
      kind: "invalid",
      source: dm.source,
      message: `Feed dry-matter value ${value} must be in 0..100 for "%".`
    };
  }
  return { kind: "present", fraction: value / 100, source: dm.source };
}
function asFedToDm(quantity, fraction) {
  return quantity * fraction;
}
function buildCoefficientMaps(model) {
  const cp = /* @__PURE__ */ new Map();
  const de = /* @__PURE__ */ new Map();
  let dfi = null;
  let cost = null;
  for (const constraint of model.constraints) {
    if (constraint.kind === "daily-feed-intake") {
      dfi = constraint;
      continue;
    }
    if (constraint.nutrient === "cp") {
      for (const term of constraint.terms)
        cp.set(term.variableId, term.coefficient);
      continue;
    }
    if (constraint.nutrient === "de") {
      for (const term of constraint.terms)
        de.set(term.variableId, term.coefficient);
    }
  }
  if (model.objective.policy === "cost") {
    cost = /* @__PURE__ */ new Map();
    for (const term of model.objective.terms) {
      if (cost.has(term.variableId)) {
        cost = null;
        break;
      }
      cost.set(term.variableId, term.coefficient);
    }
  }
  return {
    cp,
    de,
    dfi,
    cost,
    objectivePolicy: model.objective.policy,
    objectiveUnit: model.objective.expressionUnit
  };
}
function error(code, message, context = {}) {
  return fatalError(code, message, {
    fieldPath: context.fieldPath,
    ...context.variableId !== void 0 ? { variableId: context.variableId } : {},
    ...context.feedId !== void 0 ? { feedId: context.feedId } : {},
    source: {
      field: context.fieldPath,
      value: context.actual,
      dataset: "phase-14-reconstruction"
    }
  });
}
function buildQuantities(input) {
  const { model, mapped, outputBasis } = input;
  const diagnostics = [];
  const warnings = [];
  const maps = buildCoefficientMaps(model);
  if (maps.dfi === null) {
    diagnostics.push(
      error("MISSING_DFI_CONSTRAINT", "Model is missing the DFI constraint.", {
        fieldPath: "model.constraints"
      })
    );
  }
  if (maps.cp.size === 0) {
    diagnostics.push(
      error("MISSING_COEFFICIENT_SET", "Model is missing CP coefficients.", {
        fieldPath: "constraints[cp-daily-total].terms"
      })
    );
  }
  if (maps.de.size === 0) {
    diagnostics.push(
      error("MISSING_COEFFICIENT_SET", "Model is missing DE coefficients.", {
        fieldPath: "constraints[de-daily-total].terms"
      })
    );
  }
  if (model.objective.policy === "cost" && maps.cost === null) {
    diagnostics.push(
      error(
        "MISSING_OBJECTIVE_COEFFICIENT",
        "Cost objective has duplicate/missing terms.",
        {
          fieldPath: "objective.terms"
        }
      )
    );
  }
  const ingredients = [];
  let asFedTotal = 0;
  let dmTotal = 0;
  let dmAvailable = true;
  let cpTotal = 0;
  let deTotal = 0;
  let costTotal = 0;
  let costAvailable = true;
  for (const mappedVariable of mapped) {
    const { variable, value, feed } = mappedVariable;
    const asFedQuantity2 = { kind: "present", value };
    asFedTotal += value;
    const dm = resolveDryMatter(feed);
    let dmQuantity2 = { kind: "missing" };
    if (dm.kind === "invalid" || dm.kind === "missing") {
      dmAvailable = false;
    } else if (dm.kind === "present" && dm.fraction !== void 0) {
      const converted = asFedToDm(value, dm.fraction);
      if (!Number.isFinite(converted)) {
        diagnostics.push(
          error(
            "NON_FINITE_NUMERIC_VALUE",
            `DM quantity for "${variable.variableId}" is not finite.`,
            {
              variableId: variable.variableId,
              feedId: feed.feedId,
              fieldPath: "quantity.dmQuantity",
              expected: "finite number",
              actual: converted
            }
          )
        );
        dmAvailable = false;
      } else {
        dmQuantity2 = { kind: "present", value: converted };
        dmTotal += converted;
      }
    }
    const cpCoefficient = maps.cp.get(variable.variableId);
    const deCoefficient = maps.de.get(variable.variableId);
    if (cpCoefficient === void 0) {
      diagnostics.push(
        error(
          "MISSING_NUTRIENT_COEFFICIENT",
          `Missing CP coefficient for "${variable.variableId}".`,
          {
            variableId: variable.variableId,
            fieldPath: "constraints[cp-daily-total].terms",
            expected: "coefficient",
            actual: null
          }
        )
      );
    }
    if (deCoefficient === void 0) {
      diagnostics.push(
        error(
          "MISSING_NUTRIENT_COEFFICIENT",
          `Missing DE coefficient for "${variable.variableId}".`,
          {
            variableId: variable.variableId,
            fieldPath: "constraints[de-daily-total].terms",
            expected: "coefficient",
            actual: null
          }
        )
      );
    }
    const cpContribution = cpCoefficient === void 0 ? 0 : cpCoefficient * value;
    const deContribution = deCoefficient === void 0 ? 0 : deCoefficient * value;
    if (!Number.isFinite(cpContribution) || !Number.isFinite(deContribution)) {
      diagnostics.push(
        error(
          "NON_FINITE_NUMERIC_VALUE",
          `CP/DE contribution for "${variable.variableId}" is not finite.`,
          {
            variableId: variable.variableId,
            fieldPath: "contribution",
            expected: "finite numbers",
            actual: { cp: cpContribution, de: deContribution }
          }
        )
      );
    }
    cpTotal += cpContribution;
    deTotal += deContribution;
    let costContribution = { kind: "missing" };
    if (model.objective.policy === "cost") {
      const costCoefficient = maps.cost?.get(variable.variableId);
      if (costCoefficient === void 0) {
        diagnostics.push(
          error(
            "MISSING_OBJECTIVE_COEFFICIENT",
            `Missing cost coefficient for "${variable.variableId}".`,
            {
              variableId: variable.variableId,
              fieldPath: "objective.terms",
              expected: "coefficient",
              actual: null
            }
          )
        );
        costAvailable = false;
      } else {
        costContribution = { kind: "present", value: costCoefficient * value };
        costTotal += costContribution.value;
      }
    }
    const quantity2 = outputBasis === "kgAsFedPerDay" ? value : dm.kind === "present" && dm.fraction !== void 0 ? dmQuantity2.value : Number.NaN;
    if (outputBasis === "kgDMPerDay" && (dm.kind !== "present" || dm.fraction === void 0)) {
      diagnostics.push(
        error(
          "MISSING_DM_FOR_NORMALIZATION",
          `DM output requires dry matter for feed "${feed.feedId}".`,
          {
            variableId: variable.variableId,
            feedId: feed.feedId,
            fieldPath: `selectedFeeds[${variable.selectedItemId}].feed.dryMatter`,
            expected: "present usable DM",
            actual: dm.kind
          }
        )
      );
      dmAvailable = false;
    }
    if (!Number.isFinite(quantity2)) {
      diagnostics.push(
        error(
          "NON_FINITE_NUMERIC_VALUE",
          `Output quantity for "${variable.variableId}" is not finite.`,
          {
            variableId: variable.variableId,
            feedId: feed.feedId,
            fieldPath: "quantity",
            expected: "finite number",
            actual: quantity2
          }
        )
      );
    }
    ingredients.push({
      variableId: variable.variableId,
      selectedItemId: variable.selectedItemId,
      sourceFeedId: variable.sourceFeedId,
      feedId: feed.feedId,
      displayName: feed.displayName,
      quantity: quantity2,
      quantityUnit: "kg/day",
      quantityBasis: outputBasis,
      asFedQuantity: asFedQuantity2,
      dmQuantity: dmQuantity2,
      cpContribution,
      deContribution,
      costContribution,
      provenance: {
        variableId: variable.variableId,
        selectedItemId: variable.selectedItemId,
        sourceFeedId: variable.sourceFeedId,
        modelIndex: model.variables.findIndex(
          (candidate2) => candidate2.variableId === variable.variableId
        ),
        solverValue: value,
        asFedQuantity: asFedQuantity2,
        dmQuantity: dmQuantity2,
        dmSource: dm.kind === "present" ? dm.source : void 0,
        costContract: model.objective.policy === "cost" ? model.objective.provenance.approvalSource : void 0
      }
    });
  }
  if (outputBasis === "kgDMPerDay" && !dmAvailable) {
    diagnostics.push(
      error(
        "MISSING_DM_FOR_NORMALIZATION",
        "DM output requires usable dry matter for every selected feed; missing or invalid DM is not defaulted.",
        { fieldPath: "totals.dmQuantity" }
      )
    );
  }
  if (diagnostics.length > 0) {
    return {
      ok: false,
      ingredients: null,
      totals: null,
      diagnostics,
      warnings
    };
  }
  const dfi = maps.dfi;
  if (dfi === null) {
    return {
      ok: false,
      ingredients: null,
      totals: null,
      diagnostics: [
        error(
          "MISSING_DFI_CONSTRAINT",
          "Model is missing the DFI constraint.",
          {
            fieldPath: "model.constraints"
          }
        )
      ],
      warnings
    };
  }
  const dfiActual = dfi.terms.reduce(
    (total, term) => total + term.coefficient * (mapped.find((item) => item.variable.variableId === term.variableId)?.value ?? 0),
    0
  );
  if (!Number.isFinite(dfiActual)) {
    diagnostics.push(
      error("NON_FINITE_NUMERIC_VALUE", "Reconstructed DFI is not finite.", {
        fieldPath: "totals.dfi.actual",
        expected: "finite number",
        actual: dfiActual
      })
    );
    return {
      ok: false,
      ingredients: null,
      totals: null,
      diagnostics,
      warnings
    };
  }
  const quantity = {
    kind: "present",
    value: outputBasis === "kgAsFedPerDay" ? asFedTotal : dmTotal
  };
  if (!Number.isFinite(quantity.value)) {
    diagnostics.push(
      error(
        "NON_FINITE_NUMERIC_VALUE",
        "Reconstructed total quantity is not finite.",
        {
          fieldPath: "totals.quantity",
          expected: "finite number",
          actual: quantity.value
        }
      )
    );
    return {
      ok: false,
      ingredients: null,
      totals: null,
      diagnostics,
      warnings
    };
  }
  const asFedQuantity = { kind: "present", value: asFedTotal };
  const dmQuantity = dmAvailable ? { kind: "present", value: dmTotal } : { kind: "missing" };
  const cp = { kind: "present", value: cpTotal };
  const de = { kind: "present", value: deTotal };
  const cost = model.objective.policy === "cost" ? costAvailable ? { kind: "present", value: costTotal } : { kind: "missing" } : { kind: "missing" };
  const totals = {
    quantity,
    quantityUnit: "kg/day",
    quantityBasis: outputBasis,
    asFedQuantity,
    dmQuantity,
    cp,
    de,
    dfi: {
      lower: dfi.lowerBound,
      upper: dfi.upperBound,
      actual: dfiActual,
      unit: "kg/day",
      basis: "kgAsFedPerDay",
      residualLower: dfiActual - dfi.lowerBound,
      residualUpper: dfiActual - dfi.upperBound,
      verification: "notApplicable"
    },
    cost,
    ...model.objective.policy === "cost" ? {
      costCurrency: model.objective.expressionUnit,
      costQuantityBasis: "kgAsFedPerDay"
    } : {}
  };
  return { ok: true, ingredients, totals, diagnostics, warnings };
}

// calc/formulation/resultReconstruction/objective.ts
function finite(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function buildObjective(input) {
  const { model, values, solverReportedValue, outputBasis, policy } = input;
  const diagnostics = [];
  if (model.objective.policy === "feasibility") {
    if (!finite(solverReportedValue)) {
      diagnostics.push(
        fatalError(
          "NON_FINITE_NUMERIC_VALUE",
          "Feasibility solver-reported objective is not finite.",
          {
            fieldPath: "objective.solverReportedValue",
            actual: solverReportedValue
          }
        )
      );
      return { ok: false, objective: null, diagnostics };
    }
    const reconstructed2 = 0;
    const difference2 = reconstructed2 - solverReportedValue;
    const verified2 = Math.abs(difference2) <= policy.objectiveTolerance;
    if (!verified2) {
      diagnostics.push(
        fatalError(
          "RECONSTRUCTION_OBJECTIVE_MISMATCH",
          `Feasibility objective mismatch: reconstructed 0 vs solver-reported ${solverReportedValue}.`,
          {
            fieldPath: "objective.difference",
            expected: 0,
            actual: solverReportedValue
          }
        )
      );
      return { ok: false, objective: null, diagnostics };
    }
    return {
      ok: true,
      objective: {
        policy: "feasibility",
        direction: model.objective.direction,
        unit: model.objective.expressionUnit,
        solverReportedValue,
        reconstructedValue: reconstructed2,
        difference: difference2,
        verification: "verified",
        approvalSource: model.objective.provenance.approvalSource
      },
      diagnostics
    };
  }
  let reconstructed = 0;
  for (const term of model.objective.terms) {
    const value = values[term.variableId];
    if (typeof value !== "number" || !Number.isFinite(value)) {
      diagnostics.push(
        fatalError(
          "NON_FINITE_NUMERIC_VALUE",
          `Missing/non-finite objective value for "${term.variableId}".`,
          {
            variableId: term.variableId,
            fieldPath: `objective.terms[${term.variableId}]`,
            expected: "finite number",
            actual: value
          }
        )
      );
      continue;
    }
    reconstructed += term.coefficient * value;
  }
  if (diagnostics.length > 0) {
    return { ok: false, objective: null, diagnostics };
  }
  if (!finite(solverReportedValue)) {
    diagnostics.push(
      fatalError(
        "NON_FINITE_NUMERIC_VALUE",
        "Cost solver-reported objective is not finite.",
        {
          fieldPath: "objective.solverReportedValue",
          actual: solverReportedValue
        }
      )
    );
    return { ok: false, objective: null, diagnostics };
  }
  if (!Number.isFinite(reconstructed)) {
    diagnostics.push(
      fatalError(
        "NON_FINITE_NUMERIC_VALUE",
        "Reconstructed cost objective is not finite.",
        {
          fieldPath: "objective.reconstructedValue",
          expected: "finite number",
          actual: reconstructed
        }
      )
    );
    return { ok: false, objective: null, diagnostics };
  }
  const difference = reconstructed - solverReportedValue;
  const verified = Math.abs(difference) <= policy.objectiveTolerance;
  if (!verified) {
    diagnostics.push(
      fatalError(
        "RECONSTRUCTION_OBJECTIVE_MISMATCH",
        `Cost objective mismatch: reconstructed ${reconstructed} vs solver-reported ${solverReportedValue}.`,
        {
          fieldPath: "objective.difference",
          expected: solverReportedValue,
          actual: reconstructed
        }
      )
    );
    return { ok: false, objective: null, diagnostics };
  }
  return {
    ok: true,
    objective: {
      policy: "cost",
      direction: model.objective.direction,
      unit: model.objective.expressionUnit,
      solverReportedValue,
      reconstructedValue: reconstructed,
      difference,
      verification: "verified",
      approvalSource: model.objective.provenance.approvalSource,
      costCurrency: model.objective.expressionUnit,
      costQuantityBasis: "kgAsFedPerDay"
    },
    diagnostics
  };
}

// calc/formulation/resultReconstruction/verification.ts
function makeResidual(builder, check, status, context = {}) {
  builder.residuals.push({
    check,
    ...context.variableId !== void 0 ? { variableId: context.variableId } : {},
    ...context.constraintId !== void 0 ? { constraintId: context.constraintId } : {},
    ...context.expected !== void 0 ? { expected: context.expected } : {},
    ...context.actual !== void 0 ? { actual: context.actual } : {},
    ...context.tolerance !== void 0 ? { tolerance: context.tolerance } : {},
    ...context.absoluteDifference !== void 0 ? { absoluteDifference: context.absoluteDifference } : {},
    status
  });
  if (status === "failed") builder.failed = true;
  if (status === "inconclusive") builder.inconclusive = true;
}
function checkBounds(builder, check, value, lower, upper, lowerInclusive, upperInclusive, tolerance, context = {}) {
  if (!Number.isFinite(value)) {
    makeResidual(builder, check, "failed", {
      ...context,
      expected: "finite value",
      actual: value
    });
    return;
  }
  if (lower !== null) {
    const difference = lower - value;
    if (difference > tolerance) {
      makeResidual(builder, check, "failed", {
        ...context,
        expected: lower,
        actual: value,
        tolerance,
        absoluteDifference: difference
      });
      return;
    }
    if (difference === 0 && !lowerInclusive) {
      makeResidual(builder, check, "failed", {
        ...context,
        expected: `> ${lower}`,
        actual: value,
        tolerance,
        absoluteDifference: 0
      });
      return;
    }
  }
  if (upper !== null) {
    const difference = value - upper;
    if (difference > tolerance) {
      makeResidual(builder, check, "failed", {
        ...context,
        expected: upper,
        actual: value,
        tolerance,
        absoluteDifference: difference
      });
      return;
    }
    if (difference === 0 && !upperInclusive) {
      makeResidual(builder, check, "failed", {
        ...context,
        expected: `< ${upper}`,
        actual: value,
        tolerance,
        absoluteDifference: 0
      });
      return;
    }
  }
  makeResidual(builder, check, "verified", {
    ...context,
    expected: lower ?? upper,
    actual: value,
    tolerance
  });
}
function constraintActivity(constraint, values) {
  let activity = 0;
  const missing = [];
  for (const term of constraint.terms) {
    const value = values.get(term.variableId);
    if (value === void 0) {
      missing.push(term.variableId);
      continue;
    }
    activity += term.coefficient * value;
  }
  return { activity, missing };
}
function checkConstraint(builder, constraint, values, tolerance) {
  const { activity, missing } = constraintActivity(constraint, values);
  if (missing.length > 0) {
    makeResidual(builder, "constraints", "failed", {
      constraintId: constraint.id,
      expected: "value for every term",
      actual: missing
    });
    return;
  }
  if (constraint.kind === "daily-feed-intake") {
    checkBounds(
      builder,
      "constraints",
      activity,
      constraint.lowerBound,
      constraint.upperBound,
      true,
      true,
      tolerance,
      { constraintId: constraint.id }
    );
    return;
  }
  checkBounds(
    builder,
    "constraints",
    activity,
    constraint.bounds.lower,
    constraint.bounds.upper,
    constraint.bounds.lowerInclusive,
    constraint.bounds.upperInclusive,
    tolerance,
    { constraintId: constraint.id }
  );
}
function verifyReconstruction(input) {
  const {
    model,
    mapped,
    values,
    ingredients,
    totals,
    objective,
    outputBasis,
    policy,
    modelIdentity,
    resultEligible,
    mappingOk
  } = input;
  const builder = {
    residuals: [],
    failed: false,
    inconclusive: false
  };
  const notes = [];
  makeResidual(
    builder,
    "modelIdentity",
    modelIdentity === "verified" ? "verified" : "inconclusive",
    { expected: "verified pre-solve model identity", actual: modelIdentity }
  );
  makeResidual(
    builder,
    "resultEligibility",
    resultEligible ? "verified" : "failed",
    { expected: "eligible accepted optimal result", actual: resultEligible }
  );
  makeResidual(builder, "mapping", mappingOk ? "verified" : "failed", {
    expected: "stable variable/selection/feed mapping",
    actual: mappingOk
  });
  let numericOk = true;
  for (const [variableId, value] of Object.entries(values)) {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      numericOk = false;
      makeResidual(builder, "numericValidity", "failed", {
        variableId,
        expected: "finite number",
        actual: value
      });
    }
  }
  for (const ingredient of ingredients) {
    if (!Number.isFinite(ingredient.quantity)) numericOk = false;
    if (!Number.isFinite(ingredient.cpContribution)) numericOk = false;
    if (!Number.isFinite(ingredient.deContribution)) numericOk = false;
    if (ingredient.costContribution.kind === "present" && !Number.isFinite(ingredient.costContribution.value)) {
      numericOk = false;
    }
    if (ingredient.asFedQuantity.kind === "present" && !Number.isFinite(ingredient.asFedQuantity.value)) {
      numericOk = false;
    }
    if (ingredient.dmQuantity.kind === "present" && !Number.isFinite(ingredient.dmQuantity.value)) {
      numericOk = false;
    }
  }
  if (totals !== null) {
    if (!Number.isFinite(totals.quantity.value)) numericOk = false;
    if (!Number.isFinite(totals.cp.value)) numericOk = false;
    if (!Number.isFinite(totals.de.value)) numericOk = false;
    if (totals.asFedQuantity.kind === "present" && !Number.isFinite(totals.asFedQuantity.value))
      numericOk = false;
    if (totals.dmQuantity.kind === "present" && !Number.isFinite(totals.dmQuantity.value))
      numericOk = false;
    if (totals.cost.kind === "present" && !Number.isFinite(totals.cost.value))
      numericOk = false;
  }
  if (objective !== null) {
    if (objective.solverReportedValue !== null && !Number.isFinite(objective.solverReportedValue))
      numericOk = false;
    if (objective.reconstructedValue !== null && !Number.isFinite(objective.reconstructedValue))
      numericOk = false;
  }
  if (!numericOk) {
    makeResidual(builder, "numericValidity", "failed", {
      expected: "all reconstructed values finite",
      actual: "non-finite value"
    });
  } else {
    makeResidual(builder, "numericValidity", "verified", {
      expected: "all reconstructed values finite",
      actual: "finite"
    });
  }
  const valuesByVariable = new Map(
    mapped.map((item) => [item.variable.variableId, item.value])
  );
  for (const variable of model.variables) {
    const value = valuesByVariable.get(variable.variableId);
    if (value === void 0) {
      makeResidual(builder, "variableBounds", "failed", {
        variableId: variable.variableId,
        expected: "value for every model variable",
        actual: null
      });
      continue;
    }
    checkBounds(
      builder,
      "variableBounds",
      value,
      variable.lowerBound,
      variable.upperBound,
      true,
      variable.upperBound === null,
      policy.variableTolerance,
      { variableId: variable.variableId }
    );
  }
  for (const constraint of model.constraints) {
    checkConstraint(
      builder,
      constraint,
      valuesByVariable,
      policy.constraintTolerance
    );
  }
  if (model.objective.policy === "feasibility") {
    makeResidual(builder, "objective", "notApplicable", {
      expected: "feasibility-only zero objective",
      actual: "not applicable"
    });
  } else {
    let reconstructed = 0;
    let missing = false;
    for (const term of model.objective.terms) {
      const value = valuesByVariable.get(term.variableId);
      if (value === void 0) {
        missing = true;
        break;
      }
      reconstructed += term.coefficient * value;
    }
    if (missing || objective === null || objective.reconstructedValue === null) {
      makeResidual(builder, "objective", "failed", {
        expected: "reconstructed cost objective",
        actual: null
      });
    } else {
      const difference = Math.abs(reconstructed - objective.reconstructedValue);
      if (difference > policy.objectiveTolerance) {
        makeResidual(builder, "objective", "failed", {
          expected: objective.reconstructedValue,
          actual: reconstructed,
          tolerance: policy.objectiveTolerance,
          absoluteDifference: difference
        });
      } else {
        makeResidual(builder, "objective", "verified", {
          expected: objective.reconstructedValue,
          actual: reconstructed,
          tolerance: policy.objectiveTolerance,
          absoluteDifference: difference
        });
      }
    }
  }
  if (outputBasis === "kgDMPerDay") {
    let dmOk = totals !== null && totals.dmQuantity.kind === "present";
    for (const ingredient of ingredients) {
      if (ingredient.dmQuantity.kind !== "present") {
        dmOk = false;
        break;
      }
      const mappedFeed = mapped.find(
        (item) => item.variable.variableId === ingredient.variableId
      )?.feed;
      if (mappedFeed === void 0) {
        dmOk = false;
        break;
      }
      const dm = resolveDryMatter(mappedFeed);
      if (dm.kind !== "present" || dm.fraction === void 0) {
        dmOk = false;
        break;
      }
      if (ingredient.asFedQuantity.kind !== "present") {
        dmOk = false;
        break;
      }
      const expected = ingredient.asFedQuantity.value * dm.fraction;
      if (Math.abs(expected - ingredient.dmQuantity.value) > policy.variableTolerance) {
        dmOk = false;
        break;
      }
      if (ingredient.quantity !== ingredient.dmQuantity.value) {
        dmOk = false;
        break;
      }
    }
    if (totals !== null) {
      if (totals.dmQuantity.kind !== "present") dmOk = false;
      else if (totals.quantity.value !== totals.dmQuantity.value) dmOk = false;
    }
    makeResidual(builder, "dmConversion", dmOk ? "verified" : "failed", {
      expected: outputBasis,
      actual: dmOk ? "DM totals consistent" : "missing/inconsistent DM"
    });
  } else {
    makeResidual(builder, "dmConversion", "notApplicable", {
      expected: "as-fed output (DM optional)",
      actual: "not required"
    });
  }
  if (model.objective.policy === "cost") {
    let costOk = totals !== null && totals.cost.kind === "present";
    let sumCost = 0;
    for (const ingredient of ingredients) {
      if (ingredient.costContribution.kind !== "present") {
        costOk = false;
        break;
      }
      sumCost += ingredient.costContribution.value;
    }
    if (costOk && totals !== null && totals.cost.kind === "present" && Math.abs(sumCost - totals.cost.value) > policy.variableTolerance) {
      costOk = false;
    }
    if (costOk && objective !== null && objective.reconstructedValue !== null && Math.abs(sumCost - objective.reconstructedValue) > policy.objectiveTolerance) {
      costOk = false;
    }
    makeResidual(builder, "cost", costOk ? "verified" : "failed", {
      expected: "cost objective totals",
      actual: costOk ? "consistent" : "missing/inconsistent"
    });
  } else {
    makeResidual(builder, "cost", "notApplicable", {
      expected: "feasibility-only objective",
      actual: "not applicable"
    });
  }
  if (totals !== null) {
    let quantityOk = true;
    let cpOk = true;
    let deOk = true;
    let sumQuantity = 0;
    let sumCp = 0;
    let sumDe = 0;
    for (const ingredient of ingredients) {
      sumQuantity += ingredient.quantity;
      sumCp += ingredient.cpContribution;
      sumDe += ingredient.deContribution;
      if (!Number.isFinite(ingredient.quantity) || !Number.isFinite(ingredient.cpContribution) || !Number.isFinite(ingredient.deContribution)) {
        quantityOk = false;
        cpOk = false;
        deOk = false;
      }
    }
    if (Math.abs(sumQuantity - totals.quantity.value) > policy.variableTolerance)
      quantityOk = false;
    if (Math.abs(sumCp - totals.cp.value) > policy.variableTolerance)
      cpOk = false;
    if (Math.abs(sumDe - totals.de.value) > policy.variableTolerance)
      deOk = false;
    if (!quantityOk || !cpOk || !deOk) {
      makeResidual(builder, "numericValidity", "failed", {
        expected: "ingredient sums equal totals",
        actual: { quantity: sumQuantity, cp: sumCp, de: sumDe }
      });
    }
  }
  const status = builder.failed ? "failed" : builder.inconclusive ? "inconclusive" : "verified";
  const statusFor = (check) => {
    const relevant = builder.residuals.filter(
      (residual) => residual.check === check
    );
    if (relevant.some((residual) => residual.status === "failed"))
      return "failed";
    if (relevant.some((residual) => residual.status === "inconclusive"))
      return "inconclusive";
    if (relevant.some((residual) => residual.status === "verified"))
      return "verified";
    return "notApplicable";
  };
  return {
    status,
    checks: {
      modelIdentity: statusFor("modelIdentity"),
      resultEligibility: statusFor("resultEligibility"),
      mapping: statusFor("mapping"),
      numericValidity: statusFor("numericValidity"),
      variableBounds: statusFor("variableBounds"),
      constraints: statusFor("constraints"),
      objective: statusFor("objective"),
      dmConversion: statusFor("dmConversion"),
      cost: statusFor("cost")
    },
    residuals: builder.residuals,
    notes
  };
}

// calc/formulation/resultReconstruction/reconstruct.ts
function isFiniteNonNegative(value) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}
function isValidPolicy(policy) {
  return typeof policy.id === "string" && policy.id.trim() !== "" && typeof policy.source === "string" && policy.source.trim() !== "" && isFiniteNonNegative(policy.variableTolerance) && isFiniteNonNegative(policy.constraintTolerance) && isFiniteNonNegative(policy.objectiveTolerance);
}
function resolvePolicy(result, context) {
  const supplied = context.numericalPolicy;
  if (supplied !== void 0 && supplied !== null) {
    if (isValidPolicy(supplied)) return { policy: supplied, diagnostics: [] };
    return {
      policy: null,
      diagnostics: [
        fatalError(
          "RECONSTRUCTION_NUMERICAL_POLICY_UNAVAILABLE",
          "The numerical verification policy is missing an id/source or contains a negative/non-finite tolerance.",
          {
            fieldPath: "numericalPolicy",
            actual: {
              id: supplied.id,
              source: supplied.source,
              variableTolerance: supplied.variableTolerance,
              constraintTolerance: supplied.constraintTolerance,
              objectiveTolerance: supplied.objectiveTolerance
            }
          }
        )
      ]
    };
  }
  if (context.allowSolverToleranceReuse === true) {
    const tolerances = result.accepted?.verification.tolerances;
    if (tolerances !== void 0 && isFiniteNonNegative(tolerances.primalFeasibility) && isFiniteNonNegative(tolerances.objectiveRecompute)) {
      return {
        policy: {
          id: "phase-13-solver-tolerance-reuse",
          source: "Phase 13 SolutionVerification tolerances reused through explicit allowSolverToleranceReuse",
          variableTolerance: tolerances.primalFeasibility,
          constraintTolerance: tolerances.primalFeasibility,
          objectiveTolerance: tolerances.objectiveRecompute
        },
        diagnostics: []
      };
    }
  }
  return {
    policy: null,
    diagnostics: [
      fatalError(
        "RECONSTRUCTION_NUMERICAL_POLICY_UNAVAILABLE",
        "A numerical verification policy is required for acceptance. Supply numericalPolicy or explicitly set allowSolverToleranceReuse.",
        { fieldPath: "numericalPolicy" }
      )
    ]
  };
}
function unavailable(result, diagnostics, warnings = []) {
  return {
    status: "unavailable_non_eligible_result",
    modelIdentity: "unavailable",
    solverOutcome: result?.outcome ?? "error",
    ingredients: null,
    totals: null,
    objective: null,
    verification: null,
    diagnostics: collectDiagnostics(diagnostics),
    warnings: collectDiagnostics(warnings)
  };
}
function failure6(status, diagnostics, warnings = [], verification = null, modelFingerprint, modelIdentity = "unavailable", solverOutcome = "error") {
  return {
    status,
    ...modelFingerprint !== void 0 ? { modelFingerprint } : {},
    modelIdentity,
    solverOutcome,
    ingredients: null,
    totals: null,
    objective: null,
    verification,
    diagnostics: collectDiagnostics(diagnostics),
    warnings: collectDiagnostics(warnings)
  };
}
function verificationDiagnostics(verification) {
  const checks = verification.checks;
  const diagnostics = [];
  if (checks.modelIdentity === "inconclusive") {
    diagnostics.push(
      fatalError(
        "MODEL_IDENTITY_UNAVAILABLE",
        "Model identity could not be verified.",
        {
          fieldPath: "modelFingerprint"
        }
      )
    );
  }
  if (checks.resultEligibility === "failed") {
    diagnostics.push(
      fatalError(
        "RECONSTRUCTION_RESULT_UNAVAILABLE",
        "The solver result is not an eligible accepted optimal solution."
      )
    );
  }
  if (checks.mapping === "failed") {
    diagnostics.push(
      fatalError(
        "INVALID_MODEL_INPUT",
        "Solution mapping or feed identity is inconsistent.",
        {
          fieldPath: "mapping"
        }
      )
    );
  }
  if (checks.numericValidity === "failed" || checks.variableBounds === "failed") {
    diagnostics.push(
      fatalError(
        "RECONSTRUCTION_NUMERICAL_VERIFICATION_FAILED",
        "Reconstructed numeric values or variable bounds failed verification."
      )
    );
  }
  if (checks.constraints === "failed") {
    diagnostics.push(
      fatalError(
        "RECONSTRUCTION_CONSTRAINT_VIOLATION",
        "Reconstructed solution violates one or more model constraints or bounds."
      )
    );
  }
  if (checks.objective === "failed") {
    diagnostics.push(
      fatalError(
        "RECONSTRUCTION_OBJECTIVE_MISMATCH",
        "Reconstructed objective does not match the solver-reported objective."
      )
    );
  }
  if (checks.dmConversion === "failed") {
    diagnostics.push(
      fatalError(
        "MISSING_DM_FOR_NORMALIZATION",
        "DM output requires missing or inconsistent dry-matter data.",
        { fieldPath: "dmConversion" }
      )
    );
  }
  if (checks.cost === "failed") {
    diagnostics.push(
      fatalError(
        "RECONSTRUCTION_POLICY_VIOLATION",
        "Reconstructed cost objective is inconsistent."
      )
    );
  }
  if (diagnostics.length === 0) {
    diagnostics.push(
      fatalError(
        "RECONSTRUCTION_NUMERICAL_VERIFICATION_FAILED",
        "Reconstruction verification did not pass."
      )
    );
  }
  return diagnostics;
}
function deepFreeze5(value) {
  if (typeof value !== "object" || value === null) return value;
  if (Array.isArray(value)) {
    for (const item of value) deepFreeze5(item);
    return Object.freeze(value);
  }
  const record = value;
  for (const item of Object.values(record)) deepFreeze5(item);
  return Object.freeze(value);
}
function reconstructSolverResult(result, context) {
  const solverOutcome = result?.outcome ?? "error";
  const warnings = [];
  try {
    if (result === null || result === void 0) {
      return failure6(
        "unavailable_non_eligible_result",
        [
          fatalError(
            "RECONSTRUCTION_RESULT_UNAVAILABLE",
            "A solver result is required for reconstruction."
          )
        ],
        warnings,
        null,
        void 0,
        "unavailable",
        "error"
      );
    }
    if (!result.ok || result.outcome !== "optimal" || result.accepted === null) {
      return unavailable(result, [
        fatalError(
          "RECONSTRUCTION_RESULT_UNAVAILABLE",
          "The solver result is not an accepted optimal solution."
        ),
        ...result.diagnostics
      ]);
    }
    const candidateModel = context.model ?? result.model;
    if (candidateModel === null) {
      return failure6(
        "inconclusive_missing_verification",
        [
          fatalError(
            "MODEL_IDENTITY_UNAVAILABLE",
            "No pre-solve or result model is available for reconstruction identity."
          )
        ],
        warnings
      );
    }
    const fingerprint = computeModelFingerprint(candidateModel);
    if (context.expectedModelFingerprint !== void 0 && context.expectedModelFingerprint !== fingerprint) {
      return failure6(
        "rejected_policy_violation",
        [
          fatalError(
            "INCONSISTENT_MODEL_IDENTITY",
            "Expected model fingerprint does not match the supplied/result model.",
            {
              fieldPath: "expectedModelFingerprint",
              expected: context.expectedModelFingerprint,
              actual: fingerprint
            }
          )
        ],
        warnings,
        null,
        fingerprint,
        "unavailable",
        solverOutcome
      );
    }
    if (context.model !== void 0 && result.model !== null && !stableEqual(context.model, result.model)) {
      return failure6(
        "rejected_policy_violation",
        [
          fatalError(
            "INCONSISTENT_MODEL_IDENTITY",
            "The supplied pre-solve model differs from the solver result model.",
            { fieldPath: "model" }
          )
        ],
        warnings,
        null,
        fingerprint,
        "unavailable",
        solverOutcome
      );
    }
    const validation = validateFormulationModel(candidateModel);
    if (!validation.ok) {
      return failure6(
        "rejected_invalid_input",
        validation.diagnostics,
        warnings,
        null,
        fingerprint,
        "unavailable",
        solverOutcome
      );
    }
    const outputBasis = context.outputBasis ?? candidateModel.metadata.canonicalQuantityBasis;
    if (outputBasis !== "kgAsFedPerDay" && outputBasis !== "kgDMPerDay") {
      return failure6(
        "rejected_invalid_input",
        [
          fatalError(
            "UNSUPPORTED_QUANTITY_BASIS",
            `Unsupported reconstruction output basis "${String(outputBasis)}".`,
            {
              fieldPath: "outputBasis",
              expected: "kgAsFedPerDay | kgDMPerDay",
              actual: outputBasis
            }
          )
        ],
        warnings,
        null,
        fingerprint,
        "unavailable",
        solverOutcome
      );
    }
    if (candidateModel.metadata.canonicalQuantityBasis !== "kgAsFedPerDay") {
      return failure6(
        "rejected_invalid_input",
        [
          fatalError(
            "UNSUPPORTED_QUANTITY_BASIS",
            `Model canonical basis "${String(candidateModel.metadata.canonicalQuantityBasis)}" is not supported by Phase 14.`,
            { fieldPath: "metadata.canonicalQuantityBasis" }
          )
        ],
        warnings,
        null,
        fingerprint,
        "unavailable",
        solverOutcome
      );
    }
    const resolved = resolvePolicy(result, context);
    if (resolved.policy === null) {
      return failure6(
        "inconclusive_missing_verification",
        resolved.diagnostics,
        warnings,
        null,
        fingerprint,
        "verified",
        solverOutcome
      );
    }
    const mapping = mapSolution(result, {
      model: candidateModel,
      request: context.request,
      normalized: context.normalized
    });
    if (!mapping.ok || mapping.variables === null) {
      return failure6(
        "rejected_invalid_input",
        mapping.diagnostics,
        warnings,
        null,
        fingerprint,
        "verified",
        solverOutcome
      );
    }
    const values = {};
    for (const mapped of mapping.variables)
      values[mapped.variable.variableId] = mapped.value;
    const quantities = buildQuantities({
      model: candidateModel,
      mapped: mapping.variables,
      outputBasis
    });
    if (!quantities.ok || quantities.ingredients === null || quantities.totals === null) {
      const status = quantities.diagnostics.some(
        (diagnostic) => diagnostic.code === "MISSING_DM_FOR_NORMALIZATION"
      ) ? "inconclusive_missing_verification" : "rejected_policy_violation";
      return failure6(
        status,
        quantities.diagnostics,
        warnings,
        null,
        fingerprint,
        "verified",
        solverOutcome
      );
    }
    const objective = buildObjective({
      model: candidateModel,
      values,
      solverReportedValue: result.accepted.objectiveValue,
      outputBasis,
      policy: resolved.policy
    });
    if (!objective.ok || objective.objective === null) {
      const status = objective.diagnostics.some(
        (diagnostic) => diagnostic.code === "RECONSTRUCTION_OBJECTIVE_MISMATCH"
      ) ? "rejected_policy_violation" : "rejected_invalid_input";
      return failure6(
        status,
        objective.diagnostics,
        warnings,
        null,
        fingerprint,
        "verified",
        solverOutcome
      );
    }
    const verification = verifyReconstruction({
      model: candidateModel,
      mapped: mapping.variables,
      values,
      ingredients: quantities.ingredients,
      totals: quantities.totals,
      objective: objective.objective,
      outputBasis,
      policy: resolved.policy,
      modelIdentity: "verified",
      resultEligible: true,
      mappingOk: true
    });
    if (verification.status !== "verified") {
      return failure6(
        verification.status === "inconclusive" ? "inconclusive_missing_verification" : "rejected_policy_violation",
        verificationDiagnostics(verification),
        warnings,
        verification,
        fingerprint,
        "verified",
        solverOutcome
      );
    }
    const diagnostics = collectDiagnostics(
      mapping.diagnostics,
      quantities.diagnostics,
      objective.diagnostics
    );
    if (diagnostics.length > 0) {
      return failure6(
        "rejected_policy_violation",
        diagnostics,
        warnings,
        verification,
        fingerprint,
        "verified",
        solverOutcome
      );
    }
    const totals = quantities.totals.dfi.verification === "notApplicable" ? {
      ...quantities.totals,
      dfi: {
        ...quantities.totals.dfi,
        verification: verification.checks.constraints === "verified" ? "verified" : "notApplicable"
      }
    } : quantities.totals;
    const accepted = {
      status: "accepted",
      modelFingerprint: fingerprint,
      modelIdentity: "verified",
      solverOutcome,
      ingredients: quantities.ingredients,
      totals,
      objective: objective.objective,
      verification,
      diagnostics: collectDiagnostics(),
      warnings: collectDiagnostics(mapping.warnings, quantities.warnings)
    };
    return deepFreeze5(accepted);
  } catch (error2) {
    const message = error2 instanceof Error ? error2.message : "Unknown reconstruction error";
    return failure6(
      "rejected_invalid_input",
      [
        fatalError(
          "INVALID_MODEL_INPUT",
          `Reconstruction failed due to an invalid or inconsistent input: ${message}`,
          { source: { dataset: "phase-14-reconstruction" } }
        )
      ],
      warnings,
      null,
      void 0,
      "unavailable",
      solverOutcome
    );
  }
}

// calc/formulation/presentation/formatting.ts
var defaultPresentationFormat = {
  locale: "en-US",
  rounding: { quantity: 6, nutrient: 6, currency: 2 },
  unavailableText: "\u2014",
  currencyDisplay: "code",
  showZeroQuantityRows: true,
  showIdentifiers: true,
  includeConstraints: true,
  includeObjective: true,
  includeDiagnostics: true,
  includeWarnings: true,
  showVerificationStatus: true,
  showResiduals: true
};
function safeDecimals(value, fallback) {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(20, Math.max(0, Math.trunc(value)));
}
function resolvePresentationFormat(options = {}) {
  const format = options.format ?? {};
  const rounding = {
    quantity: safeDecimals(
      format.rounding?.quantity ?? defaultPresentationFormat.rounding.quantity,
      defaultPresentationFormat.rounding.quantity
    ),
    nutrient: safeDecimals(
      format.rounding?.nutrient ?? defaultPresentationFormat.rounding.nutrient,
      defaultPresentationFormat.rounding.nutrient
    ),
    currency: safeDecimals(
      format.rounding?.currency ?? defaultPresentationFormat.rounding.currency,
      defaultPresentationFormat.rounding.currency
    )
  };
  return {
    ...defaultPresentationFormat,
    ...format,
    rounding
  };
}
function numberFormat(locale, maximumFractionDigits) {
  try {
    return new Intl.NumberFormat(locale, {
      useGrouping: true,
      minimumFractionDigits: 0,
      maximumFractionDigits: safeDecimals(maximumFractionDigits, 6)
    });
  } catch {
    return new Intl.NumberFormat("en-US", {
      useGrouping: true,
      minimumFractionDigits: 0,
      maximumFractionDigits: safeDecimals(maximumFractionDigits, 6)
    });
  }
}
function formatNumber(value, policy, kind = "nutrient") {
  if (!Number.isFinite(value)) return policy.unavailableText;
  const digits = kind === "quantity" ? policy.rounding.quantity : kind === "currency" ? policy.rounding.currency : policy.rounding.nutrient;
  return numberFormat(policy.locale, digits).format(value);
}
function formatCurrency(value, currency, policy) {
  if (value === null || value === void 0 || !Number.isFinite(value)) {
    return policy.unavailableText;
  }
  if (!currency || currency.trim() === "")
    return formatNumber(value, policy, "currency");
  try {
    const options = {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: safeDecimals(policy.rounding.currency, 2)
    };
    if (policy.currencyDisplay === "code") options.currencyDisplay = "code";
    if (policy.currencyDisplay === "symbol") options.currencyDisplay = "symbol";
    return new Intl.NumberFormat(policy.locale, options).format(value);
  } catch {
    return `${formatNumber(value, policy, "currency")} ${currency}`;
  }
}

// calc/formulation/presentation/presentation.ts
function present(value) {
  return { kind: "present", value };
}
function isRecord4(value) {
  return typeof value === "object" && value !== null;
}
var reconstructionStatuses = /* @__PURE__ */ new Set([
  "accepted",
  "rejected_invalid_input",
  "rejected_policy_violation",
  "unavailable_non_eligible_result",
  "inconclusive_missing_verification"
]);
function isReconstructionResult(value) {
  return isRecord4(value) && typeof value.status === "string" && reconstructionStatuses.has(value.status) && Array.isArray(value.diagnostics) && Array.isArray(value.warnings) && (value.ingredients === null || Array.isArray(value.ingredients)) && (value.totals === null || isRecord4(value.totals)) && (value.objective === null || isRecord4(value.objective)) && (value.verification === null || isRecord4(value.verification));
}
function invalidInputFailure(message, format) {
  return {
    kind: "failure",
    status: "rejected_invalid_input",
    reason: "invalid_input",
    summary: message,
    solverOutcome: "error",
    modelIdentity: "unavailable",
    verification: null,
    relatedConstraintIds: [],
    diagnostics: [
      fatalError("INVALID_MODEL_INPUT", message, {
        fieldPath: "reconstructionOutcome"
      })
    ],
    warnings: [],
    metadata: {
      presentationVersion: "1.0",
      modelIdentity: "unavailable",
      solverOutcome: "error",
      outputBasis: "kgAsFedPerDay"
    }
  };
}
function reasonForFailure(outcome) {
  const codes = /* @__PURE__ */ new Set([
    ...outcome.diagnostics.map((diagnostic) => diagnostic.code),
    ...outcome.warnings.map((warning) => warning.code)
  ]);
  switch (outcome.status) {
    case "rejected_invalid_input":
      return codes.has("INCONSISTENT_MODEL_IDENTITY") ? "model_identity_mismatch" : "invalid_input";
    case "rejected_policy_violation":
      if (codes.has("INCONSISTENT_MODEL_IDENTITY"))
        return "model_identity_mismatch";
      if (codes.has("RECONSTRUCTION_POLICY_VIOLATION"))
        return "policy_violation";
      if (codes.has("RECONSTRUCTION_OBJECTIVE_MISMATCH"))
        return "numerical_verification_failed";
      return "reconstruction_rejected";
    case "inconclusive_missing_verification":
      if (codes.has("MODEL_IDENTITY_UNAVAILABLE"))
        return "missing_verification";
      if (codes.has("RECONSTRUCTION_NUMERICAL_POLICY_UNAVAILABLE"))
        return "numerical_policy_unavailable";
      if (codes.has("RECONSTRUCTION_RESULT_UNAVAILABLE"))
        return "non_eligible_result";
      return "missing_verification";
    case "unavailable_non_eligible_result":
      switch (outcome.solverOutcome) {
        case "infeasible":
          return "infeasible";
        case "unbounded":
          return "unbounded";
        case "infeasibleOrUnbounded":
          return "infeasible_or_unbounded";
        case "limitReached":
          return "timeout_or_iteration_limit";
        case "interrupted":
          return "interrupted";
        case "backendUnavailable":
        case "error":
          return "solver_error";
        case "malformedResult":
          return "malformed_payload";
        case "translationFailed":
        case "gateFailed":
          return "inconclusive_or_unsupported";
        case "verificationFailed":
          return "numerical_verification_failed";
        default:
          return "non_eligible_result";
      }
    case "accepted":
      return "non_eligible_result";
    default:
      return "inconclusive_or_unsupported";
  }
}
function relatedConstraintIds(outcome) {
  const ids = /* @__PURE__ */ new Set();
  for (const residual of outcome.verification?.residuals ?? []) {
    if (residual.constraintId !== void 0) ids.add(residual.constraintId);
  }
  for (const diagnostic of outcome.diagnostics) {
    if (diagnostic.constraintId !== void 0) ids.add(diagnostic.constraintId);
  }
  for (const warning of outcome.warnings) {
    if (warning.constraintId !== void 0) ids.add(warning.constraintId);
  }
  return [...ids];
}
function buildFailure(outcome, format) {
  const reason = reasonForFailure(outcome);
  const summary = reason === "infeasible" ? "The solver reported an infeasible result; no formulation was reconstructed." : reason === "unbounded" ? "The solver reported an unbounded result; no formulation was reconstructed." : reason === "infeasible_or_unbounded" ? "The solver reported an infeasible-or-unbounded result; no formulation was reconstructed." : reason === "timeout_or_iteration_limit" ? "The solver reached a limit without an accepted optimal result." : reason === "interrupted" ? "The solve was interrupted before an accepted optimal result." : reason === "solver_error" ? "The solver or backend failed before an accepted optimal result." : reason === "malformed_payload" ? "The solver result payload was malformed." : reason === "numerical_policy_unavailable" ? "A numerical verification policy is required for acceptance." : reason === "missing_verification" ? "Reconstruction could not be verified." : reason === "model_identity_mismatch" ? "The reconstruction model identity did not match." : "The reconstruction did not produce an accepted formulation.";
  return {
    kind: "failure",
    status: outcome.status,
    reason,
    summary,
    solverOutcome: outcome.solverOutcome,
    ...outcome.modelFingerprint !== void 0 ? { modelFingerprint: outcome.modelFingerprint } : {},
    modelIdentity: outcome.modelIdentity,
    verification: outcome.verification,
    relatedConstraintIds: relatedConstraintIds(outcome),
    diagnostics: outcome.diagnostics,
    warnings: outcome.warnings,
    metadata: {
      presentationVersion: "1.0",
      ...outcome.modelFingerprint !== void 0 ? { modelFingerprint: outcome.modelFingerprint } : {},
      modelIdentity: outcome.modelIdentity,
      solverOutcome: outcome.solverOutcome
    }
  };
}
function buildTotals(totals, format) {
  const asFed = totals.asFedQuantity;
  const dm = totals.dmQuantity;
  const cost = totals.cost;
  const missingFields = [];
  if (asFed.kind === "missing") missingFields.push("asFedQuantity");
  if (dm.kind === "missing") missingFields.push("dmQuantity");
  if (cost.kind === "missing") missingFields.push("cost");
  const dfi = {
    lower: totals.dfi.lower,
    upper: totals.dfi.upper,
    actual: totals.dfi.actual,
    unit: "kg/day",
    basis: "kgAsFedPerDay",
    residualLower: totals.dfi.residualLower,
    residualUpper: totals.dfi.residualUpper,
    verification: totals.dfi.verification,
    lowerDisplay: formatNumber(totals.dfi.lower, format, "quantity"),
    upperDisplay: formatNumber(totals.dfi.upper, format, "quantity"),
    actualDisplay: formatNumber(totals.dfi.actual, format, "quantity"),
    residualLowerDisplay: totals.dfi.residualLower === null ? null : formatNumber(totals.dfi.residualLower, format, "quantity"),
    residualUpperDisplay: totals.dfi.residualUpper === null ? null : formatNumber(totals.dfi.residualUpper, format, "quantity")
  };
  return {
    quantity: present(totals.quantity.value),
    quantityUnit: "kg/day",
    quantityBasis: totals.quantityBasis,
    quantityDisplay: formatNumber(totals.quantity.value, format, "quantity"),
    asFedQuantity: asFed,
    dmQuantity: dm,
    asFedQuantityDisplay: asFed.kind === "present" ? formatNumber(asFed.value, format, "quantity") : null,
    dmQuantityDisplay: dm.kind === "present" ? formatNumber(dm.value, format, "quantity") : null,
    cp: present(totals.cp.value),
    de: present(totals.de.value),
    cpDisplay: formatNumber(totals.cp.value, format, "nutrient"),
    deDisplay: formatNumber(totals.de.value, format, "nutrient"),
    dfi,
    cost,
    ...totals.costCurrency !== void 0 ? { costCurrency: totals.costCurrency } : {},
    ...totals.costQuantityBasis !== void 0 ? { costQuantityBasis: totals.costQuantityBasis } : {},
    costDisplay: cost.kind === "present" ? formatCurrency(cost.value, totals.costCurrency, format) : null,
    partial: false,
    missingFields
  };
}
function buildObjective2(objective, format) {
  const isCost = objective.policy === "cost";
  const solverReportedDisplay = objective.solverReportedValue === null ? null : isCost ? formatCurrency(
    objective.solverReportedValue,
    objective.costCurrency,
    format
  ) : formatNumber(objective.solverReportedValue, format, "nutrient");
  const reconstructedDisplay = objective.reconstructedValue === null ? null : isCost ? formatCurrency(
    objective.reconstructedValue,
    objective.costCurrency,
    format
  ) : formatNumber(objective.reconstructedValue, format, "nutrient");
  const differenceDisplay = objective.difference === null ? null : isCost ? formatCurrency(objective.difference, objective.costCurrency, format) : formatNumber(objective.difference, format, "nutrient");
  const summary = isCost ? `Least-cost objective: ${reconstructedDisplay ?? "unavailable"}.` : "Feasibility-only objective; this is not a least-cost result.";
  return {
    policy: objective.policy,
    type: isCost ? "least-cost" : "feasibility-only",
    direction: objective.direction,
    unit: objective.unit,
    solverReportedValue: objective.solverReportedValue,
    reconstructedValue: objective.reconstructedValue,
    difference: objective.difference,
    verification: objective.verification,
    ...objective.approvalSource !== void 0 ? { approvalSource: objective.approvalSource } : {},
    ...objective.costCurrency !== void 0 ? { costCurrency: objective.costCurrency } : {},
    ...objective.costQuantityBasis !== void 0 ? { costQuantityBasis: objective.costQuantityBasis } : {},
    solverReportedDisplay,
    reconstructedDisplay,
    differenceDisplay,
    summary
  };
}
function buildIngredient(ingredient, format, costCurrency) {
  const cost = ingredient.costContribution;
  return {
    ingredientId: ingredient.variableId,
    variableId: ingredient.variableId,
    selectedItemId: ingredient.selectedItemId,
    sourceFeedId: ingredient.sourceFeedId,
    ...format.showIdentifiers && ingredient.feedId !== void 0 ? { feedId: ingredient.feedId } : {},
    ...format.showIdentifiers && ingredient.displayName !== void 0 ? { displayName: ingredient.displayName } : {},
    quantity: present(ingredient.quantity),
    quantityUnit: "kg/day",
    quantityBasis: ingredient.quantityBasis,
    quantityDisplay: formatNumber(ingredient.quantity, format, "quantity"),
    asFedQuantity: ingredient.asFedQuantity,
    dmQuantity: ingredient.dmQuantity,
    asFedQuantityDisplay: ingredient.asFedQuantity.kind === "present" ? formatNumber(ingredient.asFedQuantity.value, format, "quantity") : null,
    dmQuantityDisplay: ingredient.dmQuantity.kind === "present" ? formatNumber(ingredient.dmQuantity.value, format, "quantity") : null,
    cpContribution: ingredient.cpContribution,
    deContribution: ingredient.deContribution,
    costContribution: cost,
    cpContributionDisplay: formatNumber(
      ingredient.cpContribution,
      format,
      "nutrient"
    ),
    deContributionDisplay: formatNumber(
      ingredient.deContribution,
      format,
      "nutrient"
    ),
    costContributionDisplay: cost.kind === "present" ? formatCurrency(cost.value, costCurrency, format) : null,
    provenance: ingredient.provenance
  };
}
function derivePolicy(lower, upper) {
  if (lower === null && upper === null) return "unknown";
  if (lower !== null && upper !== null) {
    if (lower === upper) return "equality";
    if (lower < upper) return "range";
    return "unknown";
  }
  return lower === null ? "maximum" : "minimum";
}
function deriveBoundsText(lower, upper, unit, policy) {
  if (lower === null && upper === null) return "unbounded";
  if (lower !== null && upper !== null) {
    return `${formatNumber(lower, policy, "quantity")} to ${formatNumber(
      upper,
      policy,
      "quantity"
    )} ${unit}`;
  }
  const value = lower !== null ? lower : upper;
  if (value === null) return "unbounded";
  return `${lower === null ? "<=" : ">="} ${formatNumber(
    value,
    policy,
    "quantity"
  )} ${unit}`;
}
function constraintStatus(outcome, constraintId) {
  const residuals = outcome.verification?.residuals.filter(
    (residual) => residual.constraintId === constraintId
  ) ?? [];
  if (residuals.some((residual) => residual.status === "failed"))
    return "failed";
  if (residuals.some((residual) => residual.status === "inconclusive"))
    return "inconclusive";
  if (residuals.some((residual) => residual.status === "verified"))
    return "verified";
  return "notApplicable";
}
function constraintTolerance(outcome, constraintId) {
  const residual = outcome.verification?.residuals.find(
    (candidate2) => candidate2.constraintId === constraintId && candidate2.tolerance !== void 0
  );
  return residual?.tolerance ?? null;
}
function relatedDiagnostics(outcome, constraintId) {
  return [...outcome.diagnostics, ...outcome.warnings].filter(
    (diagnostic) => diagnostic.constraintId === constraintId
  );
}
function requirementFromConstraint(constraint) {
  if (constraint.kind !== "nutrient") {
    return {
      semantics: "range",
      value: null,
      unit: "kg/day",
      source: null,
      basis: "asFed"
    };
  }
  return {
    semantics: constraint.provenance.requirement.semantics,
    value: constraint.provenance.requirement.value,
    unit: constraint.provenance.requirement.unit,
    source: constraint.provenance.requirement.source ?? null,
    basis: constraint.provenance.requirement.basis ?? null
  };
}
function activityFromGeneric(constraint, totals, ingredientsByVariable) {
  let total = 0;
  for (const term of constraint.terms) {
    const ingredient = ingredientsByVariable.get(term.variableId);
    if (ingredient === void 0 || ingredient.asFedQuantity.kind !== "present")
      return null;
    total += term.coefficient * ingredient.asFedQuantity.value;
  }
  return Number.isFinite(total) ? total : null;
}
function buildConstraint(outcome, constraint, totals, ingredientsByVariable, format) {
  if (constraint.kind === "daily-feed-intake") {
    const id2 = constraint.id;
    return {
      id: id2,
      kind: "daily-feed-intake",
      label: "Daily feed intake",
      expressionUnit: "kg/day",
      quantityBasis: "kgAsFedPerDay",
      lowerBound: constraint.lowerBound,
      upperBound: constraint.upperBound,
      lowerInclusive: true,
      upperInclusive: true,
      actual: totals.dfi.actual,
      policy: derivePolicy(constraint.lowerBound, constraint.upperBound),
      status: constraintStatus(outcome, id2),
      residualLower: totals.dfi.residualLower,
      residualUpper: totals.dfi.residualUpper,
      tolerance: constraintTolerance(outcome, id2),
      requirement: requirementFromConstraint(constraint),
      relatedDiagnostics: relatedDiagnostics(outcome, id2),
      displays: {
        bounds: deriveBoundsText(
          constraint.lowerBound,
          constraint.upperBound,
          "kg/day",
          format
        ),
        actual: formatNumber(totals.dfi.actual, format, "quantity"),
        residualLower: totals.dfi.residualLower === null ? null : formatNumber(totals.dfi.residualLower, format, "quantity"),
        residualUpper: totals.dfi.residualUpper === null ? null : formatNumber(totals.dfi.residualUpper, format, "quantity")
      }
    };
  }
  const id = constraint.id;
  const actual = constraint.nutrient === "cp" ? totals.cp.value : totals.de.value;
  const residualLower = constraint.bounds.lower === null ? null : actual - constraint.bounds.lower;
  const residualUpper = constraint.bounds.upper === null ? null : actual - constraint.bounds.upper;
  return {
    id,
    kind: "nutrient",
    nutrient: constraint.nutrient,
    label: constraint.nutrient === "cp" ? "Crude protein" : "Digestible energy",
    expressionUnit: constraint.expressionUnit,
    quantityBasis: "kgAsFedPerDay",
    lowerBound: constraint.bounds.lower,
    upperBound: constraint.bounds.upper,
    lowerInclusive: constraint.bounds.lowerInclusive,
    upperInclusive: constraint.bounds.upperInclusive,
    actual,
    policy: constraint.bounds.lower === null && constraint.bounds.upper === null ? "unknown" : constraint.bounds.lower === null ? "maximum" : constraint.bounds.upper === null ? "minimum" : "range",
    status: constraintStatus(outcome, id),
    residualLower,
    residualUpper,
    tolerance: constraintTolerance(outcome, id),
    requirement: requirementFromConstraint(constraint),
    relatedDiagnostics: relatedDiagnostics(outcome, id),
    displays: {
      bounds: deriveBoundsText(
        constraint.bounds.lower,
        constraint.bounds.upper,
        constraint.expressionUnit,
        format
      ),
      actual: formatNumber(actual, format, "nutrient"),
      residualLower: residualLower === null ? null : formatNumber(residualLower, format, "quantity"),
      residualUpper: residualUpper === null ? null : formatNumber(residualUpper, format, "quantity")
    }
  };
}
function buildGenericConstraint(constraint, outcome, totals, ingredientsByVariable, format) {
  const id = constraint.id;
  const actual = activityFromGeneric(constraint, totals, ingredientsByVariable);
  const lowerBound = constraint.lowerBound ?? null;
  const upperBound = constraint.upperBound ?? null;
  return {
    id,
    kind: "generic",
    label: `Constraint ${id}`,
    expressionUnit: constraint.expressionUnit ?? "unknown",
    quantityBasis: constraint.quantityBasis ?? "kgAsFedPerDay",
    lowerBound,
    upperBound,
    lowerInclusive: true,
    upperInclusive: true,
    actual,
    policy: "unknown",
    status: constraintStatus(outcome, id),
    residualLower: actual === null || lowerBound === null ? null : actual - lowerBound,
    residualUpper: actual === null || upperBound === null ? null : actual - upperBound,
    tolerance: constraintTolerance(outcome, id),
    requirement: null,
    relatedDiagnostics: relatedDiagnostics(outcome, id),
    displays: {
      bounds: deriveBoundsText(
        lowerBound,
        upperBound,
        constraint.expressionUnit ?? "unknown",
        format
      ),
      actual: actual === null ? format.unavailableText : formatNumber(actual, format, "quantity"),
      residualLower: actual === null || lowerBound === null ? null : formatNumber(actual - lowerBound, format, "quantity"),
      residualUpper: actual === null || upperBound === null ? null : formatNumber(actual - upperBound, format, "quantity")
    }
  };
}
function buildConstraints(outcome, model, totals, ingredientsByVariable, format) {
  if (model !== void 0) {
    return model.constraints.map(
      (constraint) => constraint.kind === "daily-feed-intake" || constraint.kind === "nutrient" ? buildConstraint(
        outcome,
        constraint,
        totals,
        ingredientsByVariable,
        format
      ) : buildGenericConstraint(
        constraint,
        outcome,
        totals,
        ingredientsByVariable,
        format
      )
    );
  }
  const dfi = {
    id: "dfi-total",
    kind: "daily-feed-intake",
    label: "Daily feed intake",
    expressionUnit: "kg/day",
    quantityBasis: "kgAsFedPerDay",
    lowerBound: totals.dfi.lower,
    upperBound: totals.dfi.upper,
    lowerInclusive: true,
    upperInclusive: true,
    actual: totals.dfi.actual,
    policy: derivePolicy(totals.dfi.lower, totals.dfi.upper),
    status: constraintStatus(outcome, "dfi-total"),
    residualLower: totals.dfi.residualLower,
    residualUpper: totals.dfi.residualUpper,
    tolerance: constraintTolerance(outcome, "dfi-total"),
    requirement: {
      semantics: "range",
      value: null,
      unit: "kg/day",
      source: null,
      basis: "asFed"
    },
    relatedDiagnostics: relatedDiagnostics(outcome, "dfi-total"),
    displays: {
      bounds: deriveBoundsText(
        totals.dfi.lower,
        totals.dfi.upper,
        "kg/day",
        format
      ),
      actual: totals.dfi.actualDisplay,
      residualLower: totals.dfi.residualLowerDisplay,
      residualUpper: totals.dfi.residualUpperDisplay
    }
  };
  const cp = {
    id: "cp-daily-total",
    kind: "nutrient",
    nutrient: "cp",
    label: "Crude protein",
    expressionUnit: "g/day",
    quantityBasis: "kgAsFedPerDay",
    lowerBound: null,
    upperBound: null,
    lowerInclusive: false,
    upperInclusive: false,
    actual: totals.cp.value,
    policy: "unknown",
    status: constraintStatus(outcome, "cp-daily-total"),
    residualLower: null,
    residualUpper: null,
    tolerance: constraintTolerance(outcome, "cp-daily-total"),
    requirement: null,
    relatedDiagnostics: relatedDiagnostics(outcome, "cp-daily-total"),
    displays: {
      bounds: "not available",
      actual: totals.cpDisplay,
      residualLower: null,
      residualUpper: null
    }
  };
  const de = {
    id: "de-daily-total",
    kind: "nutrient",
    nutrient: "de",
    label: "Digestible energy",
    expressionUnit: "Mcal/day",
    quantityBasis: "kgAsFedPerDay",
    lowerBound: null,
    upperBound: null,
    lowerInclusive: false,
    upperInclusive: false,
    actual: totals.de.value,
    policy: "unknown",
    status: constraintStatus(outcome, "de-daily-total"),
    residualLower: null,
    residualUpper: null,
    tolerance: constraintTolerance(outcome, "de-daily-total"),
    requirement: null,
    relatedDiagnostics: relatedDiagnostics(outcome, "de-daily-total"),
    displays: {
      bounds: "not available",
      actual: totals.deDisplay,
      residualLower: null,
      residualUpper: null
    }
  };
  return [dfi, cp, de];
}
function buildFormulation(outcome, options, format) {
  if (outcome.ingredients === null || outcome.totals === null || outcome.objective === null || outcome.verification === null) {
    return buildFailure(outcome, format);
  }
  const totals = buildTotals(outcome.totals, format);
  const allIngredients = outcome.ingredients.map(
    (ingredient) => buildIngredient(ingredient, format, totals.costCurrency)
  );
  const ingredientsByVariable = new Map(
    allIngredients.map(
      (ingredient) => [ingredient.variableId, ingredient]
    )
  );
  const ingredients = allIngredients.filter(
    (ingredient) => format.showZeroQuantityRows || ingredient.quantity.value !== 0
  );
  const fullObjective = buildObjective2(outcome.objective, format);
  const objective = options.includeObjective === false ? {
    ...fullObjective,
    solverReportedValue: null,
    reconstructedValue: null,
    difference: null,
    solverReportedDisplay: null,
    reconstructedDisplay: null,
    differenceDisplay: null,
    summary: "Objective omitted by presentation policy."
  } : fullObjective;
  const constraints = format.includeConstraints ? buildConstraints(
    outcome,
    options.model,
    totals,
    ingredientsByVariable,
    format
  ) : [];
  const metadata = {
    presentationVersion: "1.0",
    ...outcome.modelFingerprint !== void 0 ? { modelFingerprint: outcome.modelFingerprint } : {},
    modelIdentity: outcome.modelIdentity,
    solverOutcome: outcome.solverOutcome,
    outputBasis: outcome.totals.quantityBasis
  };
  return {
    kind: "formulation",
    status: "accepted",
    ingredients,
    totals,
    objective,
    constraints,
    verification: outcome.verification,
    diagnostics: format.includeDiagnostics ? outcome.diagnostics : [],
    warnings: format.includeWarnings ? outcome.warnings : [],
    metadata
  };
}
function buildFormulationPresentation(outcome, options = {}) {
  const format = resolvePresentationFormat(options);
  if (!isReconstructionResult(outcome)) {
    return invalidInputFailure(
      "The reconstruction result is not a valid Phase 14 outcome.",
      format
    );
  }
  if (outcome.status !== "accepted") return buildFailure(outcome, format);
  if (outcome.ingredients === null || outcome.totals === null || outcome.objective === null || outcome.verification === null) {
    const failure9 = buildFailure(outcome, format);
    return {
      ...failure9,
      status: "inconclusive_missing_verification",
      reason: "missing_verification",
      summary: "The accepted reconstruction is incomplete."
    };
  }
  return buildFormulation(outcome, options, format);
}

// calc/formulation/coefficients/types.ts
var CP_NUTRIENT_ID = "cp";
var DE_NUTRIENT_ID = "de";
var CP_NUMERATOR_UNIT = "g";
var DE_NUMERATOR_UNIT = "Mcal";
var DENOMINATOR_UNIT = "kg";
var CP_COEFFICIENT_UNIT = "g/kg";
var DE_COEFFICIENT_UNIT = "Mcal/kg";

// calc/formulation/coefficients/generator.ts
function isPlainObject5(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function failure7(entries, quantityBasis, metadata) {
  const diagnostics = collectDiagnostics(entries);
  const blocking = diagnostics.filter((entry) => entry.blocksProgression);
  const warnings = diagnostics.filter((entry) => !entry.blocksProgression);
  return {
    ok: false,
    quantityBasis,
    feeds: null,
    diagnostics,
    blocking,
    warnings,
    metadata
  };
}
function generateNutrientCoefficients(normalized) {
  const entries = [];
  if (!isPlainObject5(normalized)) {
    entries.push(
      fatalError(
        "INVALID_REQUEST_STRUCTURE",
        "Normalized formulation input is missing or not an object.",
        { fieldPath: "normalized" }
      )
    );
    return failure7(entries, null, null);
  }
  if (normalized.quantityBasis !== "kgAsFedPerDay") {
    entries.push(
      fatalError(
        "NORMALIZATION_BASIS_CONFLICT",
        `Coefficient generation requires the canonical as-fed basis "kgAsFedPerDay", received ${JSON.stringify(normalized.quantityBasis)}.`,
        {
          fieldPath: "normalized.quantityBasis",
          source: { value: normalized.quantityBasis }
        }
      )
    );
    return failure7(entries, null, null);
  }
  const feeds2 = Array.isArray(normalized.feeds) ? normalized.feeds : [];
  const cpCoefficients = Array.isArray(normalized.cpCoefficients) ? normalized.cpCoefficients : [];
  const deCoefficients = Array.isArray(normalized.deCoefficients) ? normalized.deCoefficients : [];
  if (feeds2.length === 0) {
    entries.push(
      fatalError(
        "EMPTY_FEED_LIST",
        "Coefficient generation requires at least one selected feed.",
        {
          fieldPath: "normalized.feeds"
        }
      )
    );
    return failure7(entries, "kgAsFedPerDay", null);
  }
  const seen = /* @__PURE__ */ new Set();
  for (const feed of feeds2) {
    if (seen.has(feed.itemId)) {
      entries.push(
        fatalError(
          "DUPLICATE_SELECTED_ITEM_ID",
          `Duplicate selected item id "${feed.itemId}" in the normalized request.`,
          { fieldPath: "normalized.feeds", source: { value: feed.itemId } }
        )
      );
    }
    seen.add(feed.itemId);
  }
  if (entries.length > 0) {
    return failure7(entries, "kgAsFedPerDay", null);
  }
  if (cpCoefficients.length !== feeds2.length || deCoefficients.length !== feeds2.length) {
    entries.push(
      fatalError(
        "INCONSISTENT_REQUEST_COMPLETENESS",
        `Coefficient arrays must align with the selected feeds (feeds=${feeds2.length}, cp=${cpCoefficients.length}, de=${deCoefficients.length}).`,
        { fieldPath: "normalized.cpCoefficients" }
      )
    );
    return failure7(entries, "kgAsFedPerDay", null);
  }
  const records = [];
  for (let index = 0; index < feeds2.length; index += 1) {
    const feed = feeds2[index];
    const cp = cpCoefficients[index];
    const de = deCoefficients[index];
    if (!isPlainObject5(feed) || typeof feed.itemId !== "string" || feed.itemId.trim() === "") {
      entries.push(
        fatalError(
          "INVALID_SELECTED_ITEM_ID",
          `Selected item id at index ${index} is missing or invalid.`,
          {
            fieldPath: `normalized.feeds[${index}].itemId`
          }
        )
      );
      continue;
    }
    if (typeof feed.feedId !== "string" || feed.feedId.trim() === "") {
      entries.push(
        fatalError(
          "INVALID_SOURCE_FEED_IDENTITY",
          `Source feed id at index ${index} is missing or invalid.`,
          {
            fieldPath: `normalized.feeds[${index}].feedId`
          }
        )
      );
      continue;
    }
    const cpValue = cp.value;
    const cpUnit = cp.unit;
    const cpBasis = cp.basis;
    if (typeof cpValue !== "number" || !Number.isFinite(cpValue) || cpValue < 0) {
      entries.push(
        fatalError(
          "INVALID_FEED_NUTRIENT_ANALYSIS",
          `CP coefficient at index ${index} must be a finite non-negative number, received ${JSON.stringify(cpValue)}.`,
          { fieldPath: `normalized.cpCoefficients[${index}].value` }
        )
      );
      continue;
    }
    if (cpUnit !== CP_COEFFICIENT_UNIT) {
      entries.push(
        fatalError(
          "INCOMPATIBLE_UNIT_CONVERSION",
          `CP coefficient unit at index ${index} must be "${CP_COEFFICIENT_UNIT}", received ${JSON.stringify(cpUnit)}.`,
          { fieldPath: `normalized.cpCoefficients[${index}].unit` }
        )
      );
      continue;
    }
    if (cpBasis !== "asFed") {
      entries.push(
        fatalError(
          "NORMALIZATION_BASIS_CONFLICT",
          `CP coefficient basis at index ${index} must be "asFed", received ${JSON.stringify(cpBasis)}.`,
          { fieldPath: `normalized.cpCoefficients[${index}].basis` }
        )
      );
      continue;
    }
    if (typeof cp.traceability !== "object" || cp.traceability === null) {
      entries.push(
        fatalError(
          "INVALID_REQUEST_STRUCTURE",
          `CP coefficient at index ${index} is missing traceability.`,
          { fieldPath: `normalized.cpCoefficients[${index}].traceability` }
        )
      );
      continue;
    }
    const deValue = de.value;
    const deUnit = de.unit;
    const deBasis = de.basis;
    if (typeof deValue !== "number" || !Number.isFinite(deValue) || deValue < 0) {
      entries.push(
        fatalError(
          "INVALID_FEED_NUTRIENT_ANALYSIS",
          `DE coefficient at index ${index} must be a finite non-negative number, received ${JSON.stringify(deValue)}.`,
          { fieldPath: `normalized.deCoefficients[${index}].value` }
        )
      );
      continue;
    }
    if (deUnit !== DE_COEFFICIENT_UNIT) {
      entries.push(
        fatalError(
          "INCOMPATIBLE_UNIT_CONVERSION",
          `DE coefficient unit at index ${index} must be "${DE_COEFFICIENT_UNIT}", received ${JSON.stringify(deUnit)}.`,
          { fieldPath: `normalized.deCoefficients[${index}].unit` }
        )
      );
      continue;
    }
    if (deBasis !== "asFed") {
      entries.push(
        fatalError(
          "NORMALIZATION_BASIS_CONFLICT",
          `DE coefficient basis at index ${index} must be "asFed", received ${JSON.stringify(deBasis)}.`,
          { fieldPath: `normalized.deCoefficients[${index}].basis` }
        )
      );
      continue;
    }
    if (typeof de.traceability !== "object" || de.traceability === null) {
      entries.push(
        fatalError(
          "INVALID_REQUEST_STRUCTURE",
          `DE coefficient at index ${index} is missing traceability.`,
          { fieldPath: `normalized.deCoefficients[${index}].traceability` }
        )
      );
      continue;
    }
    const cpCoeff = {
      nutrientId: CP_NUTRIENT_ID,
      value: cpValue,
      numeratorUnit: CP_NUMERATOR_UNIT,
      denominatorUnit: DENOMINATOR_UNIT,
      coefficientUnit: CP_COEFFICIENT_UNIT,
      basis: "asFed",
      sourceNormalizedValue: cpValue,
      sourceNormalizedUnit: CP_COEFFICIENT_UNIT,
      sourceNormalizedBasis: "asFed"
    };
    const deCoeff = {
      nutrientId: DE_NUTRIENT_ID,
      value: deValue,
      numeratorUnit: DE_NUMERATOR_UNIT,
      denominatorUnit: DENOMINATOR_UNIT,
      coefficientUnit: DE_COEFFICIENT_UNIT,
      basis: "asFed",
      sourceNormalizedValue: deValue,
      sourceNormalizedUnit: DE_COEFFICIENT_UNIT,
      sourceNormalizedBasis: "asFed"
    };
    records.push({
      selectedItemId: feed.itemId,
      sourceFeedId: feed.feedId,
      displayName: feed.displayName,
      quantityBasis: "kgAsFedPerDay",
      cp: cpCoeff,
      de: deCoeff
    });
  }
  if (entries.length > 0) {
    return failure7(entries, "kgAsFedPerDay", null);
  }
  const metadata = {
    generatorVersion: "1.0",
    quantityBasis: "kgAsFedPerDay",
    feedCount: records.length,
    coefficientCount: records.length * 2,
    cpCoefficientCount: records.length,
    deCoefficientCount: records.length,
    sourceNormalizedFeedCount: feeds2.length
  };
  const diagnostics = collectDiagnostics(entries);
  const blocking = diagnostics.filter((entry) => entry.blocksProgression);
  const warnings = diagnostics.filter((entry) => !entry.blocksProgression);
  return {
    ok: true,
    quantityBasis: "kgAsFedPerDay",
    feeds: records,
    diagnostics,
    blocking,
    warnings,
    metadata
  };
}

// calc/animal-status/horse/schema.ts
import { z as z2 } from "zod";
var HorseAgeMonthsSchema = z2.number().finite("Age must be a finite number.").min(0, "Age cannot be negative.");
var HorseWorkIntensitySchema = z2.enum([
  "light",
  "moderate",
  "heavy",
  "very_heavy"
]);
var HorseMaintenanceLevelSchema = z2.enum([
  "minimum",
  "average",
  "high"
]);
var HorseProductionCategorySchema = z2.enum([
  "worker",
  "maintained",
  "breeder"
]);
var HorseSexSchema = z2.enum(["male", "female", "gelding"]);
var HorsePregnantMonthSchema = z2.number().int("Pregnancy month must be an integer.").min(1, "Pregnancy month must be between 1 and 11.").max(11, "Pregnancy month must be between 1 and 11.");
var HorseLactatingMonthSchema = z2.number().int("Lactation month must be an integer.").min(1, "Lactation month must be between 1 and 6.").max(6, "Lactation month must be between 1 and 6.");
var HorseBreedingStatusSchema = z2.enum([
  "breeding",
  "nonbreeding",
  "pregnant",
  "lactating"
]);
var HorsePregnancyMonthSchema = z2.number().int("Pregnancy month must be an integer.").min(1, "Pregnancy month must be between 1 and 11.").max(11, "Pregnancy month must be between 1 and 11.");
var HorseLactationMonthSchema = z2.number().int("Lactation month must be an integer.").min(1, "Lactation month must be between 1 and 6.").max(6, "Lactation month must be between 1 and 6.");
var HorseParameterSchema = z2.object({
  age: HorseAgeMonthsSchema.optional(),
  ageInMonths: HorseAgeMonthsSchema.optional(),
  working: z2.boolean().optional(),
  productionCategory: HorseProductionCategorySchema.optional(),
  workIntensity: HorseWorkIntensitySchema.optional(),
  maintenanceLevel: HorseMaintenanceLevelSchema.optional(),
  sex: HorseSexSchema.optional(),
  isBreeding: z2.boolean().optional(),
  pregnantMonth: HorsePregnantMonthSchema.optional(),
  lactatingMonth: HorseLactatingMonthSchema.optional(),
  breedingStatus: HorseBreedingStatusSchema.optional(),
  pregnancyMonth: HorsePregnancyMonthSchema.optional(),
  lactationMonth: HorseLactationMonthSchema.optional()
});

// ../feed-data-horse/requirements.json
var requirements_default = {
  "200": {
    adult_average: {
      ca: 8,
      cl: 16,
      cp: 252,
      de: 6.7,
      k: 10,
      lys: 10.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    adult_high: {
      ca: 8,
      cl: 16,
      cp: 288,
      de: 7.3,
      k: 10,
      lys: 12.4,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    adult_minimum: {
      ca: 8,
      cl: 16,
      cp: 216,
      de: 6.1,
      k: 10,
      lys: 9.3,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    growing_12m: {
      ca: 15.1,
      cl: 10.6,
      cp: 338,
      de: 7.5,
      k: 7,
      lys: 14.5,
      mg: 2.2,
      na: 2.8,
      p: 8.4,
      s: 4.8
    },
    growing_18m: {
      ca: 14.8,
      cl: 12.8,
      cp: 320,
      de: 7.7,
      k: 8.1,
      lys: 13.7,
      mg: 2.5,
      na: 3.2,
      p: 8.2,
      s: 5.8
    },
    growing_18m_light: {
      ca: 14.8,
      cl: 14.8,
      cp: 341,
      de: 8.8,
      k: 9.2,
      lys: 14.7,
      mg: 4.6,
      na: 4.4,
      p: 8.2,
      s: 5.8
    },
    growing_18m_moderate: {
      ca: 14.8,
      cl: 16.9,
      cp: 362,
      de: 10,
      k: 10.3,
      lys: 15.6,
      mg: 4.6,
      na: 5.6,
      p: 8.2,
      s: 5.8
    },
    growing_24m: {
      ca: 14.7,
      cl: 14.2,
      cp: 308,
      de: 7.5,
      k: 8.8,
      lys: 13.2,
      mg: 2.7,
      na: 3.5,
      p: 8.1,
      s: 6.4
    },
    growing_24m_heavy: {
      ca: 14.7,
      cl: 23.3,
      cp: 387,
      de: 11.2,
      k: 13.6,
      lys: 16.7,
      mg: 5.2,
      na: 8.8,
      p: 8.1,
      s: 6.4
    },
    growing_24m_light: {
      ca: 14.7,
      cl: 16.4,
      cp: 332,
      de: 8.7,
      k: 10,
      lys: 14.3,
      mg: 5.2,
      na: 4.8,
      p: 8.1,
      s: 6.4
    },
    growing_24m_moderate: {
      ca: 14.7,
      cl: 18.7,
      cp: 355,
      de: 9.9,
      k: 11.2,
      lys: 15.3,
      mg: 5.2,
      na: 6.2,
      p: 8.1,
      s: 6.4
    },
    growing_24m_very_heavy: {
      ca: 14.7,
      cl: 32.4,
      cp: 436,
      de: 13,
      k: 18.4,
      lys: 18.8,
      mg: 5.2,
      na: 14.1,
      p: 8.1,
      s: 6.4
    },
    growing_4m: {
      ca: 15.6,
      cl: 6.3,
      cp: 268,
      de: 5.3,
      k: 4.4,
      lys: 11.5,
      mg: 1.4,
      na: 1.7,
      p: 8.7,
      s: 2.5
    },
    growing_6m: {
      ca: 15.5,
      cl: 8,
      cp: 270,
      de: 6.2,
      k: 5.2,
      lys: 11.6,
      mg: 1.7,
      na: 2,
      p: 8.6,
      s: 3.2
    },
    lactating_1m: {
      ca: 23.6,
      cl: 18.2,
      cp: 614,
      de: 12.7,
      k: 19.1,
      lys: 33.9,
      mg: 4.5,
      na: 5.1,
      p: 15.3,
      s: 7.5
    },
    lactating_2m: {
      ca: 23.6,
      cl: 18.2,
      cp: 612,
      de: 12.7,
      k: 19.1,
      lys: 33.8,
      mg: 4.5,
      na: 5.1,
      p: 15.2,
      s: 7.5
    },
    lactating_3m: {
      ca: 22.4,
      cl: 18.2,
      cp: 587,
      de: 12.2,
      k: 18.4,
      lys: 32.1,
      mg: 4.3,
      na: 5,
      p: 14.4,
      s: 7.5
    },
    lactating_4m: {
      ca: 16.7,
      cl: 18.2,
      cp: 559,
      de: 11.8,
      k: 14.3,
      lys: 30.3,
      mg: 4.2,
      na: 4.8,
      p: 10.5,
      s: 7.5
    },
    lactating_5m: {
      ca: 15.8,
      cl: 18.2,
      cp: 532,
      de: 11.3,
      k: 13.9,
      lys: 28.5,
      mg: 4.1,
      na: 4.7,
      p: 9.9,
      s: 7.5
    },
    lactating_6m: {
      ca: 15,
      cl: 18.2,
      cp: 506,
      de: 10.9,
      k: 13.5,
      lys: 26.8,
      mg: 3.5,
      na: 4.6,
      p: 9.3,
      s: 7.5
    },
    pregnant_10m: {
      ca: 14.4,
      cl: 16.4,
      cp: 336,
      de: 8.1,
      k: 10.3,
      lys: 14.5,
      mg: 3.1,
      na: 4.4,
      p: 10.5,
      s: 6
    },
    pregnant_11m: {
      ca: 14.4,
      cl: 16.4,
      cp: 357,
      de: 8.6,
      k: 10.3,
      lys: 15.4,
      mg: 3.1,
      na: 4.4,
      p: 10.5,
      s: 6
    },
    pregnant_1m: {
      ca: 8,
      cl: 16,
      cp: 252,
      de: 6.7,
      k: 10,
      lys: 10.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_2m: {
      ca: 8,
      cl: 16,
      cp: 252,
      de: 6.7,
      k: 10,
      lys: 10.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_3m: {
      ca: 8,
      cl: 16,
      cp: 252,
      de: 6.7,
      k: 10,
      lys: 10.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_4m: {
      ca: 8,
      cl: 16,
      cp: 252,
      de: 6.7,
      k: 10,
      lys: 10.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_5m: {
      ca: 8,
      cl: 16,
      cp: 274,
      de: 6.8,
      k: 10,
      lys: 11.8,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_6m: {
      ca: 8,
      cl: 16,
      cp: 282,
      de: 7,
      k: 10,
      lys: 12.1,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    pregnant_7m: {
      ca: 11.2,
      cl: 16,
      cp: 291,
      de: 7.2,
      k: 10,
      lys: 12.5,
      mg: 3,
      na: 4,
      p: 8,
      s: 6
    },
    pregnant_8m: {
      ca: 11.2,
      cl: 16,
      cp: 304,
      de: 7.4,
      k: 10,
      lys: 13.1,
      mg: 3,
      na: 4,
      p: 8,
      s: 6
    },
    pregnant_9m: {
      ca: 14.4,
      cl: 16.4,
      cp: 319,
      de: 7.7,
      k: 10.3,
      lys: 13.7,
      mg: 3.1,
      na: 4.4,
      p: 10.5,
      s: 6
    },
    stallions_breeding: {
      ca: 12,
      cl: 18.7,
      cp: 316,
      de: 8.7,
      k: 11.4,
      lys: 13.6,
      mg: 3.8,
      na: 5.6,
      p: 7.2,
      s: 6
    },
    stallions_nonbreeding: {
      ca: 8,
      cl: 16,
      cp: 288,
      de: 7.3,
      k: 10,
      lys: 12.4,
      mg: 3,
      na: 4,
      p: 5.6,
      s: 6
    },
    working_heavy: {
      ca: 16,
      cl: 26.6,
      cp: 345,
      de: 10.7,
      k: 15.6,
      lys: 14.8,
      mg: 6,
      na: 10.2,
      p: 11.6,
      s: 7.5
    },
    working_light: {
      ca: 12,
      cl: 18.7,
      cp: 280,
      de: 8,
      k: 11.4,
      lys: 12,
      mg: 3.8,
      na: 5.6,
      p: 7.2,
      s: 6
    },
    working_moderate: {
      ca: 14,
      cl: 21.3,
      cp: 307,
      de: 9.3,
      k: 12.8,
      lys: 13.2,
      mg: 4.6,
      na: 7.1,
      p: 8.4,
      s: 6.8
    },
    working_very_heavy: {
      ca: 16,
      cl: 37.2,
      cp: 402,
      de: 13.8,
      k: 16.4,
      lys: 17.3,
      mg: 6,
      na: 16.4,
      p: 11.6,
      s: 7.5
    }
  },
  "400": {
    adult_average: {
      ca: 16,
      cl: 32,
      cp: 504,
      de: 13.3,
      k: 20,
      lys: 21.7,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    adult_high: {
      ca: 16,
      cl: 32,
      cp: 576,
      de: 14.5,
      k: 20,
      lys: 24.8,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    adult_minimum: {
      ca: 16,
      cl: 32,
      cp: 432,
      de: 12.1,
      k: 20,
      lys: 18.6,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    growing_12m: {
      ca: 30.1,
      cl: 21.2,
      cp: 677,
      de: 15,
      k: 13.9,
      lys: 29.1,
      mg: 4.3,
      na: 5.5,
      p: 16.7,
      s: 9.6
    },
    growing_18m: {
      ca: 29.6,
      cl: 25.6,
      cp: 639,
      de: 15.4,
      k: 16.2,
      lys: 27.5,
      mg: 4.9,
      na: 6.4,
      p: 16.5,
      s: 11.6
    },
    growing_18m_light: {
      ca: 29.6,
      cl: 29.7,
      cp: 682,
      de: 17.7,
      k: 18.4,
      lys: 29.3,
      mg: 9.3,
      na: 8.8,
      p: 16.5,
      s: 11.6
    },
    growing_18m_moderate: {
      ca: 29.6,
      cl: 33.8,
      cp: 725,
      de: 20,
      k: 20.5,
      lys: 31.2,
      mg: 9.3,
      na: 11.2,
      p: 16.5,
      s: 11.6
    },
    growing_24m: {
      ca: 29.3,
      cl: 28.3,
      cp: 616,
      de: 15,
      k: 17.6,
      lys: 26.5,
      mg: 5.3,
      na: 7,
      p: 16.3,
      s: 12.9
    },
    growing_24m_heavy: {
      ca: 29.3,
      cl: 46.5,
      cp: 775,
      de: 22.3,
      k: 27.2,
      lys: 33.3,
      mg: 10.3,
      na: 17.7,
      p: 16.3,
      s: 12.9
    },
    growing_24m_light: {
      ca: 29.3,
      cl: 32.9,
      cp: 663,
      de: 17.4,
      k: 20,
      lys: 28.5,
      mg: 10.3,
      na: 9.7,
      p: 16.3,
      s: 12.9
    },
    growing_24m_moderate: {
      ca: 29.3,
      cl: 37.4,
      cp: 710,
      de: 19.9,
      k: 22.4,
      lys: 30.6,
      mg: 10.3,
      na: 12.3,
      p: 16.3,
      s: 12.9
    },
    growing_24m_very_heavy: {
      ca: 29.3,
      cl: 64.7,
      cp: 873,
      de: 26,
      k: 36.8,
      lys: 37.5,
      mg: 10.3,
      na: 28.3,
      p: 16.3,
      s: 12.9
    },
    growing_4m: {
      ca: 31.3,
      cl: 12.5,
      cp: 535,
      de: 10.6,
      k: 8.8,
      lys: 23,
      mg: 2.9,
      na: 3.4,
      p: 17.4,
      s: 5.1
    },
    growing_6m: {
      ca: 30.9,
      cl: 16.1,
      cp: 541,
      de: 12.4,
      k: 10.4,
      lys: 23.3,
      mg: 3.3,
      na: 4,
      p: 17.2,
      s: 6.5
    },
    lactating_1m: {
      ca: 47.3,
      cl: 36.4,
      cp: 1228,
      de: 25.4,
      k: 38.3,
      lys: 67.8,
      mg: 8.9,
      na: 10.2,
      p: 30.6,
      s: 15
    },
    lactating_2m: {
      ca: 47.1,
      cl: 36.4,
      cp: 1224,
      de: 25.3,
      k: 38.1,
      lys: 67.5,
      mg: 8.9,
      na: 10.2,
      p: 30.5,
      s: 15
    },
    lactating_3m: {
      ca: 44.7,
      cl: 36.4,
      cp: 1174,
      de: 24.5,
      k: 36.7,
      lys: 64.2,
      mg: 8.7,
      na: 10,
      p: 28.8,
      s: 15
    },
    lactating_4m: {
      ca: 33.3,
      cl: 36.4,
      cp: 1118,
      de: 23.6,
      k: 28.7,
      lys: 60.5,
      mg: 8.4,
      na: 9.5,
      p: 20.9,
      s: 15
    },
    lactating_5m: {
      ca: 31.6,
      cl: 36.4,
      cp: 1064,
      de: 22.7,
      k: 27.8,
      lys: 57,
      mg: 8.2,
      na: 9.4,
      p: 19.7,
      s: 15
    },
    lactating_6m: {
      ca: 30,
      cl: 36.4,
      cp: 1012,
      de: 21.8,
      k: 27,
      lys: 53.5,
      mg: 7,
      na: 9.2,
      p: 18.6,
      s: 15
    },
    pregnant_10m: {
      ca: 28.8,
      cl: 32.8,
      cp: 673,
      de: 16.2,
      k: 20.7,
      lys: 28.9,
      mg: 6.1,
      na: 8.8,
      p: 21,
      s: 12
    },
    pregnant_11m: {
      ca: 28.8,
      cl: 32.8,
      cp: 714,
      de: 17.1,
      k: 20.7,
      lys: 30.7,
      mg: 6.1,
      na: 8.8,
      p: 21,
      s: 12
    },
    pregnant_1m: {
      ca: 16,
      cl: 32,
      cp: 504,
      de: 13.3,
      k: 20,
      lys: 21.7,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_2m: {
      ca: 16,
      cl: 32,
      cp: 504,
      de: 13.3,
      k: 20,
      lys: 21.7,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_3m: {
      ca: 16,
      cl: 32,
      cp: 504,
      de: 13.3,
      k: 20,
      lys: 21.7,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_4m: {
      ca: 16,
      cl: 32,
      cp: 504,
      de: 13.3,
      k: 20,
      lys: 21.7,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_5m: {
      ca: 16,
      cl: 32,
      cp: 548,
      de: 13.7,
      k: 20,
      lys: 23.6,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_6m: {
      ca: 16,
      cl: 32,
      cp: 563,
      de: 13.9,
      k: 20,
      lys: 24.2,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    pregnant_7m: {
      ca: 22.4,
      cl: 32,
      cp: 583,
      de: 14.3,
      k: 20,
      lys: 25.1,
      mg: 6.1,
      na: 8,
      p: 16,
      s: 12
    },
    pregnant_8m: {
      ca: 22.4,
      cl: 32,
      cp: 607,
      de: 14.8,
      k: 20,
      lys: 26.1,
      mg: 6.1,
      na: 8,
      p: 16,
      s: 12
    },
    pregnant_9m: {
      ca: 28.8,
      cl: 32.8,
      cp: 637,
      de: 15.4,
      k: 20.7,
      lys: 27.4,
      mg: 6.1,
      na: 8.8,
      p: 21,
      s: 12
    },
    stallions_breeding: {
      ca: 24,
      cl: 37.3,
      cp: 631,
      de: 17.4,
      k: 22.8,
      lys: 27.1,
      mg: 7.6,
      na: 11.1,
      p: 14.4,
      s: 12
    },
    stallions_nonbreeding: {
      ca: 16,
      cl: 32,
      cp: 576,
      de: 14.5,
      k: 20,
      lys: 24.8,
      mg: 6,
      na: 8,
      p: 11.2,
      s: 12
    },
    working_heavy: {
      ca: 32,
      cl: 53.2,
      cp: 689,
      de: 21.3,
      k: 31.2,
      lys: 29.6,
      mg: 12,
      na: 20.4,
      p: 23.2,
      s: 15
    },
    working_light: {
      ca: 24,
      cl: 37.3,
      cp: 559,
      de: 16,
      k: 22.8,
      lys: 24.1,
      mg: 7.6,
      na: 11.1,
      p: 14.4,
      s: 12
    },
    working_moderate: {
      ca: 28,
      cl: 42.6,
      cp: 614,
      de: 18.6,
      k: 25.6,
      lys: 26.4,
      mg: 9.2,
      na: 14.2,
      p: 16.8,
      s: 13.5
    },
    working_very_heavy: {
      ca: 32,
      cl: 74.4,
      cp: 804,
      de: 27.6,
      k: 42.4,
      lys: 34.6,
      mg: 12,
      na: 32.8,
      p: 23.2,
      s: 15
    }
  },
  "500": {
    adult_average: {
      ca: 20,
      cl: 40,
      cp: 630,
      de: 16.7,
      k: 25,
      lys: 27.1,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    adult_high: {
      ca: 20,
      cl: 40,
      cp: 720,
      de: 18.2,
      k: 25,
      lys: 31,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    adult_minimum: {
      ca: 20,
      cl: 40,
      cp: 540,
      de: 15.2,
      k: 25,
      lys: 23.2,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    growing_12m: {
      ca: 37.7,
      cl: 26.5,
      cp: 846,
      de: 18.8,
      k: 17.4,
      lys: 36.4,
      mg: 5.4,
      na: 6.9,
      p: 20.9,
      s: 12
    },
    growing_18m: {
      ca: 37,
      cl: 32,
      cp: 799,
      de: 19.2,
      k: 20.2,
      lys: 34.4,
      mg: 6.2,
      na: 8,
      p: 20.6,
      s: 14.5
    },
    growing_18m_light: {
      ca: 37,
      cl: 37.1,
      cp: 853,
      de: 22.1,
      k: 22.9,
      lys: 36.7,
      mg: 11.6,
      na: 11,
      p: 20.6,
      s: 14.5
    },
    growing_18m_moderate: {
      ca: 37,
      cl: 42.2,
      cp: 906,
      de: 25,
      k: 25.7,
      lys: 39,
      mg: 11.6,
      na: 14,
      p: 20.6,
      s: 14.5
    },
    growing_24m: {
      ca: 36.7,
      cl: 35.4,
      cp: 770,
      de: 18.7,
      k: 22,
      lys: 33.1,
      mg: 6.7,
      na: 8.8,
      p: 20.4,
      s: 16.1
    },
    growing_24m_heavy: {
      ca: 36.7,
      cl: 58.2,
      cp: 969,
      de: 27.9,
      k: 34,
      lys: 41.7,
      mg: 12.9,
      na: 22.1,
      p: 20.4,
      s: 16.1
    },
    growing_24m_light: {
      ca: 36.7,
      cl: 41.1,
      cp: 829,
      de: 21.8,
      k: 25,
      lys: 35.7,
      mg: 12.9,
      na: 12.1,
      p: 20.4,
      s: 16.1
    },
    growing_24m_moderate: {
      ca: 36.7,
      cl: 46.8,
      cp: 888,
      de: 24.8,
      k: 28,
      lys: 38.2,
      mg: 12.9,
      na: 15.4,
      p: 20.4,
      s: 16.1
    },
    growing_24m_very_heavy: {
      ca: 36.7,
      cl: 80.9,
      cp: 1091,
      de: 32.5,
      k: 46,
      lys: 46.9,
      mg: 12.9,
      na: 35.4,
      p: 20.4,
      s: 16.1
    },
    growing_4m: {
      ca: 39.1,
      cl: 15.7,
      cp: 669,
      de: 13.3,
      k: 10.9,
      lys: 28.8,
      mg: 3.6,
      na: 4.2,
      p: 21.7,
      s: 6.3
    },
    growing_6m: {
      ca: 38.6,
      cl: 20.1,
      cp: 676,
      de: 15.5,
      k: 13,
      lys: 29.1,
      mg: 4.1,
      na: 5,
      p: 21.5,
      s: 8.1
    },
    lactating_1m: {
      ca: 59.1,
      cl: 45.5,
      cp: 1535,
      de: 31.7,
      k: 47.8,
      lys: 84.8,
      mg: 11.2,
      na: 12.8,
      p: 38.3,
      s: 18.8
    },
    lactating_2m: {
      ca: 58.9,
      cl: 45.5,
      cp: 1530,
      de: 31.7,
      k: 47.7,
      lys: 84.4,
      mg: 11.1,
      na: 12.8,
      p: 38.1,
      s: 18.8
    },
    lactating_3m: {
      ca: 55.9,
      cl: 45.5,
      cp: 1468,
      de: 30.6,
      k: 45.9,
      lys: 80.3,
      mg: 10.9,
      na: 12.5,
      p: 36,
      s: 18.8
    },
    lactating_4m: {
      ca: 41.7,
      cl: 45.5,
      cp: 1398,
      de: 29.4,
      k: 35.8,
      lys: 75.7,
      mg: 10.5,
      na: 11.9,
      p: 26.2,
      s: 18.8
    },
    lactating_5m: {
      ca: 39.5,
      cl: 45.5,
      cp: 1330,
      de: 28.3,
      k: 34.8,
      lys: 71.2,
      mg: 10.2,
      na: 11.7,
      p: 24.7,
      s: 18.8
    },
    lactating_6m: {
      ca: 37.4,
      cl: 45.5,
      cp: 1265,
      de: 27.2,
      k: 33.7,
      lys: 66.9,
      mg: 8.7,
      na: 11.5,
      p: 23.2,
      s: 18.8
    },
    pregnant_10m: {
      ca: 36,
      cl: 41,
      cp: 841,
      de: 20.2,
      k: 25.9,
      lys: 36.2,
      mg: 7.7,
      na: 11,
      p: 26.3,
      s: 15
    },
    pregnant_11m: {
      ca: 36,
      cl: 41,
      cp: 893,
      de: 21.4,
      k: 25.9,
      lys: 38.4,
      mg: 7.7,
      na: 11,
      p: 26.3,
      s: 15
    },
    pregnant_1m: {
      ca: 20,
      cl: 40,
      cp: 630,
      de: 16.7,
      k: 25,
      lys: 27.1,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_2m: {
      ca: 20,
      cl: 40,
      cp: 630,
      de: 16.7,
      k: 25,
      lys: 27.1,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_3m: {
      ca: 20,
      cl: 40,
      cp: 630,
      de: 16.7,
      k: 25,
      lys: 27.1,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_4m: {
      ca: 20,
      cl: 40,
      cp: 630,
      de: 16.7,
      k: 25,
      lys: 27.1,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_5m: {
      ca: 20,
      cl: 40,
      cp: 685,
      de: 17.1,
      k: 25,
      lys: 29.5,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_6m: {
      ca: 20,
      cl: 40,
      cp: 704,
      de: 17.4,
      k: 25,
      lys: 30.3,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    pregnant_7m: {
      ca: 28,
      cl: 40,
      cp: 729,
      de: 17.9,
      k: 25,
      lys: 31.3,
      mg: 7.6,
      na: 10,
      p: 20,
      s: 15
    },
    pregnant_8m: {
      ca: 28,
      cl: 40,
      cp: 759,
      de: 18.5,
      k: 25,
      lys: 32.7,
      mg: 7.6,
      na: 10,
      p: 20,
      s: 15
    },
    pregnant_9m: {
      ca: 36,
      cl: 41,
      cp: 797,
      de: 19.2,
      k: 25.9,
      lys: 34.3,
      mg: 7.7,
      na: 11,
      p: 26.3,
      s: 15
    },
    stallions_breeding: {
      ca: 30,
      cl: 46.6,
      cp: 789,
      de: 21.8,
      k: 28.5,
      lys: 33.9,
      mg: 9.5,
      na: 13.9,
      p: 18,
      s: 15
    },
    stallions_nonbreeding: {
      ca: 20,
      cl: 40,
      cp: 720,
      de: 18.2,
      k: 25,
      lys: 31,
      mg: 7.5,
      na: 10,
      p: 14,
      s: 15
    },
    working_heavy: {
      ca: 40,
      cl: 66.5,
      cp: 862,
      de: 26.6,
      k: 39,
      lys: 37.1,
      mg: 15,
      na: 25.5,
      p: 29,
      s: 18.8
    },
    working_light: {
      ca: 30,
      cl: 46.6,
      cp: 699,
      de: 20,
      k: 28.5,
      lys: 30.1,
      mg: 9.5,
      na: 13.9,
      p: 18,
      s: 15
    },
    working_moderate: {
      ca: 35,
      cl: 53.3,
      cp: 768,
      de: 23.3,
      k: 32,
      lys: 33,
      mg: 11.5,
      na: 17.8,
      p: 21,
      s: 16.9
    },
    working_very_heavy: {
      ca: 40,
      cl: 93,
      cp: 1004,
      de: 34.5,
      k: 53,
      lys: 43.2,
      mg: 15,
      na: 41,
      p: 29,
      s: 18.8
    }
  },
  "600": {
    adult_average: {
      ca: 24,
      cl: 48,
      cp: 756,
      de: 20,
      k: 30,
      lys: 32.5,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    adult_high: {
      ca: 24,
      cl: 48,
      cp: 864,
      de: 21.8,
      k: 30,
      lys: 37.2,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    adult_minimum: {
      ca: 24,
      cl: 48,
      cp: 648,
      de: 18.2,
      k: 30,
      lys: 27.8,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    growing_12m: {
      ca: 45.2,
      cl: 31.8,
      cp: 1015,
      de: 22.6,
      k: 20.9,
      lys: 43.7,
      mg: 6.5,
      na: 8.3,
      p: 25.1,
      s: 14.4
    },
    growing_18m: {
      ca: 44.4,
      cl: 38.4,
      cp: 959,
      de: 23,
      k: 24.2,
      lys: 41.3,
      mg: 7.4,
      na: 9.6,
      p: 24.7,
      s: 17.4
    },
    growing_18m_light: {
      ca: 44.4,
      cl: 44.5,
      cp: 1024,
      de: 26.5,
      k: 27.5,
      lys: 44,
      mg: 13.9,
      na: 13.2,
      p: 24.7,
      s: 17.4
    },
    growing_18m_moderate: {
      ca: 44.4,
      cl: 50.6,
      cp: 1087,
      de: 30,
      k: 30.8,
      lys: 46.8,
      mg: 13.9,
      na: 16.8,
      p: 24.7,
      s: 17.4
    },
    growing_24m: {
      ca: 44,
      cl: 42.5,
      cp: 924,
      de: 22.4,
      k: 26.4,
      lys: 39.7,
      mg: 8,
      na: 10.6,
      p: 24.5,
      s: 19.3
    },
    growing_24m_heavy: {
      ca: 44,
      cl: 69.8,
      cp: 1163,
      de: 33.5,
      k: 40.8,
      lys: 50,
      mg: 15.5,
      na: 26.5,
      p: 24.5,
      s: 19.3
    },
    growing_24m_light: {
      ca: 44,
      cl: 49.3,
      cp: 995,
      de: 26.2,
      k: 30,
      lys: 42.8,
      mg: 15.5,
      na: 14.5,
      p: 24.5,
      s: 19.3
    },
    growing_24m_moderate: {
      ca: 44,
      cl: 56.2,
      cp: 1066,
      de: 29.8,
      k: 33.6,
      lys: 45.8,
      mg: 15.5,
      na: 18.5,
      p: 24.5,
      s: 19.3
    },
    growing_24m_very_heavy: {
      ca: 44,
      cl: 97.1,
      cp: 1309,
      de: 39,
      k: 55.2,
      lys: 56.3,
      mg: 15.5,
      na: 42.5,
      p: 24.5,
      s: 19.3
    },
    growing_4m: {
      ca: 46.9,
      cl: 18.8,
      cp: 803,
      de: 16,
      k: 13.1,
      lys: 34.6,
      mg: 4.3,
      na: 5,
      p: 26,
      s: 7.6
    },
    growing_6m: {
      ca: 46.3,
      cl: 24.1,
      cp: 811,
      de: 18.6,
      k: 15.6,
      lys: 34.9,
      mg: 4.9,
      na: 6,
      p: 25.8,
      s: 9.7
    },
    lactating_1m: {
      ca: 70.9,
      cl: 54.6,
      cp: 1842,
      de: 38,
      k: 57.4,
      lys: 101.8,
      mg: 13.4,
      na: 15.4,
      p: 46,
      s: 22.6
    },
    lactating_2m: {
      ca: 70.7,
      cl: 54.6,
      cp: 1836,
      de: 38,
      k: 57.2,
      lys: 101.3,
      mg: 13.3,
      na: 15.4,
      p: 45.7,
      s: 22.6
    },
    lactating_3m: {
      ca: 67.1,
      cl: 54.6,
      cp: 1762,
      de: 36.7,
      k: 55.1,
      lys: 96.4,
      mg: 13.1,
      na: 15,
      p: 43.2,
      s: 22.6
    },
    lactating_4m: {
      ca: 50,
      cl: 54.6,
      cp: 1678,
      de: 35.3,
      k: 43,
      lys: 90.8,
      mg: 12.6,
      na: 14.3,
      p: 31.4,
      s: 22.6
    },
    lactating_5m: {
      ca: 47.4,
      cl: 54.6,
      cp: 1596,
      de: 34,
      k: 41.8,
      lys: 85.4,
      mg: 12.2,
      na: 14,
      p: 29.6,
      s: 22.6
    },
    lactating_6m: {
      ca: 44.9,
      cl: 54.6,
      cp: 1518,
      de: 32.6,
      k: 40.4,
      lys: 80.3,
      mg: 10.4,
      na: 13.8,
      p: 27.8,
      s: 22.6
    },
    pregnant_10m: {
      ca: 43.2,
      cl: 49.2,
      cp: 1009,
      de: 24.2,
      k: 31.1,
      lys: 43.4,
      mg: 9.2,
      na: 13.2,
      p: 31.6,
      s: 18
    },
    pregnant_11m: {
      ca: 43.2,
      cl: 49.2,
      cp: 1072,
      de: 25.7,
      k: 31.1,
      lys: 46.1,
      mg: 9.2,
      na: 13.2,
      p: 31.6,
      s: 18
    },
    pregnant_1m: {
      ca: 24,
      cl: 48,
      cp: 756,
      de: 20,
      k: 30,
      lys: 32.5,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_2m: {
      ca: 24,
      cl: 48,
      cp: 756,
      de: 20,
      k: 30,
      lys: 32.5,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_3m: {
      ca: 24,
      cl: 48,
      cp: 756,
      de: 20,
      k: 30,
      lys: 32.5,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_4m: {
      ca: 24,
      cl: 48,
      cp: 756,
      de: 20,
      k: 30,
      lys: 32.5,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_5m: {
      ca: 24,
      cl: 48,
      cp: 822,
      de: 20.5,
      k: 30,
      lys: 35.4,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_6m: {
      ca: 24,
      cl: 48,
      cp: 845,
      de: 20.9,
      k: 30,
      lys: 36.4,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    pregnant_7m: {
      ca: 33.6,
      cl: 48,
      cp: 875,
      de: 21.5,
      k: 30,
      lys: 37.6,
      mg: 9.1,
      na: 12,
      p: 24,
      s: 18
    },
    pregnant_8m: {
      ca: 33.6,
      cl: 48,
      cp: 911,
      de: 22.2,
      k: 30,
      lys: 39.2,
      mg: 9.1,
      na: 12,
      p: 24,
      s: 18
    },
    pregnant_9m: {
      ca: 43.2,
      cl: 49.2,
      cp: 956,
      de: 23,
      k: 31.1,
      lys: 41.2,
      mg: 9.2,
      na: 13.2,
      p: 31.6,
      s: 18
    },
    stallions_breeding: {
      ca: 36,
      cl: 55.9,
      cp: 947,
      de: 26.2,
      k: 34.2,
      lys: 40.7,
      mg: 11.4,
      na: 16.7,
      p: 21.6,
      s: 18
    },
    stallions_nonbreeding: {
      ca: 24,
      cl: 48,
      cp: 864,
      de: 21.8,
      k: 30,
      lys: 37.2,
      mg: 9,
      na: 12,
      p: 16.8,
      s: 18
    },
    working_heavy: {
      ca: 48,
      cl: 79.8,
      cp: 1034,
      de: 31.9,
      k: 46.8,
      lys: 44.5,
      mg: 18,
      na: 30.6,
      p: 34.8,
      s: 22.6
    },
    working_light: {
      ca: 36,
      cl: 55.9,
      cp: 839,
      de: 24,
      k: 34.2,
      lys: 36.1,
      mg: 11.4,
      na: 16.7,
      p: 21.6,
      s: 18
    },
    working_moderate: {
      ca: 42,
      cl: 64,
      cp: 922,
      de: 28,
      k: 38.4,
      lys: 39.6,
      mg: 13.8,
      na: 21.4,
      p: 25.2,
      s: 20.3
    },
    working_very_heavy: {
      ca: 48,
      cl: 111.6,
      cp: 1205,
      de: 41.4,
      k: 63.6,
      lys: 51.8,
      mg: 18,
      na: 49.2,
      p: 34.8,
      s: 22.6
    }
  },
  "700": {
    adult_average: {
      ca: 28,
      cl: 56,
      cp: 882,
      de: 23.4,
      k: 35,
      lys: 37.9,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    adult_high: {
      ca: 28,
      cl: 56,
      cp: 1008,
      de: 25.5,
      k: 35,
      lys: 43.4,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    adult_minimum: {
      ca: 28,
      cl: 56,
      cp: 756,
      de: 21.3,
      k: 35,
      lys: 32.5,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    growing_12m: {
      ca: 52.7,
      cl: 37.1,
      cp: 1185,
      de: 26.3,
      k: 24.3,
      lys: 51,
      mg: 7.5,
      na: 9.6,
      p: 29.2,
      s: 16.8
    },
    growing_18m: {
      ca: 51.8,
      cl: 44.8,
      cp: 1118,
      de: 26.8,
      k: 28.4,
      lys: 48.1,
      mg: 8.6,
      na: 11.2,
      p: 28.9,
      s: 20.3
    },
    growing_18m_light: {
      ca: 51.8,
      cl: 51.9,
      cp: 1194,
      de: 30.9,
      k: 32.2,
      lys: 51.3,
      mg: 16.3,
      na: 15.4,
      p: 28.9,
      s: 20.3
    },
    growing_18m_moderate: {
      ca: 51.8,
      cl: 59.2,
      cp: 1269,
      de: 35,
      k: 35.9,
      lys: 54.6,
      mg: 16.3,
      na: 19.6,
      p: 28.9,
      s: 20.3
    },
    growing_24m: {
      ca: 51.3,
      cl: 49.5,
      cp: 1078,
      de: 26.2,
      k: 30.8,
      lys: 46.4,
      mg: 9.3,
      na: 12.3,
      p: 28.5,
      s: 22.6
    },
    growing_24m_heavy: {
      ca: 51.3,
      cl: 81.4,
      cp: 1356,
      de: 39,
      k: 47.6,
      lys: 58.3,
      mg: 18,
      na: 31,
      p: 28.5,
      s: 22.6
    },
    growing_24m_light: {
      ca: 51.3,
      cl: 57.6,
      cp: 1160,
      de: 30.5,
      k: 35,
      lys: 49.9,
      mg: 18,
      na: 16.9,
      p: 28.5,
      s: 22.6
    },
    growing_24m_moderate: {
      ca: 51.3,
      cl: 65.5,
      cp: 1243,
      de: 34.8,
      k: 39.2,
      lys: 53.6,
      mg: 18,
      na: 21.5,
      p: 28.5,
      s: 22.6
    },
    growing_24m_very_heavy: {
      ca: 51.3,
      cl: 113.2,
      cp: 1528,
      de: 45.5,
      k: 64.4,
      lys: 65.6,
      mg: 18,
      na: 49.5,
      p: 28.5,
      s: 22.6
    },
    growing_4m: {
      ca: 54.8,
      cl: 21.9,
      cp: 936,
      de: 18.6,
      k: 15.4,
      lys: 40.3,
      mg: 5.1,
      na: 6,
      p: 30.5,
      s: 8.9
    },
    growing_6m: {
      ca: 54.1,
      cl: 28.2,
      cp: 947,
      de: 21.7,
      k: 18.2,
      lys: 40.8,
      mg: 5.8,
      na: 7,
      p: 30.1,
      s: 11.4
    },
    lactating_1m: {
      ca: 82.8,
      cl: 63.7,
      cp: 2149,
      de: 44.4,
      k: 67,
      lys: 118.7,
      mg: 15.6,
      na: 17.9,
      p: 53.6,
      s: 26.3
    },
    lactating_2m: {
      ca: 82.4,
      cl: 63.7,
      cp: 2142,
      de: 44.3,
      k: 66.7,
      lys: 118.1,
      mg: 15.6,
      na: 17.9,
      p: 53.4,
      s: 26.3
    },
    lactating_3m: {
      ca: 78.2,
      cl: 63.7,
      cp: 2055,
      de: 42.9,
      k: 64.2,
      lys: 112.4,
      mg: 15.2,
      na: 17.5,
      p: 50.4,
      s: 26.3
    },
    lactating_4m: {
      ca: 58.3,
      cl: 63.7,
      cp: 1957,
      de: 41.3,
      k: 50.2,
      lys: 105.9,
      mg: 14.7,
      na: 16.6,
      p: 36.6,
      s: 26.3
    },
    lactating_5m: {
      ca: 55.3,
      cl: 63.7,
      cp: 1862,
      de: 39.7,
      k: 48.7,
      lys: 99.8,
      mg: 14.4,
      na: 16.5,
      p: 34.5,
      s: 26.3
    },
    lactating_6m: {
      ca: 52.5,
      cl: 63.7,
      cp: 1771,
      de: 38.2,
      k: 47.3,
      lys: 93.6,
      mg: 12.3,
      na: 16.1,
      p: 32.6,
      s: 26.3
    },
    pregnant_10m: {
      ca: 50.4,
      cl: 57.4,
      cp: 1177,
      de: 28.3,
      k: 36.2,
      lys: 50.6,
      mg: 10.7,
      na: 15.4,
      p: 36.8,
      s: 21
    },
    pregnant_11m: {
      ca: 50.4,
      cl: 57.4,
      cp: 1250,
      de: 30,
      k: 36.2,
      lys: 53.8,
      mg: 10.7,
      na: 15.4,
      p: 36.8,
      s: 21
    },
    pregnant_1m: {
      ca: 28,
      cl: 56,
      cp: 882,
      de: 23.4,
      k: 35,
      lys: 37.9,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_2m: {
      ca: 28,
      cl: 56,
      cp: 882,
      de: 23.4,
      k: 35,
      lys: 37.9,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_3m: {
      ca: 28,
      cl: 56,
      cp: 882,
      de: 23.4,
      k: 35,
      lys: 37.9,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_4m: {
      ca: 28,
      cl: 56,
      cp: 882,
      de: 23.4,
      k: 35,
      lys: 37.9,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_5m: {
      ca: 28,
      cl: 56,
      cp: 959,
      de: 23.9,
      k: 35,
      lys: 41.3,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_6m: {
      ca: 28,
      cl: 56,
      cp: 985,
      de: 24.4,
      k: 35,
      lys: 42.4,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    pregnant_7m: {
      ca: 39.2,
      cl: 56,
      cp: 1021,
      de: 25.1,
      k: 35,
      lys: 43.9,
      mg: 10.7,
      na: 14,
      p: 28,
      s: 21
    },
    pregnant_8m: {
      ca: 39.2,
      cl: 56,
      cp: 1062,
      de: 25.9,
      k: 35,
      lys: 45.7,
      mg: 10.7,
      na: 14,
      p: 28,
      s: 21
    },
    pregnant_9m: {
      ca: 50.4,
      cl: 57.4,
      cp: 1115,
      de: 26.9,
      k: 36.2,
      lys: 48,
      mg: 10.7,
      na: 15.4,
      p: 36.8,
      s: 21
    },
    stallions_breeding: {
      ca: 42,
      cl: 65.2,
      cp: 1104,
      de: 30.5,
      k: 39.9,
      lys: 47.5,
      mg: 13.3,
      na: 19.5,
      p: 25.2,
      s: 21
    },
    stallions_nonbreeding: {
      ca: 28,
      cl: 56,
      cp: 1008,
      de: 25.5,
      k: 35,
      lys: 43.4,
      mg: 10.5,
      na: 14,
      p: 19.6,
      s: 21
    },
    working_heavy: {
      ca: 56,
      cl: 93.1,
      cp: 1207,
      de: 37.2,
      k: 54.6,
      lys: 51.9,
      mg: 21,
      na: 35.7,
      p: 40.6,
      s: 26.3
    },
    working_light: {
      ca: 42,
      cl: 65.2,
      cp: 979,
      de: 28,
      k: 39.9,
      lys: 42.1,
      mg: 13.3,
      na: 19.5,
      p: 25.2,
      s: 21
    },
    working_moderate: {
      ca: 49,
      cl: 74.6,
      cp: 1075,
      de: 32.6,
      k: 44.8,
      lys: 46.2,
      mg: 16.1,
      na: 24.9,
      p: 29.4,
      s: 23.7
    },
    working_very_heavy: {
      ca: 56,
      cl: 130.2,
      cp: 1406,
      de: 48.3,
      k: 74.2,
      lys: 60.5,
      mg: 21,
      na: 57.4,
      p: 40.6,
      s: 26.3
    }
  },
  "800": {
    adult_average: {
      ca: 32,
      cl: 64,
      cp: 1008,
      de: 26.7,
      k: 40,
      lys: 43.4,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    adult_high: {
      ca: 32,
      cl: 64,
      cp: 1152,
      de: 29.1,
      k: 40,
      lys: 49.6,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    adult_minimum: {
      ca: 32,
      cl: 64,
      cp: 864,
      de: 24.3,
      k: 40,
      lys: 37.1,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    growing_12m: {
      ca: 60.3,
      cl: 42.4,
      cp: 1354,
      de: 30.1,
      k: 27.8,
      lys: 58.2,
      mg: 8.6,
      na: 11,
      p: 33.4,
      s: 19.2
    },
    growing_18m: {
      ca: 59.2,
      cl: 51.2,
      cp: 1278,
      de: 30.7,
      k: 32.3,
      lys: 55,
      mg: 9.9,
      na: 12.8,
      p: 33,
      s: 23.2
    },
    growing_18m_light: {
      ca: 59.2,
      cl: 59.4,
      cp: 1365,
      de: 35.4,
      k: 36.6,
      lys: 58.7,
      mg: 18.6,
      na: 17.6,
      p: 33,
      s: 23.2
    },
    growing_18m_moderate: {
      ca: 59.2,
      cl: 67.5,
      cp: 1450,
      de: 40,
      k: 41.1,
      lys: 62.4,
      mg: 18.6,
      na: 22.4,
      p: 33,
      s: 23.2
    },
    growing_24m: {
      ca: 58.7,
      cl: 56.6,
      cp: 1232,
      de: 29.9,
      k: 35.2,
      lys: 53,
      mg: 10.7,
      na: 14.1,
      p: 32.6,
      s: 25.8
    },
    growing_24m_heavy: {
      ca: 58.7,
      cl: 93,
      cp: 1550,
      de: 44.6,
      k: 54.4,
      lys: 66.7,
      mg: 20.6,
      na: 35.4,
      p: 32.6,
      s: 25.8
    },
    growing_24m_light: {
      ca: 58.7,
      cl: 65.8,
      cp: 1326,
      de: 34.9,
      k: 40,
      lys: 57.1,
      mg: 20.6,
      na: 19.4,
      p: 32.6,
      s: 25.8
    },
    growing_24m_moderate: {
      ca: 58.7,
      cl: 74.9,
      cp: 1421,
      de: 39.7,
      k: 44.8,
      lys: 61.1,
      mg: 20.6,
      na: 24.6,
      p: 32.6,
      s: 25.8
    },
    growing_24m_very_heavy: {
      ca: 58.7,
      cl: 129.4,
      cp: 1746,
      de: 52,
      k: 73.6,
      lys: 75,
      mg: 20.6,
      na: 56.6,
      p: 32.6,
      s: 25.8
    },
    growing_4m: {
      ca: 62.6,
      cl: 25.1,
      cp: 1070,
      de: 21.3,
      k: 17.4,
      lys: 46.1,
      mg: 5.8,
      na: 6.7,
      p: 34.7,
      s: 10.1
    },
    growing_6m: {
      ca: 61.8,
      cl: 32.2,
      cp: 1082,
      de: 24.8,
      k: 20.8,
      lys: 46.6,
      mg: 6.6,
      na: 8,
      p: 34.4,
      s: 13
    },
    lactating_1m: {
      ca: 94.6,
      cl: 72.8,
      cp: 2456,
      de: 50.7,
      k: 76.5,
      lys: 135.7,
      mg: 17.9,
      na: 20.5,
      p: 61.3,
      s: 30.1
    },
    lactating_2m: {
      ca: 94.2,
      cl: 72.8,
      cp: 2448,
      de: 50.7,
      k: 76.3,
      lys: 135,
      mg: 17.8,
      na: 20.5,
      p: 61,
      s: 30.1
    },
    lactating_3m: {
      ca: 89.4,
      cl: 72.8,
      cp: 2349,
      de: 49,
      k: 73.4,
      lys: 128.5,
      mg: 17.4,
      na: 20,
      p: 57.6,
      s: 30.1
    },
    lactating_4m: {
      ca: 66.7,
      cl: 72.8,
      cp: 2237,
      de: 47,
      k: 57.3,
      lys: 121.1,
      mg: 16.8,
      na: 19,
      p: 41.9,
      s: 30.1
    },
    lactating_5m: {
      ca: 63.2,
      cl: 72.8,
      cp: 2128,
      de: 45.3,
      k: 55.7,
      lys: 113.9,
      mg: 16.3,
      na: 18.7,
      p: 39.5,
      s: 30.1
    },
    lactating_6m: {
      ca: 59.8,
      cl: 72.8,
      cp: 2024,
      de: 43.5,
      k: 53.9,
      lys: 107,
      mg: 13.9,
      na: 18.4,
      p: 37.1,
      s: 30.1
    },
    pregnant_10m: {
      ca: 57.6,
      cl: 65.6,
      cp: 1346,
      de: 32.3,
      k: 41.4,
      lys: 57.9,
      mg: 12.3,
      na: 17.6,
      p: 42.1,
      s: 24
    },
    pregnant_11m: {
      ca: 57.6,
      cl: 65.6,
      cp: 1429,
      de: 34.2,
      k: 41.4,
      lys: 61.4,
      mg: 12.3,
      na: 17.6,
      p: 42.1,
      s: 24
    },
    pregnant_1m: {
      ca: 32,
      cl: 64,
      cp: 1008,
      de: 26.7,
      k: 40,
      lys: 43.4,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_2m: {
      ca: 32,
      cl: 64,
      cp: 1008,
      de: 26.7,
      k: 40,
      lys: 43.4,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_3m: {
      ca: 32,
      cl: 64,
      cp: 1008,
      de: 26.7,
      k: 40,
      lys: 43.4,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_4m: {
      ca: 32,
      cl: 64,
      cp: 1008,
      de: 26.7,
      k: 40,
      lys: 43.4,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_5m: {
      ca: 32,
      cl: 64,
      cp: 1096,
      de: 27.4,
      k: 40,
      lys: 47.2,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_6m: {
      ca: 32,
      cl: 64,
      cp: 1126,
      de: 27.8,
      k: 40,
      lys: 48.5,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    pregnant_7m: {
      ca: 44.8,
      cl: 64,
      cp: 1166,
      de: 28.6,
      k: 40,
      lys: 50.1,
      mg: 12.2,
      na: 16,
      p: 32,
      s: 24
    },
    pregnant_8m: {
      ca: 44.8,
      cl: 64,
      cp: 1214,
      de: 29.6,
      k: 40,
      lys: 52.3,
      mg: 12.2,
      na: 16,
      p: 32,
      s: 24
    },
    pregnant_9m: {
      ca: 57.6,
      cl: 65.6,
      cp: 1275,
      de: 30.7,
      k: 41.4,
      lys: 54.9,
      mg: 12.3,
      na: 17.6,
      p: 42.1,
      s: 24
    },
    stallions_breeding: {
      ca: 48,
      cl: 74.6,
      cp: 1262,
      de: 34.9,
      k: 45.6,
      lys: 54.2,
      mg: 15.2,
      na: 22.2,
      p: 28.8,
      s: 24
    },
    stallions_nonbreeding: {
      ca: 32,
      cl: 64,
      cp: 1152,
      de: 29.1,
      k: 40,
      lys: 49.6,
      mg: 12,
      na: 16,
      p: 22.4,
      s: 24
    },
    working_heavy: {
      ca: 64,
      cl: 106.4,
      cp: 1379,
      de: 42.6,
      k: 62.4,
      lys: 59.4,
      mg: 24,
      na: 40.8,
      p: 46.4,
      s: 30.1
    },
    working_light: {
      ca: 48,
      cl: 74.6,
      cp: 1118,
      de: 32,
      k: 45.6,
      lys: 48.2,
      mg: 15.2,
      na: 22.2,
      p: 28.8,
      s: 24
    },
    working_moderate: {
      ca: 56,
      cl: 85.3,
      cp: 1229,
      de: 37.3,
      k: 51.2,
      lys: 52.8,
      mg: 18.4,
      na: 28.5,
      p: 33.6,
      s: 27
    },
    working_very_heavy: {
      ca: 64,
      cl: 148.8,
      cp: 1606,
      de: 55.2,
      k: 84.8,
      lys: 69.1,
      mg: 24,
      na: 65.6,
      p: 46.4,
      s: 30.1
    }
  },
  "900": {
    adult_average: {
      ca: 36,
      cl: 72,
      cp: 1134,
      de: 30,
      k: 45,
      lys: 48.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    adult_high: {
      ca: 36,
      cl: 72,
      cp: 1296,
      de: 32.7,
      k: 45,
      lys: 55.7,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    adult_minimum: {
      ca: 36,
      cl: 72,
      cp: 972,
      de: 27.3,
      k: 45,
      lys: 41.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    lactating_1m: {
      ca: 106.4,
      cl: 81.9,
      cp: 2763,
      de: 54.4,
      k: 86.1,
      lys: 152.6,
      mg: 20.1,
      na: 23,
      p: 68.9,
      s: 33.8
    },
    lactating_2m: {
      ca: 106,
      cl: 81.9,
      cp: 2754,
      de: 54.3,
      k: 85.8,
      lys: 152,
      mg: 20.1,
      na: 23,
      p: 68.6,
      s: 33.8
    },
    lactating_3m: {
      ca: 100.6,
      cl: 81.9,
      cp: 2642,
      de: 52.4,
      k: 82.7,
      lys: 144.5,
      mg: 19.6,
      na: 22.6,
      p: 64.9,
      s: 33.8
    },
    lactating_4m: {
      ca: 75,
      cl: 81.9,
      cp: 2516,
      de: 50.3,
      k: 64.5,
      lys: 136.2,
      mg: 19,
      na: 21.4,
      p: 47.1,
      s: 33.8
    },
    lactating_5m: {
      ca: 71.1,
      cl: 81.9,
      cp: 2394,
      de: 48.3,
      k: 62.6,
      lys: 128.2,
      mg: 18.4,
      na: 21.1,
      p: 44.4,
      s: 33.8
    },
    lactating_6m: {
      ca: 67.4,
      cl: 81.9,
      cp: 2277,
      de: 46.3,
      k: 60.7,
      lys: 120.5,
      mg: 15.7,
      na: 20.7,
      p: 41.8,
      s: 33.8
    },
    pregnant_10m: {
      ca: 64.8,
      cl: 73.8,
      cp: 1514,
      de: 36.4,
      k: 46.5,
      lys: 65.1,
      mg: 13.8,
      na: 19.8,
      p: 47.3,
      s: 27
    },
    pregnant_11m: {
      ca: 64.8,
      cl: 73.8,
      cp: 1607,
      de: 38.5,
      k: 46.5,
      lys: 69.1,
      mg: 13.8,
      na: 19.8,
      p: 47.3,
      s: 27
    },
    pregnant_1m: {
      ca: 36,
      cl: 72,
      cp: 1134,
      de: 30,
      k: 45,
      lys: 48.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_2m: {
      ca: 36,
      cl: 72,
      cp: 1134,
      de: 30,
      k: 45,
      lys: 48.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_3m: {
      ca: 36,
      cl: 72,
      cp: 1134,
      de: 30,
      k: 45,
      lys: 48.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_4m: {
      ca: 36,
      cl: 72,
      cp: 1134,
      de: 30,
      k: 45,
      lys: 48.8,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_5m: {
      ca: 36,
      cl: 72,
      cp: 1233,
      de: 30.8,
      k: 45,
      lys: 53,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_6m: {
      ca: 36,
      cl: 72,
      cp: 1267,
      de: 31.4,
      k: 45,
      lys: 54.5,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    pregnant_7m: {
      ca: 50.4,
      cl: 72,
      cp: 1311,
      de: 32.2,
      k: 45,
      lys: 56.4,
      mg: 13.7,
      na: 18,
      p: 36,
      s: 27
    },
    pregnant_8m: {
      ca: 50.4,
      cl: 72,
      cp: 1367,
      de: 33.3,
      k: 45,
      lys: 58.8,
      mg: 13.7,
      na: 18,
      p: 36,
      s: 27
    },
    pregnant_9m: {
      ca: 64.8,
      cl: 73.8,
      cp: 1434,
      de: 34.6,
      k: 46.5,
      lys: 61.7,
      mg: 13.8,
      na: 19.8,
      p: 47.3,
      s: 27
    },
    stallions_breeding: {
      ca: 54,
      cl: 83.9,
      cp: 1421,
      de: 39.2,
      k: 51.3,
      lys: 61.1,
      mg: 17.1,
      na: 25,
      p: 32.4,
      s: 27
    },
    stallions_nonbreeding: {
      ca: 36,
      cl: 72,
      cp: 1296,
      de: 32.7,
      k: 45,
      lys: 55.7,
      mg: 13.5,
      na: 18,
      p: 25.2,
      s: 27
    },
    working_heavy: {
      ca: 72,
      cl: 119.7,
      cp: 1551,
      de: 48,
      k: 72,
      lys: 66.7,
      mg: 27,
      na: 45.9,
      p: 52.2,
      s: 33.8
    },
    working_light: {
      ca: 54,
      cl: 83.9,
      cp: 1259,
      de: 36,
      k: 51.3,
      lys: 54.1,
      mg: 17.1,
      na: 25,
      p: 32.4,
      s: 27
    },
    working_moderate: {
      ca: 63,
      cl: 95.9,
      cp: 1382,
      de: 42,
      k: 57.6,
      lys: 59.4,
      mg: 20.7,
      na: 32,
      p: 37.8,
      s: 30.4
    },
    working_very_heavy: {
      ca: 72,
      cl: 167.4,
      cp: 1808,
      de: 62.1,
      k: 95.4,
      lys: 77.7,
      mg: 27,
      na: 73.8,
      p: 52.2,
      s: 33.8
    }
  }
};

// calc/animal-status/horse/definitions.ts
function loadHorseStatusDefinitions() {
  const definitions = {};
  for (const [, statuses] of Object.entries(
    requirements_default
  )) {
    for (const [statusId, definition] of Object.entries(statuses)) {
      if (!(statusId in definitions)) {
        definitions[statusId] = definition;
      }
    }
  }
  return definitions;
}
var HORSE_STATUS_IDS = Object.keys(
  loadHorseStatusDefinitions()
);

// calc/animal-status/horse/resolver.ts
function resolveGrowing(params, age) {
  let statusId;
  if (age <= 4) {
    statusId = "growing_4m";
  } else if (age <= 6) {
    statusId = "growing_6m";
  } else if (age <= 12) {
    statusId = "growing_12m";
  } else if (age <= 18) {
    if (params.workIntensity === void 0) {
      statusId = "growing_18m";
    } else if (params.workIntensity === "light") {
      statusId = "growing_18m_light";
    } else if (params.workIntensity === "moderate") {
      statusId = "growing_18m_moderate";
    } else {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: `Work intensity "${params.workIntensity}" is not applicable for growing animals aged 13-18 months. Only "light" and "moderate" are supported.`,
        field: "workIntensity"
      });
    }
  } else if (age === 24) {
    if (params.workIntensity !== void 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "workIntensity is not applicable for growing animals aged exactly 24 months.",
        field: "workIntensity"
      });
    }
    statusId = "growing_24m";
  } else {
    if (params.workIntensity === void 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
        message: "workIntensity is required to resolve growing status for animals aged 19-23 months, but cannot be derived from the six input fields.",
        field: "workIntensity",
        parameterDetails: {
          age,
          possibleStatuses: [
            "growing_24m",
            "growing_24m_light",
            "growing_24m_moderate",
            "growing_24m_heavy",
            "growing_24m_very_heavy"
          ]
        }
      });
    }
    switch (params.workIntensity) {
      case "light":
        statusId = "growing_24m_light";
        break;
      case "moderate":
        statusId = "growing_24m_moderate";
        break;
      case "heavy":
        statusId = "growing_24m_heavy";
        break;
      case "very_heavy":
        statusId = "growing_24m_very_heavy";
        break;
    }
  }
  return { statusId, metadata: { ageInMonths: age, pathway: "growing" } };
}
function resolveAdultWorker(params) {
  if (params.workIntensity === void 0) {
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
      message: "workIntensity is required when productionCategory is 'worker' but cannot be derived from the six input fields.",
      field: "workIntensity"
    });
  }
  return {
    statusId: `working_${params.workIntensity}`,
    metadata: { pathway: "working", workIntensity: params.workIntensity }
  };
}
function resolveAdultMaintained(params) {
  if (params.maintenanceLevel === void 0) {
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
      message: "maintenanceLevel is required when productionCategory is 'maintained' but cannot be derived from the six input fields.",
      field: "maintenanceLevel"
    });
  }
  return {
    statusId: `adult_${params.maintenanceLevel}`,
    metadata: {
      pathway: "maintained",
      maintenanceLevel: params.maintenanceLevel
    }
  };
}
function resolveAdultBreeder(params) {
  const { sex } = params;
  const breedingStatus = params.breedingStatus;
  const pregnancyMonth = params.pregnancyMonth ?? params.pregnantMonth;
  const lactationMonth = params.lactationMonth ?? params.lactatingMonth;
  let isBreeding = params.isBreeding;
  let pregMonth = pregnancyMonth;
  let lacMonth = lactationMonth;
  if (breedingStatus !== void 0) {
    if (breedingStatus === "breeding") {
      if (sex !== "male") {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message: "A female horse cannot receive a stallion breeding status.",
          field: "breedingStatus"
        });
      }
      isBreeding = true;
    } else if (breedingStatus === "nonbreeding") {
      if (sex !== "male") {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message: "A female horse cannot receive a stallion breeding status.",
          field: "breedingStatus"
        });
      }
      isBreeding = false;
    } else if (breedingStatus === "pregnant") {
      if (sex !== "female") {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message: "A male horse cannot be classified as pregnant or lactating.",
          field: "breedingStatus"
        });
      }
      if (pregnancyMonth === void 0) {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
          message: "pregnancyMonth is required when breedingStatus is pregnant but cannot be derived from the six input fields.",
          field: "pregnancyMonth"
        });
      }
      pregMonth = pregnancyMonth;
    } else if (breedingStatus === "lactating") {
      if (sex !== "female") {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message: "A male horse cannot be classified as pregnant or lactating.",
          field: "breedingStatus"
        });
      }
      if (lactationMonth === void 0) {
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
          message: "lactationMonth is required when breedingStatus is lactating but cannot be derived from the six input fields.",
          field: "lactationMonth"
        });
      }
      lacMonth = lactationMonth;
    }
    if (params.isBreeding !== void 0 && params.isBreeding !== isBreeding) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "isBreeding conflicts with breedingStatus.",
        field: "isBreeding"
      });
    }
    if (params.pregnantMonth !== void 0 && params.pregnantMonth !== pregMonth) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "pregnantMonth conflicts with breedingStatus.",
        field: "pregnantMonth"
      });
    }
    if (params.lactatingMonth !== void 0 && params.lactatingMonth !== lacMonth) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "lactatingMonth conflicts with breedingStatus.",
        field: "lactatingMonth"
      });
    }
  }
  if (sex === "male") {
    if (isBreeding === void 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
        message: "isBreeding is required for male breeding animals but cannot be derived from the six input fields.",
        field: "isBreeding"
      });
    }
    const statusId = isBreeding ? "stallions_breeding" : "stallions_nonbreeding";
    return {
      statusId,
      metadata: {
        pathway: "breeder",
        sex: "male",
        isBreeding
      }
    };
  }
  if (sex === "female") {
    if (pregMonth !== void 0 && lacMonth !== void 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "Cannot be both pregnant and lactating at the same time.",
        field: "pregnantMonth",
        parameterDetails: { lactatingMonth: lacMonth }
      });
    }
    if (pregMonth !== void 0) {
      const statusId = `pregnant_${pregMonth}m`;
      return {
        statusId,
        metadata: {
          pathway: "breeder",
          sex: "female",
          pregnantMonth: pregMonth
        }
      };
    }
    if (lacMonth !== void 0) {
      const statusId = `lactating_${lacMonth}m`;
      return {
        statusId,
        metadata: {
          pathway: "breeder",
          sex: "female",
          lactatingMonth: lacMonth
        }
      };
    }
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
      message: "pregnantMonth or lactatingMonth is required for female breeding animals but cannot be derived from the six input fields.",
      field: "pregnantMonth"
    });
  }
  if (sex === "gelding") {
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
      message: "Geldings cannot be classified as breeders.",
      field: "sex"
    });
  }
  throw new AnimalStatusError({
    code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
    message: `Unknown sex: ${String(sex)}`,
    field: "sex"
  });
}
function validateCrossFieldConstraints(params) {
  const { ageInMonths, productionCategory } = params;
  if (ageInMonths === void 0) {
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INVALID_PARAMETERS,
      message: "ageInMonths is required.",
      field: "ageInMonths"
    });
  }
  if (ageInMonths <= 24) {
    const issues = [];
    const checkField = (field, value) => {
      if (value !== void 0) {
        issues.push({
          field,
          code: "INVALID_FIELD_FOR_GROWING_ANIMAL",
          message: `${field} is not applicable for growing animals (age <= 24 months).`
        });
      }
    };
    checkField("productionCategory", productionCategory);
    checkField("maintenanceLevel", params.maintenanceLevel);
    checkField("isBreeding", params.isBreeding);
    checkField("pregnantMonth", params.pregnantMonth);
    checkField("lactatingMonth", params.lactatingMonth);
    checkField("breedingStatus", params.breedingStatus);
    checkField("pregnancyMonth", params.pregnancyMonth);
    checkField("lactationMonth", params.lactationMonth);
    if (ageInMonths === 24 && params.workIntensity !== void 0) {
      issues.push({
        field: "workIntensity",
        code: "INVALID_FIELD_FOR_GROWING_ANIMAL",
        message: "workIntensity is not applicable for growing animals aged exactly 24 months."
      });
    }
    if (issues.length > 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "Adult-only fields supplied for a growing animal.",
        parameterDetails: { issues }
      });
    }
    return;
  }
  if (productionCategory === "worker") {
    const issues = [];
    const add = (field, message) => {
      issues.push({ field, code: "INVALID_FIELD_FOR_WORKER", message });
    };
    if (params.maintenanceLevel !== void 0) {
      add(
        "maintenanceLevel",
        "maintenanceLevel is not applicable when productionCategory is 'worker'."
      );
    }
    if (params.isBreeding !== void 0) {
      add(
        "isBreeding",
        "isBreeding is not applicable when productionCategory is 'worker'."
      );
    }
    if (params.pregnantMonth !== void 0) {
      add(
        "pregnantMonth",
        "pregnantMonth is not applicable when productionCategory is 'worker'."
      );
    }
    if (params.lactatingMonth !== void 0) {
      add(
        "lactatingMonth",
        "lactatingMonth is not applicable when productionCategory is 'worker'."
      );
    }
    if (params.breedingStatus !== void 0) {
      add(
        "breedingStatus",
        "breedingStatus is not applicable when productionCategory is 'worker'."
      );
    }
    if (params.pregnancyMonth !== void 0) {
      add(
        "pregnancyMonth",
        "pregnancyMonth is not applicable when productionCategory is 'worker'."
      );
    }
    if (params.lactationMonth !== void 0) {
      add(
        "lactationMonth",
        "lactationMonth is not applicable when productionCategory is 'worker'."
      );
    }
    if (issues.length > 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "Contradictory fields supplied for worker production category.",
        parameterDetails: { issues }
      });
    }
  }
  if (productionCategory === "maintained") {
    const issues = [];
    const add = (field, message) => {
      issues.push({ field, code: "INVALID_FIELD_FOR_MAINTAINED", message });
    };
    if (params.workIntensity !== void 0) {
      add(
        "workIntensity",
        "workIntensity is not applicable when productionCategory is 'maintained'."
      );
    }
    if (params.isBreeding !== void 0) {
      add(
        "isBreeding",
        "isBreeding is not applicable when productionCategory is 'maintained'."
      );
    }
    if (params.pregnantMonth !== void 0) {
      add(
        "pregnantMonth",
        "pregnantMonth is not applicable when productionCategory is 'maintained'."
      );
    }
    if (params.lactatingMonth !== void 0) {
      add(
        "lactatingMonth",
        "lactatingMonth is not applicable when productionCategory is 'maintained'."
      );
    }
    if (params.breedingStatus !== void 0) {
      add(
        "breedingStatus",
        "breedingStatus is not applicable when productionCategory is 'maintained'."
      );
    }
    if (params.pregnancyMonth !== void 0) {
      add(
        "pregnancyMonth",
        "pregnancyMonth is not applicable when productionCategory is 'maintained'."
      );
    }
    if (params.lactationMonth !== void 0) {
      add(
        "lactationMonth",
        "lactationMonth is not applicable when productionCategory is 'maintained'."
      );
    }
    if (issues.length > 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "Contradictory fields supplied for maintained production category.",
        parameterDetails: { issues }
      });
    }
  }
  if (productionCategory === "breeder") {
    const { sex } = params;
    const issues = [];
    const add = (field, code, message) => {
      issues.push({ field, code, message });
    };
    if (sex === "male") {
      if (params.pregnantMonth !== void 0) {
        add(
          "pregnantMonth",
          "INVALID_FIELD_FOR_MALE",
          "pregnantMonth is not applicable to male horses."
        );
      }
      if (params.lactatingMonth !== void 0) {
        add(
          "lactatingMonth",
          "INVALID_FIELD_FOR_MALE",
          "lactatingMonth is not applicable to male horses."
        );
      }
      if (params.pregnancyMonth !== void 0) {
        add(
          "pregnancyMonth",
          "INVALID_FIELD_FOR_MALE",
          "pregnancyMonth is not applicable to male horses."
        );
      }
      if (params.lactationMonth !== void 0) {
        add(
          "lactationMonth",
          "INVALID_FIELD_FOR_MALE",
          "lactationMonth is not applicable to male horses."
        );
      }
      if (params.breedingStatus !== void 0 && (params.breedingStatus === "pregnant" || params.breedingStatus === "lactating")) {
        add(
          "breedingStatus",
          "INVALID_FIELD_FOR_MALE",
          "breedingStatus pregnant or lactating is not applicable to male horses."
        );
      }
      if (params.workIntensity !== void 0) {
        add(
          "workIntensity",
          "INVALID_FIELD_FOR_BREEDER",
          "workIntensity is not applicable when productionCategory is 'breeder'."
        );
      }
      if (params.maintenanceLevel !== void 0) {
        add(
          "maintenanceLevel",
          "INVALID_FIELD_FOR_BREEDER",
          "maintenanceLevel is not applicable when productionCategory is 'breeder'."
        );
      }
    }
    if (sex === "female") {
      if (params.isBreeding !== void 0) {
        add(
          "isBreeding",
          "INVALID_FIELD_FOR_FEMALE",
          "isBreeding is not applicable to female horses."
        );
      }
      if (params.breedingStatus !== void 0 && (params.breedingStatus === "breeding" || params.breedingStatus === "nonbreeding")) {
        add(
          "breedingStatus",
          "INVALID_FIELD_FOR_FEMALE",
          "breedingStatus breeding or nonbreeding is not applicable to female horses."
        );
      }
      if (params.workIntensity !== void 0) {
        add(
          "workIntensity",
          "INVALID_FIELD_FOR_BREEDER",
          "workIntensity is not applicable when productionCategory is 'breeder'."
        );
      }
      if (params.maintenanceLevel !== void 0) {
        add(
          "maintenanceLevel",
          "INVALID_FIELD_FOR_BREEDER",
          "maintenanceLevel is not applicable when productionCategory is 'breeder'."
        );
      }
    }
    if (issues.length > 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
        message: "Contradictory fields supplied for breeder production category.",
        parameterDetails: { issues }
      });
    }
  }
}
function resolveHorseStatus(parameters, traceContext) {
  const normalizedParams = { ...parameters };
  if (normalizedParams.age !== void 0 && normalizedParams.ageInMonths === void 0) {
    normalizedParams.ageInMonths = normalizedParams.age;
    delete normalizedParams.age;
  }
  const parseResult = HorseParameterSchema.safeParse(normalizedParams);
  if (!parseResult.success) {
    const issues = parseResult.error.issues.map((issue) => ({
      field: issue.path.join("."),
      code: issue.code,
      message: issue.message
    }));
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
      message: "Horse parameter validation failed.",
      parameterDetails: { issues }
    });
  }
  const params = parseResult.data;
  if (typeof params.ageInMonths === "number" && params.ageInMonths > 24 && params.productionCategory === void 0 && params.working !== void 0) {
    params.productionCategory = params.working ? "worker" : "maintained";
  }
  validateCrossFieldConstraints(params);
  const { ageInMonths, productionCategory } = params;
  if (ageInMonths === void 0) {
    throw new AnimalStatusError({
      code: AnimalStatusErrorCode.INVALID_PARAMETERS,
      message: "ageInMonths is required.",
      field: "ageInMonths"
    });
  }
  let resolution;
  if (ageInMonths <= 24) {
    resolution = resolveGrowing(params, ageInMonths);
  } else {
    if (productionCategory === void 0) {
      throw new AnimalStatusError({
        code: AnimalStatusErrorCode.INSUFFICIENT_INFORMATION,
        message: "Cannot determine production category from the six input fields. Provide productionCategory explicitly (worker/maintained/breeder).",
        field: "productionCategory"
      });
    }
    switch (productionCategory) {
      case "worker":
        resolution = resolveAdultWorker(params);
        break;
      case "maintained":
        resolution = resolveAdultMaintained(params);
        break;
      case "breeder":
        resolution = resolveAdultBreeder(params);
        break;
      default:
        throw new AnimalStatusError({
          code: AnimalStatusErrorCode.INVALID_STATUS_RESULT,
          message: `Unknown production category: ${String(productionCategory)}`,
          field: "productionCategory"
        });
    }
  }
  if (traceContext && isTracingEnabled(traceContext)) {
    const operands = /* @__PURE__ */ new Map([
      ["ageInMonths", params.ageInMonths],
      ["productionCategory", params.productionCategory],
      ["workIntensity", params.workIntensity],
      ["maintenanceLevel", params.maintenanceLevel],
      ["sex", params.sex],
      ["isBreeding", params.isBreeding],
      ["breedingStatus", params.breedingStatus],
      ["pregnantMonth", params.pregnantMonth],
      ["lactatingMonth", params.lactatingMonth],
      ["pregnancyMonth", params.pregnancyMonth],
      ["lactationMonth", params.lactationMonth]
    ]);
    recordCalculation({
      context: traceContext,
      stepId: "ANIMAL_STATUS-06",
      formulaId: "ANIMAL_STATUS-FORMULA-01",
      expression: "statusId = resolveHorseStatus(speciesParams)",
      operands,
      substitutedValues: operands,
      intermediateResults: [],
      finalResult: resolution.statusId,
      outputUnit: void 0,
      producingStepId: "ANIMAL_STATUS-06"
    });
  }
  return resolution;
}
var horseResolverConfig = {
  species: "horse",
  parameterSchema: HorseParameterSchema,
  requiredParameters: ["ageInMonths"],
  optionalParameters: [
    "productionCategory",
    "workIntensity",
    "maintenanceLevel",
    "sex",
    "isBreeding",
    "pregnantMonth",
    "lactatingMonth",
    "breedingStatus",
    "pregnancyMonth",
    "lactationMonth"
  ],
  resolveStatusId: resolveHorseStatus,
  loadDefinitions: loadHorseStatusDefinitions
};

// calc/animal-status/horse/index.ts
function registerHorseResolver() {
  speciesResolverRegistry.register(horseResolverConfig);
}

// calc/formulation/formulationPipeline.ts
function ensureHorseResolverRegistration() {
  if (speciesResolverRegistry.has("horse")) return;
  registerHorseResolver();
}
var PRODUCTION_NUMERICAL_POLICY = {
  id: "production-formulation-reconstruction-v1",
  source: "Production reconstruction tolerance policy for the Horse formulation web integration",
  variableTolerance: 1e-9,
  constraintTolerance: 1e-9,
  objectiveTolerance: 1e-9
};
var DEFAULT_SOLVER_TIME_LIMIT_SECONDS = 30;
function failure8(stage, code, message, diagnostics = [], extra = {}) {
  return {
    ok: false,
    stage,
    code,
    message,
    diagnostics,
    warnings: extra.warnings,
    presentation: extra.presentation
  };
}
function entriesOf(result) {
  if (Array.isArray(result)) return result;
  const record = result;
  return record.blocking ?? record.diagnostics ?? [];
}
function firstCode(result, fallback) {
  return entriesOf(result)[0]?.code ?? fallback;
}
function firstMessage(result, fallback) {
  return entriesOf(result)[0]?.message ?? fallback;
}
function feedsBySourceId(feeds2) {
  const map = /* @__PURE__ */ new Map();
  for (const feed of feeds2) map.set(feed.identity.feedId, feed);
  return map;
}
async function runFormulationPipeline(input) {
  ensureHorseResolverRegistration();
  if (input.feedIds.length === 0) {
    return failure8(
      "input",
      "EMPTY_FEED_LIST",
      "At least one selected feed is required.",
      [
        fatalError("EMPTY_FEED_LIST", "No selected feeds were supplied.", {
          fieldPath: "feedIds"
        })
      ]
    );
  }
  if (!Number.isFinite(input.weightKg) || input.weightKg <= 0) {
    return failure8(
      "input",
      "INVALID_REQUEST_STRUCTURE",
      "Weight must be a finite number greater than zero, in kg.",
      [
        fatalError("INVALID_REQUEST_STRUCTURE", "Invalid weightKg.", {
          fieldPath: "weightKg"
        })
      ]
    );
  }
  if (input.season !== "summer" && input.season !== "winter") {
    return failure8(
      "input",
      "INVALID_REQUEST_STRUCTURE",
      'Season must be either "summer" or "winter".',
      [
        fatalError("INVALID_REQUEST_STRUCTURE", "Invalid season.", {
          fieldPath: "season"
        })
      ]
    );
  }
  if (input.approval === null || input.approval === void 0) {
    return failure8(
      "model",
      "MISSING_OBJECTIVE_POLICY",
      "An explicit objective approval is required.",
      [
        fatalError(
          "MISSING_OBJECTIVE_POLICY",
          "No objective approval was supplied.",
          { fieldPath: "approval" }
        )
      ]
    );
  }
  const statusInput = {
    species: "horse",
    season: input.season,
    weightKg: input.weightKg,
    ...input.parameters
  };
  const horseResult = adaptHorseRequirementsFromStatusInput(statusInput);
  if (horseResult.state !== "complete") {
    return failure8(
      "status",
      "UPSTREAM_STATUS_FAILURE",
      "Horse status/requirements could not be resolved completely.",
      horseResult.diagnostics
    );
  }
  if (input.expectedStatusId !== void 0 && input.expectedStatusId !== horseResult.horse.statusId) {
    return failure8(
      "status",
      "STATUS_PARAMETER_MISMATCH",
      `Selected status "${input.expectedStatusId}" does not match the status derived from the supplied parameters ("${horseResult.horse.statusId}").`,
      [
        fatalError("INVALID_REQUEST_STRUCTURE", "Status/parameters mismatch.", {
          fieldPath: "expectedStatusId",
          expected: horseResult.horse.statusId,
          actual: input.expectedStatusId
        })
      ]
    );
  }
  const catalog = classifyFeedCatalog(loadFeeds());
  const byId = feedsBySourceId(catalog.classified);
  const mappedFeeds = [];
  for (const [index, feedId] of input.feedIds.entries()) {
    const feed = byId.get(feedId);
    if (feed === void 0) {
      return failure8(
        "feeds",
        "UNKNOWN_FEED_ID",
        `Unknown feed id "${feedId}".`,
        [
          fatalError("UNKNOWN_FEED_ID", `Unknown feed id "${feedId}".`, {
            fieldPath: `feedIds[${index}]`,
            source: { value: feedId }
          })
        ]
      );
    }
    mappedFeeds.push({ itemId: `item-${index}`, feed });
  }
  const assembled = assembleFormulationRequest({
    identity: { id: input.requestId, schemaVersion: "1.0" },
    horse: horseResult,
    selectedFeeds: mappedFeeds,
    settings: {
      quantityBasis: "kgAsFedPerDay",
      objectivePolicy: "feasibility"
    }
  });
  if (!assembled.ok) {
    return failure8(
      "request",
      firstCode(assembled, "REQUEST_ASSEMBLY_FAILED"),
      firstMessage(assembled, "Formulation request assembly failed."),
      assembled.diagnostics
    );
  }
  const validated = validateFormulationRequest(assembled.request);
  if (!validated.ok) {
    return failure8(
      "request",
      firstCode(validated, "REQUEST_VALIDATION_FAILED"),
      firstMessage(validated, "Formulation request validation failed."),
      validated.blocking,
      { warnings: validated.warnings }
    );
  }
  const normalized = normalizeFormulationRequest(assembled.request);
  if (!normalized.ok) {
    return failure8(
      "normalization",
      firstCode(normalized, "NORMALIZATION_FAILED"),
      firstMessage(normalized, "Formulation normalization failed."),
      normalized.blocking,
      { warnings: normalized.warnings }
    );
  }
  const coefficients = generateNutrientCoefficients(normalized.normalized);
  if (!coefficients.ok) {
    return failure8(
      "coefficients",
      firstCode(coefficients, "COEFFICIENT_GENERATION_FAILED"),
      firstMessage(coefficients, "Nutrient coefficient generation failed."),
      coefficients.blocking,
      { warnings: coefficients.warnings }
    );
  }
  const variables = generateDecisionVariables(coefficients);
  if (!variables.ok) {
    return failure8(
      "variables",
      firstCode(variables, "DECISION_VARIABLE_GENERATION_FAILED"),
      firstMessage(variables, "Decision variable generation failed."),
      variables.blocking,
      { warnings: variables.warnings }
    );
  }
  const dfiConstraint = buildDailyFeedIntakeConstraint({
    variables: variables.variables,
    dfiLower: normalized.normalized.dfiLower,
    dfiUpper: normalized.normalized.dfiUpper
  });
  if (!dfiConstraint.ok) {
    return failure8(
      "constraints",
      firstCode(dfiConstraint, "DFI_CONSTRAINT_BUILD_FAILED"),
      firstMessage(dfiConstraint, "Daily feed intake constraint build failed."),
      dfiConstraint.blocking,
      { warnings: dfiConstraint.warnings }
    );
  }
  const nutrientConstraints = buildHorseNutrientConstraints({
    normalized: normalized.normalized,
    coefficients,
    variables
  });
  if (!nutrientConstraints.ok) {
    return failure8(
      "constraints",
      firstCode(nutrientConstraints, "NUTRIENT_CONSTRAINT_BUILD_FAILED"),
      firstMessage(
        nutrientConstraints,
        "CP/DE nutrient constraint build failed."
      ),
      nutrientConstraints.blocking,
      { warnings: nutrientConstraints.warnings }
    );
  }
  const model = assembleFormulationModel({
    variables,
    dfi: dfiConstraint,
    nutrients: nutrientConstraints,
    objective: input.approval
  });
  if (!model.ok) {
    return failure8(
      "model",
      firstCode(model, "MODEL_ASSEMBLY_FAILED"),
      firstMessage(model, "Formulation model assembly failed."),
      model.blocking,
      { warnings: model.warnings }
    );
  }
  const solve = await solveFormulationModel(
    model.model,
    {
      timeLimitSeconds: input.timeLimitSeconds ?? DEFAULT_SOLVER_TIME_LIMIT_SECONDS
    },
    input.backend
  );
  const reconstruction = reconstructSolverResult(solve, {
    model: model.model,
    request: assembled.request,
    normalized: normalized.normalized,
    numericalPolicy: input.numericalPolicy ?? PRODUCTION_NUMERICAL_POLICY
  });
  const presentation = buildFormulationPresentation(reconstruction, {
    model: model.model
  });
  if (reconstruction.status !== "accepted") {
    return failure8(
      solve.ok && solve.accepted !== null ? "reconstruction" : "solver",
      reconstruction.status,
      presentation.kind === "failure" ? presentation.summary : "The solver result could not be reconstructed.",
      reconstruction.diagnostics,
      {
        warnings: reconstruction.warnings,
        presentation
      }
    );
  }
  return { ok: true, presentation };
}
export {
  DEFAULT_SOLVER_TIME_LIMIT_SECONDS,
  FEED_UNITS,
  FORMULATION_REQUEST_SCHEMA_VERSION,
  FORMULATION_VALIDATOR_VERSION,
  FormulationError,
  FormulationErrorCode,
  PRODUCTION_NUMERICAL_POLICY,
  RECOGNIZED_CLASSIFICATIONS,
  SUPPORTED_BASES,
  SUPPORTED_UNITS,
  __validatedFormulationInputBrand,
  adaptDfi,
  adaptHorseRequirements,
  adaptHorseRequirementsFromStatusInput,
  adaptRequirementEntry,
  adaptRequirements,
  assembleFormulationModel,
  assembleFormulationRequest,
  assertBasisSupported,
  assertDfiBounds,
  assertFiniteNumber,
  assertNonNegative,
  assertPresent,
  assertUnitSupported,
  assertValidDryMatterFraction,
  buildCrudeProteinConstraint,
  buildDailyFeedIntakeConstraint,
  buildDigestibleEnergyConstraint,
  buildFormulationPresentation,
  buildHorseNutrientConstraints,
  classifyFeedCatalog,
  classifyFeedRecord,
  classifyRequirement,
  computeModelFingerprint,
  defaultPresentationFormat,
  fatalError,
  generateDecisionVariables,
  getFeedById,
  getFeedCatalog,
  getScopedFeedIdentity,
  isFeedClassification,
  isMissing,
  isNotAvailable,
  isPresent,
  loadFeedUnits,
  loadFeeds,
  normalizeFormulationRequest,
  reconstructSolverResult,
  resolveObjective,
  runFormulationPipeline,
  selectRequirement,
  solveFormulationModel,
  validateDfiBounds,
  validateFormulationModel,
  validateFormulationRequest,
  warningError
};
//# sourceMappingURL=index.js.map