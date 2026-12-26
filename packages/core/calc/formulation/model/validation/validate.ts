import type { FormulationErrorCode, FormulationErrorEntry } from "../../errors";
import { collectDiagnostics } from "../../validation/diagnostics";
import type { FormulationModel } from "../types";
import { analyzeFormulationModel, unknownAnalysis } from "./analysis";
import type { PreSolveAnalysis, PreSolveValidationResult } from "./types";

type Severity = "fatal" | "warning";

interface EntryContext {
  readonly feedId?: string;
  readonly animalId?: string;
  readonly fieldPath?: string;
  readonly source?: FormulationErrorEntry["source"];
  readonly modelId?: string;
  readonly variableId?: string;
  readonly constraintId?: string;
  readonly objectiveId?: string;
  readonly expected?: unknown;
  readonly actual?: unknown;
  readonly expectedUnit?: string;
  readonly actualUnit?: string;
  readonly basis?: string;
}

function makeEntry(
  code: FormulationErrorCode,
  message: string,
  severity: Severity,
  context: EntryContext = {},
): FormulationErrorEntry {
  return {
    code,
    severity,
    feedId: context.feedId,
    animalId: context.animalId,
    fieldPath: context.fieldPath,
    message,
    blocksProgression: severity === "fatal",
    ...(context.source !== undefined ? { source: context.source } : {}),
    ...(context.modelId !== undefined ? { modelId: context.modelId } : {}),
    ...(context.variableId !== undefined
      ? { variableId: context.variableId }
      : {}),
    ...(context.constraintId !== undefined
      ? { constraintId: context.constraintId }
      : {}),
    ...(context.objectiveId !== undefined
      ? { objectiveId: context.objectiveId }
      : {}),
    ...(context.expected !== undefined ? { expected: context.expected } : {}),
    ...(context.actual !== undefined ? { actual: context.actual } : {}),
    ...(context.expectedUnit !== undefined
      ? { expectedUnit: context.expectedUnit }
      : {}),
    ...(context.actualUnit !== undefined
      ? { actualUnit: context.actualUnit }
      : {}),
    ...(context.basis !== undefined ? { basis: context.basis } : {}),
  };
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isFiniteNonNegativeNumber(value: unknown): value is number {
  return isFiniteNumber(value) && value >= 0;
}

function isNullableFiniteNumber(value: unknown): value is number | null {
  return value === null || isFiniteNumber(value);
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === "boolean";
}

function unknown(notes: readonly string[]): PreSolveAnalysis {
  return unknownAnalysis(notes);
}

function finalize(
  entries: readonly FormulationErrorEntry[],
  model: FormulationModel | null,
  analysis: PreSolveAnalysis,
): PreSolveValidationResult {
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
      analysis,
    };
  }

  return {
    ok: true,
    valid: true,
    model,
    diagnostics,
    blocking: [],
    warnings,
    analysis,
  };
}

function checkMetadata(
  metadata: unknown,
  variableCount: number,
  constraintCount: number,
  objectivePolicy: unknown,
  entries: FormulationErrorEntry[],
): void {
  const record = asRecord(metadata);
  if (record === null) {
    entries.push(
      makeEntry("INVALID_MODEL_INPUT", "metadata must be an object.", "fatal", {
        fieldPath: "metadata",
      }),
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
          actual: record.assemblyVersion,
        },
      ),
    );
  }

  if (record.canonicalQuantityBasis !== "kgAsFedPerDay") {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        `Unsupported canonical quantity basis ${JSON.stringify(
          record.canonicalQuantityBasis,
        )}; expected "kgAsFedPerDay".`,
        "fatal",
        {
          fieldPath: "metadata.canonicalQuantityBasis",
          expected: "kgAsFedPerDay",
          actual: record.canonicalQuantityBasis,
        },
      ),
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
          actual: record.variableCount,
        },
      ),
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
          actual: record.constraintCount,
        },
      ),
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
          actual: record.objectivePolicy,
        },
      ),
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
          fieldPath: "metadata.provenance",
        },
      ),
    );
    return;
  }

  const expectedProvenance = {
    variables: "phase-08-decision-variables",
    dfi: "phase-09-daily-feed-intake",
    nutrients: "phase-10-cp-de",
  } as const;

  for (const key of Object.keys(expectedProvenance) as Array<
    keyof typeof expectedProvenance
  >) {
    if (provenance[key] !== expectedProvenance[key]) {
      entries.push(
        makeEntry(
          "INCONSISTENT_MODEL_IDENTITY",
          `metadata.provenance.${key} does not match the expected Phase pipeline provenance.`,
          "fatal",
          {
            fieldPath: `metadata.provenance.${key}`,
            expected: expectedProvenance[key],
            actual: provenance[key],
          },
        ),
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
          actual: provenance.objective,
        },
      ),
    );
  }
}

