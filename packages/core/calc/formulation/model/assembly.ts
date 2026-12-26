//==========================================================================================//
//  Formulation Domain — Phase 11 Solver-Independent Model Assembly                   //
//  Deterministic, atomic, immutable assembly of variables + DFI + CP/DE + objective.  //
//  No solver, no solver matrices, no solution values, no feasibility claims.            //
//==========================================================================================//

import { fatalError, type FormulationErrorEntry } from "../errors";
import { collectDiagnostics } from "../validation/diagnostics";
import type { DecisionVariable } from "../decisionVariables";
import type { DailyFeedIntakeConstraint } from "../dfiConstraint";
import type { NutrientConstraint } from "../nutrientConstraints";
import { resolveObjective } from "./objective";
import type {
  FormulationModel,
  LinearObjective,
  LinearObjectiveTerm,
  ModelAssemblyInput,
  ModelAssemblyResult,
  ModelMetadata,
} from "./types";

const DFI_ID = "dfi-total";
const DFI_KIND = "daily-feed-intake";
const CP_ID = "cp-daily-total";
const DE_ID = "de-daily-total";
const CANONICAL_QUANTITY_UNIT = "kg/day";
const CANONICAL_QUANTITY_BASIS = "kgAsFedPerDay";
const DFI_TERM_COEFFICIENT = 1;
const ASSEMBLY_VERSION = "1.0" as const;

interface UpstreamComponents {
  readonly variables: readonly DecisionVariable[];
  readonly dfi: DailyFeedIntakeConstraint;
  readonly cp: NutrientConstraint;
  readonly de: NutrientConstraint;
  readonly warnings: readonly FormulationErrorEntry[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function pushUpstreamDiagnostics(
  entries: FormulationErrorEntry[],
  result: unknown,
): void {
  if (!isRecord(result)) return;
  const diagnostics = result.diagnostics;
  if (Array.isArray(diagnostics)) {
    for (const entry of diagnostics) {
      if (entry !== null && typeof entry === "object") {
        entries.push(entry as FormulationErrorEntry);
      }
    }
  }
}

function extractUpstream(
  input: ModelAssemblyInput,
  entries: FormulationErrorEntry[],
): UpstreamComponents | null {
  const variablesResult = input.variables;
  if (
    variablesResult === undefined ||
    variablesResult === null ||
    variablesResult.ok !== true ||
    !Array.isArray(variablesResult.variables) ||
    variablesResult.variables.length === 0
  ) {
    entries.push(
      fatalError(
        "MISSING_VARIABLE_SET",
        "Model assembly requires a successful, non-empty decision-variable set.",
        { fieldPath: "variables" },
      ),
    );
    pushUpstreamDiagnostics(entries, variablesResult);
  } else if (variablesResult.blocking.length > 0) {
    entries.push(...variablesResult.blocking);
  }

  const dfiResult = input.dfi;
  if (
    dfiResult === undefined ||
    dfiResult === null ||
    dfiResult.ok !== true ||
    dfiResult.constraint === null
  ) {
    entries.push(
      fatalError(
        "MISSING_DFI_CONSTRAINT",
        "Model assembly requires a successful daily-feed-intake constraint.",
        { fieldPath: "dfi" },
      ),
    );
    pushUpstreamDiagnostics(entries, dfiResult);
  } else if (dfiResult.blocking.length > 0) {
    entries.push(...dfiResult.blocking);
  }

  const nutrientsResult = input.nutrients;
  if (
    nutrientsResult === undefined ||
    nutrientsResult === null ||
    nutrientsResult.ok !== true ||
    nutrientsResult.constraints === null
  ) {
    entries.push(
      fatalError(
        "MISSING_CP_CONSTRAINT",
        "Model assembly requires a successful CP/DE nutrient constraint set.",
        { fieldPath: "nutrients" },
      ),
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
            fieldPath: "nutrients.constraints.cp",
          },
        ),
      );
    }
    if (nutrientsResult.constraints.de === null) {
      entries.push(
        fatalError(
          "MISSING_DE_CONSTRAINT",
          "The DE nutrient constraint is missing.",
          {
            fieldPath: "nutrients.constraints.de",
          },
        ),
      );
    }
  }

  if (entries.some((entry) => entry.blocksProgression)) return null;

  const variables =
    variablesResult !== undefined &&
    variablesResult !== null &&
    variablesResult.ok === true
      ? variablesResult.variables
      : null;
  const dfi =
    dfiResult !== undefined &&
    dfiResult !== null &&
    dfiResult.ok === true &&
    dfiResult.constraint !== null
      ? dfiResult.constraint
      : null;
  const nutrients =
    nutrientsResult !== undefined &&
    nutrientsResult !== null &&
    nutrientsResult.ok === true &&
    nutrientsResult.constraints !== null
      ? nutrientsResult.constraints
      : null;

  if (variables === null || dfi === null || nutrients === null) return null;
  if (nutrients.cp === null || nutrients.de === null) return null;

  const warnings = collectDiagnostics([
    ...(variablesResult.ok === true ? variablesResult.warnings : []),
    ...(dfiResult.ok === true ? dfiResult.warnings : []),
    ...(nutrientsResult.ok === true ? nutrientsResult.warnings : []),
  ]).filter((entry) => !entry.blocksProgression);

  return { variables, dfi, cp: nutrients.cp, de: nutrients.de, warnings };
}

