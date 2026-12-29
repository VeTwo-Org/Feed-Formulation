//==========================================================================================//
//  Formulation Domain — Phase 09 DFI Constraint Builder                                    //
//==========================================================================================//

import { fatalError, type FormulationErrorEntry } from "../errors";
import { collectDiagnostics } from "../validation/diagnostics";
import type { NormalizedDFIBound } from "../types";
import type {
  DfiConstraintGenerationFailure,
  DfiConstraintGenerationInput,
  DfiConstraintGenerationMetadata,
  DfiConstraintGenerationResult,
  DfiConstraintGenerationSuccess,
  DfiConstraintTerm,
  DailyFeedIntakeConstraint,
} from "./types";

const CONSTRAINT_ID = "dfi-total";
const CONSTRAINT_KIND = "daily-feed-intake";
const CANONICAL_QUANTITY_UNIT = "kg/day";
const CANONICAL_QUANTITY_BASIS = "kgAsFedPerDay";
const CANONICAL_DFI_BOUND_BASIS = "asFed";
const TERM_COEFFICIENT = 1;

function failure(
  entries: FormulationErrorEntry[],
  metadata: DfiConstraintGenerationMetadata | null,
): DfiConstraintGenerationFailure {
  const diagnostics = collectDiagnostics(entries);
  const blocking = diagnostics.filter((e) => e.blocksProgression);
  const warnings = diagnostics.filter((e) => !e.blocksProgression);
  return {
    ok: false,
    constraint: null,
    diagnostics,
    blocking,
    warnings,
    metadata,
  };
}

function validateDfiBound(
  bound: NormalizedDFIBound,
  label: string,
  entries: FormulationErrorEntry[],
): boolean {
  if (!bound || typeof bound !== "object") {
    entries.push(
      fatalError(
        "INVALID_REQUEST_STRUCTURE",
        `${label} DFI bound is missing or not an object.`,
        { fieldPath: `dfi.${label}` },
      ),
    );
    return false;
  }

  let ok = true;

  const value = (bound as { value?: unknown }).value;
  if (typeof value !== "number" || !Number.isFinite(value)) {
    entries.push(
      fatalError(
        "NON_FINITE_NUMERIC_VALUE",
        `${label} DFI bound must be a finite number, received ${JSON.stringify(value)}.`,
        { fieldPath: `dfi.${label}.value` },
      ),
    );
    ok = false;
  } else if (value < 0) {
    entries.push(
      fatalError(
        "NEGATIVE_QUANTITY_OR_ANALYSIS",
        `${label} DFI bound must be non-negative, received ${value}.`,
        { fieldPath: `dfi.${label}.value`, source: { value } },
      ),
    );
    ok = false;
  }

  const unit = (bound as { unit?: unknown }).unit;
  if (unit !== CANONICAL_QUANTITY_UNIT) {
    entries.push(
      fatalError(
        "INCOMPATIBLE_UNIT_CONVERSION",
        `${label} DFI bound unit must be "${CANONICAL_QUANTITY_UNIT}", received ${JSON.stringify(unit)}.`,
        { fieldPath: `dfi.${label}.unit`, source: { value: unit } },
      ),
    );
    ok = false;
  }

  const basis = (bound as { basis?: unknown }).basis;
  if (basis !== CANONICAL_DFI_BOUND_BASIS) {
    entries.push(
      fatalError(
        "NORMALIZATION_BASIS_CONFLICT",
        `${label} DFI bound basis must be "${CANONICAL_DFI_BOUND_BASIS}", received ${JSON.stringify(basis)}.`,
        { fieldPath: `dfi.${label}.basis`, source: { value: basis } },
      ),
    );
    ok = false;
  }

  return ok;
}