function checkVariables(
  variables: readonly unknown[],
  entries: FormulationErrorEntry[],
): void {
  if (variables.length === 0) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "A formulation model must contain at least one variable.",
        "fatal",
        {
          fieldPath: "variables",
        },
      ),
    );
    return;
  }

  const variableIds = new Set<string>();
  const selectedItemIds = new Set<string>();

  for (let index = 0; index < variables.length; index += 1) {
    const record = asRecord(variables[index]);
    if (record === null) {
      entries.push(
        makeEntry(
          "INVALID_MODEL_INPUT",
          `Variable at index ${index} must be an object.`,
          "fatal",
          {
            fieldPath: `variables[${index}]`,
          },
        ),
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
            actual: variableId,
          },
        ),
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
            actual: variableId,
          },
        ),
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
            actual: selectedItemId,
          },
        ),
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
            actual: selectedItemId,
          },
        ),
      );
    } else {
      selectedItemIds.add(selectedItemId);
    }

    const safeSelectedItemId = isNonEmptyString(selectedItemId)
      ? selectedItemId
      : "";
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
            actual: record.sourceFeedId,
          },
        ),
      );
    }

    if (
      record.kind !== "feedQuantity" ||
      record.domain !== "continuous" ||
      record.quantityUnit !== "kg/day" ||
      record.quantityBasis !== "kgAsFedPerDay"
    ) {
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
              quantityBasis: "kgAsFedPerDay",
            },
            actual: {
              kind: record.kind,
              domain: record.domain,
              quantityUnit: record.quantityUnit,
              quantityBasis: record.quantityBasis,
            },
          },
        ),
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
            actual: record.coefficientSelectedItemId,
          },
        ),
      );
    }

    const lower = record.lowerBound;
    if (!isFiniteNumber(lower)) {
      entries.push(
        makeEntry(
          "NON_FINITE_NUMERIC_VALUE",
          `Variable "${safeVariableId}" lowerBound must be finite.`,
          "fatal",
          {
            variableId: safeVariableId,
            fieldPath: `variables[${index}].lowerBound`,
            actual: lower,
          },
        ),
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
            actual: lower,
          },
        ),
      );
    }

    const upper = record.upperBound;
    if (upper !== null) {
      if (!isFiniteNumber(upper)) {
        entries.push(
          makeEntry(
            "NON_FINITE_NUMERIC_VALUE",
            `Variable "${safeVariableId}" upperBound must be finite or null.`,
            "fatal",
            {
              variableId: safeVariableId,
              fieldPath: `variables[${index}].upperBound`,
              actual: upper,
            },
          ),
        );
      } else if (isFiniteNumber(lower) && upper < lower) {
        entries.push(
          makeEntry(
            "INVALID_MODEL_BOUNDS",
            `Variable "${safeVariableId}" upperBound is less than lowerBound.`,
            "fatal",
            {
              variableId: safeVariableId,
              fieldPath: `variables[${index}].upperBound`,
              expected: ">= lowerBound",
              actual: upper,
            },
          ),
        );
      }
    }
  }
}