function validateVariables(
  variables: readonly DecisionVariable[],
  entries: FormulationErrorEntry[],
): boolean {
  let ok = true;
  const variableIds = new Set<string>();
  const selectedItemIds = new Set<string>();

  for (let index = 0; index < variables.length; index += 1) {
    const variable = variables[index]!;
    const path = `variables[${index}]`;

    if (
      typeof variable.variableId !== "string" ||
      variable.variableId.trim() === ""
    ) {
      entries.push(
        fatalError(
          "INVALID_MODEL_INPUT",
          `Variable at ${path} is missing a variable id.`,
          {
            fieldPath: `${path}.variableId`,
          },
        ),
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
            source: { value: variable.variableId },
          },
        ),
      );
      ok = false;
    } else {
      variableIds.add(variable.variableId);
    }

    if (
      typeof variable.selectedItemId !== "string" ||
      variable.selectedItemId.trim() === ""
    ) {
      entries.push(
        fatalError(
          "INVALID_MODEL_INPUT",
          `Variable "${variable.variableId}" is missing a selected item id.`,
          {
            fieldPath: `${path}.selectedItemId`,
          },
        ),
      );
      ok = false;
    } else if (selectedItemIds.has(variable.selectedItemId)) {
      entries.push(
        fatalError(
          "DUPLICATE_MODEL_ID",
          `Duplicate selected item id "${variable.selectedItemId}".`,
          {
            fieldPath: `${path}.selectedItemId`,
            source: { value: variable.selectedItemId },
          },
        ),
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
          { fieldPath: `${path}.kind` },
        ),
      );
      ok = false;
    }

    if (
      variable.quantityUnit !== CANONICAL_QUANTITY_UNIT ||
      variable.quantityBasis !== CANONICAL_QUANTITY_BASIS
    ) {
      entries.push(
        fatalError(
          "UNSUPPORTED_VARIABLE_QUANTITY",
          `Variable "${variable.variableId}" must use ${CANONICAL_QUANTITY_UNIT} on ${CANONICAL_QUANTITY_BASIS}; received ${variable.quantityUnit}/${variable.quantityBasis}.`,
          { fieldPath: `${path}.quantityUnit` },
        ),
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
            source: { value: variable.coefficientSelectedItemId },
          },
        ),
      );
      ok = false;
    }

    if (
      typeof variable.lowerBound !== "number" ||
      !Number.isFinite(variable.lowerBound) ||
      variable.lowerBound < 0
    ) {
      entries.push(
        fatalError(
          "INVALID_MODEL_BOUNDS",
          `Variable "${variable.variableId}" lower bound must be a finite non-negative number; received ${JSON.stringify(variable.lowerBound)}.`,
          {
            fieldPath: `${path}.lowerBound`,
            source: { value: variable.lowerBound },
          },
        ),
      );
      ok = false;
    }

    const upperBound = variable.upperBound;
    if (upperBound !== null) {
      if (
        typeof upperBound !== "number" ||
        !Number.isFinite(upperBound) ||
        upperBound < variable.lowerBound
      ) {
        entries.push(
          fatalError(
            "INVALID_MODEL_BOUNDS",
            `Variable "${variable.variableId}" upper bound must be finite and at least the lower bound; received ${JSON.stringify(upperBound)}.`,
            { fieldPath: `${path}.upperBound`, source: { value: upperBound } },
          ),
        );
        ok = false;
      }
    }
  }

  return ok;
}