export function buildDailyFeedIntakeConstraint(
  input: DfiConstraintGenerationInput,
): DfiConstraintGenerationResult {
  const entries: FormulationErrorEntry[] = [];
  const variables = input.variables;

  if (!Array.isArray(variables) || variables.length === 0) {
    entries.push(
      fatalError(
        "EMPTY_FEED_LIST",
        "DFI constraint requires at least one decision variable.",
        {
          fieldPath: "variables",
        },
      ),
    );
    return failure(entries, null);
  }

  // Validate variable quantities and uniqueness.
  const seenVariableIds = new Set<string>();
  const seenSelectedIds = new Set<string>();
  let variablesOk = true;

  for (let index = 0; index < variables.length; index += 1) {
    const variable = variables[index]!;
    if (!variable || typeof variable !== "object") {
      entries.push(
        fatalError(
          "INVALID_REQUEST_STRUCTURE",
          `Variable at index ${index} is missing or invalid.`,
          {
            fieldPath: `variables[${index}]`,
          },
        ),
      );
      variablesOk = false;
      continue;
    }

    const variableId = (variable as { variableId?: unknown }).variableId;
    if (typeof variableId !== "string" || variableId.trim() === "") {
      entries.push(
        fatalError(
          "INVALID_REQUEST_STRUCTURE",
          `Variable at index ${index} is missing a variable id.`,
          {
            fieldPath: `variables[${index}].variableId`,
          },
        ),
      );
      variablesOk = false;
    } else if (seenVariableIds.has(variableId)) {
      entries.push(
        fatalError(
          "DUPLICATE_SELECTED_ITEM_ID",
          `Duplicate variable id "${variableId}" in the decision variable set.`,
          {
            fieldPath: `variables[${index}].variableId`,
            source: { value: variableId },
          },
        ),
      );
      variablesOk = false;
    } else {
      seenVariableIds.add(variableId);
    }

    const selectedItemId = (variable as { selectedItemId?: unknown })
      .selectedItemId;
    if (typeof selectedItemId !== "string" || selectedItemId.trim() === "") {
      entries.push(
        fatalError(
          "INVALID_REQUEST_STRUCTURE",
          `Variable "${variableId}" is missing a selected-item id.`,
          {
            fieldPath: `variables[${index}].selectedItemId`,
          },
        ),
      );
      variablesOk = false;
    } else if (seenSelectedIds.has(selectedItemId)) {
      entries.push(
        fatalError(
          "DUPLICATE_SELECTED_ITEM_ID",
          `Duplicate selected-item id "${selectedItemId}" in the decision variable set.`,
          {
            fieldPath: `variables[${index}].selectedItemId`,
            source: { value: selectedItemId },
          },
        ),
      );
      variablesOk = false;
    } else {
      seenSelectedIds.add(selectedItemId);
    }

    const quantityUnit = (variable as { quantityUnit?: unknown }).quantityUnit;
    if (quantityUnit !== CANONICAL_QUANTITY_UNIT) {
      entries.push(
        fatalError(
          "INCOMPATIBLE_UNIT_CONVERSION",
          `Variable "${variableId}" quantity unit must be "${CANONICAL_QUANTITY_UNIT}", received ${JSON.stringify(quantityUnit)}.`,
          {
            fieldPath: `variables[${index}].quantityUnit`,
            source: { value: quantityUnit },
          },
        ),
      );
      variablesOk = false;
    }

    const quantityBasis = (variable as { quantityBasis?: unknown })
      .quantityBasis;
    if (quantityBasis !== CANONICAL_QUANTITY_BASIS) {
      entries.push(
        fatalError(
          "NORMALIZATION_BASIS_CONFLICT",
          `Variable "${variableId}" quantity basis must be "${CANONICAL_QUANTITY_BASIS}", received ${JSON.stringify(quantityBasis)}.`,
          {
            fieldPath: `variables[${index}].quantityBasis`,
            source: { value: quantityBasis },
          },
        ),
      );
      variablesOk = false;
    }
  }

  if (!variablesOk) {
    return failure(entries, null);
  }

  // Validate DFI bounds.
  const lowerOk = validateDfiBound(input.dfiLower, "lower", entries);
  const upperOk = validateDfiBound(input.dfiUpper, "upper", entries);

  if (!lowerOk || !upperOk) {
    return failure(entries, null);
  }

  const lowerBound = input.dfiLower.value;
  const upperBound = input.dfiUpper.value;

  if (lowerBound > upperBound) {
    entries.push(
      fatalError(
        "DFI_LOWER_GT_UPPER",
        `DFI lower bound ${lowerBound} is greater than upper bound ${upperBound}.`,
        { fieldPath: "dfi" },
      ),
    );
    return failure(entries, null);
  }

  // Build terms.
  const terms: DfiConstraintTerm[] = [];
  for (let index = 0; index < variables.length; index += 1) {
    const variable = variables[index]!;
    terms.push({
      variableId: variable.variableId,
      selectedItemId: variable.selectedItemId,
      coefficient: TERM_COEFFICIENT,
    });
  }

  const constraint: DailyFeedIntakeConstraint = {
    id: CONSTRAINT_ID,
    kind: CONSTRAINT_KIND,
    lowerBound,
    upperBound,
    quantityUnit: CANONICAL_QUANTITY_UNIT,
    quantityBasis: CANONICAL_QUANTITY_BASIS,
    terms,
  };

  const metadata: DfiConstraintGenerationMetadata = {
    generatorVersion: "1.0",
    quantityBasis: CANONICAL_QUANTITY_BASIS,
    termCount: terms.length,
    lowerBound,
    upperBound,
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
    metadata,
  };
}
