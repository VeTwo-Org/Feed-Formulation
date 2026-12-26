//==========================================================================================//
//  Formulation Domain — Phase 10 CP/DE Nutrient Constraint Builder                           //
//  Pure, deterministic construction from Phase 06/07/08 products. No solver, objective,      //
//  unit conversion, recalculation, or mutation.                                              //
//==========================================================================================//

import type {
  FeedNutrientCoefficients,
  NutrientCoefficient,
} from "../coefficients";
import type { DecisionVariable } from "../decisionVariables";
import type { FormulationErrorEntry } from "../errors";
import { fatalError } from "../errors";
import { collectDiagnostics } from "../validation/diagnostics";
import type { NormalizedFormulationInput, Requirement } from "../types";
import { mapRequirementToBounds } from "./bounds";
import type {
  NutrientConstraint,
  NutrientConstraintBuildFailure,
  NutrientConstraintBuildMetadata,
  NutrientConstraintBuildResult,
  NutrientConstraintBuildSuccess,
  NutrientConstraintGenerationInput,
  NutrientConstraintNutrient,
  NutrientConstraintSetMetadata,
  NutrientConstraintSetResult,
  NutrientConstraintTerm,
} from "./types";

// -----------------------------------------------------------------------------
// Accumulation
// -----------------------------------------------------------------------------

interface BuilderAccumulator {
  readonly fatal: FormulationErrorEntry[];
  readonly warnings: FormulationErrorEntry[];
}

function createAccumulator(): BuilderAccumulator {
  return { fatal: [], warnings: [] };
}

function addEntry(
  accumulator: BuilderAccumulator,
  entry: FormulationErrorEntry,
): void {
  if (entry.blocksProgression) {
    accumulator.fatal.push(entry);
  } else {
    accumulator.warnings.push(entry);
  }
}

function addEntries(
  accumulator: BuilderAccumulator,
  entries: readonly FormulationErrorEntry[],
): void {
  for (const entry of entries) addEntry(accumulator, entry);
}

function failure(
  accumulator: BuilderAccumulator,
  metadata: null,
): NutrientConstraintBuildFailure {
  const diagnostics = collectDiagnostics([
    ...accumulator.fatal,
    ...accumulator.warnings,
  ]);
  return {
    ok: false,
    constraint: null,
    diagnostics,
    blocking: diagnostics.filter((entry) => entry.blocksProgression),
    warnings: diagnostics.filter((entry) => !entry.blocksProgression),
    metadata,
  };
}

function success(
  constraint: NutrientConstraint,
  accumulator: BuilderAccumulator,
  metadata: NutrientConstraintBuildMetadata,
): NutrientConstraintBuildSuccess {
  const diagnostics = collectDiagnostics([
    ...accumulator.fatal,
    ...accumulator.warnings,
  ]);
  return {
    ok: true,
    constraint,
    diagnostics,
    blocking: [],
    warnings: diagnostics.filter((entry) => !entry.blocksProgression),
    metadata,
  };
}

// -----------------------------------------------------------------------------
// Small guards
// -----------------------------------------------------------------------------

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function requireNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

function indexBySelectedItemId<T extends { readonly selectedItemId: string }>(
  items: readonly T[],
  label: string,
  accumulator: BuilderAccumulator,
): Map<string, T> {
  const index = new Map<string, T>();
  for (const item of items) {
    if (!requireNonEmptyString(item.selectedItemId)) {
      addEntry(
        accumulator,
        fatalError(
          "INVALID_REQUEST_STRUCTURE",
          `${label} contains an item without a valid selectedItemId.`,
          { fieldPath: label },
        ),
      );
      continue;
    }
    if (index.has(item.selectedItemId)) {
      addEntry(
        accumulator,
        fatalError(
          "DUPLICATE_SELECTED_ITEM_ID",
          `Duplicate selected-item id "${item.selectedItemId}" in ${label}.`,
          { fieldPath: label, source: { value: item.selectedItemId } },
        ),
      );
      continue;
    }
    index.set(item.selectedItemId, item);
  }
  return index;
}

// -----------------------------------------------------------------------------
// Coefficient and variable validation
// -----------------------------------------------------------------------------