function validateCoverage(
  constraint: readonly { readonly variableId: string }[],
  variables: readonly DecisionVariable[],
  entries: FormulationErrorEntry[],
  path: string,
): boolean {
  let ok = true;
  const seen = new Set<string>();

  for (let index = 0; index < constraint.length; index += 1) {
    const term = constraint[index]!;
    const termPath = `${path}.terms[${index}]`;
    if (seen.has(term.variableId)) {
      entries.push(
        fatalError(
          "DUPLICATE_MODEL_ID",
          `Duplicate term for variable "${term.variableId}" in ${path}.`,
          {
            fieldPath: `${path}.terms[${index}].variableId`,
            source: { value: term.variableId },
          },
        ),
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
            source: { value: variable.variableId },
          },
        ),
      );
      ok = false;
    }
  }

  return ok;
}

function validateDfi(
  constraint: DailyFeedIntakeConstraint,
  variables: readonly DecisionVariable[],
  variablesById: Map<string, DecisionVariable>,
  entries: FormulationErrorEntry[],
): boolean {
  let ok = true;

  if (constraint.id !== DFI_ID) {
    entries.push(
      fatalError(
        "INVALID_MODEL_INPUT",
        `DFI constraint id must be "${DFI_ID}", received ${JSON.stringify(constraint.id)}.`,
        {
          fieldPath: "dfi.id",
          source: { value: constraint.id },
        },
      ),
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
          source: { value: constraint.kind },
        },
      ),
    );
    ok = false;
  }
  if (
    constraint.quantityUnit !== CANONICAL_QUANTITY_UNIT ||
    constraint.quantityBasis !== CANONICAL_QUANTITY_BASIS
  ) {
    entries.push(
      fatalError(
        "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
        `DFI constraint must use ${CANONICAL_QUANTITY_UNIT} on ${CANONICAL_QUANTITY_BASIS}; received ${constraint.quantityUnit}/${constraint.quantityBasis}.`,
        { fieldPath: "dfi.quantityUnit" },
      ),
    );
    ok = false;
  }
  if (
    typeof constraint.lowerBound !== "number" ||
    !Number.isFinite(constraint.lowerBound) ||
    typeof constraint.upperBound !== "number" ||
    !Number.isFinite(constraint.upperBound) ||
    constraint.lowerBound < 0 ||
    constraint.upperBound < 0 ||
    constraint.lowerBound > constraint.upperBound
  ) {
    entries.push(
      fatalError(
        "INVALID_MODEL_BOUNDS",
        `DFI bounds must be finite non-negative numbers with lower <= upper; received [${constraint.lowerBound}, ${constraint.upperBound}].`,
        { fieldPath: "dfi.bounds" },
      ),
    );
    ok = false;
  }

  if (!validateCoverage(constraint.terms, variables, entries, "dfi"))
    ok = false;

  for (let index = 0; index < constraint.terms.length; index += 1) {
    const term = constraint.terms[index]!;
    const path = `dfi.terms[${index}]`;
    const variable = variablesById.get(term.variableId);
    if (variable === undefined) {
      entries.push(
        fatalError(
          "UNKNOWN_MODEL_VARIABLE",
          `DFI term references unknown variable "${term.variableId}".`,
          {
            fieldPath: `${path}.variableId`,
            source: { value: term.variableId },
          },
        ),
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
            source: { value: term.selectedItemId },
          },
        ),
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
            source: { value: term.coefficient },
          },
        ),
      );
      ok = false;
    }
  }

  return ok;
}