function buildVariableRecords(
  variables: readonly unknown[],
): Map<string, Record<string, unknown>> {
  const map = new Map<string, Record<string, unknown>>();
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

function checkConstraintList(
  constraints: readonly unknown[],
  variablesById: Map<string, Record<string, unknown>>,
  entries: FormulationErrorEntry[],
): void {
  if (constraints.length !== 3) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "A formulation model must contain exactly three constraints.",
        "fatal",
        {
          fieldPath: "constraints",
          expected: 3,
          actual: constraints.length,
        },
      ),
    );
  }

  const expectedIds = [
    "dfi-total",
    "cp-daily-total",
    "de-daily-total",
  ] as const;
  for (let index = 0; index < Math.min(constraints.length, 3); index += 1) {
    const record = asRecord(constraints[index]);
    if (record === null) {
      entries.push(
        makeEntry(
          "INVALID_MODEL_INPUT",
          `Constraint at index ${index} must be an object.`,
          "fatal",
          {
            fieldPath: `constraints[${index}]`,
          },
        ),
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
            actual: record.id,
          },
        ),
      );
    }
  }

  if (constraints.length === 3) {
    checkDfi(constraints[0], variablesById, entries);
    checkNutrient(constraints[1], "cp", variablesById, entries);
    checkNutrient(constraints[2], "de", variablesById, entries);
  }
}

function checkDfi(
  constraint: unknown,
  variablesById: Map<string, Record<string, unknown>>,
  entries: FormulationErrorEntry[],
): void {
  const record = asRecord(constraint);
  if (record === null) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "DFI constraint must be an object.",
        "fatal",
        {
          fieldPath: "constraints[0]",
        },
      ),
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
          actual: { id: record.id, kind: record.kind },
        },
      ),
    );
  }

  if (
    record.quantityUnit !== "kg/day" ||
    record.quantityBasis !== "kgAsFedPerDay"
  ) {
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
            quantityBasis: record.quantityBasis,
          },
        },
      ),
    );
  }

  const lower = record.lowerBound;
  const upper = record.upperBound;
  if (
    !isFiniteNumber(lower) ||
    !isFiniteNumber(upper) ||
    lower < 0 ||
    upper < 0 ||
    lower > upper
  ) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_BOUNDS",
        "DFI bounds must be finite, non-negative, and lower <= upper.",
        "fatal",
        {
          fieldPath: "constraints[0].bounds",
          expected: "finite, non-negative, lower <= upper",
          actual: { lowerBound: lower, upperBound: upper },
        },
      ),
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
          fieldPath: "constraints[0].terms",
        },
      ),
    );
    return;
  }

  const seen = new Set<string>();
  for (let index = 0; index < terms.length; index += 1) {
    const term = asRecord(terms[index]);
    if (term === null) {
      entries.push(
        makeEntry(
          "INVALID_MODEL_INPUT",
          `DFI term at index ${index} must be an object.`,
          "fatal",
          {
            fieldPath: `constraints[0].terms[${index}]`,
          },
        ),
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
            actual: variableId,
          },
        ),
      );
      continue;
    }

    const variable = variablesById.get(variableId);
    if (variable === undefined) {
      entries.push(
        makeEntry(
          "UNKNOWN_MODEL_VARIABLE",
          `DFI term references unknown variable "${variableId}".`,
          "fatal",
          {
            variableId,
            fieldPath: `constraints[0].terms[${index}].variableId`,
            actual: variableId,
          },
        ),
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
            fieldPath: `constraints[0].terms[${index}].variableId`,
          },
        ),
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
            actual: term.selectedItemId,
          },
        ),
      );
    }

    const coefficient = term.coefficient;
    if (!isFiniteNumber(coefficient)) {
      entries.push(
        makeEntry(
          "NON_FINITE_NUMERIC_VALUE",
          `DFI coefficient for "${variableId}" must be finite.`,
          "fatal",
          {
            variableId,
            constraintId: "dfi-total",
            fieldPath: `constraints[0].terms[${index}].coefficient`,
            actual: coefficient,
          },
        ),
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
            actual: coefficient,
          },
        ),
      );
    }
  }

  const missing =
    variablesById.size === 0
      ? []
      : Array.from(variablesById.keys()).filter(
          (variableId) => !seen.has(variableId),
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
          actual: missing,
        },
      ),
    );
  }
}

