//==========================================================================================//
//  Formulation Domain — Phase 08 Decision Variable Generation                             //
//==========================================================================================//

import type { FormulationErrorEntry } from "../errors";
import { fatalError } from "../errors";
import { collectDiagnostics } from "../validation/diagnostics";
import type { NutrientCoefficientGenerationResult } from "../coefficients";
import type {
  DecisionVariable,
  DecisionVariableGenerationFailure,
  DecisionVariableGenerationMetadata,
  DecisionVariableGenerationResult,
  DecisionVariableGenerationSuccess,
  VariableQuantityBasis,
} from "./types";

const VARIABLE_ID_PREFIX = "feedQty:";

function failure(
  entries: FormulationErrorEntry[],
  quantityBasis: VariableQuantityBasis | null,
  metadata: DecisionVariableGenerationMetadata | null,
): DecisionVariableGenerationFailure {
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
    metadata,
  };
}

export function generateDecisionVariables(
  coefficientResult: NutrientCoefficientGenerationResult,
): DecisionVariableGenerationResult {
  const entries: FormulationErrorEntry[] = [];

  if (
    !coefficientResult ||
    typeof coefficientResult !== "object" ||
    coefficientResult.ok !== true
  ) {
    entries.push(
      fatalError(
        "INVALID_REQUEST_STRUCTURE",
        "Decision variable generation requires a successful coefficient-generation result.",
        {
          fieldPath: "coefficientResult",
        },
      ),
    );
    return failure(entries, null, null);
  }

  const quantityBasis = coefficientResult.quantityBasis;
  if (quantityBasis !== "kgAsFedPerDay") {
    entries.push(
      fatalError(
        "NORMALIZATION_BASIS_CONFLICT",
        `Decision variable generation requires canonical basis "kgAsFedPerDay", received ${JSON.stringify(quantityBasis)}.`,
        {
          fieldPath: "coefficientResult.quantityBasis",
          source: { value: quantityBasis },
        },
      ),
    );
    return failure(entries, null, null);
  }

  const feeds = coefficientResult.feeds;

  if (!Array.isArray(feeds) || feeds.length === 0) {
    entries.push(
      fatalError(
        "EMPTY_FEED_LIST",
        "Decision variable generation requires at least one selected feed.",
        {
          fieldPath: "coefficientResult.feeds",
        },
      ),
    );
    return failure(entries, "kgAsFedPerDay", null);
  }

  // Duplicate selected-item identity check.
  const seen = new Set<string>();
  for (const feed of feeds) {
    if (seen.has(feed.selectedItemId)) {
      entries.push(
        fatalError(
          "DUPLICATE_SELECTED_ITEM_ID",
          `Duplicate selected item id "${feed.selectedItemId}" in the coefficient set.`,
          {
            fieldPath: "coefficientResult.feeds",
            source: { value: feed.selectedItemId },
          },
        ),
      );
    }
    seen.add(feed.selectedItemId);
  }
  if (entries.length > 0) {
    return failure(entries, "kgAsFedPerDay", null);
  }

  // Coefficient association: one-to-one by selectedItemId.
  const selectedIds = feeds.map((f) => f.selectedItemId);
  const uniqueIds = new Set(selectedIds);
  if (uniqueIds.size !== selectedIds.length) {
    // already handled above; defensive
  }

  const variables: DecisionVariable[] = [];
  const seenVariableIds = new Set<string>();

  for (const feed of feeds) {
    const selectedItemId = feed.selectedItemId;
    if (typeof selectedItemId !== "string" || selectedItemId.trim() === "") {
      entries.push(
        fatalError(
          "INVALID_SELECTED_ITEM_ID",
          "Selected item id is missing or invalid.",
          {
            fieldPath: "coefficientResult.feeds.selectedItemId",
          },
        ),
      );
      continue;
    }
    if (
      typeof feed.sourceFeedId !== "string" ||
      feed.sourceFeedId.trim() === ""
    ) {
      entries.push(
        fatalError(
          "INVALID_SOURCE_FEED_IDENTITY",
          "Source feed id is missing or invalid.",
          {
            fieldPath: "coefficientResult.feeds.sourceFeedId",
          },
        ),
      );
      continue;
    }

    // Validate coefficient units/basis.
    const cp = feed.cp;
    const de = feed.de;
    if (
      !cp ||
      cp.coefficientUnit !== "g/kg" ||
      cp.basis !== "asFed" ||
      cp.denominatorUnit !== "kg"
    ) {
      entries.push(
        fatalError(
          "INCOMPATIBLE_UNIT_CONVERSION",
          `CP coefficient for "${selectedItemId}" is incompatible with the canonical basis.`,
          { fieldPath: "coefficientResult.feeds.cp", source: { value: cp } },
        ),
      );
      continue;
    }
    if (
      !de ||
      de.coefficientUnit !== "Mcal/kg" ||
      de.basis !== "asFed" ||
      de.denominatorUnit !== "kg"
    ) {
      entries.push(
        fatalError(
          "INCOMPATIBLE_UNIT_CONVERSION",
          `DE coefficient for "${selectedItemId}" is incompatible with the canonical basis.`,
          { fieldPath: "coefficientResult.feeds.de", source: { value: de } },
        ),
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
            source: { value: variableId },
          },
        ),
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
      coefficientSelectedItemId: selectedItemId,
    });
  }

  if (entries.length > 0) {
    return failure(entries, "kgAsFedPerDay", null);
  }

  // Verify one-to-one association count.
  if (variables.length !== feeds.length) {
    entries.push(
      fatalError(
        "INCONSISTENT_REQUEST_COMPLETENESS",
        `Variable count (${variables.length}) does not match coefficient feed count (${feeds.length}).`,
        { fieldPath: "coefficientResult.feeds" },
      ),
    );
    return failure(entries, "kgAsFedPerDay", null);
  }

  const metadata = {
    generatorVersion: "1.0" as const,
    quantityBasis: "kgAsFedPerDay" as const,
    variableCount: variables.length,
    unboundedUpperCount: variables.filter((v) => v.upperBound === null).length,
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
    metadata,
  };
}