function validateNutrient(
  constraint: NutrientConstraint,
  expectedNutrient: "cp" | "de",
  expectedId: string,
  expectedExpressionUnit: "g/day" | "Mcal/day",
  variables: readonly DecisionVariable[],
  variablesById: Map<string, DecisionVariable>,
  entries: FormulationErrorEntry[],
): boolean {
  let ok = true;

  if (constraint.id !== expectedId) {
    entries.push(
      fatalError(
        "INVALID_MODEL_INPUT",
        `Nutrient constraint id must be "${expectedId}", received ${JSON.stringify(constraint.id)}.`,
        {
          fieldPath: "nutrients.id",
          source: { value: constraint.id },
        },
      ),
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
          source: { value: constraint.kind },
        },
      ),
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
          source: { value: constraint.nutrient },
        },
      ),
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
          source: { value: constraint.expressionUnit },
        },
      ),
    );
    ok = false;
  }
  if (constraint.quantityBasis !== CANONICAL_QUANTITY_BASIS) {
    entries.push(
      fatalError(
        "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
        `Nutrient "${expectedNutrient}" quantity basis must be "${CANONICAL_QUANTITY_BASIS}", received ${JSON.stringify(constraint.quantityBasis)}.`,
        {
          fieldPath: "nutrients.quantityBasis",
          source: { value: constraint.quantityBasis },
        },
      ),
    );
    ok = false;
  }
  if (
    constraint.provenance.canonicalQuantityBasis !== CANONICAL_QUANTITY_BASIS
  ) {
    entries.push(
      fatalError(
        "UNSUPPORTED_UNIT_OR_NUTRIENT_IDENTITY",
        `Nutrient "${expectedNutrient}" provenance basis must be "${CANONICAL_QUANTITY_BASIS}", received ${JSON.stringify(constraint.provenance.canonicalQuantityBasis)}.`,
        { fieldPath: "nutrients.provenance.canonicalQuantityBasis" },
      ),
    );
    ok = false;
  }

  const { lower, upper, lowerInclusive, upperInclusive } = constraint.bounds;
  if (
    (lower !== null &&
      (typeof lower !== "number" || !Number.isFinite(lower) || lower < 0)) ||
    (upper !== null &&
      (typeof upper !== "number" || !Number.isFinite(upper) || upper < 0)) ||
    (lower !== null && upper !== null && lower > upper) ||
    typeof lowerInclusive !== "boolean" ||
    typeof upperInclusive !== "boolean"
  ) {
    entries.push(
      fatalError(
        "INVALID_MODEL_BOUNDS",
        `Nutrient "${expectedNutrient}" bounds must be finite non-null values with lower <= upper and explicit inclusivity; received [${JSON.stringify(lower)}, ${JSON.stringify(upper)}].`,
        { fieldPath: "nutrients.bounds" },
      ),
    );
    ok = false;
  }

  if (
    !validateCoverage(
      constraint.terms,
      variables,
      entries,
      `nutrients.${expectedNutrient}`,
    )
  )
    ok = false;

  for (let index = 0; index < constraint.terms.length; index += 1) {
    const term = constraint.terms[index]!;
    const path = `nutrients.${expectedNutrient}.terms[${index}]`;
    const variable = variablesById.get(term.variableId);
    if (variable === undefined) {
      entries.push(
        fatalError(
          "UNKNOWN_MODEL_VARIABLE",
          `Nutrient term references unknown variable "${term.variableId}".`,
          {
            fieldPath: `${path}.variableId`,
            source: { value: term.variableId },
          },
        ),
      );
      ok = false;
      continue;
    }
    if (
      term.selectedItemId !== variable.selectedItemId ||
      term.sourceFeedId !== variable.sourceFeedId
    ) {
      entries.push(
        fatalError(
          "INCONSISTENT_MODEL_IDENTITY",
          `Nutrient term for "${term.variableId}" does not match the variable identity (selectedItemId="${term.selectedItemId}", sourceFeedId="${term.sourceFeedId}").`,
          {
            fieldPath: `${path}.selectedItemId`,
            source: { value: term.selectedItemId },
          },
        ),
      );
      ok = false;
    }
    if (
      typeof term.coefficient !== "number" ||
      !Number.isFinite(term.coefficient) ||
      term.coefficient < 0
    ) {
      entries.push(
        fatalError(
          "INVALID_MODEL_INPUT",
          `Nutrient "${expectedNutrient}" coefficient for "${term.variableId}" must be a finite non-negative number; received ${JSON.stringify(term.coefficient)}.`,
          {
            fieldPath: `${path}.coefficient`,
            source: { value: term.coefficient },
          },
        ),
      );
      ok = false;
    }
  }

  return ok;
}