function checkNutrient(
  constraint: unknown,
  nutrient: "cp" | "de",
  variablesById: Map<string, Record<string, unknown>>,
  entries: FormulationErrorEntry[],
): void {
  const record = asRecord(constraint);
  if (record === null) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        `${nutrient} constraint must be an object.`,
        "fatal",
        {
          fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}]`,
        },
      ),
    );
    return;
  }

  const expectedId = nutrient === "cp" ? "cp-daily-total" : "de-daily-total";
  if (
    record.id !== expectedId ||
    record.kind !== "nutrient" ||
    record.nutrient !== nutrient
  ) {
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
            nutrient: record.nutrient,
          },
        },
      ),
    );
  }

  const expectedExpressionUnit = nutrient === "cp" ? "g/day" : "Mcal/day";
  const expectedCoefficientUnit = nutrient === "cp" ? "g/kg" : "Mcal/kg";
  if (
    record.expressionUnit !== expectedExpressionUnit ||
    record.quantityBasis !== "kgAsFedPerDay"
  ) {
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
            quantityBasis: "kgAsFedPerDay",
          },
          actual: {
            expressionUnit: record.expressionUnit,
            quantityBasis: record.quantityBasis,
          },
        },
      ),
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
          fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].bounds`,
        },
      ),
    );
  } else {
    const lower = bounds.lower;
    const upper = bounds.upper;
    if (
      !isNullableFiniteNumber(lower) ||
      !isNullableFiniteNumber(upper) ||
      (lower !== null && lower < 0) ||
      (upper !== null && upper < 0) ||
      (lower !== null && upper !== null && lower > upper)
    ) {
      entries.push(
        makeEntry(
          "INVALID_MODEL_BOUNDS",
          `${nutrient} bounds must be nullable, non-negative, and lower <= upper.`,
          "fatal",
          {
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].bounds`,
            expected: "nullable, non-negative, lower <= upper",
            actual: { lower: bounds.lower, upper: bounds.upper },
          },
        ),
      );
    }
    if (
      !isBoolean(bounds.lowerInclusive) ||
      !isBoolean(bounds.upperInclusive)
    ) {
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
              upperInclusive: bounds.upperInclusive,
            },
          },
        ),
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
          fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].provenance`,
        },
      ),
    );
  } else {
    if (
      provenance.generatorVersion !== "1.0" ||
      provenance.canonicalQuantityBasis !== "kgAsFedPerDay"
    ) {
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
              canonicalQuantityBasis: "kgAsFedPerDay",
            },
            actual: {
              generatorVersion: provenance.generatorVersion,
              canonicalQuantityBasis: provenance.canonicalQuantityBasis,
            },
          },
        ),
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
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].provenance.requirement`,
          },
        ),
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
              actual: requirement.nutrient,
            },
          ),
        );
      }

      if (
        requirement.semantics !== "minimum" &&
        requirement.semantics !== "maximum"
      ) {
        entries.push(
          makeEntry(
            "UNSUPPORTED_REQUIREMENT_SEMANTICS",
            `${nutrient} requirement semantics must be minimum or maximum.`,
            "fatal",
            {
              constraintId: expectedId,
              fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].provenance.requirement.semantics`,
              actual: requirement.semantics,
            },
          ),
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
              actual: requirement.unit,
            },
          ),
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
              actual: requirement.timeBasis,
            },
          ),
        );
      }

      if (requirement.basis !== undefined && requirement.basis !== "asFed") {
        entries.push(
          makeEntry(
            "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
            `${nutrient} requirement basis must be asFed when present.`,
            "fatal",
            {
              constraintId: expectedId,
              fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].provenance.requirement.basis`,
              expected: "asFed",
              actual: requirement.basis,
            },
          ),
        );
      }

      if (!isFiniteNumber(requirement.value)) {
        entries.push(
          makeEntry(
            "NON_FINITE_NUMERIC_VALUE",
            `${nutrient} requirement value must be finite.`,
            "fatal",
            {
              constraintId: expectedId,
              fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].provenance.requirement.value`,
              actual: requirement.value,
            },
          ),
        );
      } else if (
        requirement.semantics === "minimum" &&
        bounds?.lower !== null &&
        bounds?.lower !== undefined
      ) {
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
                actual: requirement.value,
              },
            ),
          );
        }
      } else if (
        requirement.semantics === "maximum" &&
        bounds?.upper !== null &&
        bounds?.upper !== undefined
      ) {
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
                actual: requirement.value,
              },
            ),
          );
        }
      }
    }

    if (
      provenance.coefficientCount !==
      (Array.isArray(record.terms) ? record.terms.length : -1)
    ) {
      entries.push(
        makeEntry(
          "INCONSISTENT_MODEL_IDENTITY",
          `${nutrient} provenance.coefficientCount does not match the terms array.`,
          "fatal",
          {
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].provenance.coefficientCount`,
            expected: Array.isArray(record.terms) ? record.terms.length : -1,
            actual: provenance.coefficientCount,
          },
        ),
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
          fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].terms`,
        },
      ),
    );
    return;
  }

  const seen = new Set<string>();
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
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].terms[${index}]`,
          },
        ),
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
            actual: variableId,
          },
        ),
      );
      continue;
    }

    const variable = variablesById.get(variableId);
    if (variable === undefined) {
      entries.push(
        makeEntry(
          "UNKNOWN_MODEL_VARIABLE",
          `${nutrient} term references unknown variable "${variableId}".`,
          "fatal",
          {
            variableId,
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].terms[${index}].variableId`,
            actual: variableId,
          },
        ),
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
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].terms[${index}].variableId`,
          },
        ),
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
            actual: term.selectedItemId,
          },
        ),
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
            actual: term.sourceFeedId,
          },
        ),
      );
    }

    const coefficient = term.coefficient;
    if (!isFiniteNumber(coefficient)) {
      entries.push(
        makeEntry(
          "NON_FINITE_NUMERIC_VALUE",
          `${nutrient} coefficient for "${variableId}" must be finite.`,
          "fatal",
          {
            variableId,
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].terms[${index}].coefficient`,
            actual: coefficient,
          },
        ),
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
            actual: coefficient,
          },
        ),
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
            actual: term.coefficientUnit,
          },
        ),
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
            actual: term.coefficientBasis,
          },
        ),
      );
    }

    if (!isFiniteNumber(term.sourceNormalizedValue)) {
      entries.push(
        makeEntry(
          "NON_FINITE_NUMERIC_VALUE",
          `${nutrient} sourceNormalizedValue must be finite.`,
          "fatal",
          {
            variableId,
            constraintId: expectedId,
            fieldPath: `constraints[${nutrient === "cp" ? 1 : 2}].terms[${index}].sourceNormalizedValue`,
            actual: term.sourceNormalizedValue,
          },
        ),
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
            actual: term.sourceNormalizedValue,
          },
        ),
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
            actual: term.sourceNormalizedUnit,
          },
        ),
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
            actual: term.sourceNormalizedBasis,
          },
        ),
      );
    }
  }

  const missing = Array.from(variablesById.keys()).filter(
    (variableId) => !seen.has(variableId),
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
          actual: missing,
        },
      ),
    );
  }
}