function validateCoefficient(
  feed: FeedNutrientCoefficients,
  nutrient: NutrientConstraintNutrient,
  accumulator: BuilderAccumulator,
): NutrientCoefficient | null {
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
          fieldPath: `coefficients.${feed.selectedItemId}.${nutrient}`,
        },
      ),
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
          source: { value: coefficient.nutrientId },
        },
      ),
    );
    return null;
  }

  if (
    typeof coefficient.value !== "number" ||
    !Number.isFinite(coefficient.value)
  ) {
    addEntry(
      accumulator,
      fatalError(
        "NON_FINITE_NUMERIC_VALUE",
        `${nutrient.toUpperCase()} coefficient for selected item "${feed.selectedItemId}" must be a finite number; received ${JSON.stringify(coefficient.value)}.`,
        {
          feedId: feed.sourceFeedId,
          fieldPath: `coefficients.${feed.selectedItemId}.value`,
          source: { value: coefficient.value },
        },
      ),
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
          source: { value: coefficient.value },
        },
      ),
    );
    return null;
  }

  if (
    coefficient.numeratorUnit !== expectedNumerator ||
    coefficient.denominatorUnit !== "kg" ||
    coefficient.coefficientUnit !== expectedUnit
  ) {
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
              coefficientUnit: coefficient.coefficientUnit,
            },
          },
        },
      ),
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
          source: { value: coefficient.basis },
        },
      ),
    );
    return null;
  }

  if (
    typeof coefficient.sourceNormalizedValue !== "number" ||
    !Number.isFinite(coefficient.sourceNormalizedValue)
  ) {
    addEntry(
      accumulator,
      fatalError(
        "NON_FINITE_NUMERIC_VALUE",
        `${nutrient.toUpperCase()} coefficient source-normalized value for selected item "${feed.selectedItemId}" must be a finite number; received ${JSON.stringify(coefficient.sourceNormalizedValue)}.`,
        {
          feedId: feed.sourceFeedId,
          fieldPath: `coefficients.${feed.selectedItemId}.sourceNormalizedValue`,
          source: { value: coefficient.sourceNormalizedValue },
        },
      ),
    );
    return null;
  }

  if (
    coefficient.sourceNormalizedUnit !== expectedUnit ||
    coefficient.sourceNormalizedBasis !== "asFed"
  ) {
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
              basis: coefficient.sourceNormalizedBasis,
            },
          },
        },
      ),
    );
    return null;
  }

  return coefficient;
}

function validateVariable(
  variable: DecisionVariable,
  accumulator: BuilderAccumulator,
): DecisionVariable | null {
  if (
    !requireNonEmptyString(variable.variableId) ||
    !requireNonEmptyString(variable.selectedItemId) ||
    !requireNonEmptyString(variable.sourceFeedId)
  ) {
    addEntry(
      accumulator,
      fatalError(
        "INVALID_REQUEST_STRUCTURE",
        "Decision variable is missing a non-empty variableId, selectedItemId, or sourceFeedId.",
        { fieldPath: "variables" },
      ),
    );
    return null;
  }

  if (
    variable.kind !== "feedQuantity" ||
    variable.domain !== "continuous" ||
    variable.quantityUnit !== "kg/day" ||
    variable.quantityBasis !== "kgAsFedPerDay" ||
    variable.coefficientSelectedItemId !== variable.selectedItemId
  ) {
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
              coefficientSelectedItemId: variable.coefficientSelectedItemId,
            },
          },
        },
      ),
    );
    return null;
  }

  if (
    typeof variable.lowerBound !== "number" ||
    !Number.isFinite(variable.lowerBound)
  ) {
    addEntry(
      accumulator,
      fatalError(
        "NON_FINITE_NUMERIC_VALUE",
        `Decision variable "${variable.variableId}" lowerBound must be a finite number; received ${JSON.stringify(variable.lowerBound)}.`,
        { fieldPath: `variables.${variable.variableId}.lowerBound` },
      ),
    );
    return null;
  }
  if (variable.lowerBound < 0) {
    addEntry(
      accumulator,
      fatalError(
        "NEGATIVE_QUANTITY_OR_ANALYSIS",
        `Decision variable "${variable.variableId}" lowerBound must be non-negative; received ${variable.lowerBound}.`,
        { fieldPath: `variables.${variable.variableId}.lowerBound` },
      ),
    );
    return null;
  }

  if (variable.upperBound !== null) {
    if (
      typeof variable.upperBound !== "number" ||
      !Number.isFinite(variable.upperBound)
    ) {
      addEntry(
        accumulator,
        fatalError(
          "NON_FINITE_NUMERIC_VALUE",
          `Decision variable "${variable.variableId}" upperBound must be null or a finite number; received ${JSON.stringify(variable.upperBound)}.`,
          { fieldPath: `variables.${variable.variableId}.upperBound` },
        ),
      );
      return null;
    }
    if (variable.upperBound < 0) {
      addEntry(
        accumulator,
        fatalError(
          "NEGATIVE_QUANTITY_OR_ANALYSIS",
          `Decision variable "${variable.variableId}" upperBound must be non-negative; received ${variable.upperBound}.`,
          { fieldPath: `variables.${variable.variableId}.upperBound` },
        ),
      );
      return null;
    }
  }

  return variable;
}