function cloneDfi(
  constraint: DailyFeedIntakeConstraint,
): DailyFeedIntakeConstraint {
  return {
    id: constraint.id,
    kind: constraint.kind,
    lowerBound: constraint.lowerBound,
    upperBound: constraint.upperBound,
    quantityUnit: constraint.quantityUnit,
    quantityBasis: constraint.quantityBasis,
    terms: constraint.terms.map((term) => ({ ...term })),
  };
}

function cloneNutrient(constraint: NutrientConstraint): NutrientConstraint {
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
        horse:
          constraint.provenance.requirement.horse === undefined
            ? undefined
            : structuredClone(constraint.provenance.requirement.horse),
      },
      coefficientCount: constraint.provenance.coefficientCount,
    },
  };
}

function cloneObjective(objective: LinearObjective): LinearObjective {
  const terms: LinearObjectiveTerm[] = objective.terms.map((term) => ({
    ...term,
  }));
  return {
    policy: objective.policy,
    direction: objective.direction,
    terms,
    expressionUnit: objective.expressionUnit,
    provenance: { ...objective.provenance },
  };
}

function deepFreeze<T>(value: T): T {
  if (value === null || typeof value !== "object") return value;
  const record = value as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    const child = record[key];
    if (child !== null && typeof child === "object") deepFreeze(child);
  }
  return Object.freeze(record) as T;
}

function finalizeFailure(
  entries: readonly FormulationErrorEntry[],
): ModelAssemblyResult {
  const diagnostics = collectDiagnostics([...entries]);
  const blocking = diagnostics.filter((entry) => entry.blocksProgression);
  const warnings = diagnostics.filter((entry) => !entry.blocksProgression);
  return {
    ok: false,
    model: null,
    diagnostics,
    blocking,
    warnings,
    metadata: null,
  };
}

export function assembleFormulationModel(
  input: ModelAssemblyInput,
): ModelAssemblyResult {
  const entries: FormulationErrorEntry[] = [];
  const upstream = extractUpstream(input, entries);

  if (upstream === null) return finalizeFailure(entries);

  const objectiveResult = resolveObjective(input.objective, upstream.variables);
  if (!objectiveResult.ok) {
    return finalizeFailure([...entries, ...objectiveResult.diagnostics]);
  }
  const objective: LinearObjective = objectiveResult.objective;

  if (!validateVariables(upstream.variables, entries)) {
    return finalizeFailure(entries);
  }

  const variablesById = new Map(
    upstream.variables.map((variable) => [variable.variableId, variable]),
  );

  if (
    !validateDfi(upstream.dfi, upstream.variables, variablesById, entries) ||
    !validateNutrient(
      upstream.cp,
      "cp",
      CP_ID,
      "g/day",
      upstream.variables,
      variablesById,
      entries,
    ) ||
    !validateNutrient(
      upstream.de,
      "de",
      DE_ID,
      "Mcal/day",
      upstream.variables,
      variablesById,
      entries,
    )
  ) {
    return finalizeFailure(entries);
  }

  const variables = structuredClone(upstream.variables) as DecisionVariable[];
  const dfi = cloneDfi(upstream.dfi);
  const cp = cloneNutrient(upstream.cp);
  const de = cloneNutrient(upstream.de);
  const clonedObjective = cloneObjective(objective);

  const constraints = [dfi, cp, de];

  const metadata: ModelMetadata = {
    assemblyVersion: ASSEMBLY_VERSION,
    canonicalQuantityBasis: CANONICAL_QUANTITY_BASIS,
    variableCount: variables.length,
    constraintCount: constraints.length,
    objectivePolicy: objective.policy,
    provenance: {
      variables: "phase-08-decision-variables",
      dfi: "phase-09-daily-feed-intake",
      nutrients: "phase-10-cp-de",
      objective:
        objective.policy === "feasibility"
          ? "explicit-feasibility-approval"
          : objective.provenance.approvalSource,
    },
  };

  const model: FormulationModel = {
    variables,
    constraints,
    objective: clonedObjective,
    metadata,
  };

  deepFreeze(model);

  return {
    ok: true,
    model,
    diagnostics: [],
    blocking: [],
    warnings: upstream.warnings,
    metadata,
  };
}