function checkObjective(
  objective: unknown,
  variablesById: Map<string, Record<string, unknown>>,
  variableOrder: readonly string[],
  entries: FormulationErrorEntry[],
): void {
  const record = asRecord(objective);
  if (record === null) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "objective must be an object.",
        "fatal",
        {
          fieldPath: "objective",
        },
      ),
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
          fieldPath: "objective.policy",
        },
      ),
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
          actual: policy,
        },
      ),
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
          actual: direction,
        },
      ),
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
          fieldPath: "objective.terms",
        },
      ),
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
          fieldPath: "objective.provenance",
        },
      ),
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
          actual: provenance.policy,
        },
      ),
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
          actual: provenance.approvalSource,
        },
      ),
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
            actual: record.direction,
          },
        ),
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
            actual: terms.length,
          },
        ),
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
            actual: record.expressionUnit,
          },
        ),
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
          fieldPath: "objective.terms",
        },
      ),
    );
  }

  if (!isNonEmptyString(record.expressionUnit)) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "objective.expressionUnit must be a non-empty string.",
        "fatal",
        {
          fieldPath: "objective.expressionUnit",
        },
      ),
    );
  }

  const seen = new Set<string>();
  const seenOrder: string[] = [];
  for (let index = 0; index < terms.length; index += 1) {
    const term = asRecord(terms[index]);
    if (term === null) {
      entries.push(
        makeEntry(
          "INVALID_MODEL_INPUT",
          `Objective term at index ${index} must be an object.`,
          "fatal",
          {
            fieldPath: `objective.terms[${index}]`,
          },
        ),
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
            actual: variableId,
          },
        ),
      );
      continue;
    }

    const variable = variablesById.get(variableId);
    if (variable === undefined) {
      entries.push(
        makeEntry(
          "UNKNOWN_MODEL_VARIABLE",
          `Objective term references unknown variable "${variableId}".`,
          "fatal",
          {
            variableId,
            objectiveId: "objective",
            fieldPath: `objective.terms[${index}].variableId`,
            actual: variableId,
          },
        ),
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
            fieldPath: `objective.terms[${index}].variableId`,
          },
        ),
      );
    } else {
      seen.add(variableId);
      seenOrder.push(variableId);
    }

    const coefficient = term.coefficient;
    if (!isFiniteNumber(coefficient)) {
      entries.push(
        makeEntry(
          "NON_FINITE_OBJECTIVE_COEFFICIENT",
          `Objective coefficient for "${variableId}" must be finite.`,
          "fatal",
          {
            variableId,
            objectiveId: "objective",
            fieldPath: `objective.terms[${index}].coefficient`,
            actual: coefficient,
          },
        ),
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
            actual: term.unit,
          },
        ),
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
            actual: term.provenance,
          },
        ),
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
          actual: missing,
        },
      ),
    );
  }

  if (seenOrder.join("\u0000") !== variableOrder.join("\u0000")) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "Cost objective terms must be in variable order.",
        "fatal",
        {
          objectiveId: "objective",
          fieldPath: "objective.terms",
          expected: variableOrder,
          actual: seenOrder,
        },
      ),
    );
  }
}