// -----------------------------------------------------------------------------
// Single nutrient builder
// -----------------------------------------------------------------------------

function buildSingle(
  input: NutrientConstraintGenerationInput,
  nutrient: NutrientConstraintNutrient,
): NutrientConstraintBuildResult {
  const accumulator = createAccumulator();
  const normalized = input.normalized;
  const coefficientsResult = input.coefficients;
  const variablesResult = input.variables;

  if (
    !isRecord(normalized) ||
    normalized.quantityBasis !== "kgAsFedPerDay" ||
    !Array.isArray(normalized.feeds)
  ) {
    addEntry(
      accumulator,
      fatalError(
        "INVALID_REQUEST_STRUCTURE",
        "Normalized formulation input is missing, is not an object, or does not use the kgAsFedPerDay basis.",
        {
          fieldPath: "normalized",
          source: {
            value: isRecord(normalized) ? normalized.quantityBasis : undefined,
          },
        },
      ),
    );
    return failure(accumulator, null);
  }

  if (!isRecord(coefficientsResult) || coefficientsResult.ok !== true) {
    if (
      isRecord(coefficientsResult) &&
      Array.isArray(coefficientsResult.diagnostics)
    ) {
      addEntries(
        accumulator,
        coefficientsResult.diagnostics as FormulationErrorEntry[],
      );
    }
    addEntry(
      accumulator,
      fatalError(
        "MISSING_COEFFICIENT_SET",
        "Nutrient coefficient generation result is missing, invalid, or not successful.",
        { fieldPath: "coefficients" },
      ),
    );
    return failure(accumulator, null);
  }

  if (coefficientsResult.quantityBasis !== "kgAsFedPerDay") {
    addEntry(
      accumulator,
      fatalError(
        "NORMALIZATION_BASIS_CONFLICT",
        `Coefficient quantity basis is "${String(coefficientsResult.quantityBasis)}"; expected "kgAsFedPerDay".`,
        { fieldPath: "coefficients.quantityBasis" },
      ),
    );
    return failure(accumulator, null);
  }

  if (
    !Array.isArray(coefficientsResult.feeds) ||
    coefficientsResult.feeds.length === 0
  ) {
    addEntry(
      accumulator,
      fatalError(
        "EMPTY_FEED_LIST",
        "Nutrient coefficient set contains no feeds.",
        { fieldPath: "coefficients.feeds" },
      ),
    );
    return failure(accumulator, null);
  }

  if (!isRecord(variablesResult) || variablesResult.ok !== true) {
    if (
      isRecord(variablesResult) &&
      Array.isArray(variablesResult.diagnostics)
    ) {
      addEntries(
        accumulator,
        variablesResult.diagnostics as FormulationErrorEntry[],
      );
    }
    addEntry(
      accumulator,
      fatalError(
        "MISSING_VARIABLE_SET",
        "Decision variable generation result is missing, invalid, or not successful.",
        { fieldPath: "variables" },
      ),
    );
    return failure(accumulator, null);
  }

  if (variablesResult.quantityBasis !== "kgAsFedPerDay") {
    addEntry(
      accumulator,
      fatalError(
        "NORMALIZATION_BASIS_CONFLICT",
        `Variable quantity basis is "${String(variablesResult.quantityBasis)}"; expected "kgAsFedPerDay".`,
        { fieldPath: "variables.quantityBasis" },
      ),
    );
    return failure(accumulator, null);
  }

  if (
    !Array.isArray(variablesResult.variables) ||
    variablesResult.variables.length === 0
  ) {
    addEntry(
      accumulator,
      fatalError(
        "EMPTY_FEED_LIST",
        "Decision variable set contains no variables.",
        { fieldPath: "variables.variables" },
      ),
    );
    return failure(accumulator, null);
  }

  const normalizedFeeds = normalized.feeds;
  const coefficientFeeds = coefficientsResult.feeds;
  const variables = variablesResult.variables;

  if (
    normalizedFeeds.length !== coefficientFeeds.length ||
    normalizedFeeds.length !== variables.length
  ) {
    addEntry(
      accumulator,
      fatalError(
        "INCONSISTENT_REQUEST_COMPLETENESS",
        `Normalized feed count (${normalizedFeeds.length}), coefficient feed count (${coefficientFeeds.length}), and variable count (${variables.length}) differ; refusing to associate terms by position.`,
        { fieldPath: "inputs.counts" },
      ),
    );
    return failure(accumulator, null);
  }

  const normalizedById = new Map<
    string,
    NormalizedFormulationInput["feeds"][number]
  >();
  for (const feed of normalizedFeeds) {
    if (
      !requireNonEmptyString(feed.itemId) ||
      !requireNonEmptyString(feed.feedId)
    ) {
      addEntry(
        accumulator,
        fatalError(
          "INVALID_REQUEST_STRUCTURE",
          "Normalized feed entry is missing a non-empty itemId or feedId.",
          { fieldPath: "normalized.feeds" },
        ),
      );
      continue;
    }
    if (normalizedById.has(feed.itemId)) {
      addEntry(
        accumulator,
        fatalError(
          "DUPLICATE_SELECTED_ITEM_ID",
          `Duplicate selected-item id "${feed.itemId}" in normalized feeds.`,
          { fieldPath: "normalized.feeds", source: { value: feed.itemId } },
        ),
      );
      continue;
    }
    normalizedById.set(feed.itemId, feed);
  }

  const coefficientById = indexBySelectedItemId(
    coefficientFeeds,
    "coefficients",
    accumulator,
  );
  const variableById = indexBySelectedItemId(
    variables,
    "variables",
    accumulator,
  );

  const variableIds = new Set<string>();
  for (const variable of variables) {
    if (!requireNonEmptyString(variable.variableId)) continue;
    if (variableIds.has(variable.variableId)) {
      addEntry(
        accumulator,
        fatalError(
          "DUPLICATE_SELECTED_ITEM_ID",
          `Duplicate decision-variable id "${variable.variableId}".`,
          { fieldPath: "variables", source: { value: variable.variableId } },
        ),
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
          { fieldPath: "coefficients" },
        ),
      );
    }
    if (!variableById.has(feed.itemId)) {
      addEntry(
        accumulator,
        fatalError(
          "MISSING_COEFFICIENT_VARIABLE_ASSOCIATION",
          `No decision variable for selected item "${feed.itemId}".`,
          { fieldPath: "variables" },
        ),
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
            fieldPath: `coefficients.${feed.selectedItemId}`,
          },
        ),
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
          { fieldPath: `variables.${variable.variableId}` },
        ),
      );
    }
  }

  for (const feed of normalizedFeeds) {
    if (!requireNonEmptyString(feed.itemId)) continue;
    const coefficient = coefficientById.get(feed.itemId);
    const variable = variableById.get(feed.itemId);
    if (coefficient === undefined || variable === undefined) continue;
    if (
      coefficient.sourceFeedId !== feed.feedId ||
      variable.sourceFeedId !== feed.feedId
    ) {
      addEntry(
        accumulator,
        fatalError(
          "INCONSISTENT_SELECTED_ITEM_IDENTITY",
          `Selected item "${feed.itemId}" has conflicting source feed ids (normalized "${feed.feedId}", coefficient "${coefficient.sourceFeedId}", variable "${variable.sourceFeedId}").`,
          { feedId: feed.feedId, fieldPath: "selectedItemIdentity" },
        ),
      );
    }
  }

  if (accumulator.fatal.length > 0) return failure(accumulator, null);

  const terms: NutrientConstraintTerm[] = [];
  for (const variable of variables) {
    const feed = coefficientById.get(variable.selectedItemId);
    if (feed === undefined) continue;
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
          { feedId: feed.sourceFeedId, fieldPath: "selectedItemIdentity" },
        ),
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
      sourceNormalizedBasis: coefficient.sourceNormalizedBasis,
    });
  }

  if (accumulator.fatal.length > 0) return failure(accumulator, null);
  if (terms.length !== variables.length) {
    addEntry(
      accumulator,
      fatalError(
        "INCONSISTENT_REQUEST_COMPLETENESS",
        `Expected ${variables.length} nutrient terms but produced ${terms.length}.`,
        { fieldPath: "terms" },
      ),
    );
    return failure(accumulator, null);
  }

  const requirementField =
    nutrient === "cp" ? "cpRequirement" : "deRequirement";
  const requirement =
    nutrient === "cp" ? normalized.cpRequirement : normalized.deRequirement;
  const mapped = mapRequirementToBounds(requirement, nutrient, {
    fieldPath: `normalized.${requirementField}`,
  });
  addEntries(accumulator, mapped.diagnostics);
  if (!mapped.ok || mapped.bounds === null) return failure(accumulator, null);

  const requirementSource = requirement as Requirement<number>;
  const constraint: NutrientConstraint = {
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
        basis:
          requirementSource.basis === "DM"
            ? undefined
            : requirementSource.basis,
        source: requirementSource.source,
        horse: normalized.horse,
      },
      coefficientCount: terms.length,
    },
  };

  const buildMetadata: NutrientConstraintBuildSuccess["metadata"] = {
    generatorVersion: "1.0",
    nutrient,
    semantics: mapped.bounds.semantics,
    lowerBound: mapped.bounds.lower,
    upperBound: mapped.bounds.upper,
    expressionUnit: constraint.expressionUnit,
    quantityBasis: "kgAsFedPerDay",
    termCount: terms.length,
    coefficientCount: terms.length,
  };

  return success(constraint, accumulator, buildMetadata);
}

// -----------------------------------------------------------------------------
// Public single-nutrient builders
// -----------------------------------------------------------------------------

export function buildCrudeProteinConstraint(
  input: NutrientConstraintGenerationInput,
): NutrientConstraintBuildResult {
  return buildSingle(input, "cp");
}

export function buildDigestibleEnergyConstraint(
  input: NutrientConstraintGenerationInput,
): NutrientConstraintBuildResult {
  return buildSingle(input, "de");
}

// -----------------------------------------------------------------------------
// Public aggregate builder (atomic)
// -----------------------------------------------------------------------------

export function buildHorseNutrientConstraints(
  input: NutrientConstraintGenerationInput,
): NutrientConstraintSetResult {
  const cpResult = buildCrudeProteinConstraint(input);
  const deResult = buildDigestibleEnergyConstraint(input);

  const diagnostics = collectDiagnostics(
    cpResult.diagnostics,
    deResult.diagnostics,
  );
  const blocking = diagnostics.filter((entry) => entry.blocksProgression);
  const warnings = diagnostics.filter((entry) => !entry.blocksProgression);

  if (cpResult.ok && deResult.ok && blocking.length === 0) {
    const metadata: NutrientConstraintSetMetadata = {
      generatorVersion: "1.0",
      quantityBasis: "kgAsFedPerDay",
      constraintCount: 2,
      cpTermCount: cpResult.constraint.terms.length,
      deTermCount: deResult.constraint.terms.length,
    };

    return {
      ok: true,
      constraints: { cp: cpResult.constraint, de: deResult.constraint },
      diagnostics,
      blocking: [],
      warnings,
      metadata,
    };
  }

  return {
    ok: false,
    constraints: null,
    diagnostics,
    blocking,
    warnings,
    metadata: null,
  };
}