export function validateFormulationModel(
  model: FormulationModel,
): PreSolveValidationResult {
  const entries: FormulationErrorEntry[] = [];
  const raw = model as unknown;

  if (asRecord(raw) === null) {
    return finalize(
      [
        makeEntry(
          "INVALID_MODEL_INPUT",
          "A formulation model must be an object.",
          "fatal",
          { fieldPath: "" },
        ),
      ],
      null,
      unknown(["The model could not be inspected as an object."]),
    );
  }

  const candidate = raw as FormulationModel;
  const variables = candidate.variables;
  const constraints = candidate.constraints;
  const objective = candidate.objective;
  const metadata = candidate.metadata;

  if (!Array.isArray(variables)) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "model.variables must be an array.",
        "fatal",
        {
          fieldPath: "variables",
        },
      ),
    );
    return finalize(
      entries,
      null,
      unknown(["Model structure is invalid; analysis was not run."]),
    );
  }
  if (!Array.isArray(constraints)) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "model.constraints must be an array.",
        "fatal",
        {
          fieldPath: "constraints",
        },
      ),
    );
    return finalize(
      entries,
      null,
      unknown(["Model structure is invalid; analysis was not run."]),
    );
  }
  if (asRecord(objective) === null) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "model.objective must be an object.",
        "fatal",
        {
          fieldPath: "objective",
        },
      ),
    );
    return finalize(
      entries,
      null,
      unknown(["Model structure is invalid; analysis was not run."]),
    );
  }
  if (asRecord(metadata) === null) {
    entries.push(
      makeEntry(
        "INVALID_MODEL_INPUT",
        "model.metadata must be an object.",
        "fatal",
        {
          fieldPath: "metadata",
        },
      ),
    );
    return finalize(
      entries,
      null,
      unknown(["Model structure is invalid; analysis was not run."]),
    );
  }

  const objectiveRecord = asRecord(objective);
  const objectivePolicy = objectiveRecord?.policy;
  checkMetadata(
    metadata,
    variables.length,
    constraints.length,
    objectivePolicy,
    entries,
  );
  checkVariables(variables, entries);

  const variablesById = buildVariableRecords(variables);
  const variableOrder = variables
    .map((variable) => {
      const record = asRecord(variable);
      return isNonEmptyString(record?.variableId) ? record.variableId : "";
    })
    .filter((variableId) => variableId !== "");

  checkConstraintList(constraints, variablesById, entries);
  checkObjective(objective, variablesById, variableOrder, entries);

  if (entries.some((entry) => entry.blocksProgression)) {
    return finalize(
      entries,
      null,
      unknown(["Model failed structural validation; analysis was not run."]),
    );
  }

  const analysis = analyzeFormulationModel(candidate);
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
          actual: "no assignment within the proven bounds",
        },
      ),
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
          actual: `unbounded ${sides}`,
        },
      ),
    );
  }

  return finalize(diagnostics, candidate, analysis);
}
